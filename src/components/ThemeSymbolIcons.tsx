import React from 'react';

export const themeSvgProps = (className: string, label: string) => ({
  viewBox: '0 0 24 24',
  fill: 'none',
  xmlns: 'http://www.w3.org/2000/svg',
  className,
  role: 'img' as const,
  'aria-label': label,
});

// ==================== HOLIDAY EXPANSION SYMBOLS ====================
export function LibertyTorchIcon({ className, negative }: { className: string; negative?: boolean }) {
  const flame = negative ? '#EF4444' : '#FACC15';
  return (
    <svg {...themeSvgProps(className, 'Liberty Torch')}>
      <path d="M12 2.5c2.2 2.1 2.8 4.4 1.6 6.2a2.5 2.5 0 0 1-3.2 0c-1.2-1.8-.6-4.1 1.6-6.2Z" fill={flame} fillOpacity="0.45" stroke={flame} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M8 9.5h8l-1.2 3H9.2L8 9.5Z" fill="#38BDF8" fillOpacity="0.3" stroke="#60A5FA" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M10.2 12.5h3.6l-.8 8.5h-2l-.8-8.5Z" fill="#E2E8F0" fillOpacity="0.22" stroke="#E2E8F0" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

export function PatriotShieldIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Patriot Shield Victor')}>
      <path d="M12 3 4.5 6v5.5c0 4.6 3.1 8 7.5 9.5 4.4-1.5 7.5-4.9 7.5-9.5V6L12 3Z" fill="#1D4ED8" fillOpacity="0.28" stroke="#FACC15" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M5.5 11.5h13M6.8 14.8h10.4" stroke="#EF4444" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="12" cy="8" r="1.5" fill="#FDE047" />
    </svg>
  );
}

export function LibertyBellIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Liberty Bell')}>
      <path d="M7 16.5c0-5 1.5-9.5 5-9.5s5 4.5 5 9.5l1.8 2H5.2l1.8-2Z" fill="#FACC15" fillOpacity="0.26" stroke="#FACC15" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M10 4.5h4M12 4.5V7M13.5 13l-1.5 2.5" stroke="#FDE68A" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="12" cy="19.5" r="1.3" fill="#FACC15" />
    </svg>
  );
}

export function SparklerIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Sparkler Signal')}>
      <path d="M5 19 13.5 10.5" stroke="#CBD5E1" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M15 4v3.5M15 12.5V16M9 10h3.5M17.5 10H21M11 6l2.2 2.2M16.8 11.8 19 14M19 6l-2.2 2.2" stroke="#FACC15" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="15" cy="10" r="1.8" fill="#EF4444" />
    </svg>
  );
}

export function WitchHatIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Witch Hat Victor')}>
      <path d="M3 18.5c4.5 1.6 13.5 1.6 18 0" stroke="#C084FC" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M6.5 18 11.5 4l3.5 3.5-1.2 1.8 3.7 8.7" fill="#A855F7" fillOpacity="0.26" stroke="#C084FC" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M7.8 15.5h8.4" stroke="#FACC15" strokeWidth="1.9" />
    </svg>
  );
}

export function SpiderWebIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Spider Web')}>
      <path d="M12 3v18M3 12h18M5.5 5.5l13 13M18.5 5.5l-13 13" stroke="#94A3B8" strokeWidth="1.3" strokeLinecap="round" />
      <polygon points="12,7 15.5,8.5 17,12 15.5,15.5 12,17 8.5,15.5 7,12 8.5,8.5" stroke="#E2E8F0" strokeWidth="1.3" fill="none" />
    </svg>
  );
}

export function CrystalBallIcon({ className, negative }: { className: string; negative?: boolean }) {
  const glow = negative ? '#EF4444' : '#C084FC';
  return (
    <svg {...themeSvgProps(className, 'Crystal Ball')}>
      <circle cx="12" cy="10.5" r="7" fill={glow} fillOpacity="0.22" stroke={glow} strokeWidth="1.7" />
      <path d="M9.5 7.5a3 3 0 0 1 3.5-.8" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M7.5 18.5h9l1 2.2h-11l1-2.2Z" fill="#FACC15" fillOpacity="0.3" stroke="#FACC15" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

export function RoseBlossomIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Rose Blossom')}>
      <path d="M12 14v7M12 17.5c2.2 0 3.8-1 4.2-2.6-1.8-.3-3.3.5-4.2 2.6Z" stroke="#34D399" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="8.5" r="5" fill="#F43F5E" fillOpacity="0.28" stroke="#FB7185" strokeWidth="1.7" />
      <path d="M10.2 8.5a2 2 0 1 1 3.5 1.3c-.7.7-2 .7-2.5 0" stroke="#FFE4E6" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function TiaraCrownIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Rose Tiara Victor')}>
      <path d="M3.5 16.5 6 8.5l4 4L12 6l2 6.5 4-4 2.5 8H3.5Z" fill="#F472B6" fillOpacity="0.28" stroke="#FACC15" strokeWidth="1.7" strokeLinejoin="round" />
      <circle cx="12" cy="12.5" r="1.4" fill="#FB7185" />
    </svg>
  );
}

export function LeprechaunHatIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Leprechaun Hat Victor')}>
      <path d="M3.5 18h17" stroke="#34D399" strokeWidth="2" strokeLinecap="round" />
      <path d="M6.5 18 7.5 6h9l1 12" fill="#10B981" fillOpacity="0.28" stroke="#34D399" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M7 14h10" stroke="#FACC15" strokeWidth="2.2" />
      <rect x="10.2" y="12.6" width="3.6" height="2.8" fill="#0F1419" stroke="#FACC15" strokeWidth="1.3" />
    </svg>
  );
}

