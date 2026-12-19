import React from 'react';
import {
  AlertTriangle,
  CloudLightning,
  Crown,
  Flame,
  Heart,
  Package,
  PawPrint,
  Radio,
  Shield,
  Skull,
  Sparkles,
  Swords,
  UserX,
  Users,
  Wind,
} from 'lucide-react';
import { LogEntry } from '../engine/types';

export interface ThemeCategoryIconProps {
  cat: LogEntry['category'];
  themeId?: string;
  isNegativeSpotlight?: boolean;
  isVictorAnnouncement?: boolean;
  className?: string;
}

const svgProps = (className: string, label: string) => ({
  viewBox: '0 0 24 24',
  fill: 'none',
  xmlns: 'http://www.w3.org/2000/svg',
  className,
  role: 'img' as const,
  'aria-label': label,
});

// ==================== CHRISTMAS SYMBOLS ====================
function ChristmasPresentIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Christmas Gift Supplies')}>
      <rect x="3" y="9" width="18" height="4" rx="1" fill="#DC2626" fillOpacity="0.25" stroke="#F87171" strokeWidth="1.7" />
      <path d="M5 13v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7" fill="#DC2626" fillOpacity="0.18" stroke="#F87171" strokeWidth="1.7" />
      <path d="M12 9v12" stroke="#FACC15" strokeWidth="2" />
      <path d="M12 9c-1.8 0-4.5-1.1-4.5-3.2 0-1.2 1-2.1 2.2-2.1 1.6 0 2.3 2.1 2.3 5.3Z" stroke="#FACC15" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M12 9c1.8 0 4.5-1.1 4.5-3.2 0-1.2-1-2.1-2.2-2.1-1.6 0-2.3 2.1-2.3 5.3Z" stroke="#FACC15" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}

function CrossedCandyCanesIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Crossed Candy Canes Combat')}>
      {/* Left-leaning candy cane */}
      <path
        d="M5.5 19.5 15.2 6.6a2.8 2.8 0 1 1 4.4 3.4"
        stroke="#EF4444"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.6 16.7 9.1 14.7M11.3 11.8l1.5-2"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Right-leaning candy cane */}
      <path
        d="M18.5 19.5 8.8 6.6a2.8 2.8 0 1 0-4.4 3.4"
        stroke="#EF4444"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.4 16.7 14.9 14.7M12.7 11.8l-1.5-2"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ChristmasOrnamentIcon({ className, negative }: { className: string; negative?: boolean }) {
  const stroke = negative ? '#EF4444' : '#38BDF8';
  return (
    <svg {...svgProps(className, 'Holiday Ornament Sponsor')}>
      <path d="M10 3h4v2.5h-4z" stroke="#FACC15" strokeWidth="1.5" />
      <circle cx="12" cy="13.5" r="7.5" fill={stroke} fillOpacity="0.18" stroke={stroke} strokeWidth="1.8" />
      <path d="M5.5 12c2.2 1.8 4.4 1.8 6.5 0s4.3-1.8 6.5 0" stroke="#FACC15" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="12" cy="15.5" r="1.2" fill="#FACC15" />
    </svg>
  );
}

function MistletoeIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Mistletoe Romance')}>
      <path d="M12 4v6" stroke="#34D399" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M12 10c-3.5-1.5-7 0-8 3.5 3.5.5 6.5-.5 8-3.5Z" fill="#34D399" fillOpacity="0.25" stroke="#34D399" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M12 10c3.5-1.5 7 0 8 3.5-3.5.5-6.5-.5-8-3.5Z" fill="#34D399" fillOpacity="0.25" stroke="#34D399" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="10" cy="16.5" r="2.1" fill="#F472B6" />
      <circle cx="14.2" cy="16.8" r="2.1" fill="#FB7185" />
      <circle cx="12.1" cy="14" r="1.8" fill="#F43F5E" />
    </svg>
  );
}

function LumpOfCoalIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Lump of Coal Betrayal')}>
      <path
        d="M6.5 7.5 11 4.5l6.5 2 2.5 5.5-2.5 6.5-7 1.5-6-3.5 2-9Z"
        fill="#A855F7"
        fillOpacity="0.22"
        stroke="#A855F7"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M11 4.5 9.5 12l5 2.5M9.5 12 4.5 16.5" stroke="#C084FC" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function SnowflakeIcon({ className, color = '#7DD3FC' }: { className: string; color?: string }) {
  return (
    <svg {...svgProps(className, 'Snowflake Weather')}>
      <path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9 4.9 19.1" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
      <path d="M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5M4.5 9.5 7 12l-2.5 2.5M19.5 9.5 17 12l2.5 2.5" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ReindeerAntlersIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Reindeer Antlers Wildlife')}>
      <path d="M12 19c-4-1.5-7-5-7.5-10.5M8.2 14.5 5 11.5M9 11 7.5 6.5" stroke="#A3E635" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 19c4-1.5 7-5 7.5-10.5M15.8 14.5 19 11.5M15 11l1.5-4.5" stroke="#A3E635" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="19.5" r="1.8" fill="#EF4444" />
    </svg>
  );
}

function ChristmasStarIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Christmas Star Victor')}>
      <path
        d="m12 2.5 2.6 6.2 6.9.6-5.2 4.5 1.6 6.7L12 16.9l-5.9 3.6 1.6-6.7-5.2-4.5 6.9-.6L12 2.5Z"
        fill="#FACC15"
        fillOpacity="0.28"
        stroke="#FACC15"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PeppermintIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Peppermint Remedy')}>
      <circle cx="12" cy="12" r="8" fill="#FB7185" fillOpacity="0.18" stroke="#FB7185" strokeWidth="1.8" />
      <path d="M12 4a8 8 0 0 1 6.5 3.4M12 20a8 8 0 0 1-6.5-3.4M12 12c0-2.5 2.2-4.5 4.5-4.5M12 12c0 2.5-2.2 4.5-4.5 4.5M12 12c-2.5 0-4.5-2.2-4.5-4.5M12 12c2.5 0 4.5 2.2 4.5 4.5" stroke="#FDA4AF" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

