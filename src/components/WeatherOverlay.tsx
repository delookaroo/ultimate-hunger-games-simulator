import React from 'react';
import { ArenaThemeId, PageWeatherState } from '../engine/types';

interface WeatherOverlayProps {
  activeWeather?: PageWeatherState;
  arenaThemeId?: ArenaThemeId;
  variant?: 'banner' | 'map';
  expanded?: boolean;
}

/** Scale a CSS duration string (e.g. "0.72s") by a multiplier so particle speed stays natural on tall expanded banners */
function scaleCssSec(secStr: string, mult: number): string {
  if (mult === 1) return secStr;
  const val = parseFloat(secStr);
  if (!Number.isFinite(val)) return secStr;
  return `${(val * mult).toFixed(2)}s`;
}

// 3 parallax depth layers of angled rain streaks for rich, realistic rainfall
const RAIN_STREAKS = Array.from({ length: 76 }, (_, idx) => {
  const layer = idx % 3; // 0 = far, 1 = mid, 2 = near
  const left = ((idx * 17 + (idx % 5) * 3) % 98) + 1;
  const delay = -((idx * 0.19) % 1.4);
  const baseDur = layer === 2 ? 0.56 : layer === 1 ? 0.72 : 0.94;
  const height = layer === 2 ? 44 : layer === 1 ? 30 : 20;
  const width = layer === 2 ? 2 : layer === 1 ? 1.5 : 1;
  const op = layer === 2 ? 0.78 : layer === 1 ? 0.54 : 0.34;
  return {
    left: `${left}%`,
    delay: `${delay.toFixed(2)}s`,
    dur: `${baseDur.toFixed(2)}s`,
    stormDur: `${(baseDur * 0.74).toFixed(2)}s`,
    h: height,
    w: width,
    op,
  };
});

const SNOW_FLAKES = Array.from({ length: 76 }, (_, idx) => {
  const layer = idx % 3; // 0 = far mist, 1 = mid soft flake, 2 = near crisp flake
  return {
    left: `${((idx * 17 + (idx % 5) * 3) % 96) + 2}%`,
    delay: `-${((idx * 0.43) % 6.2).toFixed(2)}s`,
    dur: `${(layer === 2 ? 3.2 : layer === 1 ? 4.4 : 5.8 + (idx % 3) * 0.45).toFixed(2)}s`,
    blizzDur: `${(layer === 2 ? 1.45 : layer === 1 ? 1.95 : 2.55).toFixed(2)}s`,
    size: layer === 2 ? 5.5 + (idx % 2) : layer === 1 ? 3.5 + (idx % 2) : 2.2,
    sway: `${(idx % 2 === 0 ? 1 : -1) * (12 + (idx % 4) * 7)}px`,
    drift: `${18 + (idx % 5) * 9}px`,
    op: layer === 2 ? 0.95 : layer === 1 ? 0.72 : 0.46,
  };
});

// Delicate 6-pointed crystalline snowflakes for Tundra Snowfall & Blizzards
const TUNDRA_CRYSTALS = Array.from({ length: 32 }, (_, idx) => ({
  left: `${((idx * 21 + 5) % 92) + 4}%`,
  delay: `-${((idx * 0.67) % 6.5).toFixed(2)}s`,
  dur: `${(4.6 + (idx % 5) * 0.7).toFixed(2)}s`,
  blizzDur: `${(2.1 + (idx % 4) * 0.35).toFixed(2)}s`,
  size: 10 + (idx % 4) * 3.5,
  sway: `${(idx % 2 === 0 ? 1 : -1) * (18 + (idx % 3) * 10)}px`,
  drift: `${22 + (idx % 4) * 12}px`,
  op: 0.68 + (idx % 3) * 0.12,
}));

const HAIL_STONES = Array.from({ length: 64 }, (_, idx) => ({
  left: `${((idx * 17 + 3) % 96) + 2}%`,
  delay: `-${((idx * 0.17) % 1.2).toFixed(2)}s`,
  dur: `${(0.55 + (idx % 4) * 0.1).toFixed(2)}s`,
  size: 3 + (idx % 3) * 1.5,
}));

const EMBERS = Array.from({ length: 44 }, (_, idx) => ({
  left: `${((idx * 19 + 5) % 92) + 4}%`,
  delay: `-${((idx * 0.37) % 3.8).toFixed(2)}s`,
  dur: `${(2.4 + (idx % 5) * 0.4).toFixed(2)}s`,
  size: 3 + (idx % 3),
  sway: `${(idx % 2 === 0 ? 1 : -1) * (10 + (idx % 4) * 6)}px`,
  drift: `${(idx % 2 === 0 ? 1 : -1) * (18 + (idx % 3) * 10)}px`,
}));

const DEBRIS_SHARDS = Array.from({ length: 44 }, (_, idx) => ({
  left: `${((idx * 17 + 3) % 94) + 2}%`,
  delay: `-${((idx * 0.27) % 2.1).toFixed(2)}s`,
  dur: `${(1.3 + (idx % 4) * 0.35).toFixed(2)}s`,
  w: 6 + (idx % 4) * 3,
  h: 4 + (idx % 3) * 2,
}));

const SWARM_WINGS = Array.from({ length: 24 }, (_, idx) => ({
  top: `${6 + ((idx * 17) % 82)}%`,
  delay: `-${((idx * 0.41) % 3.2).toFixed(2)}s`,
  dur: `${(2.3 + (idx % 4) * 0.45).toFixed(2)}s`,
  scale: 0.75 + (idx % 3) * 0.22,
}));

const SPORES = Array.from({ length: 40 }, (_, idx) => ({
  left: `${((idx * 23 + 6) % 90) + 5}%`,
  delay: `-${((idx * 0.47) % 4.6).toFixed(2)}s`,
  dur: `${(3.6 + (idx % 4) * 0.55).toFixed(2)}s`,
  size: 4 + (idx % 4) * 2,
  sway: `${(idx % 2 === 0 ? 1 : -1) * (12 + (idx % 3) * 8)}px`,
  drift: `${(idx % 2 === 0 ? -1 : 1) * (20 + (idx % 3) * 9)}px`,
}));

