import React from 'react';
import type { MonsterElement } from '../engine/monsterTamerCatalog';

export interface MonsterElementVisual {
  label: string;
  color: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
  pillClass: string;
}

export const MONSTER_ELEMENT_VISUALS: Record<MonsterElement, MonsterElementVisual> = {
  Pyroclast: {
    label: 'Pyroclast',
    color: '#F97316',
    bgClass: 'bg-orange-500/15',
    borderClass: 'border-orange-500/45',
    textClass: 'text-orange-400',
    pillClass: 'bg-orange-500/15 border-orange-500/45 text-orange-400',
  },
  Abyssal: {
    label: 'Abyssal',
    color: '#06B6D4',
    bgClass: 'bg-cyan-500/15',
    borderClass: 'border-cyan-500/45',
    textClass: 'text-cyan-400',
    pillClass: 'bg-cyan-500/15 border-cyan-500/45 text-cyan-400',
  },
  'Volt-Wraith': {
    label: 'Volt-Wraith',
    color: '#EAB308',
    bgClass: 'bg-yellow-500/15',
    borderClass: 'border-yellow-500/45',
    textClass: 'text-yellow-400',
    pillClass: 'bg-yellow-500/15 border-yellow-500/45 text-yellow-400',
  },
  Blight: {
    label: 'Blight',
    color: '#84CC16',
    bgClass: 'bg-lime-500/15',
    borderClass: 'border-lime-500/45',
    textClass: 'text-lime-400',
    pillClass: 'bg-lime-500/15 border-lime-500/45 text-lime-400',
  },
  Ironclad: {
    label: 'Ironclad',
    color: '#94A3B8',
    bgClass: 'bg-slate-400/15',
    borderClass: 'border-slate-400/45',
    textClass: 'text-slate-300',
    pillClass: 'bg-slate-400/15 border-slate-400/45 text-slate-300',
  },
  Ossuary: {
    label: 'Ossuary',
    color: '#D6C7B2',
    bgClass: 'bg-stone-400/15',
    borderClass: 'border-stone-400/45',
    textClass: 'text-stone-300',
    pillClass: 'bg-stone-400/15 border-stone-400/45 text-stone-300',
  },
  Frostbite: {
    label: 'Frostbite',
    color: '#38BDF8',
    bgClass: 'bg-sky-400/15',
    borderClass: 'border-sky-400/45',
    textClass: 'text-sky-300',
    pillClass: 'bg-sky-400/15 border-sky-400/45 text-sky-300',
  },
  Verdant: {
    label: 'Verdant',
    color: '#10B981',
    bgClass: 'bg-emerald-500/15',
    borderClass: 'border-emerald-500/45',
    textClass: 'text-emerald-400',
    pillClass: 'bg-emerald-500/15 border-emerald-500/45 text-emerald-400',
  },
  Umbral: {
    label: 'Umbral',
    color: '#A855F7',
    bgClass: 'bg-purple-500/15',
    borderClass: 'border-purple-500/45',
    textClass: 'text-purple-400',
    pillClass: 'bg-purple-500/15 border-purple-500/45 text-purple-400',
  },
  Astral: {
    label: 'Astral',
    color: '#818CF8',
    bgClass: 'bg-indigo-400/15',
    borderClass: 'border-indigo-400/45',
    textClass: 'text-indigo-300',
    pillClass: 'bg-indigo-400/15 border-indigo-400/45 text-indigo-300',
  },
  Sanguine: {
    label: 'Sanguine',
    color: '#F43F5E',
    bgClass: 'bg-rose-500/15',
    borderClass: 'border-rose-500/45',
    textClass: 'text-rose-400',
    pillClass: 'bg-rose-500/15 border-rose-500/45 text-rose-400',
  },
  Tempest: {
    label: 'Tempest',
    color: '#2DD4BF',
    bgClass: 'bg-teal-400/15',
    borderClass: 'border-teal-400/45',
    textClass: 'text-teal-300',
    pillClass: 'bg-teal-400/15 border-teal-400/45 text-teal-300',
  },
};

export function getElementVisual(element: string): MonsterElementVisual {
  return (
    MONSTER_ELEMENT_VISUALS[element as MonsterElement] ?? {
      label: element,
      color: '#F59E0B',
      bgClass: 'bg-amber-500/15',
      borderClass: 'border-amber-500/45',
      textClass: 'text-amber-400',
      pillClass: 'bg-amber-500/15 border-amber-500/45 text-amber-400',
    }
  );
}

/**
 * 12 distinct custom SVG emblems — one per Monster Element — so monster badges
 * never share the generic arena-event Flame icon.
 */
