import React from 'react';
import {
  AlertTriangle,
  CloudLightning,
  Crown,
  Flame,
  Heart,
  HeartPulse,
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
import {
  AcornIcon,
  AirshipIcon,
  AmberFossilIcon,
  AnchorIcon,
  AnkhIcon,
  AtomicBreathIcon,
  BarbedBatIcon,
  BatarangIcon,
  BatSignalIcon,
  BidentSpearIcon,
  BiohazardIcon,
  CactusIcon,
  CaptureOrbIcon,
  CartoonMalletIcon,
  CathedralCandleIcon,
  CoconutDrinkIcon,
  CompassRoseIcon,
  ConfettiPopperIcon,
  CoolingTowerIcon,
  CoralShellIcon,
  CornucopiaHornIcon,
  CrossedAxesIcon,
  CrossedBrassFlintlocksIcon,
  CrossedBroadswordsIcon,
  CrossedCutlassesIcon,
  CrossedEnergySwordsIcon,
  CrossedHarpoonsIcon,
  CrossedKatanasIcon,
  CrossedLaserRiflesIcon,
  CrossedPencilsIcon,
  CrossedPhasersIcon,
  CrossedRapiersIcon,
  CrossedRevolversIcon,
  CrossedRiflesIcon,
  CrossedRiotBatonsIcon,
  CrossedScimitarsIcon,
  CrossedShillelaghsIcon,
  CrossedThunderpoonsIcon,
  CrosshairTargetIcon,
  CrtMonitorIcon,
  CrystalBallIcon,
  DeathStarIcon,
  DinoClawIcon,
  DiscoBallIcon,
  DorsalFinIcon,
  DragonCrestIcon,
  DragonEggIcon,
  DragonFlameWingsIcon,
  EasterBasketIcon,
  EldritchTentacleIcon,
  ElvenBowIcon,
  ElvenLeafIcon,
  EyeOfSauronIcon,
  FlamethrowerIcon,
  FlamingWheelIcon,
  FloppyDiskIcon,
  FluorescentLightIcon,
  GasCanIcon,
  GasLampIcon,
  GlassOrbIcon,
  GlowingMushroomIcon,
  GreatWaveIcon,
  GreekHelmIcon,
  GymBadgeIcon,
  HaloRingIcon,
  HeadphonesIcon,
  HellfireCrownIcon,
  HeroMaskIcon,
  HoneycombHexIcon,
  HopliteShieldSpearsIcon,
  HorseshoeIcon,
  HourglassIcon,
  IcebergIcon,
  InsectMandiblesIcon,
  LanternConstructFistIcon,
  LaurelWreathIcon,
  LeprechaunHatIcon,
  LibertyBellIcon,
  LibertyTorchIcon,
  LifebuoyIcon,
  LollipopIcon,
  MagicLampIcon,
  ManilaFolderIcon,
  MasterSwordIcon,
  MatrixPistolsIcon,
  MedkitCrossIcon,
  MockingjayPinIcon,
  MoltenBladesIcon,
  NavalMineIcon,
  NotebookPageIcon,
  ObsidianClubIcon,
  OneRingIcon,
  PalmTreeIcon,
  PaperPlaneIcon,
  PatriotShieldIcon,
  PetriDishIcon,
  PinkDonutIcon,
  PixelCrownIcon,
  PixelHeartIcon,
  PlasmaBlasterIcon,
  PlayingCardSpadeIcon,
  PowerRingIcon,
  PrismDiamondIcon,
  PrisonBarsIcon,
  PyramidIcon,
  QuillPenIcon,
  RadiationIcon,
  RainbowArcIcon,
  RecCameraIcon,
  RedactedStampIcon,
  RedBluePillIcon,
  RetroCursorIcon,
  RoseBlossomIcon,
  RoseWindowIcon,
  SakuraBlossomIcon,
  SandwormIcon,
  SheriffStarIcon,
  SparklerIcon,
  SpartanVisorIcon,
  SpiderMaskIcon,
  SpiderWebIcon,
  SpringTulipIcon,
  StarfleetDeltaIcon,
  StarshipIcon,
  SunBurstVictorIcon,
  SwampOnionIcon,
  TempleColumnsIcon,
  ThreeEyedFishIcon,
  ThunderBoltIcon,
  TiaraCrownIcon,
  TokyoTowerIcon,
  ToriiGateIcon,
  TrexSkullIcon,
  TriforceIcon,
  TropicalHibiscusIcon,
  VaultGearIcon,
  VhsTapeIcon,
  VikingHelmIcon,
  WaterDropletIcon,
  WitchHatIcon,
  WizardWandIcon,
  WolverineClawsIcon,
  XCrestIcon,
} from './ThemeSymbolIcons';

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

// ==================== CHARACTER DEVELOPMENT SYMBOLS ====================
function CharacterEvolutionIcon({ className, color = '#2DD4BF' }: { className: string; color?: string }) {
  return (
    <svg {...svgProps(className, 'Character Development')}>
      <path
        d="M12 2.5 19.5 12 12 21.5 4.5 12 12 2.5Z"
        fill={color}
        fillOpacity="0.16"
        stroke={color}
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M12 6.8v7.4M8.8 10.2 12 6.8l3.2 3.4"
        stroke="#FACC15"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="17.2" r="1.4" fill={color} />
    </svg>
  );
}

function KyberForceIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Force Awakening & Alignment')}>
      <path
        d="M12 2.5 16.2 9.2 14.5 21.5 12 19 9.5 21.5 7.8 9.2 12 2.5Z"
        fill="#38BDF8"
        fillOpacity="0.22"
        stroke="#38BDF8"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <path d="M12 2.5v16.5" stroke="#F87171" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M4 12h3M17 12h3" stroke="#C084FC" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function EvolutionHelixIcon({ className, colorA = '#2DD4BF', colorB = '#F472B6' }: { className: string; colorA?: string; colorB?: string }) {
  return (
    <svg {...svgProps(className, 'Evolution Character Development')}>
      <path d="M7 3c0 5 10 5 10 9s-10 4-10 9" stroke={colorA} strokeWidth="1.9" strokeLinecap="round" />
      <path d="M17 3c0 5-10 5-10 9s10 4 10 9" stroke={colorB} strokeWidth="1.9" strokeLinecap="round" />
      <path d="M8.5 6.5h7M9 12h6M8.5 17.5h7" stroke="#FACC15" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function LevelUpStarIcon({ className, color = '#FACC15' }: { className: string; color?: string }) {
  return (
    <svg {...svgProps(className, 'Level-Up Trait Perk')}>
      <path
        d="M12 3v9M8.5 6.5 12 3l3.5 3.5"
        stroke={color}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 11.5l1.6 3.2 3.5.5-2.5 2.4.6 3.5-3.2-1.7-3.2 1.7.6-3.5-2.5-2.4 3.5-.5 1.6-3.2Z"
        fill={color}
        fillOpacity="0.25"
        stroke={color}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ComicOriginIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Comic Alignment Arc')}>
      <path
        d="M12 2.8 14.6 7.4 19.8 6.5 17.8 11.4 21.5 15 16.2 16.2 15 21.2 11.2 17.7 6.5 20.2 7.5 15 3 12.2 7.8 10 7.2 4.8 12 2.8Z"
        fill="#38BDF8"
        fillOpacity="0.2"
        stroke="#FACC15"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M12 7v10M8.5 10.5 12 7l3.5 3.5" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DestinyRuneIcon({ className, color = '#F5C451' }: { className: string; color?: string }) {
  return (
    <svg {...svgProps(className, 'Mythic Character Arc')}>
      <circle cx="12" cy="12" r="8.5" fill={color} fillOpacity="0.12" stroke={color} strokeWidth="1.6" />
      <path d="M12 5.5v13M8.5 9.2 12 5.5l3.5 3.7M9 14.5l3 3.5 3-3.5" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function MoralScaleIcon({ className, color = '#CBD5E1' }: { className: string; color?: string }) {
  return (
    <svg {...svgProps(className, 'Moral Shift Character Arc')}>
      <path d="M12 4v15M7 19h10M5.5 8h13" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
      <path d="M5.5 8 3.5 13h4L5.5 8Z" fill="#38BDF8" fillOpacity="0.3" stroke="#38BDF8" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M18.5 8 16.5 13h4L18.5 8Z" fill="#F87171" fillOpacity="0.3" stroke="#F87171" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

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
      <g transform="rotate(42 12 12)">
        <line x1="12" y1="6.5" x2="12" y2="20" stroke="#FB7185" strokeWidth="1.9" strokeLinecap="round" />
        <path d="M12 2.2 15.2 6.8c0 1.1-1.5 1.5-3.2.2-1.7 1.3-3.2.9-3.2-.2L12 2.2Z" fill="#FB7185" stroke="#FFE4E6" strokeWidth="0.9" strokeLinejoin="round" />
        <path d="M9.4 20.5 12 17.8l2.6 2.7M9.6 18 12 15.8l2.4 2.2" stroke="#FDA4AF" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform="rotate(-42 12 12)">
        <line x1="12" y1="6.5" x2="12" y2="20" stroke="#F43F5E" strokeWidth="1.9" strokeLinecap="round" />
        <path d="M12 2.2 15.2 6.8c0 1.1-1.5 1.5-3.2.2-1.7 1.3-3.2.9-3.2-.2L12 2.2Z" fill="#F43F5E" stroke="#FFE4E6" strokeWidth="0.9" strokeLinejoin="round" />
        <path d="M9.4 20.5 12 17.8l2.6 2.7M9.6 18 12 15.8l2.4 2.2" stroke="#F472B6" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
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
    <svg {...svgProps(className, 'Crossed Firework Rockets Combat')}>
      {/* Red bottle-rocket leaning top-right */}
      <g transform="rotate(40 12 12)">
        <line x1="12" y1="14.6" x2="12" y2="21.4" stroke="#F59E0B" strokeWidth="1.8" strokeLinecap="round" />
        <rect x="9.6" y="7.2" width="4.8" height="7.6" rx="0.7" fill="#FFFFFF" stroke="#EF4444" strokeWidth="1.5" />
        <line x1="9.7" y1="10.9" x2="14.3" y2="10.9" stroke="#EF4444" strokeWidth="1.7" />
        <polygon points="12,2.1 9.1,7.3 14.9,7.3" fill="#EF4444" stroke="#FCA5A5" strokeWidth="1" strokeLinejoin="round" />
        <circle cx="12" cy="17.2" r="1.2" fill="#FACC15" />
      </g>
      {/* Blue bottle-rocket leaning top-left */}
      <g transform="rotate(-40 12 12)">
        <line x1="12" y1="14.6" x2="12" y2="21.4" stroke="#F59E0B" strokeWidth="1.8" strokeLinecap="round" />
        <rect x="9.6" y="7.2" width="4.8" height="7.6" rx="0.7" fill="#FFFFFF" stroke="#3B82F6" strokeWidth="1.5" />
        <line x1="9.7" y1="10.9" x2="14.3" y2="10.9" stroke="#3B82F6" strokeWidth="1.7" />
        <polygon points="12,2.1 9.1,7.3 14.9,7.3" fill="#3B82F6" stroke="#93C5FD" strokeWidth="1" strokeLinejoin="round" />
        <circle cx="12" cy="17.2" r="1.2" fill="#FACC15" />
      </g>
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
      <g transform="rotate(42 12 12)">
        <path d="M12 2.4v19M8.4 4.8v3.3a3.6 3.6 0 0 0 7.2 0V4.8" stroke="#2DD4BF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M10.5 4.2 12 2.2l1.5 2" stroke="#99F6E4" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform="rotate(-42 12 12)">
        <path d="M12 2.4v19M8.4 4.8v3.3a3.6 3.6 0 0 0 7.2 0V4.8" stroke="#EF4444" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M10.5 4.2 12 2.2l1.5 2" stroke="#FCA5A5" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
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
    <svg {...svgProps(className, '8-Bit Pixel Sword Combat')}>
      {/* Stepped silver-cyan blade */}
      <path d="M15 4h5v5h-2v2h-2v2h-2v2h-2v-2h-2v-2h2V9h2V7h2V4Z" fill="#E2E8F0" fillOpacity="0.88" stroke="#38BDF8" strokeWidth="1.3" strokeLinejoin="miter" />
      {/* Bold golden crossguard */}
      <path d="M7 10h3v2h2v2h2v3h-3v-2H9v-2H7v-3Z" fill="#FFE600" stroke="#CA8A04" strokeWidth="1.1" />
      {/* Crimson grip + gold pommel */}
      <path d="M6 15h3v3H6v-3Z" fill="#EF4444" stroke="#B91C1C" strokeWidth="1.1" />
      <rect x="3.5" y="17.5" width="3" height="3" fill="#FFE600" stroke="#CA8A04" strokeWidth="1" />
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

function LaserBladesIcon({ className, colorA = '#38BDF8', colorB = '#EF4444' }: { className: string; colorA?: string; colorB?: string }) {
  return (
    <svg {...svgProps(className, 'Crossed Lightsabers Combat')}>
      {/* Lightsaber 1 (bottom-left hilt to top-right glowing blade) */}
      <g transform="rotate(42 12 12)">
        {/* Layered plasma blade aura + vibrant body + white-hot core */}
        <line x1="12" y1="2.2" x2="12" y2="14.4" stroke={colorA} strokeWidth="4.8" strokeLinecap="round" strokeOpacity="0.32" />
        <line x1="12" y1="2.5" x2="12" y2="14.4" stroke={colorA} strokeWidth="2.8" strokeLinecap="round" />
        <line x1="12" y1="2.8" x2="12" y2="14.4" stroke="#FFFFFF" strokeWidth="1.25" strokeLinecap="round" />
        {/* Sleek cylindrical metallic lightsaber hilt with emitter shroud & grip rings */}
        <path d="M10.4 14.3 H13.6 L13.2 15.6 H10.8 Z" fill="#CBD5E1" stroke="#475569" strokeWidth="0.8" />
        <rect x="10.7" y="15.5" width="2.6" height="5.5" rx="0.7" fill="#334155" stroke="#CBD5E1" strokeWidth="1" />
        <line x1="10.8" y1="17.3" x2="13.2" y2="17.3" stroke="#94A3B8" strokeWidth="0.9" />
        <line x1="10.8" y1="19.1" x2="13.2" y2="19.1" stroke="#94A3B8" strokeWidth="0.9" />
        <circle cx="12" cy="16.4" r="0.6" fill={colorA} />
      </g>
      {/* Lightsaber 2 (bottom-right hilt to top-left glowing blade) */}
      <g transform="rotate(-42 12 12)">
        <line x1="12" y1="2.2" x2="12" y2="14.4" stroke={colorB} strokeWidth="4.8" strokeLinecap="round" strokeOpacity="0.32" />
        <line x1="12" y1="2.5" x2="12" y2="14.4" stroke={colorB} strokeWidth="2.8" strokeLinecap="round" />
        <line x1="12" y1="2.8" x2="12" y2="14.4" stroke="#FFFFFF" strokeWidth="1.25" strokeLinecap="round" />
        <path d="M10.4 14.3 H13.6 L13.2 15.6 H10.8 Z" fill="#CBD5E1" stroke="#475569" strokeWidth="0.8" />
        <rect x="10.7" y="15.5" width="2.6" height="5.5" rx="0.7" fill="#1E293B" stroke="#E2E8F0" strokeWidth="1" />
        <line x1="10.8" y1="17.3" x2="13.2" y2="17.3" stroke="#94A3B8" strokeWidth="0.9" />
        <line x1="10.8" y1="19.1" x2="13.2" y2="19.1" stroke="#94A3B8" strokeWidth="0.9" />
        <circle cx="12" cy="16.4" r="0.6" fill={colorB} />
      </g>
      {/* Bright clash spark at blade intersection */}
      <circle cx="12" cy="10.2" r="1.5" fill="#FFFFFF" fillOpacity="0.9" />
      <path d="M12 7.8 V12.6 M9.6 10.2 H14.4" stroke="#FEF08A" strokeWidth="1" strokeLinecap="round" strokeOpacity="0.85" />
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

function RevivalHaloIcon({ className }: { className: string }) {
  return (
    <svg {...svgProps(className, 'Revival')}>
      {/* Luminous pure-white starburst & phoenix-halo emblem */}
      <circle cx="12" cy="12" r="9.2" fill="#FFFFFF" fillOpacity="0.16" stroke="#FFFFFF" strokeWidth="1.35" />
      <path
        d="M12 3.2L14.1 9.4L20.8 12L14.1 14.6L12 20.8L9.9 14.6L3.2 12L9.9 9.4L12 3.2Z"
        fill="#FFFFFF"
        stroke="#FFFFFF"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="2.1" fill="#F8FAFC" />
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
  // Universal luminous white Revival emblem across all themes and biomes
  if (cat === 'revival' && !isVictorAnnouncement) {
    return <RevivalHaloIcon className={className} />;
  }
  const eventCat = isVictorAnnouncement ? null : cat;
  // ===== 1. HOLIDAY THEMES (STRICTLY UNIQUE ICON PER CATEGORY) =====
  if (themeId === 'holiday_christmas') {
    if (isVictorAnnouncement) return <ChristmasStarIcon className={className} />;
    switch (cat) {
      case 'arena':
        return <CathedralCandleIcon className={className} />;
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
      case 'character':
        return <LevelUpStarIcon className={className} color="#FACC15" />;
      default:
        break;
    }
  }

  if (themeId === 'holiday_halloween') {
    if (isVictorAnnouncement) return <WitchHatIcon className={className} />;
    switch (cat) {
      case 'arena':
        return <PumpkinIcon className={className} color="#F97316" />;
      case 'supply':
        return <CandyBucketIcon className={className} />;
      case 'combat':
        return <CrossedScythesIcon className={className} />;
      case 'sponsor':
        return <CrystalBallIcon className={className} negative={isNegativeSpotlight} />;
      case 'hazard':
        return <GhostIcon className={className} />;
      case 'wildlife':
        return <BatIcon className={className} />;
      case 'medical':
        return <PotionIcon className={className} />;
      case 'betrayal':
        return <BrokenHeartIcon className={className} />;
      case 'weather':
        return <CrescentMoonIcon className={className} color="#C084FC" />;
      case 'movement':
        return <SpiderWebIcon className={className} />;
      case 'character':
        return <DestinyRuneIcon className={className} color="#C084FC" />;
      default:
        break;
    }
  }

  if (themeId === 'holiday_valentines') {
    if (isVictorAnnouncement) return <TiaraCrownIcon className={className} />;
    switch (cat) {
      case 'supply':
        return <HeartBoxIcon className={className} />;
      case 'combat':
        return <CrossedCupidArrowsIcon className={className} />;
      case 'sponsor':
        return <LoveLetterIcon className={className} negative={isNegativeSpotlight} />;
      case 'romance':
        return <RoseBlossomIcon className={className} />;
      case 'betrayal':
        return <BrokenHeartIcon className={className} />;
      case 'medical':
        return <PotionIcon className={className} />;
      default:
        break;
    }
  }

  if (themeId === 'holiday_st_patricks') {
    if (isVictorAnnouncement) return <LeprechaunHatIcon className={className} />;
    switch (cat) {
      case 'arena':
        return <HorseshoeIcon className={className} />;
      case 'supply':
        return <PotOfGoldIcon className={className} />;
      case 'sponsor':
        return <CloverIcon className={className} color={isNegativeSpotlight ? '#EF4444' : '#34D399'} />;
      case 'weather':
        return <RainbowArcIcon className={className} />;
      case 'combat':
        return <CrossedShillelaghsIcon className={className} />;
      default:
        break;
    }
  }

  if (themeId === 'holiday_easter') {
    if (isVictorAnnouncement) return <SunBurstVictorIcon className={className} />;
    switch (cat) {
      case 'supply':
        return <EasterEggIcon className={className} color="#A855F7" />;
      case 'sponsor':
        return <EasterBasketIcon className={className} negative={isNegativeSpotlight} />;
      case 'wildlife':
        return <BunnyIcon className={className} />;
      case 'romance':
        return <SpringTulipIcon className={className} />;
      case 'weather':
        return <RainbowArcIcon className={className} />;
      default:
        break;
    }
  }

  if (themeId === 'holiday_fourth_of_july') {
    if (isVictorAnnouncement) return <PatriotShieldIcon className={className} />;
    switch (cat) {
      case 'arena':
        return <FireworkBurstIcon className={className} color="#F97316" />;
      case 'combat':
        return <CrossedRocketsIcon className={className} />;
      case 'sponsor':
        return <LibertyTorchIcon className={className} negative={isNegativeSpotlight} />;
      case 'gamemaker':
        return <LibertyBellIcon className={className} />;
      case 'social':
        return <SparklerIcon className={className} />;
      default:
        break;
    }
  }

  if (themeId === 'holiday_thanksgiving') {
    if (isVictorAnnouncement) return <CornucopiaHornIcon className={className} />;
    switch (cat) {
      case 'arena':
        return <PumpkinIcon className={className} color="#EA580C" />;
      case 'supply':
        return <HarvestPieIcon className={className} />;
      case 'weather':
        return <MapleLeafIcon className={className} />;
      case 'sponsor':
        return <AcornIcon className={className} />;
      default:
        break;
    }
  }

  if (themeId === 'holiday_new_years') {
    if (isVictorAnnouncement) return <DiscoBallIcon className={className} />;
    switch (cat) {
      case 'arena':
        return <FireworkBurstIcon className={className} color="#F5D061" />;
      case 'combat':
        return <ConfettiPopperIcon className={className} />;
      case 'supply':
        return <ChampagneFluteIcon className={className} />;
      case 'sponsor':
        return <MidnightClockIcon className={className} negative={isNegativeSpotlight} />;
      case 'social':
        return <SparklerIcon className={className} />;
      default:
        break;
    }
  }

  // ===== 2. NEW TRANSFORMATIVE THEMES (8 SPECIAL VISUAL OVERHAULS) =====
  if (themeId === 'win95_desktop') {
    if (isVictorAnnouncement) return <PixelCrownIcon className={className} />;
    switch (cat) {
      case 'arena':
        return <TerminalCodeIcon className={className} negative={false} />;
      case 'combat':
        return <NavalMineIcon className={className} color="#EF4444" />;
      case 'supply':
        return <FloppyDiskIcon className={className} />;
      case 'sponsor':
        return <HourglassIcon className={className} color="#0284C7" />;
      case 'gamemaker':
        return <CrtMonitorIcon className={className} color="#1D4ED8" />;
      case 'movement':
        return <RetroCursorIcon className={className} />;
      case 'hazard':
        return <RedactedStampIcon className={className} negative />;
      case 'character':
        return <LevelUpStarIcon className={className} color="#0284C7" />;
      default:
        break;
    }
  }

  if (themeId === 'stained_glass_cathedral') {
    if (isVictorAnnouncement) return <RoseWindowIcon className={className} />;
    switch (cat) {
      case 'arena':
        return <SunBurstVictorIcon className={className} color="#F59E0B" />;
      case 'sponsor':
        return <CathedralCandleIcon className={className} negative={isNegativeSpotlight} />;
      case 'romance':
        return <ChaliceIcon className={className} color="#EC4899" />;
      case 'supply':
        return <ParchmentScrollIcon className={className} />;
      case 'gamemaker':
        return <WaxSealIcon className={className} negative={isNegativeSpotlight} />;
      case 'weather':
        return <RainbowArcIcon className={className} />;
      default:
        break;
    }
  }

  if (themeId === 'classified_dossier') {
    if (isVictorAnnouncement) return <LaurelWreathIcon className={className} />;
    switch (cat) {
      case 'arena':
        return <TerminalCodeIcon className={className} negative={false} />;
      case 'combat':
        return <CrosshairTargetIcon className={className} color="#DC2626" />;
      case 'supply':
        return <ManilaFolderIcon className={className} />;
      case 'sponsor':
        return <RedactedStampIcon className={className} negative={isNegativeSpotlight} />;
      case 'gamemaker':
        return <MagnifyingGlassIcon className={className} negative={isNegativeSpotlight} />;
      case 'social':
        return <NoirFedoraIcon className={className} />;
      case 'medical':
        return <MedkitCrossIcon className={className} />;
      case 'character':
        return <MoralScaleIcon className={className} color="#CBD5E1" />;
      default:
        break;
    }
  }

  if (themeId === 'frutiger_aero') {
    if (isVictorAnnouncement) return <GlassOrbIcon className={className} />;
    switch (cat) {
      case 'arena':
        return <RainbowArcIcon className={className} />;
      case 'weather':
        return <WaterDropletIcon className={className} color="#0284C7" />;
      case 'supply':
        return <PrismDiamondIcon className={className} />;
      case 'gamemaker':
        return <CrtMonitorIcon className={className} color="#0EA5E9" />;
      case 'sponsor':
        return <SunBurstVictorIcon className={className} color="#38BDF8" />;
      case 'romance':
        return <SpringTulipIcon className={className} />;
      default:
        break;
    }
  }

  if (themeId === 'ukiyo_e_woodblock') {
    if (isVictorAnnouncement) return <SunBurstVictorIcon className={className} color="#C83E2B" />;
    switch (cat) {
      case 'arena':
        return <ToriiGateIcon className={className} />;
      case 'weather':
        return <GreatWaveIcon className={className} />;
      case 'combat':
        return <CrossedKatanasIcon className={className} colorA="#C83E2B" colorB="#1B365D" />;
      case 'romance':
        return <SakuraBlossomIcon className={className} />;
      case 'supply':
        return <ParchmentScrollIcon className={className} />;
      case 'sponsor':
        return <WaxSealIcon className={className} negative={isNegativeSpotlight} />;
      default:
        break;
    }
  }

  if (themeId === 'hand_drawn_sketchbook') {
    if (isVictorAnnouncement) return <ChristmasStarIcon className={className} />;
    switch (cat) {
      case 'arena':
        return <DraftingCompassIcon className={className} />;
      case 'combat':
        return <CrossedPencilsIcon className={className} />;
      case 'movement':
        return <PaperPlaneIcon className={className} />;
      case 'supply':
        return <NotebookPageIcon className={className} />;
      case 'social':
        return <ComicBubbleIcon className={className} />;
      case 'sponsor':
        return <QuillPenIcon className={className} />;
      default:
        break;
    }
  }

  if (themeId === 'vhs_camcorder') {
    if (isVictorAnnouncement) return <CrtMonitorIcon className={className} color="#38BDF8" />;
    switch (cat) {
      case 'arena':
        return <OutrunSunIcon className={className} />;
      case 'combat':
        return <CrosshairTargetIcon className={className} color="#EF4444" />;
      case 'supply':
        return <VhsTapeIcon className={className} />;
      case 'gamemaker':
        return <RecCameraIcon className={className} negative={isNegativeSpotlight} />;
      case 'sponsor':
        return <CassetteIcon className={className} />;
      case 'weather':
        return <HourglassIcon className={className} color="#94A3B8" />;
      default:
        break;
    }
  }

  if (themeId === 'iridescent_foil') {
    if (isVictorAnnouncement) return <PrismDiamondIcon className={className} />;
    switch (cat) {
      case 'arena':
        return <SunBurstVictorIcon className={className} color="#C084FC" />;
      case 'combat':
        return <CrossedRapiersIcon className={className} colorA="#67E8F9" colorB="#F472B6" />;
      case 'supply':
        return <CrystalClusterIcon className={className} />;
      case 'sponsor':
        return <GlassOrbIcon className={className} />;
      case 'weather':
        return <RainbowArcIcon className={className} />;
      case 'romance':
        return <RoseBlossomIcon className={className} />;
      default:
        break;
    }
  }

  // ===== 3. SPECIAL STYLE THEMES (ZERO DUPLICATES PER THEME) =====
  if (themeId === 'retro_8bit') {
    if (isVictorAnnouncement) return <PixelCrownIcon className={className} />;
    if (cat === 'combat') return <PixelSwordIcon className={className} />;
    if (cat === 'supply') return <PixelChestIcon className={className} />;
    if (cat === 'romance') return <PixelHeartIcon className={className} />;
    if (cat === 'hazard') return <NavalMineIcon className={className} color="#F59E0B" />;
    if (cat === 'gamemaker') return <CrtMonitorIcon className={className} color="#FFE600" />;
    if (cat === 'character') return <LevelUpStarIcon className={className} color="#FFE600" />;
  }
  if (themeId === 'vaporwave_outrun') {
    if (isVictorAnnouncement) return <OutrunSunIcon className={className} />;
    if (eventCat === 'arena') return <PrismDiamondIcon className={className} />;
    if (cat === 'combat') return <CrossedKatanasIcon className={className} colorA="#FF2A85" colorB="#00F5D4" />;
    if (cat === 'supply') return <CassetteIcon className={className} />;
    if (cat === 'gamemaker') return <VhsTapeIcon className={className} />;
    if (cat === 'sponsor') return <DiscoBallIcon className={className} />;
    if (cat === 'character') return <EvolutionHelixIcon className={className} colorA="#00F5D4" colorB="#FF2A85" />;
  }
  if (themeId === 'illuminated_manuscript') {
    if (isVictorAnnouncement) return <LaurelWreathIcon className={className} />;
    if (cat === 'supply') return <ParchmentScrollIcon className={className} />;
    if (cat === 'sponsor') return <WaxSealIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'gamemaker') return <QuillPenIcon className={className} />;
    if (cat === 'romance') return <ChaliceIcon className={className} />;
    if (cat === 'combat') return <CrossedBroadswordsIcon className={className} colorA="#CBD5E1" colorB="#B45309" />;
    if (cat === 'character') return <DestinyRuneIcon className={className} color="#D97706" />;
  }
  if (themeId === 'film_noir') {
    if (isVictorAnnouncement) return <NoirFedoraIcon className={className} />;
    if (cat === 'combat') return <CrosshairTargetIcon className={className} color="#DC2626" />;
    if (cat === 'supply') return <ManilaFolderIcon className={className} />;
    if (cat === 'sponsor') return <MagnifyingGlassIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'gamemaker') return <RecCameraIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'betrayal') return <BrokenHeartIcon className={className} />;
    if (cat === 'character') return <MoralScaleIcon className={className} color="#E2E8F0" />;
  }
  if (themeId === 'comic_pop_art') {
    if (isVictorAnnouncement) return <SunBurstVictorIcon className={className} color="#CA8A04" />;
    if (cat === 'combat') return <ComicStarburstIcon className={className} />;
    if (cat === 'social') return <ComicBubbleIcon className={className} />;
    if (cat === 'sponsor') return <HeroMaskIcon className={className} negative={isNegativeSpotlight} />;
    if (eventCat === 'arena') return <SparklerIcon className={className} />;
    if (cat === 'character') return <ComicOriginIcon className={className} />;
  }
  if (themeId === 'steampunk_brass') {
    if (isVictorAnnouncement) return <AirshipIcon className={className} />;
    if (eventCat === 'arena') return <BrassGearIcon className={className} />;
    if (cat === 'supply') return <SpyglassIcon className={className} />;
    if (cat === 'gamemaker') return <HourglassIcon className={className} color="#D99B26" />;
    if (cat === 'movement') return <CompassRoseIcon className={className} />;
    if (cat === 'medical') return <PotionIcon className={className} />;
    if (cat === 'combat') return <CrossedBrassFlintlocksIcon className={className} />;
  }
  if (themeId === 'lofi_matcha') {
    if (isVictorAnnouncement) return <VinylRecordIcon className={className} />;
    if (cat === 'supply') return <MatchaCupIcon className={className} />;
    if (cat === 'social') return <HeadphonesIcon className={className} />;
    if (cat === 'weather') return <MapleLeafIcon className={className} />;
    if (cat === 'sponsor') return <NotebookPageIcon className={className} />;
    if (cat === 'romance') return <SakuraBlossomIcon className={className} />;
  }
  if (themeId === 'matrix_terminal') {
    if (isVictorAnnouncement) return <CrtMonitorIcon className={className} color="#22C55E" />;
    if (cat === 'gamemaker') return <TerminalCodeIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'supply') return <DataCubeIcon className={className} color="#22C55E" />;
    if (cat === 'combat') return <MatrixPistolsIcon className={className} />;
    if (cat === 'medical') return <RedBluePillIcon className={className} />;
    if (cat === 'sponsor') return <FloppyDiskIcon className={className} />;
  }
  if (themeId === 'art_deco_gatsby') {
    if (isVictorAnnouncement) return <DecoFanIcon className={className} />;
    if (cat === 'supply') return <ChampagneFluteIcon className={className} />;
    if (cat === 'sponsor') return <PrismDiamondIcon className={className} />;
    if (eventCat === 'arena') return <DiscoBallIcon className={className} />;
    if (cat === 'gamemaker') return <MidnightClockIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'romance') return <RoseBlossomIcon className={className} />;
  }
  if (themeId === 'celestial_tarot') {
    if (isVictorAnnouncement) return <SunBurstVictorIcon className={className} color="#F5C451" />;
    if (cat === 'weather') return <CrescentMoonIcon className={className} />;
    if (cat === 'supply') return <TarotCardIcon className={className} />;
    if (cat === 'sponsor') return <CrystalBallIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'romance') return <ChaliceIcon className={className} color="#F5C451" />;
    if (eventCat === 'arena') return <RoseWindowIcon className={className} />;
    if (cat === 'character') return <DestinyRuneIcon className={className} color="#F5C451" />;
  }
  if (themeId === 'architect_blueprint') {
    if (isVictorAnnouncement) return <PrismDiamondIcon className={className} />;
    if (cat === 'combat') return <DraftingCompassIcon className={className} />;
    if (cat === 'supply') return <BlueprintSquareIcon className={className} />;
    if (cat === 'gamemaker') return <DataCubeIcon className={className} color="#38BDF8" />;
    if (cat === 'movement') return <PaperPlaneIcon className={className} />;
    if (eventCat === 'arena') return <BiodomeGridIcon className={className} />;
  }
  if (themeId === 'sci_fi') {
    if (isVictorAnnouncement) return <StarshipIcon className={className} />;
    if (cat === 'combat') return <PlasmaBlasterIcon className={className} color="#00F0FF" />;
    if (cat === 'supply') return <DataCubeIcon className={className} color="#00F0FF" />;
    if (cat === 'gamemaker') return <TerminalCodeIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'sponsor') return <CrtMonitorIcon className={className} color="#00F0FF" />;
    if (cat === 'medical') return <MedkitCrossIcon className={className} />;
    if (cat === 'character') return <EvolutionHelixIcon className={className} colorA="#00F0FF" colorB="#38BDF8" />;
  }

  // ===== 4. CORE ARENA, SEASON & HUNGER GAMES CANON THEMES =====
  if (
    themeId === 'the_capitol' ||
    themeId === 'arena_capitol_city' ||
    themeId === 'catching_fire' ||
    themeId === 'mockingjay' ||
    themeId === 'ballad_songbirds_snakes' ||
    themeId === 'sunrise_on_the_reaping'
  ) {
    if (isVictorAnnouncement) return <MockingjayPinIcon className={className} />;
    if (eventCat === 'arena') return <DecoFanIcon className={className} />;
    if (cat === 'supply') return <ChampagneFluteIcon className={className} />;
    if (cat === 'gamemaker') return <RecCameraIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'sponsor') return <PrismDiamondIcon className={className} />;
    if (cat === 'character') return <MockingjayPinIcon className={className} />;
  }
  if (themeId === 'volcano_arena') {
    if (eventCat === 'arena') return <VolcanoConeIcon className={className} />;
    if (cat === 'combat') return <MoltenBladesIcon className={className} />;
    if (cat === 'weather') return <FireworkBurstIcon className={className} color="#F97316" />;
  }
  if (themeId === 'archipelago_arena') {
    if (cat === 'combat') return <CrossedTridentsIcon className={className} />;
    if (eventCat === 'arena') return <BrassGearIcon className={className} />;
    if (cat === 'movement') return <CompassRoseIcon className={className} />;
    if (cat === 'supply') return <AnchorIcon className={className} />;
  }
  if (themeId === 'cavern_arena') {
    if (cat === 'supply') return <CrystalClusterIcon className={className} />;
    if (cat === 'hazard') return <WispLanternIcon className={className} />;
    if (cat === 'wildlife') return <BatIcon className={className} />;
  }
  if (themeId === 'alpine_arena') {
    if (eventCat === 'arena') return <MountainPeakIcon className={className} />;
    if (cat === 'weather') return <SnowflakeIcon className={className} />;
    if (cat === 'movement') return <CompassRoseIcon className={className} />;
  }
  if (themeId === 'tundra_arena' || themeId === 'season_winter') {
    if (cat === 'weather') return <SnowflakeIcon className={className} />;
    if (eventCat === 'arena') return <MountainPeakIcon className={className} />;
  }
  if (themeId === 'biodome_arena') {
    if (eventCat === 'arena') return <BiodomeGridIcon className={className} />;
    if (cat === 'weather') return <WaterDropletIcon className={className} color="#38BDF8" />;
    if (cat === 'supply') return <GlassOrbIcon className={className} />;
  }
  if (themeId === 'moor_arena' || themeId === 'bayou_arena') {
    if (cat === 'hazard') return <WispLanternIcon className={className} />;
    if (cat === 'weather') return <CrescentMoonIcon className={className} color="#A78BFA" />;
    if (cat === 'medical') return <PotionIcon className={className} />;
  }
  if (themeId === 'desert_arena') {
    if (eventCat === 'arena') return <PyramidIcon className={className} />;
    if (cat === 'weather') return <SunBurstVictorIcon className={className} color="#F59E0B" />;
    if (cat === 'movement') return <CompassRoseIcon className={className} />;
  }
  if (themeId === 'season_fall') {
    if (cat === 'weather') return <MapleLeafIcon className={className} />;
    if (cat === 'supply') return <AcornIcon className={className} />;
  }
  if (themeId === 'season_spring') {
    if (cat === 'romance') return <SpringTulipIcon className={className} />;
    if (cat === 'weather') return <RainbowArcIcon className={className} />;
    if (cat === 'wildlife') return <BunnyIcon className={className} />;
  }
  if (themeId === 'season_summer') {
    if (cat === 'weather') return <SunBurstVictorIcon className={className} color="#FACC15" />;
    if (eventCat === 'arena') return <FireworkBurstIcon className={className} color="#F97316" />;
  }

  // ===== 5. EXTENDED BIOME & FRANCHISE THEMES (ZERO DUPLICATES PER THEME) =====
  if (themeId === 'arena_north_pole') {
    if (isVictorAnnouncement) return <ChristmasStarIcon className={className} />;
    if (cat === 'supply') return <ChristmasPresentIcon className={className} />;
    if (cat === 'combat') return <CrossedCandyCanesIcon className={className} />;
    if (cat === 'sponsor') return <ChristmasOrnamentIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'weather') return <SnowflakeIcon className={className} />;
    if (cat === 'medical') return <PeppermintIcon className={className} />;
  }
  if (themeId === 'arena_nutcracker_kingdom') {
    // Dedicated Nutcracker Toy Kingdom chronicle icons: Seven-Crowned Mouse/Royal Crown, Brass Wind-Up Key, Grandfather Clock, Toy Sabers & Sugar Plum Star
    if (isVictorAnnouncement) {
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M3 17L5 8L9.5 12L12 5L14.5 12L19 8L21 17H3Z" stroke="#FBBF24" strokeWidth="1.7" strokeLinejoin="round" fill="#E11D48" fillOpacity="0.28" />
          <path d="M4 20H20" stroke="#FBBF24" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="12" cy="4" r="1.3" fill="#FDE68A" />
        </svg>
      );
    }
    if (cat === 'supply') {
      // Brass Clockwork Wind-Up Key
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="8.5" cy="9" r="3.2" stroke="#FBBF24" strokeWidth="1.6" />
          <circle cx="15.5" cy="9" r="3.2" stroke="#FBBF24" strokeWidth="1.6" />
          <path d="M12 11.5V20M9.5 17.5H14.5" stroke="#FBBF24" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    }
    if (cat === 'combat') {
      // Crossed Toy-Soldier Cavalry Sabers
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4 4L18 18M20 4L6 18" stroke="#E11D48" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M5 14L10 19M19 14L14 19" stroke="#FBBF24" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="4.5" cy="19.5" r="1.3" fill="#FBBF24" />
          <circle cx="19.5" cy="19.5" r="1.3" fill="#FBBF24" />
        </svg>
      );
    }
    if (eventCat === 'arena' || cat === 'gamemaker') {
      // Grandfather Clock Striking Midnight (XII)
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" stroke="#FBBF24" strokeWidth="1.6" fill="#0F172A" fillOpacity="0.45" />
          <path d="M12 6.2V12L15 10" stroke="#E11D48" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="12" cy="12" r="1.2" fill="#FDE68A" />
        </svg>
      );
    }
    if (cat === 'medical') {
      // Sugar Plum Fairy Shimmering Star
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 3L14.2 9.4L21 12L14.2 14.6L12 21L9.8 14.6L3 12L9.8 9.4L12 3Z" stroke="#F472B6" strokeWidth="1.6" strokeLinejoin="round" fill="#F472B6" fillOpacity="0.22" />
        </svg>
      );
    }
    if (cat === 'weather') return <SnowflakeIcon className={className} />;
    if (cat === 'sponsor') return <ChristmasOrnamentIcon className={className} negative={isNegativeSpotlight} />;
  }
  if (themeId === 'arena_cursed_fairground' || themeId === 'arena_haunted_castle') {
    if (isVictorAnnouncement) return <WitchHatIcon className={className} />;
    if (cat === 'combat') return <CrossedScythesIcon className={className} />;
    if (cat === 'hazard') return <GhostIcon className={className} />;
    if (cat === 'wildlife') return <BatIcon className={className} />;
    if (cat === 'medical') return <PotionIcon className={className} />;
    if (cat === 'sponsor') return <CrystalBallIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'movement') return <SpiderWebIcon className={className} />;
  }
  if (themeId === 'arena_lovecraft') {
    if (isVictorAnnouncement) return <CrystalBallIcon className={className} negative={false} />;
    if (cat === 'combat') return <EldritchTentacleIcon className={className} />;
    if (cat === 'hazard') return <GhostIcon className={className} />;
    if (eventCat === 'arena') return <GreatWaveIcon className={className} />;
    if (cat === 'supply') return <ParchmentScrollIcon className={className} />;
    if (cat === 'weather') return <CrescentMoonIcon className={className} color="#A855F7" />;
  }
  if (themeId === 'arena_rose_chateau') {
    if (isVictorAnnouncement) return <TiaraCrownIcon className={className} />;
    if (cat === 'combat') return <CrossedCupidArrowsIcon className={className} />;
    if (cat === 'supply') return <HeartBoxIcon className={className} />;
    if (cat === 'sponsor') return <LoveLetterIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'romance') return <RoseBlossomIcon className={className} />;
    if (cat === 'betrayal') return <BrokenHeartIcon className={className} />;
  }
  if (themeId === 'arena_leprechaun_isles') {
    if (isVictorAnnouncement) return <LeprechaunHatIcon className={className} />;
    if (cat === 'combat') return <CrossedShillelaghsIcon className={className} />;
    if (cat === 'supply') return <PotOfGoldIcon className={className} />;
    if (cat === 'sponsor') return <CloverIcon className={className} color={isNegativeSpotlight ? '#EF4444' : '#34D399'} />;
    if (cat === 'weather') return <RainbowArcIcon className={className} />;
    if (eventCat === 'arena') return <HorseshoeIcon className={className} />;
  }
  if (themeId === 'arena_candy_wonderland' || themeId === 'arena_candyland') {
    if (isVictorAnnouncement) return <TiaraCrownIcon className={className} />;
    if (cat === 'supply') return <LollipopIcon className={className} />;
    if (cat === 'medical') return <PeppermintIcon className={className} />;
    if (cat === 'sponsor') return <ChaliceIcon className={className} color="#F472B6" />;
    if (cat === 'combat') return <CrossedCandyCanesIcon className={className} />;
    if (cat === 'weather') return <RainbowArcIcon className={className} />;
  }
  if (themeId === 'arena_wonderland') {
    if (isVictorAnnouncement) return <TiaraCrownIcon className={className} />;
    if (cat === 'combat') return <CrossedRapiersIcon className={className} colorA="#F472B6" colorB="#FACC15" />;
    if (cat === 'supply') return <PlayingCardSpadeIcon className={className} />;
    if (cat === 'sponsor') return <MatchaCupIcon className={className} />;
    if (cat === 'gamemaker') return <MidnightClockIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'wildlife') return <BunnyIcon className={className} />;
    if (cat === 'medical') return <PotionIcon className={className} />;
  }
  if (themeId === 'arena_star_wars_tatooine') {
    if (isVictorAnnouncement) return <SunBurstVictorIcon className={className} color="#F59E0B" />;
    if (cat === 'combat') return <LaserBladesIcon className={className} colorA="#38BDF8" colorB="#EF4444" />;
    if (cat === 'supply') return <DataCubeIcon className={className} color="#38BDF8" />;
    if (cat === 'gamemaker') return <TerminalCodeIcon className={className} negative={isNegativeSpotlight} />;
    if (eventCat === 'arena') return <DeathStarIcon className={className} />;
    if (cat === 'sponsor') return <CrtMonitorIcon className={className} color="#38BDF8" />;
    if (cat === 'character') return <KyberForceIcon className={className} />;
  }
  if (themeId === 'arena_star_trek_enterprise') {
    if (isVictorAnnouncement) return <StarfleetDeltaIcon className={className} />;
    if (cat === 'combat') return <CrossedPhasersIcon className={className} />;
    if (cat === 'supply') return <DataCubeIcon className={className} color="#38BDF8" />;
    if (cat === 'gamemaker') return <CrtMonitorIcon className={className} color="#F59E0B" />;
    if (cat === 'medical') return <MedkitCrossIcon className={className} />;
    if (eventCat === 'arena') return <StarshipIcon className={className} />;
    if (cat === 'character') return <StarfleetDeltaIcon className={className} />;
  }
  if (themeId === 'arena_halo_ring') {
    if (isVictorAnnouncement) return <HaloRingIcon className={className} />;
    if (cat === 'combat') return <CrossedEnergySwordsIcon className={className} />;
    if (cat === 'supply') return <DataCubeIcon className={className} color="#38BDF8" />;
    if (cat === 'sponsor') return <SpartanVisorIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'gamemaker') return <TerminalCodeIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'medical') return <MedkitCrossIcon className={className} />;
    if (eventCat === 'arena') return <HaloRingIcon className={className} />;
    if (cat === 'character') return <LevelUpStarIcon className={className} color="#38BDF8" />;
  }
  if (themeId === 'arena_cyberpunk_city' || themeId === 'arena_cyber_grid') {
    if (isVictorAnnouncement) return <PrismDiamondIcon className={className} />;
    if (cat === 'combat') return <CrossedKatanasIcon className={className} colorA="#22D3EE" colorB="#F472B6" />;
    if (cat === 'supply') return <DataCubeIcon className={className} color="#22D3EE" />;
    if (cat === 'gamemaker') return <TerminalCodeIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'sponsor') return <CrtMonitorIcon className={className} color="#F472B6" />;
    if (cat === 'medical') return <MedkitCrossIcon className={className} />;
    if (cat === 'character') return <EvolutionHelixIcon className={className} colorA="#22D3EE" colorB="#F472B6" />;
  }
  if (themeId === 'arena_orbital_station') {
    if (isVictorAnnouncement) {
      // Narcissus Escape Shuttle silhouette in MU/TH/UR phosphor green & emergency amber
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 3.2L16.2 9.2L19.5 13.4V17.4L15.4 16.2L14 19.6H10L8.6 16.2L4.5 17.4V13.4L7.8 9.2L12 3.2Z"
            fill="#0F2419"
            stroke="#38E07B"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <rect x="10.2" y="9" width="3.6" height="3.2" rx="0.6" fill="#D9F99D" />
          <path d="M10.5 19.6L10 21.8M13.5 19.6L14 21.8M12 19.6V22" stroke="#F59E0B" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    }
    if (eventCat === 'arena' || cat === 'wildlife') {
      // Opening Xenomorph Ovomorph Egg with corrosive acid-lime glow
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M7.2 10.6C6.4 14.8 7.8 20.5 12 20.5C16.2 20.5 17.6 14.8 16.8 10.6C16.4 8.6 15.2 7.5 12 7.5C8.8 7.5 7.6 8.6 7.2 10.6Z"
            fill="#112218"
            stroke="#38E07B"
            strokeWidth="1.5"
          />
          <path
            d="M8.2 9.2L6.6 6.4L9.8 7.4L12 4.2L14.2 7.4L17.4 6.4L15.8 9.2"
            stroke="#A3E635"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <ellipse cx="12" cy="9.2" rx="3.2" ry="1.3" fill="#D9F99D" fillOpacity="0.85" />
          <path d="M9.5 14.2C10.8 15.2 13.2 15.2 14.5 14.2" stroke="#22C55E" strokeWidth="1.1" strokeLinecap="round" />
        </svg>
      );
    }
    if (cat === 'combat') return <FlamethrowerIcon className={className} />;
    if (cat === 'hazard') return <BiohazardIcon className={className} color="#A3E635" />;
    if (cat === 'movement') {
      // 1979 Nostromo Handheld Motion-Tracker CRT Radar
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3.5" y="4" width="17" height="16" rx="2" fill="#07130C" stroke="#38E07B" strokeWidth="1.5" />
          <path d="M12 17V7M6.5 17A5.5 5.5 0 0 1 17.5 17" stroke="#1E4D33" strokeWidth="1.2" />
          <path d="M8.8 17A3.2 3.2 0 0 1 15.2 17" stroke="#22C55E" strokeWidth="1.2" />
          <path d="M12 17L15.8 10.6" stroke="#38E07B" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="15.3" cy="11.2" r="1.5" fill="#D9F99D" />
        </svg>
      );
    }
    if (cat === 'medical') {
      // Hypersleep Cryo-Pod / Medbay Biometric Monitor
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="6.5" width="18" height="11" rx="3" fill="#091610" stroke="#38E07B" strokeWidth="1.5" />
          <path
            d="M5.5 12H8.6L10.2 8.8L12.4 15.2L14.2 11L15.5 12H18.5"
            stroke="#D9F99D"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    }
    if (cat === 'gamemaker') {
      return <CrtMonitorIcon className={className} color={isNegativeSpotlight ? '#F59E0B' : '#38E07B'} />;
    }
    if (cat === 'sponsor') return <TerminalCodeIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'supply') return <DataCubeIcon className={className} color="#38E07B" />;
    if (cat === 'character') return <EvolutionHelixIcon className={className} colorA="#38E07B" colorB="#D9F99D" />;
  }
  if (themeId === 'arena_hadleys_hope') {
    if (isVictorAnnouncement) return <StarshipIcon className={className} />;
    if (cat === 'combat') return <CrossedRiflesIcon className={className} />;
    if (cat === 'hazard') return <BiohazardIcon className={className} color="#A3E635" />;
    if (cat === 'medical') return <MedkitCrossIcon className={className} />;
    if (cat === 'gamemaker') return <CrtMonitorIcon className={className} color={isNegativeSpotlight ? '#F59E0B' : '#38BDF8'} />;
    if (cat === 'sponsor') return <CrosshairTargetIcon className={className} color={isNegativeSpotlight ? '#EF4444' : '#38BDF8'} />;
    if (cat === 'supply') return <DataCubeIcon className={className} color="#38BDF8" />;
    if (cat === 'character') return <EvolutionHelixIcon className={className} colorA="#38BDF8" colorB="#F59E0B" />;
  }
  if (themeId === 'arena_predator_jungle') {
    // Iconic Yautja Tri-Dot Laser Sight for combat/arena events
    if (cat === 'combat' || eventCat === 'arena') {
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="7" r="2.4" fill="#EF4444" />
          <circle cx="7.4" cy="15.4" r="2.4" fill="#EF4444" />
          <circle cx="16.6" cy="15.4" r="2.4" fill="#EF4444" />
          <path d="M12 7L7.4 15.4H16.6L12 7Z" stroke="#F97316" strokeWidth="1.2" strokeDasharray="2 2" opacity="0.7" />
        </svg>
      );
    }
    if (isVictorAnnouncement) return <CrosshairTargetIcon className={className} color="#F97316" />;
    if (cat === 'hazard') return <BiohazardIcon className={className} color="#84CC16" />;
    if (cat === 'medical') return <MedkitCrossIcon className={className} />;
    if (cat === 'gamemaker') return <CrosshairTargetIcon className={className} color={isNegativeSpotlight ? '#EF4444' : '#F97316'} />;
    if (cat === 'sponsor') return <CrosshairTargetIcon className={className} color="#22C55E" />;
    if (cat === 'supply') return <CrossedRiflesIcon className={className} />;
    if (cat === 'character') return <EvolutionHelixIcon className={className} colorA="#F97316" colorB="#22C55E" />;
  }
  if (themeId === 'arena_avp_pyramid') {
    if (eventCat === 'arena' || isVictorAnnouncement) {
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 3L21 19H3L12 3Z" stroke="#22D3EE" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M12 8.5L16.5 16.5H7.5L12 8.5Z" stroke="#A3E635" strokeWidth="1.4" strokeLinejoin="round" />
          <circle cx="12" cy="14" r="1.4" fill="#EF4444" />
        </svg>
      );
    }
    if (cat === 'combat') return <PlasmaBlasterIcon className={className} color="#22D3EE" />;
    if (cat === 'hazard') return <BiohazardIcon className={className} color="#A3E635" />;
    if (cat === 'medical') return <MedkitCrossIcon className={className} />;
    if (cat === 'gamemaker') return <CrtMonitorIcon className={className} color={isNegativeSpotlight ? '#EF4444' : '#22D3EE'} />;
    if (cat === 'sponsor') return <CrosshairTargetIcon className={className} color="#22D3EE" />;
    if (cat === 'supply') return <DataCubeIcon className={className} color="#22D3EE" />;
    if (cat === 'character') return <EvolutionHelixIcon className={className} colorA="#22D3EE" colorB="#A3E635" />;
  }
  if (themeId === 'arena_machine_wasteland' || themeId === 'arena_mars') {
    if (isVictorAnnouncement) return <StarshipIcon className={className} />;
    if (cat === 'combat') return <PlasmaBlasterIcon className={className} color="#38BDF8" />;
    if (cat === 'supply') return <DataCubeIcon className={className} color="#38BDF8" />;
    if (cat === 'gamemaker') return <TerminalCodeIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'sponsor') return <CrtMonitorIcon className={className} color="#22D3EE" />;
    if (eventCat === 'arena') return <BiodomeGridIcon className={className} />;
    if (cat === 'character') return <EvolutionHelixIcon className={className} colorA="#38BDF8" colorB="#FACC15" />;
  }
  if (themeId === 'arena_matrix_construct') {
    if (isVictorAnnouncement) return <CrtMonitorIcon className={className} color="#22C55E" />;
    if (cat === 'combat') return <MatrixPistolsIcon className={className} />;
    if (cat === 'supply') return <DataCubeIcon className={className} color="#22C55E" />;
    if (cat === 'gamemaker') return <TerminalCodeIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'medical') return <RedBluePillIcon className={className} />;
    if (cat === 'sponsor') return <FloppyDiskIcon className={className} />;
    if (cat === 'character') return <EvolutionHelixIcon className={className} colorA="#22C55E" colorB="#4ADE80" />;
  }
  if (themeId === 'arena_godzilla_tokyo') {
    if (isVictorAnnouncement) return <DorsalFinIcon className={className} />;
    if (eventCat === 'arena') return <TokyoTowerIcon className={className} />;
    if (cat === 'combat') return <AtomicBreathIcon className={className} />;
    if (cat === 'hazard') return <RadiationIcon className={className} color="#38BDF8" />;
    if (cat === 'gamemaker') return <CrtMonitorIcon className={className} color="#F97316" />;
    if (cat === 'character') return <EvolutionHelixIcon className={className} colorA="#38BDF8" colorB="#F97316" />;
  }
  if (themeId === 'arena_batman_gotham') {
    if (isVictorAnnouncement) return <BatSignalIcon className={className} />;
    if (cat === 'combat') return <BatarangIcon className={className} />;
    if (cat === 'wildlife') return <BatIcon className={className} />;
    if (cat === 'social') return <ComicBubbleIcon className={className} />;
    if (cat === 'sponsor') return <MagnifyingGlassIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'supply') return <NoirFedoraIcon className={className} />;
    if (cat === 'character') return <MoralScaleIcon className={className} color="#FACC15" />;
  }
  if (themeId === 'arena_spiderman_nyc') {
    if (isVictorAnnouncement) return <SpiderMaskIcon className={className} />;
    if (cat === 'combat') return <ComicStarburstIcon className={className} />;
    if (cat === 'movement') return <SpiderWebIcon className={className} />;
    if (cat === 'social') return <ComicBubbleIcon className={className} />;
    if (cat === 'sponsor') return <RecCameraIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'character') return <ComicOriginIcon className={className} />;
  }
  if (themeId === 'arena_xmen_mansion') {
    if (isVictorAnnouncement) return <XCrestIcon className={className} />;
    if (cat === 'combat') return <WolverineClawsIcon className={className} />;
    if (cat === 'social') return <ComicBubbleIcon className={className} />;
    if (cat === 'gamemaker') return <CrtMonitorIcon className={className} color="#FACC15" />;
    if (cat === 'sponsor') return <HeroMaskIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'character') return <EvolutionHelixIcon className={className} colorA="#FACC15" colorB="#38BDF8" />;
  }
  if (themeId === 'arena_green_lantern_oa') {
    if (isVictorAnnouncement) return <PowerRingIcon className={className} />;
    if (cat === 'combat') return <LanternConstructFistIcon className={className} />;
    if (cat === 'sponsor') return <HeroMaskIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'social') return <ComicBubbleIcon className={className} />;
    if (eventCat === 'arena') return <PowerRingIcon className={className} />;
    if (cat === 'character') return <ComicOriginIcon className={className} />;
  }
  if (themeId === 'arena_marvel_universe' || themeId === 'arena_dc_universe') {
    if (isVictorAnnouncement) return <HeroMaskIcon className={className} />;
    if (cat === 'combat') return <ComicStarburstIcon className={className} />;
    if (cat === 'social') return <ComicBubbleIcon className={className} />;
    if (cat === 'sponsor') return <PatriotShieldIcon className={className} />;
    if (eventCat === 'arena') return <SparklerIcon className={className} />;
    if (cat === 'character') return <ComicOriginIcon className={className} />;
  }
  if (themeId === 'arena_mortal_kombat_outworld') {
    if (isVictorAnnouncement) return <DragonCrestIcon className={className} />;
    if (cat === 'combat') return <CrossedKatanasIcon className={className} colorA="#EF4444" colorB="#FACC15" />;
    if (eventCat === 'arena') return <VolcanoConeIcon className={className} />;
    if (cat === 'hazard') return <GhostIcon className={className} />;
    if (cat === 'sponsor') return <ChaliceIcon className={className} color="#F59E0B" />;
    if (cat === 'character') return <DestinyRuneIcon className={className} color="#EF4444" />;
  }
  if (themeId?.startsWith('arena_lotr_')) {
    if (isVictorAnnouncement) return <OneRingIcon className={className} />;
    if (cat === 'supply') return <ParchmentScrollIcon className={className} />;
    if (cat === 'sponsor') return <ElvenLeafIcon className={className} />;
    if (cat === 'gamemaker') return <WaxSealIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'romance') return <ChaliceIcon className={className} />;
    if (cat === 'character') return <DestinyRuneIcon className={className} color="#FACC15" />;
    if (cat === 'combat') {
      if (themeId === 'arena_lotr_moria' || themeId === 'arena_lotr_erebor') {
        return <CrossedAxesIcon className={className} color="#F59E0B" />;
      }
      if (
        themeId === 'arena_lotr_rivendell' ||
        themeId === 'arena_lotr_lothlorien' ||
        themeId === 'arena_lotr_mirkwood' ||
        themeId === 'arena_lotr_shire'
      ) {
        return <ElvenBowIcon className={className} />;
      }
      return <CrossedBroadswordsIcon className={className} colorA="#E2E8F0" colorB="#FACC15" />;
    }
    if ((themeId === 'arena_lotr_mordor' || themeId === 'arena_lotr_isengard') && eventCat === 'arena') {
      return <EyeOfSauronIcon className={className} />;
    }
    if ((themeId === 'arena_lotr_moria' || themeId === 'arena_lotr_erebor') && eventCat === 'arena') {
      return <MountainPeakIcon className={className} />;
    }
  }
  if (themeId === 'arena_camelot' || themeId === 'arena_grimm_fairytale') {
    if (isVictorAnnouncement) return <LaurelWreathIcon className={className} />;
    if (cat === 'supply') return <ParchmentScrollIcon className={className} />;
    if (cat === 'sponsor') return <WaxSealIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'gamemaker') return <QuillPenIcon className={className} />;
    if (cat === 'romance') return <ChaliceIcon className={className} />;
    if (cat === 'combat') return <CrossedBroadswordsIcon className={className} colorA="#E2E8F0" colorB="#F59E0B" />;
    if (cat === 'character') return <DestinyRuneIcon className={className} color="#F59E0B" />;
  }
  if (themeId === 'arena_elven_forest') {
    if (isVictorAnnouncement) return <LaurelWreathIcon className={className} />;
    if (cat === 'combat') return <ElvenBowIcon className={className} />;
    if (cat === 'movement') return <ElvenLeafIcon className={className} />;
    if (cat === 'supply') return <ParchmentScrollIcon className={className} />;
    if (cat === 'medical') return <PotionIcon className={className} />;
    if (cat === 'romance') return <ChaliceIcon className={className} color="#34D399" />;
  }
  if (themeId === 'arena_warzone' || themeId === 'arena_modern_city' || themeId === 'arena_abandoned_subway') {
    if (cat === 'combat') return <CrossedRiflesIcon className={className} />;
    if (cat === 'medical') return <MedkitCrossIcon className={className} />;
    if (cat === 'hazard') return <NavalMineIcon className={className} color="#F59E0B" />;
    if (cat === 'gamemaker') return <CrtMonitorIcon className={className} color="#94A3B8" />;
    if (cat === 'sponsor') return <CrosshairTargetIcon className={className} color={isNegativeSpotlight ? '#EF4444' : '#38BDF8'} />;
  }
  if (themeId === 'arena_feudal_japan') {
    if (isVictorAnnouncement) return <SunBurstVictorIcon className={className} color="#EF4444" />;
    if (cat === 'combat') return <CrossedKatanasIcon className={className} />;
    if (eventCat === 'arena') return <ToriiGateIcon className={className} />;
    if (cat === 'romance') return <SakuraBlossomIcon className={className} />;
    if (cat === 'weather') return <GreatWaveIcon className={className} />;
    if (cat === 'sponsor') return <WaxSealIcon className={className} negative={isNegativeSpotlight} />;
  }
  if (themeId === 'arena_mystical_china') {
    if (isVictorAnnouncement) return <DragonCrestIcon className={className} />;
    if (cat === 'combat') return <CrossedKatanasIcon className={className} colorA="#EF4444" colorB="#FACC15" />;
    if (cat === 'supply') return <ParchmentScrollIcon className={className} />;
    if (cat === 'romance') return <SakuraBlossomIcon className={className} />;
    if (eventCat === 'arena') return <FireworkBurstIcon className={className} color="#EF4444" />;
  }
  if (themeId === 'arena_ancient_egypt') {
    if (isVictorAnnouncement) return <SunBurstVictorIcon className={className} color="#FACC15" />;
    if (eventCat === 'arena') return <PyramidIcon className={className} />;
    if (cat === 'combat') return <CrossedScimitarsIcon className={className} />;
    if (cat === 'medical') return <AnkhIcon className={className} />;
    if (cat === 'supply') return <ChaliceIcon className={className} color="#F59E0B" />;
    if (cat === 'sponsor') return <HourglassIcon className={className} color="#F59E0B" />;
    if (cat === 'movement') return <CompassRoseIcon className={className} />;
  }
  if (themeId === 'arena_arabian_nights') {
    if (isVictorAnnouncement) return <CrescentMoonIcon className={className} color="#FACC15" />;
    if (cat === 'combat') return <CrossedScimitarsIcon className={className} />;
    if (cat === 'sponsor') return <MagicLampIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'supply') return <ChaliceIcon className={className} color="#F59E0B" />;
    if (cat === 'gamemaker') return <HourglassIcon className={className} color="#F59E0B" />;
    if (cat === 'movement') return <CompassRoseIcon className={className} />;
  }
  if (themeId === 'arena_mesoamerica') {
    if (isVictorAnnouncement) return <SunBurstVictorIcon className={className} color="#F59E0B" />;
    if (eventCat === 'arena') return <PyramidIcon className={className} />;
    if (cat === 'combat') return <ObsidianClubIcon className={className} />;
    if (cat === 'supply') return <ChaliceIcon className={className} color="#FACC15" />;
    if (cat === 'movement') return <CompassRoseIcon className={className} />;
  }
  if (themeId === 'arena_ancient_greece') {
    if (isVictorAnnouncement) return <LaurelWreathIcon className={className} />;
    if (cat === 'combat') return <HopliteShieldSpearsIcon className={className} />;
    if (eventCat === 'arena') return <TempleColumnsIcon className={className} />;
    if (cat === 'supply') return <ChaliceIcon className={className} color="#FACC15" />;
    if (cat === 'sponsor') return <GreekHelmIcon className={className} />;
  }
  if (themeId === 'arena_norse_myth') {
    if (isVictorAnnouncement) return <VikingHelmIcon className={className} />;
    if (cat === 'combat') return <CrossedAxesIcon className={className} color="#38BDF8" />;
    if (cat === 'weather') return <SnowflakeIcon className={className} />;
    if (cat === 'movement') return <CompassRoseIcon className={className} />;
    if (eventCat === 'arena') return <MountainPeakIcon className={className} />;
  }
  if (themeId === 'arena_wild_west') {
    if (isVictorAnnouncement) return <SheriffStarIcon className={className} />;
    if (cat === 'combat') return <CrossedRevolversIcon className={className} />;
    if (eventCat === 'arena') return <CactusIcon className={className} />;
    if (cat === 'movement') return <HorseshoeIcon className={className} />;
    if (cat === 'supply') return <SpyglassIcon className={className} />;
    if (cat === 'sponsor') return <HourglassIcon className={className} color="#F59E0B" />;
  }
  if (themeId === 'arena_pirate_cove') {
    if (isVictorAnnouncement) return <CompassRoseIcon className={className} />;
    if (cat === 'combat') return <CrossedCutlassesIcon className={className} />;
    if (cat === 'supply') return <SpyglassIcon className={className} />;
    if (eventCat === 'arena') return <AnchorIcon className={className} />;
    if (cat === 'hazard') return <NavalMineIcon className={className} color="#F59E0B" />;
    if (cat === 'sponsor') return <ChaliceIcon className={className} color="#FACC15" />;
  }
  if (themeId === 'arena_atlantis') {
    if (isVictorAnnouncement) return <AnchorIcon className={className} />;
    if (cat === 'combat') return <CrossedTridentsIcon className={className} />;
    if (cat === 'weather') return <GreatWaveIcon className={className} />;
    if (cat === 'movement') return <CompassRoseIcon className={className} />;
    if (cat === 'supply') return <CoralShellIcon className={className} />;
    if (cat === 'hazard') return <WaterDropletIcon className={className} color="#38BDF8" />;
  }
  if (themeId === 'arena_sinking_ocean_liner') {
    if (isVictorAnnouncement) return <AnchorIcon className={className} />;
    if (cat === 'combat') return <CrossedHarpoonsIcon className={className} />;
    if (eventCat === 'arena') return <IcebergIcon className={className} />;
    if (cat === 'hazard') return <IcebergIcon className={className} />;
    if (cat === 'medical') return <LifebuoyIcon className={className} />;
    if (cat === 'weather') return <GreatWaveIcon className={className} />;
    if (cat === 'movement') return <CompassRoseIcon className={className} />;
  }
  if (themeId === 'arena_sky_armada') {
    if (isVictorAnnouncement) return <AirshipIcon className={className} />;
    if (eventCat === 'arena') return <BrassGearIcon className={className} />;
    if (cat === 'combat') return <CrossedBrassFlintlocksIcon className={className} />;
    if (cat === 'supply') return <SpyglassIcon className={className} />;
    if (cat === 'gamemaker') return <HourglassIcon className={className} color="#D99B26" />;
    if (cat === 'movement') return <CompassRoseIcon className={className} />;
  }
  if (themeId === 'arena_victorian_london') {
    if (isVictorAnnouncement) return <NoirFedoraIcon className={className} />;
    if (eventCat === 'arena') return <GasLampIcon className={className} />;
    if (cat === 'hazard') return <GasLampIcon className={className} />;
    if (cat === 'combat') return <CrossedRapiersIcon className={className} colorA="#CBD5E1" colorB="#F59E0B" />;
    if (cat === 'sponsor') return <MagnifyingGlassIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'gamemaker') return <MidnightClockIcon className={className} negative={isNegativeSpotlight} />;
  }
  if (themeId === 'arena_mirror_citadel') {
    if (isVictorAnnouncement) return <PrismDiamondIcon className={className} />;
    if (cat === 'combat') return <CrossedRapiersIcon className={className} colorA="#67E8F9" colorB="#C084FC" />;
    if (eventCat === 'arena') return <RoseWindowIcon className={className} />;
    if (cat === 'supply') return <CrystalClusterIcon className={className} />;
    if (cat === 'sponsor') return <GlassOrbIcon className={className} />;
  }
  if (themeId === 'arena_renaissance') {
    if (isVictorAnnouncement) return <LaurelWreathIcon className={className} />;
    if (cat === 'combat') return <CrossedRapiersIcon className={className} colorA="#FACC15" colorB="#EF4444" />;
    if (cat === 'supply') return <ParchmentScrollIcon className={className} />;
    if (cat === 'sponsor') return <WaxSealIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'gamemaker') return <QuillPenIcon className={className} />;
    if (cat === 'romance') return <ChaliceIcon className={className} />;
  }
  if (themeId === 'arena_roaring_twenties') {
    if (isVictorAnnouncement) return <DecoFanIcon className={className} />;
    if (cat === 'combat') return <CrosshairTargetIcon className={className} color="#F59E0B" />;
    if (cat === 'supply') return <ChampagneFluteIcon className={className} />;
    if (cat === 'social') return <NoirFedoraIcon className={className} />;
    if (cat === 'gamemaker') return <VinylRecordIcon className={className} />;
    if (cat === 'sponsor') return <PrismDiamondIcon className={className} />;
  }
  if (themeId === 'arena_wizard_school') {
    if (isVictorAnnouncement) return <WitchHatIcon className={className} />;
    if (cat === 'combat') return <WizardWandIcon className={className} />;
    if (cat === 'supply') return <TarotCardIcon className={className} />;
    if (cat === 'medical') return <PotionIcon className={className} />;
    if (cat === 'weather') return <CrescentMoonIcon className={className} />;
    if (cat === 'sponsor') return <CrystalBallIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'character') return <DestinyRuneIcon className={className} color="#C084FC" />;
  }
  if (themeId === 'arena_celestial_heavens' || themeId === 'arena_elemental_kingdom') {
    if (isVictorAnnouncement) return <SunBurstVictorIcon className={className} color="#FACC15" />;
    if (cat === 'weather') return <CrescentMoonIcon className={className} />;
    if (cat === 'supply') return <TarotCardIcon className={className} />;
    if (cat === 'sponsor') return <RoseWindowIcon className={className} />;
    if (cat === 'medical') return <ChaliceIcon className={className} color="#FACC15" />;
    if (cat === 'combat') return <MasterSwordIcon className={className} />;
    if (cat === 'character') return <DestinyRuneIcon className={className} color="#FACC15" />;
  }
  if (themeId === 'arena_hades_underworld' || themeId === 'arena_infernal_hellscape') {
    if (isVictorAnnouncement) return <HellfireCrownIcon className={className} />;
    if (cat === 'combat') return <BidentSpearIcon className={className} />;
    if (eventCat === 'arena') return <VolcanoConeIcon className={className} />;
    if (cat === 'hazard') return <GhostIcon className={className} />;
    if (cat === 'medical') return <PotionIcon className={className} />;
    if (cat === 'character') return <MoralScaleIcon className={className} color="#F97316" />;
  }
  if (themeId === 'arena_arctic_station') {
    if (cat === 'combat') return <FlamethrowerIcon className={className} />;
    if (cat === 'weather') return <SnowflakeIcon className={className} />;
    if (cat === 'medical') return <PetriDishIcon className={className} />;
    if (cat === 'hazard') return <BiohazardIcon className={className} color="#F472B6" />;
    if (cat === 'gamemaker') return <CrtMonitorIcon className={className} color="#38BDF8" />;
    if (cat === 'movement') return <CompassRoseIcon className={className} />;
  }
  if (themeId === 'arena_ice_age') {
    if (cat === 'weather') return <SnowflakeIcon className={className} />;
    if (eventCat === 'arena') return <MountainPeakIcon className={className} />;
    if (cat === 'combat') return <CrossedHarpoonsIcon className={className} />;
    if (cat === 'movement') return <CompassRoseIcon className={className} />;
  }
  if (themeId === 'arena_jurassic_caldera') {
    if (isVictorAnnouncement) return <TrexSkullIcon className={className} />;
    if (cat === 'combat') return <DinoClawIcon className={className} />;
    if (eventCat === 'arena') return <VolcanoConeIcon className={className} />;
    if (cat === 'supply') return <AmberFossilIcon className={className} />;
    if (cat === 'sponsor') return <AmberFossilIcon className={className} />;
    if (cat === 'medical') return <MedkitCrossIcon className={className} />;
    if (cat === 'character') return <EvolutionHelixIcon className={className} colorA="#F59E0B" colorB="#4ADE80" />;
  }
  if (themeId === 'arena_dune_arrakis') {
    if (isVictorAnnouncement) return <SunBurstVictorIcon className={className} color="#F59E0B" />;
    if (eventCat === 'arena') return <SandwormIcon className={className} />;
    if (cat === 'weather') return <OutrunSunIcon className={className} />;
    if (cat === 'supply') return <SpyglassIcon className={className} />;
    if (cat === 'combat') return <CrossedScimitarsIcon className={className} />;
    if (cat === 'movement') return <CompassRoseIcon className={className} />;
    if (cat === 'character') return <DestinyRuneIcon className={className} color="#38BDF8" />;
  }
  if (themeId === 'arena_fallout_wasteland') {
    if (isVictorAnnouncement) return <VaultGearIcon className={className} />;
    if (cat === 'hazard') return <RadiationIcon className={className} color="#A3E635" />;
    if (cat === 'combat') return <CrossedLaserRiflesIcon className={className} />;
    if (cat === 'medical') return <MedkitCrossIcon className={className} />;
    if (cat === 'gamemaker') return <CrtMonitorIcon className={className} color="#22C55E" />;
    if (cat === 'supply') return <DataCubeIcon className={className} color="#FACC15" />;
    if (cat === 'character') return <LevelUpStarIcon className={className} color="#4ADE80" />;
  }
  if (themeId === 'arena_zelda_hyrule') {
    if (isVictorAnnouncement) return <TriforceIcon className={className} />;
    if (cat === 'combat') return <MasterSwordIcon className={className} />;
    if (cat === 'supply') return <PixelChestIcon className={className} />;
    if (cat === 'medical') return <PotionIcon className={className} />;
    if (cat === 'romance') return <PixelHeartIcon className={className} />;
    if (cat === 'sponsor') return <CrystalClusterIcon className={className} />;
    if (cat === 'character') return <TriforceIcon className={className} />;
  }
  if (themeId === 'arena_monster_tamer') {
    if (isVictorAnnouncement) return <CaptureOrbIcon className={className} />;
    if (cat === 'combat') return <ThunderBoltIcon className={className} />;
    if (eventCat === 'arena') return <GymBadgeIcon className={className} />;
    if (cat === 'supply') return <CaptureOrbIcon className={className} />;
    if (cat === 'medical') return <PotionIcon className={className} />;
    if (cat === 'sponsor') return <GymBadgeIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'character') return <EvolutionHelixIcon className={className} colorA="#38BDF8" colorB="#FACC15" />;
  }
  if (themeId === 'arena_the_backrooms') {
    if (eventCat === 'arena') return <FluorescentLightIcon className={className} />;
    if (cat === 'hazard') return <GhostIcon className={className} />;
    if (cat === 'movement') return <RetroCursorIcon className={className} />;
    if (cat === 'gamemaker') return <VhsTapeIcon className={className} />;
    if (cat === 'supply') return <ManilaFolderIcon className={className} />;
  }
  if (themeId === 'arena_microscopic_petri') {
    if (eventCat === 'arena') return <PetriDishIcon className={className} />;
    if (cat === 'hazard') return <BiohazardIcon className={className} color="#4ADE80" />;
    if (cat === 'medical') return <PotionIcon className={className} />;
    if (cat === 'supply') return <GlassOrbIcon className={className} />;
    if (cat === 'weather') return <WaterDropletIcon className={className} color="#4ADE80" />;
    if (cat === 'character') return <EvolutionHelixIcon className={className} colorA="#4ADE80" colorB="#2DD4BF" />;
  }
  if (themeId === 'arena_living_leviathan') {
    if (eventCat === 'arena') return <GreatWaveIcon className={className} />;
    if (cat === 'hazard') return <WispLanternIcon className={className} />;
    if (cat === 'medical') return <PotionIcon className={className} />;
    if (cat === 'supply') return <AnchorIcon className={className} />;
    if (cat === 'combat') return <CrossedHarpoonsIcon className={className} />;
  }
  if (themeId === 'arena_abandoned_waterpark') {
    if (cat === 'weather') return <WaterDropletIcon className={className} color="#38BDF8" />;
    if (eventCat === 'arena') return <GreatWaveIcon className={className} />;
    if (cat === 'medical') return <LifebuoyIcon className={className} />;
    if (cat === 'sponsor') return <LifebuoyIcon className={className} />;
    if (cat === 'hazard') return <GhostIcon className={className} />;
    if (cat === 'supply') return <GlassOrbIcon className={className} />;
  }
  if (themeId === 'arena_fnaf_pizzeria') {
    if (eventCat === 'arena') return <ThunderBoltIcon className={className} />;
    if (cat === 'hazard') return <GhostIcon className={className} />;
    if (cat === 'combat') return <CrossedRiotBatonsIcon className={className} />;
    if (cat === 'gamemaker') return <VhsTapeIcon className={className} />;
    if (cat === 'supply') return <GlassOrbIcon className={className} />;
    if (cat === 'medical') return <MedkitCrossIcon className={className} />;
  }
  if (themeId === 'arena_alcatraz_prison') {
    if (eventCat === 'arena') return <PrisonBarsIcon className={className} />;
    if (cat === 'combat') return <CrossedRiotBatonsIcon className={className} />;
    if (cat === 'hazard') return <NavalMineIcon className={className} color="#F59E0B" />;
    if (cat === 'gamemaker') return <RedactedStampIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'movement') return <AnchorIcon className={className} />;
    if (cat === 'medical') return <MedkitCrossIcon className={className} />;
    if (cat === 'character') return <MoralScaleIcon className={className} color="#94A3B8" />;
  }
  if (themeId === 'arena_tropical_island') {
    if (isVictorAnnouncement) return <SunBurstVictorIcon className={className} color="#FACC15" />;
    if (eventCat === 'arena') return <PalmTreeIcon className={className} />;
    if (cat === 'combat') return <CrossedTridentsIcon className={className} />;
    if (cat === 'supply') return <CoconutDrinkIcon className={className} />;
    if (cat === 'sponsor') return <CoralShellIcon className={className} negative={isNegativeSpotlight} />;
    if (cat === 'romance') return <TropicalHibiscusIcon className={className} />;
    if (cat === 'weather') return <GreatWaveIcon className={className} />;
    if (cat === 'movement') return <CompassRoseIcon className={className} />;
  }
  if (themeId === 'arena_dragon_rider_peaks') {
    if (isVictorAnnouncement) return <DragonCrestIcon className={className} />;
    if (cat === 'combat') return <DragonFlameWingsIcon className={className} />;
    if (cat === 'supply') return <DragonEggIcon className={className} />;
    if (eventCat === 'arena') return <VolcanoConeIcon className={className} />;
    if (cat === 'weather') return <ThunderBoltIcon className={className} />;
    if (cat === 'movement') return <MountainPeakIcon className={className} />;
    if (cat === 'sponsor') return <DragonEggIcon className={className} />;
  }
  if (themeId === 'arena_zombie_apocalypse') {
    if (cat === 'combat') return <BarbedBatIcon className={className} />;
    if (cat === 'hazard') return <BiohazardIcon className={className} color="#A3E635" />;
    if (eventCat === 'arena') return <BiohazardIcon className={className} color="#EF4444" />;
    if (cat === 'medical') return <MedkitCrossIcon className={className} />;
    if (cat === 'gamemaker') return <CrtMonitorIcon className={className} color="#94A3B8" />;
  }
  if (themeId === 'arena_mad_max') {
    if (isVictorAnnouncement) return <FlamingWheelIcon className={className} />;
    if (eventCat === 'arena') return <FlamingWheelIcon className={className} />;
    if (cat === 'combat') return <CrossedThunderpoonsIcon className={className} />;
    if (cat === 'supply') return <GasCanIcon className={className} />;
    if (cat === 'hazard') return <RadiationIcon className={className} color="#F59E0B" />;
    if (cat === 'medical') return <MedkitCrossIcon className={className} />;
  }
  if (themeId === 'arena_mushroom_forest') {
    if (eventCat === 'arena') return <GlowingMushroomIcon className={className} />;
    if (cat === 'supply') return <GlowingMushroomIcon className={className} />;
    if (cat === 'hazard') return <WispLanternIcon className={className} />;
    if (cat === 'medical') return <PotionIcon className={className} />;
    if (cat === 'weather') return <CrescentMoonIcon className={className} color="#C084FC" />;
  }
  if (themeId === 'arena_shreks_swamp') {
    if (isVictorAnnouncement) return <SwampOnionIcon className={className} />;
    if (cat === 'supply') return <SwampOnionIcon className={className} />;
    if (cat === 'hazard') return <WispLanternIcon className={className} />;
    if (cat === 'medical') return <PotionIcon className={className} />;
    if (cat === 'weather') return <CrescentMoonIcon className={className} color="#A3E635" />;
  }
  if (themeId === 'arena_willy_wonka_factory') {
    if (isVictorAnnouncement || cat === 'gamemaker' || cat === 'sponsor') {
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="2.5" y="6" width="19" height="12" rx="2" fill="#F5C542" stroke="#FEF08A" strokeWidth="1.5" />
          <rect x="5" y="8.5" width="14" height="7" rx="1" stroke="#78350F" strokeWidth="1.2" strokeDasharray="2 1.5" />
          <polygon points="12,9.3 12.8,11.1 14.8,11.3 13.3,12.5 13.7,14.4 12,13.4 10.3,14.4 10.7,12.5 9.2,11.3 11.2,11.1" fill="#581C87" />
        </svg>
      );
    }
    if (eventCat === 'arena' || cat === 'weather') {
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="7" y="5" width="10" height="10" rx="1.5" fill="#6B21A8" stroke="#E879F9" strokeWidth="1.4" />
          <rect x="7" y="11.5" width="10" height="2.4" fill="#F5C542" />
          <rect x="4" y="15" width="16" height="3.2" rx="1.6" fill="#581C87" stroke="#F5C542" strokeWidth="1.2" />
        </svg>
      );
    }
    if (cat === 'supply') return <PotionIcon className={className} />;
    if (cat === 'hazard') return <WispLanternIcon className={className} />;
    if (cat === 'medical') return <PotionIcon className={className} />;
  }
  if (themeId === 'arena_labyrinth_maze') {
    if (isVictorAnnouncement || eventCat === 'arena' || cat === 'movement') {
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" stroke="#D4AF37" strokeWidth="1.6" strokeDasharray="13 3.5" />
          <circle cx="12" cy="12" r="6" stroke="#F5DFA0" strokeWidth="1.5" strokeDasharray="8.5 3" />
          <circle cx="12" cy="12" r="2.4" fill="#D4AF37" />
        </svg>
      );
    }
    if (cat === 'combat' || cat === 'hazard') {
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4.5 9C3.5 5.2 6.8 3.5 8.8 6.8L15.2 6.8C17.2 3.5 20.5 5.2 19.5 9C18 12.6 15.8 16.5 12 19.2C8.2 16.5 6 12.6 4.5 9Z"
            fill="#92400E"
            stroke="#F5D76E"
            strokeWidth="1.5"
          />
          <circle cx="9.6" cy="11.5" r="1.1" fill="#FEF08A" />
          <circle cx="14.4" cy="11.5" r="1.1" fill="#FEF08A" />
        </svg>
      );
    }
    if (cat === 'supply' || cat === 'sponsor') {
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="9" cy="12" r="4.2" stroke="#F5D76E" strokeWidth="1.8" />
          <path d="M13.2 12H20.5M17.5 12V15.2M20 12V14.4" stroke="#D4AF37" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    }
  }
  if (themeId === 'arena_giant_insect_hive') {
    if (eventCat === 'arena') return <HoneycombHexIcon className={className} />;
    if (cat === 'supply') return <HoneycombHexIcon className={className} />;
    if (cat === 'combat') return <InsectMandiblesIcon className={className} />;
    if (cat === 'hazard') return <BiohazardIcon className={className} color="#F59E0B" />;
  }
  if (themeId === 'arena_alien_jungle') {
    if (eventCat === 'arena') return <GlowingMushroomIcon className={className} />;
    if (cat === 'hazard') return <BiohazardIcon className={className} color="#C084FC" />;
    if (cat === 'supply') return <CrystalClusterIcon className={className} />;
    if (cat === 'combat') return <PlasmaBlasterIcon className={className} color="#C084FC" />;
  }
  if (themeId === 'arena_springfield') {
    if (isVictorAnnouncement) return <PinkDonutIcon className={className} />;
    if (cat === 'combat') return <CartoonMalletIcon className={className} />;
    if (eventCat === 'arena') return <CoolingTowerIcon className={className} />;
    if (cat === 'supply') return <PinkDonutIcon className={className} />;
    if (cat === 'wildlife') return <ThreeEyedFishIcon className={className} />;
    if (cat === 'social') return <ComicBubbleIcon className={className} />;
    if (cat === 'hazard') return <RadiationIcon className={className} color="#A3E635" />;
    if (cat === 'gamemaker') return <CrtMonitorIcon className={className} color="#38BDF8" />;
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
    case 'character':
      return <CharacterEvolutionIcon className={className} />;
    case 'revival':
      return <HeartPulse className={`${className} text-[#34D399]`} />;
    default:
      return <Shield className={`${className} text-[#94A3B8]`} />;
  }
};
