import React, { useState, useEffect } from 'react';
import { Headphones, Volume2, ExternalLink, Clock, Play } from 'lucide-react';
import {
  WeeklyAudioItem,
  getGoogleDriveAudioInfo
} from '../data/moduleContentData';

interface GoogleDriveAudioPlayerProps {
  items: WeeklyAudioItem[];
  pekanNumber?: number;
  compact?: boolean;
  emptyMessage?: string;
}

export const GoogleDriveAudioPlayer: React.FC<GoogleDriveAudioPlayerProps> = ({
  items,
  pekanNumber,
  compact = false,
  emptyMessage
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  useEffect(() => {
    setSelectedIndex(0);
  }, [pekanNumber, items.length]);

  if (!items || items.length === 0) {
    return (
      <div className="p-6 bg-[var(--color-canvas)] border border-dashed border-[var(--color-strong)] text-center space-y-1.5">
        <Headphones className="w-6 h-6 text-[var(--color-muted)] mx-auto" />
        <p className="text-xs font-semibold text-[var(--color-primary)]">
          {emptyMessage ||
            `Belum ada rekaman audio Google Drive untuk ${
              pekanNumber ? `Pekan ${pekanNumber}` : 'materi ini'
            }.`}
        </p>
        <p className="text-[11px] text-[var(--color-muted)]">
          Superadmin dapat menambahkan tautan audio Google Drive melalui panel Edit Materi &rarr; Audio Mendengar.
        </p>
      </div>
    );
  }

  const safeIndex = selectedIndex < items.length ? selectedIndex : 0;
  const activeItem = items[safeIndex];
  const audioInfo = getGoogleDriveAudioInfo(activeItem.driveUrl);

  return (
    <div className="space-y-4">
      {items.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {items.map((item, idx) => {
            const isActive = idx === safeIndex;
            return (
              <button
                key={item.id || idx}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className={`inline-flex items-center gap-1.5 h-9 px-3 text-xs font-semibold border transition-colors cursor-pointer ${
                  isActive
                    ? 'atelier-btn-accent border-transparent'
                    : 'bg-[var(--color-card)] text-[var(--color-secondary)] border-[var(--color-rule)] hover:border-[var(--color-strong)] hover:text-[var(--color-primary)]'
                }`}
              >
                <Play className="w-3 h-3 shrink-0" />
                <span>
                  {idx + 1}. {item.title}
                </span>
                {item.duration && (
                  <span className="text-[11px] opacity-80 tabular-nums">
                    ({item.duration})
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      <div
        className={`border border-[var(--color-rule)] bg-[var(--color-canvas)] overflow-hidden ${
          compact ? 'p-4' : 'p-5 sm:p-6'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--color-rule)]">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--color-accent)]">
                <Volume2 className="w-3.5 h-3.5" />
                <span>
                  {audioInfo.isGoogleDrive ? 'Audio Google Drive' : 'Audio Langsung'}
                </span>
              </span>
              {activeItem.duration && (
                <span className="inline-flex items-center gap-1 text-[11px] text-[var(--color-muted)] tabular-nums">
                  <Clock className="w-3 h-3" />
                  <span>{activeItem.duration}</span>
                </span>
              )}
            </div>
            <h4 className="font-display font-bold text-[var(--color-primary)] text-sm sm:text-base">
              {activeItem.title}
            </h4>
            {activeItem.arabicTitle && (
              <p dir="rtl" lang="ar" className="font-arabic text-lg font-bold text-[var(--color-primary)] text-right">
                {activeItem.arabicTitle}
              </p>
            )}
          </div>

          {audioInfo.viewUrl && (
            <a
              href={audioInfo.viewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 text-xs font-semibold atelier-btn-outline shrink-0"
            >
              <span>Buka di Google Drive</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        <div className="mt-4">
          {audioInfo.isGoogleDrive && audioInfo.previewUrl ? (
            <div className="overflow-hidden border border-[var(--color-rule)] bg-[#0C121B]">
              <iframe
                key={audioInfo.previewUrl}
                src={audioInfo.previewUrl}
                title={activeItem.title}
                className="w-full h-[120px] sm:h-[135px] border-0"
                allow="autoplay"
              />
            </div>
          ) : audioInfo.directUrl ? (
            <audio
              key={audioInfo.directUrl}
              controls
              preload="metadata"
              className="w-full"
              src={audioInfo.directUrl}
            >
              Browser Anda tidak mendukung pemutar audio HTML5.
            </audio>
          ) : (
            <p className="text-xs text-[var(--color-danger)] bg-[var(--color-danger-soft)] border border-[var(--color-rule)] p-3">
              Format tautan audio belum valid. Pastikan link Google Drive berformat seperti{' '}
              <code className="font-mono">https://drive.google.com/file/d/FILE_ID/view</code>.
            </p>
          )}
        </div>

        {activeItem.notes && (
          <p className="mt-3 text-xs text-[var(--color-secondary)] bg-[var(--color-card)] border-l-2 border-[var(--color-accent)] px-3.5 py-2.5 leading-relaxed">
            <strong className="text-[var(--color-primary)]">Catatan Asatidz:</strong> {activeItem.notes}
          </p>
        )}
      </div>
    </div>
  );
};