// ==================== HALLOWEEN SYMBOLS ====================
function PumpkinIcon({ className, color = '#F97316' }: { className: string; color?: string }) {
  return (
    <svg {...svgProps(className, 'Jack-o-Lantern')}>
      <path d="M12 6V3.5c0-.6.5-1 1.2-1h.8" stroke="#84CC16" strokeWidth="1.8" strokeLinecap="round" />
      <ellipse cx="12" cy="13.5" rx="8.5" ry="7" fill={color} fillOpacity="0.24" stroke={color} strokeWidth="1.8" />
      <path d="m8.5 11.5 1.8 1.2-1.8 1.2v-2.4ZM15.5 11.5l-1.8 1.2 1.8 1.2v-2.4Z" fill="#FDE047" />
      <path d="M8.5 16.2c1.2 1 2.3 1.3 3.5 1.3s2.3-.3 3.5-1.3" stroke="#FDE047" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function CrossedScythesIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Crossed Scythes Combat')}>
      {/* Left-to-top-right scythe handle + outward-sweeping right crescent blade */}
      <path
        d="M5 21 L17 5.5"
        stroke="#EA580C"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M9.6 15.2 L7.8 14.1"
        stroke="#EA580C"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M16.2 5.4 C19.8 5.8 22.2 8.8 21.8 14.2 C20.4 10.7 18.4 9.0 15.1 8.3 Z"
        fill="#FDBA74"
        fillOpacity="0.45"
        stroke="#F97316"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Right-to-top-left scythe handle + outward-sweeping left crescent blade */}
      <path
        d="M19 21 L7 5.5"
        stroke="#EF4444"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M14.4 15.2 L16.2 14.1"
        stroke="#EF4444"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M7.8 5.4 C4.2 5.8 1.8 8.8 2.2 14.2 C3.6 10.7 5.6 9.0 8.9 8.3 Z"
        fill="#FCA5A5"
        fillOpacity="0.48"
        stroke="#EF4444"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GhostIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Phantom Hazard')}>
      <path
        d="M5 19V11a7 7 0 0 1 14 0v8l-2.8-2-2.2 2-2-2-2 2-2.2-2L5 19Z"
        fill="#F59E0B"
        fillOpacity="0.2"
        stroke="#FBBF24"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <circle cx="9.5" cy="11" r="1.1" fill="#FDE68A" />
      <circle cx="14.5" cy="11" r="1.1" fill="#FDE68A" />
    </svg>
  );
}

function BatIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Bat Wildlife')}>
      <path
        d="M2 10c3-1 5 0 7 2l1-3 2 1.5L14 9l1 3c2-2 4-3 7-2-2 2.5-2.5 5-4 6.5-1.8-1-3.2-.8-4.5.5L12 15.5 10.5 17c-1.3-1.3-2.7-1.5-4.5-.5C4.5 15 4 12.5 2 10Z"
        fill="#A3E635"
        fillOpacity="0.25"
        stroke="#A3E635"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PotionIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Witch Potion')}>
      <path d="M9.5 3h5M10.5 3v4.5L5.8 15.8A3.2 3.2 0 0 0 8.5 20.5h7a3.2 3.2 0 0 0 2.7-4.7l-4.7-8.3V3" stroke="#FB7185" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7.6 15h8.8l1.2 2.2a1.8 1.8 0 0 1-1.6 2.6H8a1.8 1.8 0 0 1-1.6-2.6L7.6 15Z" fill="#C084FC" fillOpacity="0.35" />
    </svg>
  );
}

function CandyBucketIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Candy Bucket Supplies')}>
      <path d="M7 9a5 5 0 0 1 10 0" stroke="#FACC15" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M5 10h14l-1.5 9a2 2 0 0 1-2 1.7h-7a2 2 0 0 1-2-1.7L5 10Z" fill="#F97316" fillOpacity="0.25" stroke="#F97316" strokeWidth="1.7" strokeLinejoin="round" />
      <circle cx="9.5" cy="14" r="1" fill="#FDE047" />
      <circle cx="14.5" cy="14" r="1" fill="#FDE047" />
      <path d="M9.5 17h5" stroke="#FDE047" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

// ==================== VALENTINE'S DAY SYMBOLS ====================
function CrossedCupidArrowsIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Crossed Cupid Arrows')}>
      <path d="M5 19 19 5M14.5 5H19v4.5" stroke="#FB7185" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M19 19 5 5M9.5 5H5v4.5" stroke="#F43F5E" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 10.3c.7-1.1 2.2-1.1 2.7 0 .5 1.1-.6 2.4-2.7 3.7-2.1-1.3-3.2-2.6-2.7-3.7.5-1.1 2-1.1 2.7 0Z" fill="#FDA4AF" />
    </svg>
  );
}

function HeartBoxIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Heart Gift Box')}>
      <path
        d="M12 20.5s-7.5-4.7-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 3.1c0 5.5-7.5 10.2-7.5 10.2Z"
        fill="#FB7185"
        fillOpacity="0.24"
        stroke="#FB7185"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path d="M12 7.2v13M5.2 11.5h13.6" stroke="#FDE68A" strokeWidth="1.5" />
    </svg>
  );
}

function LoveLetterIcon({ className, negative }: { className: string; negative?: boolean }) {
  const stroke = negative ? '#EF4444' : '#38BDF8';
  return (
    <svg {...svgProps(className, 'Love Letter Sponsor')}>
      <rect x="3" y="6" width="18" height="13" rx="2" fill={stroke} fillOpacity="0.14" stroke={stroke} strokeWidth="1.7" />
      <path d="m4 7 8 6 8-6" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="13" r="1.8" fill="#FB7185" />
    </svg>
  );
}

function BrokenHeartIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Broken Heart Betrayal')}>
      <path
        d="M12 20.5s-7.5-4.7-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 3.1c0 5.5-7.5 10.2-7.5 10.2Z"
        fill="#A855F7"
        fillOpacity="0.22"
        stroke="#A855F7"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path d="m12 7.2-1.8 4 2.8 2-1.8 4.2" stroke="#E9D5FF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ==================== ST. PATRICK'S DAY SYMBOLS ====================
function PotOfGoldIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Pot of Gold Supplies')}>
      <circle cx="9" cy="8.5" r="2" fill="#FACC15" />
      <circle cx="12" cy="7.5" r="2.2" fill="#FDE047" />
      <circle cx="15" cy="8.5" r="2" fill="#FACC15" />
      <path d="M5.5 10.5h13a1.5 1.5 0 0 1 0 3h-.6a6.8 6.8 0 0 1-11.8 0h-.6a1.5 1.5 0 0 1 0-3Z" fill="#34D399" fillOpacity="0.22" stroke="#34D399" strokeWidth="1.7" />
    </svg>
  );
}

