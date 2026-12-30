import type { ArenaThemeId, EngineState, LocationId, LogEntry, TributeState } from './types';
import { getArenaTheme } from './arenaThemes';
import { runFnafUniqueHazard } from './fnafSystem';
import { runWonkaUniqueHazard } from './wonkaSystem';
import { runLabyrinthUniqueHazard } from './labyrinthSystem';
import { isHolidayBiome, runHolidayBiomeUniqueHazard } from './holidayBiomesSystem';
import { runWonderlandUniqueHazard } from './wonderlandSystem';
import { isAlienFranchiseBiome, runAlienBiomesUniqueHazard } from './alienBiomesSystem';
import { isPredatorFranchiseBiome, runPredatorBiomesUniqueHazard } from './predatorBiomesSystem';
import { isNutcrackerBiome, runNutcrackerUniqueHazard } from './nutcrackerSystem';

export interface UniqueHazardCallbacks {
  injure: (
    victim: TributeState,
    kind: 'blunt' | 'claw_gash' | 'burn' | 'poison' | 'hypothermia',
    makeText: (part: string) => string
  ) => void;
  kill: (victim: TributeState, cause: string, killerId: string | null) => void;
  makeLogId: () => string;
  rng?: () => number;
}

const UNIQUE_HAZARD_BIOMES = new Set<ArenaThemeId>([
  'fnaf_pizzeria',
  'abandoned_waterpark',
  'alcatraz_prison',
  'sinking_ocean_liner',
  'abandoned_subway',
  'biodome',
  'jurassic_caldera',
  'ice_age',
  'arctic_station',
  'halo_ring',
  'godzilla_tokyo',
  'willy_wonka_factory',
  'labyrinth_maze',
  'north_pole',
  'cursed_fairground',
  'rose_chateau',
  'leprechaun_isles',
  'candy_wonderland',
  'candyland',
  'wonderland',
  'orbital_station',
  'hadleys_hope',
  'predator_jungle',
  'avp_pyramid',
  'nutcracker_kingdom',
]);

export function hasUniqueBiomeHazards(biomeId: ArenaThemeId | undefined): boolean {
  return Boolean(biomeId && UNIQUE_HAZARD_BIOMES.has(biomeId));
}

function getPronouns(t: TributeState): { subj: string; obj: string; poss: string; refl: string } {
  if (t.pronouns === 'he/him') return { subj: 'he', obj: 'him', poss: 'his', refl: 'himself' };
  if (t.pronouns === 'she/her') return { subj: 'she', obj: 'her', poss: 'her', refl: 'herself' };
  return { subj: 'they', obj: 'them', poss: 'their', refl: 'themselves' };
}

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

/**
 * Triggers one of the biome-authentic unique environmental hazards for overhauled biomes
 * (replacing generic reskinned poison berries / jabberjays / tracker jackers).
 */
