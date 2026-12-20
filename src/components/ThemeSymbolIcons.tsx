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
      {/* Rifle 1: bottom-left stock -> top-right barrel */}
      <g transform="rotate(-40 12 12)">
        {/* Buttstock */}
        <path
          d="M2.2 10.6 L6.8 11.2 L6.8 13.4 L2.2 14.5 Z"
          fill={colorA}
          fillOpacity="0.42"
          stroke={colorA}
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        {/* Receiver + carry rail */}
        <rect x="6.8" y="10.4" width="6.2" height="2.7" rx="0.5" fill={colorA} fillOpacity="0.55" stroke={colorA} strokeWidth="1.2" />
        <path d="M8.2 10.4 V9.1 H11.8 V10.4" stroke="#E2E8F0" strokeWidth="1.1" strokeLinejoin="round" />
        {/* Pistol grip & curved magazine */}
        <path d="M7.8 13.1 L7.1 15.6" stroke={colorA} strokeWidth="1.45" strokeLinecap="round" />
        <path d="M10.9 13.1 C11.1 14.8 11.7 15.8 12.4 16.4" stroke="#CBD5E1" strokeWidth="1.5" strokeLinecap="round" />
        {/* Handguard & barrel + front sight */}
        <line x1="13" y1="11.7" x2="17.2" y2="11.7" stroke={colorA} strokeWidth="2.1" strokeLinecap="round" />
        <line x1="17.2" y1="11.7" x2="21.6" y2="11.7" stroke="#E2E8F0" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M19.8 11.7 V9.9 M21.4 11 V12.4" stroke="#E2E8F0" strokeWidth="1.15" strokeLinecap="round" />
      </g>
      {/* Rifle 2: bottom-right stock -> top-left barrel */}
      <g transform="translate(24 0) scale(-1 1) rotate(-40 12 12)">
        {/* Buttstock */}
        <path
          d="M2.2 10.6 L6.8 11.2 L6.8 13.4 L2.2 14.5 Z"
          fill={colorB}
          fillOpacity="0.42"
          stroke={colorB}
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        {/* Receiver + carry rail */}
        <rect x="6.8" y="10.4" width="6.2" height="2.7" rx="0.5" fill={colorB} fillOpacity="0.55" stroke={colorB} strokeWidth="1.2" />
        <path d="M8.2 10.4 V9.1 H11.8 V10.4" stroke="#F8FAFC" strokeWidth="1.1" strokeLinejoin="round" />
        {/* Pistol grip & curved magazine */}
        <path d="M7.8 13.1 L7.1 15.6" stroke={colorB} strokeWidth="1.45" strokeLinecap="round" />
        <path d="M10.9 13.1 C11.1 14.8 11.7 15.8 12.4 16.4" stroke="#CBD5E1" strokeWidth="1.5" strokeLinecap="round" />
        {/* Handguard & barrel + front sight */}
        <line x1="13" y1="11.7" x2="17.2" y2="11.7" stroke={colorB} strokeWidth="2.1" strokeLinecap="round" />
        <line x1="17.2" y1="11.7" x2="21.6" y2="11.7" stroke="#F8FAFC" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M19.8 11.7 V9.9 M21.4 11 V12.4" stroke="#F8FAFC" strokeWidth="1.15" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function CrossedKatanasIcon({ className, colorA = '#EF4444', colorB = '#E2E8F0' }: { className: string; colorA?: string; colorB?: string }) {
  return (
    <svg {...themeSvgProps(className, 'Crossed Katanas Combat')}>
      {/* Katana 1 */}
      <path d="M4.2 19.8 L7.8 16.2" stroke="#1E293B" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M4.6 19.4 L7.6 16.4" stroke="#F59E0B" strokeWidth="1.2" strokeDasharray="1.2 1.2" strokeLinecap="round" />
      <path d="M6.4 14.6 L9.4 17.6" stroke="#FACC15" strokeWidth="2.1" strokeLinecap="round" />
      <path d="M8.1 15.9 C12.4 12.2 16.2 8.2 19.8 3.6 C17.6 5.2 13.8 8.8 7.5 14.8 Z" fill={colorA} fillOpacity="0.4" stroke={colorA} strokeWidth="1.45" strokeLinejoin="round" />
      {/* Katana 2 */}
      <path d="M19.8 19.8 L16.2 16.2" stroke="#1E293B" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M19.4 19.4 L16.4 16.4" stroke="#F59E0B" strokeWidth="1.2" strokeDasharray="1.2 1.2" strokeLinecap="round" />
      <path d="M17.6 14.6 L14.6 17.6" stroke="#FACC15" strokeWidth="2.1" strokeLinecap="round" />
      <path d="M15.9 15.9 C11.6 12.2 7.8 8.2 4.2 3.6 C6.4 5.2 10.2 8.8 16.5 14.8 Z" fill={colorB} fillOpacity="0.4" stroke={colorB} strokeWidth="1.45" strokeLinejoin="round" />
    </svg>
  );
}

