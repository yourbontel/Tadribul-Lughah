import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Info,
  List,
  Lock,
  Grid3X3,
  Printer,
  Sparkles
} from 'lucide-react';
import { ClassSchedule, ProgramTrack } from '../data/arabicAcademyData';
import {
  AcademicCalendarEvent,
  CALENDAR_CATEGORY_META,
  CalendarEventCategory,
  INDONESIAN_DAY_NAMES_SHORT,
  INDONESIAN_MONTH_NAMES,
  LEVEL_SCOPE_SHORT,
  buildAutoAngkatanEvents,
  formatIsoDate,
  formatIsoToIndonesianLong,
  formatIsoToIndonesianShort,
  isDateWithinEvent,
  loadCustomCalendarEvents,
  matchesStudentCohort,
  normalizeAngkatanLabel,
  parseIndonesianDateToIso,
  syncAcademicCalendarFromCpanel
} from '../data/academicCalendarData';

interface AcademicCalendarViewProps {
  programs: ProgramTrack[];
  schedules: ClassSchedule[];
  /** Level program aktif yang sedang diikuti peserta (misal: tl-level-1) */
  enrolledProgramId: string;
  /** Angkatan aktif peserta pada level tersebut (misal: Angkatan 2) */
  enrolledAngkatan: string;
  /** ID jadwal kelas spesifik milik peserta bila tersedia */
  enrolledScheduleId?: string;
}

