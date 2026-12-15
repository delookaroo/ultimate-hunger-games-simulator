import React from 'react';
import { PageWeatherState } from '../engine/types';

interface WeatherOverlayProps {
  activeWeather?: PageWeatherState;
  variant?: 'banner' | 'map';
}

// 3 parallax depth layers of angled rain streaks for rich, realistic rainfall
const RAIN_STREAKS = Array.from({ length: 42 }, (_, idx) => {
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

const SNOW_FLAKES = Array.from({ length: 24 }, (_, idx) => ({
  left: `${((idx * 13 + 4) % 96) + 2}%`,
  delay: `-${((idx * 0.43) % 4.8).toFixed(2)}s`,
  dur: `${(3.4 + (idx % 5) * 0.45).toFixed(2)}s`,
  blizzDur: `${(1.7 + (idx % 4) * 0.25).toFixed(2)}s`,
  size: 2.5 + (idx % 4),
}));

const EMBERS = Array.from({ length: 16 }, (_, idx) => ({
  left: `${((idx * 19 + 5) % 92) + 4}%`,
  delay: `-${((idx * 0.37) % 3.4).toFixed(2)}s`,
  dur: `${(2.3 + (idx % 5) * 0.35).toFixed(2)}s`,
  size: 3 + (idx % 3),
}));

const DEBRIS_SHARDS = Array.from({ length: 18 }, (_, idx) => ({
  left: `${((idx * 17 + 3) % 94) + 2}%`,
  delay: `-${((idx * 0.27) % 2.1).toFixed(2)}s`,
  dur: `${(1.3 + (idx % 4) * 0.35).toFixed(2)}s`,
  w: 6 + (idx % 4) * 3,
  h: 4 + (idx % 3) * 2,
}));

const SWARM_WINGS = Array.from({ length: 12 }, (_, idx) => ({
  top: `${10 + ((idx * 17) % 72)}%`,
  delay: `-${((idx * 0.41) % 3.2).toFixed(2)}s`,
  dur: `${(2.3 + (idx % 4) * 0.45).toFixed(2)}s`,
  scale: 0.75 + (idx % 3) * 0.22,
}));

const SPORES = Array.from({ length: 14 }, (_, idx) => ({
  left: `${((idx * 23 + 6) % 90) + 5}%`,
  delay: `-${((idx * 0.47) % 4.2).toFixed(2)}s`,
  dur: `${(3.4 + (idx % 4) * 0.55).toFixed(2)}s`,
  size: 4 + (idx % 4) * 2,
}));

const FEAST_MOTES = Array.from({ length: 14 }, (_, idx) => ({
  left: `${((idx * 21 + 8) % 86) + 7}%`,
  delay: `-${((idx * 0.42) % 3.6).toFixed(2)}s`,
  dur: `${(3.2 + (idx % 4) * 0.5).toFixed(2)}s`,
  size: 3 + (idx % 3),
}));

export const WeatherOverlay: React.FC<WeatherOverlayProps> = ({
  activeWeather,
  variant = 'banner',
}) => {
  if (!activeWeather) return null;

  const hazardLower = (activeWeather.hazardName ?? '').toLowerCase();
  const eventIdLower = (activeWeather.hazardEventId ?? '').toLowerCase();
  const hTag = `${hazardLower} ${eventIdLower}`;

  const isFeast =
    hTag.includes('feast') || hTag.includes('restock') || hTag.includes('cornucopia_restock');
  const isFireHazard =
    hTag.includes('fire') ||
    hTag.includes('solar') ||
    hTag.includes('wildfire') ||
    hTag.includes('inferno') ||
    hTag.includes('burn');
  const isAcidOrSpore =
    hTag.includes('acid') ||
    hTag.includes('spore') ||
    hTag.includes('toxic') ||
    hTag.includes('chlorine') ||
    hTag.includes('venom') ||
    hTag.includes('chemical');
  const isWaterHazard =
    hTag.includes('tidal') ||
    hTag.includes('flood') ||
    hTag.includes('monsoon') ||
    hTag.includes('geyser') ||
    hTag.includes('ice_shelf') ||
    hTag.includes('ice shelf') ||
    hTag.includes('river');
  const isDustHazard =
    hTag.includes('dust') || hTag.includes('sandstorm') || hTag.includes('haboob');
  const isTornadoHazard =
    hTag.includes('tornado') || hTag.includes('cyclone') || hTag.includes('vortex') || hTag.includes('whirlwind');
  const isAvalancheOrCollapse =
    hTag.includes('avalanche') ||
    hTag.includes('collapse') ||
    hTag.includes('rubble') ||
    hTag.includes('landslide') ||
    hTag.includes('rockslide') ||
    hTag.includes('shrapnel');
  const isSwarmHazard =
    hTag.includes('bird') ||
    hTag.includes('vulture') ||
    hTag.includes('swarm') ||
    hTag.includes('scorpion') ||
    hTag.includes('hornet') ||
    hTag.includes('locust') ||
    hTag.includes('bat');
  const isDomeOrEmp =
    hTag.includes('dome') ||
    hTag.includes('barrier') ||
    hTag.includes('emp') ||
    hTag.includes('laser') ||
    hTag.includes('grid') ||
    hTag.includes('drone');
  const isPredatorMutts =
    hTag.includes('mutt') ||
    hTag.includes('hound') ||
    hTag.includes('panther') ||
    hTag.includes('wolf') ||
    hTag.includes('wolves') ||
    hTag.includes('stalker') ||
    hTag.includes('lizard') ||
    hTag.includes('hyena');
  const isBlizzard =
    hTag.includes('blizzard') ||
    hTag.includes('whiteout') ||
    hTag.includes('cryo') ||
    hTag.includes('frost');

  const isRain = Boolean(activeWeather.isRaining || activeWeather.isThunderstorm || hTag.includes('monsoon'));
  const isStorm = Boolean(activeWeather.isThunderstorm || hTag.includes('monsoon'));
  const isFog = Boolean(activeWeather.isFoggy);
  const isHeat = Boolean(activeWeather.isHeatwave || hTag.includes('solar'));
  const isCold = Boolean(activeWeather.isFreezingNight || isBlizzard);
  const isBloodMoon = Boolean(activeWeather.isBloodMoon);

  if (
    !isRain &&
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
    !isSwarmHazard &&
    !isDomeOrEmp &&
    !isPredatorMutts
  ) {
    return null;
  }

  const intensityClass = variant === 'map' ? 'opacity-70' : 'opacity-100';
  const streaksToRender = variant === 'map' ? RAIN_STREAKS.slice(0, 22) : RAIN_STREAKS;

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${intensityClass}`}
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
          {EMBERS.slice(0, 10).map((ember, i) => (
            <span
              key={`bm-${i}`}
              className="weather-ember absolute bottom-0 rounded-full bg-red-500/80 shadow-[0_0_8px_rgba(239,68,68,0.9)]"
              style={
                {
                  left: ember.left,
                  width: `${ember.size}px`,
                  height: `${ember.size}px`,
                  '--delay': ember.delay,
                  '--dur': ember.dur,
                } as React.CSSProperties
              }
            />
          ))}
        </>
      )}

      {/* Heatwave / Solar Flare golden thermal shimmer */}
      {isHeat && (
        <div
          className="weather-heat-glow absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(251,146,60,0.26) 0%, rgba(245,158,11,0.1) 52%, rgba(234,88,12,0.3) 100%)',
          }}
        />
      )}

      {/* Feast golden spotlight motes */}
      {isFeast && (
        <div className="absolute inset-0">
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 62%, rgba(212,175,55,0.26), transparent 68%)',
            }}
          />
          {FEAST_MOTES.map((mote, i) => (
            <span
              key={`feast-${i}`}
              className="weather-feast-mote absolute bottom-0 rounded-full bg-[#FDE68A]/85 shadow-[0_0_8px_rgba(212,175,55,0.9)]"
              style={
                {
                  left: mote.left,
                  width: `${mote.size}px`,
                  height: `${mote.size}px`,
                  '--delay': mote.delay,
                  '--dur': mote.dur,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Fog, Acidic Fog, Toxic Spores, or Cryo-Mist drifting clouds */}
      {(isFog || isAcidOrSpore) && (
        <>
          <div
            className="weather-fog-band absolute -inset-x-14 bottom-0 h-3/4"
            style={{
              background: isAcidOrSpore
                ? 'radial-gradient(ellipse at 50% 80%, rgba(132,204,22,0.38), rgba(22,101,52,0.2) 60%, transparent 100%)'
                : 'radial-gradient(ellipse at 50% 80%, rgba(226,232,240,0.36), rgba(148,163,184,0.18) 62%, transparent 100%)',
            }}
          />
          <div
            className="weather-fog-band absolute -inset-x-14 top-0 h-2/3"
            style={{
              animationDelay: '-6s',
              background: isAcidOrSpore
                ? 'radial-gradient(ellipse at 35% 30%, rgba(163,230,53,0.25), transparent 70%)'
                : 'radial-gradient(ellipse at 65% 30%, rgba(203,213,225,0.24), transparent 70%)',
            }}
          />
          {isAcidOrSpore &&
            SPORES.map((sp, i) => (
              <span
                key={`sp-${i}`}
                className="weather-spore absolute bottom-0 rounded-full bg-lime-300/75 shadow-[0_0_8px_rgba(132,204,22,0.85)]"
                style={
                  {
                    left: sp.left,
                    width: `${sp.size}px`,
                    height: `${sp.size}px`,
                    '--delay': sp.delay,
                    '--dur': sp.dur,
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

      {/* Tidal Wave / Flood / Monsoon / Boiling Geyser sweeping surge */}
      {isWaterHazard && (
        <>
          <div
            className="weather-wave-surge absolute -inset-x-12 bottom-0 h-3/5"
            style={{
              background: hTag.includes('geyser')
                ? 'radial-gradient(ellipse at 50% 90%, rgba(224,242,254,0.42), rgba(56,189,248,0.24) 55%, transparent 82%)'
                : 'linear-gradient(0deg, rgba(14,116,144,0.48) 0%, rgba(56,189,248,0.24) 48%, transparent 100%)',
            }}
          />
          <div
            className="weather-wave-surge absolute -inset-x-12 bottom-0 h-2/5"
            style={{
              animationDelay: '-2.1s',
              background:
                'linear-gradient(0deg, rgba(125,211,252,0.28) 0%, transparent 90%)',
            }}
          />
        </>
      )}

      {/* Avalanche / Structural Collapse falling snow or stone shards */}
      {isAvalancheOrCollapse && (
        <div className="absolute inset-0">
          <div
            className="weather-fog-band absolute -inset-x-12 bottom-0 h-1/2"
            style={{
              background: hTag.includes('avalanche')
                ? 'linear-gradient(0deg, rgba(241,245,249,0.42), transparent)'
                : 'linear-gradient(0deg, rgba(120,113,108,0.44), transparent)',
            }}
          />
          {DEBRIS_SHARDS.map((shard, i) => (
            <span
              key={`deb-${i}`}
              className={`weather-debris-shard absolute top-0 rounded-xs ${
                hTag.includes('avalanche')
                  ? 'bg-slate-100/85 shadow-[0_0_6px_rgba(226,232,240,0.75)]'
                  : 'bg-stone-400/80 shadow-[0_0_4px_rgba(28,25,23,0.7)]'
              }`}
              style={
                {
                  left: shard.left,
                  width: `${shard.w}px`,
                  height: `${shard.h}px`,
                  '--delay': shard.delay,
                  '--dur': shard.dur,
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

      {/* Bird / Vulture / Insect Swarm darting wing silhouettes */}
      {isSwarmHazard && (
        <div className="absolute inset-0">
          {SWARM_WINGS.map((w, i) => (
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
                  height: `${drop.h}px`,
                  background:
                    'linear-gradient(180deg, rgba(186,230,253,0) 0%, rgba(186,230,253,0.65) 55%, rgba(224,242,254,0.95) 100%)',
                  '--delay': drop.delay,
                  '--dur': isStorm ? drop.stormDur : drop.dur,
                  '--op': isStorm ? Math.min(0.92, drop.op + 0.14) : drop.op,
                } as React.CSSProperties
              }
            />
          ))}
          {/* Surface rain-spray mist along bottom edge */}
          <div
            className="weather-rain-mist absolute -inset-x-8 bottom-0 h-14"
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

      {/* Freezing Night / Blizzard / Cryo-Mist falling snow squalls */}
      {isCold && (
        <div className="absolute inset-0">
          <div
            className="absolute inset-0"
            style={{
              background: isBlizzard
                ? 'linear-gradient(180deg, rgba(148,163,184,0.24) 0%, rgba(224,242,254,0.16) 100%)'
                : 'linear-gradient(180deg, rgba(125,211,252,0.16) 0%, rgba(186,230,253,0.06) 100%)',
            }}
          />
          {SNOW_FLAKES.map((flake, i) => (
            <span
              key={`snow-${i}`}
              className="weather-snow-flake absolute top-0 rounded-full bg-sky-50/85 shadow-[0_0_4px_rgba(224,242,254,0.75)]"
              style={
                {
                  left: flake.left,
                  width: `${flake.size}px`,
                  height: `${flake.size}px`,
                  '--delay': flake.delay,
                  '--dur': isBlizzard ? flake.blizzDur : flake.dur,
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
          {EMBERS.map((ember, i) => (
            <span
              key={`fire-${i}`}
              className="weather-ember absolute bottom-0 rounded-full bg-amber-300/95 shadow-[0_0_8px_rgba(251,146,60,0.95)]"
              style={
                {
                  left: ember.left,
                  width: `${ember.size}px`,
                  height: `${ember.size}px`,
                  '--delay': ember.delay,
                  '--dur': ember.dur,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}
    </div>
  );
};
