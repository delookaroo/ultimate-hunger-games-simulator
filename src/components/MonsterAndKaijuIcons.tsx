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
 * Bespoke custom SVG emblems for Godzilla (improved roaring dorsal-spined profile)
 * and every individual Challenger / Final-Event Kaiju in Tokyo Kaiju Zone.
 */
export const KaijuIcon: React.FC<{
  kaijuId?: string | null;
  className?: string;
}> = ({ kaijuId = 'godzilla', className = 'w-3.5 h-3.5' }) => {
  const id = (kaijuId || 'godzilla').toLowerCase();
  const baseProps = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.85,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
    'aria-hidden': true,
  };

  switch (id) {
    case 'ghidorah':
      // King Ghidorah: three horned dragon heads + lightning-crest wings
      return (
        <svg {...baseProps}>
          <path d="M12 18V9.5l-1.2-2.8L12 4.5l1.2 2.2L12 9.5" />
          <path d="M10.2 17.5C8.5 14 7.5 11 6 8.5l-1.6-1.8 2.2-.3 1.4 1.8" />
          <path d="M13.8 17.5c1.7-3.5 2.7-6.5 4.2-9l1.6-1.8-2.2-.3-1.4 1.8" />
          <path d="M9 16.5L3 13l1.5 5 4.5 1.5M15 16.5l6-3.5-1.5 5-4.5 1.5" />
          <circle cx="12" cy="6.2" r="0.7" fill="currentColor" stroke="none" />
          <circle cx="5.7" cy="7.6" r="0.6" fill="currentColor" stroke="none" />
          <circle cx="18.3" cy="7.6" r="0.6" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'mothra':
      // Mothra: sacred luminous moth wings with eyespots & feathered antennae
      return (
        <svg {...baseProps}>
          <path d="M12 7v11" />
          <path d="M10.5 6.5L8.5 4M13.5 6.5L15.5 4" />
          <path d="M12 9C9.5 5.5 4.5 5 2.8 8.2c-1 2 1 4.8 4.2 5.2-2 1.2-2.2 3.8-.3 4.8 1.8.9 4.2-.8 5.3-3.2" />
          <path d="M12 9c2.5-3.5 7.5-4 9.2-.8 1 2-1 4.8-4.2 5.2 2 1.2 2.2 3.8.3 4.8-1.8.9-4.2-.8-5.3-3.2" />
          <circle cx="6.8" cy="9.4" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="17.2" cy="9.4" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'mechagodzilla':
      // Mechagodzilla: angular titanium mecha-head, glowing visor & missile shoulders
      return (
        <svg {...baseProps}>
          <polygon points="6 7 10 4 14 4 18 7 19.5 13 16 19.5 8 19.5 4.5 13" />
          <path d="M7 10.5h10v2.5H7z" fill="currentColor" fillOpacity="0.28" />
          <path d="M8.5 16h7M9.5 16v3M14.5 16v3" />
          <path d="M3 10V7.5h2.5M21 10V7.5h-2.5" />
          <line x1="12" y1="4" x2="12" y2="7.5" />
        </svg>
      );
    case 'rodan':
      // Rodan: swept volcanic pterosaur wings & spiked crest beak
      return (
        <svg {...baseProps}>
          <path d="M2.5 13.5L9.5 9l2.5-4.5L14.5 9l7 4.5-6.5-.8-3 6.8-3-6.8-6.5.8z" />
          <path d="M9.5 9l2.5 2.5L14.5 9" />
          <path d="M10.5 6.2L12 3l1.5 3.2" />
        </svg>
      );
    case 'anguirus':
      // Anguirus: bristling spiked carapace crest, nasal horn & armored shell
      return (
        <svg {...baseProps}>
          <path d="M3.5 16.5c1.5-5.5 5.5-8.5 10-8.5 2.5 0 4.5 1.2 6.5 3.5l1.5 2-3 1.5-2.5 2.5H5.5z" />
          <path d="M6.5 10.2L5 7.5l3 1M10 8.2L9.5 5l2.5 2.6M13.5 8l1-3.2 1.8 3.2M18.8 10.2L21 8.5l-.6 2.8" />
          <circle cx="17.2" cy="12.5" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'gigan':
      // Gigan: alien cyclops visor, curved titanium scythe blades & chest buzzsaw
      return (
        <svg {...baseProps}>
          <path d="M8 7.5L12 4l4 3.5-1.2 4.5H9.2L8 7.5z" />
          <path d="M9 8.5h6" strokeWidth="2.4" />
          <path d="M7.5 11.5C4.5 12 3 15 4 19.5c1.5-2.2 2.8-3.5 4.8-4.2" />
          <path d="M16.5 11.5c3 .5 4.5 3.5 3.5 8-1.5-2.2-2.8-3.5-4.8-4.2" />
          <circle cx="12" cy="16.2" r="2.2" />
          <path d="M12 13v6.4M9.8 16.2h4.4" strokeWidth="1.3" />
        </svg>
      );
    case 'king_kong':
      // King Kong: fierce crowned alpha ape silhouette & battle-axe slash
      return (
        <svg {...baseProps}>
          <path d="M7.5 9.5C7.5 6.2 9.5 4.5 12 4.5s4.5 1.7 4.5 5c1.2.8 1.5 2.3.8 3.5-.3 3.2-2.2 6-5.3 6s-5-2.8-5.3-6c-.7-1.2-.4-2.7.8-3.5z" />
          <path d="M8.5 10.2l2.2.8m4.8-.8l-2.2.8" />
          <path d="M9.8 15c1.3.9 3.1.9 4.4 0" />
          <path d="M10.5 15.4v1.4M13.5 15.4v1.4" />
          <path d="M3.5 19.5l3-3M20.5 19.5l-3-3" />
        </svg>
      );
    case 'hedorah':
      // Hedorah: sludgy smog silhouette with signature vertical-slit eyes & fumes
      return (
        <svg {...baseProps}>
          <path d="M5 19.5c0-4.5 1-8.5 2.8-11 1-1.5 2.5-2.5 4.2-2.5s3.2 1 4.2 2.5c1.8 2.5 2.8 6.5 2.8 11-2-1.2-3.5.8-5.2-.5-1.2 1.2-2.4 1.2-3.6 0-1.7 1.3-3.2-.7-5.2.5z" />
          <ellipse cx="9.4" cy="11.5" rx="1.6" ry="2.2" />
          <ellipse cx="14.6" cy="11.5" rx="1.6" ry="2.2" />
          <line x1="9.4" y1="10.2" x2="9.4" y2="12.8" />
          <line x1="14.6" y1="10.2" x2="14.6" y2="12.8" />
          <path d="M8.5 4c.5-1 1.5-1 2 0M13.5 3.5c.6-1 1.6-1 2.2 0" />
        </svg>
      );
    case 'biollante':
      // Biollante: fanged rose-maw framed by serrated vine tendrils
      return (
        <svg {...baseProps}>
          <path d="M12 19.5V15" />
          <path d="M7.5 12.5c0-3.2 2-5.5 4.5-6.5 2.5 1 4.5 3.3 4.5 6.5 0 2.5-2 4.2-4.5 4.2s-4.5-1.7-4.5-4.2z" />
          <path d="M9.3 11.2l1.2 1.6 1.5-1.6 1.5 1.6 1.2-1.6" />
          <path d="M7.5 14C4.5 14 3.2 11.5 3.5 8.5l2 1.2" />
          <path d="M16.5 14c3 0 4.3-2.5 4-5.5l-2 1.2" />
          <path d="M8 18.5c-2.2-.2-3.8-1-4.8-2.2M16 18.5c2.2-.2 3.8-1 4.8-2.2" />
        </svg>
      );
    case 'destoroyah':
      // Destoroyah: demonic horned crustacean crown & scalloped bat-wings
      return (
        <svg {...baseProps}>
          <path d="M12 3l1.4 4.5L12 10l-1.4-2.5L12 3z" fill="currentColor" fillOpacity="0.25" />
          <path d="M9 8.5L5 5l1.2 5.2L2.5 13l4.8 3.2L9.5 19h5l2.2-2.8 4.8-3.2-3.7-2.8L19 5l-4 3.5" />
          <path d="M9.5 13l1.2.8m3.8-.8l-1.2.8" />
          <path d="M10.5 16h3" />
        </svg>
      );
    case 'spacegodzilla':
      // SpaceGodzilla: towering twin cosmic shoulder-crystals flanking a crowned head
      return (
        <svg {...baseProps}>
          <polygon points="3.5 18 5.2 6.5 8.2 10.5 7.5 18" />
          <polygon points="20.5 18 18.8 6.5 15.8 10.5 16.5 18" />
          <path d="M9.5 18v-5.5l2.5-4.5 2.5 4.5V18" />
          <path d="M10.5 6.5L12 3.5l1.5 3" />
          <circle cx="12" cy="12.2" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'godzilla':
    default:
      // Improved Godzilla: bold roaring profile, jagged crystalline dorsal plates & atomic flare
      return (
        <svg {...baseProps}>
          {/* Iconic multi-tiered crystalline maple-leaf dorsal spines */}
          <path
            d="M3.2 18.8L4.8 14.2l1.9 1.6L8.2 9.4l2.1 2.2L12.6 4.5l1.8 4.1"
            fill="currentColor"
            fillOpacity="0.18"
          />
          {/* Armored neck, fierce brow & roaring open jaws */}
          <path d="M11.6 10.2l3.8-2.2 4.6 1.4-1.4 2.4-3.7.2 3.2 1.8-1.4 2.3-4.6-1.3" />
          {/* Heavy muscular chest & tail sweep */}
          <path d="M3.2 18.8c3.2 1.8 6.6 2.2 10.2 1.3 1.4-.4 2.4-1.3 3-2.6" />
          {/* Glowing atomic eye & breath spark */}
          <circle cx="15.8" cy="10.2" r="0.85" fill="currentColor" stroke="none" />
          <path d="M20.4 11.4h1.8M19.8 13.4l1.6.9" strokeWidth="1.5" />
        </svg>
      );
  }
};
