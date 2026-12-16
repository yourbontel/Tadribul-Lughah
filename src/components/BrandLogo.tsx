import React from 'react';
import brandLogoImg from '../assets/tadribul-lughah-logo.png';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  stacked?: boolean;
  inverted?: boolean;
  subtitle?: string;
  arabicSubtitle?: string;
  hideWordmark?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  stacked = false,
  inverted = false,
  subtitle,
  arabicSubtitle,
  hideWordmark = false,
  className = '',
}) => {
  const iconDim =
    size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-12 h-12' : 'w-9 h-9';

  const markFrameClass = inverted
    ? 'ring-1 ring-white/25'
    : 'ring-1 ring-[var(--color-strong)]/45';

  if (stacked) {
    return (
      <div className={`flex flex-col items-start gap-3 ${className}`}>
        <img
          src={brandLogoImg}
          alt="Logo Tadribul Lughah"
          className={`${iconDim} ${markFrameClass} shrink-0 block object-cover`}
        />
        {!hideWordmark && (
          <div className="space-y-1">
            <div
              className={`font-display font-bold uppercase tracking-[0.09em] leading-[1.12] text-[15px] ${
                inverted ? 'text-white' : 'text-[var(--color-primary)]'
              }`}
            >
              Tadribul
              <br />
              Lughah
            </div>
            {arabicSubtitle && (
              <div
                dir="rtl"
                lang="ar"
                className={`font-arabic-ui text-xs text-right ${
                  inverted
                    ? 'text-[var(--color-on-obsidian-muted)]'
                    : 'text-[var(--color-muted)]'
                }`}
              >
                {arabicSubtitle}
              </div>
            )}
            {subtitle && (
              <div
                className={`text-[11px] font-medium ${
                  inverted
                    ? 'text-[var(--color-on-obsidian-muted)]'
                    : 'text-[var(--color-muted)]'
                }`}
              >
                {subtitle}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2.5 min-w-0 ${className}`}>
      <img
        src={brandLogoImg}
        alt="Logo Tadribul Lughah"
        className={`${iconDim} ${markFrameClass} shrink-0 block object-cover`}
      />
      {!hideWordmark && (
        <span className="flex flex-col min-w-0 leading-tight">
          <span
            className={`font-display font-bold uppercase tracking-[0.08em] truncate ${
              size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-base' : 'text-[13px]'
            } ${inverted ? 'text-white' : 'text-[var(--color-primary)]'}`}
          >
            Tadribul Lughah
          </span>
          {subtitle && (
            <span
              className={`text-[11px] font-medium truncate ${
                inverted
                  ? 'text-[var(--color-on-obsidian-muted)]'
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
