import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  Edit3,
  Filter,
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
  CalendarLevelId,
  LEVEL_IDS,
  LEVEL_SCOPE_LABELS,
  LEVEL_SCOPE_SHORT,
  buildAutoAngkatanEvents,
  formatIsoToIndonesianShort,
  getAvailableAngkatanOptions,
  loadCustomCalendarEvents,
  normalizeAngkatanLabel,
  saveAcademicCalendarToCpanel,
  syncAcademicCalendarFromCpanel
} from '../data/academicCalendarData';

interface SuperAdminCalendarEditorProps {
  programs: ProgramTrack[];
  schedules: ClassSchedule[];
  onNotify?: (message: string) => void;
}

const CUSTOM_ANGKATAN_SENTINEL = '__custom__';

interface CalendarFormState {
  title: string;
  category: CalendarEventCategory;
  startDate: string;
  endDate: string;
  levelScope: CalendarLevelId;
  angkatanScope: string;
  customAngkatanInput: string;
  description: string;
}

export const SuperAdminCalendarEditor: React.FC<SuperAdminCalendarEditorProps> = ({
  programs,
  schedules,
  onNotify
}) => {
  const [events, setEvents] = useState<AcademicCalendarEvent[]>(() => loadCustomCalendarEvents());

  const defaultLevel1Angkatan = useMemo(() => {
    const opts = getAvailableAngkatanOptions(programs, schedules, 'tl-level-1');
    return opts[opts.length - 1] || 'Angkatan 1';
  }, [programs, schedules]);

  const [form, setForm] = useState<CalendarFormState>(() => ({
    title: '',
    category: 'ujian',
    startDate: '',
    endDate: '',
    levelScope: 'tl-level-1',
    angkatanScope: defaultLevel1Angkatan,
    customAngkatanInput: '',
    description: ''
  }));

  const [filterLevel, setFilterLevel] = useState<CalendarLevelId | 'all'>('all');
  const [filterAngkatan, setFilterAngkatan] = useState<string>('all');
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

  // Daftar opsi Angkatan untuk level yang sedang dipilih di formulir
  const formAngkatanOptions = useMemo(
    () => getAvailableAngkatanOptions(programs, schedules, form.levelScope, events),
    [programs, schedules, form.levelScope, events]
  );

  // Daftar semua opsi Angkatan untuk filter daftar agenda
  const allAngkatanOptions = useMemo(
    () =>
      getAvailableAngkatanOptions(
        programs,
        schedules,
        filterLevel === 'all' ? undefined : filterLevel,
        events
      ),
    [programs, schedules, filterLevel, events]
  );

  const autoEvents = useMemo(
    () => buildAutoAngkatanEvents(programs, schedules),
    [programs, schedules]
  );

  const filteredAutoEvents = useMemo(() => {
    return autoEvents.filter((ev) => {
      const matchLv = filterLevel === 'all' || ev.levelScope === filterLevel;
      const matchAng =
        filterAngkatan === 'all' ||
        normalizeAngkatanLabel(ev.angkatanScope || ev.angkatanLabel) === filterAngkatan;
      return matchLv && matchAng;
    });
  }, [autoEvents, filterLevel, filterAngkatan]);

  const sortedCustomEvents = useMemo(() => {
    return [...events]
      .filter((ev) => {
        const matchLv = filterLevel === 'all' || ev.levelScope === filterLevel;
        const matchAng =
          filterAngkatan === 'all' ||
          normalizeAngkatanLabel(ev.angkatanScope || ev.angkatanLabel) === filterAngkatan;
        return matchLv && matchAng;
      })
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
  }, [events, filterLevel, filterAngkatan]);

  const resetFormForLevel = (levelId: CalendarLevelId) => {
    const opts = getAvailableAngkatanOptions(programs, schedules, levelId, events);
    setForm({
      title: '',
      category: 'ujian',
      startDate: '',
      endDate: '',
      levelScope: levelId,
      angkatanScope: opts[opts.length - 1] || 'Angkatan 1',
      customAngkatanInput: '',
      description: ''
    });
  };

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

    const resolvedAngkatanRaw =
      form.angkatanScope === CUSTOM_ANGKATAN_SENTINEL
        ? form.customAngkatanInput.trim()
        : form.angkatanScope;
    if (!resolvedAngkatanRaw) return;

    const resolvedAngkatan = normalizeAngkatanLabel(resolvedAngkatanRaw);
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
              angkatanScope: resolvedAngkatan,
              angkatanLabel: resolvedAngkatan,
              description: form.description.trim() || undefined
            }
          : ev
      );
      setEditingId(null);
      resetFormForLevel(form.levelScope);
      await persistEvents(updated, 'Agenda kalender berhasil diperbarui');
    } else {
      const newEvent: AcademicCalendarEvent = {
        id: `cal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: form.title.trim(),
        category: form.category,
        startDate: form.startDate,
        endDate: cleanEnd,
        levelScope: form.levelScope,
        angkatanScope: resolvedAngkatan,
        angkatanLabel: resolvedAngkatan,
        description: form.description.trim() || undefined
      };
      resetFormForLevel(form.levelScope);
      await persistEvents(
        [...events, newEvent],
        `Agenda ${LEVEL_SCOPE_SHORT[form.levelScope]} · ${resolvedAngkatan} ditambahkan`
      );
    }
  };

  const handleEdit = (ev: AcademicCalendarEvent) => {
    const safeLevel: CalendarLevelId = LEVEL_IDS.includes(ev.levelScope as CalendarLevelId)
      ? (ev.levelScope as CalendarLevelId)
      : 'tl-level-1';
    const angkatan = normalizeAngkatanLabel(ev.angkatanScope || ev.angkatanLabel);
    const opts = getAvailableAngkatanOptions(programs, schedules, safeLevel, events);
    const isKnownOption = opts.includes(angkatan);

    setEditingId(ev.id);
    setForm({
      title: ev.title,
      category: ev.category,
      startDate: ev.startDate,
      endDate: ev.endDate || '',
      levelScope: safeLevel,
      angkatanScope: isKnownOption ? angkatan : CUSTOM_ANGKATAN_SENTINEL,
      customAngkatanInput: isKnownOption ? '' : angkatan,
      description: ev.description || ''
    });
  };

  const handleDelete = async (id: string) => {
    const next = events.filter((ev) => ev.id !== id);
    if (editingId === id) {
      setEditingId(null);
      resetFormForLevel(form.levelScope);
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

  const handleLevelChangeInForm = (nextLevel: CalendarLevelId) => {
    const opts = getAvailableAngkatanOptions(programs, schedules, nextLevel, events);
    setForm((f) => ({
      ...f,
      levelScope: nextLevel,
      angkatanScope:
        f.angkatanScope === CUSTOM_ANGKATAN_SENTINEL
          ? CUSTOM_ANGKATAN_SENTINEL
          : opts.includes(f.angkatanScope)
            ? f.angkatanScope
            : opts[opts.length - 1] || 'Angkatan 1'
    }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Form Tambah / Edit Agenda */}
      <div className="lg:col-span-5 space-y-5">
        <div className="bg-[var(--color-card)] border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-accent)] p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                KELOLA KALENDER PER ANGKATAN
              </span>
              <h3 className="font-display text-base font-bold text-[var(--color-primary)] mt-1">
                {editingId ? 'Edit Agenda Kalender' : 'Tambah Agenda Baru'}
              </h3>
              <p className="text-xs text-[var(--color-secondary)] mt-1 leading-relaxed">
                Setiap agenda hanya tampil pada peserta di <strong>Level &amp; Angkatan</strong>{' '}
                yang dipilih (contoh: peserta Level 1 Angkatan 2 hanya melihat kalender Level 1
                Angkatan 2).
              </p>
            </div>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  resetFormForLevel(form.levelScope);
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
                placeholder="Misal: Pekan UTS / Libur Idul Fitri / Wisuda"
                className="w-full px-3 py-2 text-xs bg-[var(--color-canvas)] border border-[var(--color-rule)] text-[var(--color-primary)] focus:outline-none focus:border-[var(--color-accent)]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-secondary)] mb-1">
                  Level Kelas *
                </label>
                <select
                  value={form.levelScope}
                  onChange={(e) => handleLevelChangeInForm(e.target.value as CalendarLevelId)}
                  className="w-full px-3 py-2 text-xs bg-[var(--color-canvas)] border border-[var(--color-rule)] text-[var(--color-primary)] focus:outline-none focus:border-[var(--color-accent)]"
                >
                  {LEVEL_IDS.map((lv) => (
                    <option key={lv} value={lv}>
                      {LEVEL_SCOPE_LABELS[lv]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-secondary)] mb-1">
                  Angkatan *
                </label>
                <select
                  value={form.angkatanScope}
                  onChange={(e) => setForm((f) => ({ ...f, angkatanScope: e.target.value }))}
                  className="w-full px-3 py-2 text-xs bg-[var(--color-canvas)] border border-[var(--color-rule)] text-[var(--color-primary)] focus:outline-none focus:border-[var(--color-accent)]"
                >
                  {formAngkatanOptions.map((ang) => (
                    <option key={ang} value={ang}>
                      {ang}
                    </option>
                  ))}
                  <option value={CUSTOM_ANGKATAN_SENTINEL}>+ Angkatan Lain (Ketik Manual)</option>
                </select>
              </div>
            </div>

            {form.angkatanScope === CUSTOM_ANGKATAN_SENTINEL && (
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-secondary)] mb-1">
                  Nama Angkatan Baru *
                </label>
                <input
                  type="text"
                  required
                  value={form.customAngkatanInput}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, customAngkatanInput: e.target.value }))
                  }
                  placeholder="Misal: Angkatan 3"
                  className="w-full px-3 py-2 text-xs bg-[var(--color-canvas)] border border-[var(--color-rule)] text-[var(--color-primary)] focus:outline-none focus:border-[var(--color-accent)]"
                />
              </div>
            )}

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
              <span>
                {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Tambahkan ke Kalender'}
              </span>
            </button>
          </form>
        </div>

        {/* Auto-synced Angkatan Box */}
        <div className="bg-[var(--color-card)] border border-[var(--color-rule)] p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--color-accent)]" />
            <h4 className="font-display text-sm font-bold text-[var(--color-primary)]">
              Tanggal Mulai Otomatis (Sinkron Website)
            </h4>
          </div>
          <p className="text-xs text-[var(--color-muted)] leading-relaxed">
            Masing-masing item berikut muncul otomatis hanya di kalender peserta pada{' '}
            <strong>Level &amp; Angkatan</strong> terkait.
          </p>
          <div className="divide-y divide-[var(--color-elevated)] border border-[var(--color-rule)]">
            {filteredAutoEvents.map((ev) => (
              <div
                key={ev.id}
                className="p-3 bg-[var(--color-canvas)]/60 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 bg-[var(--color-navy-soft)] text-[var(--color-navy)]">
                      {LEVEL_SCOPE_SHORT[ev.levelScope]}
                    </span>
                    <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                      {ev.angkatanScope || ev.angkatanLabel || 'Angkatan 1'}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-[var(--color-primary)] truncate">
                    {ev.title}
                  </p>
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

      {/* Right Column: Daftar Agenda Custom (dengan Filter Level & Angkatan) */}
      <div className="lg:col-span-7 bg-[var(--color-card)] border border-[var(--color-rule)]">
        <div className="px-5 py-4 bg-[var(--color-canvas)] border-b border-[var(--color-rule)] space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold text-[var(--color-primary)] flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-[var(--color-accent)]" />
                <span>Daftar Agenda Kalender ({sortedCustomEvents.length})</span>
              </h3>
              <p className="text-xs text-[var(--color-muted)] mt-0.5">
                Filter berdasarkan Level &amp; Angkatan untuk memeriksa kalender masing-masing
                kelas.
              </p>
            </div>
            <button
              type="button"
              onClick={handleRefresh}
              disabled={syncing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[var(--color-rule)] bg-[var(--color-card)] text-[var(--color-primary)] hover:border-[var(--color-strong)] cursor-pointer shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              <span>Sinkron</span>
            </button>
          </div>

          {/* Filter Bar */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-muted)]">
              <Filter className="w-3 h-3" />
              Filter:
            </span>
            <select
              value={filterLevel}
              onChange={(e) => {
                setFilterLevel(e.target.value as CalendarLevelId | 'all');
                setFilterAngkatan('all');
              }}
              className="px-2.5 py-1.5 text-xs bg-[var(--color-card)] border border-[var(--color-rule)] text-[var(--color-primary)] focus:outline-none focus:border-[var(--color-accent)]"
            >
              <option value="all">Semua Level</option>
              {LEVEL_IDS.map((lv) => (
                <option key={lv} value={lv}>
                  {LEVEL_SCOPE_SHORT[lv]}
                </option>
              ))}
            </select>

            <select
              value={filterAngkatan}
              onChange={(e) => setFilterAngkatan(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-[var(--color-card)] border border-[var(--color-rule)] text-[var(--color-primary)] focus:outline-none focus:border-[var(--color-accent)]"
            >
              <option value="all">Semua Angkatan</option>
              {allAngkatanOptions.map((ang) => (
                <option key={ang} value={ang}>
                  {ang}
                </option>
              ))}
            </select>
          </div>
        </div>

        {sortedCustomEvents.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <CheckCircle2 className="w-7 h-7 mx-auto text-[var(--color-muted)]" />
            <p className="text-sm font-bold text-[var(--color-primary)]">
              Belum ada agenda tambahan pada filter ini
            </p>
            <p className="text-xs text-[var(--color-muted)] max-w-md mx-auto leading-relaxed">
              Peserta sudah otomatis melihat tanggal mulai kelas untuk Level &amp; Angkatan mereka.
              Gunakan formulir di sebelah kiri untuk menambahkan jadwal UTS, UAS, libur, atau
              wisuda khusus per angkatan.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--color-rule)]">
            {sortedCustomEvents.map((ev) => {
              const meta = CALENDAR_CATEGORY_META[ev.category];
              const angkatanBadge = normalizeAngkatanLabel(ev.angkatanScope || ev.angkatanLabel);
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
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 bg-[var(--color-navy-soft)] text-[var(--color-navy)]">
                        {LEVEL_SCOPE_SHORT[ev.levelScope]}
                      </span>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                        {angkatanBadge}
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
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border border-[var(--color-rule)] bg-[var(--color-card)] text-[var(--color-danger)] hover:border-[var(--color-danger)] cursor-pointer"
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