export function RainbowArcIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Rainbow Weather')}>
      <path d="M3 18a9 9 0 0 1 18 0" stroke="#EF4444" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M5.8 18a6.2 6.2 0 0 1 12.4 0" stroke="#FACC15" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M8.6 18a3.4 3.4 0 0 1 6.8 0" stroke="#38BDF8" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function HorseshoeIcon({ className, color = '#FACC15' }: { className: string; color?: string }) {
  return (
    <svg {...themeSvgProps(className, 'Lucky Horseshoe')}>
      <path d="M6.5 5v7.5a5.5 5.5 0 0 0 11 0V5" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M5 5h3M16 5h3" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function EasterBasketIcon({ className, negative }: { className: string; negative?: boolean }) {
  const stroke = negative ? '#EF4444' : '#38BDF8';
  return (
    <svg {...themeSvgProps(className, 'Easter Basket')}>
      <path d="M6.5 11a5.5 5.5 0 0 1 11 0" stroke="#F472B6" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M4 11h16l-2 8.5a1.5 1.5 0 0 1-1.5 1.2h-9A1.5 1.5 0 0 1 6 19.5L4 11Z" fill={stroke} fillOpacity="0.22" stroke={stroke} strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M5.2 15h13.6" stroke="#FACC15" strokeWidth="1.4" />
    </svg>
  );
}

export function SpringTulipIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Spring Tulip')}>
      <path d="M12 13v8M12 18c-2.5 0-4-1.2-4.5-3 2 0 3.5.8 4.5 3Z" stroke="#34D399" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M7.5 6.5c0 4 2 6.5 4.5 6.5s4.5-2.5 4.5-6.5l-2.3 2L12 5l-2.2 3.5-2.3-2Z" fill="#F472B6" fillOpacity="0.3" stroke="#F472B6" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

export function SunBurstVictorIcon({ className, color = '#FACC15' }: { className: string; color?: string }) {
  return (
    <svg {...themeSvgProps(className, 'Golden Sunburst Victor')}>
      <circle cx="12" cy="12" r="4.5" fill={color} fillOpacity="0.35" stroke={color} strokeWidth="1.7" />
      <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function CornucopiaHornIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Harvest Cornucopia')}>
      <path d="M4 15.5c1.5-5.5 6-9.5 12-9.5 1.8 0 3.2 1.2 3.5 3 .4 2.5-1.2 5-3.5 6.5-3.5 2.2-8.2 2.6-12 0Z" fill="#EA580C" fillOpacity="0.25" stroke="#F59E0B" strokeWidth="1.7" strokeLinejoin="round" />
      <ellipse cx="16.5" cy="11.5" rx="2.6" ry="4" transform="rotate(-18 16.5 11.5)" stroke="#FDE68A" strokeWidth="1.4" />
    </svg>
  );
}

export function AcornIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Autumn Acorn')}>
      <path d="M12 3.5V6" stroke="#D97706" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M6 10.5c0-3 2.7-4.5 6-4.5s6 1.5 6 4.5H6Z" fill="#D97706" fillOpacity="0.32" stroke="#F59E0B" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M7.5 10.5h9v3c0 3.2-2 5.8-4.5 7-2.5-1.2-4.5-3.8-4.5-7v-3Z" fill="#F59E0B" fillOpacity="0.2" stroke="#F59E0B" strokeWidth="1.6" />
    </svg>
  );
}

export function DiscoBallIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Midnight Disco Ball Victor')}>
      <path d="M12 2.5V5" stroke="#FACC15" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="12" cy="12.5" r="7.5" fill="#FACC15" fillOpacity="0.2" stroke="#FACC15" strokeWidth="1.7" />
      <path d="M4.8 12.5h14.4M12 5v15M7.5 6.5c1.8 3.5 1.8 8.5 0 12M16.5 6.5c-1.8 3.5-1.8 8.5 0 12" stroke="#FDE68A" strokeWidth="1.2" />
    </svg>
  );
}

export function ConfettiPopperIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Party Popper Combat')}>
      <path d="M4.5 19.5 9 9.5l5.5 5.5-10 4.5Z" fill="#FACC15" fillOpacity="0.28" stroke="#FACC15" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M13 7l2-3M16.5 10.5l3.5-1M15 8.5l4-3.5" stroke="#EF4444" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="19" cy="13.5" r="1.1" fill="#38BDF8" />
    </svg>
  );
}

