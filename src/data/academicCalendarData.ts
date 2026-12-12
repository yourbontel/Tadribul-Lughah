import { ClassSchedule, ProgramTrack } from './arabicAcademyData';

export type CalendarEventCategory = 'kbm' | 'ujian' | 'libur' | 'wisuda' | 'pengumuman';

export type CalendarLevelScope = 'all' | 'tl-level-1' | 'tl-level-2' | 'tl-level-3' | 'tl-level-4';

export interface AcademicCalendarEvent {
  id: string;
  title: string;
  category: CalendarEventCategory;
  /** Format YYYY-MM-DD */
  startDate: string;
  /** Opsional untuk rentang tanggal (misal pekan ujian / libur), format YYYY-MM-DD */
  endDate?: string;
  levelScope: CalendarLevelScope;
  description?: string;
  /** Penanda event otomatis hasil sinkronisasi angkatan & jadwal mulai dari website */
  isAutoSynced?: boolean;
  /** Label angkatan dari website (misal: Angkatan 1) */
  angkatanLabel?: string;
  /** Ringkasan hari/jam belajar (misal: Selasa & Rabu · 20.00 – 22.00 WIB) */
  scheduleMeta?: string;
}

export interface AcademicCalendarPayload {
  events: AcademicCalendarEvent[];
  updatedAt?: string;
}

export const ACADEMIC_CALENDAR_STORAGE_KEY = 'tadribul_lughah_academic_calendar_v1';

const INDONESIAN_MONTHS: Record<string, number> = {
  januari: 1,
  februari: 2,
  maret: 3,
  april: 4,
  mei: 5,
  juni: 6,
  juli: 7,
  agustus: 8,
  september: 9,
  oktober: 10,
  november: 11,
  desember: 12
};

export const INDONESIAN_MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember'
];

export const INDONESIAN_DAY_NAMES_SHORT = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export const CALENDAR_CATEGORY_META: Record<
  CalendarEventCategory,
  { label: string; shortLabel: string; dotColor: string; badgeBg: string; badgeText: string; borderAccent: string }
> = {
  kbm: {
    label: 'Mulai & KBM',
    shortLabel: 'KBM',
    dotColor: '#1F334D',
    badgeBg: 'bg-[var(--color-navy-soft)]',
    badgeText: 'text-[var(--color-navy)]',
    borderAccent: 'border-l-[var(--color-navy)]'
  },
  ujian: {
    label: 'Ujian (UTS / UAS)',
    shortLabel: 'Ujian',
    dotColor: '#9A6311',
    badgeBg: 'bg-[var(--color-warning-soft)]',
    badgeText: 'text-[var(--color-warning)]',
    borderAccent: 'border-l-[var(--color-warning)]'
  },
  libur: {
    label: 'Libur Akademik',
    shortLabel: 'Libur',
    dotColor: '#A62424',
    badgeBg: 'bg-[var(--color-danger-soft)]',
    badgeText: 'text-[var(--color-danger)]',
    borderAccent: 'border-l-[var(--color-danger)]'
  },
  wisuda: {
    label: 'Wisuda & Sertifikat',
    shortLabel: 'Wisuda',
    dotColor: '#1E6B43',
    badgeBg: 'bg-[var(--color-success-soft)]',
    badgeText: 'text-[var(--color-success)]',
    borderAccent: 'border-l-[var(--color-success)]'
  },
  pengumuman: {
    label: 'Info & Evaluasi',
    shortLabel: 'Info',
    dotColor: '#8A6523',
    badgeBg: 'bg-[var(--color-accent-soft)]',
    badgeText: 'text-[var(--color-accent)]',
    borderAccent: 'border-l-[var(--color-accent)]'
  }
};

export const LEVEL_SCOPE_LABELS: Record<CalendarLevelScope, string> = {
  all: 'Semua Level (1–4)',
  'tl-level-1': 'Level 1 · Nahwu Dasar',
  'tl-level-2': 'Level 2 · Nahwu Menengah',
  'tl-level-3': 'Level 3 · Nahwu Lanjutan',
  'tl-level-4': 'Level 4 · Ilmu Shorof'
};

export const LEVEL_SCOPE_SHORT: Record<CalendarLevelScope, string> = {
  all: 'Semua Lv',
  'tl-level-1': 'Level 1',
  'tl-level-2': 'Level 2',
  'tl-level-3': 'Level 3',
  'tl-level-4': 'Level 4'
};

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatIsoDate(year: number, month1Based: number, day: number): string {
  return `${year}-${pad2(month1Based)}-${pad2(day)}`;
}

/**
 * Parsing string tanggal Indonesia (misal "19 November 2026") atau ISO ("2026-11-19") -> "YYYY-MM-DD"
 */
export function parseIndonesianDateToIso(raw?: string): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) return trimmed;

  const idMatch = trimmed.match(/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
  if (idMatch) {
    const day = parseInt(idMatch[1], 10);
    const monthName = idMatch[2].toLowerCase();
    const year = parseInt(idMatch[3], 10);
    const month = INDONESIAN_MONTHS[monthName];
    if (month && day >= 1 && day <= 31 && year >= 2000 && year <= 2100) {
      return formatIsoDate(year, month, day);
    }
  }
  return null;
}

