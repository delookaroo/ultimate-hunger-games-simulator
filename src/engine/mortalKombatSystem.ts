import {
  ARMORS,
  ArenaBiomeSystemState,
  BiomeMapEntity,
  BiomeMapOverlayState,
  BiomeSectorOverlay,
  BiomeTributeState,
  BiomeUniqueItemBadge,
  EngineState,
  LocationId,
  LogEntry,
  PageKind,
  TributeState,
  WEAPONS,
} from './types';
import { getArenaTheme } from './arenaThemes';
import { isCriticallyIncapacitated, recordRandomEnemyKill } from './injuriesAndNeeds';

const ALL_LOCATIONS: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];
const OUTER_LOCATIONS: LocationId[] = ['forest', 'field', 'lake'];

const MK_MID_HIGH_WEAPONS = [
  'mk_kunai_chain',
  'mk_war_fans',
  'mk_razor_hat',
  'mk_sento_katana',
  'mk_kori_frostblade',
  'mk_hook_swords',
  'mk_tarkatan_sai',
  'mk_sun_macuahuitl',
  'mk_spirit_tomahawk',
];

const MK_ELITE_WEAPONS = [
  'mk_wrath_hammer',
  'mk_kunai_chain',
  'mk_sento_katana',
  'mk_kori_frostblade',
  'mk_sun_macuahuitl',
  'mk_war_fans',
];

export type MkLuckModifier =
  | 'none'
  | 'blood_rain'
  | 'ice_floor'
  | 'double_damage'
  | 'vampire_kombat'
  | 'exploding_corpses';

const LUCK_MODIFIER_LABELS: Record<MkLuckModifier, { title: string; desc: string }> = {
  none: { title: 'Standard Kombat', desc: 'No Test Your Luck modifier active.' },
  blood_rain: {
    title: 'Blood Rain',
    desc: 'Crimson downpour surges across Outworld — Tarkatan, Osh-Tekk & Shirai Ryu fighters gain +0.8 Combat.',
  },
  ice_floor: {
    title: 'Slick Ice Floor',
    desc: 'Glacial frost coats the arena — Lin Kuei fighters gain +1.2 Combat while low-DEX foes lose -0.6 Combat.',
  },
  double_damage: {
    title: 'Hyper Kombat (Double Damage)',
    desc: 'Shao Kahn amplifies every strike — heavy hitters (STR 4+ or Power Lv 8+) gain +1.2 Combat.',
  },
  vampire_kombat: {
    title: 'Vampire Kombat',
    desc: 'Blood magik fills the air — landing a kill immediately mends a critical wound.',
  },
  exploding_corpses: {
    title: 'Exploding Corpses',
    desc: 'Slain kombatants detonate in Netherrealm fire, threatening nearby killers with splash wounds.',
  },
};

export function ensureMkSys(state: EngineState): ArenaBiomeSystemState {
  if (!state.biomeSystemState) {
    state.biomeSystemState = { initialized: true };
  }
  return state.biomeSystemState;
}

export function ensureMkTribute(t: TributeState): BiomeTributeState {
  if (!t.biomeState) t.biomeState = {};
  return t.biomeState;
}

function locLabel(state: EngineState, loc: LocationId): string {
  const theme = getArenaTheme(state.config.arenaThemeId);
  return theme.locationLabels[loc] ?? loc;
}

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length) % arr.length];
}

function getLiving(state: EngineState): TributeState[] {
  return state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t): t is TributeState => Boolean(t && t.alive));
}

function addMkPopularity(t: TributeState, delta: number): void {
  t.spotlightPopularityBonus = (t.spotlightPopularityBonus ?? 0) + delta;
}

function areAlliedOrLovers(a: TributeState, b: TributeState): boolean {
  if (a.id === b.id) return true;
  if (a.teamId && b.teamId && a.teamId === b.teamId) return true;
  if (a.loverId === b.id || b.loverId === a.id) return true;
  return false;
}

function getWeaponScoreForTribute(t: TributeState, weaponId: string): number {
  const w = WEAPONS[weaponId];
  if (!w) return 0;
  const statVal =
    w.statType === 'strength'
      ? t.str
      : w.statType === 'dex'
      ? t.dex
      : Math.max(t.str, t.dex);
  return w.tier * 2 + statVal;
}

export function maybeEquipBetterMkWeapon(t: TributeState, newWeaponId: string): boolean {
  if (!WEAPONS[newWeaponId]) return false;
  if (t.weaponId === newWeaponId) return false;
  if (getWeaponScoreForTribute(t, newWeaponId) > getWeaponScoreForTribute(t, t.weaponId)) {
    t.weaponId = newWeaponId;
    return true;
  }
  return false;
}

export function maybeEquipBetterMkArmor(t: TributeState, newArmorId: string): boolean {
  const nextArmor = ARMORS[newArmorId];
  if (!nextArmor) return false;
  const curTier = t.armorId ? ARMORS[t.armorId]?.tier ?? 0 : 0;
  if (nextArmor.tier > curTier) {
    t.armorId = newArmorId;
    return true;
  }
  return false;
}

export function initMortalKombatState(state: EngineState, rng: () => number): void {
  const sys = ensureMkSys(state);
  sys.mkDuelCount = 0;
  sys.mkActiveLuckModifier = 'none';
  sys.mkBossName = rng() < 0.62 ? 'Goro' : 'Motaro';
  sys.mkBossLocation = pick(OUTER_LOCATIONS, rng);
  sys.mkBossDefeated = false;
  sys.mkBossHp = 3;
  sys.mkKryptLocation = pick(['forest', 'lake'] as LocationId[], rng);
  sys.mkKryptRaidsCount = 0;
  sys.mkTournamentChampionId = null;
  sys.mkShinnokAmuletSpawned = false;
  sys.mkDragonMedallionSpawned = false;
  sys.mkHourglassShardSpawned = false;
}

export function getMortalKombatClanRivalry(a: TributeState, b: TributeState): string | null {
  const catA = (a.powerCategory ?? '').toLowerCase();
  const catB = (b.powerCategory ?? '').toLowerCase();
  if (!catA || !catB || catA === catB) return null;

  const pair = [catA, catB].sort().join('|');
  if (pair === 'lin kuei|shirai ryu' || pair === 'cyber lin kuei|shirai ryu') {
    return 'Shirai Ryu vs. Lin Kuei Blood Feud';
  }
  if (pair === 'black dragon|special forces') {
    return 'Special Forces vs. Black Dragon Vendetta';
  }
  if (pair === 'cyber lin kuei|lin kuei') {
    return 'Lin Kuei Civil War (Flesh vs. Cyber)';
  }
  if (pair === 'chaosrealm|orderrealm') {
    return 'Chaosrealm vs. Orderrealm Ideological War';
  }
  if (pair === 'outworld mercenary|special forces') {
    return 'Special Forces vs. Outworld Mercenary Clash';
  }
  const earthrealmers = new Set(['white lotus', 'earthrealm', 'elder realm', 'special forces']);
  const outworlders = new Set([
    'outworld magic',
    'outworld empire',
    'tarkatan',
    'netherrealm',
    'vaeternus',
    'kytinn',
    'outworld mercenary',
  ]);
  if (
    (earthrealmers.has(catA) && outworlders.has(catB)) ||
    (earthrealmers.has(catB) && outworlders.has(catA))
  ) {
    return 'Earthrealm vs. Outworld Clash';
  }
  if (
    (catA === 'edenian royal' && outworlders.has(catB)) ||
    (catB === 'edenian royal' && outworlders.has(catA))
  ) {
    return 'Edenian Royal Defiance';
  }
  return null;
}