export function CrossedRiflesIcon({ className, colorA = '#EF4444', colorB = '#F59E0B' }: { className: string; colorA?: string; colorB?: string }) {
  return (
    <svg {...themeSvgProps(className, 'Crossed Rifles Combat')}>
      <g transform="rotate(42 12 12)">
        <path d="M12 2.5V15" stroke={colorA} strokeWidth="2.1" strokeLinecap="round" />
        <path d="M10.4 13.5h3.2l.8 7.5h-4.8l.8-7.5Z" fill={colorA} fillOpacity="0.38" stroke={colorA} strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M10 9.5h4" stroke="#E2E8F0" strokeWidth="1.5" strokeLinecap="round" />
      </g>
      <g transform="rotate(-42 12 12)">
        <path d="M12 2.5V15" stroke={colorB} strokeWidth="2.1" strokeLinecap="round" />
        <path d="M10.4 13.5h3.2l.8 7.5h-4.8l.8-7.5Z" fill={colorB} fillOpacity="0.38" stroke={colorB} strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M10 9.5h4" stroke="#E2E8F0" strokeWidth="1.5" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function CrossedKatanasIcon({ className, colorA = '#EF4444', colorB = '#E2E8F0' }: { className: string; colorA?: string; colorB?: string }) {
  return (
    <svg {...themeSvgProps(className, 'Crossed Katanas Combat')}>
      {/* Katana 1 */}
      <path d="M4.5 19.5 8 16M7 14.5l2.5 2.5" stroke="#F59E0B" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M8.5 15.5 C12.5 11.5 16.5 7.5 20 3.5" stroke={colorA} strokeWidth="2.1" strokeLinecap="round" />
      {/* Katana 2 */}
      <path d="M19.5 19.5 16 16M17 14.5l-2.5 2.5" stroke="#F59E0B" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M15.5 15.5 C11.5 11.5 7.5 7.5 4 3.5" stroke={colorB} strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );
}

export function CrossedAxesIcon({ className, color = '#EF4444' }: { className: string; color?: string }) {
  return (
    <svg {...themeSvgProps(className, 'Crossed Battleaxes Combat')}>
      <path d="M5 20 18.5 6.5M19 20 5.5 6.5" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
      <path d="M14.5 4.5c2.8 0 5 1.8 5.5 4.8-2.2.8-4.5.3-6.2-1.5l.7-3.3Z" fill={color} fillOpacity="0.38" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M9.5 4.5c-2.8 0-5 1.8-5.5 4.8 2.2.8 4.5.3 6.2-1.5l-.7-3.3Z" fill="#F87171" fillOpacity="0.38" stroke="#F87171" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

export function CrosshairTargetIcon({ className, color = '#EF4444' }: { className: string; color?: string }) {
  return (
    <svg {...themeSvgProps(className, 'Crosshair Combat')}>
      <circle cx="12" cy="12" r="7" stroke={color} strokeWidth="1.8" />
      <circle cx="12" cy="12" r="2.2" fill={color} />
      <path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function NavalMineIcon({ className, color = '#EF4444' }: { className: string; color?: string }) {
  return (
    <svg {...themeSvgProps(className, 'Minesweeper Combat')}>
      <circle cx="12" cy="12" r="5.5" fill={color} fillOpacity="0.3" stroke={color} strokeWidth="1.8" />
      <path d="M12 3v3.5M12 17.5V21M3 12h3.5M17.5 12H21M5.6 5.6l2.5 2.5M15.9 15.9l2.5 2.5M18.4 5.6l-2.5 2.5M8.1 15.9l-2.5 2.5" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="10.2" cy="10.2" r="1.2" fill="#FFFFFF" />
    </svg>
  );
}

export function CrossedPencilsIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Crossed Pencils Combat')}>
      <path d="M4.5 19.5 7 14l9.5-9.5 3 3L10 17l-5.5 2.5Z" fill="#FACC15" fillOpacity="0.35" stroke="#2563EB" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M19.5 19.5 17 14 7.5 4.5l-3 3L14 17l5.5 2.5Z" fill="#EF4444" fillOpacity="0.28" stroke="#DC2626" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

// ==================== 8 NEW TRANSFORMATIVE THEME SYMBOLS ====================
export function FloppyDiskIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Floppy Disk Supplies')}>
      <path d="M4 4h13l3 3v13H4V4Z" fill="#000080" fillOpacity="0.22" stroke="#1E3A8A" strokeWidth="1.7" strokeLinejoin="round" />
      <rect x="7" y="4" width="8" height="5.5" fill="#E2E8F0" stroke="#1E3A8A" strokeWidth="1.4" />
      <rect x="7" y="13" width="10" height="7" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="1.4" />
    </svg>
  );
}

export function RetroCursorIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Retro Pointer Movement')}>
      <path d="M6 3.5v16l4-3.8 2.6 5 2.2-1.1-2.6-4.9H17L6 3.5Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}

export function CrtMonitorIcon({ className, color = '#0284C7' }: { className: string; color?: string }) {
  return (
    <svg {...themeSvgProps(className, 'CRT Monitor Broadcast')}>
      <rect x="3" y="4" width="18" height="12.5" rx="1.5" fill={color} fillOpacity="0.2" stroke={color} strokeWidth="1.7" />
      <path d="M9 16.5v3M15 16.5v3M7 19.5h10" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
      <path d="M6 8h5M6 11h8" stroke="#FACC15" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function HourglassIcon({ className, color = '#F59E0B' }: { className: string; color?: string }) {
  return (
    <svg {...themeSvgProps(className, 'Hourglass')}>
      <path d="M6 3.5h12M6 20.5h12M7.5 3.5v3.5c0 2.3 2 4.2 4.5 5-2.5.8-4.5 2.7-4.5 5v3.5M16.5 3.5v3.5c0 2.3-2 4.2-4.5 5 2.5.8 4.5 2.7 4.5 5v3.5" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9.5 18.5h5L12 15.5l-2.5 3Z" fill={color} fillOpacity="0.45" />
    </svg>
  );
}

export function RoseWindowIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Cathedral Rose Window')}>
      <circle cx="12" cy="12" r="8.5" fill="#6366F1" fillOpacity="0.24" stroke="#F59E0B" strokeWidth="1.7" />
      <circle cx="12" cy="12" r="3.2" fill="#DC2626" fillOpacity="0.45" stroke="#FDE68A" strokeWidth="1.4" />
      <path d="M12 3.5v5.3M12 15.2v5.3M3.5 12h5.3M15.2 12h5.3M6 6l3.7 3.7M14.3 14.3 18 18M18 6l-3.7 3.7M9.7 14.3 6 18" stroke="#F59E0B" strokeWidth="1.3" />
    </svg>
  );
}

export function CathedralCandleIcon({ className, negative }: { className: string; negative?: boolean }) {
  const flame = negative ? '#EF4444' : '#FACC15';
  return (
    <svg {...themeSvgProps(className, 'Cathedral Candle')}>
      <path d="M12 3c1.6 1.8 2 3.5 1.1 4.8a1.5 1.5 0 0 1-2.2 0C10 6.5 10.4 4.8 12 3Z" fill={flame} stroke={flame} strokeWidth="1.4" />
      <rect x="8.5" y="9.5" width="7" height="11" rx="1" fill="#F5F3FF" fillOpacity="0.22" stroke="#C4B5FD" strokeWidth="1.7" />
      <path d="M6 20.5h12" stroke="#F59E0B" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function ManilaFolderIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Classified Dossier Folder')}>
      <path d="M3.5 7.5a1.5 1.5 0 0 1 1.5-1.5h4.5l2 2H19a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 19 20H5a1.5 1.5 0 0 1-1.5-1.5v-11Z" fill="#D97706" fillOpacity="0.24" stroke="#92400E" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M7 13h7M7 16h5" stroke="#B91C1C" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function RedactedStampIcon({ className, negative }: { className: string; negative?: boolean }) {
  const col = negative ? '#EF4444' : '#B91C1C';
  return (
    <svg {...themeSvgProps(className, 'Top Secret Stamp')}>
      <rect x="3" y="6.5" width="18" height="11" rx="1.5" fill={col} fillOpacity="0.16" stroke={col} strokeWidth="1.8" strokeDasharray="3 1.5" />
      <path d="M6.5 10.5h11M6.5 13.8h7.5" stroke={col} strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );
}

export function WaterDropletIcon({ className, color = '#0284C7' }: { className: string; color?: string }) {
  return (
    <svg {...themeSvgProps(className, 'Liquid Glass Droplet')}>
      <path d="M12 3s6.5 7.1 6.5 11.5a6.5 6.5 0 1 1-13 0C5.5 10.1 12 3 12 3Z" fill={color} fillOpacity="0.28" stroke={color} strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function GlassOrbIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Aero Glass Bubble')}>
      <circle cx="12" cy="12" r="8" fill="#38BDF8" fillOpacity="0.25" stroke="#0284C7" strokeWidth="1.7" />
      <path d="M8.5 8.5a4.8 4.8 0 0 1 6-1" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="15.5" cy="15.5" r="1.3" fill="#10B981" />
    </svg>
  );
}

export function ToriiGateIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Torii Gate')}>
      <path d="M3 6.5c4.5 1.4 13.5 1.4 18 0M4.5 10.5h15M7.5 8v12.5M16.5 8v12.5M12 7.5v3" stroke="#C83E2B" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function GreatWaveIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Woodblock Wave')}>
      <path d="M3 17.5c2.5-7 7.5-11 12.5-10 2.6.5 3.8 2.8 2.5 4.8-1 1.6-3.2 1.6-4.2.2-.8-1-.3-2.4.8-2.8-3 .2-5.2 2.8-5.2 5.8h11.6v2.5H3v-.5Z" fill="#1B365D" fillOpacity="0.28" stroke="#2563EB" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

export function SakuraBlossomIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Sakura Blossom')}>
      <circle cx="12" cy="7" r="2.7" fill="#F472B6" fillOpacity="0.32" stroke="#EC4899" strokeWidth="1.5" />
      <circle cx="16.8" cy="10.5" r="2.7" fill="#F472B6" fillOpacity="0.32" stroke="#EC4899" strokeWidth="1.5" />
      <circle cx="15" cy="16" r="2.7" fill="#F472B6" fillOpacity="0.32" stroke="#EC4899" strokeWidth="1.5" />
      <circle cx="9" cy="16" r="2.7" fill="#F472B6" fillOpacity="0.32" stroke="#EC4899" strokeWidth="1.5" />
      <circle cx="7.2" cy="10.5" r="2.7" fill="#F472B6" fillOpacity="0.32" stroke="#EC4899" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="1.8" fill="#FACC15" />
    </svg>
  );
}

export function PaperPlaneIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Paper Airplane Movement')}>
      <path d="M3 11.5 20.5 4l-4.5 16-4.8-4.8L3 11.5Z" fill="#2563EB" fillOpacity="0.2" stroke="#2563EB" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M20.5 4 11.2 15.2v4.3l2.6-2.8" stroke="#1E3A8A" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

export function NotebookPageIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Notebook Supplies')}>
      <rect x="5" y="3.5" width="14" height="17" rx="1.5" fill="#FEF08A" fillOpacity="0.3" stroke="#3F3F46" strokeWidth="1.7" />
      <path d="M8.5 3.5v17" stroke="#EF4444" strokeWidth="1.3" />
      <path d="M10.5 8h6M10.5 11.5h6M10.5 15h4.5" stroke="#2563EB" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function VhsTapeIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'VHS Tape Supplies')}>
      <rect x="2.5" y="6" width="19" height="12" rx="1.5" fill="#38BDF8" fillOpacity="0.16" stroke="#E2E8F0" strokeWidth="1.7" />
      <circle cx="7.5" cy="12" r="2.2" stroke="#EF4444" strokeWidth="1.6" />
      <circle cx="16.5" cy="12" r="2.2" stroke="#38BDF8" strokeWidth="1.6" />
      <path d="M9.7 12h4.6" stroke="#E2E8F0" strokeWidth="1.5" />
    </svg>
  );
}