export function CrossedAxesIcon({ className, color = '#EF4444' }: { className: string; color?: string }) {
  return (
    <svg {...themeSvgProps(className, 'Crossed Battleaxes Combat')}>
      {/* Right-leaning battleaxe (haft bottom-left to top-right) */}
      <g transform="rotate(42 12 12)">
        <line x1="12" y1="3.4" x2="12" y2="21.4" stroke="#B45309" strokeWidth="2.1" strokeLinecap="round" />
        <circle cx="12" cy="21.2" r="1.2" fill="#F59E0B" />
        {/* Bearded double-swept steel axe head */}
        <path
          d="M12 4.6 C14.8 4.4 17.4 3.4 18.6 2.6 C19.4 5.2 19.4 8.6 18.2 11.4 C16.6 10.2 14.5 9.5 12 9.4 Z"
          fill={color}
          fillOpacity="0.45"
          stroke={color}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M12 5.4 L8.4 4.6 L8.8 8.8 L12 8.4 Z"
          fill="#94A3B8"
          fillOpacity="0.65"
          stroke="#CBD5E1"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path d="M18 3.6 C18.6 5.8 18.5 8.2 17.7 10.2" stroke="#FFFFFF" strokeWidth="1" strokeLinecap="round" strokeOpacity="0.75" />
      </g>
      {/* Left-leaning battleaxe (haft bottom-right to top-left) */}
      <g transform="rotate(-42 12 12)">
        <line x1="12" y1="3.4" x2="12" y2="21.4" stroke="#D97706" strokeWidth="2.1" strokeLinecap="round" />
        <circle cx="12" cy="21.2" r="1.2" fill="#FACC15" />
        <path
          d="M12 4.6 C9.2 4.4 6.6 3.4 5.4 2.6 C4.6 5.2 4.6 8.6 5.8 11.4 C7.4 10.2 9.5 9.5 12 9.4 Z"
          fill="#E2E8F0"
          fillOpacity="0.42"
          stroke="#F8FAFC"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M12 5.4 L15.6 4.6 L15.2 8.8 L12 8.4 Z"
          fill="#64748B"
          fillOpacity="0.7"
          stroke="#CBD5E1"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path d="M6 3.6 C5.4 5.8 5.5 8.2 6.3 10.2" stroke={color} strokeWidth="1.1" strokeLinecap="round" />
      </g>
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

// ==================== EXPANDED UNIQUE COMBAT & THEME SYMBOLS ====================

/** Iconic Covenant twin-pronged forked Energy Swords for Halo */
export function CrossedEnergySwordsIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Crossed Covenant Energy Swords Combat')}>
      {/* Sword 1 (angled top-right) */}
      <g transform="rotate(42 12 12)">
        {/* Outer plasma glow */}
        <path
          d="M9.6 18.2 C8.2 13.8 8.3 8.4 10.6 2.8 C10.4 7.8 10.8 11.4 11.4 15.8 M14.4 18.2 C15.8 13.8 15.7 8.4 13.4 2.8 C13.6 7.8 13.2 11.4 12.6 15.8"
          stroke="#38BDF8"
          strokeWidth="2.8"
          strokeOpacity="0.45"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Crisp twin curved energy prongs */}
        <path
          d="M9.7 18 C8.4 13.8 8.5 8.6 10.6 2.8 C10.5 7.8 10.9 11.5 11.4 15.8 Z"
          fill="#7DD3FC"
          fillOpacity="0.65"
          stroke="#E0F2FE"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <path
          d="M14.3 18 C15.6 13.8 15.5 8.6 13.4 2.8 C13.5 7.8 13.1 11.5 12.6 15.8 Z"
          fill="#7DD3FC"
          fillOpacity="0.65"
          stroke="#E0F2FE"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        {/* Covenant cross-grip hilt */}
        <rect x="9.1" y="16.5" width="5.8" height="2.4" rx="1" fill="#334155" stroke="#94A3B8" strokeWidth="1.1" />
        <line x1="10.4" y1="17.7" x2="13.6" y2="17.7" stroke="#38BDF8" strokeWidth="1.2" strokeLinecap="round" />
      </g>
      {/* Sword 2 (angled top-left) */}
      <g transform="rotate(-42 12 12)">
        <path
          d="M9.6 18.2 C8.2 13.8 8.3 8.4 10.6 2.8 C10.4 7.8 10.8 11.4 11.4 15.8 M14.4 18.2 C15.8 13.8 15.7 8.4 13.4 2.8 C13.6 7.8 13.2 11.4 12.6 15.8"
          stroke="#A855F7"
          strokeWidth="2.8"
          strokeOpacity="0.42"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M9.7 18 C8.4 13.8 8.5 8.6 10.6 2.8 C10.5 7.8 10.9 11.5 11.4 15.8 Z"
          fill="#67E8F9"
          fillOpacity="0.72"
          stroke="#FFFFFF"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <path
          d="M14.3 18 C15.6 13.8 15.5 8.6 13.4 2.8 C13.5 7.8 13.1 11.5 12.6 15.8 Z"
          fill="#67E8F9"
          fillOpacity="0.72"
          stroke="#FFFFFF"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <rect x="9.1" y="16.5" width="5.8" height="2.4" rx="1" fill="#1E293B" stroke="#CBD5E1" strokeWidth="1.1" />
        <line x1="10.4" y1="17.7" x2="13.6" y2="17.7" stroke="#C084FC" strokeWidth="1.2" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** Starfleet Type-II Phasers firing crossed beams */
export function CrossedPhasersIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Crossed Starfleet Phasers Combat')}>
      {/* Beam streaks */}
      <line x1="9.5" y1="10.5" x2="21" y2="4" stroke="#F97316" strokeWidth="2.6" strokeOpacity="0.45" strokeLinecap="round" />
      <line x1="9.5" y1="10.5" x2="21" y2="4" stroke="#FEF08A" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="14.5" y1="10.5" x2="3" y2="4" stroke="#38BDF8" strokeWidth="2.6" strokeOpacity="0.45" strokeLinecap="round" />
      <line x1="14.5" y1="10.5" x2="3" y2="4" stroke="#E0F2FE" strokeWidth="1.2" strokeLinecap="round" />
      {/* Left phaser */}
      <path d="M3.5 11.5 L10 9.5 L10.8 11.8 L6.8 13.2 L5.8 18.5 L3.6 18 Z" fill="#94A3B8" fillOpacity="0.45" stroke="#E2E8F0" strokeWidth="1.4" strokeLinejoin="round" />
      {/* Right phaser */}
      <path d="M20.5 11.5 L14 9.5 L13.2 11.8 L17.2 13.2 L18.2 18.5 L20.4 18 Z" fill="#94A3B8" fillOpacity="0.45" stroke="#E2E8F0" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

/** Medieval Knight Crossed Broadswords */
export function CrossedBroadswordsIcon({ className, colorA = '#E2E8F0', colorB = '#F59E0B' }: { className: string; colorA?: string; colorB?: string }) {
  return (
    <svg {...themeSvgProps(className, 'Crossed Knight Broadswords Combat')}>
      <g transform="rotate(42 12 12)">
        <path d="M12 2.2 L13.6 5.2 L13.2 15.2 L10.8 15.2 L10.4 5.2 Z" fill={colorA} fillOpacity="0.38" stroke={colorA} strokeWidth="1.35" strokeLinejoin="round" />
        <line x1="12" y1="5" x2="12" y2="14.5" stroke="#FFFFFF" strokeWidth="0.9" strokeOpacity="0.7" />
        <path d="M8.5 15.3 H15.5" stroke={colorB} strokeWidth="2.1" strokeLinecap="round" />
        <line x1="12" y1="15.8" x2="12" y2="20.2" stroke="#92400E" strokeWidth="2" strokeLinecap="round" />
        <circle cx="12" cy="20.8" r="1.3" fill={colorB} />
      </g>
      <g transform="rotate(-42 12 12)">
        <path d="M12 2.2 L13.6 5.2 L13.2 15.2 L10.8 15.2 L10.4 5.2 Z" fill={colorA} fillOpacity="0.48" stroke="#FFFFFF" strokeWidth="1.35" strokeLinejoin="round" />
        <path d="M8.5 15.3 H15.5" stroke={colorB} strokeWidth="2.1" strokeLinecap="round" />
        <line x1="12" y1="15.8" x2="12" y2="20.2" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
        <circle cx="12" cy="20.8" r="1.3" fill={colorB} />
      </g>
    </svg>
  );
}

/** Frontier Wild West Crossed Six-Shooter Revolvers */
export function CrossedRevolversIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Crossed Revolvers Combat')}>
      <g transform="rotate(-24 12 12)">
        <path d="M4 9.5 H19.5 V11.8 H12.5 L11.5 14 H9 L7.5 18.8 L4.8 18.2 L6.5 12.2 H4 Z" fill="#CBD5E1" fillOpacity="0.32" stroke="#F59E0B" strokeWidth="1.45" strokeLinejoin="round" />
        <rect x="8.5" y="9.8" width="3.5" height="2.6" rx="0.5" fill="#F59E0B" fillOpacity="0.5" />
      </g>
      <g transform="scale(-1,1) translate(-24,0) rotate(-24 12 12)">
        <path d="M4 9.5 H19.5 V11.8 H12.5 L11.5 14 H9 L7.5 18.8 L4.8 18.2 L6.5 12.2 H4 Z" fill="#CBD5E1" fillOpacity="0.32" stroke="#EF4444" strokeWidth="1.45" strokeLinejoin="round" />
        <rect x="8.5" y="9.8" width="3.5" height="2.6" rx="0.5" fill="#EF4444" fillOpacity="0.5" />
      </g>
    </svg>
  );
}