export function runUniqueBiomeHazard(
  state: EngineState,
  party: TributeState[],
  logs: LogEntry[],
  cb: UniqueHazardCallbacks
): boolean {
  const biomeId = state.config.arenaThemeId;
  if (!biomeId || !UNIQUE_HAZARD_BIOMES.has(biomeId)) return false;
  const livingParty = party.filter((m) => m.alive);
  if (livingParty.length === 0) return false;
  const rng = cb.rng ?? Math.random;
  const victim = pick(livingParty, rng);
  const loc: LocationId = victim.location;
  const theme = getArenaTheme(biomeId);
  const locName = theme.locationLabels[loc];
  const p = getPronouns(victim);
  const secondVariant = rng() < 0.5;

  // 0. Freddy's After-Hours Pizzeria
  if (biomeId === 'fnaf_pizzeria') {
    return runFnafUniqueHazard(state, victim, logs, {
      kill: cb.kill,
      injure: (v, kind, makeText) => cb.injure(v, kind, makeText),
      makeEntryId: cb.makeLogId,
      rng,
    });
  }

  // 0b. Willy Wonka's Chocolate Factory
  if (biomeId === 'willy_wonka_factory') {
    return runWonkaUniqueHazard(state, victim, logs, {
      kill: cb.kill,
      injure: cb.injure,
      makeEntryId: cb.makeLogId,
      rng,
    });
  }

  // 0c. The Shifting Labyrinth
  if (biomeId === 'labyrinth_maze') {
    return runLabyrinthUniqueHazard(state, victim, logs, {
      kill: cb.kill,
      injure: cb.injure,
      makeEntryId: cb.makeLogId,
      rng,
    });
  }

  // 0d. Holiday Biomes (North Pole, Cursed Harvest Fairground, Rose-Thorn Château, Leprechaun, Easter, Candyland)
  if (isHolidayBiome(biomeId)) {
    return runHolidayBiomeUniqueHazard(state, victim, logs, {
      kill: cb.kill,
      injure: cb.injure,
      makeEntryId: cb.makeLogId,
      rng,
    });
  }

  // 0e. Wonderland
  if (biomeId === 'wonderland') {
    return runWonderlandUniqueHazard(state, victim, logs, {
      kill: cb.kill,
      injure: cb.injure,
      makeEntryId: cb.makeLogId,
      rng,
    });
  }

  // 0f. USCSS Nostromo (Alien, 1979) & LV-426: Hadley's Hope (Aliens, 1986)
  if (isAlienFranchiseBiome(biomeId)) {
    return runAlienBiomesUniqueHazard(state, victim, logs, {
      kill: cb.kill,
      injure: cb.injure,
      makeEntryId: cb.makeLogId,
      rng,
    });
  }

  // 0g. Val Verde Jungle (Predator, 1987) & Bouvet Island Pyramid (AVP, 2004)
  if (isPredatorFranchiseBiome(biomeId)) {
    return runPredatorBiomesUniqueHazard(state, victim, logs, {
      kill: cb.kill,
      injure: cb.injure,
      makeEntryId: cb.makeLogId,
      rng,
    });
  }

  // 0h. The Nutcracker's Toy Kingdom
  if (isNutcrackerBiome(biomeId)) {
    return runNutcrackerUniqueHazard(state, victim, logs, {
      kill: cb.kill,
      injure: cb.injure,
      makeEntryId: cb.makeLogId,
      rng,
    });
  }

  // 1. Abandoned Waterpark: Rusted Slide-Bolt Laceration & Leaking Chlorine-Tank Cloud
  if (biomeId === 'abandoned_waterpark') {
    if (!secondVariant) {
      if (victim.dex >= 3 && rng() < 0.52) {
        logs.push({
          id: cb.makeLogId(),
          category: 'hazard',
          locationId: loc,
          involvedIds: [victim.id],
          text: `RUSTED SLIDE-BOLT HAZARD: A jagged fiberglass joint juts out across ${locName}, but ${victim.name} spots the corroded steel bolt in time and sidesteps cleanly.`,
        });
      } else {
        cb.injure(
          victim,
          'claw_gash',
          (part) =>
            `RUSTED SLIDE-BOLT LACERATION! While scrambling through ${locName}, ${victim.name} snags ${p.poss} ${part} across a jagged, rusted fiberglass slide-bolt!`
        );
      }
      return true;
    }
    const avoided = victim.int >= 3 && rng() < 0.55;
    if (avoided) {
      logs.push({
        id: cb.makeLogId(),
        category: 'hazard',
        locationId: loc,
        involvedIds: [victim.id],
        text: `LEAKING CHLORINE-TANK CLOUD: Yellowish pump-room vapor hisses across ${locName}, but ${victim.name} recognizes the acrid smell immediately and sprints upwind.`,
      });
    } else {
      cb.injure(
        victim,
        'poison',
        (part) =>
          `LEAKING CHLORINE-TANK CLOUD! A corroded pump-room valve ruptures in ${locName}, stinging ${victim.name}'s lungs and blistering ${p.poss} ${part} before ${p.subj} staggers into fresh air!`
      );
    }
    return true;
  }

  // 2. Alcatraz Island Penitentiary: Magnetic Cellblock Lockdown & Guard-Tower Searchlight Sweep
  if (biomeId === 'alcatraz_prison') {
    if (!secondVariant) {
      const hasPick = Boolean(victim.hasBiomeCraftedItem) || victim.int >= 3;
      if (hasPick && rng() < 0.6) {
        logs.push({
          id: cb.makeLogId(),
          category: 'hazard',
          locationId: loc,
          involvedIds: [victim.id],
          text: `MAGNETIC CELLBLOCK LOCKDOWN: Ancient iron cell bars slam shut across ${locName}, but ${victim.name} trips the manual bar-box release before getting pinned inside!`,
        });
      } else {
        if (!victim.biomeState) victim.biomeState = {};
        victim.biomeState.alcatrazLockedDownLoc = loc;
        cb.injure(
          victim,
          'blunt',
          (part) =>
            `MAGNETIC CELLBLOCK LOCKDOWN! Automated iron corridor gates slam shut in ${locName}, clipping ${victim.name}'s ${part} and trapping ${p.obj} in the tier until the next shift!`
        );
      }
      return true;
    }
    if (victim.dex >= 3 && rng() < 0.5) {
      logs.push({
        id: cb.makeLogId(),
        category: 'hazard',
        locationId: loc,
        involvedIds: [victim.id],
        text: `GUARD-TOWER SEARCHLIGHT SWEEP: A blinding halogen beam slices across ${locName}, but ${victim.name} flattens behind a crumbling concrete wall until the spotlight moves on.`,
      });
    } else {
      if (!victim.biomeState) victim.biomeState = {};
      victim.biomeState.alcatrazIlluminated = true;
      victim.isCamouflaged = false;
      victim.insanityPoints = (victim.insanityPoints ?? 0) + 1;
      logs.push({
        id: cb.makeLogId(),
        category: 'hazard',
        locationId: loc,
        involvedIds: [victim.id],
        text: `GUARD-TOWER SEARCHLIGHT SWEEP! A roaring watchtower spotlight pins ${victim.name} dead-center in ${locName}—blinding ${p.obj}, stripping any concealment, and broadcasting ${p.poss} position to every rival nearby (+1 Insanity)!`,
      });
    }
    return true;
  }

  // 3. Sinking Ocean Liner: Sudden Hull-List Deck Slide & Scalding Boiler-Room Steam Vent
  if (biomeId === 'sinking_ocean_liner') {
    if (!secondVariant) {
      if (victim.dex >= 3 && rng() < 0.55) {
        logs.push({
          id: cb.makeLogId(),
          category: 'hazard',
          locationId: loc,
          involvedIds: [victim.id],
          text: `SUDDEN HULL-LIST DECK SLIDE: The liner groans and pitches sharply in ${locName}, sending mahogany chairs skidding across the deck, but ${victim.name} catches a brass handrail and keeps ${p.poss} footing!`,
        });
      } else {
        cb.injure(
          victim,
          'blunt',
          (part) =>
            `SUDDEN HULL-LIST DECK SLIDE! The dying liner pitches sharply downward in ${locName}, hurling ${victim.name} across wet teak planks into a bolted davit stanchion and bruising ${p.poss} ${part}!`
        );
      }
      return true;
    }
    if (victim.dex >= 3 && rng() < 0.5) {
      logs.push({
        id: cb.makeLogId(),
        category: 'hazard',
        locationId: loc,
        involvedIds: [victim.id],
        text: `SCALDING BOILER-ROOM STEAM VENT: A riveted pressure pipe bursts along the bulkhead of ${locName}, but ${victim.name} ducks behind a steel hatch before the blistering jet hits!`,
      });
    } else {
      cb.injure(
        victim,
        'burn',
        (part) =>
          `SCALDING BOILER-ROOM STEAM VENT! A fractured main steam line erupts in ${locName}, blasting superheated white vapor straight across ${victim.name}'s ${part}!`
      );
    }
    return true;
  }

  // 4. Abandoned Subway Network: Live Third-Rail Arc Flash & Phantom Express Tunnel Draft
  if (biomeId === 'abandoned_subway') {
    if (!secondVariant) {
      const insulated = Boolean(victim.hasBiomeCraftedItem) || victim.int >= 3;
      if (insulated && rng() < 0.6) {
        logs.push({
          id: cb.makeLogId(),
          category: 'hazard',
          locationId: loc,
          involvedIds: [victim.id],
          text: `LIVE THIRD-RAIL ARC FLASH: 600-volt sparks explode across standing track water in ${locName}, but ${victim.name} leaps onto a dry wooden tie in time!`,
        });
      } else {
        cb.injure(
          victim,
          'burn',
          (part) =>
            `LIVE THIRD-RAIL ARC FLASH! A surging 600-volt rail arc flashes out of the dark trackbed in ${locName}, searing ${victim.name}'s ${part} and throwing ${p.obj} against the tiled wall!`
        );
      }
      return true;
    }
    if (victim.str >= 3 && rng() < 0.55) {
      logs.push({
        id: cb.makeLogId(),
        category: 'hazard',
        locationId: loc,
        involvedIds: [victim.id],
        text: `PHANTOM EXPRESS TUNNEL DRAFT: A deafening pressure-wave blasts through ${locName} ahead of a ghostly roar in the dark, but ${victim.name} braces inside a maintenance niche until the gale passes!`,
      });
    } else {
      cb.injure(
        victim,
        'blunt',
        (part) =>
          `PHANTOM EXPRESS TUNNEL DRAFT! A violent subway pressure-gust rips through ${locName}, slamming flying ballast gravel and steel signage into ${victim.name}'s ${part}!`
      );
    }
    return true;
  }

  // 5. Sunken Glass Biodome: Pressurized Dome Hairline Crack & Autonomous Quarantine Bulkhead Seal
  if (biomeId === 'biodome') {
    if (!secondVariant) {
      if (state.biomeSystemState) {
        state.biomeSystemState.biodomeHullIntegrity = Math.max(
          10,
          (state.biomeSystemState.biodomeHullIntegrity ?? 100) - 6
        );
      }
      if (victim.dex >= 3 && rng() < 0.52) {
        logs.push({
          id: cb.makeLogId(),
          category: 'hazard',
          locationId: loc,
          involvedIds: [victim.id],
          text: `PRESSURIZED DOME HAIRLINE CRACK: A razor-thin jet of abyssal seawater needles through a fractured glass panel in ${locName} (−6% Hull Integrity), but ${victim.name} dives behind a hydroponic planter!`,
        });
      } else {
        cb.injure(
          victim,
          'claw_gash',
          (part) =>
            `PRESSURIZED DOME HAIRLINE CRACK! High-pressure ocean water jets through a splintering glass pane in ${locName} (−6% Hull Integrity), hurling razor-sharp shards into ${victim.name}'s ${part}!`
        );
      }
      return true;
    }
    if (victim.int >= 3 && rng() < 0.55) {
      logs.push({
        id: cb.makeLogId(),
        category: 'hazard',
        locationId: loc,
        involvedIds: [victim.id],
        text: `AUTONOMOUS QUARANTINE BULKHEAD SEAL: Klaxons blare as pneumatic blast doors begin closing across ${locName}, but ${victim.name} slides beneath the steel threshold with inches to spare!`,
      });
    } else {
      cb.injure(
        victim,
        'blunt',
        (part) =>
          `AUTONOMOUS QUARANTINE BULKHEAD SEAL! Malfunctioning habitat sensors drop a heavy titanium bulkhead across ${locName}, slamming ${victim.name}'s ${part} as ${p.subj} dives clear!`
      );
    }
    return true;
  }

  // 6. Jurassic Caldera: Superheated Geyser Blowout & Dilophosaurus Venom-Spit Ambush
  if (biomeId === 'jurassic_caldera') {
    if (!secondVariant) {
      if (victim.dex >= 3 && rng() < 0.55) {
        logs.push({
          id: cb.makeLogId(),
          category: 'hazard',
          locationId: loc,
          involvedIds: [victim.id],
          text: `SUPERHEATED GEYSER BLOWOUT: Boiling geothermal spray rockets out of a hidden basalt vent in ${locName}, but ${victim.name} feels the ground hiss underfoot and rolls clear!`,
        });
      } else {
        cb.injure(
          victim,
          'burn',
          (part) =>
            `SUPERHEATED GEYSER BLOWOUT! A hidden hydrothermal fissure erupts beneath ${locName}, scalding ${victim.name}'s ${part} in boiling sulfurous spray!`
        );
      }
      return true;
    }
    if (victim.dex >= 3 && rng() < 0.5) {
      logs.push({
        id: cb.makeLogId(),
        category: 'hazard',
        locationId: loc,
        involvedIds: [victim.id],
        text: `DILOPHOSAURUS VENOM-SPIT AMBUSH: A rattling frilled crest flares out of the giant ferns in ${locName}—${victim.name} throws ${p.poss} forearm up and darts behind a cycad trunk as black venom splatters the bark!`,
      });
    } else {
      cb.injure(
        victim,
        'poison',
        (part) =>
          `DILOPHOSAURUS VENOM-SPIT AMBUSH! A frilled Dilophosaurus rattles out of the prehistoric undergrowth in ${locName}, hurling blistering tar-black venom across ${victim.name}'s ${part}!`
      );
    }
    return true;
  }

  // 7. Pleistocene Ice-Age Steppe: Sub-Glacial Ice-Shelf Collapse & Whiteout Frostbite Squall
  if (biomeId === 'ice_age') {
    if (!secondVariant) {
      if (victim.dex >= 3 && rng() < 0.55) {
        logs.push({
          id: cb.makeLogId(),
          category: 'hazard',
          locationId: loc,
          involvedIds: [victim.id],
          text: `SUB-GLACIAL ICE-SHELF COLLAPSE: A snowbridge groans and drops away into a blue crevasse in ${locName}, but ${victim.name} lunges forward onto solid permafrost!`,
        });
      } else {
        cb.injure(
          victim,
          'blunt',
          (part) =>
            `SUB-GLACIAL ICE-SHELF COLLAPSE! Hidden glacial ice gives way beneath ${victim.name} in ${locName}, slamming ${p.poss} ${part} against jagged blue ice before ${p.subj} hauls back out!`
        );
      }
      return true;
    }
    if (victim.hasFurCloak || (victim.hasBiomeCraftedItem && rng() < 0.65)) {
      logs.push({
        id: cb.makeLogId(),
        category: 'hazard',
        locationId: loc,
        involvedIds: [victim.id],
        text: `WHITEOUT FROSTBITE SQUALL: A howling glacial wind lashes ${locName} with needle-sharp snow, but ${victim.name}'s heavy furs shield ${p.obj} from deep frostbite!`,
      });
    } else {
      cb.injure(
        victim,
        'hypothermia',
        (part) =>
          `WHITEOUT FROSTBITE SQUALL! A blinding sub-zero katabatic gale sweeps ${locName}, biting straight through ${victim.name}'s layers and freezing ${p.poss} ${part}!`
      );
    }
    return true;
  }

  // 8. Arctic Research Station (Outpost 31): Generator Fuel Freeze-Out & Paranoia Blood-Test Standoff
  if (biomeId === 'arctic_station') {
    if (!secondVariant) {
      if (state.arcticStationSystems) {
        state.arcticStationSystems.generatorFuel = Math.max(
          0,
          (state.arcticStationSystems.generatorFuel ?? 100) - 6
        );
      }
      if (victim.int >= 3 && rng() < 0.55) {
        logs.push({
          id: cb.makeLogId(),
          category: 'hazard',
          locationId: loc,
          involvedIds: [victim.id],
          text: `GENERATOR FUEL FREEZE-OUT: Sub-zero slush clogs an auxiliary kerosene line in ${locName} (−6% Station Fuel), but ${victim.name} bleeds the frozen valve clear before the heaters die!`,
        });
      } else {
        cb.injure(
          victim,
          'hypothermia',
          (part) =>
            `GENERATOR FUEL FREEZE-OUT! The auxiliary heaters cough dead across ${locName} (−6% Station Fuel), plunging the corridor to −60°F and frostbiting ${victim.name}'s ${part}!`
        );
      }
      return true;
    }
    victim.insanityPoints = (victim.insanityPoints ?? 0) + 1;
    logs.push({
      id: cb.makeLogId(),
      category: 'hazard',
      locationId: loc,
      involvedIds: [victim.id],
      text: `PARANOIA BLOOD-TEST STANDOFF! Finding a shattered petri dish and a scorched copper wire in ${locName}, ${victim.name} realizes someone just ran a secret blood test—and left the room in a hurry (+1 Insanity)!`,
    });
    return true;
  }

  // 9. Halo: Installation 04: Falling Drop-Pod Debris & Sentinel Quarantine Beam Grid
  if (biomeId === 'halo_ring') {
    if (!secondVariant) {
      if (victim.dex >= 3 && rng() < 0.55) {
        logs.push({
          id: cb.makeLogId(),
          category: 'hazard',
          locationId: loc,
          involvedIds: [victim.id],
          text: `FALLING DROP-POD DEBRIS: Superheated ODST pod cowlings streak out of the ring sky into ${locName}, but ${victim.name} dives behind Forerunner masonry as titanium shrapnel craters the ridge!`,
        });
      } else {
        cb.injure(
          victim,
          'blunt',
          (part) =>
            `FALLING DROP-POD DEBRIS! Burning orbital wreckage from the Pillar of Autumn slams into ${locName}, showering white-hot alloy across ${victim.name}'s ${part}!`
        );
      }
      return true;
    }
    if (victim.biomeState?.energyShieldUp) {
      victim.biomeState.energyShieldUp = false;
      logs.push({
        id: cb.makeLogId(),
        category: 'hazard',
        locationId: loc,
        involvedIds: [victim.id],
        text: `SENTINEL QUARANTINE BEAM GRID! Automated Forerunner laser pylons sweep ${locName}—draining ${victim.name}'s Energy Shield flat as ${p.subj} dives out of the containment beam!`,
      });
    } else if (victim.dex >= 3 && rng() < 0.5) {
      logs.push({
        id: cb.makeLogId(),
        category: 'hazard',
        locationId: loc,
        involvedIds: [victim.id],
        text: `SENTINEL QUARANTINE BEAM GRID: Golden Forerunner containment lasers lace across ${locName}, but ${victim.name} times the sweeping pulse and rolls cleanly underneath!`,
      });
    } else {
      cb.injure(
        victim,
        'burn',
        (part) =>
          `SENTINEL QUARANTINE BEAM GRID! Automated Forerunner security beams snap across ${locName}, searing a glowing plasma welt across ${victim.name}'s ${part}!`
      );
    }
    return true;
  }

  // 10. Godzilla: Tokyo Kaiju Zone: Residual Kaiju Radiation Hotspot & Shattering Skyscraper Glass Cascade
  if (biomeId === 'godzilla_tokyo') {
    if (!secondVariant) {
      const hasRadSuit =
        victim.armorId === 'gz_gforce_radsuit' ||
        victim.armorId === 'gz_superx_exorig' ||
        victim.hasBiomeCraftedItem;
      if (hasRadSuit) {
        logs.push({
          id: cb.makeLogId(),
          category: 'hazard',
          locationId: loc,
          involvedIds: [victim.id],
          text: `RESIDUAL KAIJU RADIATION HOTSPOT: Geiger counters shriek inside a smoking atomic footprint in ${locName}, but ${victim.name}'s anti-radiation gear blocks the Cherenkov flare!`,
        });
      } else {
        if (!victim.biomeState) victim.biomeState = {};
        victim.biomeState.radiationSicknessTurns = Math.max(
          victim.biomeState.radiationSicknessTurns ?? 0,
          2
        );
        cb.injure(
          victim,
          'burn',
          (part) =>
            `RESIDUAL KAIJU RADIATION HOTSPOT! Stepping through a glowing blue atomic scorch-crater in ${locName}, ${victim.name} suffers severe radiation burns across ${p.poss} ${part} (Radiation Sickness for 2 phases)!`
        );
      }
      return true;
    }
    if (victim.dex >= 3 && rng() < 0.55) {
      logs.push({
        id: cb.makeLogId(),
        category: 'hazard',
        locationId: loc,
        involvedIds: [victim.id],
        text: `SHATTERING SKYSCRAPER GLASS CASCADE: A distant kaiju tremor pops hundreds of tower windows above ${locName}, but ${victim.name} ducks into a reinforced concrete subway entrance as glass rains down!`,
      });
    } else {
      cb.injure(
        victim,
        'claw_gash',
        (part) =>
          `SHATTERING SKYSCRAPER GLASS CASCADE! Seismic vibrations shatter an entire high-rise facade above ${locName}, slicing razor-sharp curtain-wall glass across ${victim.name}'s ${part}!`
      );
    }
    return true;
  }

  return false;
}
