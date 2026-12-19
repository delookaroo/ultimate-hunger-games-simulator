import React from 'react';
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
}

export const ExtraBiomeBannerVisual: React.FC<ExtraBiomeBannerVisualProps> = ({
  kind,
  isNight,
}) => {
  if (KEY_SET_A.has(kind)) {
    return <ExtraBiomeBannerVisualA kind={kind as ExtraBiomeBannerKeyA} isNight={isNight} />;
  }
  return <ExtraBiomeBannerVisualB kind={kind as ExtraBiomeBannerKeyB} isNight={isNight} />;
};
