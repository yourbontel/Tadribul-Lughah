import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Eye, EyeOff, KeyRound, X } from 'lucide-react';
import { changeSuperadminPasswordOnServer } from '../utils/serverAuth';

interface SuperAdminPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SuperAdminPasswordModal: React.FC<SuperAdminPasswordModalProps> = ({
  isOpen,
  onClose
}) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const firstInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setErrorMsg(null);
    setSuccessMsg(null);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => firstInputRef.current?.focus(), 50);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSaving) {
        onClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, isSaving, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (newPassword.trim().length < 8) {
      setErrorMsg('Kata sandi baru minimal harus terdiri dari 8 karakter.');
      return;
    }
    if (newPassword.trim() !== confirmPassword.trim()) {
      setErrorMsg('Konfirmasi kata sandi baru tidak cocok.');
      return;
    }

    setIsSaving(true);
    const res = await changeSuperadminPasswordOnServer(currentPassword, newPassword);
    setIsSaving(false);

    if (!res.ok) {
      setErrorMsg(res.reason);
      return;
    }

    setSuccessMsg(res.message);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="superadmin-pwd-title"
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSaving) {
          onClose();
        }
      }}
    >
      <div className="bg-[var(--color-card)] border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-navy)] max-w-md w-full overflow-hidden">
        <div className="p-5 bg-[var(--color-card)] border-b border-[var(--color-rule)] flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 bg-[var(--color-navy-soft)] border border-[var(--color-rule)] text-[var(--color-navy)] flex items-center justify-center shrink-0">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-accent)] block">
                KEAMANAN SERVER CPANEL
              </span>
              <h3
                id="superadmin-pwd-title"
                className="text-base font-bold font-display text-[var(--color-primary)] mt-0.5"
              >
                Ubah Kata Sandi Superadmin
              </h3>
            </div>
          </div>
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label="Tutup dialog"
            className="w-9 h-9 flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-primary)] hover:bg-[var(--color-elevated)] border border-[var(--color-rule)] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          {errorMsg && (
            <div
              role="alert"
              className="p-3.5 border-l-2 border-[var(--color-danger)] bg-[var(--color-danger-soft)] text-[var(--color-danger)] flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="leading-relaxed font-medium">{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="p-3.5 border-l-2 border-[var(--color-success)] bg-[var(--color-success-soft)] text-[var(--color-success)] flex items-start gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="leading-relaxed font-medium">{successMsg}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="sa-curr-pass"
              className="block text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-secondary)]"
            >
              Kata Sandi Saat Ini *
            </label>
            <div className="relative">
              <input
                ref={firstInputRef}
                id="sa-curr-pass"
                type={showCurrent ? 'text' : 'password'}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Masukkan kata sandi aktif"
                className="w-full h-10 px-3 pr-10 text-xs bg-[var(--color-canvas)] text-[var(--color-primary)] border border-[var(--color-strong)] focus:border-[var(--color-accent)]"
              />
              <button
                type="button"
                onClick={() => setShowCurrent((v) => !v)}
                aria-label={showCurrent ? 'Sembunyikan sandi' : 'Lihat sandi'}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[var(--color-muted)] hover:text-[var(--color-primary)] cursor-pointer"
              >
                {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="sa-new-pass"
              className="block text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-secondary)]"
            >
              Kata Sandi Baru (Minimal 8 Karakter) *
            </label>
            <div className="relative">
              <input
                id="sa-new-pass"
                type={showNew ? 'text' : 'password'}
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimal 8 karakter"
                className="w-full h-10 px-3 pr-10 text-xs bg-[var(--color-canvas)] text-[var(--color-primary)] border border-[var(--color-strong)] focus:border-[var(--color-accent)]"
              />
              <button
                type="button"
                onClick={() => setShowNew((v) => !v)}
                aria-label={showNew ? 'Sembunyikan sandi baru' : 'Lihat sandi baru'}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[var(--color-muted)] hover:text-[var(--color-primary)] cursor-pointer"
              >
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="sa-confirm-pass"
              className="block text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-secondary)]"
            >
              Konfirmasi Kata Sandi Baru *
            </label>
            <input
              id="sa-confirm-pass"
              type={showNew ? 'text' : 'password'}
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ketik ulang kata sandi baru"
              className="w-full h-10 px-3 text-xs bg-[var(--color-canvas)] text-[var(--color-primary)] border border-[var(--color-strong)] focus:border-[var(--color-accent)]"
            />
          </div>

          <p className="text-[11px] text-[var(--color-muted)] leading-relaxed">
            Disimpan sebagai hash <strong>Bcrypt (cost 12)</strong> di direktori privat server cPanel dan otomatis mencabut seluruh sesi login lama di perangkat lain.
          </p>

          <div className="pt-3 border-t border-[var(--color-rule)] flex items-center justify-end gap-2.5">
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className="px-4 h-10 text-xs font-semibold text-[var(--color-secondary)] bg-[var(--color-card)] border border-[var(--color-strong)] hover:bg-[var(--color-elevated)] transition-colors cursor-pointer"
            >
              Tutup
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-4 h-10 text-xs font-bold atelier-btn-accent transition-colors cursor-pointer disabled:opacity-50"
            >
              {isSaving ? 'Menyimpan Hash...' : 'Simpan Kata Sandi Baru'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
