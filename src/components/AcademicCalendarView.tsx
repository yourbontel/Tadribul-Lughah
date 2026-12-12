import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Info,
  List,
  Grid3X3,
  Printer,
  Sparkles
} from 'lucide-react';
import { ClassSchedule, ProgramTrack } from '../data/arabicAcademyData';
import {
  AcademicCalendarEvent,
  CALENDAR_CATEGORY_META,
  CalendarEventCategory,
  CalendarLevelScope,
  INDONESIAN_DAY_NAMES_SHORT,
  INDONESIAN_MONTH_NAMES,
  LEVEL_SCOPE_SHORT,
  buildAutoAngkatanEvents,
  formatIsoDate,
  formatIsoToIndonesianLong,
  formatIsoToIndonesianShort,
  isDateWithinEvent,
  loadCustomCalendarEvents,
  parseIndonesianDateToIso,
  syncAcademicCalendarFromCpanel
} from '../data/academicCalendarData';

interface AcademicCalendarViewProps {
  programs: ProgramTrack[];
  schedules: ClassSchedule[];
  /** Level program yang sedang diikuti peserta (untuk penandaan "Kelas Anda") */
  enrolledProgramId?: string;
}

export const AcademicCalendarView: React.FC<AcademicCalendarViewProps> = ({
  programs,
  schedules,
  enrolledProgramId
}) => {
  const [customEvents, setCustomEvents] = useState<AcademicCalendarEvent[]>(() =>
    loadCustomCalendarEvents()
  );
  const [levelFilter, setLevelFilter] = useState<CalendarLevelScope>('all');
  const [categoryFilter, setCategoryFilter] = useState<CalendarEventCategory | 'all'>('all');
  const [viewMode, setViewMode] = useState<'month' | 'list'>('month');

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

  // Gabungkan event otomatis (angkatan & mulai kelas website) + agenda custom dari SuperAdmin
  const autoEvents = useMemo(
    () => buildAutoAngkatanEvents(programs, schedules),
    [programs, schedules]
  );

  const allEvents = useMemo(() => {
    const merged = [...autoEvents, ...customEvents];
    return merged.sort((a, b) => a.startDate.localeCompare(b.startDate));
  }, [autoEvents, customEvents]);

  // Default bulan awal: bulan tanggal mulai kelas terdekat (atau bulan ini)
  const initialDate = useMemo(() => {
    const enrolledAuto = autoEvents.find((e) => e.levelScope === enrolledProgramId);
    const targetIso = enrolledAuto?.startDate || autoEvents[0]?.startDate;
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
  }, [autoEvents, enrolledProgramId]);

  const [viewYear, setViewYear] = useState<number>(initialDate.year);
  const [viewMonth, setViewMonth] = useState<number>(initialDate.month);
  const [selectedIso, setSelectedIso] = useState<string>(initialDate.iso);

  // Filter event sesuai level & kategori
  const filteredEvents = useMemo(() => {
    return allEvents.filter((ev) => {
      const matchLevel =
        levelFilter === 'all' || ev.levelScope === 'all' || ev.levelScope === levelFilter;
      const matchCategory = categoryFilter === 'all' || ev.category === categoryFilter;
      return matchLevel && matchCategory;
    });
  }, [allEvents, levelFilter, categoryFilter]);

  // Grid kalender bulanan (Minggu s/d Sabtu)
  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
    const startWeekday = firstDayOfMonth.getDay(); // 0 = Ahad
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

  // Ringkasan Angkatan Level 1–4 sinkron dari website
  const activeBatchSummary = useMemo(() => {
    return programs.map((prog) => {
      const matching = schedules.filter((s) => s.programId === prog.id);
      const sch = matching.find((s) => s.registrationOpen !== false) || matching[0];
      const angkatan = sch?.angkatan || prog.angkatan || 'Angkatan 1';
      const startDate = sch?.startDate || prog.startDate || 'Menunggu Jadwal';
      const isoStart = parseIndonesianDateToIso(startDate);
      return {
        id: prog.id,
        levelNumber: prog.levelNumber,
        categoryLabel: prog.categoryLabel,
        angkatan,
        startDate,
        isoStart,
        days: sch?.days || prog.scheduleDays,
        timeWIB: sch?.timeWIB || prog.scheduleTime,
        durationWeeks: prog.durationWeeks,
        isEnrolled: prog.id === enrolledProgramId
      };
    });
  }, [programs, schedules, enrolledProgramId]);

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
      {/* 1. Obsidian Academic Hero Banner (Sesuai Desain FigCraft Sharjah Atelier) */}
      <section className="atelier-obsidian border-t-[3px] border-t-[#DFBE7D] p-5 sm:p-7">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-center">
          <div className="xl:col-span-5 space-y-2">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#DFBE7D]">
              <CalendarIcon className="w-3.5 h-3.5" />
              <span>Kalender Akademik Tadribul Lughah · Level 1–4</span>
            </div>
            <h2 className="font-display text-2xl sm:text-[26px] font-bold text-white leading-tight">
              Kalender Pendidikan Peserta
            </h2>
            <p className="font-arabic text-base text-[#A7B7CC]" dir="rtl">
              التَّقْوِيمُ الأَكَادِيمِيُّ لِلمُسْتَوَيَاتِ الأَرْبَعَةِ
            </p>
            <p className="text-xs text-[#A7B7CC] leading-relaxed pt-1">
              Data angkatan dan tanggal perdana kelas otomatis mengikuti jadwal resmi website.
              Agenda ujian, libur akademik, dan wisuda diperbarui langsung oleh pengelola.
            </p>
          </div>

          {/* 4 Mini Angkatan KPI Cards (Sinkron Website) */}
          <div className="xl:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {activeBatchSummary.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.isoStart) handleJumpToIso(item.isoStart);
                }}
                className={`text-left p-3 border transition-colors cursor-pointer ${
                  item.isEnrolled
                    ? 'bg-[#263E5C] border-[#DFBE7D]'
                    : 'bg-[#17263B] border-[#3B4D66] hover:border-[#DFBE7D]/70'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#DFBE7D]">
                    Level {item.levelNumber}
                  </span>
                  {item.isEnrolled && (
                    <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 bg-[#DFBE7D] text-[#152233]">
                      Aktif
                    </span>
                  )}
                </div>
                <p className="text-xs font-bold text-white mt-1.5 truncate">{item.angkatan}</p>
                <p className="text-[11px] font-semibold text-[#EBF0F7] mt-1 truncate">
                  {item.startDate}
                </p>
                <p className="text-[10px] text-[#A7B7CC] mt-0.5 truncate">{item.days}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Filter Level, Legend Kategori & View Switch */}
      <div className="bg-[var(--color-card)] border border-[var(--color-rule)] p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Level Filter Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {(
            [
              { id: 'all', label: 'Semua Level' },
              { id: 'tl-level-1', label: 'Level 1' },
              { id: 'tl-level-2', label: 'Level 2' },
              { id: 'tl-level-3', label: 'Level 3' },
              { id: 'tl-level-4', label: 'Level 4' }
            ] as Array<{ id: CalendarLevelScope; label: string }>
          ).map((tab) => {
            const active = levelFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setLevelFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-bold whitespace-nowrap border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--color-obsidian)] text-[var(--color-on-obsidian)] border-[var(--color-obsidian)]'
                    : 'bg-[var(--color-canvas)] text-[var(--color-secondary)] border-[var(--color-rule)] hover:border-[var(--color-strong)] hover:text-[var(--color-primary)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Category Filter + View Mode + Print */}
        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`px-2 py-1 text-[11px] font-semibold border cursor-pointer transition-colors ${
                categoryFilter === 'all'
                  ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] border-[var(--color-accent)]'
                  : 'bg-[var(--color-card)] text-[var(--color-secondary)] border-[var(--color-rule)] hover:text-[var(--color-primary)]'
              }`}
            >
              Semua Agenda
            </button>
            {(['kbm', 'ujian', 'libur', 'wisuda'] as CalendarEventCategory[]).map((cat) => {
              const meta = CALENDAR_CATEGORY_META[cat];
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(active ? 'all' : cat)}
                  className={`inline-flex items-center gap-1.5 px-2 py-1 text-[11px] font-semibold border cursor-pointer transition-colors ${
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
            })}
          </div>

          <div className="flex items-center gap-1 border-l border-[var(--color-rule)] pl-2">
            <button
              type="button"
              onClick={() => setViewMode('month')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold border cursor-pointer ${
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
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold border cursor-pointer ${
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
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border border-[var(--color-rule)] bg-[var(--color-card)] text-[var(--color-secondary)] hover:text-[var(--color-primary)] hover:border-[var(--color-strong)] cursor-pointer"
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
                    Klik tanggal untuk melihat detail agenda akademik
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleJumpToIso(todayIso)}
                    className="px-2.5 py-1.5 text-xs font-semibold border border-[var(--color-rule)] bg-[var(--color-card)] text-[var(--color-primary)] hover:border-[var(--color-strong)] cursor-pointer"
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

              {/* Calendar Dates Grid */}
              <div className="grid grid-cols-7">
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
                      className={`min-h-[82px] sm:min-h-[104px] p-1.5 sm:p-2 text-left align-top border-r border-b border-[var(--color-elevated)] flex flex-col justify-start gap-1 transition-colors ${
                        !cell.iso
                          ? 'bg-[var(--color-canvas)]/70 cursor-default'
                          : isSelected
                            ? 'bg-[var(--color-accent-soft)] ring-2 ring-inset ring-[var(--color-accent)] cursor-pointer'
                            : 'bg-[var(--color-card)] hover:bg-[var(--color-canvas)] cursor-pointer'
                      }`}
                    >
                      {cell.dayNumber !== null && (
                        <>
                          <div className="flex items-center justify-between w-full">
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
                              <span className="text-[9px] font-bold uppercase px-1 py-0.5 bg-[var(--color-obsidian)] text-[var(--color-on-obsidian)]">
                                Kini
                              </span>
                            )}
                          </div>

                          <div className="w-full space-y-1 mt-0.5">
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
                  Daftar Seluruh Agenda ({filteredEvents.length})
                </h3>
                <span className="text-[11px] font-semibold text-[var(--color-muted)]">
                  Urut Kronologis
                </span>
              </div>
              {filteredEvents.length === 0 ? (
                <div className="p-10 text-center space-y-2">
                  <Info className="w-6 h-6 mx-auto text-[var(--color-muted)]" />
                  <p className="text-sm font-semibold text-[var(--color-primary)]">
                    Belum ada agenda pada filter ini
                  </p>
                  <p className="text-xs text-[var(--color-muted)]">
                    Agenda ujian, libur, atau kegiatan tambahan dapat ditambahkan melalui panel
                    SuperAdmin.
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
                              {LEVEL_SCOPE_SHORT[ev.levelScope]}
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

        {/* Right Column (4 cols): Selected Date Detail + Active Angkatan Summary */}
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
                  Tidak ada agenda khusus tercatat pada tanggal ini. Pilih tanggal yang bertanda
                  warna atau lihat daftar agenda terdekat di bawah.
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
                          {LEVEL_SCOPE_SHORT[ev.levelScope]}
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
                  Agenda Terdekat Berikutnya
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
                                {LEVEL_SCOPE_SHORT[ev.levelScope]}
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-[var(--color-primary)] truncate mt-0.5">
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

          {/* Panel 2: Angkatan Aktif (Sinkron Website) */}
          <div className="bg-[var(--color-card)] border border-[var(--color-rule)]">
            <div className="px-4 py-3 atelier-obsidian">
              <h4 className="font-display text-xs font-bold uppercase tracking-[0.12em] text-white">
                Angkatan Aktif (Sinkron Website)
              </h4>
            </div>
            <div className="divide-y divide-[var(--color-elevated)]">
              {activeBatchSummary.map((item) => (
                <div key={item.id} className="px-4 py-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-bold text-[var(--color-primary)] truncate">
                        {item.categoryLabel}
                      </p>
                      {item.isEnrolled && (
                        <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                          Kelas Anda
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[var(--color-secondary)] mt-0.5">
                      {item.angkatan} · {item.days} ({item.timeWIB})
                    </p>
                    <p className="text-[11px] text-[var(--color-muted)] mt-0.5">
                      Mulai: <strong className="text-[var(--color-primary)]">{item.startDate}</strong> ·{' '}
                      {item.durationWeeks} pekan
                    </p>
                  </div>
                  {item.isoStart && (
                    <button
                      type="button"
                      onClick={() => handleJumpToIso(item.isoStart!)}
                      className="shrink-0 text-[11px] font-bold text-[var(--color-accent)] hover:underline cursor-pointer"
                    >
                      Buka
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