export function getMortalKombatCombatBonus(
  t: TributeState,
  state: EngineState | null,
  isNight = false
): number {
  const bs = t.biomeState;
  let bonus = 0;

  if (bs) {
    if (bs.mkFatalBlowReady && !bs.mkFatalBlowUsed) bonus += 2.2;
    if (bs.mkHasShinnokAmulet) bonus += 2.0;
    if (bs.mkHasDragonMedallion) {
      bonus += t.powerName === 'Lin Kuei Cryomancy' ? 2.4 : 1.6;
    }
    if (bs.mkHasHourglassShard) bonus += 0.8;
    if ((bs.mkTestYourMightLevel ?? 0) > 0) {
      bonus += Math.min(1.8, (bs.mkTestYourMightLevel ?? 0) * 0.6);
    }
    if ((bs.mkWinStreak ?? 0) >= 4) bonus += 1.2;
    else if ((bs.mkWinStreak ?? 0) >= 2) bonus += 0.6;
    if ((bs.mkSoulsHarvested ?? 0) > 0) {
      bonus += Math.min(1.5, (bs.mkSoulsHarvested ?? 0) * 0.45);
    }
  }

  // Osh-Tekk Blood & Sun Magik surges under Outworld sunlight
  if (!isNight && t.powerName === 'Osh-Tekk Blood & Sun Magik') {
    bonus += 0.7;
  }

  // Test Your Luck active phase modifier
  const mod = state?.biomeSystemState?.mkActiveLuckModifier;
  if (mod === 'blood_rain') {
    if (
      t.powerCategory === 'Tarkatan' ||
      t.powerCategory === 'Outworld Empire' ||
      t.powerCategory === 'Shirai Ryu' ||
      t.powerCategory === 'Vaeternus'
    ) {
      bonus += 0.8;
    }
  } else if (mod === 'ice_floor') {
    if (t.powerCategory === 'Lin Kuei' || t.powerCategory === 'Cyber Lin Kuei') {
      bonus += 1.2;
    } else if (t.dex <= 2) {
      bonus -= 0.6;
    }
  } else if (mod === 'double_damage') {
    if (t.str >= 4 || (t.powerLevel ?? 0) >= 8) {
      bonus += 1.1;
    }
  } else if (mod === 'vampire_kombat') {
    bonus += 0.4;
  }

  return bonus;
}

function getFatalBlowFlavor(attacker: TributeState, target: TributeState): string {
  const power = attacker.powerName ?? '';
  switch (power) {
    case 'Netherrealm Hellfire':
      return `whips two flaming hellfire chains through ${target.name}’s ribs, yanking them into a bone-cracking flaming knee strike`;
    case 'Lin Kuei Cryomancy':
      return `impales ${target.name} on jagged ice pillars before shattering a frozen war-hammer straight across ${target.name}’s chest`;
    case 'Thunder-God Lightning':
      return `teleports skyward with ${target.name} and slams them earthward inside a blinding pillar of Elder-Realm lightning`;
    case 'Shaolin Dragon Fire':
      return `unleashes a blurred 12-hit nunchaku-and-dragon-kick combo that sends ${target.name} skidding through burning dust`;
    case 'Soul-Stealing Sorcery':
      return `conjures spectral warrior arms from emerald portals that pin ${target.name} for a devastating soul-flame palm blast`;
    case 'Temporal Sand Manipulation':
      return `freezes ${target.name} mid-air in golden sand and drives twin hourglass spires straight through their guard`;
    case 'Osh-Tekk Blood & Sun Magik':
      return `transforms into a charging war-panther and calls down a blistering pillar of Osh-Tekk sunlight onto ${target.name}`;
    case 'Edenian Banshee Scream':
      return `lashes ${target.name} skyward with enchanted hair-whips and unleashes a point-blank sonic shriek that cracks bones`;
    case 'Tarkatan Arm-Blades':
      return `clamps ${target.name} between twin serrated forearm blades and slams them face-first into the bloodstained stone`;
    case 'Saurian Acid & Invisibility':
      return `vanishes into shimmering heat-haze, tackles ${target.name} from behind, and splashes blistering Zaterran acid across their guard`;
    case 'Shadow-Clone Wraith Art':
      return `pulls ${target.name} halfway through a pitch-black floor portal while a shadow-clone delivers a bone-snapping axe kick`;
    case 'Shadow-Kick Stunt Force':
      return `dives into a blinding emerald nut-cracker split punch followed by a rocket-fast triple Shadow Kick into ${target.name}`;
    case 'Cyber Lin Kuei Rocket & Net':
      return `snares ${target.name} in a crackling emerald capture net and unloads a salvo of shoulder micro-missiles at point-blank range`;
    case 'Special Forces Energy-Ring Combat':
      return `locks ${target.name} in a tactical leg-throw and blasts twin pink Special Forces plasma rings straight into their ribs`;
    case 'Black Dragon Cybernetic Eye-Laser':
      return `headbutts ${target.name} off-balance and sweeps a scorching crimson cyber-eye laser straight across their armor`;
    case 'Matoka Ancestral Spirit-Weaving':
      return `hurls twin glowing emerald spirit tomahawks and calls an ancestral lightning bolt down onto ${target.name}`;
    case 'Ermac Telekinetic Soul-Lift':
      return `hoists ${target.name} twenty feet into the air with emerald telekinesis and slams them spine-first into the Outworld stone`;
    case 'Wind-God Fujin Tempest':
      return `traps ${target.name} inside a spinning sky-vortex and drives a razor-sharp gale-blade straight through their guard`;
    case 'Tremor Earth-Shaker Magma':
      return `encases both arms in jagged obsidian and erupts a scorching magma pillar straight beneath ${target.name}`;
    case 'Vaeternian Blood-Wing Vampirism':
      return `vaults skyward on crimson leathery wings and plunges down with razor talons and a searing blood-orb into ${target.name}`;
    case 'Kytinn Swarm-Hive Venom':
      return `impales ${target.name} with twin chitinous ovipositors as a stinging Kytinn hive-swarm pours straight into the wound`;
    case 'Chaosrealm Contortion & Ruin':
      return `snaps their own torso backward to dodge a counter, then whips a crackling Chaosrealm ruin-sphere point-blank into ${target.name}`;
    case 'Orderrealm Seidan Lava-Burst':
      return `sweeps ${target.name} with a crisp Seidan war-banner staff and erupts a blistering pillar of Orderrealm lava beneath them`;
    case 'Outworld Gunslinger Trick-Shot':
      return `tosses a silver coin skyward and banks a scorching pair of Outworld six-shooter rounds straight into ${target.name}’s flank`;
    default:
      return `channels pure kombat desperation into a bone-shattering X-Ray uppercut straight into ${target.name}`;
  }
}