function CloverIcon({ className, color = '#34D399' }: { className: string; color?: string }) {
  return (
    <svg {...svgProps(className, 'Four-Leaf Clover')}>
      <circle cx="9.2" cy="9.2" r="3" fill={color} fillOpacity="0.28" stroke={color} strokeWidth="1.6" />
      <circle cx="14.8" cy="9.2" r="3" fill={color} fillOpacity="0.28" stroke={color} strokeWidth="1.6" />
      <circle cx="9.2" cy="14.2" r="3" fill={color} fillOpacity="0.28" stroke={color} strokeWidth="1.6" />
      <circle cx="14.8" cy="14.2" r="3" fill={color} fillOpacity="0.28" stroke={color} strokeWidth="1.6" />
      <path d="M12 15.5c0 2.8-.8 4.5-2.5 5.5" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

// ==================== EASTER SYMBOLS ====================
function EasterEggIcon({ className, color = '#D4AF37' }: { className: string; color?: string }) {
  return (
    <svg {...svgProps(className, 'Painted Easter Egg')}>
      <path
        d="M12 3c-3.8 0-7 5.2-7 10.2C5 17.5 8 21 12 21s7-3.5 7-7.8C19 8.2 15.8 3 12 3Z"
        fill={color}
        fillOpacity="0.24"
        stroke={color}
        strokeWidth="1.7"
      />
      <path d="m6 13.5 3-2 3 2 3-2 3 2" stroke="#F472B6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7.5 17h9" stroke="#38BDF8" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function BunnyIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Spring Rabbit Wildlife')}>
      <path d="M9.5 11C8.3 7.5 7.8 4 9.2 3.5c1.3-.5 2.2 3 2.5 6.5M14.5 11c1.2-3.5 1.7-7 .3-7.5-1.3-.5-2.2 3-2.5 6.5" stroke="#A3E635" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="12" cy="15" r="5" fill="#A3E635" fillOpacity="0.22" stroke="#A3E635" strokeWidth="1.7" />
      <circle cx="10.3" cy="14.3" r="0.8" fill="#A3E635" />
      <circle cx="13.7" cy="14.3" r="0.8" fill="#A3E635" />
    </svg>
  );
}

// ==================== FOURTH OF JULY & NEW YEAR'S SYMBOLS ====================
function FireworkBurstIcon({ className, color = '#38BDF8' }: { className: string; color?: string }) {
  return (
    <svg {...svgProps(className, 'Firework Burst')}>
      <path d="M12 3v5M12 16v5M3 12h5M16 12h5M5.6 5.6l3.5 3.5M14.9 14.9l3.5 3.5M18.4 5.6l-3.5 3.5M9.1 14.9l-3.5 3.5" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="12" cy="12" r="2.2" fill="#FACC15" />
    </svg>
  );
}

function CrossedRocketsIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Crossed Rockets Combat')}>
      <path d="M5 19 16 8M13 5l6 6-3 3-6-6 3-3Z" fill="#EF4444" fillOpacity="0.25" stroke="#EF4444" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M19 19 8 8M11 5 5 11l3 3 6-6-3-3Z" fill="#60A5FA" fillOpacity="0.25" stroke="#60A5FA" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}

function ChampagneFluteIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Champagne Supplies')}>
      <path d="M9 4h6l-.8 7a2.2 2.2 0 0 1-4.4 0L9 4Z" fill="#FACC15" fillOpacity="0.26" stroke="#FACC15" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M12 13v7M9 20h6" stroke="#FACC15" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="11" cy="7.5" r="0.8" fill="#FEF08A" />
      <circle cx="13" cy="6" r="0.7" fill="#FEF08A" />
    </svg>
  );
}

function MidnightClockIcon({ className, negative }: { className: string; negative?: boolean }) {
  const stroke = negative ? '#EF4444' : '#38BDF8';
  return (
    <svg {...svgProps(className, 'Midnight Clock Sponsor')}>
      <circle cx="12" cy="12" r="8.5" fill={stroke} fillOpacity="0.16" stroke={stroke} strokeWidth="1.7" />
      <path d="M12 6.5V12l3.2-1.8" stroke="#FACC15" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ==================== THANKSGIVING SYMBOLS ====================
function HarvestPieIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Harvest Supplies')}>
      <path d="M4 13c0-3 3.6-5.5 8-5.5s8 2.5 8 5.5H4Z" fill="#EA580C" fillOpacity="0.28" stroke="#F59E0B" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M3 13h18l-1.8 6a1.5 1.5 0 0 1-1.4 1H6.2a1.5 1.5 0 0 1-1.4-1L3 13Z" stroke="#F59E0B" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M9 5.2c0-1 .8-1.4.8-2.2M12 4.8c0-1 .8-1.4.8-2.2M15 5.2c0-1 .8-1.4.8-2.2" stroke="#FDE68A" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function MapleLeafIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Autumn Leaf Weather')}>
      <path
        d="M12 3 9.8 7.5 6 6.5l1.8 4L4 12l4.5 2.2-.8 2.8 4.3-1.2 4.3 1.2-.8-2.8L20 12l-3.8-1.5 1.8-4-3.8 1L12 3Z"
        fill="#F97316"
        fillOpacity="0.28"
        stroke="#FB923C"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M12 16v5" stroke="#FB923C" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

// ==================== BIOME & SPECIAL THEME SYMBOLS ====================
function VolcanoConeIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Volcano Event')}>
      <path d="M3 20 9.5 9h5L21 20H3Z" fill="#F97316" fillOpacity="0.22" stroke="#F97316" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M9.5 9c.5-2.5 1.5-4 2.5-5.5 1 1.5 2 3 2.5 5.5" stroke="#FACC15" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function CrossedTridentsIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Crossed Tridents Combat')}>
      <path d="M5 19 18 6M14 5l4 1-1 4M12 7l5 5" stroke="#2DD4BF" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M19 19 6 6M10 5 6 6l1 4M12 7l-5 5" stroke="#EF4444" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CrystalClusterIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Glowing Crystal Supplies')}>
      <path d="M12 3 15.5 9 14 20h-4L8.5 9 12 3Z" fill="#22D3EE" fillOpacity="0.26" stroke="#22D3EE" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M6.5 9.5 9 13 8 20H5l-1-6.5 2.5-4ZM17.5 9.5 20 13.5 19 20h-3l-1-7 2.5-3.5Z" fill="#C084FC" fillOpacity="0.22" stroke="#C084FC" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

function MountainPeakIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Alpine Summit')}>
      <path d="M2.5 19.5 10 6l4.2 6.8L16.8 9 21.5 19.5H2.5Z" fill="#60A5FA" fillOpacity="0.22" stroke="#60A5FA" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="m7.7 10.2 2.3 1.4 2-1.8" stroke="#F8FAFC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function BiodomeGridIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Biodome Event')}>
      <path d="M3 18a9 9 0 0 1 18 0H3Z" fill="#34D399" fillOpacity="0.2" stroke="#34D399" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M12 9v9M7.2 11.2 12 18l4.8-6.8M4.5 14.5h15" stroke="#67E8F9" strokeWidth="1.2" />
    </svg>
  );
}

function WispLanternIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Moor Wisp Hazard')}>
      <path d="M9 5h6M8 8h8l-1 10H9L8 8Z" fill="#C084FC" fillOpacity="0.22" stroke="#C084FC" strokeWidth="1.7" strokeLinejoin="round" />
      <circle cx="12" cy="13" r="2" fill="#FDE047" />
    </svg>
  );
}

function PixelSwordIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, '8-Bit Combat')}>
      <path d="M16 4h4v4h-2v2h-2v2h-2v2h-2v2h-2v2H8v2H4v-4h2v-2h2v-2h2v-2h2V8h2V6h2V4Z" fill="#EF4444" fillOpacity="0.3" stroke="#EF4444" strokeWidth="1.5" />
    </svg>
  );
}

function PixelChestIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, '8-Bit Supplies')}>
      <rect x="4" y="6" width="16" height="12" fill="#FFE600" fillOpacity="0.24" stroke="#FFE600" strokeWidth="1.8" />
      <path d="M4 11h16M10 11v3h4v-3" stroke="#5CE1E6" strokeWidth="1.8" />
    </svg>
  );
}

// ==================== NEW STYLE THEME SYMBOLS ====================
function OutrunSunIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Synthwave Sun')}>
      <circle cx="12" cy="12" r="7.5" fill="#FF2A85" fillOpacity="0.28" stroke="#FF2A85" strokeWidth="1.7" />
      <path d="M5 13h14M6 16h12M8 18.5h8" stroke="#00F5D4" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function CassetteIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Retro Cassette Supplies')}>
      <rect x="3" y="6" width="18" height="12" rx="2" fill="#00F5D4" fillOpacity="0.18" stroke="#00F5D4" strokeWidth="1.7" />
      <circle cx="8.5" cy="11.5" r="2" stroke="#FF2A85" strokeWidth="1.5" />
      <circle cx="15.5" cy="11.5" r="2" stroke="#FF2A85" strokeWidth="1.5" />
      <path d="M7.5 18 9 15h6l1.5 3" stroke="#FDE047" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

function LaserBladesIcon({ className, colorA = '#FF2A85', colorB = '#00F5D4' }: { className: string; colorA?: string; colorB?: string }) {
  return (
    <svg {...svgProps(className, 'Crossed Laser Blades')}>
      <path d="M5 19 8.5 15.5M8.5 15.5 19 5" stroke={colorA} strokeWidth="2.1" strokeLinecap="round" />
      <path d="M19 19 15.5 15.5M15.5 15.5 5 5" stroke={colorB} strokeWidth="2.1" strokeLinecap="round" />
      <circle cx="12" cy="12" r="1.6" fill="#FFFFFF" />
    </svg>
  );
}

function ParchmentScrollIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Illuminated Scroll')}>
      <path d="M6 4h11a2 2 0 0 1 2 2v11a3 3 0 0 1-3 3H7a2 2 0 0 1-2-2V6a2 2 0 0 1 1-2Z" fill="#B45309" fillOpacity="0.18" stroke="#9B1C1C" strokeWidth="1.7" />
      <path d="M9 8h6M9 11.5h6M9 15h4" stroke="#854D0E" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function WaxSealIcon({ className, negative }: { className: string; negative?: boolean }) {
  const stroke = negative ? '#B91C1C' : '#9B1C1C';
  return (
    <svg {...svgProps(className, 'Crimson Wax Seal')}>
      <circle cx="12" cy="10.5" r="6.5" fill={stroke} fillOpacity="0.24" stroke={stroke} strokeWidth="1.7" />
      <path d="M9.5 16.5 8 21.5l4-1.8 4 1.8-1.5-5" stroke="#B45309" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="12" cy="10.5" r="2.2" stroke="#F59E0B" strokeWidth="1.3" />
    </svg>
  );
}

function ChaliceIcon({ className, color = '#9B1C1C' }: { className: string; color?: string }) {
  return (
    <svg {...svgProps(className, 'Royal Chalice')}>
      <path d="M7 4h10v4a5 5 0 0 1-10 0V4Z" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M12 13v6M8.5 19h7" stroke="#B45309" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function NoirFedoraIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Noir Fedora')}>
      <path d="M3 15.5c3.5 1.8 14.5 1.8 18 0" stroke="#E4E4E7" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M6.5 15 8.5 7.5 12 9l3.5-1.5 2 7.5" fill="#E4E4E7" fillOpacity="0.16" stroke="#E4E4E7" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M7.2 13.5h9.6" stroke="#DC2626" strokeWidth="1.8" />
    </svg>
  );
}

