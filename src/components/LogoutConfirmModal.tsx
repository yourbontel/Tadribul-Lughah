import React, { useEffect, useRef } from 'react';
import { LogOut, X } from 'lucide-react';

interface LogoutConfirmModalProps {
  isOpen: boolean;
  studentName?: string;
  isLoading?: boolean;
  title?: string;
  description?: string;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export const LogoutConfirmModal: React.FC<LogoutConfirmModalProps> = ({
  isOpen,
  studentName,
  isLoading = false,
  title = 'Apakah Anda Yakin Ingin Keluar?',
  description,
  confirmLabel = 'Ya, Keluar',
  onCancel,
  onConfirm
}) => {
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => cancelBtnRef.current?.focus(), 50);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isLoading) {
        onCancel();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, isLoading, onCancel]);

  if (!isOpen) return null;

  const resolvedDescription =
    description ||
    (studentName
      ? `Anda akan keluar dari akun pelajar atas nama ${studentName}. Untuk mengakses kembali portal atau pendaftaran, Anda perlu masuk ulang.`
      : 'Anda akan keluar dari akun pelajar. Untuk mengakses kembali portal atau pendaftaran, Anda perlu masuk ulang.');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-confirm-title"
      className="fixed inset-0 z-[85] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isLoading) {
          onCancel();
        }
      }}
    >
      <div className="bg-[var(--color-card)] border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-danger)] max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-150">
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="w-10 h-10 bg-[var(--color-danger-soft)] border border-[var(--color-rule)] text-[var(--color-danger)] flex items-center justify-center shrink-0">
              <LogOut className="w-5 h-5" />
            </div>
            <button
              type="button"
              onClick={onCancel}
              disabled={isLoading}
              aria-label="Tutup dialog konfirmasi keluar"
              className="w-9 h-9 flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-primary)] hover:bg-[var(--color-elevated)] border border-[var(--color-rule)] transition-colors cursor-pointer disabled:opacity-50"
              title="Tutup"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <h3
            id="logout-confirm-title"
            className="mt-4 text-base sm:text-lg font-bold font-display text-[var(--color-primary)]"
          >
            {title}
          </h3>
          <p className="mt-1.5 text-xs sm:text-sm text-[var(--color-secondary)] leading-relaxed">
            {resolvedDescription}
          </p>
        </div>

        <div className="px-5 sm:px-6 py-4 bg-[var(--color-elevated)] border-t border-[var(--color-rule)] flex items-center justify-end gap-2.5">
          <button
            ref={cancelBtnRef}
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="px-4 py-2 text-xs sm:text-sm font-semibold text-[var(--color-secondary)] bg-[var(--color-card)] hover:bg-[var(--color-canvas)] border border-[var(--color-strong)] transition-colors cursor-pointer disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#A62424] hover:bg-[#8E1E1E] transition-colors cursor-pointer disabled:opacity-60"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{isLoading ? 'Sedang keluar...' : confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