export function getPowerFatalityDescription(
  winner: TributeState,
  loser: TributeState,
  loc: LocationId,
  useStageFatality: boolean,
  useBrutality: boolean
): { label: 'STAGE FATALITY' | 'BRUTALITY' | 'FATALITY'; text: string; cause: string } {
  if (useStageFatality) {
    if (loc === 'field') {
      return {
        label: 'STAGE FATALITY',
        text: `${winner.name} launches ${loser.name} with a thunderous uppercut straight off The Pit Bridge—sending ${loser.name} plummeting onto the towering iron spikes far below!`,
        cause: `a Pit Bridge Stage Fatality by ${winner.name}`,
      };
    }
    if (loc === 'lake') {
      return {
        label: 'STAGE FATALITY',
        text: `${winner.name} boots ${loser.name} straight off the catwalk into the boiling emerald Dead Pool—within seconds, only a hissing skeleton floats to the surface!`,
        cause: `a Dead Pool Stage Fatality by ${winner.name}`,
      };
    }
    if (loc === 'forest') {
      return {
        label: 'STAGE FATALITY',
        text: `${winner.name} hurls ${loser.name} straight into the gnarled branches of an awakened Living Forest tree—its glowing eyes narrow as its bark-jaws snap shut!`,
        cause: `a Living Forest Stage Fatality by ${winner.name}`,
      };
    }
    return {
      label: 'STAGE FATALITY',
      text: `To the deafening roar of Shao Kahn’s Koliseum, ${winner.name} drives ${loser.name} straight onto the chained Koliseum war-spears before the Emperor’s throne!`,
      cause: `a Koliseum Stage Fatality by ${winner.name}`,
    };
  }

  if (useBrutality) {
    const wName = WEAPONS[winner.weaponId]?.name ?? 'bare fists';
    return {
      label: 'BRUTALITY',
      text: `Without even waiting for the finish bell, ${winner.name} ends the combo with a lightning-fast strike of ${wName}, cutting ${loser.name} down in an instant BRUTALITY!`,
      cause: `a Mortal Kombat Brutality (${wName}) by ${winner.name}`,
    };
  }

  const power = winner.powerName ?? '';
  let desc = '';
  switch (power) {
    case 'Netherrealm Hellfire':
      desc = `${winner.name} pulls back their mask to reveal a blazing spectral skull—"TOASTY!"—incinerating ${loser.name} to ash in roaring Netherrealm hellfire!`;
      break;
    case 'Lin Kuei Cryomancy':
      desc = `${winner.name} flash-freezes ${loser.name} in solid glacial crystal and shatters the ice statue into a thousand glittering shards with a single Lin Kuei palm strike!`;
      break;
    case 'Thunder-God Lightning':
      desc = `${winner.name} levitates with eyes blazing white-blue, pumping catastrophic Elder-Realm lightning through ${loser.name} until they burst in a thunderclap!`;
      break;
    case 'Shaolin Dragon Fire':
      desc = `${winner.name} morphs into a towering emerald-and-gold Shaolin Flame Dragon, clamping down on ${loser.name} in a blinding burst of fire!`;
      break;
    case 'Soul-Stealing Sorcery':
      desc = `"YOUR SOUL IS MINE!" ${winner.name} lifts ${loser.name} into the air, ripping glowing emerald spirit essence out until ${loser.name} collapses as a desiccated husk!`;
      break;
    case 'Temporal Sand Manipulation':
      desc = `${winner.name} traps ${loser.name} inside an accelerating sphere of golden Hourglass sand, aging their armor to dust and shattering them in a temporal flash!`;
      break;
    case 'Osh-Tekk Blood & Sun Magik':
      desc = `${winner.name} raises their blade to the crimson Outworld sky, focusing a blinding Osh-Tekk solar beam that reduces ${loser.name} to glowing embers!`;
      break;
    case 'Edenian Banshee Scream':
      desc = `${winner.name} floats inches above the sand and unleashes an ear-splitting purple Edenian banshee shriek that blasts ${loser.name} clean off their feet!`;
      break;
    case 'Tarkatan Arm-Blades':
      desc = `${winner.name} lets out a feral Tarkatan roar, impaling ${loser.name} high on twin serrated forearm blades before tossing them aside!`;
      break;
    case 'Saurian Acid & Invisibility':
      desc = `${winner.name} uncloaks directly in front of ${loser.name} and unleashes a pressurized stream of sizzling emerald Zaterran acid!`;
      break;
    case 'Shadow-Clone Wraith Art':
      desc = `${winner.name} opens twin abyssal portals above and below ${loser.name} as a pitch-black shadow-clone finishes the strike from the void!`;
      break;
    case 'Shadow-Kick Stunt Force':
      desc = `${winner.name} drops sunglasses onto the sand, delivers a triple-afterimage emerald Shadow Uppercut that sends ${loser.name} flying across the ring, and flashes a grin!`;
      break;
    case 'Cyber Lin Kuei Rocket & Net':
      desc = `${winner.name} locks ${loser.name} in a shimmering energy net and deploys a trio of whistling Cyber Lin Kuei chest-bombs that detonate in unison!`;
      break;
    case 'Special Forces Energy-Ring Combat':
      desc = `${winner.name} blows a sparkling pink Special Forces plasma kiss that ignites ${loser.name} in a crisp military demolition blast!`;
      break;
    case 'Black Dragon Cybernetic Eye-Laser':
      desc = `${winner.name} cranks their crimson cybernetic optic to maximum output, carving a smoking Black Dragon trench straight through ${loser.name}!`;
      break;
    case 'Matoka Ancestral Spirit-Weaving':
      desc = `${winner.name} crosses twin glowing emerald tomahawks skyward, calling down an ancestral Matoka thunderbolt that strikes ${loser.name} dead center!`;
      break;
    case 'Ermac Telekinetic Soul-Lift':
      desc = `"WE ARE MANY!" ${winner.name} suspends ${loser.name} in blazing emerald telekinesis, snapping their limbs inward before slamming them into a crater!`;
      break;
    case 'Wind-God Fujin Tempest':
      desc = `${winner.name} whips a screaming Elder-Realm cyclone around ${loser.name}, lifting them skyward and slicing through the tempest with a gleaming wind-blade!`;
      break;
    case 'Tremor Earth-Shaker Magma':
      desc = `${winner.name} slams granite-armored fists into the sand, raising twin walls of jagged stone that crush ${loser.name} in a burst of molten magma!`;
      break;
    case 'Vaeternian Blood-Wing Vampirism':
      desc = `${winner.name} spreads towering crimson wings, swooping down to drain ${loser.name}’s lifeblood in a swirling Vaeternian vortex!`;
      break;
    case 'Kytinn Swarm-Hive Venom':
      desc = `${winner.name} pins ${loser.name} with razor chitinous limbs and unleashes a devouring swarm of venomous Kytinn wasps from within!`;
      break;
    case 'Chaosrealm Contortion & Ruin':
      desc = `Laughing maniacally as their joints crack at impossible angles, ${winner.name} detonates a volatile Chaosrealm ruin-orb right in ${loser.name}’s chest!`;
      break;
    case 'Orderrealm Seidan Lava-Burst':
      desc = `${winner.name} pronounces Seidan martial judgment and slams their heel down, engulfing ${loser.name} in a disciplined geyser of volcanic lava!`;
      break;
    case 'Outworld Gunslinger Trick-Shot':
      desc = `${winner.name} flicks a spinning gold koin over ${loser.name}’s shoulder and fires a single ricochet round that drops ${loser.name} cold before the koin hits the sand!`;
      break;
    default:
      desc = `${winner.name} delivers a devastating kombat finisher that leaves ${loser.name} broken on the Outworld sand!`;
      break;
  }

  return {
    label: 'FATALITY',
    text: desc,
    cause: `a ${power ? `${power} ` : ''}Fatality by ${winner.name}`,
  };
}