function MagnifyingGlassIcon({ className, negative }: { className: string; negative?: boolean }) {
  const stroke = negative ? '#EF4444' : '#E4E4E7';
  return (
    <svg {...svgProps(className, 'Detective Glass')}>
      <circle cx="10.5" cy="10.5" r="6" fill={stroke} fillOpacity="0.14" stroke={stroke} strokeWidth="1.8" />
      <path d="m15 15 5 5" stroke="#DC2626" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function ComicStarburstIcon({ className, color = '#E11D48' }: { className: string; color?: string }) {
  return (
    <svg {...svgProps(className, 'Comic Action Burst')}>
      <path
        d="m12 2 2.4 5.2L20 5.5l-2.5 5.3L22 14l-5.8 1.5L17.5 21 12 17.8 6.5 21l1.3-5.5L2 14l4.5-3.2L4 5.5l5.6 1.7L12 2Z"
        fill="#FACC15"
        fillOpacity="0.45"
        stroke={color}
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ComicBubbleIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Comic Speech Bubble')}>
      <path
        d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-4.5 3.5V16H6a2 2 0 0 1-2-2V6Z"
        fill="#0284C7"
        fillOpacity="0.2"
        stroke="#0284C7"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="9" cy="10" r="1" fill="#E11D48" />
      <circle cx="12" cy="10" r="1" fill="#E11D48" />
      <circle cx="15" cy="10" r="1" fill="#E11D48" />
    </svg>
  );
}

function BrassGearIcon({ className, color = '#D99B26' }: { className: string; color?: string }) {
  return (
    <svg {...svgProps(className, 'Clockwork Brass Gear')}>
      <path
        d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="5.5" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="1.8" />
      <circle cx="12" cy="12" r="2" stroke="#5EEAD4" strokeWidth="1.5" />
    </svg>
  );
}

function SpyglassIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Brass Spyglass')}>
      <path d="m4 17 13-9 3 4.5-13 9L4 17Z" fill="#D99B26" fillOpacity="0.24" stroke="#D99B26" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="m9 13.5 3 4.5M14 10l3 4.5" stroke="#5EEAD4" strokeWidth="1.5" />
    </svg>
  );
}

function MatchaCupIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Matcha Teacup')}>
      <path d="M5 10h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5v-5Z" fill="#4F7748" fillOpacity="0.24" stroke="#4F7748" strokeWidth="1.7" />
      <path d="M16 11h2a2.5 2.5 0 0 1 0 5h-2" stroke="#4F7748" strokeWidth="1.7" />
      <path d="M8.5 7c0-1 .8-1.4.8-2.4M12 7c0-1 .8-1.4.8-2.4" stroke="#B45309" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function VinylRecordIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Lo-Fi Vinyl')}>
      <circle cx="12" cy="12" r="8.5" fill="#4F7748" fillOpacity="0.18" stroke="#4F7748" strokeWidth="1.7" />
      <circle cx="12" cy="12" r="4.8" stroke="#B45309" strokeWidth="1.1" strokeDasharray="3 3" />
      <circle cx="12" cy="12" r="2.2" fill="#B45309" />
    </svg>
  );
}

function TerminalCodeIcon({ className, negative }: { className: string; negative?: boolean }) {
  const stroke = negative ? '#EF4444' : '#22C55E';
  return (
    <svg {...svgProps(className, 'Terminal Signal')}>
      <rect x="3" y="4.5" width="18" height="15" rx="1.5" fill={stroke} fillOpacity="0.14" stroke={stroke} strokeWidth="1.6" />
      <path d="m7 9.5 3 2.5-3 2.5M12 14.5h5" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DataCubeIcon({ className, color = '#22C55E' }: { className: string; color?: string }) {
  return (
    <svg {...svgProps(className, 'Encrypted Data Cube')}>
      <path d="M12 3 20 7.5v9L12 21l-8-4.5v-9L12 3Z" fill={color} fillOpacity="0.18" stroke={color} strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M12 12 20 7.5M12 12 4 7.5M12 12v9" stroke={color} strokeWidth="1.4" />
    </svg>
  );
}

function DecoFanIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Art Deco Sunburst')}>
      <path d="M3 18a9 9 0 0 1 18 0H3Z" fill="#E5C158" fillOpacity="0.22" stroke="#E5C158" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M12 18V9M12 18 6.5 11.5M12 18l5.5-6.5M8.5 18a3.5 3.5 0 0 1 7 0" stroke="#FDE68A" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function CrescentMoonIcon({ className, color = '#F5C451' }: { className: string; color?: string }) {
  return (
    <svg {...svgProps(className, 'Celestial Moon')}>
      <path
        d="M17.5 14.8A7.2 7.2 0 0 1 9.2 6.5a7.2 7.2 0 1 0 8.3 8.3Z"
        fill={color}
        fillOpacity="0.24"
        stroke={color}
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <circle cx="16.5" cy="7.5" r="1.2" fill="#DDD6FE" />
    </svg>
  );
}

function TarotCardIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Celestial Tarot Card')}>
      <rect x="6" y="3" width="12" height="18" rx="1.5" fill="#F5C451" fillOpacity="0.16" stroke="#F5C451" strokeWidth="1.7" />
      <path d="m12 7.5 1.3 3.2 3.2 1.3-3.2 1.3L12 16.5l-1.3-3.2-3.2-1.3 3.2-1.3L12 7.5Z" fill="#DDD6FE" />
    </svg>
  );
}

function DraftingCompassIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Blueprint Compass')}>
      <circle cx="12" cy="5.5" r="2" stroke="#38BDF8" strokeWidth="1.7" />
      <path d="M11 7.3 6 20M13 7.3 18 20M7.5 14.5h9" stroke="#E6F1FF" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function BlueprintSquareIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Drafting Set Square')}>
      <path d="M4 20V4l16 16H4Z" fill="#38BDF8" fillOpacity="0.2" stroke="#38BDF8" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M8 16v-4.5L12.5 16H8Z" stroke="#E6F1FF" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  );
}