const FEAST_MOTES = Array.from({ length: 44 }, (_, idx) => ({
  left: `${((idx * 21 + 4) % 92) + 4}%`,
  delay: `-${((idx * 0.42) % 4.2).toFixed(2)}s`,
  dur: `${(3.2 + (idx % 4) * 0.55).toFixed(2)}s`,
  size: 3 + (idx % 3) * 1.2,
  sway: `${(idx % 2 === 0 ? 1 : -1) * (10 + (idx % 4) * 5)}px`,
  drift: `${(idx % 2 === 0 ? 1 : -1) * (14 + (idx % 3) * 7)}px`,
}));

const STEAM_PLUMES = Array.from({ length: 14 }, (_, idx) => ({
  left: `${5 + ((idx * 7) % 90)}%`,
  delay: `-${((idx * 0.48) % 3.6).toFixed(2)}s`,
  dur: `${(2.8 + (idx % 3) * 0.55).toFixed(2)}s`,
  w: 44 + (idx % 4) * 18,
  h: 92 + (idx % 3) * 28,
}));

const SCORPION_EYE_PAIRS = [
  { left: '14%', top: '68%', delay: '-0.3s', dur: '2.6s' },
  { left: '29%', top: '76%', delay: '-1.1s', dur: '3.1s' },
  { left: '47%', top: '72%', delay: '-0.7s', dur: '2.4s' },
  { left: '66%', top: '78%', delay: '-1.6s', dur: '2.9s' },
  { left: '82%', top: '66%', delay: '-0.9s', dur: '2.7s' },
  { left: '21%', top: '42%', delay: '-1.4s', dur: '2.8s' },
  { left: '56%', top: '48%', delay: '-0.5s', dur: '3.0s' },
  { left: '75%', top: '38%', delay: '-1.9s', dur: '2.5s' },
];