export function runMortalKombatPrePvpExchange(
  state: EngineState,
  sideA: TributeState[],
  sideB: TributeState[],
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string,
  applyWoundCb: (victim: TributeState, causeDesc: string) => void
): void {
  const livingA = sideA.filter((t) => t.alive && !isCriticallyIncapacitated(state, t));
  const livingB = sideB.filter((t) => t.alive && !isCriticallyIncapacitated(state, t));
  if (livingA.length === 0 || livingB.length === 0) return;

  // 1. Clan Rivalry Dramatic Callout (once per clash)
  for (const a of livingA) {
    let rivalryFound = false;
    for (const b of livingB) {
      const rivalry = getMortalKombatClanRivalry(a, b);
      if (rivalry && rng() < 0.42) {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `CLAN RIVALRY (${rivalry}): ${a.name} (${a.powerCategory}) locks eyes with ${b.name} (${b.powerCategory}) in ${locLabel(state, a.location)}—"ROUND ONE... FIGHT!"`,
          involvedIds: [a.id, b.id],
        });
        rivalryFound = true;
        break;
      }
    }
    if (rivalryFound) break;
  }

  // 2. Fatal Blow / X-Ray Comeback Trigger
  const tryFatalBlow = (attackers: TributeState[], defenders: TributeState[]) => {
    for (const atk of attackers) {
      const bs = ensureMkTribute(atk);
      const injured = atk.criticalInjuries.length > 0;
      if (!bs.mkFatalBlowUsed && (bs.mkFatalBlowReady || injured) && defenders.length > 0 && rng() < 0.68) {
        const target = pick(defenders, rng);
        bs.mkFatalBlowUsed = true;
        bs.mkFatalBlowReady = false;
        const flavor = getFatalBlowFlavor(atk, target);
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `FATAL BLOW! Cornered and bleeding, ${atk.name} unleashes a desperate X-Ray comeback—${flavor}!`,
          involvedIds: [atk.id, target.id],
        });
        applyWoundCb(target, `${atk.name}’s Fatal Blow`);
        return true;
      }
    }
    return false;
  };

  if (!tryFatalBlow(livingA, livingB)) {
    tryFatalBlow(livingB, livingA);
  }

  // 3. Tactical Opening Tech: Cyber Lin Kuei Net or Shadow-Clone Portal Ambush
  const allPairs: Array<{ atk: TributeState; def: TributeState }> = [
    { atk: pick(livingA, rng), def: pick(livingB, rng) },
    { atk: pick(livingB, rng), def: pick(livingA, rng) },
  ];
  for (const { atk, def } of allPairs) {
    if (!atk.alive || !def.alive) continue;
    if (atk.powerName === 'Cyber Lin Kuei Rocket & Net' && rng() < 0.22) {
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        text: `CYBER NET LOCK: ${atk.name} fires a glowing emerald Lin Kuei capture net that tangles ${def.name}’s limbs right before the clash!`,
        involvedIds: [atk.id, def.id],
      });
      applyWoundCb(def, `${atk.name}’s Cyber Lin Kuei micro-missile`);
      break;
    }
    if (atk.powerName === 'Shadow-Clone Wraith Art' && rng() < 0.20) {
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        text: `SHADOW PORTAL AMBUSH: A pitch-black wraith clone erupts behind ${def.name}, landing a blindside strike for ${atk.name}!`,
        involvedIds: [atk.id, def.id],
      });
      applyWoundCb(def, `${atk.name}’s Netherrealm shadow-clone`);
      break;
    }
  }
}

export function tryMortalKombatPreventDeath(
  victim: TributeState,
  cause: string,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string
): boolean {
  const bs = victim.biomeState;
  if (!bs || !victim.alive) return false;
  const lowerCause = cause.toLowerCase();

  // 1. Kronika's Hourglass Shard: Guaranteed 1-time lethal time-rewind!
  if (bs.mkHasHourglassShard) {
    bs.mkHasHourglassShard = false;
    if (victim.criticalInjuries.length > 0) {
      victim.criticalInjuries.shift();
    }
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      text: `KRONIKA'S HOURGLASS REWIND! Golden sand erupts as ${victim.name}’s Hourglass Shard shatters—rewinding time three seconds to undo the fatal blow (${cause})!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  // 2. Temporal Sand Manipulation passive 1-time narrow save (non-execution)
  if (
    victim.powerName === 'Temporal Sand Manipulation' &&
    bs.mkMercySparedById !== 'temporal_saved' &&
    !/execut|fatality|brutality|finish/i.test(lowerCause) &&
    rng() < 0.35
  ) {
    bs.mkMercySparedById = 'temporal_saved';
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      text: `TEMPORAL SHIFT: ${victim.name} freezes a pocket of Hourglass sand at the exact millisecond of impact, stepping clear of the lethal strike (${cause})!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  return false;
}

export function handleMortalKombatKillRewards(
  state: EngineState,
  killer: TributeState | null,
  victim: TributeState,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string,
  applyWoundCb: (victim: TributeState, causeDesc: string) => void
): void {
  const sys = ensureMkSys(state);
  const vbs = victim.biomeState;

  // 1. Loot unique Outworld Relics from slain victim
  if (killer && killer.alive && vbs) {
    const kbs = ensureMkTribute(killer);
    const looted: string[] = [];
    if (vbs.mkHasShinnokAmulet) {
      vbs.mkHasShinnokAmulet = false;
      kbs.mkHasShinnokAmulet = true;
      looted.push("Shinnok's Amulet");
    }
    if (vbs.mkHasDragonMedallion) {
      vbs.mkHasDragonMedallion = false;
      kbs.mkHasDragonMedallion = true;
      looted.push('The Dragon Medallion');
    }
    if (vbs.mkHasHourglassShard) {
      vbs.mkHasHourglassShard = false;
      kbs.mkHasHourglassShard = true;
      looted.push("Kronika's Hourglass Shard");
    }
    if (looted.length > 0) {
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `OUTWORLD RELIC CLAIMED: Standing over ${victim.name}, ${killer.name} seizes ${looted.join(' and ')}!`,
        involvedIds: [killer.id, victim.id],
      });
    }

    // 2. Win Streak & Flawless Victory (earned & impactful, not spammy)
    kbs.mkWinStreak = (kbs.mkWinStreak ?? 0) + 1;
    if (killer.criticalInjuries.length === 0 && rng() < 0.22) {
      addMkPopularity(killer, 2);
      killer.donationFund = (killer.donationFund ?? 0) + 15;
      logs.push({
        id: makeEntryId(),
        category: 'sponsor',
        text: `FLAWLESS VICTORY! Without taking a scratch against ${victim.name}, ${killer.name} draws thunderous roars from Shao Kahn’s Koliseum (+2 Popularity, +$15 Sponsor Funds)!`,
        involvedIds: [killer.id],
      });
    }

    // 3. Soul-Stealing Sorcery harvest
    if (killer.powerName === 'Soul-Stealing Sorcery') {
      kbs.mkSoulsHarvested = (kbs.mkSoulsHarvested ?? 0) + 1;
      killer.hunger = Math.max(0, killer.hunger - 1);
      killer.thirst = Math.max(0, killer.thirst - 1);
      if (killer.criticalInjuries.length > 0) {
        killer.criticalInjuries.shift();
      }
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `"YOUR SOUL IS MINE!" ${killer.name} absorbs ${victim.name}’s emerald spirit energy (${kbs.mkSoulsHarvested} soul${kbs.mkSoulsHarvested === 1 ? '' : 's'} harvested), restoring vigor and mending battle damage!`,
        involvedIds: [killer.id, victim.id],
      });
    }

    // 4. Osh-Tekk Blood Magik, Vaeternian Vampirism, OR Vampire Kombat lifesteal
    if (
      killer.criticalInjuries.length > 0 &&
      (killer.powerName === 'Osh-Tekk Blood & Sun Magik' ||
        killer.powerName === 'Vaeternian Blood-Wing Vampirism' ||
        sys.mkActiveLuckModifier === 'vampire_kombat')
    ) {
      killer.criticalInjuries.shift();
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text:
          sys.mkActiveLuckModifier === 'vampire_kombat'
            ? `VAMPIRE KOMBAT: Crimson mist spirals off ${victim.name} into ${killer.name}, knitting a critical wound shut!`
            : killer.powerName === 'Vaeternian Blood-Wing Vampirism'
            ? `VAETERNIAN BLOOD-DRAIN: ${killer.name} siphons crimson vitality from ${victim.name}, knitting a critical injury shut!`
            : `OSH-TEKK BLOOD MAGIK: ${killer.name} draws raw blood-vitality from the defeat of ${victim.name}, mending a critical injury!`,
        involvedIds: [killer.id],
      });
    }

    // 5. Exploding Corpses Test Your Luck Modifier
    if (sys.mkActiveLuckModifier === 'exploding_corpses' && killer.alive) {
      if (killer.dex >= 4 || rng() < 0.55) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `EXPLODING CORPSES: ${victim.name}’s body detonates in violent Outworld hellfire, but ${killer.name} backflips clear of the blast!`,
          involvedIds: [killer.id],
        });
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `EXPLODING CORPSES: ${victim.name}’s body detonates in violent Outworld hellfire, scorching ${killer.name} in the blast!`,
          involvedIds: [killer.id],
        });
        applyWoundCb(killer, 'Exploding Corpse hellfire blast');
      }
    }
  }
}

