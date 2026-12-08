import React, { useEffect, useState } from 'react';

interface TributeAvatarProps {
  src?: string;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  grayscale?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<TributeAvatarProps['size']>, string> = {
  xs: 'w-6 h-6',
  sm: 'w-8 h-8',
  md: 'w-10 h-10',
  lg: 'w-14 h-14',
  xl: 'w-20 h-20',
};

export const TributeAvatar: React.FC<TributeAvatarProps> = ({
  src,
  name,
  size = 'sm',
  className = '',
  grayscale = false,
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) return null;

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${SIZE_CLASSES[size]} rounded-full object-cover object-center border border-[#2A3441] shrink-0 bg-[#0F1419] ${
        grayscale ? 'grayscale opacity-75' : ''
      } ${className}`}
    />
  );
};