export const ThemeCategoryIcon: React.FC<ThemeCategoryIconProps> = ({
  cat,
  themeId,
  isNegativeSpotlight = false,
  isVictorAnnouncement = false,
  className = 'w-4 h-4 shrink-0',
}) => {
  // ===== 1. HOLIDAY THEMES (HIGHEST PRIORITY CUSTOM SYMBOLS) =====
  if (themeId === 'holiday_christmas') {
    if (isVictorAnnouncement) return <ChristmasStarIcon className={className} />;
    switch (cat) {
      case 'supply':
        return <ChristmasPresentIcon className={className} />;
      case 'combat':
        return <CrossedCandyCanesIcon className={className} />;
      case 'sponsor':
        return <ChristmasOrnamentIcon className={className} negative={isNegativeSpotlight} />;
      case 'romance':
        return <MistletoeIcon className={className} />;
      case 'betrayal':
        return <LumpOfCoalIcon className={className} />;
      case 'weather':
        return <SnowflakeIcon className={className} />;
      case 'medical':
        return <PeppermintIcon className={className} />;
      case 'wildlife':
        return <ReindeerAntlersIcon className={className} />;
      default:
        break;
    }
  }

  if (themeId === 'holiday_halloween') {
    if (isVictorAnnouncement) return <PumpkinIcon className={className} color="#FACC15" />;
    switch (cat) {
      case 'supply':
        return <CandyBucketIcon className={className} />;
      case 'combat':
        return <CrossedScythesIcon className={className} />;
      case 'sponsor':
        return <PumpkinIcon className={className} color={isNegativeSpotlight ? '#EF4444' : '#F97316'} />;
      case 'hazard':
        return <GhostIcon className={className} />;
      case 'wildlife':
        return <BatIcon className={className} />;
      case 'medical':
        return <PotionIcon className={className} />;
      case 'betrayal':
        return <BrokenHeartIcon className={className} />;
      default:
        break;
    }
  }

  if (themeId === 'holiday_valentines') {
    if (isVictorAnnouncement) return <HeartBoxIcon className={className} />;
    switch (cat) {
      case 'supply':
        return <HeartBoxIcon className={className} />;
      case 'combat':
        return <CrossedCupidArrowsIcon className={className} />;
      case 'sponsor':
        return <LoveLetterIcon className={className} negative={isNegativeSpotlight} />;
      case 'betrayal':
        return <BrokenHeartIcon className={className} />;
      default:
        break;
    }
  }

  if (themeId === 'holiday_st_patricks') {
    if (isVictorAnnouncement) return <CloverIcon className={className} color="#FACC15" />;
    switch (cat) {
      case 'supply':
        return <PotOfGoldIcon className={className} />;
      case 'sponsor':
        return <CloverIcon className={className} color={isNegativeSpotlight ? '#EF4444' : '#34D399'} />;
      default:
        break;
    }
  }

  if (themeId === 'holiday_easter') {
    if (isVictorAnnouncement) return <EasterEggIcon className={className} color="#FACC15" />;
    switch (cat) {
      case 'supply':
        return <EasterEggIcon className={className} color="#A855F7" />;
      case 'sponsor':
        return <EasterEggIcon className={className} color={isNegativeSpotlight ? '#EF4444' : '#FACC15'} />;
      case 'wildlife':
        return <BunnyIcon className={className} />;
      default:
        break;
    }
  }

  if (themeId === 'holiday_fourth_of_july') {
    if (isVictorAnnouncement) return <ChristmasStarIcon className={className} />;
    switch (cat) {
      case 'combat':
        return <CrossedRocketsIcon className={className} />;
      case 'sponsor':
        return <FireworkBurstIcon className={className} color={isNegativeSpotlight ? '#EF4444' : '#38BDF8'} />;
      case 'arena':
        return <FireworkBurstIcon className={className} color="#F97316" />;
      default:
        break;
    }
  }

  if (themeId === 'holiday_thanksgiving') {
    switch (cat) {
      case 'supply':
        return <HarvestPieIcon className={className} />;
      case 'weather':
        return <MapleLeafIcon className={className} />;
      default:
        break;
    }
  }

  if (themeId === 'holiday_new_years') {
    if (isVictorAnnouncement) return <FireworkBurstIcon className={className} color="#FACC15" />;
    switch (cat) {
      case 'supply':
        return <ChampagneFluteIcon className={className} />;
      case 'sponsor':
        return <MidnightClockIcon className={className} negative={isNegativeSpotlight} />;
      case 'arena':
        return <FireworkBurstIcon className={className} color="#F5D061" />;
      default:
        break;
    }
  }

  // ===== 2. ARENA BIOME & SPECIAL STYLE THEMES =====
  if (themeId === 'volcano_arena' && cat === 'arena') {
    return <VolcanoConeIcon className={className} />;
  }
  if (themeId === 'archipelago_arena' && cat === 'combat') {
    return <CrossedTridentsIcon className={className} />;
  }
  if (themeId === 'cavern_arena' && cat === 'supply') {
    return <CrystalClusterIcon className={className} />;
  }
  if (themeId === 'alpine_arena') {
    if (cat === 'arena') return <MountainPeakIcon className={className} />;
    if (cat === 'weather') return <SnowflakeIcon className={className} />;
  }
  if ((themeId === 'tundra_arena' || themeId === 'season_winter') && cat === 'weather') {
    return <SnowflakeIcon className={className} />;
  }
  if (themeId === 'biodome_arena' && cat === 'arena') {
    return <BiodomeGridIcon className={className} />;
  }
  if ((themeId === 'moor_arena' || themeId === 'bayou_arena') && cat === 'hazard') {
    return <WispLanternIcon className={className} />;
  }
  if (themeId === 'season_fall' && cat === 'weather') {
    return <MapleLeafIcon className={className} />;
  }
  if (themeId === 'retro_8bit') {
    if (cat === 'combat') return <PixelSwordIcon className={className} />;
    if (cat === 'supply') return <PixelChestIcon className={className} />;
  }
  if (themeId === 'vaporwave_outrun') {
    if (isVictorAnnouncement || cat === 'arena' || cat === 'weather') return <OutrunSunIcon className={className} />;
    if (cat === 'combat') return <LaserBladesIcon className={className} />;
    if (cat === 'supply') return <CassetteIcon className={className} />;
  }
  if (themeId === 'illuminated_manuscript') {
    if (cat === 'supply') return <ParchmentScrollIcon className={className} />;
    if (cat === 'sponsor' || cat === 'gamemaker') return <WaxSealIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'romance') return <ChaliceIcon className={className} />;
  }
  if (themeId === 'film_noir') {
    if (cat === 'supply' || cat === 'social') return <NoirFedoraIcon className={className} />;
    if (cat === 'sponsor' || cat === 'gamemaker') return <MagnifyingGlassIcon className={className} negative={isNegativeSpotlight} />;
  }
  if (themeId === 'comic_pop_art') {
    if (isVictorAnnouncement) return <ComicStarburstIcon className={className} color="#CA8A04" />;
    if (cat === 'combat' || cat === 'arena') return <ComicStarburstIcon className={className} />;
    if (cat === 'social' || cat === 'sponsor') return <ComicBubbleIcon className={className} />;
  }
  if (themeId === 'steampunk_brass') {
    if (cat === 'arena' || cat === 'gamemaker' || cat === 'sponsor') return <BrassGearIcon className={className} />;
    if (cat === 'supply' || cat === 'movement') return <SpyglassIcon className={className} />;
    if (cat === 'medical') return <PotionIcon className={className} />;
  }
  if (themeId === 'lofi_matcha') {
    if (cat === 'supply') return <MatchaCupIcon className={className} />;
    if (cat === 'sponsor' || cat === 'gamemaker') return <VinylRecordIcon className={className} />;
    if (cat === 'weather') return <MapleLeafIcon className={className} />;
  }
  if (themeId === 'matrix_terminal') {
    if (cat === 'gamemaker' || cat === 'sponsor') return <TerminalCodeIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'supply') return <DataCubeIcon className={className} />;
    if (cat === 'combat') return <LaserBladesIcon className={className} colorA="#22C55E" colorB="#86EFAC" />;
  }
  if (themeId === 'art_deco_gatsby') {
    if (isVictorAnnouncement || cat === 'sponsor' || cat === 'arena') return <DecoFanIcon className={className} />;
    if (cat === 'supply') return <ChampagneFluteIcon className={className} />;
  }
  if (themeId === 'celestial_tarot') {
    if (isVictorAnnouncement || cat === 'weather') return <CrescentMoonIcon className={className} />;
    if (cat === 'supply' || cat === 'sponsor') return <TarotCardIcon className={className} />;
    if (cat === 'romance') return <ChaliceIcon className={className} color="#F5C451" />;
  }
  if (themeId === 'architect_blueprint') {
    if (cat === 'combat' || cat === 'movement') return <DraftingCompassIcon className={className} />;
    if (cat === 'supply' || cat === 'arena') return <BlueprintSquareIcon className={className} />;
    if (cat === 'gamemaker' || cat === 'sponsor') return <DataCubeIcon className={className} color="#38BDF8" />;
  }
  if (themeId === 'sci_fi') {
    if (cat === 'combat') return <LaserBladesIcon className={className} colorA="#00F0FF" colorB="#F472B6" />;
    if (cat === 'supply') return <DataCubeIcon className={className} color="#00F0FF" />;
    if (cat === 'gamemaker') return <TerminalCodeIcon className={className} negative={isNegativeSpotlight} />;
  }

  // ===== 2B. EXTENDED BIOME THEMES (HOLIDAY, FRANCHISE, MIDDLE-EARTH, SCI-FI, FANTASY) =====
  if (themeId === 'arena_north_pole' || themeId === 'arena_nutcracker_kingdom') {
    if (isVictorAnnouncement) return <ChristmasStarIcon className={className} />;
    if (cat === 'supply') return <ChristmasPresentIcon className={className} />;
    if (cat === 'combat') return <CrossedCandyCanesIcon className={className} />;
    if (cat === 'sponsor') return <ChristmasOrnamentIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'weather') return <SnowflakeIcon className={className} />;
  }
  if (themeId === 'arena_cursed_fairground' || themeId === 'arena_haunted_castle' || themeId === 'arena_lovecraft') {
    if (cat === 'combat') return <CrossedScythesIcon className={className} />;
    if (cat === 'hazard') return <GhostIcon className={className} />;
    if (cat === 'wildlife') return <BatIcon className={className} />;
    if (cat === 'medical') return <PotionIcon className={className} />;
  }
  if (themeId === 'arena_rose_chateau') {
    if (cat === 'combat') return <CrossedCupidArrowsIcon className={className} />;
    if (cat === 'supply') return <HeartBoxIcon className={className} />;
    if (cat === 'sponsor') return <LoveLetterIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'betrayal') return <BrokenHeartIcon className={className} />;
  }
  if (themeId === 'arena_leprechaun_isles') {
    if (cat === 'supply') return <PotOfGoldIcon className={className} />;
    if (cat === 'sponsor') return <CloverIcon className={className} color={isNegativeSpotlight ? '#EF4444' : '#34D399'} />;
  }
  if (themeId === 'arena_candy_wonderland' || themeId === 'arena_candyland' || themeId === 'arena_wonderland') {
    if (cat === 'supply') return <EasterEggIcon className={className} color="#EC4899" />;
    if (cat === 'medical') return <PeppermintIcon className={className} />;
    if (cat === 'wildlife') return <BunnyIcon className={className} />;
    if (cat === 'sponsor') return <ChaliceIcon className={className} color="#F472B6" />;
  }
  if (
    themeId === 'arena_star_wars_tatooine' ||
    themeId === 'arena_star_trek_enterprise' ||
    themeId === 'arena_halo_ring' ||
    themeId === 'arena_cyberpunk_city' ||
    themeId === 'arena_orbital_station' ||
    themeId === 'arena_machine_wasteland' ||
    themeId === 'arena_cyber_grid'
  ) {
    if (cat === 'combat') {
      return (
        <LaserBladesIcon
          className={className}
          colorA={themeId === 'arena_star_wars_tatooine' ? '#38BDF8' : '#22D3EE'}
          colorB={themeId === 'arena_star_wars_tatooine' ? '#EF4444' : '#A855F7'}
        />
      );
    }
    if (cat === 'supply') return <DataCubeIcon className={className} color="#38BDF8" />;
    if (cat === 'gamemaker' || cat === 'sponsor') return <TerminalCodeIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'arena') return <BiodomeGridIcon className={className} />;
  }
  if (themeId === 'arena_matrix_construct') {
    if (cat === 'combat') return <LaserBladesIcon className={className} colorA="#22C55E" colorB="#86EFAC" />;
    if (cat === 'supply') return <DataCubeIcon className={className} color="#22C55E" />;
    if (cat === 'gamemaker' || cat === 'sponsor') return <TerminalCodeIcon className={className} negative={isNegativeSpotlight} />;
  }
  if (themeId === 'arena_godzilla_tokyo') {
    if (cat === 'arena') return <VolcanoConeIcon className={className} />;
    if (cat === 'combat') return <LaserBladesIcon className={className} colorA="#38BDF8" colorB="#F97316" />;
    if (cat === 'hazard') return <FireworkBurstIcon className={className} color="#38BDF8" />;
  }
  if (
    themeId === 'arena_xmen_mansion' ||
    themeId === 'arena_spiderman_nyc' ||
    themeId === 'arena_marvel_universe' ||
    themeId === 'arena_batman_gotham' ||
    themeId === 'arena_green_lantern_oa' ||
    themeId === 'arena_dc_universe'
  ) {
    if (isVictorAnnouncement) return <ComicStarburstIcon className={className} color="#FACC15" />;
    if (cat === 'combat' || cat === 'arena') return <ComicStarburstIcon className={className} />;
    if (cat === 'social' || cat === 'sponsor') return <ComicBubbleIcon className={className} />;
    if (themeId === 'arena_batman_gotham' && cat === 'wildlife') return <BatIcon className={className} />;
  }
  if (themeId?.startsWith('arena_lotr_') || themeId === 'arena_camelot' || themeId === 'arena_elven_forest' || themeId === 'arena_grimm_fairytale') {
    if (cat === 'supply') return <ParchmentScrollIcon className={className} />;
    if (cat === 'sponsor' || cat === 'gamemaker') return <WaxSealIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'romance') return <ChaliceIcon className={className} />;
    if ((themeId === 'arena_lotr_mordor' || themeId === 'arena_lotr_isengard') && cat === 'arena') {
      return <VolcanoConeIcon className={className} />;
    }
    if ((themeId === 'arena_lotr_moria' || themeId === 'arena_lotr_erebor') && cat === 'arena') {
      return <MountainPeakIcon className={className} />;
    }
  }
  if (themeId === 'arena_sky_armada' || themeId === 'arena_victorian_london' || themeId === 'arena_mirror_citadel') {
    if (cat === 'arena' || cat === 'gamemaker') return <BrassGearIcon className={className} />;
    if (cat === 'supply' || cat === 'movement') return <SpyglassIcon className={className} />;
  }
  if (themeId === 'arena_roaring_twenties' || themeId === 'arena_capitol_city') {
    if (isVictorAnnouncement || cat === 'sponsor' || cat === 'arena') return <DecoFanIcon className={className} />;
    if (cat === 'supply') return <ChampagneFluteIcon className={className} />;
  }
  if (themeId === 'arena_wizard_school' || themeId === 'arena_celestial_heavens' || themeId === 'arena_elemental_kingdom') {
    if (isVictorAnnouncement || cat === 'weather') return <CrescentMoonIcon className={className} />;
    if (cat === 'supply' || cat === 'sponsor') return <TarotCardIcon className={className} />;
    if (cat === 'medical') return <PotionIcon className={className} />;
  }
  if (themeId === 'arena_hades_underworld' || themeId === 'arena_infernal_hellscape') {
    if (cat === 'combat') return <CrossedScythesIcon className={className} />;
    if (cat === 'arena') return <VolcanoConeIcon className={className} />;
    if (cat === 'hazard') return <GhostIcon className={className} />;
  }
  if (themeId === 'arena_arctic_station' || themeId === 'arena_ice_age') {
    if (cat === 'weather') return <SnowflakeIcon className={className} />;
    if (cat === 'arena') return <MountainPeakIcon className={className} />;
  }
  if (themeId === 'arena_atlantis' || themeId === 'arena_pirate_cove' || themeId === 'arena_sinking_ocean_liner') {
    if (cat === 'combat') return <CrossedTridentsIcon className={className} />;
    if (cat === 'supply' || cat === 'movement') return <SpyglassIcon className={className} />;
  }
  if (themeId === 'arena_dune_arrakis') {
    if (cat === 'arena' || cat === 'weather') return <OutrunSunIcon className={className} />;
    if (cat === 'supply') return <SpyglassIcon className={className} />;
  }
  if (themeId === 'arena_fallout_wasteland' || themeId === 'arena_microscopic_petri' || themeId === 'arena_living_leviathan') {
    if (cat === 'hazard' || cat === 'arena') return <BiodomeGridIcon className={className} />;
    if (cat === 'medical') return <PotionIcon className={className} />;
  }
  if (themeId === 'arena_zelda_hyrule' || themeId === 'arena_monster_tamer') {
    if (cat === 'supply' || cat === 'sponsor') return <TarotCardIcon className={className} />;
    if (cat === 'medical') return <PotionIcon className={className} />;
    if (isVictorAnnouncement) return <CrescentMoonIcon className={className} />;
  }
  if (themeId === 'arena_the_backrooms' || themeId === 'arena_abandoned_waterpark' || themeId === 'arena_alcatraz_prison') {
    if (cat === 'hazard') return <GhostIcon className={className} />;
    if (cat === 'arena' || cat === 'gamemaker') return <BrassGearIcon className={className} />;
  }

  // ===== 3. DEFAULT CAPITOL SYMBOLS =====
  if (isVictorAnnouncement) {
    return <Crown className={`${className} text-[#FACC15]`} />;
  }
  switch (cat) {
    case 'arena':
      return <Flame className={`${className} text-[#F97316]`} />;
    case 'combat':
      return <Swords className={`${className} text-[#EF4444]`} />;
    case 'wildlife':
      return <PawPrint className={`${className} text-[#A3E635]`} />;
    case 'weather':
      return <CloudLightning className={`${className} text-[#60A5FA]`} />;
    case 'romance':
      return <Heart className={`${className} text-[#F472B6]`} />;
    case 'betrayal':
      return <UserX className={`${className} text-[#A855F7]`} />;
    case 'gamemaker':
      return <Radio className={`${className} text-[#F59E0B]`} />;
    case 'movement':
      return <Wind className={`${className} text-[#94A3B8]`} />;
    case 'supply':
      return <Package className={`${className} text-[#D4AF37]`} />;
    case 'social':
      return <Users className={`${className} text-[#34D399]`} />;
    case 'hazard':
      return <AlertTriangle className={`${className} text-[#F59E0B]`} />;
    case 'medical':
      return <Skull className={`${className} text-[#FB7185]`} />;
    case 'sponsor':
      return (
        <Sparkles
          className={`${className} ${isNegativeSpotlight ? 'text-[#EF4444]' : 'text-[#38BDF8]'}`}
        />
      );
    default:
      return <Shield className={`${className} text-[#94A3B8]`} />;
  }
};