function getDuelPowerScore(t: TributeState, state: EngineState, isNight: boolean, rng: () => number): number {
  const w = WEAPONS[t.weaponId];
  const a = t.armorId ? ARMORS[t.armorId] : null;
  const wTier = w?.tier ?? 0;
  const aTier = a?.tier ?? 0;
  const statVal =
    w?.statType === 'strength'
      ? t.str
      : w?.statType === 'dex'
      ? t.dex
      : Math.max(t.str, t.dex);
  const injPenalty = t.criticalInjuries.length * 1.4;
  return (
    statVal * 1.15 +
    wTier * 1.0 +
    aTier * 0.8 +
    (t.powerLevel ?? 3) * 0.36 +
    getMortalKombatCombatBonus(t, state, isNight) -
    injPenalty +
    rng() * 4.4
  );
}

export function processMortalKombatPhaseMechanics(
  state: EngineState,
  pageKind: PageKind,
  dayNumber: number,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string,
  killTributeCb: (victim: TributeState, cause: string, killerId: string | null, logs: LogEntry[]) => void,
  applyWoundCb: (victim: TributeState, causeDesc: string) => void
): void {
  const sys = ensureMkSys(state);
  const living = getLiving(state);
  if (living.length <= 1) return;
  const isNight = pageKind === 'night';

  // Ensure boss/krypt initialized even on resumed saves
  if (!sys.mkBossName) {
    initMortalKombatState(state, rng);
  }

  // --- 0. FATAL BLOW METER CHARGING ---
  for (const t of living) {
    const bs = ensureMkTribute(t);
    if (!bs.mkFatalBlowUsed && !bs.mkFatalBlowReady && t.criticalInjuries.length > 0) {
      bs.mkFatalBlowReady = true;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `FATAL BLOW CHARGED: Wounded and refusing to yield, ${t.name} ignites a blazing crimson Fatal Blow aura (+2.2 Combat in their next clash)!`,
        involvedIds: [t.id],
      });
    }
  }

  // --- 1. TEST YOUR LUCK ROTATING MODIFIER (skips bloodbath) ---
  if (pageKind !== 'bloodbath' && rng() < 0.48) {
    const modifiers: MkLuckModifier[] = [
      'blood_rain',
      'ice_floor',
      'double_damage',
      'vampire_kombat',
      'exploding_corpses',
      'none',
    ];
    const choices = modifiers.filter((m) => m !== sys.mkActiveLuckModifier);
    const nextMod = pick(choices, rng);
    sys.mkActiveLuckModifier = nextMod;
    if (nextMod !== 'none') {
      const info = LUCK_MODIFIER_LABELS[nextMod];
      logs.push({
        id: makeEntryId(),
        category: 'gamemaker',
        text: `TEST YOUR LUCK — ${info.title.toUpperCase()}: Shao Kahn spins the Outworld Kombat Reel! ${info.desc}`,
        involvedIds: [],
      });
    }
  }

  // --- 2. SHANG TSUNG NON-ALLIED TOURNAMENT CHALLENGE (skips bloodbath) ---
  const mkDuelBias = Boolean(state.config.mkTournamentDuelBiasEnabled);
  const mkBrutal = (state.config.mkFatalityLethality ?? 'standard') === 'klassic_brutal';
  const duelAttempts = mkDuelBias && living.length >= 10 ? 2 : 1;
  const duelTriggerOdds = mkDuelBias ? 0.85 : 0.44;
  for (let dIdx = 0; dIdx < duelAttempts; dIdx++) {
    const curLivingForDuel = getLiving(state);
    if (pageKind === 'bloodbath' || curLivingForDuel.length < 2 || rng() >= duelTriggerOdds) break;
    // Build list of valid non-allied, non-lover pairs
    const pairs: Array<[TributeState, TributeState]> = [];
    for (let i = 0; i < curLivingForDuel.length; i++) {
      for (let j = i + 1; j < curLivingForDuel.length; j++) {
        if (!areAlliedOrLovers(curLivingForDuel[i], curLivingForDuel[j])) {
          pairs.push([curLivingForDuel[i], curLivingForDuel[j]]);
        }
      }
    }
    if (pairs.length > 0) {
      // Prefer a clan-rivalry pair when available!
      const rivalPairs = pairs.filter(([a, b]) => getMortalKombatClanRivalry(a, b) !== null);
      const [a, b] = rivalPairs.length > 0 && rng() < 0.65 ? pick(rivalPairs, rng) : pick(pairs, rng);
      sys.mkDuelCount = (sys.mkDuelCount ?? 0) + 1;

      const duelLoc: LocationId = rng() < 0.45 ? 'cornucopia' : a.location;
      const rivalryTag = getMortalKombatClanRivalry(a, b);
      const scoreA = getDuelPowerScore(a, state, isNight, rng);
      const scoreB = getDuelPowerScore(b, state, isNight, rng);
      const winner = scoreA >= scoreB ? a : b;
      const loser = winner.id === a.id ? b : a;
      const wbs = ensureMkTribute(winner);

      // Consume Fatal Blow if either had it charged for this tournament bout
      if (wbs.mkFatalBlowReady && !wbs.mkFatalBlowUsed) {
        wbs.mkFatalBlowReady = false;
        wbs.mkFatalBlowUsed = true;
      }

      const introPrefix = rivalryTag
        ? `MORTAL KOMBAT DUEL #${sys.mkDuelCount} (${rivalryTag}) in ${locLabel(state, duelLoc)}`
        : `MORTAL KOMBAT DUEL #${sys.mkDuelCount} in ${locLabel(state, duelLoc)}`;

      // Outcome A: FRIENDSHIP (good morality / peaceful fighters — nearly disabled in Klassic Brutal mode!)
      if (!mkBrutal && winner.morality === 'good' && rng() < 0.32) {
        addMkPopularity(winner, 2.5);
        addMkPopularity(loser, 1.5);
        winner.insanityPoints = Math.max(0, (winner.insanityPoints ?? 0) - 10);
        loser.insanityPoints = Math.max(0, (loser.insanityPoints ?? 0) - 8);
        const friendshipActs = [
          `conjures a shimmering rainbow and hands ${loser.name} a miniature stuffed teddy bear`,
          `pulls out twin saxophones and jams a victorious Outworld jazz solo with ${loser.name}`,
          `carves a dazzling ice-sculpture fountain and serves ${loser.name} a steaming cup of Shaolin tea`,
          `puts on dark sunglasses, signs a glossy headshot, and tosses it to a stunned ${loser.name}`,
        ];
        logs.push({
          id: makeEntryId(),
          category: 'social',
          text: `${introPrefix}: Shang Tsung summons ${a.name} and ${b.name} into the sealed ring! ${winner.name} defeats ${loser.name}—then shocks Shao Kahn with a rare FRIENDSHIP, ${pick(friendshipActs, rng)}!`,
          involvedIds: [winner.id, loser.id],
        });
      }
      // Outcome B: MERCY (non-evil reprieve — drastically reduced in Klassic Brutal mode!)
      else if (winner.morality !== 'evil' && rng() < (mkBrutal ? 0.04 : 0.18)) {
        const lbs = ensureMkTribute(loser);
        lbs.mkMercySparedById = winner.id;
        if (!loser.sparedByIds.includes(winner.id)) {
          loser.sparedByIds.push(winner.id);
        }
        addMkPopularity(winner, 2);
        applyWoundCb(loser, `${winner.name}’s Tournament Kombat strike`);
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `${introPrefix}: ${winner.name} beats ${loser.name} to their knees—then steps back and declares MERCY! Battered and bleeding, ${loser.name} is granted a second chance to survive Outworld!`,
          involvedIds: [winner.id, loser.id],
        });
      }
      // Outcome C: LETHAL FINISHER (Stage Fatality / Brutality / Power Fatality)
      else {
        const useStageFatality = rng() < (mkBrutal ? 0.36 : 0.28);
        const wTier = WEAPONS[winner.weaponId]?.tier ?? 0;
        const useBrutality = !useStageFatality && (wTier >= 4 || winner.str >= 4 || mkBrutal) && rng() < (mkBrutal ? 0.48 : 0.28);
        const finisher = getPowerFatalityDescription(winner, loser, duelLoc, useStageFatality, useBrutality);
        sys.mkTournamentChampionId = winner.id;
        addMkPopularity(winner, 3);
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `${introPrefix}: Shang Tsung seals ${a.name} and ${b.name} in 1-on-1 Kombat! "FINISH THEM!" — ${finisher.label}: ${finisher.text}`,
          involvedIds: [winner.id, loser.id],
        });
        killTributeCb(loser, finisher.cause, winner.id, logs);
      }
    }
  }

  // Refresh living after tournament duel
  const livingAfterDuel = getLiving(state);
  if (livingAfterDuel.length <= 1) return;

  // --- 3. TEST YOUR MIGHT (STR / Power break challenge for upgrades) ---
  if (rng() < 0.34) {
    const candidates = livingAfterDuel.filter(
      (t) => (t.biomeState?.mkTestYourMightLevel ?? 0) < 3 && !isCriticallyIncapacitated(state, t)
    );
    if (candidates.length > 0) {
      const challenger = pick(candidates, rng);
      const bs = ensureMkTribute(challenger);
      const lvl = bs.mkTestYourMightLevel ?? 0;
      const tiers = ['Ironwood Stack', 'Outworld Obsidian Slab', 'Titanium-Diamond Block'];
      const slab = tiers[Math.min(2, lvl)];
      const threshold = 5.2 + lvl * 1.5;
      const roll = challenger.str * 1.05 + (challenger.powerLevel ?? 2) * 0.22 + rng() * 3.4;

      if (roll >= threshold) {
        bs.mkTestYourMightLevel = lvl + 1;
        challenger.donationFund = (challenger.donationFund ?? 0) + 20;
        let lootMsg = '';
        if (lvl === 0) {
          const arm = rng() < 0.5 ? 'mk_shinobi_garb' : 'mk_edenian_cuirass';
          if (maybeEquipBetterMkArmor(challenger, arm)) {
            lootMsg = ` and claims ${ARMORS[arm].name} from the victor pedestal`;
          }
        } else {
          const wep = pick(MK_MID_HIGH_WEAPONS, rng);
          if (maybeEquipBetterMkWeapon(challenger, wep)) {
            lootMsg = ` and claims ${WEAPONS[wep].name} from the cracked shrine`;
          }
        }
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `TEST YOUR MIGHT: In ${locLabel(state, challenger.location)}, ${challenger.name} focuses their chi and shatters a ${slab} in one thunderous strike (+0.6 Kombat Power, +$20 Sponsor Funds${lootMsg})!`,
          involvedIds: [challenger.id],
        });
      } else {
        challenger.insanityPoints = Math.min(100, (challenger.insanityPoints ?? 0) + 5);
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `TEST YOUR MIGHT: ${challenger.name} slams both fists onto a ${slab} in ${locLabel(state, challenger.location)}, but the block refuses to crack—leaving ${challenger.name} bruised and frustrated.`,
          involvedIds: [challenger.id],
        });
      }
    }
  }

  // --- 4. THE KRYPT RAIDS & UNIQUE 1-PER-GAME OUTWORLD RELICS ---
  if (rng() < 0.38) {
    const kryptLoc = sys.mkKryptLocation ?? 'forest';
    const localExplorers = livingAfterDuel.filter((t) => t.location === kryptLoc);
    const explorer =
      localExplorers.length > 0 ? pick(localExplorers, rng) : pick(livingAfterDuel, rng);
    const ebs = ensureMkTribute(explorer);
    sys.mkKryptRaidsCount = (sys.mkKryptRaidsCount ?? 0) + 1;

    const relicRoll = rng();
    const unspawnedRelics: Array<'amulet' | 'medallion' | 'hourglass'> = [];
    if (!sys.mkShinnokAmuletSpawned) unspawnedRelics.push('amulet');
    if (!sys.mkDragonMedallionSpawned) unspawnedRelics.push('medallion');
    if (!sys.mkHourglassShardSpawned) unspawnedRelics.push('hourglass');

    if (unspawnedRelics.length > 0 && relicRoll < 0.34) {
      const relic = pick(unspawnedRelics, rng);
      if (relic === 'amulet') {
        sys.mkShinnokAmuletSpawned = true;
        ebs.mkHasShinnokAmulet = true;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `THE KRYPT RELIC: Cracking open a sealed obsidian tomb beneath ${locLabel(state, kryptLoc)}, ${explorer.name} unearths SHINNOK'S AMULET—crimson Netherrealm lightning surges into their veins (+2.0 Combat)!`,
          involvedIds: [explorer.id],
        });
      } else if (relic === 'medallion') {
        sys.mkDragonMedallionSpawned = true;
        ebs.mkHasDragonMedallion = true;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `THE KRYPT RELIC: Inside a frost-sealed Lin Kuei sarcophagus beneath ${locLabel(state, kryptLoc)}, ${explorer.name} claims THE DRAGON MEDALLION—amplifying their kombat discipline (+1.6 Combat, +2.4 for Cryomancy)!`,
          involvedIds: [explorer.id],
        });
      } else {
        sys.mkHourglassShardSpawned = true;
        ebs.mkHasHourglassShard = true;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `THE KRYPT RELIC: Beneath ${locLabel(state, kryptLoc)}, ${explorer.name} pries KRONIKA'S HOURGLASS SHARD from a golden pedestal—capable of rewinding time once to cheat death!`,
          involvedIds: [explorer.id],
        });
      }
      sys.mkKryptLocation = pick(OUTER_LOCATIONS, rng);
    } else if (relicRoll < 0.68) {
      // High-tier Krypt chest gear
      const findArmor = rng() < 0.42;
      if (findArmor) {
        const armId = rng() < 0.35 ? 'mk_outworld_plate' : 'mk_edenian_cuirass';
        const equipped = maybeEquipBetterMkArmor(explorer, armId);
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: equipped
            ? `THE KRYPT CHEST: Unlocking a chained soul-chest in ${locLabel(state, kryptLoc)}, ${explorer.name} dons ${ARMORS[armId].name}!`
            : `THE KRYPT CHEST: ${explorer.name} loots a soul-chest in ${locLabel(state, kryptLoc)}, recovering emergency Outworld rations and medical salves!`,
          involvedIds: [explorer.id],
        });
        if (!equipped) {
          explorer.treatedFood = (explorer.treatedFood ?? 0) + 1;
          explorer.bandages = (explorer.bandages ?? 0) + 1;
        }
      } else {
        const wepId = pick(MK_ELITE_WEAPONS, rng);
        const equipped = maybeEquipBetterMkWeapon(explorer, wepId);
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: equipped
            ? `THE KRYPT ARMORY: Shattering a Shao Kahn skull-chest in ${locLabel(state, kryptLoc)}, ${explorer.name} claims ${WEAPONS[wepId].name}!`
            : `THE KRYPT ARMORY: ${explorer.name} pries open a skull-chest in ${locLabel(state, kryptLoc)}, grabbing spare bandages and +$25 in Koins!`,
          involvedIds: [explorer.id],
        });
        if (!equipped) {
          explorer.bandages = (explorer.bandages ?? 0) + 1;
          explorer.donationFund = (explorer.donationFund ?? 0) + 25;
        }
      }
    } else if (relicRoll < 0.85) {
      // Krypt Spider Ambush!
      if (explorer.dex >= 4 || rng() < 0.5) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `THE KRYPT AMBUSH: A towering Kytinn Krypt Spider drops from the vault ceiling above ${explorer.name} in ${locLabel(state, kryptLoc)}, but ${explorer.name} slices through its legs and escapes!`,
          involvedIds: [explorer.id],
        });
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `THE KRYPT AMBUSH: A venomous Krypt Spider lunges from the shadows beneath ${locLabel(state, kryptLoc)}, sinking jagged fangs into ${explorer.name}!`,
          involvedIds: [explorer.id],
        });
        applyWoundCb(explorer, 'Krypt Spider venomous fangs');
      }
    } else {
      // Iconic Krypt Jump-Scare Wraith!
      explorer.insanityPoints = Math.min(100, (explorer.insanityPoints ?? 0) + 18);
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        text: `KRYPT JUMP-SCARE: A shrieking Netherrealm Wraith lunges out of a dark alcove straight into ${explorer.name}’s face inside ${locLabel(state, kryptLoc)}—leaving ${explorer.name} badly rattled (+18 Trauma)!`,
        involvedIds: [explorer.id],
      });
    }
  }

  // --- 5. ROAMING SUB-BOSS: GORO OR MOTARO ---
  if (state.config.mkShokanChampionsEnabled !== false && !sys.mkBossDefeated && dayNumber >= 1 && rng() < 0.34) {
    const bossName = sys.mkBossName ?? 'Goro';
    const bossTitle =
      bossName === 'Goro' ? 'Goro, Four-Armed Prince of Shokan' : 'Motaro, Centaurian General of Outworld';
    const nextLoc = pick(ALL_LOCATIONS, rng);
    sys.mkBossLocation = nextLoc;

    const defenders = getLiving(state).filter((t) => t.location === nextLoc && !isCriticallyIncapacitated(state, t));
    if (defenders.length === 0) {
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `SUB-BOSS PATROL: Earth-shaking footsteps echo through ${locLabel(state, nextLoc)} as ${bossTitle} stalks the empty sector looking for challengers.`,
        involvedIds: [],
      });
    } else {
      // Up to 2 allied/same-sector fighters confront the Sub-Boss
      const lead = pick(defenders, rng);
      const ally = defenders.find((d) => d.id !== lead.id && areAlliedOrLovers(lead, d));
      const party = ally ? [lead, ally] : [lead];
      const partyScore =
        party.reduce((sum, p) => sum + getDuelPowerScore(p, state, isNight, rng), 0) +
        (party.length > 1 ? 1.5 : 0);
      const bossScore = (bossName === 'Goro' ? 13.0 : 12.6) + rng() * 3.8;

      const partyNames = party.map((p) => p.name).join(' and ');
      const bringDownVerb = party.length === 1 ? 'brings down' : 'bring down';
      const tradeVerb = party.length === 1 ? 'trades' : 'trade';
      const scrambleVerb = party.length === 1 ? 'scrambles' : 'scramble';
      if (partyScore >= bossScore) {
        sys.mkBossHp = Math.max(0, (sys.mkBossHp ?? 3) - (party.length > 1 ? 2 : 1));
        if ((sys.mkBossHp ?? 0) <= 0) {
          sys.mkBossDefeated = true;
          sys.mkBossLocation = null;
          const trophyWep = maybeEquipBetterMkWeapon(lead, 'mk_wrath_hammer');
          const trophyArm = maybeEquipBetterMkArmor(lead, 'mk_outworld_plate');
          for (const p of party) {
            addMkPopularity(p, 4);
            p.donationFund = (p.donationFund ?? 0) + 40;
            recordRandomEnemyKill(p, `${bossName} (Boss)`, 1);
          }
          const lootTxt =
            trophyWep && trophyArm
              ? `claiming Shao Kahn's Wrath Hammer and Outworld Warlord Plate`
              : trophyWep
              ? `claiming Shao Kahn's Wrath Hammer`
              : trophyArm
              ? `claiming Shao Kahn's Outworld Warlord Plate`
              : `earning legendary Outworld renown`;
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            text: `SUB-BOSS SLAIN! In an earth-shattering clash at ${locLabel(state, nextLoc)}, ${partyNames} ${bringDownVerb} ${bossTitle}—${lootTxt} (+4 Popularity, +$40 Sponsor Funds)!`,
            involvedIds: party.map((p) => p.id),
          });
        } else {
          for (const p of party) {
            addMkPopularity(p, 1.5);
          }
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            text: `SUB-BOSS CLASH: ${partyNames} ${tradeVerb} thunderous blows with ${bossTitle} in ${locLabel(state, nextLoc)}, staggering the towering sub-boss and forcing it to retreat (${sys.mkBossHp} HP left)!`,
            involvedIds: party.map((p) => p.id),
          });
        }
      } else {
        const target = pick(party, rng);
        const lethal =
          partyScore + 2.2 < bossScore &&
          (target.criticalInjuries.length > 0 || (party.length === 1 && rng() < 0.45));
        if (lethal) {
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            text: `SUB-BOSS CRUSH: ${bossTitle} catches ${target.name} in ${locLabel(state, nextLoc)} and delivers a catastrophic finishing slam!`,
            involvedIds: [target.id],
          });
          killTributeCb(target, `crushed by ${bossTitle}`, null, logs);
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            text: `SUB-BOSS AMBUSH: ${bossTitle} slams ${target.name} across ${locLabel(state, nextLoc)} with bone-rattling force before ${partyNames} ${scrambleVerb} clear!`,
            involvedIds: party.map((p) => p.id),
          });
          applyWoundCb(target, `${bossTitle}’s crushing slam`);
        }
      }
    }
  }
}

