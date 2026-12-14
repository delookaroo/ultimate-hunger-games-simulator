import React from 'react';
import { Award, Crown } from 'lucide-react';

interface TributeMasteryIconsProps {
  isInductedLegend?: boolean;
  hasAllBadges?: boolean;
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}

export const TributeMasteryIcons: React.FC<TributeMasteryIconsProps> = ({
  isInductedLegend = false,
  hasAllBadges = false,
  size = 'sm',
  className = '',
}) => {
  if (!isInductedLegend && !hasAllBadges) return null;

  const iconCls =
    size === 'xs'
      ? 'w-3 h-3'
      : size === 'md'
      ? 'w-4 h-4'
      : 'w-3.5 h-3.5';

  return (
    <span className={`inline-flex items-center gap-1 shrink-0 ${className}`}>
      {isInductedLegend && (
        <span
          title="Hall of Fame Inducted Legend"
          aria-label="Hall of Fame Inducted Legend"
          className="inline-flex items-center text-[#D4AF37]"
        >
          <Crown className={iconCls} />
        </span>
      )}
      {hasAllBadges && (
        <span
          title="Earned All Tribute Badges"
          aria-label="Earned All Tribute Badges"
          className="inline-flex items-center text-[#34D399]"
        >
          <Award className={iconCls} />
        </span>
      )}
    </span>
  );
};
