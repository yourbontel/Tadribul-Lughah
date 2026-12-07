import React from 'react';
import logoSvg from '../assets/tadribul-lughah-logo.svg';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  inverted?: boolean;
  subtitle?: string;
  hideWordmark?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  inverted = false,
  subtitle,
  hideWordmark = false,
  className = '',
}) => {
  const iconDim =
    size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const titleSize =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-xl' : 'text-lg';

  return (
    <span className={`inline-flex items-center gap-2.5 min-w-0 ${className}`}>
      <img
        src={logoSvg}
        alt="Logo Tadribul Lughah"
        className={`${iconDim} rounded-lg shrink-0 shadow-xs`}
      />
      {!hideWordmark && (
        <span className="flex flex-col min-w-0 leading-tight">
          <span
            className={`font-display font-semibold tracking-tight truncate ${titleSize} ${
              inverted ? 'text-white' : 'text-[var(--color-text-primary)]'
            }`}
          >
            Tadribul Lughah
          </span>
          {subtitle && (
            <span
              className={`text-[11px] font-medium truncate ${
                inverted
                  ? 'text-[var(--color-gold-bright)]'
                  : 'text-[var(--color-muted)]'
              }`}
            >
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  );
};