export function getMortalKombatTributeTags(t: TributeState): string[] {
  const bs = t.biomeState;
  if (!bs) return [];
  const tags: string[] = [];
  if (bs.mkFatalBlowReady && !bs.mkFatalBlowUsed && t.alive) tags.push('Fatal Blow Ready');
  if (bs.mkHasShinnokAmulet) tags.push("Shinnok's Amulet");
  if (bs.mkHasDragonMedallion) tags.push('Dragon Medallion');
  if (bs.mkHasHourglassShard) tags.push('Hourglass Shard');
  if ((bs.mkWinStreak ?? 0) >= 2) tags.push(`Streak x${bs.mkWinStreak}`);
  if ((bs.mkSoulsHarvested ?? 0) > 0) tags.push(`Souls x${bs.mkSoulsHarvested}`);
  return tags;
}

export function getMortalKombatUniqueItemBadges(t: TributeState): BiomeUniqueItemBadge[] {
  const bs = t.biomeState;
  if (!bs) return [];
  const badges: BiomeUniqueItemBadge[] = [];
  if (bs.mkFatalBlowReady && !bs.mkFatalBlowUsed && t.alive) {
    badges.push({ label: 'Fatal Blow Charged', detail: '+2.2 Comeback Strike', tone: 'rose' });
  }
  if (bs.mkHasShinnokAmulet) {
    badges.push({ label: "Shinnok's Amulet", detail: '+2.0 Netherrealm Power', tone: 'purple' });
  }
  if (bs.mkHasDragonMedallion) {
    badges.push({
      label: 'The Dragon Medallion',
      detail: t.powerName === 'Lin Kuei Cryomancy' ? '+2.4 Cryomancy Surge' : '+1.6 Kombat Power',
      tone: 'sky',
    });
  }
  if (bs.mkHasHourglassShard) {
    badges.push({ label: "Kronika's Hourglass Shard", detail: '1× Time-Rewind Save', tone: 'amber' });
  }
  if ((bs.mkTestYourMightLevel ?? 0) > 0) {
    badges.push({
      label: `Test Your Might Lv.${bs.mkTestYourMightLevel}`,
      detail: `+${((bs.mkTestYourMightLevel ?? 0) * 0.6).toFixed(1)} Combat`,
      tone: 'amber',
    });
  }
  if ((bs.mkWinStreak ?? 0) >= 2) {
    badges.push({ label: `Kombat Streak ×${bs.mkWinStreak}`, detail: 'Koliseum Favorite', tone: 'rose' });
  }
  if ((bs.mkSoulsHarvested ?? 0) > 0) {
    badges.push({
      label: `Souls Harvested ×${bs.mkSoulsHarvested}`,
      detail: 'Soul-Stealing Power',
      tone: 'emerald',
    });
  }
  return badges;
}

