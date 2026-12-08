import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Lock, Unlock, Minus, Plus, Check, X } from 'lucide-react';

interface MateriLimitSelectorProps {
  pekans: { pekanNumber: number; title: string }[];
  currentLimit: number;
  totalCount: number;
  onSelectLimit: (maxPekan: number) => void;
  compact?: boolean;
}

export const MateriLimitSelector: React.FC<MateriLimitSelectorProps> = ({
  pekans,
  currentLimit,
  totalCount,
  onSelectLimit,
  compact = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredLimit, setHoveredLimit] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setHoveredLimit(null);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        setHoveredLimit(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  const previewLimit = hoveredLimit !== null ? hoveredLimit : currentLimit;

  const getSummaryText = () => {
    if (currentLimit <= 0) return `Semua OFF (0/${totalCount})`;
    if (currentLimit >= totalCount) return `Semua Pekan ON (1–${totalCount})`;
    return `s/d Pekan ${currentLimit} ON · P${currentLimit + 1}+ OFF`;
  };

  return (
    <div ref={containerRef} className="relative flex-1 min-w-0">
      <div className="flex items-stretch gap-1">
        {/* Step Down (-1) */}
        <button
          type="button"
          disabled={currentLimit <= 0}
          onClick={() => onSelectLimit(Math.max(0, currentLimit - 1))}
          className={`px-2.5 rounded-none border border-[var(--color-strong)] bg-[var(--color-card)] hover:bg-[var(--color-elevated)] hover:border-[var(--color-navy)] text-[var(--color-primary)] transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center shrink-0 ${
            compact ? 'py-1.5' : 'py-2'
          }`}
          title={currentLimit <= 0 ? 'Sudah 0 pekan ON' : `Turunkan ke s/d Pekan ${currentLimit - 1}`}
        >
          <Minus className="w-3 h-3" />
        </button>

        {/* Custom Trigger Button */}
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          className={`flex-1 min-w-0 px-2.5 rounded-none border transition-colors cursor-pointer flex items-center justify-between gap-2 text-left ${
            compact ? 'py-1.5 text-[11px]' : 'py-2 text-xs'
          } ${
            isOpen
              ? 'bg-[var(--color-navy-soft)] border-[var(--color-navy)] text-[var(--color-primary)]'
              : 'bg-[var(--color-card)] border-[var(--color-strong)] hover:border-[var(--color-navy)] text-[var(--color-primary)]'
          }`}
        >
          <span className="flex items-center gap-1.5 min-w-0">
            <span
              className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-none font-mono font-bold text-[11px] shrink-0 border ${
                currentLimit <= 0
                  ? 'bg-[var(--color-danger-soft)] text-[var(--color-danger)] border-[var(--color-danger)]/35'
                  : 'bg-[var(--color-success-soft)] text-[var(--color-success)] border-[var(--color-success)]/35'
              }`}
            >
              {currentLimit <= 0 ? (
                <Lock className="w-2.5 h-2.5" />
              ) : (
                <Unlock className="w-2.5 h-2.5" />
              )}
              <span>
                {currentLimit <= 0 ? '0' : `1–${currentLimit}`}/{totalCount}
              </span>
            </span>
            <span className="font-semibold truncate">{getSummaryText()}</span>
          </span>

          <ChevronDown
            className={`w-3.5 h-3.5 text-[var(--color-navy)] shrink-0 transition-transform duration-150 ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {/* Step Up (+1) */}
        <button
          type="button"
          disabled={currentLimit >= totalCount}
          onClick={() => onSelectLimit(Math.min(totalCount, currentLimit + 1))}
          className={`px-2.5 rounded-none border border-[var(--color-strong)] bg-[var(--color-navy-soft)] hover:bg-[var(--color-navy)] hover:text-[var(--color-canvas)] hover:border-[var(--color-navy)] text-[var(--color-navy)] transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center shrink-0 ${
            compact ? 'py-1.5' : 'py-2'
          }`}
          title={
            currentLimit >= totalCount
              ? 'Semua pekan sudah ON'
              : `Buka sampai Pekan ${currentLimit + 1}`
          }
        >
          <Plus className="w-3 h-3" />
        </button>
      </div>

      {/* Custom Visual Grid Popover */}
      {isOpen && (
        <div
          className="absolute left-0 right-0 sm:right-auto sm:min-w-[380px] sm:max-w-[460px] max-w-[calc(100vw-2rem)] mt-1.5 z-40 bg-[var(--color-card)] border border-[var(--color-strong)] border-t-[3px] border-t-[var(--color-navy)] rounded-none p-3.5 space-y-3"
          onMouseLeave={() => setHoveredLimit(null)}
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[var(--color-rule)]">
            <div className="min-w-0">
              <p className="text-xs font-bold text-[var(--color-primary)] flex flex-wrap items-center gap-1.5">
                <span>Pilih Batas Materi ON</span>
                <span className="px-1.5 py-0.5 rounded-none bg-[var(--color-navy-soft)] text-[var(--color-navy)] font-mono text-[11px] border border-[var(--color-rule)]">
                  {previewLimit === 0
                    ? 'Semua OFF'
                    : previewLimit >= totalCount
                      ? `ON 1–${totalCount}`
                      : `ON 1–${previewLimit} · OFF ${previewLimit + 1}+`}
                </span>
              </p>
              <p className="text-[11px] text-[var(--color-muted)] mt-0.5 leading-snug">
                Klik pekan batas akhir; Pekan 1 s/d pekan terpilih otomatis{' '}
                <strong className="text-[var(--color-primary)]">ON</strong> dan sisanya{' '}
                <strong className="text-[var(--color-primary)]">OFF</strong>.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                setHoveredLimit(null);
              }}
              className="p-1 text-[var(--color-muted)] hover:text-[var(--color-primary)] hover:bg-[var(--color-elevated)] rounded-none cursor-pointer shrink-0"
              title="Tutup"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 4-Column Pekan Visual Selector Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 max-h-[260px] overflow-y-auto pr-0.5">
            {pekans.map((p) => {
              const isSelectedExact = p.pekanNumber === currentLimit;
              const isInPreviewRange = p.pekanNumber <= previewLimit;

              return (
                <button
                  key={`limit-grid-p${p.pekanNumber}`}
                  type="button"
                  onMouseEnter={() => setHoveredLimit(p.pekanNumber)}
                  onClick={() => {
                    onSelectLimit(p.pekanNumber);
                    setIsOpen(false);
                    setHoveredLimit(null);
                  }}
                  title={`Buka Pekan 1 s/d Pekan ${p.pekanNumber} (${p.title})`}
                  className={`p-2 rounded-none border text-left transition-colors cursor-pointer flex flex-col justify-between gap-1 ${
                    isSelectedExact
                      ? 'atelier-btn-accent border-transparent font-bold'
                      : isInPreviewRange
                        ? 'bg-[var(--color-success-soft)] text-[var(--color-primary)] border-[var(--color-success)]/45 hover:border-[var(--color-success)]'
                        : 'bg-[var(--color-canvas)] text-[var(--color-secondary)] border-[var(--color-rule)] hover:bg-[var(--color-elevated)] hover:border-[var(--color-navy)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono font-bold text-[11px]">
                      P{p.pekanNumber}
                    </span>
                    {isSelectedExact ? (
                      <Check className="w-3 h-3 shrink-0" />
                    ) : (
                      <span
                        className={`text-[11px] font-mono font-bold px-1 rounded-none ${
                          isInPreviewRange
                            ? 'text-[var(--color-success)]'
                            : 'text-[var(--color-muted)]'
                        }`}
                      >
                        {isInPreviewRange ? 'ON' : 'OFF'}
                      </span>
                    )}
                  </div>
                  <span
                    className={`text-[11px] leading-tight line-clamp-1 ${
                      isSelectedExact ? 'opacity-85' : 'text-[var(--color-muted)]'
                    }`}
                  >
                    {p.title}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Quick Presets Footer */}
          <div className="pt-2.5 border-t border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-1.5">
            <button
              type="button"
              onMouseEnter={() => setHoveredLimit(0)}
              onClick={() => {
                onSelectLimit(0);
                setIsOpen(false);
                setHoveredLimit(null);
              }}
              className={`px-2.5 py-1.5 rounded-none text-[11px] font-bold border transition-colors cursor-pointer ${
                currentLimit === 0
                  ? 'bg-[var(--color-danger)] text-white border-[var(--color-danger)]'
                  : 'bg-[var(--color-danger-soft)] hover:bg-[var(--color-danger)] hover:text-white text-[var(--color-danger)] border-[var(--color-danger)]/35'
              }`}
            >
              Semua OFF (0/{totalCount})
            </button>

            <div className="flex items-center gap-1.5">
              {totalCount >= 1 && (
                <button
                  type="button"
                  onMouseEnter={() => setHoveredLimit(1)}
                  onClick={() => {
                    onSelectLimit(1);
                    setIsOpen(false);
                    setHoveredLimit(null);
                  }}
                  className="px-2.5 py-1.5 rounded-none text-[11px] font-semibold bg-[var(--color-elevated)] hover:bg-[var(--color-navy-soft)] text-[var(--color-primary)] border border-[var(--color-rule)] hover:border-[var(--color-navy)] transition-colors cursor-pointer"
                >
                  Hanya P1
                </button>
              )}
              <button
                type="button"
                onMouseEnter={() => setHoveredLimit(totalCount)}
                onClick={() => {
                  onSelectLimit(totalCount);
                  setIsOpen(false);
                  setHoveredLimit(null);
                }}
                className={`px-2.5 py-1.5 rounded-none text-[11px] font-bold border transition-colors cursor-pointer ${
                  currentLimit >= totalCount
                    ? 'atelier-btn-accent border-transparent'
                    : 'bg-[var(--color-success-soft)] hover:border-[var(--color-success)] text-[var(--color-success)] border-[var(--color-success)]/35'
                }`}
              >
                Semua ON (1–{totalCount})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