export const AcademicCalendarView: React.FC<AcademicCalendarViewProps> = ({
  programs,
  schedules,
  enrolledProgramId,
  enrolledAngkatan,
  enrolledScheduleId
}) => {
  const [customEvents, setCustomEvents] = useState<AcademicCalendarEvent[]>(() =>
    loadCustomCalendarEvents()
  );
  const [categoryFilter, setCategoryFilter] = useState<CalendarEventCategory | 'all'>('all');
  const [viewMode, setViewMode] = useState<'month' | 'list'>('month');

  const normalizedAngkatan = useMemo(
    () => normalizeAngkatanLabel(enrolledAngkatan),
    [enrolledAngkatan]
  );

  // Sinkronisasi dari cPanel saat mount
  useEffect(() => {
    let active = true;
    syncAcademicCalendarFromCpanel().then((fetched) => {
      if (active) setCustomEvents(fetched);
    });
    return () => {
      active = false;
    };
  }, []);

  // Detail kelas & jadwal khusus milik peserta (Level + Angkatan ini saja)
  const cohortInfo = useMemo(() => {
    const prog = programs.find((p) => p.id === enrolledProgramId) || programs[0];
    const sch =
      schedules.find(
        (s) =>
          s.id === enrolledScheduleId &&
          s.programId === enrolledProgramId &&
          normalizeAngkatanLabel(s.angkatan) === normalizedAngkatan
      ) ||
      schedules.find(
        (s) =>
          s.programId === enrolledProgramId &&
          normalizeAngkatanLabel(s.angkatan) === normalizedAngkatan
      ) ||
      schedules.find((s) => s.id === enrolledScheduleId) ||
      schedules.find((s) => s.programId === enrolledProgramId);

    const startDate = sch?.startDate || prog?.startDate || 'Menunggu Jadwal';
    const isoStart = parseIndonesianDateToIso(startDate);
    return {
      programId: prog?.id || enrolledProgramId,
      levelNumber: prog?.levelNumber || 1,
      categoryLabel: prog?.categoryLabel || 'Level 1 · Nahwu Dasar',
      angkatan: normalizedAngkatan,
      startDate,
      isoStart,
      days: sch?.days || prog?.scheduleDays || 'Sesuai jadwal kelas',
      timeWIB: sch?.timeWIB || prog?.scheduleTime || '20.00 – 22.00 WIB',
      durationWeeks: prog?.durationWeeks || 24
    };
  }, [programs, schedules, enrolledProgramId, enrolledScheduleId, normalizedAngkatan]);

  // Event otomatis khusus untuk (Level, Angkatan) peserta ini saja
  const autoEvents = useMemo(
    () =>
      buildAutoAngkatanEvents(programs, schedules).filter((ev) =>
        matchesStudentCohort(ev, enrolledProgramId, normalizedAngkatan)
      ),
    [programs, schedules, enrolledProgramId, normalizedAngkatan]
  );

  // Gabungkan hanya event milik cohort (Level + Angkatan) peserta ini
  const cohortEvents = useMemo(() => {
    const customForCohort = customEvents.filter((ev) =>
      matchesStudentCohort(ev, enrolledProgramId, normalizedAngkatan)
    );
    return [...autoEvents, ...customForCohort].sort((a, b) =>
      a.startDate.localeCompare(b.startDate)
    );
  }, [autoEvents, customEvents, enrolledProgramId, normalizedAngkatan]);

  // Default bulan awal: tanggal mulai kelas cohort ini (atau agenda pertama / hari ini)
  const initialDate = useMemo(() => {
    const targetIso = cohortInfo.isoStart || cohortEvents[0]?.startDate;
    if (targetIso) {
      const m = targetIso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (m) {
        return {
          year: parseInt(m[1], 10),
          month: parseInt(m[2], 10) - 1,
          iso: targetIso
        };
      }
    }
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth(),
      iso: formatIsoDate(now.getFullYear(), now.getMonth() + 1, now.getDate())
    };
  }, [cohortInfo.isoStart, cohortEvents]);

  const [viewYear, setViewYear] = useState<number>(initialDate.year);
  const [viewMonth, setViewMonth] = useState<number>(initialDate.month);
  const [selectedIso, setSelectedIso] = useState<string>(initialDate.iso);

  // Reset fokus bulan saat peserta berpindah kelas terdaftar di header portal
  useEffect(() => {
    setViewYear(initialDate.year);
    setViewMonth(initialDate.month);
    setSelectedIso(initialDate.iso);
    setCategoryFilter('all');
  }, [enrolledProgramId, normalizedAngkatan, initialDate.year, initialDate.month, initialDate.iso]);

  // Filter kategori dalam cohort peserta
  const filteredEvents = useMemo(() => {
    if (categoryFilter === 'all') return cohortEvents;
    return cohortEvents.filter((ev) => ev.category === categoryFilter);
  }, [cohortEvents, categoryFilter]);

  // Grid kalender bulanan (Ahad s/d Sabtu)
  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
    const startWeekday = firstDayOfMonth.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const totalSlots = Math.ceil((startWeekday + daysInMonth) / 7) * 7;

    const cells: Array<{
      iso: string | null;
      dayNumber: number | null;
      weekday: number;
      events: AcademicCalendarEvent[];
    }> = [];

    for (let i = 0; i < totalSlots; i++) {
      const dayNum = i - startWeekday + 1;
      const weekday = i % 7;
      if (dayNum < 1 || dayNum > daysInMonth) {
        cells.push({ iso: null, dayNumber: null, weekday, events: [] });
      } else {
        const iso = formatIsoDate(viewYear, viewMonth + 1, dayNum);
        const dayEvents = filteredEvents.filter((ev) => isDateWithinEvent(iso, ev));
        cells.push({ iso, dayNumber: dayNum, weekday, events: dayEvents });
      }
    }
    return cells;
  }, [viewYear, viewMonth, filteredEvents]);

  const selectedDateEvents = useMemo(
    () => filteredEvents.filter((ev) => isDateWithinEvent(selectedIso, ev)),
    [filteredEvents, selectedIso]
  );

  const upcomingEvents = useMemo(() => {
    return filteredEvents.filter((ev) => (ev.endDate || ev.startDate) >= selectedIso).slice(0, 6);
  }, [filteredEvents, selectedIso]);

  const todayIso = useMemo(() => {
    const now = new Date();
    return formatIsoDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
  }, []);

  const categoryCounts = useMemo(() => {
    const counts: Record<CalendarEventCategory, number> = {
      kbm: 0,
      ujian: 0,
      libur: 0,
      wisuda: 0,
      pengumuman: 0
    };
    cohortEvents.forEach((ev) => {
      counts[ev.category] = (counts[ev.category] || 0) + 1;
    });
    return counts;
  }, [cohortEvents]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleJumpToIso = (iso: string) => {
    const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return;
    setViewYear(parseInt(m[1], 10));
    setViewMonth(parseInt(m[2], 10) - 1);
    setSelectedIso(iso);
  };

  return (
    <div className="space-y-5">
      {/* 1. Obsidian Academic Hero Banner — Khusus Level & Angkatan Peserta */}
      <section className="atelier-obsidian border-t-[3px] border-t-[#DFBE7D] p-5 sm:p-7">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-center">
          <div className="xl:col-span-6 space-y-2">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#DFBE7D]">
              <CalendarIcon className="w-3.5 h-3.5 shrink-0" />
              <span>
                Kalender Akademik · Level {cohortInfo.levelNumber} · {cohortInfo.angkatan}
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-[26px] font-bold text-white leading-tight">
              Kalender Pendidikan {cohortInfo.angkatan}
            </h2>
            <p className="font-arabic text-base text-[#A7B7CC]" dir="rtl">
              التَّقْوِيمُ الأَكَادِيمِيُّ لِلدُّفْعَةِ وَالمُسْتَوَى
            </p>
            <p className="text-xs text-[#A7B7CC] leading-relaxed pt-1 max-w-xl">
              Menampilkan jadwal KBM, ujian, libur akademik, dan agenda resmi khusus untuk kelas{' '}
              <strong className="text-white">
                Level {cohortInfo.levelNumber} ({cohortInfo.angkatan})
              </strong>
              .
            </p>
          </div>

          {/* 4 KPI Cards dalam Grid 2x2 agar teks tampil utuh tanpa terpotong */}
          <div className="xl:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3 items-stretch">
            <div className="flex flex-col justify-between items-start text-left p-4 bg-[#263E5C] border border-[#DFBE7D]">
              <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-[#DFBE7D]">
                Kelas Aktif
              </span>
              <div className="w-full mt-2">
                <p className="text-sm font-bold text-white leading-snug">
                  Level {cohortInfo.levelNumber} · {cohortInfo.angkatan}
                </p>
                <p className="text-xs text-[#C7D4E5] leading-snug mt-0.5">
                  {cohortInfo.categoryLabel.replace(/^Level\s*\d+\s*[·-]\s*/i, '') ||
                    cohortInfo.categoryLabel}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (cohortInfo.isoStart) handleJumpToIso(cohortInfo.isoStart);
              }}
              className="flex flex-col justify-between items-start text-left p-4 w-full bg-[#17263B] border border-[#3B4D66] hover:border-[#DFBE7D]/80 transition-colors cursor-pointer"
            >
              <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-[#DFBE7D]">
                Tanggal Mulai
              </span>
              <div className="w-full mt-2">
                <p className="text-sm font-bold text-white leading-snug">
                  {cohortInfo.startDate}
                </p>
                <p className="text-xs text-[#A7B7CC] leading-snug mt-0.5">
                  Klik untuk lompat ke bulan mulai
                </p>
              </div>
            </button>

            <div className="flex flex-col justify-between items-start text-left p-4 bg-[#17263B] border border-[#3B4D66]">
              <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-[#DFBE7D]">
                Jadwal KBM
              </span>
              <div className="w-full mt-2">
                <p className="text-sm font-bold text-white leading-snug">{cohortInfo.days}</p>
                <p className="text-xs text-[#A7B7CC] leading-snug mt-0.5">{cohortInfo.timeWIB}</p>
              </div>
            </div>

            <div className="flex flex-col justify-between items-start text-left p-4 bg-[#17263B] border border-[#3B4D66]">
              <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-[#DFBE7D]">
                Total Agenda
              </span>
              <div className="w-full mt-2">
                <p className="text-sm font-bold text-white leading-snug tabular-nums">
                  {cohortEvents.length} Agenda
                </p>
                <p className="text-xs text-[#A7B7CC] leading-snug mt-0.5">
                  Durasi {cohortInfo.durationWeeks} pekan
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Cohort Lock Indicator + Legend Kategori & View Switch */}
      <div className="bg-[var(--color-card)] border border-[var(--color-rule)] p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Locked Cohort Badge */}
        <div className="inline-flex items-center gap-2 h-8 px-3 bg-[var(--color-obsidian)] text-[var(--color-on-obsidian)] border border-[var(--color-obsidian)] self-start">
          <Lock className="w-3.5 h-3.5 text-[#DFBE7D] shrink-0" />
          <span className="text-xs font-bold whitespace-nowrap">
            Level {cohortInfo.levelNumber} · {cohortInfo.angkatan}
          </span>
          <span className="hidden sm:inline text-[10px] uppercase tracking-[0.1em] text-[#DFBE7D] border-l border-white/20 pl-2 whitespace-nowrap">
            Khusus Angkatan Anda
          </span>
        </div>

        {/* Category Filter + View Mode + Print */}
        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`h-8 px-2.5 text-xs font-semibold border cursor-pointer transition-colors ${
                categoryFilter === 'all'
                  ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] border-[var(--color-accent)]'
                  : 'bg-[var(--color-card)] text-[var(--color-secondary)] border-[var(--color-rule)] hover:text-[var(--color-primary)]'
              }`}
            >
              Semua
            </button>
            {(['kbm', 'ujian', 'libur', 'wisuda', 'pengumuman'] as CalendarEventCategory[]).map(
              (cat) => {
                const meta = CALENDAR_CATEGORY_META[cat];
                const active = categoryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(active ? 'all' : cat)}
                    className={`h-8 inline-flex items-center gap-1.5 px-2.5 text-xs font-semibold border cursor-pointer transition-colors ${
                      active
                        ? 'bg-[var(--color-accent-soft)] text-[var(--color-primary)] border-[var(--color-accent)]'
                        : 'bg-[var(--color-card)] text-[var(--color-secondary)] border-[var(--color-rule)] hover:text-[var(--color-primary)]'
                    }`}
                  >
                    <span
                      className="w-2 h-2 inline-block shrink-0"
                      style={{ backgroundColor: meta.dotColor }}
                    />
                    <span>{meta.shortLabel}</span>
                  </button>
                );
              }
            )}
          </div>

          <div className="flex items-center gap-1 sm:border-l sm:border-[var(--color-rule)] sm:pl-2">
            <button
              type="button"
              onClick={() => setViewMode('month')}
              className={`h-8 inline-flex items-center gap-1.5 px-2.5 text-xs font-bold border cursor-pointer ${
                viewMode === 'month'
                  ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] border-[var(--color-accent)]'
                  : 'bg-[var(--color-card)] text-[var(--color-secondary)] border-[var(--color-rule)]'
              }`}
            >
              <Grid3X3 className="w-3.5 h-3.5" />
              <span>Bulan</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`h-8 inline-flex items-center gap-1.5 px-2.5 text-xs font-bold border cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] border-[var(--color-accent)]'
                  : 'bg-[var(--color-card)] text-[var(--color-secondary)] border-[var(--color-rule)]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Daftar</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              title="Cetak atau simpan PDF kalender"
              className="hidden sm:inline-flex items-center gap-1 h-8 px-2.5 text-xs font-semibold border border-[var(--color-rule)] bg-[var(--color-card)] text-[var(--color-secondary)] hover:text-[var(--color-primary)] hover:border-[var(--color-strong)] cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. Main 2-Column Architectural Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column (8 cols): Calendar Grid OR Agenda List */}
        <div className="lg:col-span-8 bg-[var(--color-card)] border border-[var(--color-rule)]">
          {viewMode === 'month' ? (
            <>
              {/* Month Navigation Header */}
              <div className="px-4 sm:px-5 py-3.5 bg-[var(--color-canvas)] border-b border-[var(--color-rule)] flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-base sm:text-lg font-bold text-[var(--color-primary)]">
                    {INDONESIAN_MONTH_NAMES[viewMonth]} {viewYear}
                  </h3>
                  <p className="text-[11px] text-[var(--color-muted)]">
                    Klik tanggal untuk melihat detail agenda Level {cohortInfo.levelNumber} ·{' '}
                    {cohortInfo.angkatan}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {cohortInfo.isoStart && (
                    <button
                      type="button"
                      onClick={() => handleJumpToIso(cohortInfo.isoStart!)}
                      className="hidden sm:inline-flex items-center h-8 px-2.5 text-xs font-semibold border border-[var(--color-rule)] bg-[var(--color-card)] text-[var(--color-accent)] hover:border-[var(--color-accent)] cursor-pointer"
                    >
                      Mulai Kelas
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleJumpToIso(todayIso)}
                    className="h-8 px-2.5 text-xs font-semibold border border-[var(--color-rule)] bg-[var(--color-card)] text-[var(--color-primary)] hover:border-[var(--color-strong)] cursor-pointer"
                  >
                    Hari Ini
                  </button>
                  <button
                    type="button"
                    onClick={handlePrevMonth}
                    aria-label="Bulan sebelumnya"
                    className="w-8 h-8 flex items-center justify-center border border-[var(--color-rule)] bg-[var(--color-card)] text-[var(--color-primary)] hover:border-[var(--color-strong)] cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextMonth}
                    aria-label="Bulan berikutnya"
                    className="w-8 h-8 flex items-center justify-center border border-[var(--color-rule)] bg-[var(--color-card)] text-[var(--color-primary)] hover:border-[var(--color-strong)] cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Day of Week Row */}
              <div className="grid grid-cols-7 border-b border-[var(--color-rule)] bg-[var(--color-card)]">
                {INDONESIAN_DAY_NAMES_SHORT.map((day, idx) => (
                  <div
                    key={day}
                    className={`py-2 text-center text-[10px] font-bold uppercase tracking-[0.12em] border-r last:border-r-0 border-[var(--color-elevated)] ${
                      idx === 0 ? 'text-[var(--color-danger)]' : 'text-[var(--color-muted)]'
                    }`}
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar Dates Grid — gap-px agar garis 1px bersih tanpa border ganda */}
              <div className="grid grid-cols-7 gap-px bg-[var(--color-elevated)]">
                {calendarCells.map((cell, idx) => {
                  const isSelected = cell.iso === selectedIso;
                  const isToday = cell.iso === todayIso;
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={!cell.iso}
                      onClick={() => {
                        if (cell.iso) setSelectedIso(cell.iso);
                      }}
                      className={`min-h-[68px] sm:min-h-[96px] p-1.5 sm:p-2 text-left align-top flex flex-col justify-start gap-1 transition-colors ${
                        !cell.iso
                          ? 'bg-[var(--color-canvas)] cursor-default'
                          : isSelected
                            ? 'bg-[var(--color-accent-soft)] ring-2 ring-inset ring-[var(--color-accent)] cursor-pointer'
                            : 'bg-[var(--color-card)] hover:bg-[var(--color-canvas)] cursor-pointer'
                      }`}
                    >
                      {cell.dayNumber !== null && (
                        <>
                          <div className="flex items-center justify-between w-full gap-1">
                            <span
                              className={`text-xs font-bold tabular-nums leading-none ${
                                isSelected
                                  ? 'text-[var(--color-accent)]'
                                  : cell.weekday === 0
                                    ? 'text-[var(--color-danger)]'
                                    : 'text-[var(--color-primary)]'
                              }`}
                            >
                              {cell.dayNumber}
                            </span>
                            {isToday && (
                              <span className="text-[9px] font-bold uppercase px-1 py-0.5 bg-[var(--color-obsidian)] text-[var(--color-on-obsidian)] leading-none">
                                Kini
                              </span>
                            )}
                          </div>

                          {/* Mobile: indikator dot warna bersih; Desktop/Tablet: pill judul */}
                          {cell.events.length > 0 && (
                            <>
                              <div className="flex sm:hidden flex-wrap items-center gap-1 mt-1">
                                {cell.events.slice(0, 4).map((ev) => (
                                  <span
                                    key={`${cell.iso}-${ev.id}-dot`}
                                    className="w-2 h-2 inline-block"
                                    style={{
                                      backgroundColor: CALENDAR_CATEGORY_META[ev.category].dotColor
                                    }}
                                  />
                                ))}
                              </div>
                              <div className="hidden sm:block w-full space-y-1 mt-0.5">
                                {cell.events.slice(0, 2).map((ev) => {
                                  const meta = CALENDAR_CATEGORY_META[ev.category];
                                  return (
                                    <div
                                      key={`${cell.iso}-${ev.id}`}
                                      className={`px-1.5 py-0.5 text-[10px] font-bold truncate ${meta.badgeBg} ${meta.badgeText}`}
                                      title={ev.title}
                                    >
                                      {ev.title}
                                    </div>
                                  );
                                })}
                                {cell.events.length > 2 && (
                                  <div className="text-[10px] font-bold text-[var(--color-muted)] px-1">
                                    +{cell.events.length - 2} lagi
                                  </div>
                                )}
                              </div>
                            </>
                          )}
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            /* List View */
            <div>
              <div className="px-5 py-3.5 bg-[var(--color-canvas)] border-b border-[var(--color-rule)] flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-[var(--color-primary)]">
                  Daftar Agenda Level {cohortInfo.levelNumber} · {cohortInfo.angkatan} (
                  {filteredEvents.length})
                </h3>
                <span className="text-[11px] font-semibold text-[var(--color-muted)]">
                  Urut Kronologis
                </span>
              </div>
              {filteredEvents.length === 0 ? (
                <div className="p-10 text-center space-y-2">
                  <Info className="w-6 h-6 mx-auto text-[var(--color-muted)]" />
                  <p className="text-sm font-semibold text-[var(--color-primary)]">
                    Belum ada agenda pada kategori ini
                  </p>
                  <p className="text-xs text-[var(--color-muted)]">
                    Agenda ujian, libur, dan kegiatan untuk Level {cohortInfo.levelNumber} ·{' '}
                    {cohortInfo.angkatan} akan tampil otomatis setelah ditambahkan pengelola.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[var(--color-rule)]">
                  {filteredEvents.map((ev) => {
                    const meta = CALENDAR_CATEGORY_META[ev.category];
                    return (
                      <div
                        key={ev.id}
                        className={`p-4 border-l-4 ${meta.borderAccent} flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[var(--color-canvas)]/60 transition-colors`}
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`text-[10px] font-bold uppercase tracking-[0.08em] px-2 py-0.5 ${meta.badgeBg} ${meta.badgeText}`}
                            >
                              {meta.label}
                            </span>
                            <span className="text-[10px] font-bold uppercase tracking-[0.08em] px-2 py-0.5 bg-[var(--color-elevated)] text-[var(--color-secondary)]">
                              {LEVEL_SCOPE_SHORT[ev.levelScope]} · {cohortInfo.angkatan}
                            </span>
                            {ev.isAutoSynced && (
                              <span className="text-[10px] font-semibold text-[var(--color-accent)] inline-flex items-center gap-1">
                                <Sparkles className="w-3 h-3" />
                                Sinkron Website
                              </span>
                            )}
                          </div>
                          <h4 className="text-sm font-bold text-[var(--color-primary)]">
                            {ev.title}
                          </h4>
                          {ev.scheduleMeta && (
                            <p className="text-xs text-[var(--color-secondary)] inline-flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-[var(--color-muted)]" />
                              <span>{ev.scheduleMeta}</span>
                            </p>
                          )}
                          {ev.description && (
                            <p className="text-xs text-[var(--color-muted)] leading-relaxed">
                              {ev.description}
                            </p>
                          )}
                        </div>
                        <div className="shrink-0 sm:text-right">
                          <p className="text-xs font-bold text-[var(--color-accent)] tabular-nums">
                            {formatIsoToIndonesianShort(ev.startDate)}
                            {ev.endDate && ev.endDate > ev.startDate
                              ? ` – ${formatIsoToIndonesianShort(ev.endDate)}`
                              : ''}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              handleJumpToIso(ev.startDate);
                              setViewMode('month');
                            }}
                            className="text-[11px] font-semibold text-[var(--color-navy)] hover:underline mt-1 cursor-pointer"
                          >
                            Lihat di Kalender →
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column (4 cols): Selected Date Detail + Info Kelas Anda */}
        <div className="lg:col-span-4 space-y-5">
          {/* Panel 1: Detail Tanggal Terpilih & Agenda Terdekat */}
          <div className="bg-[var(--color-card)] border border-[var(--color-rule)]">
            <div className="px-4 py-3 bg-[var(--color-canvas)] border-b border-[var(--color-rule)]">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-muted)]">
                Detail Tanggal Terpilih
              </p>
              <h4 className="font-display text-sm font-bold text-[var(--color-primary)] mt-0.5">
                {formatIsoToIndonesianLong(selectedIso)}
              </h4>
            </div>

            <div className="p-4 space-y-3">
              {selectedDateEvents.length === 0 ? (
                <div className="p-4 bg-[var(--color-canvas)] border border-[var(--color-rule)] text-xs text-[var(--color-muted)] leading-relaxed">
                  Tidak ada agenda khusus tercatat pada tanggal ini untuk Level{' '}
                  {cohortInfo.levelNumber} · {cohortInfo.angkatan}.
                </div>
              ) : (
                selectedDateEvents.map((ev) => {
                  const meta = CALENDAR_CATEGORY_META[ev.category];
                  return (
                    <div
                      key={ev.id}
                      className={`p-3.5 bg-[var(--color-canvas)] border border-[var(--color-rule)] border-l-4 ${meta.borderAccent} space-y-1.5`}
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`text-[10px] font-bold uppercase px-1.5 py-0.5 ${meta.badgeBg} ${meta.badgeText}`}
                        >
                          {meta.shortLabel}
                        </span>
                        <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 bg-[var(--color-card)] border border-[var(--color-rule)] text-[var(--color-secondary)]">
                          Level {cohortInfo.levelNumber} · {cohortInfo.angkatan}
                        </span>
                      </div>
                      <h5 className="text-xs font-bold text-[var(--color-primary)]">{ev.title}</h5>
                      {ev.scheduleMeta && (
                        <p className="text-[11px] font-medium text-[var(--color-secondary)]">
                          {ev.scheduleMeta}
                        </p>
                      )}
                      {ev.description && (
                        <p className="text-[11px] text-[var(--color-muted)] leading-relaxed">
                          {ev.description}
                        </p>
                      )}
                    </div>
                  );
                })
              )}

              {/* Upcoming List */}
              <div className="pt-3 border-t border-[var(--color-rule)]">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-muted)] mb-2.5">
                  Agenda Terdekat ({cohortInfo.angkatan})
                </p>
                {upcomingEvents.length === 0 ? (
                  <p className="text-xs text-[var(--color-muted)]">
                    Belum ada agenda setelah tanggal ini.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {upcomingEvents.map((ev) => {
                      const meta = CALENDAR_CATEGORY_META[ev.category];
                      return (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => handleJumpToIso(ev.startDate)}
                          className="w-full text-left flex items-start gap-2.5 p-2 hover:bg-[var(--color-canvas)] border border-transparent hover:border-[var(--color-rule)] transition-colors cursor-pointer"
                        >
                          <span
                            className="w-1 self-stretch shrink-0 mt-0.5"
                            style={{ backgroundColor: meta.dotColor }}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-bold text-[var(--color-accent)] tabular-nums">
                                {formatIsoToIndonesianShort(ev.startDate)}
                              </span>
                              <span className="text-[10px] font-semibold text-[var(--color-muted)]">
                                {meta.shortLabel}
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-[var(--color-primary)] leading-snug line-clamp-2 mt-0.5">
                              {ev.title}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Panel 2: Ringkasan Kategori & Legenda (Tanpa Mengulang Info Hero) */}
          <div className="bg-[var(--color-card)] border border-[var(--color-rule)]">
            <div className="px-4 py-3 atelier-obsidian flex items-center justify-between gap-2">
              <h4 className="font-display text-xs font-bold uppercase tracking-[0.12em] text-white">
                Ringkasan Kategori Agenda
              </h4>
              <span className="text-[11px] font-bold text-[#DFBE7D] tabular-nums">
                {cohortEvents.length} Total
              </span>
            </div>
            <div className="divide-y divide-[var(--color-elevated)]">
              {(
                ['kbm', 'ujian', 'libur', 'wisuda', 'pengumuman'] as CalendarEventCategory[]
              ).map((cat) => {
                const meta = CALENDAR_CATEGORY_META[cat];
                const count = categoryCounts[cat];
                const active = categoryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(active ? 'all' : cat)}
                    className={`w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--color-accent-soft)]'
                        : 'hover:bg-[var(--color-canvas)]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-2.5 h-2.5 shrink-0 inline-block"
                        style={{ backgroundColor: meta.dotColor }}
                      />
                      <span className="text-xs font-semibold text-[var(--color-primary)]">
                        {meta.label}
                      </span>
                    </div>
                    <span
                      className={`text-xs font-bold tabular-nums px-2 py-0.5 ${
                        count > 0
                          ? `${meta.badgeBg} ${meta.badgeText}`
                          : 'bg-[var(--color-elevated)] text-[var(--color-muted)]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