/** Sweeping Arabian Crossed Scimitars */
export function CrossedScimitarsIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Crossed Scimitars Combat')}>
      <path d="M5 19.5 L8.2 16.3 M6.8 14.5 L9.8 17.5" stroke="#FACC15" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M8.8 15.8 C13.8 13.8 18.2 9.8 20.2 3.4 C16.6 5.6 13.4 9.8 8.2 15 Z" fill="#FDE68A" fillOpacity="0.38" stroke="#F59E0B" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M19 19.5 L15.8 16.3 M17.2 14.5 L14.2 17.5" stroke="#FACC15" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M15.2 15.8 C10.2 13.8 5.8 9.8 3.8 3.4 C7.4 5.6 10.6 9.8 15.8 15 Z" fill="#E2E8F0" fillOpacity="0.38" stroke="#38BDF8" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

/** St. Patrick's Crossed Irish Shillelaghs with Shamrock */
export function CrossedShillelaghsIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Crossed Shillelaghs Combat')}>
      <path d="M5 19.5 L16.8 6.8" stroke="#B45309" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="17.8" cy="5.8" r="2.3" fill="#92400E" stroke="#F59E0B" strokeWidth="1.4" />
      <path d="M19 19.5 L7.2 6.8" stroke="#92400E" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="6.2" cy="5.8" r="2.3" fill="#B45309" stroke="#F59E0B" strokeWidth="1.4" />
      <circle cx="12" cy="11.2" r="1.7" fill="#22C55E" />
      <circle cx="10.4" cy="13.2" r="1.5" fill="#16A34A" />
      <circle cx="13.6" cy="13.2" r="1.5" fill="#16A34A" />
    </svg>
  );
}

/** Volcanic Crossed Molten Obsidian Blades */
export function MoltenBladesIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Crossed Molten Obsidian Blades Combat')}>
      <g transform="rotate(42 12 12)">
        <path d="M12 2.2 L14.2 6.5 L13.1 10 L14 14.5 L10 14.5 L10.9 10 L9.8 6.5 Z" fill="#1C1917" stroke="#F97316" strokeWidth="1.6" strokeLinejoin="round" />
        <line x1="12" y1="5.2" x2="12" y2="13.5" stroke="#FEF08A" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="12" y1="15" x2="12" y2="20.5" stroke="#EA580C" strokeWidth="2.2" strokeLinecap="round" />
      </g>
      <g transform="rotate(-42 12 12)">
        <path d="M12 2.2 L14.2 6.5 L13.1 10 L14 14.5 L10 14.5 L10.9 10 L9.8 6.5 Z" fill="#292524" stroke="#EF4444" strokeWidth="1.6" strokeLinejoin="round" />
        <line x1="12" y1="5.2" x2="12" y2="13.5" stroke="#FDE047" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="12" y1="15" x2="12" y2="20.5" stroke="#DC2626" strokeWidth="2.2" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** Elven Recurve Bow & Arrow */
export function ElvenBowIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Elven Recurve Bow Combat')}>
      <path d="M7.5 4 C14.5 5 17 9 17 12 C17 15 14.5 19 7.5 20" stroke="#FACC15" strokeWidth="2" strokeLinecap="round" />
      <path d="M7.5 4.2 L5.2 12 L7.5 19.8" stroke="#94A3B8" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="5.2" y1="12" x2="20.5" y2="12" stroke="#34D399" strokeWidth="1.8" strokeLinecap="round" />
      <polygon points="21.5,12 17.8,9.8 18.6,12 17.8,14.2" fill="#34D399" />
    </svg>
  );
}

/** X-Men Adamantium Triple Claws */
export function WolverineClawsIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Adamantium Claws Combat')}>
      <path d="M4 17.5 L15.5 3.5" stroke="#94A3B8" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M4 17.5 L15.5 3.5" stroke="#F8FAFC" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M7.5 19.5 L19 5.5" stroke="#38BDF8" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M7.5 19.5 L19 5.5" stroke="#FFFFFF" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M11 21 L21.2 8.8" stroke="#94A3B8" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M11 21 L21.2 8.8" stroke="#F8FAFC" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}

/** Green Lantern Emerald Construct Fist */
export function LanternConstructFistIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Emerald Construct Fist Combat')}>
      <circle cx="12" cy="12" r="9.5" stroke="#22C55E" strokeWidth="1.2" strokeDasharray="3 2.5" strokeOpacity="0.65" />
      <path
        d="M6.5 12 V8.8 a1.4 1.4 0 0 1 2.8 0 V8 a1.4 1.4 0 0 1 2.8 0 V8.4 a1.4 1.4 0 0 1 2.8 0 V9.4 a1.4 1.4 0 0 1 2.6 0.6 V14 c0 3.2-2.2 5.2-5.5 5.2 h-1.2 c-2.5 0-4.3-1.8-4.3-4.3 V12 Z"
        fill="#22C55E"
        fillOpacity="0.34"
        stroke="#4ADE80"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <path d="M6.8 12.6 h5.5" stroke="#BBF7D0" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** Matrix Bullet-Time Twin Pistols */
export function MatrixPistolsIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Matrix Twin Pistols Combat')}>
      {/* Glowing green bullet-time trails */}
      <line x1="16.5" y1="7" x2="21.5" y2="5" stroke="#22C55E" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="7.5" y1="7" x2="2.5" y2="5" stroke="#22C55E" strokeWidth="1.8" strokeLinecap="round" />
      {/* Left pistol aiming top-right */}
      <g transform="rotate(-18 8 13)">
        <path d="M4.5 9 H15.5 V12 H9.5 L8.2 17.5 H5.5 L6.8 12 H4.5 Z" fill="#1E293B" stroke="#4ADE80" strokeWidth="1.45" strokeLinejoin="round" />
      </g>
      {/* Right pistol aiming top-left */}
      <g transform="scale(-1,1) translate(-24,0) rotate(-18 8 13)">
        <path d="M4.5 9 H15.5 V12 H9.5 L8.2 17.5 H5.5 L6.8 12 H4.5 Z" fill="#1E293B" stroke="#86EFAC" strokeWidth="1.45" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