export function RecCameraIcon({ className, negative }: { className: string; negative?: boolean }) {
  const dot = negative ? '#EF4444' : '#22C55E';
  return (
    <svg {...themeSvgProps(className, 'VHS REC Broadcast')}>
      <rect x="3" y="6.5" width="13" height="11" rx="1.5" fill="#EF4444" fillOpacity="0.16" stroke="#E2E8F0" strokeWidth="1.7" />
      <path d="m16 10 5-2.5v9L16 14v-4Z" fill="#38BDF8" fillOpacity="0.22" stroke="#E2E8F0" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="7" cy="10.2" r="1.6" fill={dot} />
    </svg>
  );
}

export function PrismDiamondIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Iridescent Prism Diamond')}>
      <path d="M12 2.5 20.5 10 12 21.5 3.5 10 12 2.5Z" fill="#C084FC" fillOpacity="0.25" stroke="#67E8F9" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M3.5 10h17M12 2.5 8.5 10 12 21.5 15.5 10 12 2.5Z" stroke="#F472B6" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  );
}

// ==================== FRANCHISE, WARZONE, MYTHOLOGY, SCI-FI & STYLE EXTRAS ====================
export function QuillPenIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Illuminated Quill')}>
      <path d="M20 4C14 4.5 9.5 8.5 7 14.5l2.5 2.5C15.5 14.5 19.5 10 20 4Z" fill="#F59E0B" fillOpacity="0.28" stroke="#B45309" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M4 20 13.5 10.5" stroke="#9B1C1C" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function AirshipIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Steampunk Airship')}>
      <ellipse cx="12" cy="10" rx="8.5" ry="4.5" fill="#D99B26" fillOpacity="0.26" stroke="#D99B26" strokeWidth="1.7" />
      <path d="M8.5 14.5h7l-1 3.5h-5l-1-3.5Z" stroke="#5EEAD4" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M3.5 10h17" stroke="#FDE68A" strokeWidth="1.2" />
    </svg>
  );
}

