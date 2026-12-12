import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  Edit3,
  Plus,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
  X
} from 'lucide-react';
import { ClassSchedule, ProgramTrack } from '../data/arabicAcademyData';
import {
  AcademicCalendarEvent,
  CALENDAR_CATEGORY_META,
  CalendarEventCategory,
  CalendarLevelScope,
  LEVEL_SCOPE_LABELS,
  LEVEL_SCOPE_SHORT,
  buildAutoAngkatanEvents,
  formatIsoToIndonesianShort,
  loadCustomCalendarEvents,
  saveAcademicCalendarToCpanel,
  syncAcademicCalendarFromCpanel
} from '../data/academicCalendarData';

interface SuperAdminCalendarEditorProps {
  programs: ProgramTrack[];
  schedules: ClassSchedule[];
  onNotify?: (message: string) => void;
}

const EMPTY_FORM = {
  title: '',
  category: 'ujian' as CalendarEventCategory,
  startDate: '',
  endDate: '',
  levelScope: 'all' as CalendarLevelScope,
  description: ''
};

export const SuperAdminCalendarEditor: React.FC<SuperAdminCalendarEditorProps> = ({
  programs,
  schedules,
  onNotify
}) => {
  const [events, setEvents] = useState<AcademicCalendarEvent[]>(() => loadCustomCalendarEvents());
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    let active = true;
    setSyncing(true);
    syncAcademicCalendarFromCpanel()
      .then((fetched) => {
        if (active) setEvents(fetched);
      })
      .finally(() => {
        if (active) setSyncing(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const autoEvents = useMemo(
    () => buildAutoAngkatanEvents(programs, schedules),
    [programs, schedules]
  );

  const sortedCustomEvents = useMemo(
    () => [...events].sort((a, b) => a.startDate.localeCompare(b.startDate)),
    [events]
  );

  const persistEvents = async (nextEvents: AcademicCalendarEvent[], successMsg: string) => {
    setSaving(true);
    setEvents(nextEvents);
    try {
      const res = await saveAcademicCalendarToCpanel(nextEvents);
      if (onNotify) {
        onNotify(
          res.syncedRemote
            ? `${successMsg} (tersinkron ke cPanel).`
            : `${successMsg} (tersimpan lokal browser).`
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.startDate) return;

    const cleanEnd = form.endDate && form.endDate >= form.startDate ? form.endDate : undefined;

    if (editingId) {
      const updated = events.map((ev) =>
        ev.id === editingId
          ? {
              ...ev,
              title: form.title.trim(),
              category: form.category,
              startDate: form.startDate,
              endDate: cleanEnd,
              levelScope: form.levelScope,
              description: form.description.trim() || undefined
            }
          : ev
      );
      setEditingId(null);
      setForm(EMPTY_FORM);
      await persistEvents(updated, 'Agenda kalender berhasil diperbarui');
    } else {
      const newEvent: AcademicCalendarEvent = {
        id: `cal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: form.title.trim(),
        category: form.category,
        startDate: form.startDate,
        endDate: cleanEnd,
        levelScope: form.levelScope,
        description: form.description.trim() || undefined
      };
      setForm(EMPTY_FORM);
      await persistEvents([...events, newEvent], 'Agenda kalender baru berhasil ditambahkan');
    }
  };

  const handleEdit = (ev: AcademicCalendarEvent) => {
    setEditingId(ev.id);
    setForm({
      title: ev.title,
      category: ev.category,
      startDate: ev.startDate,
      endDate: ev.endDate || '',
      levelScope: ev.levelScope,
      description: ev.description || ''
    });
  };

  const handleDelete = async (id: string) => {
    const next = events.filter((ev) => ev.id !== id);
    if (editingId === id) {
      setEditingId(null);
      setForm(EMPTY_FORM);
    }
    await persistEvents(next, 'Agenda kalender dihapus');
  };

  const handleRefresh = async () => {
    setSyncing(true);
    try {
      const fetched = await syncAcademicCalendarFromCpanel();
      setEvents(fetched);
      if (onNotify) onNotify('Data Kalender Pendidikan berhasil disinkronkan ulang.');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Form Tambah / Edit Agenda */}
      <div className="lg:col-span-5 space-y-5">
        <div className="bg-[var(--color-card)] border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-accent)] p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                KELOLA KALENDER PENDIDIKAN
              </span>
              <h3 className="font-display text-base font-bold text-[var(--color-primary)] mt-1">
                {editingId ? 'Edit Agenda Kalender' : 'Tambah Agenda Baru'}
              </h3>
              <p className="text-xs text-[var(--color-secondary)] mt-1 leading-relaxed">
                Tambahkan jadwal UTS, UAS, libur akademik, wisuda, atau catatan khusus. Data
                angkatan &amp; tanggal mulai kelas Level 1–4 otomatis ikut data website.
              </p>
            </div>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_FORM);
                }}
                className="p-1.5 border border-[var(--color-rule)] text-[var(--color-muted)] hover:text-[var(--color-primary)] cursor-pointer"
                title="Batal edit"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-secondary)] mb-1">
                Judul Agenda *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="Misal: Pekan UTS Level 1–4 / Libur Idul Fitri"
                className="w-full px-3 py-2 text-xs bg-[var(--color-canvas)] border border-[var(--color-rule)] text-[var(--color-primary)] focus:outline-none focus:border-[var(--color-accent)]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-secondary)] mb-1">
                  Kategori *
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, category: e.target.value as CalendarEventCategory }))
                  }
                  className="w-full px-3 py-2 text-xs bg-[var(--color-canvas)] border border-[var(--color-rule)] text-[var(--color-primary)] focus:outline-none focus:border-[var(--color-accent)]"
                >
                  {(Object.keys(CALENDAR_CATEGORY_META) as CalendarEventCategory[]).map((cat) => (
                    <option key={cat} value={cat}>
                      {CALENDAR_CATEGORY_META[cat].label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-secondary)] mb-1">
                  Cakupan Level *
                </label>
                <select
                  value={form.levelScope}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, levelScope: e.target.value as CalendarLevelScope }))
                  }
                  className="w-full px-3 py-2 text-xs bg-[var(--color-canvas)] border border-[var(--color-rule)] text-[var(--color-primary)] focus:outline-none focus:border-[var(--color-accent)]"
                >
                  {(Object.keys(LEVEL_SCOPE_LABELS) as CalendarLevelScope[]).map((lv) => (
                    <option key={lv} value={lv}>
                      {LEVEL_SCOPE_LABELS[lv]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-secondary)] mb-1">
                  Tanggal Mulai *
                </label>
                <input
                  type="date"
                  required
                  value={form.startDate}
                  onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
                  className="w-full px-3 py-2 text-xs bg-[var(--color-canvas)] border border-[var(--color-rule)] text-[var(--color-primary)] focus:outline-none focus:border-[var(--color-accent)]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-secondary)] mb-1">
                  Tanggal Selesai (Opsional)
                </label>
                <input
                  type="date"
                  min={form.startDate || undefined}
                  value={form.endDate}
                  onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
                  className="w-full px-3 py-2 text-xs bg-[var(--color-canvas)] border border-[var(--color-rule)] text-[var(--color-primary)] focus:outline-none focus:border-[var(--color-accent)]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-secondary)] mb-1">
                Keterangan / Catatan (Opsional)
              </label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Misal: Ujian dilaksanakan serentak secara online melalui halaman Ujian Portal Peserta."
                className="w-full px-3 py-2 text-xs bg-[var(--color-canvas)] border border-[var(--color-rule)] text-[var(--color-primary)] focus:outline-none focus:border-[var(--color-accent)]"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 px-4 atelier-obsidian text-xs font-bold uppercase tracking-[0.1em] inline-flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-50 cursor-pointer"
            >
              {editingId ? <Save className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
              <span>{saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Tambahkan ke Kalender'}</span>
            </button>
          </form>
        </div>

        {/* Auto-synced Angkatan Box */}
        <div className="bg-[var(--color-card)] border border-[var(--color-rule)] p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--color-accent)]" />
            <h4 className="font-display text-sm font-bold text-[var(--color-primary)]">
              Angkatan &amp; Tanggal Mulai (Otomatis dari Website)
            </h4>
          </div>
          <p className="text-xs text-[var(--color-muted)] leading-relaxed">
            Item berikut muncul otomatis di Kalender Pendidikan Peserta mengikuti data di tab{' '}
            <strong>Edit Jadwal Kelas</strong> &amp; <strong>Detail Level &amp; Kurikulum</strong>.
          </p>
          <div className="divide-y divide-[var(--color-elevated)] border border-[var(--color-rule)]">
            {autoEvents.map((ev) => (
              <div key={ev.id} className="p-3 bg-[var(--color-canvas)]/60 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[var(--color-primary)] truncate">{ev.title}</p>
                  <p className="text-[11px] text-[var(--color-muted)]">{ev.scheduleMeta}</p>
                </div>
                <span className="shrink-0 text-[11px] font-bold text-[var(--color-accent)] tabular-nums">
                  {formatIsoToIndonesianShort(ev.startDate)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column: Daftar Agenda Custom */}
      <div className="lg:col-span-7 bg-[var(--color-card)] border border-[var(--color-rule)]">
        <div className="px-5 py-4 bg-[var(--color-canvas)] border-b border-[var(--color-rule)] flex items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold text-[var(--color-primary)] flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-[var(--color-accent)]" />
              <span>Daftar Agenda Kalender ({sortedCustomEvents.length})</span>
            </h3>
            <p className="text-xs text-[var(--color-muted)] mt-0.5">
              Semua perubahan langsung tampil di tab Kalender Pendidikan Portal Peserta.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRefresh}
            disabled={syncing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[var(--color-rule)] bg-[var(--color-card)] text-[var(--color-primary)] hover:border-[var(--color-strong)] cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            <span>Sinkron</span>
          </button>
        </div>

        {sortedCustomEvents.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <CheckCircle2 className="w-7 h-7 mx-auto text-[var(--color-muted)]" />
            <p className="text-sm font-bold text-[var(--color-primary)]">
              Belum ada agenda tambahan
            </p>
            <p className="text-xs text-[var(--color-muted)] max-w-md mx-auto leading-relaxed">
              Saat ini peserta sudah melihat tanggal mulai kelas &amp; angkatan Level 1–4 secara
              otomatis. Gunakan formulir di sebelah kiri untuk menambahkan jadwal UTS, UAS, libur,
              atau wisuda kapan saja.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--color-rule)]">
            {sortedCustomEvents.map((ev) => {
              const meta = CALENDAR_CATEGORY_META[ev.category];
              return (
                <div
                  key={ev.id}
                  className={`p-4 border-l-4 ${meta.borderAccent} flex flex-col sm:flex-row sm:items-center justify-between gap-3`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 ${meta.badgeBg} ${meta.badgeText}`}
                      >
                        {meta.label}
                      </span>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 bg-[var(--color-elevated)] text-[var(--color-secondary)]">
                        {LEVEL_SCOPE_SHORT[ev.levelScope]}
                      </span>
                      <span className="text-[11px] font-bold text-[var(--color-accent)] tabular-nums">
                        {formatIsoToIndonesianShort(ev.startDate)}
                        {ev.endDate && ev.endDate > ev.startDate
                          ? ` – ${formatIsoToIndonesianShort(ev.endDate)}`
                          : ''}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-[var(--color-primary)]">{ev.title}</h4>
                    {ev.description && (
                      <p className="text-xs text-[var(--color-muted)] leading-relaxed">
                        {ev.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleEdit(ev)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border border-[var(--color-rule)] bg-[var(--color-card)] text-[var(--color-primary)] hover:border-[var(--color-accent)] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(ev.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border border-[var(--color-rule)] bg-[var(--color-card)] text-[var(--color-danger)] hover:bg-[var(--color-danger-soft)] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
