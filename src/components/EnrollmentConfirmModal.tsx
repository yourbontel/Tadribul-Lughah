import React, { useEffect, useRef } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  ShieldCheck,
  X
} from 'lucide-react';
import {
  ClassSchedule,
  ProgramTrack,
  formatIDR,
  formatWhatsAppNumber
} from '../data/arabicAcademyData';

export interface PendingEnrollmentConfirmation {
  program: ProgramTrack;
  schedule: ClassSchedule;
  angkatan: string;
  learningGoal?: string;
  isReEnrollment?: boolean;
}

interface EnrollmentConfirmModalProps {
  pending: PendingEnrollmentConfirmation | null;
  studentName: string;
  studentEmail: string;
  studentWhatsapp: string;
  isSubmitting?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const EnrollmentConfirmModal: React.FC<EnrollmentConfirmModalProps> = ({
  pending,
  studentName,
  studentEmail,
  studentWhatsapp,
  isSubmitting = false,
  onCancel,
  onConfirm
}) => {
  const confirmBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!pending) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => confirmBtnRef.current?.focus(), 50);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onCancel();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [pending, isSubmitting, onCancel]);

  if (!pending) return null;

  const { program, schedule, angkatan, learningGoal, isReEnrollment } = pending;
  const formattedWa = formatWhatsAppNumber(studentWhatsapp) || studentWhatsapp;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="enrollment-verify-title"
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) {
          onCancel();
        }
      }}
    >
      <div className="bg-[var(--color-card)] border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-navy)] max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="p-5 sm:p-6 bg-[var(--color-card)] border-b border-[var(--color-rule)] flex items-start gap-3">
          <div className="w-9 h-9 bg-[var(--color-navy-soft)] border border-[var(--color-rule)] text-[var(--color-navy)] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-accent)] block">
              {isReEnrollment
                ? 'VERIFIKASI DAFTAR ULANG PROGRAM'
                : 'VERIFIKASI PENDAFTARAN PROGRAM'}
            </span>
            <h3
              id="enrollment-verify-title"
              className="text-base font-bold font-display text-[var(--color-primary)] mt-0.5"
            >
              Pastikan pilihan kelas Anda sudah benar
            </h3>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onCancel}
            aria-label="Tutup & Periksa Kembali"
            className="w-9 h-9 flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-primary)] hover:bg-[var(--color-elevated)] border border-[var(--color-rule)] transition-colors cursor-pointer disabled:opacity-50 shrink-0"
            title="Tutup & Periksa Kembali"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Summary Content */}
        <div className="p-5 space-y-4 text-xs text-[var(--color-secondary)]">
          <div className="p-4 bg-[var(--color-elevated)] border border-[var(--color-rule)] rounded-none space-y-2.5">
            <div className="flex items-start justify-between gap-3">
              <span className="text-[var(--color-muted)] shrink-0">Nama Peserta</span>
              <span className="font-bold text-[var(--color-primary)] text-right">{studentName}</span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <span className="text-[var(--color-muted)] shrink-0">Email / WhatsApp</span>
              <span className="font-mono text-[var(--color-primary)] text-right break-all">
                {studentEmail} · {formattedWa}
              </span>
            </div>

            <div className="border-t border-[var(--color-rule)] pt-2.5 flex items-start justify-between gap-3">
              <span className="text-[var(--color-muted)] shrink-0">Program / Level</span>
              <span className="font-bold text-[var(--color-primary)] text-right">{program.title}</span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-[var(--color-muted)] shrink-0">Angkatan</span>
              <span className="inline-flex items-center gap-1 font-bold text-[var(--color-navy)] bg-[var(--color-navy-soft)] px-2.5 py-0.5 rounded-none border border-[var(--color-navy)]/30">
                <GraduationCap className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                <span>{angkatan}</span>
              </span>
            </div>

            <div className="flex items-start justify-between gap-3">
              <span className="text-[var(--color-muted)] shrink-0">Jadwal Kelas</span>
              <span className="font-medium text-[var(--color-primary)] text-right inline-flex items-center gap-1 justify-end">
                <Clock className="w-3.5 h-3.5 text-[var(--color-accent)] shrink-0" />
                <span>
                  {schedule.batchCode} · Hari {schedule.days} ({schedule.timeWIB})
                </span>
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-[var(--color-muted)] shrink-0">Mulai Program</span>
              <span className="font-mono font-semibold text-[var(--color-navy)] inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                <span>{schedule.startDate || program.startDate}</span>
              </span>
            </div>

            {learningGoal?.trim() && (
              <div className="flex items-start justify-between gap-3">
                <span className="text-[var(--color-muted)] shrink-0">Target Belajar</span>
                <span className="text-[var(--color-primary)] italic text-right">
                  "{learningGoal.trim()}"
                </span>
              </div>
            )}

            <div className="border-t border-[var(--color-rule)] pt-2.5 flex items-center justify-between gap-3">
              <span className="font-semibold text-[var(--color-primary)]">Biaya Pendidikan</span>
              <div className="text-right">
                <span className="font-mono font-bold text-[var(--color-navy)] text-sm">
                  {formatIDR(schedule.feeIDR ?? program.tuitionIDR)}
                </span>
                <span className="block text-[11px] font-mono text-[var(--color-muted)]">
                  Cicilan 6x: {formatIDR(Math.round((schedule.feeIDR ?? program.tuitionIDR) / 6))}/bln
                </span>
              </div>
            </div>
          </div>

          <div className="p-3.5 bg-[var(--color-warning-soft)] border-l-[3px] border-l-[var(--color-warning)] border border-[var(--color-rule)] flex items-start gap-2.5 text-[var(--color-primary)] leading-relaxed">
            <AlertCircle className="w-4 h-4 text-[var(--color-warning)] shrink-0 mt-0.5" />
            <span>
              Periksa kembali <strong>Level</strong> dan <strong>Angkatan ({angkatan})</strong> pilihan Anda. Setiap akun hanya dapat mendaftar 1 kali per level pada angkatan yang sama.
            </span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-[var(--color-elevated)] border-t border-[var(--color-rule)] flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onCancel}
            className="px-4 py-2 text-xs font-semibold text-[var(--color-secondary)] bg-[var(--color-card)] border border-[var(--color-strong)] hover:bg-[var(--color-elevated)] rounded-none transition-colors cursor-pointer disabled:opacity-50"
          >
            Periksa Kembali
          </button>
          <button
            ref={confirmBtnRef}
            type="button"
            disabled={isSubmitting}
            onClick={onConfirm}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold atelier-btn-accent rounded-none transition-colors cursor-pointer  disabled:opacity-50"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {isSubmitting
                ? 'Memproses Pendaftaran...'
                : isReEnrollment
                  ? `Ya, Konfirmasi Daftar Ulang (${angkatan})`
                  : `Ya, Konfirmasi Pendaftaran (${angkatan})`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
