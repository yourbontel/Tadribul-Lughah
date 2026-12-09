import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useThemeMode } from '../utils/themeStore';

interface ThemeToggleProps {
  variant?: 'pill' | 'compact' | 'sidebar' | 'text';
  collapsed?: boolean;
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  variant = 'text',
  collapsed = false,
  className = '',
}) => {
  const { isDark, toggle } = useThemeMode();

  if (variant === 'sidebar') {
    return (
      <button
        type="button"
        onClick={toggle}
        title={isDark ? 'Pindah ke Mode Siang' : 'Pindah ke Mode Malam'}
        aria-label={isDark ? 'Pindah ke Mode Siang' : 'Pindah ke Mode Malam'}
        className={`w-full flex items-center ${
          collapsed ? 'justify-center px-2' : 'justify-between px-3'
        } py-2.5 text-xs font-medium transition-colors cursor-pointer border border-[var(--color-rule)] bg-[var(--color-canvas)] text-[var(--color-primary)] hover:border-[var(--color-strong)] ${className}`}
      >
        <span className="flex items-center gap-2 min-w-0">
          {isDark ? (
            <Sun className="w-3.5 h-3.5 text-[var(--color-accent)] shrink-0" />
          ) : (
            <Moon className="w-3.5 h-3.5 text-[var(--color-secondary)] shrink-0" />
          )}
          {!collapsed && (
            <span className="truncate">{isDark ? 'Mode Siang' : 'Mode Malam'}</span>
          )}
        </span>
        {!collapsed && (
          <span className="text-[11px] uppercase tracking-[0.12em] text-[var(--color-muted)]">
            {isDark ? 'Gelap' : 'Terang'}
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
        className={`inline-flex items-center justify-center w-9 h-9 border border-[var(--color-rule)] bg-[var(--color-card)] text-[var(--color-primary)] hover:border-[var(--color-primary)] transition-colors cursor-pointer shrink-0 ${className}`}
      >
        {isDark ? (
          <Sun className="w-4 h-4 text-[var(--color-accent)]" />
        ) : (
          <Moon className="w-4 h-4 text-[var(--color-secondary)]" />
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      title={isDark ? 'Pindah ke Mode Siang' : 'Pindah ke Mode Malam'}
      aria-label={isDark ? 'Pindah ke Mode Siang' : 'Pindah ke Mode Malam'}
      className={`inline-flex items-center gap-2 px-3 py-1.5 border border-[var(--color-rule)] bg-[var(--color-card)] text-[var(--color-secondary)] hover:text-[var(--color-primary)] hover:border-[var(--color-strong)] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${className}`}
    >
      {isDark ? (
        <>
          <Sun className="w-3.5 h-3.5 text-[var(--color-accent)]" />
          <span>Mode Siang</span>
        </>
      ) : (
        <>
          <Moon className="w-3.5 h-3.5 text-[var(--color-secondary)]" />
          <span>Mode Malam</span>
        </>
      )}
    </button>
  );
};