export const MonsterElementIcon: React.FC<{
  element: MonsterElement | string;
  className?: string;
}> = ({ element, className = 'w-3.5 h-3.5' }) => {
  switch (element) {
    case 'Pyroclast':
      // Cracked volcanic caldera & magma core
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M4 20L9.5 8h5L20 20H4z" />
          <path d="M10 8c0-2 1-3.5 2-4.5 1 1 2 2.5 2 4.5" />
          <path d="M9.5 14l2.5-2 2.5 2" />
          <path d="M12 12v5" />
        </svg>
      );
    case 'Abyssal':
      // Deep-sea leviathan wave & trench eye
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M2 15c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2.5 5-1" />
          <path d="M2 19c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0 3.5-2 5-0.5" />
          <path d="M7 9.5C8.8 6.5 15.2 6.5 17 9.5c-1.8 3-8.2 3-10 0z" />
          <circle cx="12" cy="9.5" r="1.2" fill="currentColor" />
        </svg>
      );
    case 'Volt-Wraith':
      // Jagged phantom arc-bolt inside a spectral diamond
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <polygon points="12 2 21 12 12 22 3 12 12 2" strokeOpacity="0.45" />
          <polyline points="13 6 8.5 12.5 12.5 12.5 11 18 15.5 11.5 11.5 11.5 13 6" fill="currentColor" strokeWidth="1.2" />
        </svg>
      );
    case 'Blight':
      // Bio-hazard spore pod with toxic droplets
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="3" />
          <path d="M12 3a4 4 0 0 1 3.5 6" />
          <path d="M4.2 16.5a4 4 0 0 1 3.5-6" />
          <path d="M19.8 16.5a4 4 0 0 0-3.5-6" />
          <circle cx="12" cy="4.5" r="1.3" fill="currentColor" />
          <circle cx="5.5" cy="17.5" r="1.3" fill="currentColor" />
          <circle cx="18.5" cy="17.5" r="1.3" fill="currentColor" />
        </svg>
      );
    case 'Ironclad':
      // Riveted hexagonal armor plate & shield crest
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <polygon points="12 2.5 20 7 20 15.5 12 21.5 4 15.5 4 7 12 2.5" />
          <path d="M12 2.5v19" strokeOpacity="0.65" />
          <path d="M4 11h16" strokeOpacity="0.65" />
          <circle cx="8" cy="8" r="0.8" fill="currentColor" />
          <circle cx="16" cy="8" r="0.8" fill="currentColor" />
        </svg>
      );
    case 'Ossuary':
      // Grim horned skull & crossed bone sigil
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M6 10a6 6 0 1 1 12 0c0 2.5-1.2 4.3-2.5 5.2V18a1.5 1.5 0 0 1-1.5 1.5h-4A1.5 1.5 0 0 1 8.5 18v-2.8C7.2 14.3 6 12.5 6 10z" />
          <circle cx="9.5" cy="10.5" r="1.2" fill="currentColor" />
          <circle cx="14.5" cy="10.5" r="1.2" fill="currentColor" />
          <path d="M10.5 16.5v3M13.5 16.5v3" />
        </svg>
      );
    case 'Frostbite':
      // Razor glacial crystal star
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1" />
          <polyline points="9.5 4.5 12 7 14.5 4.5" />
          <polyline points="9.5 19.5 12 17 14.5 19.5" />
          <polyline points="4.5 9.5 7 12 4.5 14.5" />
          <polyline points="19.5 9.5 17 12 19.5 14.5" />
        </svg>
      );
    case 'Verdant':
      // Serrated briar-leaf & predatory thorn vine
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M19 4C11 4 5 9.5 5 18.5c0 .3.2.5.5.5C14.5 19 20 13 20 5c0-.6-.4-1-1-1z" />
          <path d="M5.5 18.5L15 9" />
          <path d="M10 14l-1.5-3.5" />
          <path d="M13 11l3.5 1.5" />
        </svg>
      );
    case 'Umbral':
      // Eclipsed crescent moon & shadow rift
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M19.5 14.5A8 8 0 1 1 9.5 4.5a6.4 6.4 0 0 0 10 10z" />
          <path d="M15.5 5.5l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1 1-2.2z" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'Astral':
      // Orbiting ringed cosmic star
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(-25 12 12)" />
          <path d="M12 4.5l1.6 4.4L18 10.5l-4.4 1.6L12 16.5l-1.6-4.4L6 10.5l4.4-1.6L12 4.5z" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'Sanguine':
      // Fanged crimson blood-chalice drop
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 3C12 3 5.5 10.2 5.5 14.8a6.5 6.5 0 0 0 13 0C18.5 10.2 12 3 12 3z" />
          <path d="M9.5 13.5l1 3 1.5-2 1.5 2 1-3" />
        </svg>
      );
    case 'Tempest':
      // Screaming razor cyclone vortex
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M4 6h16" />
          <path d="M6 10.5h13" />
          <path d="M8.5 15h9" />
          <path d="M10.5 19.5h4.5" />
          <path d="M19.5 6a2 2 0 1 0-1.5-3.2" />
          <path d="M5 10.5a2 2 0 1 1 1-3.5" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <polygon points="12 2 19 8 16 20 8 20 5 8 12 2" />
        </svg>
      );
  }
};

/**
 * Custom jagged dorsal-spined Kaiju Titan icon for Godzilla & Guest Kaiju,
 * replacing the generic Arena Event Flame icon.
 */
export const KaijuIcon: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {/* Jagged dorsal spines */}
    <path d="M3 16.5L5.5 12l1.8 2 2.4-6.5 2.5 3.2L15 5.5l1.6 4.2" />
    {/* Roaring armored Kaiju head & jaw */}
    <path d="M12.5 10.5L17 9l4 1.5-1.2 2.5-3.3.2 2.8 1.8-1.5 2.2-4.8-1.2" />
    {/* Heavy neck/torso silhouette */}
    <path d="M3 16.5c2.5 2.5 5.5 3.5 9.5 3.5 1.8 0 3.2-.8 4.2-2.2" />
    {/* Glowing eye */}
    <circle cx="16.8" cy="11" r="0.8" fill="currentColor" />
  </svg>
);