export function HeadphonesIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Lo-Fi Headphones')}>
      <path d="M4 14v-2a8 8 0 0 1 16 0v2" stroke="#4F7748" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="3" y="13.5" width="3.5" height="6" rx="1.4" fill="#B45309" fillOpacity="0.3" stroke="#B45309" strokeWidth="1.6" />
      <rect x="17.5" y="13.5" width="3.5" height="6" rx="1.4" fill="#B45309" fillOpacity="0.3" stroke="#B45309" strokeWidth="1.6" />
    </svg>
  );
}

export function RedBluePillIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Matrix Pill Medical')}>
      <rect x="4" y="8.5" width="16" height="7" rx="3.5" transform="rotate(-32 12 12)" fill="#22C55E" fillOpacity="0.2" stroke="#22C55E" strokeWidth="1.7" />
      <path d="M9.8 9.2 14.2 14.8" stroke="#EF4444" strokeWidth="2.2" />
    </svg>
  );
}

export function HeroMaskIcon({ className, negative }: { className: string; negative?: boolean }) {
  const stroke = negative ? '#EF4444' : '#0284C7';
  return (
    <svg {...themeSvgProps(className, 'Comic Hero Mask')}>
      <path d="M3 9c3.5-2 14.5-2 18 0l-1.5 6c-3 1.5-5.5.5-7.5-1.5-2 2-4.5 3-7.5 1.5L3 9Z" fill={stroke} fillOpacity="0.28" stroke={stroke} strokeWidth="1.7" strokeLinejoin="round" />
      <ellipse cx="8.2" cy="11.5" rx="1.8" ry="1.1" fill="#FFFFFF" />
      <ellipse cx="15.8" cy="11.5" rx="1.8" ry="1.1" fill="#FFFFFF" />
    </svg>
  );
}

export function RadiationIcon({ className, color = '#A3E635' }: { className: string; color?: string }) {
  return (
    <svg {...themeSvgProps(className, 'Radiation Hazard')}>
      <circle cx="12" cy="12" r="2.2" fill={color} />
      <path d="M12 4a8 8 0 0 1 6.9 4l-3.4 2a4 4 0 0 0-3.5-2V4Z" fill={color} fillOpacity="0.35" stroke={color} strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M18.9 16a8 8 0 0 1-13.8 0l3.4-2a4 4 0 0 0 7 0l3.4 2Z" fill={color} fillOpacity="0.35" stroke={color} strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M5.1 8A8 8 0 0 1 12 4v4a4 4 0 0 0-3.5 2L5.1 8Z" fill={color} fillOpacity="0.35" stroke={color} strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  );
}

export function AnchorIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Nautical Anchor')}>
      <circle cx="12" cy="5.5" r="2" stroke="#38BDF8" strokeWidth="1.7" />
      <path d="M12 7.5V20M8 10.5h8M5 14a7 7 0 0 0 14 0" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function CompassRoseIcon({ className, negative }: { className: string; negative?: boolean }) {
  const accent = negative ? '#EF4444' : '#FACC15';
  return (
    <svg {...themeSvgProps(className, 'Compass Rose')}>
      <circle cx="12" cy="12" r="8.5" stroke="#94A3B8" strokeWidth="1.5" />
      <path d="m12 4.5 2.2 5.3 5.3 2.2-5.3 2.2L12 19.5l-2.2-5.3L4.5 12l5.3-2.2L12 4.5Z" fill={accent} fillOpacity="0.3" stroke={accent} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

export function OneRingIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'The One Ring')}>
      <circle cx="12" cy="12" r="7.5" stroke="#FACC15" strokeWidth="2.6" />
      <circle cx="12" cy="12" r="5" stroke="#F97316" strokeWidth="1" strokeDasharray="2 2" />
    </svg>
  );
}

export function StarfleetDeltaIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Starfleet Delta')}>
      <path d="M12 3 5.5 20l6.5-4.5L18.5 20 12 3Z" fill="#FACC15" fillOpacity="0.28" stroke="#FACC15" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M9 13.5c1.8-1 4.2-1 6 0" stroke="#38BDF8" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function TriforceIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Sacred Triforce')}>
      <path d="m12 3.5 4 7H8l4-7ZM8 10.5l4 7H4l4-7ZM16 10.5l4 7h-8l4-7Z" fill="#FACC15" fillOpacity="0.3" stroke="#FACC15" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

