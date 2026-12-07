import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useThemeMode } from '../utils/themeStore';

interface ThemeToggleProps {
  variant?: 'pill' | 'compact' | 'sidebar';
  collapsed?: boolean;
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  variant = 'pill',
  collapsed = false,
  className = '',
}) => {
  const { isDark, toggle } = useThemeMode();

  if (variant === 'sidebar') {
    return (
      <button
        type="button"
        onClick={toggle}
        title={isDark ? 'Pindah ke Mode Siang (Andalusia Sapphire)' : 'Pindah ke Mode Malam (Midnight Sapphire)'}
        aria-label={isDark ? 'Pindah ke Mode Siang' : 'Pindah ke Mode Malam'}
        className={`w-full flex items-center ${
          collapsed ? 'justify-center px-2' : 'justify-between px-3'
        } py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer bg-[var(--color-sidebar-active)] text-[var(--color-on-sidebar)] hover:brightness-110 border border-white/10 ${className}`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          {isDark ? (
            <Sun className="w-4 h-4 text-[var(--color-gold-bright)] shrink-0" />
          ) : (
            <Moon className="w-4 h-4 text-[var(--color-gold-bright)] shrink-0" />
          )}
          {!collapsed && (
            <span className="truncate">{isDark ? 'Mode Siang' : 'Mode Malam'}</span>
          )}
        </span>
        {!collapsed && (
          <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/10 text-[var(--color-gold-bright)]">
            {isDark ? 'Dark' : 'Light'}
          </span>
        )}
      </button>
    );
  }

  if (variant === 'compact') {
    return (
      <button
        type="button"
        onClick={toggle}
        title={isDark ? 'Pindah ke Mode Siang' : 'Pindah ke Mode Malam'}
        aria-label={isDark ? 'Pindah ke Mode Siang' : 'Pindah ke Mode Malam'}
        className={`inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--color-subtle)] bg-[var(--color-elevated)] text-[var(--color-text-primary)] hover:border-[var(--color-strong)] transition-colors cursor-pointer shrink-0 ${className}`}
      >
        {isDark ? (
          <Sun className="w-4 h-4 text-[var(--color-gold-bright)]" />
        ) : (
          <Moon className="w-4 h-4 text-[var(--color-brand-primary)]" />
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      title={isDark ? 'Pindah ke Mode Siang (Andalusia Sapphire)' : 'Pindah ke Mode Malam (Midnight Sapphire)'}
      aria-label={isDark ? 'Pindah ke Mode Siang' : 'Pindah ke Mode Malam'}
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[var(--color-subtle)] bg-[var(--color-elevated)] text-[var(--color-text-primary)] hover:border-[var(--color-strong)] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${className}`}
    >
      {isDark ? (
        <>
          <Sun className="w-3.5 h-3.5 text-[var(--color-gold-bright)]" />
          <span>Mode Siang</span>
        </>
      ) : (
        <>
          <Moon className="w-3.5 h-3.5 text-[var(--color-brand-primary)]" />
          <span>Mode Malam</span>
        </>
      )}
    </button>
  );
};
