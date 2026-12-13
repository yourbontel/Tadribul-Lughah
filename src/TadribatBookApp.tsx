import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
  Check,
  CheckCircle2,
  Cloud,
  CloudOff,
  FileText,
  Filter,
  Loader2,
  Lock,
  PanelLeftClose,
  PanelLeftOpen,
  Printer,
  RotateCcw,
  Search,
  X
} from 'lucide-react';
import {
  TADRIBAT_BOOK_META,
  TADRIBAT_BOOK_SECTIONS,
  TADRIBAT_TOTAL_EXERCISES,
  TadribatBookSection
} from './data/tadribatBookLevel1';
import {
  TADRIBAT_BOOK_LV2_META,
  TADRIBAT_BOOK_LV2_SECTIONS,
  TADRIBAT_LV2_TOTAL_EXERCISES
} from './data/tadribatBookLevel2';
import {
  clearActiveStudentSession,
  getActiveStudentSession,
  getStudentAccounts,
  getStudentRegistrations,
  syncRegistrationsFromServer
} from './utils/studentAccountStore';
import {
  getAuthHeaders,
  verifySuperadminSessionOnServer
} from './utils/serverAuth';
import { StudentAppShell } from './components/StudentAppShell';

type BookLevel = 'lv1' | 'lv2';
type ViewKey = 'intro' | 'penutup' | string;
type RowFilter = 'all' | 'pending' | 'filled' | 'example';
type AnswersMap = Record<string, Record<string, string>>; // sectionId -> `${rowNo}:${colIdx}` -> value

const STORAGE_ANSWERS_KEY = 'tl_tadribat_lv1_answers_v1';
const STORAGE_VIEW_KEY_PREFIX = 'tl_tadribat_view_v2';
const STORAGE_TOC_HIDDEN_KEY = 'tl_tadribat_lv1_toc_hidden_v1';
const TADRIBAT_API_URL = './api.php?entity=tadribat_progress';

function getRequestedLevelFromUrl(): BookLevel | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = (params.get('level') || params.get('program') || '').trim().toLowerCase();
    if (raw === '2' || raw === 'lv2' || raw === 'tl-level-2') return 'lv2';
    if (raw === '1' || raw === 'lv1' || raw === 'tl-level-1') return 'lv1';
  } catch {
    // ignore
  }
  return null;
}