export function CaptureOrbIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Monster Tamer Orb')}>
      <circle cx="12" cy="12" r="8" fill="#EF4444" fillOpacity="0.24" stroke="#E2E8F0" strokeWidth="1.7" />
      <path d="M4 12h16" stroke="#E2E8F0" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="2.4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
    </svg>
  );
}

export function PyramidIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Desert Pyramid')}>
      <path d="M12 4 3 19.5h18L12 4Z" fill="#F59E0B" fillOpacity="0.24" stroke="#F59E0B" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M12 4v15.5" stroke="#FDE68A" strokeWidth="1.3" />
    </svg>
  );
}

export function AnkhIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Egyptian Ankh Medical')}>
      <ellipse cx="12" cy="7.5" rx="3.2" ry="4" stroke="#FACC15" strokeWidth="1.8" />
      <path d="M12 11.5V21M7.5 14.5h9" stroke="#FACC15" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}

export function SheriffStarIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Frontier Sheriff Star')}>
      <path d="m12 3 2.2 4.5 5 .5-3.5 3.5 1 5L12 14.2 7.3 16.5l1-5L4.8 8l5-.5L12 3Z" fill="#F59E0B" fillOpacity="0.28" stroke="#F59E0B" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="12" cy="10.8" r="1.4" fill="#FDE68A" />
    </svg>
  );
}

export function MedkitCrossIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Field Medkit')}>
      <rect x="4" y="5" width="16" height="14" rx="2" fill="#EF4444" fillOpacity="0.2" stroke="#F87171" strokeWidth="1.7" />
      <path d="M12 8.5v7M8.5 12h7" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );
}

export function PixelHeartIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, '8-Bit Heart Romance')}>
      <path d="M5 7h3V5h3v2h2V5h3v2h3v5h-2v3h-2v2h-2v2h-2v-2H9v-2H7v-3H5V7Z" fill="#F43F5E" fillOpacity="0.35" stroke="#FB7185" strokeWidth="1.4" />
    </svg>
  );
}

export function PixelCrownIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, '8-Bit Crown Victor')}>
      <path d="M4 17V8h3v3h3V6h4v5h3V8h3v9H4Z" fill="#FFE600" fillOpacity="0.35" stroke="#FFE600" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

export function PlayingCardSpadeIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Wonderland Card')}>
      <rect x="5" y="3" width="14" height="18" rx="1.5" fill="#F472B6" fillOpacity="0.16" stroke="#F472B6" strokeWidth="1.7" />
      <path d="M12 8c2.2 2.4 3.5 3.8 3.5 5.2a2 2 0 0 1-3.5 1.3A2 2 0 0 1 8.5 13.2C8.5 11.8 9.8 10.4 12 8Z" fill="#FACC15" />
    </svg>
  );
}

export function PrisonBarsIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Alcatraz Cell Bars')}>
      <rect x="4" y="4" width="16" height="16" rx="1.5" stroke="#94A3B8" strokeWidth="1.8" />
      <path d="M9 4v16M15 4v16M4 12h16" stroke="#CBD5E1" strokeWidth="1.6" />
    </svg>
  );
}

export function LaurelWreathIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Laurel Wreath Victor')}>
      <path d="M8 19c-3.5-2-5-6-3.5-10.5M16 19c3.5-2 5-6 3.5-10.5" stroke="#FACC15" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M5.5 12.5 8 11M5 15.5l2.8-.6M18.5 12.5 16 11M19 15.5l-2.8-.6" stroke="#FDE68A" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="12" cy="6.5" r="2" fill="#FACC15" />
    </svg>
  );
}

// ==================== FRANCHISE, MYTHOLOGY & BIOME SIGNATURE SYMBOLS ====================
export function MockingjayPinIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Mockingjay Pin')}>
      <circle cx="12" cy="12" r="8.5" stroke="#FACC15" strokeWidth="1.7" />
      <path d="M7.5 15.5c2.2-1 4.2-3.2 5.2-6.2l3.8 1.4-2.4 2.2 2.9 2.4-4.2-.2-2.2 2.4-3.1-2Z" fill="#FACC15" fillOpacity="0.35" stroke="#FDE047" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M5.5 16.5 18.5 8" stroke="#F59E0B" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function DorsalFinIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Kaiju Dorsal Spines')}>
      <path d="M3 18.5 6.5 11l2.5 3.5L12.5 4.5l3 8.5 2.5-3 3 8.5H3Z" fill="#38BDF8" fillOpacity="0.34" stroke="#38BDF8" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M12.5 7.5v8.5" stroke="#E0F2FE" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function PowerRingIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Power Lantern Ring')}>
      <circle cx="12" cy="12" r="8" fill="#22C55E" fillOpacity="0.22" stroke="#22C55E" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="3.4" stroke="#86EFAC" strokeWidth="1.8" />
      <path d="M7.5 7.2h9M7.5 16.8h9" stroke="#4ADE80" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}

export function BatarangIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Batarang Combat')}>
      <path d="M2.5 10.5c3-.8 5.2-.4 7 1.3L10.7 8l1.3 2 1.3-2 1.2 3.8c1.8-1.7 4-2.1 7-1.3-2.2 2.8-3 5-5.2 6-1.4-.9-2.8-.7-4.3 1-1.5-1.7-2.9-1.9-4.3-1-2.2-1-3-3.2-5.2-6Z" fill="#FACC15" fillOpacity="0.3" stroke="#FACC15" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