/** Sci-Fi / Cyberpunk Plasma Blaster Rifle */
export function PlasmaBlasterIcon({ className, color = '#22D3EE' }: { className: string; color?: string }) {
  return (
    <svg {...themeSvgProps(className, 'Plasma Blaster Combat')}>
      <path d="M3 13 L15 7.5 L16.5 10.5 L12.5 12.5 L11.5 16.5 L8.8 16.5 L9.5 13.8 L5 16 L3 13 Z" fill={color} fillOpacity="0.28" stroke={color} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M16.8 7.6 L21.5 5.4" stroke="#F472B6" strokeWidth="2.8" strokeOpacity="0.5" strokeLinecap="round" />
      <path d="M16.8 7.6 L21.5 5.4" stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="round" />
      <circle cx="10.2" cy="11.2" r="1.1" fill="#FDE047" />
    </svg>
  );
}

/** Godzilla Blazing Atomic Breath Burst */
export function AtomicBreathIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Atomic Breath Combat')}>
      <polygon points="3,14 21,5 18.5,11.5 21.5,14.5 17.5,16 19.5,20 3,15.5" fill="#38BDF8" fillOpacity="0.34" stroke="#38BDF8" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M3.5 14.5 L19 10.5" stroke="#E0F2FE" strokeWidth="2.1" strokeLinecap="round" />
      <circle cx="4.5" cy="14.5" r="2.2" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.2" />
    </svg>
  );
}

/** Iconic Red & White Tokyo Tower Spire */
export function TokyoTowerIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Tokyo Tower Event')}>
      <path d="M12 2.5 L7.5 21 M12 2.5 L16.5 21" stroke="#EF4444" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M9 14 H15 M10.2 9.5 H13.8 M6.2 21 H9.2 M14.8 21 H17.8" stroke="#F8FAFC" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M9.4 17.5 Q12 15 14.6 17.5" stroke="#EF4444" strokeWidth="1.6" fill="none" />
    </svg>
  );
}

/** Star Wars Orbital Battle Station */
export function DeathStarIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Orbital Station Event')}>
      <circle cx="12" cy="12" r="8.5" fill="#64748B" fillOpacity="0.28" stroke="#CBD5E1" strokeWidth="1.7" />
      <line x1="3.6" y1="12" x2="20.4" y2="12" stroke="#94A3B8" strokeWidth="1.7" />
      <circle cx="15" cy="8.2" r="2.4" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.4" />
      <circle cx="15" cy="8.2" r="0.7" fill="#22C55E" />
    </svg>
  );
}

/** Star Trek Classic Saucer Starship */
export function StarshipIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Starship Event')}>
      <ellipse cx="12" cy="7.5" rx="6.5" ry="3.8" fill="#38BDF8" fillOpacity="0.24" stroke="#E2E8F0" strokeWidth="1.6" />
      <line x1="12" y1="11.3" x2="12" y2="16.5" stroke="#CBD5E1" strokeWidth="1.8" />
      <path d="M12 15 L6.5 14 M12 15 L17.5 14" stroke="#94A3B8" strokeWidth="1.4" />
      <line x1="6.2" y1="12.5" x2="6.2" y2="20.5" stroke="#38BDF8" strokeWidth="2.1" strokeLinecap="round" />
      <line x1="17.8" y1="12.5" x2="17.8" y2="20.5" stroke="#38BDF8" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );
}

/** Halo Spartan Helmet with Gold Reflective Visor */
export function SpartanVisorIcon({ className, negative }: { className: string; negative?: boolean }) {
  const visor = negative ? '#EF4444' : '#F59E0B';
  return (
    <svg {...themeSvgProps(className, 'Spartan Helmet')}>
      <path d="M5.5 11.5 C5.5 6.8 8.2 4 12 4 C15.8 4 18.5 6.8 18.5 11.5 L17.5 18.5 L14.5 20 H9.5 L6.5 18.5 Z" fill="#3F6212" fillOpacity="0.4" stroke="#84CC16" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M7.3 10.5 H16.7 L15.5 14.5 L12 13.5 L8.5 14.5 Z" fill={visor} fillOpacity="0.82" stroke="#FEF08A" strokeWidth="1.1" strokeLinejoin="round" />
    </svg>
  );
}

/** Springfield Pink Frosted Donut with Sprinkles */
export function PinkDonutIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Springfield Pink Donut Supplies')}>
      <circle cx="12" cy="12" r="8.5" fill="#F59E0B" fillOpacity="0.32" stroke="#D97706" strokeWidth="1.6" />
      <path d="M5 11.5 C5.2 7 8.2 4.5 12 4.5 C15.8 4.5 18.8 7 19 11.5 C17.8 13.2 16 12.2 15 13.8 C13.5 12.8 10.5 12.8 9 13.8 C8 12.2 6.2 13.2 5 11.5 Z" fill="#F472B6" fillOpacity="0.78" stroke="#EC4899" strokeWidth="1.2" />
      <circle cx="12" cy="12" r="2.7" fill="#0F1419" stroke="#D97706" strokeWidth="1.3" />
      <line x1="8.2" y1="7.5" x2="9.4" y2="8.4" stroke="#FACC15" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="14.6" y1="7.2" x2="15.8" y2="8.2" stroke="#38BDF8" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="11.6" y1="6.4" x2="12.8" y2="6.4" stroke="#4ADE80" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

/** Springfield Nuclear Cooling Tower */
export function CoolingTowerIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Nuclear Cooling Tower Event')}>
      <path d="M6.5 20.5 C8.2 15 8.6 11 8 8.5 H16 C15.4 11 15.8 15 17.5 20.5 Z" fill="#94A3B8" fillOpacity="0.35" stroke="#CBD5E1" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M9.5 6.2 C9.5 4.2 11.5 3.2 13.5 4 C15.2 3.2 17.2 4.5 16.5 6.2" stroke="#E2E8F0" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="12" cy="15.2" r="2.1" fill="#A3E635" fillOpacity="0.75" stroke="#4ADE80" strokeWidth="1.1" />
    </svg>
  );
}

