import React, { useEffect, useState } from 'react';

interface TributeAvatarProps {
  src?: string;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  style?: React.CSSProperties;
  grayscale?: boolean;
  showFallback?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<TributeAvatarProps['size']>, string> = {
  xs: 'w-6 h-6',
  sm: 'w-8 h-8',
  md: 'w-10 h-10',
  lg: 'w-14 h-14',
  xl: 'w-20 h-20',
};

const FALLBACK_TEXT_CLASSES: Record<NonNullable<TributeAvatarProps['size']>, string> = {
  xs: 'text-[9px]',
  sm: 'text-[11px]',
  md: 'text-xs',
  lg: 'text-sm',
  xl: 'text-base',
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

export const TributeAvatar: React.FC<TributeAvatarProps> = ({
  src,
  name,
  size = 'sm',
  className = '',
  style,
  grayscale = false,
  showFallback = false,
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    if (!showFallback) return null;
    return (
      <span
        aria-hidden="true"
        style={style}
        className={`${SIZE_CLASSES[size]} ${FALLBACK_TEXT_CLASSES[size]} rounded-full inline-flex items-center justify-center font-mono font-bold tracking-tight border border-[#2A3441] shrink-0 bg-[#131920] text-[#CBD5E1] select-none ${
          grayscale ? 'grayscale opacity-65' : ''
        } ${className}`}
      >
        {getInitials(name)}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      style={style}
      className={`${SIZE_CLASSES[size]} rounded-full object-cover object-center border border-[#2A3441] shrink-0 bg-[#0F1419] ${
        grayscale ? 'grayscale opacity-75' : ''
      } ${className}`}
    />
  );
};