export function getMortalKombatMapOverlay(state: EngineState): BiomeMapOverlayState | null {
  const sys = state.biomeSystemState;
  if (!sys) return null;

  const entities: BiomeMapEntity[] = [];
  const sectorOverlays: Partial<Record<LocationId, BiomeSectorOverlay>> = {};
  const addBadge = (
    loc: LocationId,
    label: string,
    tone: 'danger' | 'warn' | 'info' | 'magic'
  ) => {
    if (!sectorOverlays[loc]) sectorOverlays[loc] = { badges: [] };
    sectorOverlays[loc]!.badges.push({ label, tone });
  };

  if (!sys.mkBossDefeated && sys.mkBossLocation) {
    const bossName = sys.mkBossName ?? 'Goro';
    entities.push({
      id: 'mk_sub_boss',
      name: bossName,
      location: sys.mkBossLocation,
      colorHex: '#DC2626',
      icon: 'giant',
      detail: `${bossName} (${sys.mkBossHp ?? 3} HP)`,
    });
    addBadge(sys.mkBossLocation, `${bossName} Stalking`, 'danger');
  }

  if (sys.mkKryptLocation) {
    addBadge(sys.mkKryptLocation, 'The Krypt Entrance', 'magic');
  }

  const mod = (sys.mkActiveLuckModifier ?? 'none') as MkLuckModifier;
  const modInfo = LUCK_MODIFIER_LABELS[mod];
  const duelCount = sys.mkDuelCount ?? 0;

  return {
    bannerTitle:
      mod !== 'none'
        ? `TEST YOUR LUCK: ${modInfo.title.toUpperCase()}`
        : `MORTAL KOMBAT TOURNAMENT — ${duelCount} DUEL${duelCount === 1 ? '' : 'S'} FOUGHT`,
    bannerDetail:
      mod !== 'none'
        ? modInfo.desc
        : sys.mkBossDefeated
        ? 'Outworld Sub-Boss defeated — Kombatants battle for the Koliseum crown.'
        : `${sys.mkBossName ?? 'Goro'} patrols Outworld while fighters raid The Krypt for Elder Relics.`,
    entities,
    sectorOverlays,
  };
}