/** Springfield Three-Eyed Fish (Blinky) */
export function ThreeEyedFishIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Three-Eyed Fish Wildlife')}>
      <path d="M6.5 12 C8.5 7.5 14 7 18.5 12 C14 17 8.5 16.5 6.5 12 Z" fill="#FB923C" fillOpacity="0.45" stroke="#F97316" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M6.5 12 L3 8.8 V15.2 Z" fill="#F97316" fillOpacity="0.55" stroke="#F97316" strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="12.2" cy="10.4" r="1.2" fill="#FFFFFF" />
      <circle cx="14.3" cy="10.2" r="1.2" fill="#FFFFFF" />
      <circle cx="16.2" cy="11.2" r="1.2" fill="#FFFFFF" />
      <circle cx="12.4" cy="10.4" r="0.45" fill="#0F172A" />
      <circle cx="14.5" cy="10.2" r="0.45" fill="#0F172A" />
      <circle cx="16.4" cy="11.2" r="0.45" fill="#0F172A" />
    </svg>
  );
}

/** Springfield Cartoon Mallet & Slingshot Combat */
export function CartoonMalletIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Cartoon Mallet & Slingshot Combat')}>
      {/* Wooden mallet */}
      <line x1="6" y1="19.5" x2="15.5" y2="9.5" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="11.5" y="4.2" width="8.5" height="4.8" rx="1.2" transform="rotate(42 15.8 6.6)" fill="#EF4444" fillOpacity="0.55" stroke="#FACC15" strokeWidth="1.5" />
      {/* Classic Y-slingshot */}
      <path d="M18 19.5 L14.5 14.5 M14.5 14.5 L11.5 10.5 M14.5 14.5 L18.5 10.5" stroke="#D97706" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M11.8 10.8 Q15 12.2 18.2 10.8" stroke="#38BDF8" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

/** Zombie Apocalypse Crossed Barbed-Wire Bats */
export function BarbedBatIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Barbed Bats Combat')}>
      <path d="M4.8 19.2 L16.2 5.8 C17.4 4.5 19.2 6.2 18 7.5 L6.5 19.8 Z" fill="#B45309" fillOpacity="0.45" stroke="#F59E0B" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M19.2 19.2 L7.8 5.8 C6.6 4.5 4.8 6.2 6 7.5 L17.5 19.8 Z" fill="#92400E" fillOpacity="0.45" stroke="#EF4444" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M14.5 6.5 L17.5 9.2 M6.5 9.2 L9.5 6.5" stroke="#CBD5E1" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** Biohazard Trefoil Symbol */
export function BiohazardIcon({ className, color = '#A3E635' }: { className: string; color?: string }) {
  return (
    <svg {...themeSvgProps(className, 'Biohazard Event')}>
      <circle cx="12" cy="12" r="2.2" stroke={color} strokeWidth="1.6" />
      <path d="M9.2 8.2 A4.2 4.2 0 1 1 14.8 8.2" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M16.2 11.6 A4.2 4.2 0 1 1 13.5 17.2" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M10.5 17.2 A4.2 4.2 0 1 1 7.8 11.6" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** Mad Max Guzzoline Jerrycan */
export function GasCanIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Fuel Canister Supplies')}>
      <path d="M6.5 7.5 L9.5 4.5 H17.5 V19.5 H6.5 Z" fill="#DC2626" fillOpacity="0.32" stroke="#EF4444" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M10.5 7 H15" stroke="#FACC15" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M9.5 10.5 L14.5 16.5 M14.5 10.5 L9.5 16.5" stroke="#FCA5A5" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** Mad Max Flaming Spiked Wheel */
export function FlamingWheelIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Wasteland Flaming Wheel')}>
      <circle cx="12" cy="13" r="6.5" fill="#F97316" fillOpacity="0.22" stroke="#F97316" strokeWidth="2" />
      <circle cx="12" cy="13" r="2.2" fill="#FACC15" />
      <path d="M12 6.5 V10.8 M6.5 15.8 L10 14 M17.5 15.8 L14 14" stroke="#FDBA74" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M9.5 5.2 C10.5 2.8 12.2 2.2 12.4 4.5 C13.8 2.8 15.2 3.8 14.5 5.5" stroke="#FACC15" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** Sinking Ocean Liner Iceberg */
export function IcebergIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Iceberg Hazard')}>
      <polygon points="4.5,13 9,5.5 13,8.5 16,4 19.5,13" fill="#E0F2FE" fillOpacity="0.5" stroke="#BAE6FD" strokeWidth="1.5" strokeLinejoin="round" />
      <polygon points="5.5,13 18.5,13 16.5,20.5 11.5,18.5 7.5,20" fill="#0284C7" fillOpacity="0.35" stroke="#38BDF8" strokeWidth="1.4" strokeLinejoin="round" />
      <line x1="2.5" y1="13" x2="21.5" y2="13" stroke="#7DD3FC" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

/** Nautical Red & White Lifebuoy */
export function LifebuoyIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Nautical Lifebuoy')}>
      <circle cx="12" cy="12" r="8" stroke="#E2E8F0" strokeWidth="2.4" />
      <circle cx="12" cy="12" r="4" stroke="#94A3B8" strokeWidth="1.3" />
      <path d="M10.2 4.3 H13.8 M10.2 19.7 H13.8 M4.3 10.2 V13.8 M19.7 10.2 V13.8" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

/** Crossed Whaling Harpoons */
export function CrossedHarpoonsIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Crossed Harpoons Combat')}>
      <g transform="rotate(42 12 12)">
        <line x1="12" y1="3" x2="12" y2="21" stroke="#38BDF8" strokeWidth="1.9" strokeLinecap="round" />
        <path d="M12 2.4 L15.2 7.5 L12 6.2 L8.8 7.5 Z" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="1" strokeLinejoin="round" />
      </g>
      <g transform="rotate(-42 12 12)">
        <line x1="12" y1="3" x2="12" y2="21" stroke="#F87171" strokeWidth="1.9" strokeLinecap="round" />
        <path d="M12 2.4 L15.2 7.5 L12 6.2 L8.8 7.5 Z" fill="#EF4444" stroke="#FECACA" strokeWidth="1" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

/** Ancient Greece Parthenon Marble Columns */
export function TempleColumnsIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Greek Temple Event')}>
      <polygon points="3,9 12,3.5 21,9" fill="#FACC15" fillOpacity="0.26" stroke="#FACC15" strokeWidth="1.6" strokeLinejoin="round" />
      <line x1="6.5" y1="9.5" x2="6.5" y2="18.5" stroke="#E2E8F0" strokeWidth="2" strokeLinecap="round" />
      <line x1="12" y1="9.5" x2="12" y2="18.5" stroke="#E2E8F0" strokeWidth="2" strokeLinecap="round" />
      <line x1="17.5" y1="9.5" x2="17.5" y2="18.5" stroke="#E2E8F0" strokeWidth="2" strokeLinecap="round" />
      <line x1="3.5" y1="19.5" x2="20.5" y2="19.5" stroke="#FACC15" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}

/** Ancient Greece Spartan Shield & Crossed Spears */
export function HopliteShieldSpearsIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Spartan Shield & Spears Combat')}>
      <line x1="4" y1="20" x2="20" y2="4" stroke="#CBD5E1" strokeWidth="1.9" strokeLinecap="round" />
      <line x1="20" y1="20" x2="4" y2="4" stroke="#CBD5E1" strokeWidth="1.9" strokeLinecap="round" />
      <circle cx="12" cy="12" r="5.6" fill="#B45309" fillOpacity="0.65" stroke="#FACC15" strokeWidth="1.7" />
      <path d="M9.6 15 L12 8.8 L14.4 15" stroke="#FEF08A" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Lovecraft Coiling Eldritch Tentacle */
export function EldritchTentacleIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Eldritch Tentacle Combat')}>
      <path
        d="M5 20 C6 13.5 9.5 11.5 13 10.5 C16.8 9.4 18.8 6.5 16.5 4.2 C14.5 2.5 11.2 4.5 12.2 7 C13 8.8 15 8.2 15.2 6.8"
        stroke="#A855F7"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="9.2" cy="15.2" r="1.1" fill="#34D399" />
      <circle cx="11.5" cy="12.6" r="1" fill="#34D399" />
      <circle cx="14.5" cy="10.4" r="0.9" fill="#34D399" />
    </svg>
  );
}

