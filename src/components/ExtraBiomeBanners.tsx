import React from 'react';
import type { BannerStyle } from '../engine/bannerStyle';
import {
  EXTRA_BIOME_KEYS_A,
  ExtraBiomeBannerKeyA,
  ExtraBiomeBannerVisualA,
} from './banners/ExtraBiomeBannersA';
import {
  EXTRA_BIOME_KEYS_B,
  ExtraBiomeBannerKeyB,
  ExtraBiomeBannerVisualB,
} from './banners/ExtraBiomeBannersB';

export const EXTRA_BIOME_BANNER_KEYS = [
  ...EXTRA_BIOME_KEYS_A,
  ...EXTRA_BIOME_KEYS_B,
] as const;

export type ExtraBiomeBannerKey = ExtraBiomeBannerKeyA | ExtraBiomeBannerKeyB;

const KEY_SET_A: ReadonlySet<string> = new Set(EXTRA_BIOME_KEYS_A);
const KEY_SET_ALL: ReadonlySet<string> = new Set(EXTRA_BIOME_BANNER_KEYS);

export function isExtraBiomeBannerKey(key: string): key is ExtraBiomeBannerKey {
  return KEY_SET_ALL.has(key);
}

interface ExtraBiomeBannerVisualProps {
  kind: ExtraBiomeBannerKey;
  isNight: boolean;
  bannerStyle?: BannerStyle;
}

export const ExtraBiomeBannerVisual: React.FC<ExtraBiomeBannerVisualProps> = ({
  kind,
  isNight,
  bannerStyle = 'realistic',
}) => {
  const core = KEY_SET_A.has(kind) ? (
    <ExtraBiomeBannerVisualA kind={kind as ExtraBiomeBannerKeyA} isNight={isNight} />
  ) : (
    <ExtraBiomeBannerVisualB kind={kind as ExtraBiomeBannerKeyB} isNight={isNight} />
  );

  if (bannerStyle === 'vector') {
    return core;
  }

  // Painterly atmospheric realism pass (volumetric haze + lighting depth + subtle vignette)
  return (
    <div className="relative w-full h-full">
      <div className="w-full h-full [filter:contrast(1.08)_saturate(1.14)]">{core}</div>
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 25%, rgba(255,255,255,0.12) 0%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.42) 100%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(0,0,0,0.08) 0%, rgba(255,244,214,0.06) 52%, rgba(5,9,18,0.42) 100%)',
        }}
      />
    </div>
  );
};