export function formatIsoToIndonesianLong(iso: string): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return iso;
  const y = parseInt(m[1], 10);
  const mo = parseInt(m[2], 10);
  const d = parseInt(m[3], 10);
  const dt = new Date(y, mo - 1, d);
  const dayName = INDONESIAN_DAY_NAMES_SHORT[dt.getDay()] || '';
  const monthName = INDONESIAN_MONTH_NAMES[mo - 1] || '';
  return `${dayName}, ${d} ${monthName} ${y}`;
}

export function formatIsoToIndonesianShort(iso: string): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return iso;
  const y = parseInt(m[1], 10);
  const mo = parseInt(m[2], 10);
  const d = parseInt(m[3], 10);
  const monthName = (INDONESIAN_MONTH_NAMES[mo - 1] || '').slice(0, 3);
  return `${d} ${monthName} ${y}`;
}

export function isDateWithinEvent(isoDate: string, ev: AcademicCalendarEvent): boolean {
  const end = ev.endDate && ev.endDate >= ev.startDate ? ev.endDate : ev.startDate;
  return isoDate >= ev.startDate && isoDate <= end;
}

/**
 * Membangun event otomatis untuk tanggal mulai kelas Level 1–4 berdasarkan data
 * angkatan & jadwal aktif yang tersimpan di website.
 */
export function buildAutoAngkatanEvents(
  programs: ProgramTrack[],
  schedules: ClassSchedule[]
): AcademicCalendarEvent[] {
  const result: AcademicCalendarEvent[] = [];

  programs.forEach((prog) => {
    const scope = prog.id as CalendarLevelScope;
    if (
      scope !== 'tl-level-1' &&
      scope !== 'tl-level-2' &&
      scope !== 'tl-level-3' &&
      scope !== 'tl-level-4'
    ) {
      return;
    }

    const matchingSchedules = schedules.filter((s) => s.programId === prog.id);
    const primarySchedule =
      matchingSchedules.find((s) => s.registrationOpen !== false) || matchingSchedules[0];

    const angkatan = primarySchedule?.angkatan || prog.angkatan || 'Angkatan 1';
    const rawStart = primarySchedule?.startDate || prog.startDate;
    const isoStart = parseIndonesianDateToIso(rawStart);
    if (!isoStart) return;

    const days = primarySchedule?.days || prog.scheduleDays;
    const timeWIB = primarySchedule?.timeWIB || prog.scheduleTime;

    result.push({
      id: `auto-start-${prog.id}`,
      title: `Pembukaan Kelas Level ${prog.levelNumber} (${angkatan})`,
      category: 'kbm',
      startDate: isoStart,
      levelScope: scope,
      angkatanLabel: angkatan,
      scheduleMeta: `${days} · ${timeWIB}`,
      description: `Pertemuan perdana ${prog.categoryLabel} (${angkatan}) — ${prog.durationWeeks} pekan materi. Sinkron otomatis dari jadwal resmi website.`,
      isAutoSynced: true
    });
  });

  return result;
}

export function loadCustomCalendarEvents(): AcademicCalendarEvent[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(ACADEMIC_CALENDAR_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as AcademicCalendarPayload | AcademicCalendarEvent[];
    if (Array.isArray(parsed)) return parsed;
    if (parsed && Array.isArray(parsed.events)) return parsed.events;
    return [];
  } catch {
    return [];
  }
}

export function saveCustomCalendarEventsLocal(events: AcademicCalendarEvent[]): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: AcademicCalendarPayload = {
      events,
      updatedAt: new Date().toISOString()
    };
    window.localStorage.setItem(ACADEMIC_CALENDAR_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage errors
  }
}

export async function syncAcademicCalendarFromCpanel(): Promise<AcademicCalendarEvent[]> {
  try {
    const res = await fetch(`./api.php?entity=academic_calendar&_t=${Date.now()}`, {
      cache: 'no-store'
    });
    if (res.ok) {
      const data = await res.json();
      const events: AcademicCalendarEvent[] = Array.isArray(data)
        ? data
        : Array.isArray(data?.events)
          ? data.events
          : [];
      saveCustomCalendarEventsLocal(events);
      return events;
    }
  } catch {
    // fallback to localStorage
  }
  return loadCustomCalendarEvents();
}

export async function saveAcademicCalendarToCpanel(
  events: AcademicCalendarEvent[]
): Promise<{ ok: boolean; syncedRemote: boolean }> {
  saveCustomCalendarEventsLocal(events);
  try {
    const payload: AcademicCalendarPayload = {
      events,
      updatedAt: new Date().toISOString()
    };
    const res = await fetch('./api.php?entity=academic_calendar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return { ok: true, syncedRemote: res.ok };
  } catch {
    return { ok: true, syncedRemote: false };
  }
}