/** Arabian Nights Golden Genie Magic Lamp */
export function MagicLampIcon({ className, negative }: { className: string; negative?: boolean }) {
  const smoke = negative ? '#EF4444' : '#2DD4BF';
  return (
    <svg {...themeSvgProps(className, 'Arabian Magic Lamp')}>
      <path d="M4 13.5 L8.5 12.5 C10 10.5 14 10.5 15.5 12.5 L19.5 11 C18.5 16 15.5 17.5 11.5 17.5 C8 17.5 5.5 16 4 13.5 Z" fill="#F59E0B" fillOpacity="0.35" stroke="#FACC15" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M9.5 19.5 H14.5" stroke="#FACC15" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M18.8 9.5 C19.8 7 16.5 6.5 17.5 4" stroke={smoke} strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

/** Jurassic Prehistoric Amber Fossil */
export function AmberFossilIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Jurassic Amber Fossil')}>
      <path d="M12 3 C16.8 3.5 19.5 7.8 18.8 13.2 C18.2 17.8 15.2 20.8 12 20.8 C8.8 20.8 5.8 17.8 5.2 13.2 C4.5 7.8 7.2 3.5 12 3 Z" fill="#F59E0B" fillOpacity="0.38" stroke="#FACC15" strokeWidth="1.7" />
      <path d="M9.5 11.5 L14.5 11.5 M12 8.8 V15.2 M10 9.5 L14 14 M14 9.5 L10 14" stroke="#78350F" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/** Jurassic T-Rex Fossil Skull */
export function TrexSkullIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Tyrannosaur Skull Victor')}>
      <path d="M4.5 9.5 C4.5 6.5 8 4.5 13 5 L20 7.2 L19.2 12.2 H13.5 L16 16.5 L11 18.2 L6.5 15.5 Z" fill="#FDE68A" fillOpacity="0.32" stroke="#FACC15" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="10.2" cy="8.8" r="1.4" fill="#0F172A" />
      <path d="M14.5 12.2 V14.2 M17.2 12.2 V14.2" stroke="#FDE68A" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

/** Bioluminescent Mushroom Toadstool */
export function GlowingMushroomIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Glowing Mushroom')}>
      <path d="M4 13 C4 7.5 7.5 4.5 12 4.5 C16.5 4.5 20 7.5 20 13 H4 Z" fill="#C084FC" fillOpacity="0.34" stroke="#C084FC" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M9.5 13 V19.5 H14.5 V13" fill="#2DD4BF" fillOpacity="0.22" stroke="#5EEAD4" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="9.2" cy="8.8" r="1.2" fill="#FEF08A" />
      <circle cx="14.5" cy="9.5" r="1.4" fill="#FEF08A" />
    </svg>
  );
}

/** Fairytale Swamp Onion */
export function SwampOnionIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Swamp Onion')}>
      <path d="M12 7 C7 8.5 5.5 12.5 6.5 16.2 C7.5 19.2 9.8 20.5 12 20.5 C14.2 20.5 16.5 19.2 17.5 16.2 C18.5 12.5 17 8.5 12 7 Z" fill="#A3E635" fillOpacity="0.28" stroke="#84CC16" strokeWidth="1.7" />
      <path d="M12 7 C10.8 5 10.5 3.8 11.2 3 M12 7 C13.2 5 13.8 3.8 13.2 3" stroke="#4ADE80" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M9.5 10 C8.5 13 8.8 16.5 10.5 19 M14.5 10 C15.5 13 15.2 16.5 13.5 19" stroke="#BEF264" strokeWidth="1.1" strokeOpacity="0.7" />
    </svg>
  );
}

/** Giant Insect Hive Honeycomb */
export function HoneycombHexIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Insect Hive Honeycomb')}>
      <polygon points="8.5,5 12,7 12,11 8.5,13 5,11 5,7" fill="#F59E0B" fillOpacity="0.32" stroke="#FACC15" strokeWidth="1.5" strokeLinejoin="round" />
      <polygon points="15.5,5 19,7 19,11 15.5,13 12,11 12,7" fill="#F59E0B" fillOpacity="0.22" stroke="#FACC15" strokeWidth="1.5" strokeLinejoin="round" />
      <polygon points="12,11 15.5,13 15.5,17 12,19 8.5,17 8.5,13" fill="#EA580C" fillOpacity="0.32" stroke="#F59E0B" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

/** Giant Insect Chitin Mandibles */
export function InsectMandiblesIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Insect Mandibles Combat')}>
      <path d="M7.5 19.5 C4.5 14 5.2 7.5 10.5 4.2 C8.5 8 8.8 12.5 10.5 16.5" fill="#A3E635" fillOpacity="0.34" stroke="#84CC16" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M16.5 19.5 C19.5 14 18.8 7.5 13.5 4.2 C15.5 8 15.2 12.5 13.5 16.5" fill="#A3E635" fillOpacity="0.34" stroke="#EF4444" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M8.8 9.5 L10.6 10.2 M15.2 9.5 L13.4 10.2" stroke="#FEF08A" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

/** Candyland Swirled Lollipop */
export function LollipopIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Swirl Lollipop Supplies')}>
      <line x1="12" y1="15.5" x2="12" y2="21" stroke="#E2E8F0" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="9.5" r="6" fill="#F472B6" fillOpacity="0.35" stroke="#EC4899" strokeWidth="1.7" />
      <path d="M12 9.5 C12 7.8 14 7.5 14.5 9.2 C15 11.2 12.8 12.8 10.8 12 C8.8 11.2 8.8 7.5 11.2 6.2" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** Arctic Station / The Thing Flamethrower Flame Burst */