export function BatSignalIcon({ className, negative }: { className: string; negative?: boolean }) {
  const glow = negative ? '#EF4444' : '#FACC15';
  return (
    <svg {...themeSvgProps(className, 'Bat-Signal Broadcast')}>
      <circle cx="12" cy="12" r="8.5" fill={glow} fillOpacity="0.24" stroke={glow} strokeWidth="1.7" />
      <path d="M6.2 12c1.8-.4 3.2-.2 4.3.7l.7-2 .8 1.2.8-1.2.7 2c1.1-.9 2.5-1.1 4.3-.7-1.3 1.7-2 2.8-3.4 3.2-.9-.5-1.7-.4-2.4.6-.7-1-1.5-1.1-2.4-.6-1.4-.4-2.1-1.5-3.4-3.2Z" fill="#0F172A" />
    </svg>
  );
}

export function SpiderMaskIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Web-Slinger Mask')}>
      <ellipse cx="12" cy="12" rx="7" ry="8.5" fill="#EF4444" fillOpacity="0.28" stroke="#EF4444" strokeWidth="1.7" />
      <path d="M7.5 10.5c1.8.4 3 1.6 3.2 3.2-1.8-.2-3-1.2-3.2-3.2ZM16.5 10.5c-1.8.4-3 1.6-3.2 3.2 1.8-.2 3-1.2 3.2-3.2Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1" />
    </svg>
  );
}

export function XCrestIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Mutant X-Crest')}>
      <circle cx="12" cy="12" r="8.5" fill="#FACC15" fillOpacity="0.2" stroke="#FACC15" strokeWidth="1.7" />
      <path d="M7.5 7.5 16.5 16.5M16.5 7.5 7.5 16.5" stroke="#EF4444" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function DragonCrestIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Dragon Tournament Crest')}>
      <circle cx="12" cy="12" r="8.5" fill="#EF4444" fillOpacity="0.2" stroke="#F59E0B" strokeWidth="1.7" />
      <path d="M8.5 16.5c0-3.5 1.8-5.5 4.8-6.5-1.2-1.8-3-2-4.5-1.2 1.2-2.2 4.5-3 6.8-1 1.5 1.3 1.8 3.6.6 5.2-1.2 1.5-3.4 2-3.4 3.5h-4.3Z" fill="#FACC15" fillOpacity="0.38" stroke="#FACC15" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  );
}

export function EyeOfSauronIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Fiery Eye Arena')}>
      <path d="M2.5 12C5 7.5 8.5 5.5 12 5.5S19 7.5 21.5 12C19 16.5 15.5 18.5 12 18.5S5 16.5 2.5 12Z" fill="#F97316" fillOpacity="0.28" stroke="#F97316" strokeWidth="1.7" strokeLinejoin="round" />
      <ellipse cx="12" cy="12" rx="1.6" ry="4.8" fill="#0F172A" stroke="#FACC15" strokeWidth="1.2" />
    </svg>
  );
}

export function ElvenLeafIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Elven Leaf Brooch')}>
      <path d="M18.5 4.5C11 5 6.5 9.5 5.5 18.5c9-1 13.5-5.5 13-14Z" fill="#34D399" fillOpacity="0.28" stroke="#34D399" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M5.5 18.5 16 8" stroke="#FDE68A" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function SandwormIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Arrakis Sandworm')}>
      <circle cx="12" cy="12" r="8" fill="#D97706" fillOpacity="0.24" stroke="#F59E0B" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="4.5" fill="#78350F" fillOpacity="0.45" stroke="#FDE68A" strokeWidth="1.4" strokeDasharray="2 2" />
      <circle cx="12" cy="12" r="1.8" fill="#F97316" />
    </svg>
  );
}

export function VaultGearIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Wasteland Vault Door')}>
      <circle cx="12" cy="12" r="7.5" fill="#1D4ED8" fillOpacity="0.24" stroke="#FACC15" strokeWidth="1.8" />
      <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8" stroke="#FACC15" strokeWidth="2" strokeLinecap="round" />
      <path d="M8.5 12h7M12 8.5v7" stroke="#60A5FA" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function MasterSwordIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Winged Blade Combat')}>
      <path d="M12 2.5 14 5.5V14h-4V5.5L12 2.5Z" fill="#E2E8F0" fillOpacity="0.4" stroke="#38BDF8" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M5.5 12.5 9.5 14.5h5l4-2-1.8 3.5H7.3l-1.8-3.5Z" fill="#6366F1" fillOpacity="0.4" stroke="#818CF8" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M12 16v4.5M10.5 20.5h3" stroke="#FACC15" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function VikingHelmIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Norse Horned Helm')}>
      <path d="M6.5 14a5.5 5.5 0 0 1 11 0v4.5h-11V14Z" fill="#94A3B8" fillOpacity="0.28" stroke="#CBD5E1" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M7 11.5C4.5 10.5 3.5 8 4.2 5.2c1.2 1.8 2.4 2.8 4 3.2M17 11.5c2.5-1 3.5-3.5 2.8-6.3-1.2 1.8-2.4 2.8-4 3.2" stroke="#FDE68A" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 8.5v10" stroke="#F59E0B" strokeWidth="1.6" />
    </svg>
  );
}

export function GreekHelmIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Spartan Plumed Helm')}>
      <path d="M5 10c1-4.5 5-6.5 9.5-5.5 2 .5 3.5 2 4 4" stroke="#EF4444" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M6.5 12a5.5 5.5 0 0 1 11 0v6.5l-3.5-1.5v-3.5h-4v3.5l-3.5 1.5V12Z" fill="#F59E0B" fillOpacity="0.28" stroke="#FACC15" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

