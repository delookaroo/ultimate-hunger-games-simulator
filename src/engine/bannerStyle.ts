import { useEffect, useState } from 'react';

export type BannerStyle = 'realistic' | 'vector';

const STORAGE_KEY = 'uhg_banner_style_v1';
const EVENT_NAME = 'uhg-banner-style-change';

export function getSavedBannerStyle(): BannerStyle {
  if (typeof window === 'undefined') return 'realistic';
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw === 'vector' ? 'vector' : 'realistic';
  } catch {
    return 'realistic';
  }
}

export function setSavedBannerStyle(style: BannerStyle): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, style);
  } catch {
    // ignore storage quota errors
  }
  window.dispatchEvent(new CustomEvent<BannerStyle>(EVENT_NAME, { detail: style }));
}

export function useBannerStyle(): [BannerStyle, (next: BannerStyle) => void] {
  const [style, setStyle] = useState<BannerStyle>(() => getSavedBannerStyle());

  useEffect(() => {
    const onChange = (e: Event) => {
      const detail = (e as CustomEvent<BannerStyle>).detail;
      if (detail === 'realistic' || detail === 'vector') {
        setStyle(detail);
      } else {
        setStyle(getSavedBannerStyle());
      }
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        setStyle(getSavedBannerStyle());
      }
    };
    window.addEventListener(EVENT_NAME, onChange);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(EVENT_NAME, onChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const update = (next: BannerStyle) => {
    setStyle(next);
    setSavedBannerStyle(next);
  };

  return [style, update];
}

const EXPANDED_STORAGE_KEY = 'uhg_banner_expanded_v1';
const EXPANDED_EVENT_NAME = 'uhg-banner-expanded-change';

export function getSavedBannerExpanded(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(EXPANDED_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setSavedBannerExpanded(expanded: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(EXPANDED_STORAGE_KEY, expanded ? 'true' : 'false');
  } catch {
    // ignore storage quota errors
  }
  window.dispatchEvent(new CustomEvent<boolean>(EXPANDED_EVENT_NAME, { detail: expanded }));
}

export function useBannerExpanded(): [boolean, (next: boolean) => void] {
  const [expanded, setExpanded] = useState<boolean>(() => getSavedBannerExpanded());

  useEffect(() => {
    const onChange = (e: Event) => {
      const detail = (e as CustomEvent<boolean>).detail;
      if (typeof detail === 'boolean') {
        setExpanded(detail);
      } else {
        setExpanded(getSavedBannerExpanded());
      }
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === EXPANDED_STORAGE_KEY) {
        setExpanded(getSavedBannerExpanded());
      }
    };
    window.addEventListener(EXPANDED_EVENT_NAME, onChange);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(EXPANDED_EVENT_NAME, onChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const update = (next: boolean) => {
    setExpanded(next);
    setSavedBannerExpanded(next);
  };

  return [expanded, update];
}