export function FlamethrowerIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Flamethrower Combat')}>
      <path d="M3 16 L8.5 12.5 L10 15 L4.5 18.5 Z" fill="#94A3B8" stroke="#CBD5E1" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M9.8 13 C12.5 9 16 7 20.5 6 C19.2 10 17.5 12.5 19.5 14.5 C16.2 15.8 13 15.8 10.5 14.8 Z" fill="#F97316" fillOpacity="0.52" stroke="#FACC15" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

/** Victorian London Street Gaslamp */
export function GasLampIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Victorian Gaslamp')}>
      <path d="M8 7 L12 4 L16 7 L14.8 14 H9.2 Z" fill="#F59E0B" fillOpacity="0.28" stroke="#FACC15" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="12" cy="10.2" r="1.6" fill="#FEF08A" />
      <line x1="12" y1="14" x2="12" y2="20.5" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
      <line x1="9" y1="20.5" x2="15" y2="20.5" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** Renaissance / Fencing Crossed Rapiers with Swept Basket Hilts */
export function CrossedRapiersIcon({ className, colorA = '#38BDF8', colorB = '#F472B6' }: { className: string; colorA?: string; colorB?: string }) {
  return (
    <svg {...themeSvgProps(className, 'Crossed Rapiers Combat')}>
      {/* Rapier 1 */}
      <line x1="7.5" y1="16.5" x2="19.6" y2="4.4" stroke={colorA} strokeWidth="1.85" strokeLinecap="round" />
      <line x1="4.4" y1="19.6" x2="7.5" y2="16.5" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="4.1" cy="19.9" r="1.1" fill="#FACC15" />
      <path d="M5.6 13.8 C7.8 12.6 11.4 16.2 10.2 18.4 C8.8 18.9 6.6 16.8 5.6 13.8 Z" fill="#FACC15" fillOpacity="0.24" stroke="#FACC15" strokeWidth="1.35" strokeLinejoin="round" />
      {/* Rapier 2 */}
      <line x1="16.5" y1="16.5" x2="4.4" y2="4.4" stroke={colorB} strokeWidth="1.85" strokeLinecap="round" />
      <line x1="19.6" y1="19.6" x2="16.5" y2="16.5" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="19.9" cy="19.9" r="1.1" fill="#FACC15" />
      <path d="M18.4 13.8 C16.2 12.6 12.6 16.2 13.8 18.4 C15.2 18.9 17.4 16.8 18.4 13.8 Z" fill="#FACC15" fillOpacity="0.24" stroke="#FACC15" strokeWidth="1.35" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="1.2" fill="#FFFFFF" fillOpacity="0.85" />
    </svg>
  );
}

/** Mesoamerica Aztec Obsidian Macuahuitl */
export function ObsidianClubIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Obsidian Macuahuitl Combat')}>
      <g transform="rotate(40 12 12)">
        <rect x="10.2" y="4" width="3.6" height="11.5" rx="1" fill="#B45309" stroke="#F59E0B" strokeWidth="1.4" />
        <line x1="12" y1="15.5" x2="12" y2="20.8" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
        <path d="M8.5 6.2 H10.2 M8.5 9.5 H10.2 M8.5 12.8 H10.2 M13.8 6.2 H15.5 M13.8 9.5 H15.5 M13.8 12.8 H15.5" stroke="#E2E8F0" strokeWidth="1.8" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** Monster Tamer League Gym Badge */
export function GymBadgeIcon({ className, negative }: { className: string; negative?: boolean }) {
  const color = negative ? '#EF4444' : '#38BDF8';
  return (
    <svg {...themeSvgProps(className, 'League Gym Badge')}>
      <polygon points="12,3 19.5,8.5 16.8,19.5 7.2,19.5 4.5,8.5" fill={color} fillOpacity="0.26" stroke="#FACC15" strokeWidth="1.6" strokeLinejoin="round" />
      <polygon points="12,7 14.8,11.5 12,16 9.2,11.5" fill="#FACC15" fillOpacity="0.7" />
    </svg>
  );
}

/** Electric Clash Bolt (Monster Tamer) */
export function ThunderBoltIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Electric Clash Combat')}>
      <polygon points="13.5,2.5 5.5,13 11.5,13 10,21.5 18.5,10.5 12.5,10.5" fill="#FACC15" fillOpacity="0.45" stroke="#FACC15" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

/** Wild West Saguaro Cactus */
export function CactusIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Desert Cactus Event')}>
      <path d="M12 4.5 V20.5 M12 13 H8.2 V8.8 M12 10.5 H15.8 V7.2" stroke="#22C55E" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="6" y1="20.5" x2="18" y2="20.5" stroke="#F59E0B" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** Infernal Obsidian & Ember Crown */
export function HellfireCrownIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Infernal Iron Crown Victor')}>
      <path d="M4 18.5 L5.5 7.5 L9.5 12 L12 4.5 L14.5 12 L18.5 7.5 L20 18.5 Z" fill="#DC2626" fillOpacity="0.35" stroke="#F97316" strokeWidth="1.7" strokeLinejoin="round" />
      <circle cx="12" cy="14" r="1.6" fill="#FACC15" />
    </svg>
  );
}

/** Alcatraz / Prison Crossed Tactical Riot Batons */
export function CrossedRiotBatonsIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Crossed Riot Batons Combat')}>
      <g transform="rotate(42 12 12)">
        <rect x="10.8" y="3" width="2.4" height="17.8" rx="1.1" fill="#64748B" fillOpacity="0.55" stroke="#CBD5E1" strokeWidth="1.35" />
        <line x1="13.2" y1="15.2" x2="16.8" y2="15.2" stroke="#EF4444" strokeWidth="2.1" strokeLinecap="round" />
        <line x1="10.8" y1="6.4" x2="13.2" y2="6.4" stroke="#F8FAFC" strokeWidth="1.1" />
      </g>
      <g transform="rotate(-42 12 12)">
        <rect x="10.8" y="3" width="2.4" height="17.8" rx="1.1" fill="#475569" fillOpacity="0.65" stroke="#94A3B8" strokeWidth="1.35" />
        <line x1="10.8" y1="15.2" x2="7.2" y2="15.2" stroke="#F59E0B" strokeWidth="2.1" strokeLinecap="round" />
        <line x1="10.8" y1="6.4" x2="13.2" y2="6.4" stroke="#F8FAFC" strokeWidth="1.1" />
      </g>
    </svg>
  );
}