export function CrossedCutlassesIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Crossed Cutlasses Combat')}>
      <path d="M4.5 19.5 8 16M6.5 14.2a2.5 2.5 0 0 1 3.3 3.3" stroke="#FACC15" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M8.5 15.5C12.5 12.5 16.5 9.5 19.5 4.2c-2.8 1-6.5 4.2-11 11.3Z" fill="#CBD5E1" fillOpacity="0.35" stroke="#EF4444" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M19.5 19.5 16 16M17.5 14.2a2.5 2.5 0 0 0-3.3 3.3" stroke="#FACC15" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M15.5 15.5C11.5 12.5 7.5 9.5 4.5 4.2c2.8 1 6.5 4.2 11 11.3Z" fill="#E2E8F0" fillOpacity="0.35" stroke="#38BDF8" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

export function BidentSpearIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Stygian Bident Combat')}>
      <g transform="rotate(42 12 12)">
        <path d="M12 10v11M9.2 3.5v4a2.8 2.8 0 0 0 5.6 0v-4" stroke="#EF4444" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform="rotate(-42 12 12)">
        <path d="M12 10v11M9.2 3.5v4a2.8 2.8 0 0 0 5.6 0v-4" stroke="#F97316" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

export function FluorescentLightIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Backrooms Fluorescent Light')}>
      <rect x="3" y="8" width="18" height="6" rx="1" fill="#FEF08A" fillOpacity="0.35" stroke="#EAB308" strokeWidth="1.7" />
      <path d="M7 16.5 6 19.5M12 16.5v3.5M17 16.5l1 3" stroke="#FDE047" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function PetriDishIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Petri Culture Dish')}>
      <circle cx="12" cy="12" r="8.5" fill="#22C55E" fillOpacity="0.18" stroke="#4ADE80" strokeWidth="1.7" />
      <circle cx="9.2" cy="10" r="2.1" fill="#A3E635" fillOpacity="0.55" stroke="#84CC16" strokeWidth="1.2" />
      <circle cx="14.8" cy="13.5" r="2.5" fill="#38BDF8" fillOpacity="0.45" stroke="#38BDF8" strokeWidth="1.2" />
      <circle cx="10.2" cy="15.5" r="1.2" fill="#F472B6" />
    </svg>
  );
}

export function DinoClawIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Raptor Claw Combat')}>
      <path d="M5.5 4.5C7 9.5 8 14 7 19.5M11.5 3.5C13 9 13.8 14 12.5 20M17.5 5C18.8 10 19.2 14.5 18 19" stroke="#EF4444" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );
}

export function WizardWandIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Arcane Wand Combat')}>
      <path d="M4.5 19.5 15.5 8.5" stroke="#D97706" strokeWidth="2.1" strokeLinecap="round" />
      <path d="m17 3.5 1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1 1-2.5Z" fill="#FACC15" stroke="#FDE047" strokeWidth="1.1" strokeLinejoin="round" />
      <circle cx="11.5" cy="5.5" r="1" fill="#C084FC" />
    </svg>
  );
}

export function HaloRingIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Orbital Halo Ring')}>
      <ellipse cx="12" cy="12" rx="9" ry="4.5" transform="rotate(-24 12 12)" stroke="#38BDF8" strokeWidth="2.2" />
      <ellipse cx="12" cy="12" rx="6.5" ry="2.6" transform="rotate(-24 12 12)" stroke="#67E8F9" strokeWidth="1.2" />
    </svg>
  );
}

export function PalmTreeIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Tropical Palm Island')}>
      <path d="M11 20.5c.4-4.5 1-8 2-11.5" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M13 9c-3-2.5-6.5-2.2-8.5.5M13 9c-2-3.5-4.8-4.8-7.5-4M13 9c3-2.2 6.2-1.8 8 .8M13 9c2.5-3.2 4.8-4.2 7-3.5M13 9c1.2 1.8 3.2 3.2 5 3.6" stroke="#14B8A6" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M6.5 20.5h11" stroke="#FDBA74" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function TropicalHibiscusIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Tropical Hibiscus Romance')}>
      <circle cx="12" cy="7" r="3" fill="#FB7185" fillOpacity="0.34" stroke="#FB7185" strokeWidth="1.5" />
      <circle cx="16.8" cy="10.8" r="3" fill="#FB7185" fillOpacity="0.34" stroke="#FB7185" strokeWidth="1.5" />
      <circle cx="15" cy="16.2" r="3" fill="#FB7185" fillOpacity="0.34" stroke="#FB7185" strokeWidth="1.5" />
      <circle cx="9" cy="16.2" r="3" fill="#FB7185" fillOpacity="0.34" stroke="#FB7185" strokeWidth="1.5" />
      <circle cx="7.2" cy="10.8" r="3" fill="#FB7185" fillOpacity="0.34" stroke="#FB7185" strokeWidth="1.5" />
      <path d="M12 12 15.5 7.5" stroke="#FACC15" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="12" cy="12" r="1.8" fill="#FACC15" />
    </svg>
  );
}

export function CoconutDrinkIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Coconut Supplies')}>
      <circle cx="12" cy="14" r="6.2" fill="#92400E" fillOpacity="0.36" stroke="#D97706" strokeWidth="1.7" />
      <path d="M6.8 11.2h10.4" stroke="#FDE68A" strokeWidth="1.5" />
      <path d="M13 11.2 16 4.5l3 1" stroke="#FB7185" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CoralShellIcon({ className, negative }: { className: string; negative?: boolean }) {
  const stroke = negative ? '#EF4444' : '#38BDF8';
  return (
    <svg {...themeSvgProps(className, 'Tropical Reef Shell')}>
      <path d="M4.5 14.5C4.5 9.2 7.8 5.5 12 5.5s7.5 3.7 7.5 9l-4.2 4.5H8.7l-4.2-4.5Z" fill={stroke} fillOpacity="0.24" stroke={stroke} strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M12 5.5V19M8.5 7l2 12M15.5 7l-2 12" stroke="#FDE68A" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

