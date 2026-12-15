import React from 'react';
import { PageWeatherState } from '../engine/types';

interface WeatherOverlayProps {
  activeWeather?: PageWeatherState;
  variant?: 'banner' | 'map';
}

const RAIN_DROPS = [
  { left: '4%', delay: '-0.2s', dur: '0.75s', h: 22 },
  { left: '10%', delay: '-0.6s', dur: '0.88s', h: 18 },
  { left: '16%', delay: '-0.1s', dur: '0.72s', h: 24 },
  { left: '22%', delay: '-0.45s', dur: '0.92s', h: 16 },
  { left: '29%', delay: '-0.75s', dur: '0.8s', h: 22 },
  { left: '35%', delay: '-0.3s', dur: '0.76s', h: 20 },
  { left: '42%', delay: '-0.55s', dur: '0.86s', h: 24 },
  { left: '49%', delay: '-0.15s', dur: '0.74s', h: 19 },
  { left: '56%', delay: '-0.65s', dur: '0.9s', h: 21 },
  { left: '63%', delay: '-0.25s', dur: '0.78s', h: 23 },
  { left: '70%', delay: '-0.5s', dur: '0.84s', h: 18 },
  { left: '77%', delay: '-0.12s', dur: '0.73s', h: 22 },
  { left: '84%', delay: '-0.62s', dur: '0.89s', h: 17 },
  { left: '91%', delay: '-0.38s', dur: '0.8s', h: 21 },
  { left: '96%', delay: '-0.7s', dur: '0.76s', h: 19 },
];

const SNOW_FLAKES = [
  { left: '6%', delay: '-1.1s', dur: '4.2s', size: 4 },
  { left: '14%', delay: '-2.6s', dur: '5.1s', size: 3 },
  { left: '23%', delay: '-0.4s', dur: '3.9s', size: 5 },
  { left: '32%', delay: '-3.1s', dur: '4.7s', size: 3 },
  { left: '41%', delay: '-1.7s', dur: '4.4s', size: 4 },
  { left: '50%', delay: '-2.9s', dur: '5.3s', size: 5 },
  { left: '59%', delay: '-0.8s', dur: '4.1s', size: 3 },
  { left: '68%', delay: '-3.4s', dur: '4.8s', size: 4 },
  { left: '77%', delay: '-1.5s', dur: '4.3s', size: 5 },
  { left: '86%', delay: '-2.2s', dur: '5.0s', size: 3 },
  { left: '94%', delay: '-0.6s', dur: '4.5s', size: 4 },
];

const EMBERS = [
  { left: '8%', delay: '-0.5s', dur: '2.8s', size: 4 },
  { left: '18%', delay: '-1.4s', dur: '3.4s', size: 3 },
  { left: '28%', delay: '-2.1s', dur: '2.9s', size: 5 },
  { left: '39%', delay: '-0.9s', dur: '3.6s', size: 4 },
  { left: '51%', delay: '-1.9s', dur: '3.1s', size: 3 },
  { left: '62%', delay: '-0.3s', dur: '2.7s', size: 5 },
  { left: '74%', delay: '-1.6s', dur: '3.3s', size: 4 },
  { left: '85%', delay: '-2.4s', dur: '3.0s', size: 3 },
  { left: '93%', delay: '-1.1s', dur: '3.5s', size: 4 },
];