function renderPromptText(text: string): React.ReactNode {
  if (!text) return '—';
  if (!text.includes('[[')) return text;
  const parts = text.split(/(\[\[[^\]]+\]\])/g);
  return parts.map((part, idx) => {
    if (part.startsWith('[[') && part.endsWith(']]')) {
      return (
        <span
          key={idx}
          className="underline decoration-2 decoration-[var(--color-accent)] underline-offset-[7px] text-[var(--color-accent)]"
        >
          {part.slice(2, -2)}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function resolveOwnerKey(): string {
  const session = getActiveStudentSession();
  const ident =
    session?.email?.trim() || session?.registrationNumber?.trim();
  if (ident) return `student:${ident.toLowerCase()}`;
  return 'global';
}

function isCellPrompt(
  section: TadribatBookSection,
  cells: string[] | undefined,
  ci: number,
  isExample: boolean
): boolean {
  if (section.promptCols.includes(ci)) return true;
  // Di Bab 3 Fasal 6 (Fi'il Jamid & Mutashorrif), beberapa fi'il jamid tidak punya bentuk Madhi
  // sehingga soal aslinya berada pada kolom Fi'il Mudhori (1) atau Fi'il Amr (0).
  if (
    !isExample &&
    section.id === 'bab3-fasal6' &&
    ci <= 2 &&
    (cells?.[ci] ?? '').trim().length > 0
  ) {
    return true;
  }
  return false;
}

function isRowFilledByStudent(
  section: TadribatBookSection,
  rowNo: number,
  sectionAnswers: Record<string, string> | undefined
): boolean {
  if (!sectionAnswers) return false;
  const rowCells = section.rows[rowNo - 1];
  const isExample = section.exampleNos.includes(rowNo);
  const editableCols = section.columns
    .map((_, ci) => ci)
    .filter((ci) => !isCellPrompt(section, rowCells, ci, isExample));
  return editableCols.some((ci) => {
    const val = sectionAnswers[`${rowNo}:${ci}`];
    return typeof val === 'string' && val.trim().length > 0;
  });
}

export const TadribatBookApp: React.FC = () => {
  // === STRICT LEVEL 1 & LEVEL 2 ACCESS GUARD ===
  const [authChecking, setAuthChecking] = useState(true);
  const [isSuperAdminSession, setIsSuperAdminSession] = useState(false);
  const [accessibleLevels, setAccessibleLevels] = useState<BookLevel[]>([]);
  const [activeLevel, setActiveLevel] = useState<BookLevel>(
    () => getRequestedLevelFromUrl() || 'lv1'
  );
  const [studentDisplayName, setStudentDisplayName] = useState('');
  const [studentRegNumber, setStudentRegNumber] = useState('');
  const [enrolledLevels, setEnrolledLevels] = useState<string[]>([]);

  useEffect(() => {
    let mounted = true;
    const verifyAccess = async () => {
      try {
        const requestedLevel = getRequestedLevelFromUrl();
        const superAdminSession =
          localStorage.getItem('tl_superadmin_verified_session_v1') ||
          sessionStorage.getItem('tl_superadmin_verified_session_v1');

        if (superAdminSession && (await verifySuperadminSessionOnServer())) {
          if (mounted) {
            setIsSuperAdminSession(true);
            setAccessibleLevels(['lv1', 'lv2']);
            setActiveLevel(requestedLevel || 'lv1');
            setStudentDisplayName('SuperAdmin (Pratinjau Kitab)');
            setEnrolledLevels(['tl-level-1', 'tl-level-2']);
            setAuthChecking(false);
          }
          return;
        }

        const studentSession = getActiveStudentSession();
        if (!studentSession) {
          const returnTarget = `tadribat.html${window.location.search}`;
          window.location.replace(
            `./login.html?role=pelajar&redirect=${encodeURIComponent(returnTarget)}`
          );
          return;
        }

        await syncRegistrationsFromServer();

        const userIdent = (
          studentSession.email ||
          studentSession.registrationNumber ||
          ''
        )
          .trim()
          .toLowerCase();

        const accounts = getStudentAccounts();
        const matchAccount = accounts.find(
          (a) =>
            (a.email && a.email.trim().toLowerCase() === userIdent) ||
            (a.registrationNumber &&
              a.registrationNumber.trim().toLowerCase() === userIdent)
        );
        const regs = getStudentRegistrations(userIdent, []);

        const levels = new Set<string>();
        regs.forEach((r) => {
          if (r.selectedProgramId) levels.add(r.selectedProgramId);
        });
        if (matchAccount?.enrolledProgramIds) {
          matchAccount.enrolledProgramIds.forEach((pid) => {
            if (pid) levels.add(pid);
          });
        }

        const levelList = Array.from(levels);
        const allowed: BookLevel[] = [];
        if (levelList.includes('tl-level-1')) allowed.push('lv1');
        if (levelList.includes('tl-level-2')) allowed.push('lv2');

        if (mounted) {
          setStudentDisplayName(
            studentSession.fullName ||
              matchAccount?.fullName ||
              studentSession.email ||
              'Peserta'
          );
          setStudentRegNumber(
            studentSession.registrationNumber ||
              matchAccount?.registrationNumber ||
              ''
          );
          setEnrolledLevels(levelList);
          setAccessibleLevels(allowed);
          if (requestedLevel && allowed.includes(requestedLevel)) {
            setActiveLevel(requestedLevel);
          } else if (allowed.length > 0) {
            setActiveLevel(allowed[0]);
          }
          setAuthChecking(false);
        }
      } catch {
        if (mounted) {
          window.location.replace('./login.html?role=pelajar');
        }
      }
    };
    verifyAccess();
    return () => {
      mounted = false;
    };
  }, []);

  const hasAnyBookAccess = accessibleLevels.length > 0 || isSuperAdminSession;

  const activeBook = useMemo(() => {
    if (activeLevel === 'lv2') {
      return {
        levelNum: 2 as const,
        levelBadge: 'KHUSUS LV 2',
        meta: TADRIBAT_BOOK_LV2_META,
        sections: TADRIBAT_BOOK_LV2_SECTIONS,
        totalExercises: TADRIBAT_LV2_TOTAL_EXERCISES,
        defaultSectionId: 'lv2-muqoddimah',
        lastSectionId: 'lv2-bab2-fasal3g-badal',
        lastSectionLabel: 'Bab 2 · Fasal 3.G (Badal)',
        penutupPage: 'Hal. 113',
        introPagesLabel: 'HALAMAN 1 BUKU CETAK',
        heroScopeLabel: '15 Lembar Latihan (Muqoddimah & Bab 1–2)',
        tocGroups: [
          {
            key: 'muqoddimah',
            label: 'Muqoddimah & Tarkib (2 Lembar)',
            formatShort: (s: TadribatBookSection) => s.title
          },
          {
            key: 'bab1',
            label: "Bab 1 · I'rab (1 Lembar)",
            formatShort: (s: TadribatBookSection) => `Bab 1: ${s.title}`
          },
          {
            key: 'bab2',
            label: "Bab 2 · Isim & Marfu'at (8 Lembar)",
            formatShort: (s: TadribatBookSection) =>
              s.bab.replace('BAB 2 · ', '') + ': ' + s.title
          },
          {
            key: 'bab2-tawabi',
            label: "Bab 2 · Tawabi' (4 Lembar)",
            formatShort: (s: TadribatBookSection) =>
              s.title.replace(/^Tawabi' · /i, '')
          }
        ]
      };
    }
    return {
      levelNum: 1 as const,
      levelBadge: 'KHUSUS LV 1',
      meta: TADRIBAT_BOOK_META,
      sections: TADRIBAT_BOOK_SECTIONS,
      totalExercises: TADRIBAT_TOTAL_EXERCISES,
      defaultSectionId: 'bab1',
      lastSectionId: 'bab3-fasal7',
      lastSectionLabel: 'Bab 3 · Fasal 7',
      penutupPage: 'Hal. 106',
      introPagesLabel: 'HALAMAN 1–5 BUKU CETAK',
      heroScopeLabel: '24 Lembar Latihan (Bab 1–3)',
      tocGroups: [
        {
          key: 'bab1',
          label: 'Bab 1 · Muqaddimah',
          formatShort: (s: TadribatBookSection) => `Bab 1: ${s.title}`
        },
        {
          key: 'bab2',
          label: 'Bab 2 · Isim (11 Lembar)',
          formatShort: (s: TadribatBookSection) =>
            s.bab.replace('BAB 2 · ', '') +
            ': ' +
            s.title.replace(/^Isim Ditinjau dari /i, '')
        },
        {
          key: 'bab3',
          label: "Bab 3 · Fi'il (12 Lembar)",
          formatShort: (s: TadribatBookSection) =>
            s.bab.replace('BAB 3 · ', '') +
            ': ' +
            s.title.replace(/^Fi'il Ditinjau dari /i, '')
        }
      ]
    };
  }, [activeLevel]);

  // === BOOK NAVIGATION & INTERACTIVE STATE ===
  const ownerKey = useMemo(() => resolveOwnerKey(), [authChecking]);
  const storageKey = `${STORAGE_ANSWERS_KEY}:${ownerKey}`;
  const viewStorageKey = `${STORAGE_VIEW_KEY_PREFIX}:${activeLevel}`;

  const [activeView, setActiveView] = useState<ViewKey>(() => {
    try {
      const initLvl = getRequestedLevelFromUrl() || 'lv1';
      const saved = localStorage.getItem(`${STORAGE_VIEW_KEY_PREFIX}:${initLvl}`);
      if (saved) return saved;
    } catch {
      // ignore
    }
    return getRequestedLevelFromUrl() === 'lv2' ? 'lv2-muqoddimah' : 'bab1';
  });

  // Ensure activeView belongs to activeLevel when level changes
  useEffect(() => {
    const validIds = new Set<string>([
      'intro',
      'penutup',
      ...activeBook.sections.map((s) => s.id)
    ]);
    if (!validIds.has(activeView)) {
      try {
        const saved = localStorage.getItem(viewStorageKey);
        if (saved && validIds.has(saved)) {
          setActiveView(saved);
          return;
        }
      } catch {
        // ignore
      }
      setActiveView(activeBook.defaultSectionId);
    }
  }, [activeBook, activeView, viewStorageKey]);

  const [answers, setAnswers] = useState<AnswersMap>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed as AnswersMap;
      }
    } catch {
      // ignore
    }
    return {};
  });

  const [rowFilter, setRowFilter] = useState<RowFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [tocOpenMobile, setTocOpenMobile] = useState(false);
  const [tocHiddenDesktop, setTocHiddenDesktop] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_TOC_HIDDEN_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [syncStatus, setSyncStatus] = useState<
    'idle' | 'loading' | 'saving' | 'saved' | 'error'
  >('idle');

  const toggleTocDesktop = useCallback(() => {
    setTocHiddenDesktop((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_TOC_HIDDEN_KEY, next ? '1' : '0');
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const saveTimerRef = useRef<number | null>(null);
  const answersRef = useRef<AnswersMap>(answers);
  answersRef.current = answers;

  useEffect(() => {
    try {
      localStorage.setItem(viewStorageKey, activeView);
    } catch {
      // ignore
    }
    setRowFilter('all');
    setSearchQuery('');
  }, [activeView, viewStorageKey]);

  // Load saved progress from cPanel API on mount
  useEffect(() => {
    if (authChecking || !hasAnyBookAccess) return;
    let cancelled = false;
    const loadRemote = async () => {
      setSyncStatus('loading');
      try {
        const res = await fetch(`${TADRIBAT_API_URL}&_ts=${Date.now()}`, {
          cache: 'no-store',
          credentials: 'same-origin',
          headers: getAuthHeaders()
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const payload = await res.json();
        const remoteMap =
          payload && typeof payload === 'object'
            ? (payload[ownerKey] as AnswersMap | undefined)
            : undefined;
        if (!cancelled && remoteMap && typeof remoteMap === 'object') {
          setAnswers((prev) => {
            const merged: AnswersMap = { ...remoteMap };
            Object.entries(prev).forEach(([secId, cells]) => {
              merged[secId] = { ...(merged[secId] || {}), ...cells };
            });
            try {
              localStorage.setItem(storageKey, JSON.stringify(merged));
            } catch {
              // ignore
            }
            return merged;
          });
        }
        if (!cancelled) setSyncStatus('saved');
      } catch {
        if (!cancelled) setSyncStatus('idle');
      }
    };
    loadRemote();
    return () => {
      cancelled = true;
    };
  }, [authChecking, hasAnyBookAccess, ownerKey, storageKey]);

  const persistRemote = useCallback(
    async (nextAnswers: AnswersMap) => {
      setSyncStatus('saving');
      try {
        const res = await fetch(TADRIBAT_API_URL, {
          method: 'POST',
          credentials: 'same-origin',
          headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({
            [ownerKey]: nextAnswers
          })
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        setSyncStatus('saved');
      } catch {
        setSyncStatus('error');
      }
    },
    [ownerKey]
  );

  const handleCellChange = useCallback(
    (sectionId: string, rowNo: number, colIdx: number, value: string) => {
      setAnswers((prev) => {
        const nextSec = { ...(prev[sectionId] || {}) };
        if (value === '') {
          delete nextSec[`${rowNo}:${colIdx}`];
        } else {
          nextSec[`${rowNo}:${colIdx}`] = value;
        }
        const next: AnswersMap = { ...prev, [sectionId]: nextSec };
        try {
          localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {
          // ignore
        }
        if (saveTimerRef.current) {
          window.clearTimeout(saveTimerRef.current);
        }
        setSyncStatus('saving');
        saveTimerRef.current = window.setTimeout(() => {
          void persistRemote(answersRef.current);
        }, 900);
        return next;
      });
    },
    [persistRemote, storageKey]
  );

  const handleResetSection = useCallback(
    (sectionId: string, title: string) => {
      if (
        !window.confirm(
          `Reset semua jawaban yang sudah Anda isi pada bagian "${title}"?`
        )
      ) {
        return;
      }
      setAnswers((prev) => {
        const next = { ...prev };
        delete next[sectionId];
        try {
          localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {
          // ignore
        }
        void persistRemote(next);
        return next;
      });
    },
    [persistRemote, storageKey]
  );

  // Progress calculations
  const sectionStats = useMemo(() => {
    const map: Record<string, { filled: number; total: number }> = {};
    activeBook.sections.forEach((sec) => {
      const exSet = new Set(sec.exampleNos);
      const secAns = answers[sec.id];
      let total = 0;
      let filled = 0;
      sec.rows.forEach((_, idx) => {
        const rowNo = sec.startNo + idx;
        if (exSet.has(rowNo)) return;
        total += 1;
        if (isRowFilledByStudent(sec, rowNo, secAns)) filled += 1;
      });
      map[sec.id] = { filled, total };
    });
    return map;
  }, [activeBook.sections, answers]);

  const totalFilled = useMemo(
    () =>
      Object.values(sectionStats).reduce((acc, item) => acc + item.filled, 0),
    [sectionStats]
  );
  const startedSections = useMemo(
    () =>
      Object.values(sectionStats).filter((item) => item.filled > 0).length,
    [sectionStats]
  );
  const overallPercent =
    activeBook.totalExercises > 0
      ? Math.round((totalFilled / activeBook.totalExercises) * 100)
      : 0;

  const activeSection = useMemo(
    () => activeBook.sections.find((s) => s.id === activeView) || null,
    [activeBook.sections, activeView]
  );
  const activeSectionIndex = useMemo(
    () => activeBook.sections.findIndex((s) => s.id === activeView),
    [activeBook.sections, activeView]
  );

  const filteredRows = useMemo(() => {
    if (!activeSection) return [];
    const exSet = new Set(activeSection.exampleNos);
    const secAns = answers[activeSection.id];
    const q = searchQuery.trim().toLowerCase();

    return activeSection.rows
      .map((cells, idx) => {
        const rowNo = activeSection.startNo + idx;
        const isExample = exSet.has(rowNo);
        const isFilled = !isExample && isRowFilledByStudent(activeSection, rowNo, secAns);
        return { rowNo, cells, isExample, isFilled };
      })
      .filter((item) => {
        if (rowFilter === 'example' && !item.isExample) return false;
        if (rowFilter === 'filled' && !item.isFilled) return false;
        if (rowFilter === 'pending' && (item.isExample || item.isFilled)) return false;
        if (q) {
          const inPrompt = item.cells.some((c) => c.toLowerCase().includes(q));
          const inNo = String(item.rowNo).includes(q);
          return inPrompt || inNo;
        }
        return true;
      });
  }, [activeSection, answers, rowFilter, searchQuery]);

  const handleLogout = () => {
    clearActiveStudentSession();
    window.location.replace('./login.html?role=pelajar');
  };

  // === LOADING STATE ===
  if (authChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-canvas)] text-[var(--color-primary)]">
        <div className="flex flex-col items-center gap-3 text-center px-6">
          <Loader2 className="w-7 h-7 animate-spin text-[var(--color-accent)]" />
          <p className="text-sm font-semibold">
            Memverifikasi akses kitab peserta...
          </p>
        </div>
      </div>
    );
  }

  // === ACCESS DENIED SCREEN (FOR LEVEL 3 / 4 STUDENTS) ===
  if (!hasAnyBookAccess) {
    return (
      <StudentAppShell
        activePage="tadribat"
        pageTitle="Buku Tadribat Mukhtarat"
        pageSubtitle="Akses Khusus Peserta Level 1 & Level 2"
        studentBadge={studentRegNumber || undefined}
        onLogout={handleLogout}
      >
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="bg-[var(--color-card)] border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-danger)] p-7 sm:p-9 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[var(--color-danger-soft)] text-[var(--color-danger)] text-[11px] font-bold uppercase tracking-[0.12em]">
              <Lock className="w-3.5 h-3.5" />
              <span>Akses Terbatas · Khusus Level 1 &amp; Level 2</span>
            </div>
            <div className="space-y-2">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--color-primary)]">
                Kitab Digital Ini Khusus Peserta Level 1 &amp; Level 2
              </h2>
              <p className="text-sm text-[var(--color-secondary)] leading-relaxed">
                Halo <strong>{studentDisplayName}</strong>, buku digital{' '}
                <strong>Tadribat Mukhtarat Durus al-Lughah</strong> hanya dapat
                dibuka oleh peserta yang terdaftar pada program{' '}
                <strong>Level 1</strong> atau <strong>Level 2</strong>.
              </p>
              {enrolledLevels.length > 0 && (
                <p className="text-xs text-[var(--color-muted)]">
                  Program aktif di akun Anda saat ini:{' '}
                  <span className="font-semibold text-[var(--color-primary)]">
                    {enrolledLevels
                      .map((id) => id.replace('tl-level-', 'Level '))
                      .join(', ')}
                  </span>
                </p>
              )}
            </div>
            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href="./pelajar.html"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[var(--color-obsidian)] text-white text-xs font-bold hover:opacity-90 transition-opacity"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Kembali ke Portal Pelajar</span>
              </a>
              <a
                href="./materi.html"
                className="inline-flex items-center gap-2 px-4 py-2.5 border border-[var(--color-rule)] bg-[var(--color-elevated)] text-[var(--color-primary)] text-xs font-semibold hover:border-[var(--color-accent)] transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                <span>Buka Materi Level Anda</span>
              </a>
            </div>
          </div>
        </div>
      </StudentAppShell>
    );
  }

  const renderTocList = (onPick?: () => void) => (
    <div className="divide-y divide-[var(--color-rule)] text-xs">
      {/* Pendahuluan */}
      <div className="p-3 space-y-1">
        <p className="px-2 pb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-muted)]">
          Pendahuluan
        </p>
        <button
          type="button"
          onClick={() => {
            setActiveView('intro');
            onPick?.();
          }}
          className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 text-left transition-colors border-l-[3px] cursor-pointer ${
            activeView === 'intro'
              ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] font-bold border-[var(--color-accent)]'
              : 'border-transparent text-[var(--color-primary)] hover:bg-[var(--color-elevated)] font-medium'
          }`}
        >
          <span className="truncate">Kata Pengantar &amp; Info Kitab</span>
          <span className="text-[10px] text-[var(--color-muted)] shrink-0">Info</span>
        </button>
      </div>

      {/* Dynamic Bab / Fasal Groups per Level */}
      {activeBook.tocGroups.map((grp) => {
        const grpSections = activeBook.sections.filter((s) => s.group === grp.key);
        if (grpSections.length === 0) return null;
        return (
          <div key={grp.key} className="p-3 space-y-1">
            <p className="px-2 pb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-muted)]">
              {grp.label}
            </p>
            {grpSections.map((sec) => {
              const st = sectionStats[sec.id] || { filled: 0, total: 0 };
              const active = activeView === sec.id;
              const shortLabel = grp.formatShort(sec);
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => {
                    setActiveView(sec.id);
                    onPick?.();
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 text-left transition-colors border-l-[3px] cursor-pointer ${
                    active
                      ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] font-bold border-[var(--color-accent)]'
                      : 'border-transparent text-[var(--color-primary)] hover:bg-[var(--color-elevated)] font-medium'
                  }`}
                >
                  <span className="truncate" title={sec.title}>
                    {shortLabel}
                  </span>
                  <span
                    className={`text-[10px] font-bold tabular-nums shrink-0 ${
                      st.filled > 0 && st.filled >= st.total
                        ? 'text-[var(--color-success)]'
                        : active
                        ? 'text-[var(--color-accent)]'
                        : 'text-[var(--color-muted)]'
                    }`}
                  >
                    {st.filled}/{st.total}
                  </span>
                </button>
              );
            })}
          </div>
        );
      })}

      {/* Penutup */}
      <div className="p-3 space-y-1">
        <button
          type="button"
          onClick={() => {
            setActiveView('penutup');
            onPick?.();
          }}
          className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 text-left transition-colors border-l-[3px] cursor-pointer ${
            activeView === 'penutup'
              ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] font-bold border-[var(--color-accent)]'
              : 'border-transparent text-[var(--color-primary)] hover:bg-[var(--color-elevated)] font-medium'
          }`}
        >
          <span className="truncate">Penutup Kitab</span>
          <span className="text-[10px] text-[var(--color-muted)] shrink-0">
            {activeBook.penutupPage}
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <StudentAppShell
      activePage="tadribat"
      pageTitle={`Buku Tadribat Mukhtarat — Level ${activeBook.levelNum}`}
      pageSubtitle={`${activeBook.meta.subtitle} · ${activeBook.meta.author}`}
      studentBadge={
        isSuperAdminSession
          ? `PRATINJAU LV ${activeBook.levelNum}`
          : studentRegNumber || `LEVEL ${activeBook.levelNum}`
      }
      onLogout={handleLogout}
      headerRight={
        <div className="flex items-center gap-2">
          <span
            className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold border ${
              syncStatus === 'saved'
                ? 'bg-[var(--color-success-soft)] text-[var(--color-success)] border-[var(--color-success)]/30'
                : syncStatus === 'saving' || syncStatus === 'loading'
                ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] border-[var(--color-accent)]/30'
                : syncStatus === 'error'
                ? 'bg-[var(--color-danger-soft)] text-[var(--color-danger)] border-[var(--color-danger)]/30'
                : 'bg-[var(--color-elevated)] text-[var(--color-muted)] border-[var(--color-rule)]'
            }`}
          >
            {syncStatus === 'saving' || syncStatus === 'loading' ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : syncStatus === 'error' ? (
              <CloudOff className="w-3 h-3" />
            ) : (
              <Cloud className="w-3 h-3" />
            )}
            <span>
              {syncStatus === 'saving'
                ? 'Menyimpan...'
                : syncStatus === 'loading'
                ? 'Memuat...'
                : syncStatus === 'error'
                ? 'Tersimpan Lokal'
                : 'Tersimpan Otomatis'}
            </span>
          </span>
          <button
            type="button"
            onClick={() => window.print()}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[var(--color-rule)] bg-[var(--color-card)] text-[var(--color-primary)] hover:border-[var(--color-accent)] transition-colors cursor-pointer print:hidden"
          >
            <Printer className="w-3.5 h-3.5 text-[var(--color-accent)]" />
            <span>Cetak / PDF</span>
          </button>
          {accessibleLevels.length > 1 ? (
            <div className="inline-flex items-center border border-[var(--color-rule)] bg-[var(--color-elevated)] p-0.5 print:hidden">
              {(['lv1', 'lv2'] as BookLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setActiveLevel(lvl)}
                  className={`px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                    activeLevel === lvl
                      ? 'bg-[var(--color-obsidian)] text-[#DFBE7D]'
                      : 'text-[var(--color-secondary)] hover:text-[var(--color-primary)]'
                  }`}
                >
                  {lvl === 'lv1' ? 'Level 1' : 'Level 2'}
                </button>
              ))}
            </div>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold bg-[var(--color-accent-soft)] text-[var(--color-accent)] border border-[var(--color-accent)]/40">
              <BookMarked className="w-3 h-3" />
              <span>{activeBook.levelBadge}</span>
            </span>
          )}
        </div>
      }
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-6">
        {/* === OBSIDIAN ACADEMIC BOOK HERO BANNER (ArtCraft Sharjah Atelier Design) === */}
        <section className="bg-[var(--color-obsidian)] text-white border-t-[3px] border-t-[#DFBE7D] p-5 sm:p-7 print:hidden">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-center">
            <div className="xl:col-span-7 space-y-2">
              <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-[#DFBE7D]">
                KITAB DIGITAL INTERAKTIF · SERIAL 3 IN 1 BAHASA ARAB · KHUSUS LEVEL {activeBook.levelNum}
              </p>
              <h2 className="font-display text-2xl sm:text-[28px] font-bold tracking-[-0.02em] text-white leading-tight">
                {activeBook.meta.title}
              </h2>
              <p
                dir="rtl"
                lang="ar"
                className="font-arabic text-xl sm:text-2xl text-[#DFBE7D] leading-relaxed text-right"
              >
                {activeBook.meta.arabicTitle}
              </p>
              <p className="text-xs text-[#C6D3E3] leading-relaxed">
                Penyusun: <strong className="text-white">{activeBook.meta.author}</strong> ·{' '}
                {activeBook.meta.publisher} ({activeBook.meta.edition}) ·{' '}
                {activeBook.heroScopeLabel}
              </p>
            </div>

            {/* Right Progress Box */}
            <div className="xl:col-span-5 bg-[#17263B] border border-[#3B4D66] p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#DFBE7D]">
                  PROGRES LEMBAR LATIHAN ANDA
                </span>
                <span className="font-display text-lg font-bold text-white tabular-nums">
                  {overallPercent}%
                </span>
              </div>
              <div className="h-2 bg-[#2B3E57] overflow-hidden">
                <div
                  className="h-full bg-[#DFBE7D] transition-all duration-300"
                  style={{ width: `${overallPercent}%` }}
                />
              </div>
              <p className="text-xs text-[#EBF0F7] tabular-nums">
                <strong>{totalFilled.toLocaleString('id-ID')}</strong> dari{' '}
                <strong>{activeBook.totalExercises.toLocaleString('id-ID')}</strong> baris latihan
                terisi · <strong>{startedSections}</strong> dari{' '}
                <strong>{activeBook.sections.length}</strong> fasal dimulai
              </p>
              <div className="grid grid-cols-3 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveView('intro')}
                  className="px-2 py-1.5 bg-[#253954] border border-[#4A6180] text-[11px] font-semibold text-white hover:border-[#DFBE7D] transition-colors cursor-pointer text-center truncate"
                >
                  Kata Pengantar
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveView(activeLevel === 'lv2' ? 'lv2-bab1-irab' : 'bab2-sharaf')
                  }
                  className="px-2 py-1.5 bg-[#253954] border border-[#4A6180] text-[11px] font-semibold text-[#DFBE7D] hover:border-[#DFBE7D] transition-colors cursor-pointer text-center truncate"
                >
                  {activeLevel === 'lv2' ? "Bab 1 · I'rab" : 'Bab 2 · Isim'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveView(
                      activeLevel === 'lv2' ? 'lv2-bab2-fasal3g-naat' : 'bab3-fasal1a'
                    )
                  }
                  className="px-2 py-1.5 bg-[#253954] border border-[#4A6180] text-[11px] font-semibold text-[#DFBE7D] hover:border-[#DFBE7D] transition-colors cursor-pointer text-center truncate"
                >
                  {activeLevel === 'lv2' ? "Bab 2 · Tawabi'" : "Bab 3 · Fi'il"}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Mobile TOC Selector Button (also accessible via floating button) */}
        <div className="lg:hidden print:hidden">
          <button
            type="button"
            onClick={() => setTocOpenMobile(true)}
            className="w-full flex items-center justify-between px-4 py-3 bg-[var(--color-card)] border border-[var(--color-rule)] text-xs font-bold text-[var(--color-primary)] cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 min-w-0">
              <FileText className="w-4 h-4 text-[var(--color-accent)] shrink-0" />
              <span className="truncate">
                Daftar Isi Kitab (
                {activeSection
                  ? `${activeSection.bab} — ${activeSection.title}`
                  : activeView === 'intro'
                  ? 'Kata Pengantar'
                  : 'Penutup'}
                )
              </span>
            </span>
            <span className="text-[var(--color-accent)] shrink-0 ml-2">
              Pilih Bab
            </span>
          </button>
        </div>

        {/* === MAIN 2-COLUMN WORKSPACE === */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column: Sticky Daftar Isi Kitab */}
          {!tocHiddenDesktop && (
            <aside className="hidden lg:block lg:col-span-3 sticky top-[88px] bg-[var(--color-card)] border border-[var(--color-rule)] max-h-[calc(100vh-110px)] overflow-y-auto print:hidden">
              <div className="px-4 py-3.5 bg-[var(--color-elevated)] border-b border-[var(--color-rule)] flex items-center justify-between gap-2 sticky top-0 z-10">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary)] truncate">
                    Daftar Isi Kitab
                  </span>
                  <span className="text-[11px] font-bold text-[var(--color-accent)] tabular-nums shrink-0">
                    {activeBook.sections.length} Fasal
                  </span>
                </div>
                <button
                  type="button"
                  onClick={toggleTocDesktop}
                  title="Sembunyikan Daftar Isi Kitab"
                  aria-label="Sembunyikan Daftar Isi Kitab"
                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold border border-[var(--color-rule)] bg-[var(--color-card)] text-[var(--color-secondary)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] transition-colors cursor-pointer shrink-0"
                >
                  <PanelLeftClose className="w-3.5 h-3.5" />
                  <span>Hide</span>
                </button>
              </div>
              {renderTocList()}
            </aside>
          )}

          {/* Right Column: Active Book View / Interactive Worksheet */}
          <div
            className={`${
              tocHiddenDesktop ? 'lg:col-span-12' : 'lg:col-span-9'
            } bg-[var(--color-card)] border border-[var(--color-rule)] min-w-0`}
          >
            {/* === VIEW 1: KATA PENGANTAR & INFO KITAB === */}
            {activeView === 'intro' && (
              <div className="p-6 sm:p-8 space-y-6">
                <div className="pb-5 border-b border-[var(--color-rule)] space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                    PENDAHULUAN KITAB · {activeBook.introPagesLabel}
                  </p>
                  <h3 className="font-display text-2xl font-bold text-[var(--color-primary)]">
                    Kata Pengantar &amp; Informasi Kitab
                  </h3>
                </div>

                {/* Colophon Card */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[var(--color-elevated)] border border-[var(--color-rule)] p-5 text-xs">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--color-muted)]">
                      Judul Kitab
                    </p>
                    <p className="font-bold text-[var(--color-primary)] mt-0.5">
                      {activeBook.meta.title}
                    </p>
                    <p className="text-[var(--color-secondary)]">
                      {activeBook.meta.subtitle}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--color-muted)]">
                      Penyusun &amp; Penerbit
                    </p>
                    <p className="font-bold text-[var(--color-primary)] mt-0.5">
                      {activeBook.meta.author}
                    </p>
                    <p className="text-[var(--color-secondary)]">
                      Editor: {activeBook.meta.editor} · {activeBook.meta.publisher} (
                      {activeBook.meta.edition})
                    </p>
                  </div>
                  <div className="sm:col-span-2 pt-3 border-t border-[var(--color-rule)]">
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--color-success)]">
                      Catatan Izin Penyebaran Kitab
                    </p>
                    <p className="text-[var(--color-secondary)] mt-0.5 italic">
                      &ldquo;{activeBook.meta.licenseNote}&rdquo;
                    </p>
                  </div>
                </div>

                {/* Doa Pembuka Arab */}
                <div className="bg-[var(--color-accent-soft)] border border-[var(--color-accent)]/35 border-t-[3px] border-t-[var(--color-accent)] px-6 py-5 text-center space-y-1.5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-accent)]">
                    Muqaddimah
                  </p>
                  <p
                    dir="rtl"
                    className="font-arabic text-2xl sm:text-[26px] leading-[2] text-[var(--color-primary)] font-bold"
                  >
                    الْحَمْدُ لِلَّهِ وَكَفَى، وَصَلَّى اللهُ عَلَى نَبِيِّنَا الْمُصْطَفَى. وَبَعْدُ؛
                  </p>
                </div>

                {activeLevel === 'lv2' ? (
                  <>
                    {/* Narasi Kata Pengantar Season 2 */}
                    <div className="space-y-4 text-sm text-[var(--color-secondary)] leading-[1.85]">
                      <p>
                        Segala puji hanya bagi Allah atas segala limpahan nikmat dan karunia-Nya.
                        Dia-lah Dzat yang telah mengajarkan kita ilmu yang bermanfaat sebagai bekal
                        kita dalam rangka merealisasikan ibadah kepada-Nya.
                      </p>
                      <p>
                        Buku yang berjudul{' '}
                        <strong className="text-[var(--color-primary)]">
                          &ldquo;Tadribat Mukhtarat Durus al-Lughah&rdquo;
                        </strong>
                        , yang sejak awal memang rencananya terbit berseri dalam 3 season dimudahkan
                        Allah secara bertahap dapat terwujud nyata. Alhamdulillah setelah season
                        pertama terbit dan dapat dinikmati oleh masyarakat luas, saya bersyukur
                        kembali kepada Allah subhanahu wa ta&apos;ala atas pertolongan dari-Nya
                        sehingga bisa menyelesaikan{' '}
                        <strong className="text-[var(--color-primary)]">season keduanya</strong>{' '}
                        ini.
                      </p>
                      <p>
                        Buku yang berisi lembar latihan untuk mempercepat pemahaman kaidah bahasa
                        Arab yang ada dalam kitab <em>Mukhtarat</em> belumlah tuntas terbahas;
                        diperlukan season ketiga untuk menuntaskannya. Semoga dengan kehadiran
                        &ldquo;season kedua&rdquo; ini, akan menjadi jembatan penghubung menuju
                        season ketiga berikutnya, sehingga semakin memudahkan kita dalam memahami
                        kitab <em>Mukhtarat</em> dan kitab-kitab dasar kaidah bahasa Arab lainnya.
                      </p>
                    </div>

                    {/* Rencana Seri 3 Season (Season 2 aktif) */}
                    <div className="bg-[var(--color-elevated)] border border-[var(--color-rule)] p-4 sm:p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary)]">
                          Rencana Penerbitan Berseri (3 Season)
                        </p>
                        <span className="text-[11px] text-[var(--color-muted)] italic">
                          Fokus Kitab Ini: Ilmu Nahwu Lanjutan
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                        <div className="bg-[var(--color-card)] border border-[var(--color-rule)] p-3">
                          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--color-muted)]">
                            Season 1
                          </p>
                          <p className="font-semibold text-[var(--color-primary)] mt-0.5">
                            Latihan Muqaddimah Ilmu Sharaf
                          </p>
                        </div>
                        <div className="bg-[var(--color-accent-soft)] border border-[var(--color-accent)]/40 p-3">
                          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--color-accent)]">
                            Season 2 · Kitab Ini
                          </p>
                          <p className="font-semibold text-[var(--color-primary)] mt-0.5">
                            Lembar Latihan Ilmu Nahwu
                          </p>
                        </div>
                        <div className="bg-[var(--color-card)] border border-[var(--color-rule)] p-3">
                          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--color-muted)]">
                            Season 3
                          </p>
                          <p className="font-semibold text-[var(--color-primary)] mt-0.5">
                            Latihan Rincian Ilmu Sharaf
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Doa Penutup Pengantar & Tanda Tangan Season 2 */}
                    <div className="space-y-4 text-sm text-[var(--color-secondary)] leading-[1.85]">
                      <p>
                        Akhirnya, kami berharap buku sederhana ini dapat memberikan manfaat bagi
                        Islam dan muslimin, khususnya juga untuk pembaca dan penulisnya. Saran dan
                        masukan untuk kebaikan di masa mendatang sangat kami harapkan dari para
                        pembaca, segenap asatidz, guru-guru kami, sahabat dan juga murid-murid kami
                        yang kami cintai. Saran dan pertanyaan dapat dikirimkan melalui email{' '}
                        <a
                          href="mailto:aboe.nizar@gmail.com"
                          className="font-semibold text-[var(--color-accent)] underline underline-offset-2 hover:opacity-80"
                        >
                          aboe.nizar@gmail.com
                        </a>
                        .
                      </p>
                      <div className="bg-[var(--color-canvas)] border border-[var(--color-rule)] px-5 py-3 text-center">
                        <p
                          dir="rtl"
                          className="font-arabic text-xl sm:text-2xl text-[var(--color-primary)] font-bold leading-loose"
                        >
                          هَذَا، وَلَعَلَّ اللهَ أَنْ يَجْعَلَهُ نَافِعًا لِلْمُسْلِمِينَ جَمِيعًا.
                        </p>
                      </div>
                      <div className="flex justify-end pt-2">
                        <div className="text-right bg-[var(--color-elevated)] border border-[var(--color-rule)] border-r-[3px] border-r-[var(--color-accent)] px-5 py-3">
                          <p className="text-xs text-[var(--color-muted)]">
                            Cileungsi, 16 Jumadil Ula 1442 H
                          </p>
                          <p className="font-display text-sm font-bold text-[var(--color-primary)] mt-1">
                            Abu Izza Irham Maulana
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[var(--color-rule)] flex justify-end">
                      <button
                        type="button"
                        onClick={() => setActiveView('lv2-muqoddimah')}
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--color-obsidian)] text-white text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer"
                      >
                        <span>Mulai Latihan Muqoddimah: Jumlah &amp; Syibhul Jumlah</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    {/* 3 Kitab Rujukan (3 in 1) */}
                <div className="space-y-3">
                  <p className="text-sm text-[var(--color-secondary)] leading-[1.85]">
                    Sebagaimana judul sampulnya, buku{' '}
                    <strong className="text-[var(--color-primary)]">
                      Tadribat Mukhtarat Durus al-Lughah
                    </strong>{' '}
                    merupakan kompilasi dari tiga kitab pembelajaran bahasa Arab (3 in 1) yang
                    dirancang sebagai bahan penyerta bagi para pembelajar:
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="bg-[var(--color-elevated)] border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-obsidian)] p-4 space-y-1.5">
                      <span className="inline-block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                        Rujukan 01 · Model Latihan
                      </span>
                      <h4 className="font-display text-sm font-bold text-[var(--color-primary)] leading-snug">
                        Tadribat Muntaha
                      </h4>
                      <p className="text-xs text-[var(--color-secondary)]">
                        Karya Mokhamad Rohma Rozikin, M.Pd.
                      </p>
                    </div>
                    <div className="bg-[var(--color-elevated)] border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-accent)] p-4 space-y-1.5">
                      <span className="inline-block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                        Rujukan 02 · Acuan Kaidah
                      </span>
                      <h4 className="font-display text-sm font-bold text-[var(--color-primary)] leading-snug">
                        Mukhtarot Qowaid al-Lughat al-Arabiyyah
                      </h4>
                      <p className="text-xs text-[var(--color-secondary)]">
                        Karya Al-Ustadz Aunur Rafiq, Lc.
                      </p>
                    </div>
                    <div className="bg-[var(--color-elevated)] border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-success)] p-4 space-y-1.5">
                      <span className="inline-block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                        Rujukan 03 · Bahan Bacaan
                      </span>
                      <h4 className="font-display text-sm font-bold text-[var(--color-primary)] leading-snug">
                        Durus al-Lughat al-Arabiyyah Li Ghairi Natiqina Biha
                      </h4>
                      <p className="text-xs text-[var(--color-secondary)]">
                        Karya Dr. V. Abdur Rahim
                      </p>
                    </div>
                  </div>
                </div>

                {/* 2 Hal Pokok Isi Kitab */}
                <div className="space-y-3">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-muted)]">
                    Dua Hal Pokok Isi Buku
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="bg-[var(--color-card)] border border-[var(--color-rule)] border-l-[3px] border-l-[var(--color-accent)] p-4 space-y-1">
                      <h4 className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--color-primary)]">
                        1. Lembar Latihan Kaidah
                      </h4>
                      <p className="text-xs text-[var(--color-secondary)] leading-relaxed">
                        Latihan pemantapan kaidah bahasa Arab yang mengacu pada tema-tema kitab{' '}
                        <em>Mukhtarat</em> dengan menyadur pola latihan <em>Tadribat Muntaha</em>.
                      </p>
                    </div>
                    <div className="bg-[var(--color-card)] border border-[var(--color-rule)] border-l-[3px] border-l-[var(--color-obsidian)] p-4 space-y-1">
                      <h4 className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--color-primary)]">
                        2. Lembar Muthola&apos;ah (Grammatical Analysis)
                      </h4>
                      <p className="text-xs text-[var(--color-secondary)] leading-relaxed">
                        Teks bacaan berbahasa Arab (banyak diambil dari <em>Durus al-Lughah</em>)
                        untuk mempertajam dan mengokohkan penerapan kaidah.{' '}
                        <span className="text-[var(--color-muted)]">
                          (Di portal ini disajikan terpisah pada halaman Muthola&apos;ah.)
                        </span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Narasi Latar Belakang */}
                <div className="space-y-4 text-sm text-[var(--color-secondary)] leading-[1.85]">
                  <p>
                    Dengan memadukan tiga kitab dalam satu buku ini, seluruh materinya dapat
                    digunakan untuk belajar bahasa Arab secara mandiri—meskipun tentu saja belajar
                    bersama seorang guru atau ustadz pembimbing akan jauh lebih baik dan sempurna.
                  </p>
                  <p>
                    Awalnya buku ini disusun sebagai LKS (Lembar Kerja Santri) sederhana di ma&apos;had
                    tempat penyusun berkhidmat, yaitu{' '}
                    <strong className="text-[var(--color-primary)]">
                      Ma&apos;had Tahfizh Al-Qur&apos;an Al-Imam Asy-Syathiby
                    </strong>
                    , sebagai buku pendamping memahami kitab <em>Mukhtarat</em>. Melihat tingginya
                    antusiasme masyarakat dan kebutuhan terhadap lembar latihan serta teks bacaan
                    ringan untuk praktik baca kitab dan penerapan kaidah, buku ini kemudian
                    dihadirkan agar manfaatnya dapat dinikmati bersama para penuntut ilmu,
                    pembelajar, maupun pengajar bahasa Arab, insyaAllah.
                  </p>
                </div>

                {/* Rencana Seri 3 Season */}
                <div className="bg-[var(--color-elevated)] border border-[var(--color-rule)] p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary)]">
                      Rencana Penerbitan Berseri (3 Season)
                    </p>
                    <span className="text-[11px] text-[var(--color-muted)] italic">
                      Semoga Allah mudahkan, insyaAllah
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                    <div className="bg-[var(--color-accent-soft)] border border-[var(--color-accent)]/40 p-3">
                      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--color-accent)]">
                        Season 1 · Kitab Ini
                      </p>
                      <p className="font-semibold text-[var(--color-primary)] mt-0.5">
                        Latihan Muqaddimah Ilmu Sharaf
                      </p>
                    </div>
                    <div className="bg-[var(--color-card)] border border-[var(--color-rule)] p-3">
                      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--color-muted)]">
                        Season 2
                      </p>
                      <p className="font-semibold text-[var(--color-primary)] mt-0.5">
                        Lembar Latihan Ilmu Nahwu
                      </p>
                    </div>
                    <div className="bg-[var(--color-card)] border border-[var(--color-rule)] p-3">
                      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--color-muted)]">
                        Season 3
                      </p>
                      <p className="font-semibold text-[var(--color-primary)] mt-0.5">
                        Latihan Rincian Ilmu Sharaf
                      </p>
                    </div>
                  </div>
                </div>

                {/* Penutup Pengantar & Tanda Tangan */}
                <div className="space-y-4 text-sm text-[var(--color-secondary)] leading-[1.85]">
                  <p>
                    Semoga hadirnya buku ini memberikan manfaat bagi Islam dan kaum muslimin, serta
                    bagi pembaca dan penyusunnya. Kami sangat senang menerima segala masukan; saran
                    dan pertanyaan dapat dikirimkan melalui email{' '}
                    <a
                      href="mailto:aboe.nizar@gmail.com"
                      className="font-semibold text-[var(--color-accent)] underline underline-offset-2 hover:opacity-80"
                    >
                      aboe.nizar@gmail.com
                    </a>
                    .
                  </p>
                  <div className="flex justify-end pt-2">
                    <div className="text-right bg-[var(--color-elevated)] border border-[var(--color-rule)] border-r-[3px] border-r-[var(--color-accent)] px-5 py-3">
                      <p className="text-xs text-[var(--color-muted)]">
                        Cileungsi, 5 Ramadhan 1441 H
                      </p>
                      <p className="font-display text-sm font-bold text-[var(--color-primary)] mt-1">
                        Abu Izza Irham Maulana
                      </p>
                    </div>
                  </div>
                </div>

                    <div className="pt-4 border-t border-[var(--color-rule)] flex justify-end">
                      <button
                        type="button"
                        onClick={() => setActiveView('bab1')}
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--color-obsidian)] text-white text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer"
                      >
                        <span>Mulai Latihan Bab 1: Muqaddimah</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* === VIEW 2: PENUTUP === */}
            {activeView === 'penutup' && (
              <div className="p-6 sm:p-8 space-y-6">
                <div className="pb-5 border-b border-[var(--color-rule)] space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                    {activeBook.penutupPage.toUpperCase()} BUKU CETAK
                  </p>
                  <h3 className="font-display text-2xl font-bold text-[var(--color-primary)]">
                    Penutup Kitab
                  </h3>
                </div>
                {/* Pembuka Puji Syukur */}
                <div className="bg-[var(--color-elevated)] border border-[var(--color-rule)] border-l-[4px] border-l-[var(--color-accent)] px-5 py-4">
                  <p className="font-display text-sm sm:text-base font-semibold text-[var(--color-primary)] leading-relaxed italic">
                    &ldquo;Segala puji hanya milik Allah, yang dengan nikmat-Nya segala amal
                    kebaikan dapat terlaksana dengan sempurna.&rdquo;
                  </p>
                </div>

                {/* Isi Penutup */}
                <div className="space-y-4 text-sm text-[var(--color-secondary)] leading-[1.85]">
                  <p>
                    Di akhir buku ini, kami tak henti-hentinya memanjatkan puji syukur kepada Allah
                    atas segala karunia yang diberikan, baik berupa hidayah, taufiq, kemudahan,
                    maupun segala penjagaan yang Allah anugerahkan. Kami memohon kepada-Nya semoga
                    menjadikan amalan ini ikhlas semata-mata mengharapkan ridha-Nya.
                  </p>
                  {activeLevel === 'lv2' ? (
                    <p>
                      Sebagaimana kami sampaikan sebelumnya, buku ini akan terbit berseri menjadi 3
                      season—semoga Allah mudahkan, insyaAllah. Buku ini adalah{' '}
                      <strong className="text-[var(--color-primary)]">Season Kedua</strong> yang
                      insyaAllah menampilkan lembar latihan ilmu nahwu. Semoga dewan pembaca
                      berkenan menantikan buku-buku selanjutnya dan mendoakan kebaikan untuk
                      penyusunnya.
                    </p>
                  ) : (
                    <p>
                      Sebagaimana disampaikan sebelumnya, buku ini direncanakan terbit berseri dalam 3
                      season—semoga Allah mudahkan, insyaAllah. Buku ini adalah{' '}
                      <strong className="text-[var(--color-primary)]">Season Pertama</strong> yang
                      membahas latihan-latihan pengantar memahami istilah dalam bahasa Arab;{' '}
                      <strong className="text-[var(--color-primary)]">Season Kedua</strong>{' '}
                      insyaAllah menampilkan lembar latihan ilmu nahwu; dan{' '}
                      <strong className="text-[var(--color-primary)]">Season Ketiga</strong>{' '}
                      insyaAllah membahas latihan rincian ilmu sharaf. Semoga para pembaca berkenan
                      menantikan terbitan selanjutnya dan mendoakan kebaikan bagi penyusunnya.
                    </p>
                  )}
                  <p>
                    Tak lupa kami menghaturkan banyak terima kasih kepada seluruh pihak yang telah
                    memberikan bantuan atas terbitnya buku ini. Kami memohon kepada Allah semoga Dia
                    membalas mereka dengan sebaik-baik balasan dan memasukkan jerih payah mereka ke
                    dalam timbangan amal kebaikan pada hari tidak ada naungan selain naungan-Nya.
                    Aamiin.
                  </p>
                </div>

                {/* Kutipan Hikmah */}
                <blockquote className="bg-[var(--color-canvas)] border border-[var(--color-rule)] px-5 py-4 text-center text-xs sm:text-sm text-[var(--color-primary)] italic">
                  &ldquo;Siapa yang tak pandai berterima kasih pada sesama, sejatinya ia pun tak
                  pandai berterima kasih pada Penciptanya.&rdquo;
                </blockquote>

                {/* Kartu Doa Kaffaratul Majelis */}
                <div className="bg-[var(--color-obsidian)] text-white border-t-[3px] border-t-[#DFBE7D] px-6 py-6 text-center space-y-2.5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#DFBE7D]">
                    Doa Penutup Majelis
                  </p>
                  <p
                    dir="rtl"
                    className="font-arabic text-2xl sm:text-[26px] leading-[2.1] text-white font-bold"
                  >
                    سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا أَنْتَ، أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ
                  </p>
                  <p className="text-xs text-[#C6D3E3] leading-relaxed max-w-2xl mx-auto pt-1">
                    Semoga Allah melimpahkan shalawat dan salam kepada Nabi kita Muhammad
                    shallallahu &lsquo;alaihi wa sallam, keluarganya, para sahabatnya, serta
                    pengikutnya yang setia hingga akhir zaman.
                  </p>
                </div>
                <div className="pt-4 border-t border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveView(activeBook.lastSectionId)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 border border-[var(--color-rule)] bg-[var(--color-card)] text-xs font-semibold text-[var(--color-primary)] hover:border-[var(--color-accent)] transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Kembali ke {activeBook.lastSectionLabel}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveView('intro')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-[var(--color-obsidian)] text-white text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    <span>Kembali ke Kata Pengantar</span>
                  </button>
                </div>
              </div>
            )}

            {/* === VIEW 3: INTERACTIVE WORKSHEET SECTION === */}
            {activeSection && (
              <div>
                {/* Worksheet Header */}
                <div className="px-5 sm:px-7 py-5 bg-[var(--color-elevated)] border-b border-[var(--color-rule)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                      {activeSection.bab} · HALAMAN {activeSection.bookPages} BUKU CETAK
                    </p>
                    <h3 className="font-display text-lg sm:text-xl font-bold text-[var(--color-primary)]">
                      {activeSection.title}
                    </h3>
                  </div>
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[var(--color-accent-soft)] border border-[var(--color-accent)]/40 text-xs font-bold text-[var(--color-accent)] tabular-nums shrink-0 self-start sm:self-center">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      Terisi: {sectionStats[activeSection.id]?.filled ?? 0} /{' '}
                      {sectionStats[activeSection.id]?.total ?? 0} Soal
                    </span>
                  </div>
                </div>

                <div className="p-5 sm:p-7 space-y-5">
                  {/* Intro + Tugas Callout */}
                  {(activeSection.intro || activeSection.task) && (
                    <div className="bg-[var(--color-accent-soft)] border border-[var(--color-accent)]/30 border-l-[4px] border-l-[var(--color-accent)] p-4 sm:p-5 space-y-2">
                      {activeSection.intro && (
                        <p className="text-xs text-[var(--color-secondary)] leading-relaxed">
                          {activeSection.intro}
                        </p>
                      )}
                      {activeSection.task && (
                        <div className="pt-1">
                          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                            Tugas Lembar Latihan
                          </p>
                          <p className="text-xs sm:text-[13px] font-semibold text-[var(--color-primary)] leading-relaxed mt-0.5">
                            {activeSection.task}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Toolbar Strip: Filter Pills + Search + Reset */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 print:hidden">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(
                        [
                          {
                            key: 'all',
                            label: `Semua (${activeSection.rows.length})`
                          },
                          {
                            key: 'pending',
                            label: `Belum Diisi (${
                              (sectionStats[activeSection.id]?.total ?? 0) -
                              (sectionStats[activeSection.id]?.filled ?? 0)
                            })`
                          },
                          {
                            key: 'filled',
                            label: `Sudah Diisi (${
                              sectionStats[activeSection.id]?.filled ?? 0
                            })`
                          },
                          {
                            key: 'example',
                            label: `Contoh (${activeSection.exampleNos.length})`
                          }
                        ] as Array<{ key: RowFilter; label: string }>
                      ).map((tab) => (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => setRowFilter(tab.key)}
                          className={`px-3 py-1.5 text-[11px] font-bold border transition-colors cursor-pointer ${
                            rowFilter === tab.key
                              ? 'bg-[var(--color-obsidian)] text-white border-[var(--color-obsidian)]'
                              : 'bg-[var(--color-canvas)] text-[var(--color-secondary)] border-[var(--color-rule)] hover:border-[var(--color-accent)]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="relative flex-1 md:w-48">
                        <Search className="w-3.5 h-3.5 text-[var(--color-muted)] absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Cari nomor / kata..."
                          className="w-full h-8 pl-8 pr-2.5 text-xs bg-[var(--color-canvas)] border border-[var(--color-rule)] text-[var(--color-primary)] focus:outline-none focus:border-[var(--color-accent)]"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleResetSection(activeSection.id, activeSection.title)
                        }
                        className="h-8 px-2.5 inline-flex items-center gap-1 text-[11px] font-semibold border border-[var(--color-rule)] text-[var(--color-danger)] hover:bg-[var(--color-danger-soft)] transition-colors cursor-pointer shrink-0"
                        title="Reset jawaban pada fasal ini"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span className="hidden sm:inline">Reset</span>
                      </button>
                    </div>
                  </div>

                  {/* Interactive Worksheet Table */}
                  <div className="overflow-x-auto border border-[var(--color-rule)]">
                    <table className="w-full border-collapse text-left">
                      <thead>
                        <tr className="bg-[var(--color-obsidian)] text-white text-[11px] font-bold uppercase tracking-[0.06em]">
                          <th className="py-3 px-3 text-center w-12 border-r border-white/15">
                            No.
                          </th>
                          {activeSection.columns.map((col, ci) => (
                            <th
                              key={ci}
                              className={`py-3 px-3 border-r border-white/15 last:border-r-0 ${
                                activeSection.arabicCols.includes(ci) &&
                                activeSection.promptCols.includes(ci)
                                  ? 'text-right min-w-[140px]'
                                  : activeSection.checkCols?.includes(ci)
                                  ? 'text-center w-24'
                                  : 'min-w-[125px]'
                              }`}
                            >
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--color-rule)] text-xs">
                        {filteredRows.length === 0 ? (
                          <tr>
                            <td
                              colSpan={activeSection.columns.length + 1}
                              className="py-10 text-center text-[var(--color-muted)]"
                            >
                              <Filter className="w-5 h-5 mx-auto mb-2 opacity-50" />
                              Tidak ada baris yang cocok dengan filter saat ini.
                            </td>
                          </tr>
                        ) : (
                          filteredRows.map(({ rowNo, cells, isExample, isFilled }, rIdx) => {
                            const secAns = answers[activeSection.id] || {};
                            return (
                              <tr
                                key={rowNo}
                                className={
                                  isExample
                                    ? 'bg-[var(--color-accent-soft)]/70'
                                    : rIdx % 2 === 0
                                    ? 'bg-[var(--color-card)]'
                                    : 'bg-[var(--color-canvas)]/60'
                                }
                              >
                                {/* Row Number */}
                                <td className="py-2.5 px-2 text-center font-bold tabular-nums border-r border-[var(--color-rule)] align-middle">
                                  <div className="flex flex-col items-center gap-0.5">
                                    <span
                                      className={
                                        isExample
                                          ? 'text-[var(--color-accent)]'
                                          : isFilled
                                          ? 'text-[var(--color-success)]'
                                          : 'text-[var(--color-muted)]'
                                      }
                                    >
                                      {rowNo}
                                    </span>
                                    {isExample && (
                                      <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 bg-[var(--color-accent)] text-[var(--color-on-accent)]">
                                        Contoh
                                      </span>
                                    )}
                                  </div>
                                </td>

                                {/* Dynamic Columns */}
                                {activeSection.columns.map((_, ci) => {
                                  const rawVal = cells[ci] ?? '';
                                  const isPrompt = isCellPrompt(
                                    activeSection,
                                    cells,
                                    ci,
                                    isExample
                                  );
                                  const isArabic = activeSection.arabicCols.includes(ci);
                                  const selectOptions =
                                    activeSection.selectCols?.[String(ci)];
                                  const isCheck = activeSection.checkCols?.includes(ci);

                                  // Prompt cell or Example row cell -> read-only display
                                  if (isPrompt || isExample) {
                                    return (
                                      <td
                                        key={ci}
                                        dir={isArabic ? 'rtl' : 'ltr'}
                                        lang={isArabic ? 'ar' : undefined}
                                        className={`py-2.5 px-3 border-r border-[var(--color-rule)] last:border-r-0 align-middle ${
                                          isArabic
                                            ? 'font-arabic text-[20px] sm:text-[22px] leading-[1.85] text-right font-bold text-[var(--color-primary)]'
                                            : isCheck
                                            ? 'text-center font-bold text-[var(--color-accent)]'
                                            : isExample
                                            ? 'font-semibold text-[var(--color-accent)]'
                                            : 'font-medium text-[var(--color-primary)]'
                                        }`}
                                      >
                                        {renderPromptText(rawVal)}
                                      </td>
                                    );
                                  }

                                  const cellKey = `${rowNo}:${ci}`;
                                  const userVal = secAns[cellKey] ?? '';

                                  // Checkbox/Toggle column (e.g., Muannats / Mudzakar, Jamid / Musytaq)
                                  if (isCheck) {
                                    const checked = userVal === 'V';
                                    return (
                                      <td
                                        key={ci}
                                        className="py-2 px-2 text-center border-r border-[var(--color-rule)] last:border-r-0 align-middle"
                                      >
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleCellChange(
                                              activeSection.id,
                                              rowNo,
                                              ci,
                                              checked ? '' : 'V'
                                            )
                                          }
                                          aria-pressed={checked}
                                          className={`w-8 h-8 mx-auto flex items-center justify-center border transition-colors cursor-pointer ${
                                            checked
                                              ? 'bg-[var(--color-success)] border-[var(--color-success)] text-white'
                                              : 'bg-[var(--color-card)] border-[var(--color-rule)] text-[var(--color-muted)] hover:border-[var(--color-accent)]'
                                          }`}
                                          title="Klik untuk menandai pilihan ini"
                                        >
                                          {checked ? (
                                            <Check className="w-4 h-4" />
                                          ) : (
                                            <span className="text-[10px]">—</span>
                                          )}
                                        </button>
                                      </td>
                                    );
                                  }

                                  // Select dropdown column (categorical nahwu/shorof answers)
                                  if (selectOptions && selectOptions.length > 0) {
                                    return (
                                      <td
                                        key={ci}
                                        className="py-2 px-2 border-r border-[var(--color-rule)] last:border-r-0 align-middle"
                                      >
                                        <select
                                          value={userVal}
                                          onChange={(e) =>
                                            handleCellChange(
                                              activeSection.id,
                                              rowNo,
                                              ci,
                                              e.target.value
                                            )
                                          }
                                          className={`w-full h-9 px-2 text-xs border bg-[var(--color-card)] focus:outline-none focus:border-[var(--color-accent)] cursor-pointer ${
                                            userVal
                                              ? 'border-[var(--color-success)] text-[var(--color-primary)] font-semibold'
                                              : 'border-[var(--color-rule)] text-[var(--color-muted)]'
                                          }`}
                                        >
                                          <option value="">— Pilih —</option>
                                          {selectOptions.map((opt) => (
                                            <option key={opt} value={opt}>
                                              {opt}
                                            </option>
                                          ))}
                                        </select>
                                      </td>
                                    );
                                  }

                                  // Standard text input (RTL Arabic or LTR Indonesian)
                                  return (
                                    <td
                                      key={ci}
                                      className="py-2 px-2 border-r border-[var(--color-rule)] last:border-r-0 align-middle"
                                    >
                                      <input
                                        type="text"
                                        dir={isArabic ? 'rtl' : 'ltr'}
                                        lang={isArabic ? 'ar' : undefined}
                                        value={userVal}
                                        onChange={(e) =>
                                          handleCellChange(
                                            activeSection.id,
                                            rowNo,
                                            ci,
                                            e.target.value
                                          )
                                        }
                                        placeholder={
                                          isArabic ? 'اكتب هنا...' : 'Ketik jawaban...'
                                        }
                                        className={`w-full h-9 px-2.5 border bg-[var(--color-card)] text-[var(--color-primary)] focus:outline-none focus:border-[var(--color-accent)] transition-colors ${
                                          isArabic
                                            ? 'font-arabic text-base text-right'
                                            : 'text-xs'
                                        } ${
                                          userVal
                                            ? 'border-[var(--color-success)]'
                                            : 'border-[var(--color-rule)]'
                                        }`}
                                      />
                                    </td>
                                  );
                                })}
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Bottom Prev / Next Fasal Navigation */}
                  <div className="pt-4 border-t border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-3 print:hidden">
                    <button
                      type="button"
                      onClick={() => {
                        if (activeSectionIndex <= 0) {
                          setActiveView('intro');
                        } else {
                          setActiveView(
                            activeBook.sections[activeSectionIndex - 1].id
                          );
                        }
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2.5 border border-[var(--color-rule)] bg-[var(--color-card)] text-xs font-semibold text-[var(--color-primary)] hover:border-[var(--color-accent)] transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>
                        {activeSectionIndex <= 0
                          ? 'Kata Pengantar'
                          : activeBook.sections[activeSectionIndex - 1].bab}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (
                          activeSectionIndex >=
                          activeBook.sections.length - 1
                        ) {
                          setActiveView('penutup');
                        } else {
                          setActiveView(
                            activeBook.sections[activeSectionIndex + 1].id
                          );
                        }
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--color-obsidian)] text-white text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      <span>
                        {activeSectionIndex >=
                        activeBook.sections.length - 1
                          ? 'Lanjut: Penutup Kitab'
                          : `Lanjut: ${
                              activeBook.sections[activeSectionIndex + 1].bab
                            }`}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Floating Daftar Isi Button — Desktop (bottom-left of main content area, architectural style) */}
      {tocHiddenDesktop && (
        <div className="hidden lg:flex justify-start sticky bottom-5 z-40 px-4 sm:px-6 mt-3 pointer-events-none print:hidden">
          <button
            type="button"
            onClick={toggleTocDesktop}
            title="Tampilkan Daftar Isi Kitab"
            aria-label="Tampilkan Daftar Isi Kitab"
            className="pointer-events-auto inline-flex items-center gap-2 px-3 py-2 text-[11px] font-bold uppercase tracking-[0.08em] bg-[var(--color-card)] text-[var(--color-primary)] border border-[var(--color-accent)]/55 border-l-[3px] border-l-[var(--color-accent)] shadow-[0_6px_18px_rgba(15,23,42,0.14)] hover:bg-[var(--color-accent)] hover:text-[var(--color-on-accent)] hover:border-[var(--color-accent)] transition-colors cursor-pointer"
          >
            <PanelLeftOpen className="w-3.5 h-3.5 shrink-0" />
            <span>Daftar Isi</span>
          </button>
        </div>
      )}

      {/* Floating Daftar Isi Button — Mobile (left side, architectural style) */}
      {!tocOpenMobile && (
        <button
          type="button"
          onClick={() => setTocOpenMobile(true)}
          title="Buka Daftar Isi Kitab"
          aria-label="Buka Daftar Isi Kitab"
          className="lg:hidden inline-flex items-center gap-2 fixed bottom-20 left-4 z-40 px-3 py-2 text-[11px] font-bold uppercase tracking-[0.08em] bg-[var(--color-card)] text-[var(--color-primary)] border border-[var(--color-accent)]/55 border-l-[3px] border-l-[var(--color-accent)] shadow-[0_6px_18px_rgba(15,23,42,0.16)] hover:bg-[var(--color-accent)] hover:text-[var(--color-on-accent)] hover:border-[var(--color-accent)] transition-colors cursor-pointer print:hidden"
        >
          <PanelLeftOpen className="w-3.5 h-3.5 shrink-0" />
          <span>Daftar Isi</span>
        </button>
      )}

      {/* Mobile Floating Slide-Over Drawer for Daftar Isi */}
      {tocOpenMobile && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Daftar Isi Kitab"
          className="lg:hidden fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[1px] print:hidden"
          onClick={() => setTocOpenMobile(false)}
        >
          <div
            className="w-full sm:max-w-md max-h-[82vh] bg-[var(--color-card)] border-t sm:border border-[var(--color-rule)] shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3.5 bg-[var(--color-elevated)] border-b border-[var(--color-rule)] flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-4 h-4 text-[var(--color-accent)] shrink-0" />
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--color-primary)] truncate">
                  Daftar Isi Kitab
                </span>
                <span className="text-[11px] font-bold text-[var(--color-accent)] tabular-nums shrink-0">
                  {activeBook.sections.length} Fasal
                </span>
              </div>
              <button
                type="button"
                onClick={() => setTocOpenMobile(false)}
                aria-label="Tutup Daftar Isi Kitab"
                className="p-1.5 border border-[var(--color-rule)] bg-[var(--color-card)] text-[var(--color-secondary)] hover:text-[var(--color-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto flex-1">
              {renderTocList(() => setTocOpenMobile(false))}
            </div>
          </div>
        </div>
      )}
    </StudentAppShell>
  );
};