export const WeatherOverlay: React.FC<WeatherOverlayProps> = ({
  activeWeather,
  arenaThemeId = 'classic',
  variant = 'banner',
  expanded = false,
}) => {
  if (!activeWeather) return null;

  const hazardLower = (activeWeather.hazardName ?? '').toLowerCase();
  const eventIdLower = (activeWeather.hazardEventId ?? '').toLowerCase();
  // Match strictly against the event's actual title when available, ignoring generic engine slot IDs
  // (like 'blizzard', 'birds', 'dome', 'mutts', 'flood') that are reused for unrelated themes
  // (e.g., Closing Star-Spangled Napalm Wall uses slot 'blizzard', Attack Helicopters uses 'birds').
  const title = hazardLower || eventIdLower;

  const isFeast =
    /\b(feast|restock|bloodbath)\b/.test(title) ||
    eventIdLower === 'bloodbath' ||
    eventIdLower === 'cornucopia_restock';

  const isSolarFlare = /\bsolar\b/.test(title);
  const isGeyserHazard = /\bgeysers?\b/.test(title) && !/\bco2\b/.test(title);
  const isScorpionHazard = /\bscorpions?\b/.test(title);
  const isIceCrackHazard = /\b(ice shelf|ice-shelf|ice crack|iceberg)\b/.test(title);
  const isCryoMistHazard = /\bcryo\b/.test(title);
  const isChemicalSmog = /\b(chlorine|chemical|mustard|smog|bio-fog|bio fog)\b/.test(title);

  const isVinesHazard = /\b(strangler vines?|vines?|brambles?|briars?)\b/.test(title);
  const isArcStormHazard =
    /\b(arc storm|power grid|lightning conduit|short circuit)\b/.test(title);
  const isCrevasseHazard = /\b(glacial crevasse|crevasse)\b/.test(title);
  const isSinkholeHazard = /\b(quicksand|sand pit|sinking sand)\b/.test(title);
  const isDemolitionHazard = /\b(demolition|detonation)\b/.test(title);

  const isFireHazard =
    !isFeast &&
    (/\b(wildfire|brushfire|firestorm|firebomb|hellfire|napalm|inferno|magma|lava|pyroclastic|phosphorus|foxfire|greek fire|sword-fire|surtr|flames?|fire)\b/.test(title) ||
      isSolarFlare ||
      isDemolitionHazard) &&
    !/\b(ceasefire|crossfire|gunfire|firearm)\b/.test(title);

  const isAcidOrSpore =
    !isFeast &&
    (/\b(acid|acidic|spores?|miasma|toxic|venom|poison|sulfur|bog gas|niflheim)\b/.test(title) ||
      isChemicalSmog) &&
    !/\b(vampire mist|jade mist|avalon mist|illusion fog|barrow fog)\b/.test(title);

  const isWaterHazard =
    !isFeast &&
    (/\b(tidal|tsunami|deluge|whirlpool|monsoon|waterspout|dam burst|flash flood|vault flood|piranha|river flood|flood)\b/.test(title) ||
      isGeyserHazard ||
      isIceCrackHazard) &&
    !/\b(flood outbreak|flood spore|tar flood|lava flood|magma flood|quicksilver|sand tide|cloud-sea)\b/.test(title);

  const isDustHazard =
    !isFeast &&
    (/\b(dust storm|dust wall|sandstorm|haboob|khamsin)\b/.test(title) || isSinkholeHazard);

  const isTornadoHazard =
    !isFeast &&
    /\b(tornado|cyclone|typhoon|whirlwind|waterspout)\b/.test(title) &&
    !/\b(bat cyclone|polar vortex)\b/.test(title);

  const isAvalancheOrCollapse =
    !isFeast &&
    (/\b(avalanche|collapse|rubble|landslide|rockslide|cave-in|bell-drop)\b/.test(title) ||
      isDemolitionHazard);

  // Bird/winged silhouettes ONLY for literal flying birds, bats, or winged flyers — never bees, hornets,
  // locusts, scarabs, stampedes, helicopters, or drones.
  const isFlyingSwarmHazard =
    !isScorpionHazard &&
    !isFeast &&
    !/\b(bees?|wasps?|hornets?|locusts?|insects?|scarabs?|ants?|drones?|helicopters?|choppers?|gunships?|stampedes?)\b/.test(title) &&
    /\b(birds?|ravens?|crows?|vultures?|hawks?|condors?|gulls?|owls?|phoenix(?:es)?|bats?|pterosaurs?|teratorns?|stymphalian|tengu|flock)\b/.test(title);

  const isAuroraHazard = /\b(aurora|magnetic)\b/.test(title);
  const isDroneHazard = /\b(peacekeeper|drones?|turret sweep|gunship)\b/.test(title);
  const isGlassStormHazard =
    /\b(glass-lightning|glass lightning|glass downdraft|obsidian glass|obsidian hail|crystal collapse|mirror shatter)\b/.test(title);
  const isAntSwarmHazard = /\b(army ant|army-ant)\b/.test(title);
  const isMirageHazard = /\bmirage\b/.test(title) && /\b(poison|oasis)\b/.test(title);

  // Sci-fi / energy barrier dome ONLY for literal energy/forcefield domes, EMPs, or power grids —
  // never ash domes, carpet bombardments, fire rings, or natural walls.
  const isDomeOrEmp =
    !isDroneHazard &&
    !isFireHazard &&
    (/\b(barrier dome|energy dome|forcefield|emp|power grid)\b/.test(title) ||
      (/\bdome\b/.test(title) && !/\b(ash dome|glass dome|crystal dome)\b/.test(title)) ||
      isArcStormHazard);

  // Crimson predator vignette ONLY for literal beast/mutt/hound/wolf hunts.
  const isPredatorMutts =
    !isFeast &&
    /\b(mutts?|hounds?|hellhounds?|panthers?|sandworms?|wolfs?|wolves|werewol(?:f|ves)|direwol(?:f|ves)|stalkers?|hyenas?|lions?|raptors?|rex pack|fenrir)\b/.test(title);

  // Snowfall / blizzard ONLY for literal snow, blizzard, whiteout, or glacial freeze events —
  // never fire/napalm walls, castle collapses, or unrelated events that happen to share the 'blizzard' slot.
  const isBlizzard =
    !isFireHazard &&
    !isAvalancheOrCollapse &&
    (/\b(blizzard|whiteout|snowfall|snowstorm|polar vortex|fimbulwinter|polar freeze|glacial wall|ice sheet|jotunheim|yuki-onna)\b/.test(title) ||
      isCryoMistHazard);

  const isSnowBiome =
    arenaThemeId === 'tundra' ||
    arenaThemeId === 'alpine' ||
    arenaThemeId === 'arctic_station' ||
    arenaThemeId === 'ice_age' ||
    arenaThemeId === 'norse_myth';
  const isTundraHail = Boolean(isSnowBiome && activeWeather.isThunderstorm);
  const isTundraSnow = Boolean(isSnowBiome && activeWeather.isRaining && !activeWeather.isThunderstorm);

  const isRain = Boolean(
    (!isSnowBiome && (activeWeather.isRaining || activeWeather.isThunderstorm)) ||
      /\bmonsoon\b/.test(title)
  );
  const isStorm = Boolean(
    (!isSnowBiome && activeWeather.isThunderstorm) || /\bmonsoon\b/.test(title)
  );
  const isFog = Boolean(activeWeather.isFoggy);
  const isHeat = Boolean(activeWeather.isHeatwave || isSolarFlare);
  const isCold = Boolean(activeWeather.isFreezingNight || isBlizzard || isTundraSnow);
  const isBloodMoon = Boolean(activeWeather.isBloodMoon);

  if (
    !isRain &&
    !isTundraHail &&
    !isFog &&
    !isHeat &&
    !isCold &&
    !isBloodMoon &&
    !isFeast &&
    !isFireHazard &&
    !isAcidOrSpore &&
    !isWaterHazard &&
    !isDustHazard &&
    !isTornadoHazard &&
    !isAvalancheOrCollapse &&
    !isFlyingSwarmHazard &&
    !isScorpionHazard &&
    !isDomeOrEmp &&
    !isPredatorMutts &&
    !isVinesHazard &&
    !isArcStormHazard &&
    !isCrevasseHazard &&
    !isSinkholeHazard &&
    !isDemolitionHazard &&
    !isAuroraHazard &&
    !isDroneHazard &&
    !isGlassStormHazard &&
    !isAntSwarmHazard &&
    !isMirageHazard
  ) {
    return null;
  }

  const isTall = expanded && variant === 'banner';
  const durMult = isTall ? 1.55 : 1;
  const intensityClass = variant === 'map' ? 'opacity-70' : 'opacity-100';
  const streaksToRender = variant === 'map' ? RAIN_STREAKS.slice(0, 22) : isTall ? RAIN_STREAKS : RAIN_STREAKS.slice(0, 42);
  const snowToRender = variant === 'map' ? SNOW_FLAKES.slice(0, 22) : isTall ? SNOW_FLAKES : SNOW_FLAKES.slice(0, 42);
  const crystalsToRender = variant === 'map' ? TUNDRA_CRYSTALS.slice(0, 10) : isTall ? TUNDRA_CRYSTALS : TUNDRA_CRYSTALS.slice(0, 18);
  const hailToRender = variant === 'map' ? HAIL_STONES.slice(0, 20) : isTall ? HAIL_STONES : HAIL_STONES.slice(0, 36);
  const embersToRender = variant === 'map' ? EMBERS.slice(0, 14) : isTall ? EMBERS : EMBERS.slice(0, 24);
  const bloodMoonEmbersToRender = variant === 'map' ? EMBERS.slice(0, 10) : isTall ? EMBERS.slice(0, 28) : EMBERS.slice(0, 14);
  const debrisToRender = variant === 'map' ? DEBRIS_SHARDS.slice(0, 16) : isTall ? DEBRIS_SHARDS : DEBRIS_SHARDS.slice(0, 24);
  const swarmToRender = isTall ? SWARM_WINGS : SWARM_WINGS.slice(0, 14);
  const sporesToRender = variant === 'map' ? SPORES.slice(0, 14) : isTall ? SPORES : SPORES.slice(0, 22);
  const mirageSporesToRender = variant === 'map' ? SPORES.slice(0, 12) : isTall ? SPORES.slice(0, 30) : SPORES.slice(0, 16);
  const feastToRender = variant === 'map' ? FEAST_MOTES.slice(0, 14) : isTall ? FEAST_MOTES : FEAST_MOTES.slice(0, 24);
  const steamToRender = isTall ? STEAM_PLUMES : STEAM_PLUMES.slice(0, 9);
  const eyePairsToRender = isTall ? SCORPION_EYE_PAIRS : SCORPION_EYE_PAIRS.slice(0, 5);

  return (
    <div
      className={`weather-overlay-stage pointer-events-none absolute inset-0 overflow-hidden select-none ${intensityClass}`}
      aria-hidden="true"
    >
      {/* Blood Moon crimson atmospheric veil + blood embers */}
      {isBloodMoon && (
        <>
          <div
            className="weather-blood-moon-aura absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 78% 24%, rgba(220,38,38,0.44), rgba(127,29,29,0.28) 46%, rgba(69,10,10,0.42) 100%)',
            }}
          />
          {bloodMoonEmbersToRender.map((ember, i) => (
            <span
              key={`bm-${i}`}
              className="weather-ember absolute bottom-0 rounded-full bg-red-500/80 shadow-[0_0_8px_rgba(239,68,68,0.9)]"
              style={
                {
                  left: ember.left,
                  width: `${ember.size}px`,
                  height: `${ember.size}px`,
                  '--delay': scaleCssSec(ember.delay, durMult),
                  '--dur': scaleCssSec(ember.dur, durMult),
                  '--sway': ember.sway,
                  '--drift': ember.drift,
                } as React.CSSProperties
              }
            />
          ))}
        </>
      )}

      {/* Heatwave / Solar Flare golden thermal shimmer & radiant solar shafts */}
      {isHeat && (
        <>
          <div
            className="weather-heat-glow absolute inset-0"
            style={{
              background: isSolarFlare
                ? 'linear-gradient(180deg, rgba(254,240,138,0.34) 0%, rgba(251,146,60,0.22) 52%, rgba(234,88,12,0.36) 100%)'
                : 'linear-gradient(180deg, rgba(251,146,60,0.26) 0%, rgba(245,158,11,0.1) 52%, rgba(234,88,12,0.3) 100%)',
            }}
          />
          {isSolarFlare && (
            <div
              className="weather-solar-beam absolute -inset-x-16 inset-y-0"
              style={{
                background:
                  'repeating-linear-gradient(108deg, transparent 0px, transparent 58px, rgba(254,240,138,0.26) 72px, rgba(251,191,36,0.12) 96px, transparent 118px)',
              }}
            />
          )}
        </>
      )}

      {/* Feast & Bloodbath golden spotlight motes */}
      {isFeast && (
        <div className="absolute inset-0">
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 62%, rgba(212,175,55,0.28), transparent 68%)',
            }}
          />
          {feastToRender.map((mote, i) => (
            <span
              key={`feast-${i}`}
              className="weather-feast-mote absolute bottom-0 rounded-full bg-[#FDE68A]/85 shadow-[0_0_8px_rgba(212,175,55,0.9)]"
              style={
                {
                  left: mote.left,
                  width: `${mote.size}px`,
                  height: `${mote.size}px`,
                  '--delay': scaleCssSec(mote.delay, durMult),
                  '--dur': scaleCssSec(mote.dur, durMult),
                  '--sway': mote.sway,
                  '--drift': mote.drift,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Fog, Acidic Fog, Toxic Spores, Chemical Smog, or Cryo-Mist drifting clouds */}
      {(isFog || isAcidOrSpore || isCryoMistHazard) && (
        <>
          <div
            className="weather-fog-band absolute -inset-x-14 bottom-0 h-3/4"
            style={{
              background: isChemicalSmog
                ? 'radial-gradient(ellipse at 50% 80%, rgba(163,230,53,0.44), rgba(101,163,13,0.26) 56%, transparent 100%)'
                : isAcidOrSpore
                ? 'radial-gradient(ellipse at 50% 80%, rgba(132,204,22,0.38), rgba(22,101,52,0.22) 60%, transparent 100%)'
                : isCryoMistHazard
                ? 'radial-gradient(ellipse at 50% 82%, rgba(56,189,248,0.42), rgba(186,230,253,0.24) 58%, transparent 100%)'
                : 'radial-gradient(ellipse at 50% 80%, rgba(226,232,240,0.36), rgba(148,163,184,0.18) 62%, transparent 100%)',
            }}
          />
          <div
            className="weather-fog-band absolute -inset-x-14 top-0 h-2/3"
            style={{
              animationDelay: '-6s',
              background: isChemicalSmog
                ? 'radial-gradient(ellipse at 35% 30%, rgba(190,242,100,0.28), transparent 70%)'
                : isAcidOrSpore
                ? 'radial-gradient(ellipse at 35% 30%, rgba(163,230,53,0.25), transparent 70%)'
                : isCryoMistHazard
                ? 'radial-gradient(ellipse at 65% 30%, rgba(125,211,252,0.3), transparent 70%)'
                : 'radial-gradient(ellipse at 65% 30%, rgba(203,213,225,0.24), transparent 70%)',
            }}
          />
          {isAcidOrSpore &&
            sporesToRender.map((sp, i) => (
              <span
                key={`sp-${i}`}
                className={`weather-spore absolute bottom-0 rounded-full ${
                  isChemicalSmog
                    ? 'bg-yellow-300/75 shadow-[0_0_8px_rgba(190,242,100,0.9)]'
                    : 'bg-lime-300/80 shadow-[0_0_9px_rgba(132,204,22,0.9)]'
                }`}
                style={
                  {
                    left: sp.left,
                    width: `${sp.size}px`,
                    height: `${sp.size}px`,
                    '--delay': scaleCssSec(sp.delay, durMult),
                    '--dur': scaleCssSec(sp.dur, durMult),
                    '--sway': sp.sway,
                    '--drift': sp.drift,
                  } as React.CSSProperties
                }
              />
            ))}
        </>
      )}

      {/* Dust Storm / Sandstorm billowing ochre bands */}
      {isDustHazard && (
        <>
          <div
            className="weather-dust-band absolute -inset-x-20 inset-y-0"
            style={{
              background:
                'linear-gradient(96deg, transparent 0%, rgba(217,119,6,0.34) 30%, rgba(180,83,9,0.26) 62%, transparent 100%)',
            }}
          />
          <div
            className="weather-dust-band absolute -inset-x-20 inset-y-0"
            style={{
              animationDelay: '-2.4s',
              background:
                'linear-gradient(102deg, transparent 10%, rgba(251,191,36,0.22) 48%, transparent 88%)',
            }}
          />
        </>
      )}

      {/* Tornado / Cyclone sweeping vortex & wind shear */}
      {isTornadoHazard && (
        <>
          <div
            className="weather-vortex-spin absolute inset-y-0 left-1/4 w-1/2"
            style={{
              background:
                'radial-gradient(ellipse at 50% 45%, rgba(148,163,184,0.34), rgba(51,65,85,0.28) 52%, transparent 78%)',
            }}
          />
          <div
            className="weather-dust-band absolute -inset-x-20 inset-y-0"
            style={{
              animationDuration: '2.1s',
              background:
                'repeating-linear-gradient(100deg, transparent 0px, transparent 36px, rgba(226,232,240,0.16) 40px, transparent 48px)',
            }}
          />
        </>
      )}

      {/* Tidal Wave / Flood / Monsoon / Boiling Geyser / Shattering Ice Shelf */}
      {isWaterHazard && (
        <>
          <div
            className="weather-wave-surge absolute -inset-x-12 bottom-0 h-3/5"
            style={{
              background: isGeyserHazard
                ? 'radial-gradient(ellipse at 50% 90%, rgba(224,242,254,0.44), rgba(56,189,248,0.26) 55%, transparent 82%)'
                : isIceCrackHazard
                ? 'linear-gradient(0deg, rgba(8,47,73,0.52) 0%, rgba(56,189,248,0.22) 52%, transparent 100%)'
                : 'linear-gradient(0deg, rgba(14,116,144,0.48) 0%, rgba(56,189,248,0.24) 48%, transparent 100%)',
            }}
          />
          {isGeyserHazard ? (
            steamToRender.map((plume, i) => (
              <span
                key={`steam-${i}`}
                className="weather-steam-plume absolute bottom-0 rounded-full"
                style={
                  {
                    left: plume.left,
                    width: `${Math.round(plume.w * (isTall ? 1.3 : 1))}px`,
                    height: `${Math.round(plume.h * (isTall ? 1.75 : 1))}px`,
                    background:
                      'radial-gradient(ellipse at 50% 60%, rgba(240,249,255,0.62), rgba(186,230,253,0.28) 55%, transparent 80%)',
                    '--delay': scaleCssSec(plume.delay, durMult),
                    '--dur': scaleCssSec(plume.dur, durMult),
                  } as React.CSSProperties
                }
              />
            ))
          ) : isIceCrackHazard ? (
            <svg
              viewBox="0 0 600 220"
              preserveAspectRatio="none"
              className="weather-ice-crack absolute inset-0 w-full h-full"
            >
              <polyline
                points="110,220 148,166 132,140 190,94 176,68 228,28"
                fill="none"
                stroke="#7DD3FC"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points="148,166 205,152 246,174"
                fill="none"
                stroke="#BAE6FD"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
              <polyline
                points="468,220 434,158 456,126 392,82 408,46"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points="434,158 378,144 344,166"
                fill="none"
                stroke="#E0F2FE"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <div
              className="weather-wave-surge absolute -inset-x-12 bottom-0 h-2/5"
              style={{
                animationDelay: '-2.1s',
                background:
                  'linear-gradient(0deg, rgba(125,211,252,0.28) 0%, transparent 90%)',
              }}
            />
          )}
        </>
      )}

      {/* Avalanche / Structural Collapse falling snow or stone shards */}
      {isAvalancheOrCollapse && (
        <div className="absolute inset-0">
          <div
            className="weather-fog-band absolute -inset-x-12 bottom-0 h-1/2"
            style={{
              background: (/\bavalanche\b/.test(title) && !/\b(karst|rock|stone|boulder)\b/.test(title))
                ? 'linear-gradient(0deg, rgba(241,245,249,0.42), transparent)'
                : 'linear-gradient(0deg, rgba(120,113,108,0.44), transparent)',
            }}
          />
          {debrisToRender.map((shard, i) => (
            <span
              key={`deb-${i}`}
              className={`weather-debris-shard absolute top-0 rounded-xs ${
                (/\bavalanche\b/.test(title) && !/\b(karst|rock|stone|boulder)\b/.test(title))
                  ? 'bg-slate-100/85 shadow-[0_0_6px_rgba(226,232,240,0.75)]'
                  : 'bg-stone-400/80 shadow-[0_0_4px_rgba(28,25,23,0.7)]'
              }`}
              style={
                {
                  left: shard.left,
                  width: `${shard.w}px`,
                  height: `${shard.h}px`,
                  '--delay': scaleCssSec(shard.delay, durMult),
                  '--dur': scaleCssSec(shard.dur, durMult),
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Shrinking Barrier Dome / EMP / Security Grid pulsing forcefield */}
      {isDomeOrEmp && (
        <div
          className="weather-dome-grid absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 55%, transparent 32%, rgba(56,189,248,0.24) 72%, rgba(14,165,233,0.46) 100%)',
            boxShadow: 'inset 0 0 36px rgba(56,189,248,0.45)',
          }}
        />
      )}

      {/* Predator / Mutts / Hounds crimson hunting vignette */}
      {isPredatorMutts && (
        <div
          className="weather-predator-vignette absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, transparent 40%, rgba(185,28,28,0.34) 84%, rgba(69,10,10,0.52) 100%)',
          }}
        />
      )}

      {/* Desert Scorpion Mutt Swarm amber eye glints + desert shadow haze */}
      {isScorpionHazard && (
        <div className="absolute inset-0">
          <div
            className="weather-dust-band absolute -inset-x-20 inset-y-0"
            style={{
              background:
                'linear-gradient(100deg, transparent 10%, rgba(180,83,9,0.28) 50%, transparent 90%)',
            }}
          />
          {eyePairsToRender.map((pair, i) => (
            <span
              key={`scorp-eyes-${i}`}
              className="weather-eye-glint absolute inline-flex items-center gap-1"
              style={
                {
                  left: pair.left,
                  top: pair.top,
                  '--delay': pair.delay,
                  '--dur': pair.dur,
                } as React.CSSProperties
              }
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.95)]" />
              <span className="w-1.5 h-1.5 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.95)]" />
            </span>
          ))}
        </div>
      )}

      {/* Bird / Vulture / Insect Swarm darting wing silhouettes */}
      {isFlyingSwarmHazard && (
        <div className="absolute inset-0">
          {swarmToRender.map((w, i) => (
            <svg
              key={`wing-${i}`}
              viewBox="0 0 36 16"
              className="weather-swarm-wing absolute left-0 w-7 h-3.5 text-[#090D12]/80"
              style={
                {
                  top: w.top,
                  '--delay': w.delay,
                  '--dur': w.dur,
                } as React.CSSProperties
              }
            >
              <path
                fill="currentColor"
                d="M2,11 Q10,1 18,8 Q26,1 34,11 Q26,6 18,12 Q10,6 2,11 Z"
              />
            </svg>
          ))}
        </div>
      )}

      {/* Upgraded Cinematic Multi-Layer Rain & Thunderstorm */}
      {isRain && (
        <div className="absolute inset-0">
          {/* Cool storm overcast wash */}
          <div
            className="absolute inset-0"
            style={{
              background: isStorm
                ? 'linear-gradient(180deg, rgba(15,23,42,0.38) 0%, rgba(30,58,138,0.14) 55%, rgba(15,23,42,0.34) 100%)'
                : 'linear-gradient(180deg, rgba(30,41,59,0.22) 0%, rgba(56,189,248,0.06) 55%, rgba(15,23,42,0.22) 100%)',
            }}
          />
          {/* Parallax diagonal rain streaks with tapered gradient tails */}
          {streaksToRender.map((drop, i) => (
            <span
              key={`rain-${i}`}
              className="weather-rain-streak absolute top-0 rounded-full"
              style={
                {
                  left: drop.left,
                  width: `${drop.w}px`,
                  height: `${Math.round(drop.h * (isTall ? 1.35 : 1))}px`,
                  background:
                    'linear-gradient(180deg, rgba(186,230,253,0) 0%, rgba(186,230,253,0.65) 55%, rgba(224,242,254,0.95) 100%)',
                  '--delay': scaleCssSec(drop.delay, durMult),
                  '--dur': scaleCssSec(isStorm ? drop.stormDur : drop.dur, durMult),
                  '--op': isStorm ? Math.min(0.92, drop.op + 0.14) : drop.op,
                } as React.CSSProperties
              }
            />
          ))}
          {/* Surface rain-spray mist along bottom edge */}
          <div
            className="weather-rain-mist absolute -inset-x-8 bottom-0 h-1/4"
            style={{
              background:
                'linear-gradient(0deg, rgba(186,230,253,0.24) 0%, rgba(125,211,252,0.06) 55%, transparent 100%)',
            }}
          />
        </div>
      )}

      {/* Thunderstorm forked lightning flash */}
      {isStorm && (
        <>
          <div className="weather-lightning absolute inset-0 bg-sky-100/70 mix-blend-screen" />
          <svg
            viewBox="0 0 600 220"
            preserveAspectRatio="none"
            className="weather-lightning absolute inset-0 w-full h-full"
          >
            <polyline
              points="410,0 388,58 408,68 372,142 390,148 358,220"
              fill="none"
              stroke="#E0F2FE"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.92"
            />
            <polyline
              points="388,58 362,92 370,118"
              fill="none"
              stroke="#BAE6FD"
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.7"
            />
          </svg>
        </>
      )}

      {/* Tundra Hailstorm driving ice pellets */}
      {isTundraHail && (
        <div className="absolute inset-0">
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(15,23,42,0.34) 0%, rgba(125,211,252,0.14) 55%, rgba(15,23,42,0.32) 100%)',
            }}
          />
          {hailToRender.map((stone, i) => (
            <span
              key={`hail-${i}`}
              className="weather-rain-streak absolute top-0 rounded-full bg-sky-100/95 shadow-[0_0_5px_rgba(224,242,254,0.9)]"
              style={
                {
                  left: stone.left,
                  width: `${stone.size}px`,
                  height: `${stone.size + 2}px`,
                  '--delay': scaleCssSec(stone.delay, durMult),
                  '--dur': scaleCssSec(stone.dur, durMult),
                  '--op': 0.9,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Freezing Night / Tundra Snowfall / Blizzard / Cryo-Mist falling snow */}
      {isCold && (
        <div className="absolute inset-0">
          <div
            className="absolute inset-0"
            style={{
              background: isBlizzard
                ? 'linear-gradient(180deg, rgba(148,163,184,0.28) 0%, rgba(224,242,254,0.18) 100%)'
                : isTundraSnow
                ? 'linear-gradient(180deg, rgba(186,230,253,0.22) 0%, rgba(125,211,252,0.08) 55%, rgba(224,242,254,0.2) 100%)'
                : 'linear-gradient(180deg, rgba(125,211,252,0.16) 0%, rgba(186,230,253,0.06) 100%)',
            }}
          />
          {(isTundraSnow || isBlizzard) && (
            <>
              {/* Soft icy crystalline shimmer & frosted edge glow */}
              <div
                className="weather-frost-shimmer absolute -inset-x-8 inset-y-0"
                style={{
                  background:
                    'radial-gradient(ellipse at 25% 20%, rgba(224,242,254,0.22), transparent 52%), radial-gradient(ellipse at 78% 75%, rgba(186,230,253,0.18), transparent 56%)',
                }}
              />
              <div
                className="absolute inset-0"
                style={{
                  boxShadow: 'inset 0 0 28px rgba(186,230,253,0.28)',
                }}
              />
              {/* 6-pointed rotating crystalline snowflakes */}
              {crystalsToRender.map((cr, i) => (
                <svg
                  key={`tundra-crystal-${i}`}
                  viewBox="0 0 24 24"
                  className="weather-tundra-crystal absolute top-0 text-sky-50 drop-shadow-[0_0_5px_rgba(186,230,253,0.9)]"
                  style={
                    {
                      left: cr.left,
                      width: `${cr.size}px`,
                      height: `${cr.size}px`,
                      '--delay': scaleCssSec(cr.delay, durMult),
                      '--dur': scaleCssSec(isBlizzard ? cr.blizzDur : cr.dur, durMult),
                      '--sway': cr.sway,
                      '--drift': cr.drift,
                      '--op': cr.op,
                    } as React.CSSProperties
                  }
                >
                  <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                    <line x1="12" y1="2" x2="12" y2="22" />
                    <line x1="3.34" y1="7" x2="20.66" y2="17" />
                    <line x1="20.66" y1="7" x2="3.34" y2="17" />
                    <line x1="12" y1="5.5" x2="9.5" y2="4" />
                    <line x1="12" y1="5.5" x2="14.5" y2="4" />
                    <line x1="12" y1="18.5" x2="9.5" y2="20" />
                    <line x1="12" y1="18.5" x2="14.5" y2="20" />
                  </g>
                </svg>
              ))}
            </>
          )}
          {snowToRender.map((flake, i) => (
            <span
              key={`snow-${i}`}
              className="weather-snow-flake absolute top-0 rounded-full bg-sky-50/90 shadow-[0_0_6px_rgba(224,242,254,0.85)]"
              style={
                {
                  left: flake.left,
                  width: `${flake.size}px`,
                  height: `${flake.size}px`,
                  '--delay': scaleCssSec(flake.delay, durMult),
                  '--dur': scaleCssSec(isBlizzard ? flake.blizzDur : flake.dur, durMult),
                  '--sway': flake.sway,
                  '--drift': flake.drift,
                  '--op': flake.op,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Fire Storm / Solar Flare rising glowing embers */}
      {isFireHazard && (
        <div className="absolute inset-0">
          <div
            className="weather-heat-glow absolute inset-0"
            style={{
              background:
                'linear-gradient(0deg, rgba(234,88,12,0.34) 0%, rgba(245,158,11,0.12) 48%, transparent 100%)',
            }}
          />
          {embersToRender.map((ember, i) => (
            <span
              key={`fire-${i}`}
              className="weather-ember absolute bottom-0 rounded-full bg-amber-300/95 shadow-[0_0_8px_rgba(251,146,60,0.95)]"
              style={
                {
                  left: ember.left,
                  width: `${ember.size}px`,
                  height: `${ember.size}px`,
                  '--delay': scaleCssSec(ember.delay, durMult),
                  '--dur': scaleCssSec(ember.dur, durMult),
                  '--sway': ember.sway,
                  '--drift': ember.drift,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}
      {/* Jungle Strangler Vines swaying emerald tendrils */}
      {isVinesHazard && (
        <div className="absolute inset-0">
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, transparent 45%, rgba(6,78,59,0.42) 100%)',
            }}
          />
          <svg
            viewBox="0 0 600 220"
            preserveAspectRatio="none"
            className="weather-vine-sway absolute inset-0 w-full h-full"
          >
            <path d="M40,0 Q62,72 34,148 T58,220" fill="none" stroke="#10B981" strokeWidth="4" strokeOpacity="0.52" />
            <path d="M135,0 Q112,86 146,162 T124,220" fill="none" stroke="#059669" strokeWidth="3" strokeOpacity="0.45" />
            <path d="M472,0 Q495,78 462,150 T488,220" fill="none" stroke="#10B981" strokeWidth="3.5" strokeOpacity="0.48" />
            <path d="M558,0 Q536,68 564,144 T540,220" fill="none" stroke="#34D399" strokeWidth="3" strokeOpacity="0.42" />
          </svg>
        </div>
      )}

      {/* Ruins Arc Storm electric blue-white discharge arcs */}
      {isArcStormHazard && (
        <div className="absolute inset-0">
          <svg
            viewBox="0 0 600 220"
            preserveAspectRatio="none"
            className="weather-arc-flash absolute inset-0 w-full h-full"
            style={{ '--dur': '3.4s', '--delay': '-0.6s' } as React.CSSProperties}
          >
            <polyline
              points="92,0 116,52 94,76 138,142 118,162 152,220"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline
              points="492,0 468,62 490,82 452,152 476,220"
              fill="none"
              stroke="#7DD3FC"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}

      {/* Tundra Glacial Crevasse or Desert Sinkhole subterranean chasm pulse */}
      {(isCrevasseHazard || isSinkholeHazard) && (
        <div className="absolute inset-0">
          <div
            className="weather-chasm-pulse absolute inset-x-0 bottom-0 h-1/2"
            style={{
              background: isCrevasseHazard
                ? 'linear-gradient(0deg, rgba(12,74,110,0.58) 0%, rgba(56,189,248,0.18) 55%, transparent 100%)'
                : 'radial-gradient(ellipse at 50% 95%, rgba(69,26,3,0.68) 0%, rgba(180,83,9,0.28) 55%, transparent 82%)',
            }}
          />
          {isCrevasseHazard && (
            <svg viewBox="0 0 600 220" preserveAspectRatio="none" className="weather-ice-crack absolute inset-0 w-full h-full">
              <polyline points="260,220 286,158 272,120 318,74 304,36" fill="none" stroke="#7DD3FC" strokeWidth="2.4" />
              <polyline points="286,158 342,138 378,162" fill="none" stroke="#BAE6FD" strokeWidth="1.5" />
            </svg>
          )}
        </div>
      )}

      {/* Ruins Controlled Demolition shockwave flash */}
      {isDemolitionHazard && (
        <div
          className="weather-blast-flash absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 72%, rgba(251,146,60,0.42), rgba(234,88,12,0.18) 46%, transparent 76%)',
          }}
        />
      )}

      {/* Tundra Magnetic Aurora Blackout shimmering emerald/violet plasma curtains */}
      {isAuroraHazard && (
        <div className="absolute inset-0">
          <div
            className="weather-aurora-curtain absolute -inset-x-16 inset-y-0"
            style={{
              background:
                'linear-gradient(112deg, transparent 8%, rgba(52,211,153,0.34) 28%, rgba(168,85,247,0.36) 54%, rgba(34,211,238,0.28) 76%, transparent 94%)',
            }}
          />
          <div
            className="weather-aurora-curtain absolute -inset-x-16 inset-y-0"
            style={{
              animationDelay: '-3.5s',
              background:
                'linear-gradient(74deg, transparent 15%, rgba(192,132,252,0.28) 42%, rgba(16,185,129,0.28) 68%, transparent 90%)',
            }}
          />
        </div>
      )}

      {/* Ruins Peacekeeper Drone Sweep sweeping crimson laser searchlights */}
      {isDroneHazard && (
        <div className="absolute inset-0">
          <div
            className="weather-drone-sweep absolute -inset-x-24 inset-y-0"
            style={{
              background:
                'repeating-linear-gradient(108deg, transparent 0px, transparent 110px, rgba(239,68,68,0.28) 128px, rgba(220,38,38,0.12) 152px, transparent 170px)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              boxShadow: 'inset 0 0 42px rgba(220,38,38,0.36)',
            }}
          />
        </div>
      )}

      {/* Desert Glass-Lightning Dry Storm & Ruins Shattered Glass Downdraft gleaming shards */}
      {isGlassStormHazard && (
        <div className="absolute inset-0">
          {(title.includes('lightning') || title.includes('obsidian')) && (
            <svg
              viewBox="0 0 600 220"
              preserveAspectRatio="none"
              className="weather-arc-flash absolute inset-0 w-full h-full"
              style={{ '--dur': '3.0s', '--delay': '-0.9s' } as React.CSSProperties}
            >
              <polyline
                points="145,0 162,56 142,84 180,152 168,220"
                fill="none"
                stroke="#C084FC"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points="440,0 418,64 438,94 404,168 422,220"
                fill="none"
                stroke="#E9D5FF"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
          {debrisToRender.map((shard, i) => (
            <span
              key={`glass-${i}`}
              className={`weather-debris-shard absolute top-0 rotate-45 ${
                title.includes('lightning')
                  ? 'bg-purple-200/90 shadow-[0_0_8px_rgba(192,132,252,0.9)]'
                  : 'bg-sky-100/90 shadow-[0_0_8px_rgba(224,242,254,0.95)]'
              }`}
              style={
                {
                  left: shard.left,
                  width: `${Math.max(3, shard.w - 1)}px`,
                  height: `${shard.h + 3}px`,
                  '--delay': scaleCssSec(shard.delay, durMult),
                  '--dur': scaleCssSec(shard.dur, durMult),
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Jungle Army Ant Swarm March surging dark-crimson crawling tide */}
      {isAntSwarmHazard && (
        <div className="absolute inset-0">
          <div
            className="weather-ant-tide absolute -inset-x-12 bottom-0 h-2/5"
            style={{
              background:
                'linear-gradient(0deg, rgba(69,10,10,0.68) 0%, rgba(127,29,29,0.28) 55%, transparent 100%)',
            }}
          />
          {eyePairsToRender.map((dot, i) => (
            <span
              key={`ant-${i}`}
              className="weather-ant-dot absolute bottom-2 w-1.5 h-1 rounded-full bg-red-500/85 shadow-[0_0_5px_rgba(220,38,38,0.85)]"
              style={
                {
                  left: dot.left,
                  bottom: `${8 + (i * 7) % 34}%`,
                  '--delay': dot.delay,
                  '--dur': dot.dur,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Desert Mirage Oasis Poisoning shimmering turquoise toxic mist */}
      {isMirageHazard && (
        <div className="absolute inset-0">
          <div
            className="weather-fog-band absolute -inset-x-14 bottom-0 h-3/4"
            style={{
              background:
                'radial-gradient(ellipse at 50% 82%, rgba(45,212,191,0.42), rgba(132,204,22,0.24) 56%, transparent 100%)',
            }}
          />
          {mirageSporesToRender.map((sp, i) => (
            <span
              key={`mirage-${i}`}
              className="weather-spore absolute bottom-0 rounded-full bg-teal-300/80 shadow-[0_0_8px_rgba(45,212,191,0.9)]"
              style={
                {
                  left: sp.left,
                  width: `${sp.size}px`,
                  height: `${sp.size}px`,
                  '--delay': scaleCssSec(sp.delay, durMult),
                  '--dur': scaleCssSec(sp.dur, durMult),
                  '--sway': sp.sway,
                  '--drift': sp.drift,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}
    </div>
  );
};