export const WeatherOverlay: React.FC<WeatherOverlayProps> = ({
  activeWeather,
  variant = 'banner',
}) => {
  if (!activeWeather) return null;

  const hazardLower = (activeWeather.hazardName ?? '').toLowerCase();
  const isFireHazard = hazardLower.includes('fire storm');
  const isAcidFog = hazardLower.includes('acidic fog');
  const isDustOrTornado =
    hazardLower.includes('dust storm') || hazardLower.includes('tornado');
  const isBlizzard = hazardLower.includes('blizzard');
  const isRain = Boolean(activeWeather.isRaining || activeWeather.isThunderstorm);
  const isStorm = Boolean(activeWeather.isThunderstorm);
  const isFog = Boolean(activeWeather.isFoggy);
  const isHeat = Boolean(activeWeather.isHeatwave);
  const isCold = Boolean(activeWeather.isFreezingNight || isBlizzard);
  const isBloodMoon = Boolean(activeWeather.isBloodMoon);

  if (
    !isRain &&
    !isFog &&
    !isHeat &&
    !isCold &&
    !isBloodMoon &&
    !isFireHazard &&
    !isAcidFog &&
    !isDustOrTornado
  ) {
    return null;
  }

  const intensityClass = variant === 'map' ? 'opacity-65' : 'opacity-100';

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${intensityClass}`}
      aria-hidden="true"
    >
      {/* Blood Moon crimson atmospheric veil */}
      {isBloodMoon && (
        <div
          className="weather-blood-moon-aura absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 78% 24%, rgba(220,38,38,0.42), rgba(127,29,29,0.28) 45%, rgba(69,10,10,0.38) 100%)',
          }}
        />
      )}

      {/* Heatwave golden shimmer */}
      {isHeat && (
        <div
          className="weather-heat-glow absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(251,146,60,0.22) 0%, rgba(245,158,11,0.08) 55%, rgba(234,88,12,0.26) 100%)',
          }}
        />
      )}

      {/* Fog or Acidic Fog drifting mist */}
      {(isFog || isAcidFog) && (
        <>
          <div
            className="weather-fog-band absolute -inset-x-12 bottom-0 h-3/4"
            style={{
              background: isAcidFog
                ? 'radial-gradient(ellipse at 50% 80%, rgba(132,204,22,0.34), rgba(22,101,52,0.16) 60%, transparent 100%)'
                : 'radial-gradient(ellipse at 50% 80%, rgba(226,232,240,0.34), rgba(148,163,184,0.16) 62%, transparent 100%)',
            }}
          />
          <div
            className="weather-fog-band absolute -inset-x-12 top-0 h-2/3"
            style={{
              animationDelay: '-6s',
              background: isAcidFog
                ? 'radial-gradient(ellipse at 35% 30%, rgba(163,230,53,0.22), transparent 70%)'
                : 'radial-gradient(ellipse at 65% 30%, rgba(203,213,225,0.22), transparent 70%)',
            }}
          />
        </>
      )}

      {/* Dust storm / tornado horizontal grit waves */}
      {isDustOrTornado && (
        <div
          className="weather-dust-band absolute -inset-x-16 inset-y-0"
          style={{
            background:
              'linear-gradient(95deg, transparent 0%, rgba(217,119,6,0.28) 35%, rgba(180,83,9,0.18) 65%, transparent 100%)',
          }}
        />
      )}

      {/* Rain & Thunderstorm rain streaks */}
      {isRain && (
        <div className="absolute inset-0">
          {RAIN_DROPS.map((drop, i) => (
            <span
              key={i}
              className="weather-rain-drop absolute top-0 w-[1.5px] rounded-full bg-sky-200/55"
              style={
                {
                  left: drop.left,
                  height: `${drop.h}px`,
                  '--delay': drop.delay,
                  '--dur': isStorm ? '0.62s' : drop.dur,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Thunderstorm lightning flash */}
      {isStorm && (
        <div className="weather-lightning absolute inset-0 bg-sky-100/75 mix-blend-screen" />
      )}

      {/* Freezing Night / Blizzard falling snow */}
      {isCold && (
        <div className="absolute inset-0">
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(125,211,252,0.14) 0%, rgba(186,230,253,0.06) 100%)',
            }}
          />
          {SNOW_FLAKES.map((flake, i) => (
            <span
              key={i}
              className="weather-snow-flake absolute top-0 rounded-full bg-sky-100/80"
              style={
                {
                  left: flake.left,
                  width: `${flake.size}px`,
                  height: `${flake.size}px`,
                  '--delay': flake.delay,
                  '--dur': isBlizzard ? '2.4s' : flake.dur,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Fire Storm rising embers */}
      {isFireHazard && (
        <div className="absolute inset-0">
          {EMBERS.map((ember, i) => (
            <span
              key={i}
              className="weather-ember absolute bottom-0 rounded-full bg-amber-400/90 shadow-[0_0_6px_rgba(251,146,60,0.9)]"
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