/** Mad Max Wasteland Crossed Explosive Thunderpoons */
export function CrossedThunderpoonsIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Crossed Thunderpoons Combat')}>
      <g transform="rotate(42 12 12)">
        <line x1="12" y1="7.2" x2="12" y2="21" stroke="#94A3B8" strokeWidth="1.9" strokeLinecap="round" />
        <polygon points="12,2.2 14.8,7.8 12,6.6 9.2,7.8" fill="#F97316" stroke="#FACC15" strokeWidth="1.25" strokeLinejoin="round" />
        <path d="M9.6 9.2 L12 7.4 L14.4 9.2" stroke="#EF4444" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform="rotate(-42 12 12)">
        <line x1="12" y1="7.2" x2="12" y2="21" stroke="#CBD5E1" strokeWidth="1.9" strokeLinecap="round" />
        <polygon points="12,2.2 14.8,7.8 12,6.6 9.2,7.8" fill="#EF4444" stroke="#FDE047" strokeWidth="1.25" strokeLinejoin="round" />
        <path d="M9.6 9.2 L12 7.4 L14.4 9.2" stroke="#F97316" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

/** Fallout Wasteland Crossed Vault AER9 Laser Rifles */
export function CrossedLaserRiflesIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Crossed Vault Laser Rifles Combat')}>
      <g transform="rotate(-40 12 12)">
        <path d="M2.6 10.6 L6.8 11.2 V13.5 L2.6 14.2 Z" fill="#64748B" stroke="#CBD5E1" strokeWidth="1.2" strokeLinejoin="round" />
        <rect x="6.8" y="9.8" width="8.6" height="3.9" rx="0.7" fill="#3F6212" fillOpacity="0.65" stroke="#A3E635" strokeWidth="1.25" />
        <rect x="8.6" y="10.7" width="3.2" height="2" rx="0.3" fill="#FACC15" />
        <line x1="15.4" y1="11.7" x2="21.2" y2="11.7" stroke="#A3E635" strokeWidth="2.1" strokeLinecap="round" />
        <circle cx="21.4" cy="11.7" r="1.2" fill="#EF4444" />
      </g>
      <g transform="translate(24 0) scale(-1 1) rotate(-40 12 12)">
        <path d="M2.6 10.6 L6.8 11.2 V13.5 L2.6 14.2 Z" fill="#64748B" stroke="#CBD5E1" strokeWidth="1.2" strokeLinejoin="round" />
        <rect x="6.8" y="9.8" width="8.6" height="3.9" rx="0.7" fill="#713F12" fillOpacity="0.65" stroke="#FACC15" strokeWidth="1.25" />
        <rect x="8.6" y="10.7" width="3.2" height="2" rx="0.3" fill="#A3E635" />
        <line x1="15.4" y1="11.7" x2="21.2" y2="11.7" stroke="#FACC15" strokeWidth="2.1" strokeLinecap="round" />
        <circle cx="21.4" cy="11.7" r="1.2" fill="#EF4444" />
      </g>
    </svg>
  );
}

/** Steampunk / Sky Armada Crossed Brass Flintlock Blunderbusses */
export function CrossedBrassFlintlocksIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Crossed Brass Blunderbusses Combat')}>
      <g transform="rotate(-40 12 12)">
        <path d="M2.4 13.8 C4 12.2 6.2 12.2 8.2 12.6 L13.8 12.4 V10.6 L8.2 10.7 C5.8 10.7 3.6 11.4 2.4 13.8 Z" fill="#92400E" fillOpacity="0.7" stroke="#D97706" strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M13.6 10.6 L19.8 10.2 L21.4 9.1 V14.1 L19.8 13 L13.6 12.6 Z" fill="#D99B26" fillOpacity="0.45" stroke="#FACC15" strokeWidth="1.3" strokeLinejoin="round" />
        <circle cx="11" cy="10.2" r="1.1" fill="#5EEAD4" />
      </g>
      <g transform="translate(24 0) scale(-1 1) rotate(-40 12 12)">
        <path d="M2.4 13.8 C4 12.2 6.2 12.2 8.2 12.6 L13.8 12.4 V10.6 L8.2 10.7 C5.8 10.7 3.6 11.4 2.4 13.8 Z" fill="#92400E" fillOpacity="0.7" stroke="#D97706" strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M13.6 10.6 L19.8 10.2 L21.4 9.1 V14.1 L19.8 13 L13.6 12.6 Z" fill="#0EA5E9" fillOpacity="0.32" stroke="#5EEAD4" strokeWidth="1.3" strokeLinejoin="round" />
        <circle cx="11" cy="10.2" r="1.1" fill="#FACC15" />
      </g>
    </svg>
  );
}

/** Dragonspire Aerie Sweeping Dragon Wings & Blazing Fireball Combat */
export function DragonFlameWingsIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Dragon-Riding Aerial Combat')}>
      <path
        d="M11.2 13.5 C8.5 9.2 5.4 6.4 2.3 5.2 C3.5 9.4 4.1 13.2 5.8 16.4 C7.1 14.8 8.9 14.3 10.8 15.2 Z"
        fill="#EA580C"
        fillOpacity="0.36"
        stroke="#F59E0B"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M12.8 13.5 C15.5 9.2 18.6 6.4 21.7 5.2 C20.5 9.4 19.9 13.2 18.2 16.4 C16.9 14.8 15.1 14.3 13.2 15.2 Z"
        fill="#DC2626"
        fillOpacity="0.36"
        stroke="#FB923C"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M12 4.2 C13.9 7.2 15.4 9.6 15.4 13.2 C15.4 16.2 13.9 19 12 20.5 C10.1 19 8.6 16.2 8.6 13.2 C8.6 9.6 10.1 7.2 12 4.2 Z"
        fill="#F59E0B"
        fillOpacity="0.52"
        stroke="#FDE047"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path
        d="M12 9.4 C13.1 11.4 13.6 13 13.6 14.6 C13.6 16.1 12.9 17.2 12 18 C11.1 17.2 10.4 16.1 10.4 14.6 C10.4 13 10.9 11.4 12 9.4 Z"
        fill="#FEF08A"
      />
    </svg>
  );
}

/** Dragonspire Aerie Volcanic Scaled Dragon Egg */
export function DragonEggIcon({ className }: { className: string }) {
  return (
    <svg {...themeSvgProps(className, 'Dragon Hatchery Egg Supplies')}>
      <path
        d="M12 3.2 C8.2 4.2 6.2 9.2 6.2 13.8 C6.2 18.1 8.8 20.8 12 20.8 C15.2 20.8 17.8 18.1 17.8 13.8 C17.8 9.2 15.8 4.2 12 3.2 Z"
        fill="#EA580C"
        fillOpacity="0.26"
        stroke="#F59E0B"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 11.2 L10.6 13 L12.4 11.2 L14.4 13.2 L16 11.4"
        stroke="#FDE047"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.4 15.8 L12 17.5 L14.6 15.8"
        stroke="#FB923C"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}



