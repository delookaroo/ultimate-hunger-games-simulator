import React from 'react';
import { Award, Crown, Flame, Star } from 'lucide-react';

interface TributeMasteryIconsProps {
  isPastVictor?: boolean;
  pastWins?: number;
  isVictorQuellWinner?: boolean;
  victorQuellWins?: number;
  isInductedLegend?: boolean;
  hasAllBadges?: boolean;
  showWinCount?: boolean;
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}

export const TributeMasteryIcons: React.FC<TributeMasteryIconsProps> = ({
  isPastVictor = false,
  pastWins = 0,
  isVictorQuellWinner = false,
  victorQuellWins = 0,
  isInductedLegend = false,
  hasAllBadges = false,
  showWinCount = false,
  size = 'sm',
  className = '',
}) => {
  const wonBefore = isPastVictor || pastWins > 0;
  const wonQuell = isVictorQuellWinner || victorQuellWins > 0;

  if (!wonBefore && !wonQuell && !isInductedLegend && !hasAllBadges) return null;

  const iconCls =
    size === 'xs'
      ? 'w-3 h-3'
      : size === 'md'
      ? 'w-4 h-4'
      : 'w-3.5 h-3.5';

  const pastVictorTitle =
    pastWins > 0
      ? `Past Victor (${pastWins} ${pastWins === 1 ? 'win' : 'wins'})`
      : 'Past Victor (Has Won a Game)';

  const quellTitle =
    victorQuellWins > 0
      ? `Victor Quell Champion (${victorQuellWins} ${victorQuellWins === 1 ? 'Quell win' : 'Quell wins'})`
      : 'Victor Quell Champion';

  return (
    <span className={`inline-flex items-center gap-1 shrink-0 ${className}`}>
      {wonBefore && (
        <span
          title={pastVictorTitle}
          aria-label={pastVictorTitle}
          className="inline-flex items-center gap-0.5 text-[#D4AF37]"
        >
          <Crown className={iconCls} />
          {showWinCount && pastWins > 0 && (
            <span className="text-[10px] font-mono font-semibold text-[#F5D76E]">
              {pastWins}x
            </span>
          )}
        </span>
      )}
      {wonQuell && (
        <span
          title={quellTitle}
          aria-label={quellTitle}
          className="inline-flex items-center gap-0.5 text-[#FB923C]"
        >
          <Flame className={iconCls} />
          {showWinCount && victorQuellWins > 1 && (
            <span className="text-[10px] font-mono font-semibold text-[#FDBA74]">
              {victorQuellWins}x
            </span>
          )}
        </span>
      )}
      {isInductedLegend && (
        <span
          title="Hall of Fame Inducted Legend"
          aria-label="Hall of Fame Inducted Legend"
          className="inline-flex items-center text-[#C084FC]"
        >
          <Star className={`${iconCls} fill-[#C084FC]/30`} />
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
