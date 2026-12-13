import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Cloud,
  CloudOff,
  Grid,
  HelpCircle,
  Languages,
  Loader2,
  Lock,
  RotateCcw,
  ShieldAlert,
  Shuffle,
  X
} from 'lucide-react';
import {
  MUTHOLAAH_LEVEL_1_ITEMS,
  MUTHOLAAH_SEASONS,
  MutholaahItem
} from './data/mutolaahLevel1';
import {
  MUTHOLAAH_LEVEL_2_ITEMS,
  MUTHOLAAH_LEVEL_2_SEASONS
} from './data/mutolaahLevel2';
import {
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

type MutholaahLevelId = 'tl-level-1' | 'tl-level-2' | 'tl-level-3' | 'tl-level-4';

const VALID_MUTHOLAAH_LEVELS: MutholaahLevelId[] = [
  'tl-level-1',
  'tl-level-2',
  'tl-level-3',
  'tl-level-4'
];

const MUTHOLAAH_LEVEL_META: Record<
  MutholaahLevelId,
  { levelNumber: number; title: string; subtitle: string; hasContent: boolean }
> = {
  'tl-level-1': {
    levelNumber: 1,
    title: "Muthola'ah Level 1",
    subtitle: 'Tadribat Mukhtarat Durus al-Lughah · Nahwu Dasar',
    hasContent: true
  },
  'tl-level-2': {
    levelNumber: 2,
    title: "Muthola'ah Level 2",
    subtitle: 'Tadribat Mukhtarat Durus al-Lughah Season 2 · Nahwu Menengah',
    hasContent: true
  },
  'tl-level-3': {
    levelNumber: 3,
    title: "Muthola'ah Level 3",
    subtitle: 'Latihan Bacaan Kitab · Nahwu Lanjutan',
    hasContent: false
  },
  'tl-level-4': {
    levelNumber: 4,
    title: "Muthola'ah Level 4",
    subtitle: 'Latihan Bacaan Teks · Ilmu Shorof',
    hasContent: false
  }
};

function isValidMutholaahLevel(id: string | null | undefined): id is MutholaahLevelId {
  return Boolean(id && VALID_MUTHOLAAH_LEVELS.includes(id as MutholaahLevelId));
}

const STORAGE_COMPLETED_KEY = 'tl_mutolaah_lv1_completed_v1';
const STORAGE_STATE_KEY = 'tl_mutolaah_lv1_state_v1';
const MUTHOLAAH_API_URL = './api.php?entity=mutolaah_progress';

function resolveProgressOwnerKey(): string {
  const session = getActiveStudentSession();
  const identifier =
    session?.email?.trim() || session?.registrationNumber?.trim();
  if (identifier) {
    return `student:${identifier.toLowerCase()}`;
  }
  return 'global';
}

type ArabicFontSize = 'md' | 'lg' | 'xl';
type HarakatLevel = 100 | 50 | 0;
type WordHarakatState = 'full' | 'partial' | 'none';
type IndexFilter = 'all' | 'pending' | 'done';

const ARABIC_SIZE_CLASSES: Record<ArabicFontSize, string> = {
  md: 'text-2xl sm:text-[1.85rem] leading-[2.25]',
  lg: 'text-[1.75rem] sm:text-[2.2rem] leading-[2.3]',
  xl: 'text-[2rem] sm:text-[2.65rem] leading-[2.35]'
};

const ARABIC_INDIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

function toArabicIndicNumerals(label: string): string {
  return label.replace(/\d/g, (digit) => ARABIC_INDIC_DIGITS[Number(digit)] ?? digit);
}

function stripArabicHarakat(text: string): string {
  return text.replace(/[\u064B-\u065F\u0670]/g, '');
}

function stripPartialWordHarakat(word: string, rng: () => number): string {
  const clusterRegex = /[\u064B-\u065F\u0670]+/g;
  const matches: Array<{ index: number; text: string }> = [];
  let m: RegExpExecArray | null;
  while ((m = clusterRegex.exec(word)) !== null) {
    matches.push({ index: m.index, text: m[0] });
  }
  if (matches.length === 0) return word;
  if (matches.length === 1) {
    return rng() < 0.5 ? word : stripArabicHarakat(word);
  }

  const keepCount = Math.max(1, Math.floor(matches.length / 2));
  const indices = matches.map((_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  const keepSet = new Set(indices.slice(0, keepCount));

  let result = '';
  let cursor = 0;
  matches.forEach((match, i) => {
    result += word.slice(cursor, match.index);
    if (keepSet.has(i)) {
      result += match.text;
    }
    cursor = match.index + match.text.length;
  });
  result += word.slice(cursor);
  return result;
}

function seededRandom(seedStr: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function MutholaahApp() {
  const [authChecking, setAuthChecking] = useState<boolean>(true);
  const [isSuperAdminSession, setIsSuperAdminSession] = useState<boolean>(false);
  const [enrolledLevels, setEnrolledLevels] = useState<MutholaahLevelId[]>([]);
  const [selectedLevelId, setSelectedLevelId] = useState<MutholaahLevelId>(() => {
    const params = new URLSearchParams(window.location.search);
    const paramLevel = params.get('program');
    return isValidMutholaahLevel(paramLevel) ? paramLevel : 'tl-level-1';
  });
  const [requestedExplicitLevel, setRequestedExplicitLevel] = useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search);
    return isValidMutholaahLevel(params.get('program'));
  });

  useEffect(() => {
    let isMounted = true;
    const verifyAccess = async () => {
      const parsedStudent = getActiveStudentSession();
      const superFlag =
        localStorage.getItem('tl_superadmin_verified_session_v1') ||
        sessionStorage.getItem('tl_superadmin_verified_session_v1');
      const verifiedSuper = superFlag ? await verifySuperadminSessionOnServer() : false;

      if (!parsedStudent && !verifiedSuper) {
        const ret = `mutolaah.html${window.location.search || ''}`;
        window.location.replace(`./login.html?role=pelajar&redirect=${encodeURIComponent(ret)}`);
        return;
      }

      if (verifiedSuper && !parsedStudent) {
        if (isMounted) {
          setIsSuperAdminSession(true);
          setEnrolledLevels(VALID_MUTHOLAAH_LEVELS);
          setAuthChecking(false);
        }
        return;
      }

      try {
        const currentEmail: string = parsedStudent?.email || '';
        const currentReg: string = parsedStudent?.registrationNumber || '';
        const userIdent = currentEmail || currentReg;

        await syncRegistrationsFromServer().catch(() => {});

        const accounts = getStudentAccounts();
        const matchAccount = accounts.find(
          (a) =>
            (currentEmail && a.email.toLowerCase() === currentEmail.toLowerCase()) ||
            (currentReg && a.registrationNumber.toUpperCase() === currentReg.toUpperCase())
        );

        const userRegs = userIdent ? getStudentRegistrations(userIdent, []) : [];
        const fromRegs = userRegs
          .map((r) => r.selectedProgramId)
          .filter((id): id is MutholaahLevelId => isValidMutholaahLevel(id));
        const fromAcc = (matchAccount?.enrolledProgramIds || []).filter(
          (id): id is MutholaahLevelId => isValidMutholaahLevel(id)
        );
        const combined = Array.from(new Set<MutholaahLevelId>([...fromRegs, ...fromAcc]));
        const allowedLevels: MutholaahLevelId[] =
          combined.length > 0 ? combined : ['tl-level-1'];

        if (isMounted) {
          setIsSuperAdminSession(verifiedSuper);
          setEnrolledLevels(verifiedSuper ? VALID_MUTHOLAAH_LEVELS : allowedLevels);
          // Jika URL tidak menyebut ?program= spesifik, langsung buka level milik peserta
          if (!requestedExplicitLevel) {
            setSelectedLevelId(allowedLevels[0]);
          }
          setAuthChecking(false);
        }
      } catch {
        if (isMounted) {
          window.location.replace('./login.html?role=pelajar');
        }
      }
    };

    verifyAccess();
    return () => {
      isMounted = false;
    };
  }, [requestedExplicitLevel]);

  const isAuthorizedForSelectedLevel =
    isSuperAdminSession || enrolledLevels.includes(selectedLevelId);
  const activeLevelMeta = MUTHOLAAH_LEVEL_META[selectedLevelId];

  const handleSelectAuthorizedLevel = (levelId: MutholaahLevelId) => {
    setSelectedLevelId(levelId);
    setRequestedExplicitLevel(true);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('program', levelId);
      window.history.replaceState({}, '', url.toString());
    } catch {
      // ignore history errors
    }
  };

  const [activeSeason, setActiveSeason] = useState<1 | 2>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_STATE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.season === 1 || parsed.season === 2) return parsed.season;
      }
    } catch {
      // ignore
    }
    return 1;
  });

  const [seasonIndices, setSeasonIndices] = useState<Record<1 | 2, number>>(
    () => {
      try {
        const saved = localStorage.getItem(STORAGE_STATE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          return {
            1: typeof parsed.idx1 === 'number' ? parsed.idx1 : 0,
            2: typeof parsed.idx2 === 'number' ? parsed.idx2 : 0
          };
        }
      } catch {
        // ignore
      }
      return { 1: 0, 2: 0 };
    }
  );

  const progressOwnerKey = useMemo(() => resolveProgressOwnerKey(), []);
  const ownerStorageKey = `${STORAGE_COMPLETED_KEY}:${progressOwnerKey}`;

  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const saved =
        localStorage.getItem(ownerStorageKey) ??
        (progressOwnerKey === 'global'
          ? localStorage.getItem(STORAGE_COMPLETED_KEY)
          : null);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [dbSyncStatus, setDbSyncStatus] = useState<
    'idle' | 'loading' | 'saving' | 'saved' | 'error'
  >('loading');
  const completedIdsRef = useRef<string[]>(completedIds);
  completedIdsRef.current = completedIds;

  const [harakatLevel, setHarakatLevel] = useState<HarakatLevel>(100);
  const [shuffleSeed, setShuffleSeed] = useState<number>(0);
  const [wordHarakatOverrides, setWordHarakatOverrides] = useState<
    Record<number, WordHarakatState>
  >({});
  const [showTranslation, setShowTranslation] = useState<boolean>(false);
  const [showNumberGrid, setShowNumberGrid] = useState<boolean>(false);
  const [indexFilter, setIndexFilter] = useState<IndexFilter>('all');
  const [showTasks, setShowTasks] = useState<boolean>(false);
  const [fontSize, setFontSize] = useState<ArabicFontSize>('lg');

  const nomorRailRef = useRef<HTMLDivElement | null>(null);
  const activeTileRef = useRef<HTMLButtonElement | null>(null);

  const activeLevelItems = useMemo(
    () =>
      selectedLevelId === 'tl-level-2'
        ? MUTHOLAAH_LEVEL_2_ITEMS
        : MUTHOLAAH_LEVEL_1_ITEMS,
    [selectedLevelId]
  );

  const activeLevelSeasons = useMemo(
    () =>
      selectedLevelId === 'tl-level-2'
        ? MUTHOLAAH_LEVEL_2_SEASONS
        : MUTHOLAAH_SEASONS,
    [selectedLevelId]
  );

  const seasonItems = useMemo(
    () => activeLevelItems.filter((item) => item.season === activeSeason),
    [activeLevelItems, activeSeason]
  );

  const currentIndex = Math.min(
    Math.max(0, seasonIndices[activeSeason] ?? 0),
    Math.max(0, seasonItems.length - 1)
  );

  const currentItem: MutholaahItem | undefined = seasonItems[currentIndex];
  const seasonMeta =
    activeLevelSeasons.find((s) => s.season === activeSeason) ??
    activeLevelSeasons[0];

  useEffect(() => {
    try {
      localStorage.setItem(ownerStorageKey, JSON.stringify(completedIds));
      if (progressOwnerKey === 'global') {
        localStorage.setItem(STORAGE_COMPLETED_KEY, JSON.stringify(completedIds));
      }
    } catch {
      // ignore
    }
  }, [completedIds, ownerStorageKey, progressOwnerKey]);

  const syncCompletedToDatabase = useCallback(
    async (nextIds: string[]) => {
      setDbSyncStatus('saving');
      try {
        const res = await fetch(MUTHOLAAH_API_URL, {
          method: 'POST',
          credentials: 'same-origin',
          headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({
            [progressOwnerKey]: {
              completedIds: nextIds,
              updatedAt: new Date().toISOString()
            }
          })
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (json?.status !== 'ok') {
          throw new Error(json?.message || 'Gagal menyimpan ke database');
        }
        setDbSyncStatus('saved');
      } catch {
        setDbSyncStatus('error');
      }
    },
    [progressOwnerKey]
  );

  useEffect(() => {
    if (authChecking || !isAuthorizedForSelectedLevel) return;
    let cancelled = false;
    async function loadFromDatabase() {
      setDbSyncStatus('loading');
      try {
        const res = await fetch(`${MUTHOLAAH_API_URL}&_t=${Date.now()}`, {
          cache: 'no-store',
          credentials: 'same-origin',
          headers: getAuthHeaders()
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (cancelled) return;

        const remoteEntry =
          data && typeof data === 'object' ? data[progressOwnerKey] : null;
        if (remoteEntry && Array.isArray(remoteEntry.completedIds)) {
          setCompletedIds(remoteEntry.completedIds);
          setDbSyncStatus('saved');
        } else if (completedIdsRef.current.length > 0) {
          await syncCompletedToDatabase(completedIdsRef.current);
        } else {
          setDbSyncStatus('saved');
        }
      } catch {
        if (!cancelled) setDbSyncStatus('error');
      }
    }
    loadFromDatabase();
    return () => {
      cancelled = true;
    };
  }, [authChecking, isAuthorizedForSelectedLevel, progressOwnerKey, syncCompletedToDatabase]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_STATE_KEY,
        JSON.stringify({
          season: activeSeason,
          idx1: seasonIndices[1],
          idx2: seasonIndices[2]
        })
      );
    } catch {
      // ignore
    }
  }, [activeSeason, seasonIndices]);

  useEffect(() => {
    setShowTranslation(false);
    setWordHarakatOverrides({});
  }, [activeSeason, currentIndex]);

  // Keep active number visible inside the horizontal quick rail without scrolling the page vertically
  useEffect(() => {
    const rail = nomorRailRef.current;
    const tile = activeTileRef.current;
    if (!rail || !tile) return;
    const targetLeft =
      tile.offsetLeft - rail.clientWidth / 2 + tile.clientWidth / 2;
    rail.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth'
    });
  }, [activeSeason, currentIndex]);

  const goToIndex = useCallback(
    (index: number) => {
      if (index < 0 || index >= seasonItems.length) return;
      setSeasonIndices((prev) => ({
        ...prev,
        [activeSeason]: index
      }));
    },
    [activeSeason, seasonItems.length]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showNumberGrid) {
        setShowNumberGrid(false);
        return;
      }
      if (showNumberGrid) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        goToIndex(currentIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        goToIndex(currentIndex - 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, goToIndex, showNumberGrid]);

  const updateCompletedIds = (updater: (prev: string[]) => string[]) => {
    const nextIds = updater(completedIdsRef.current);
    setCompletedIds(nextIds);
    void syncCompletedToDatabase(nextIds);
  };

  const toggleCompleted = (id: string) => {
    updateCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const seasonCompletedCount = seasonItems.filter((item) =>
    completedIds.includes(item.id)
  ).length;
  const totalCompletedCount = activeLevelItems.filter((item) =>
    completedIds.includes(item.id)
  ).length;
  const totalItemsCount = activeLevelItems.length;
  const overallProgressPercent =
    totalItemsCount > 0
      ? Math.round((totalCompletedCount / totalItemsCount) * 100)
      : 0;
  const isCurrentCompleted = currentItem
    ? completedIds.includes(currentItem.id)
    : false;

  const filteredModalItems = useMemo(() => {
    return seasonItems
      .map((item, idx) => ({ item, idx, isDone: completedIds.includes(item.id) }))
      .filter(({ isDone }) => {
        if (indexFilter === 'done') return isDone;
        if (indexFilter === 'pending') return !isDone;
        return true;
      });
  }, [seasonItems, completedIds, indexFilter]);

  const arabicTokens = useMemo(
    () => (currentItem ? currentItem.arabic.split(/(\s+)/) : []),
    [currentItem]
  );

  const partialWordVariants = useMemo(() => {
    const map = new Map<number, string>();
    if (!currentItem) return map;
    arabicTokens.forEach((tok, idx) => {
      if (tok && !/^\s+$/.test(tok) && /[\u0600-\u06FF]/.test(tok)) {
        const rng = seededRandom(`${currentItem.id}:${idx}:${shuffleSeed}`);
        map.set(idx, stripPartialWordHarakat(tok, rng));
      }
    });
    return map;
  }, [arabicTokens, currentItem, shuffleSeed]);

  const baseWordState: WordHarakatState =
    harakatLevel === 100 ? 'full' : harakatLevel === 50 ? 'partial' : 'none';

  const handleSelectHarakatLevel = (level: HarakatLevel) => {
    setHarakatLevel(level);
    setWordHarakatOverrides({});
  };

  const toggleWordHarakat = (tokenIndex: number) => {
    const currentState = wordHarakatOverrides[tokenIndex] ?? baseWordState;
    const nextState: WordHarakatState =
      currentState === 'full' ? 'none' : 'full';
    setWordHarakatOverrides((prev) => ({
      ...prev,
      [tokenIndex]: nextState
    }));
  };

  const overrideCount = Object.keys(wordHarakatOverrides).length;
  const hasWordOverrides = overrideCount > 0;

  // Use classical book right-alignment for longer multi-sentence passages and balanced centering for short drills
  const isLongPassage = currentItem
    ? currentItem.arabic.includes('\n') || currentItem.arabic.length > 260
    : false;

  const syncLabelFull =
    dbSyncStatus === 'loading'
      ? 'Memuat DB'
      : dbSyncStatus === 'saving'
      ? 'Menyimpan'
      : dbSyncStatus === 'error'
      ? 'Lokal'
      : 'Tersimpan DB';

  const syncLabelShort =
    dbSyncStatus === 'loading'
      ? 'Muat'
      : dbSyncStatus === 'saving'
      ? 'Simpan'
      : dbSyncStatus === 'error'
      ? 'Lokal'
      : 'DB';

  // 1. Verifikasi sesi pelajar sebelum menampilkan konten apa pun
  if (authChecking) {
    return (
      <div className="min-h-screen bg-[var(--color-canvas)] flex items-center justify-center p-6">
        <div className="bg-[var(--color-card)] border border-[var(--color-rule)] p-6 sm:p-8 max-w-sm w-full text-center space-y-3">
          <Loader2 className="w-6 h-6 animate-spin mx-auto text-[var(--color-accent)]" />
          <p className="text-sm font-bold text-[var(--color-primary)]">
            Memverifikasi Akses Pelajar...
          </p>
          <p className="text-xs text-[var(--color-muted)]">
            Ruang Muthola&apos;ah hanya dapat diakses oleh peserta terdaftar sesuai level kelas.
          </p>
        </div>
      </div>
    );
  }

  // 2. Blokir akses bila peserta membuka level Muthola'ah di luar kelas yang diikuti
  if (!isAuthorizedForSelectedLevel) {
    const fallbackLevel = enrolledLevels[0] || 'tl-level-1';
    const fallbackMeta = MUTHOLAAH_LEVEL_META[fallbackLevel];
    return (
      <StudentAppShell
        activePage="mutolaah"
        pageTitle="Akses Muthola'ah Terbatas"
        pageSubtitle="Halaman ini khusus untuk peserta terdaftar pada level terkait"
      >
        <div className="max-w-2xl mx-auto px-4 sm:px-8 py-12">
          <div className="bg-[var(--color-card)] border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-danger)] p-6 sm:p-8 space-y-5">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 shrink-0 bg-[var(--color-danger-soft)] text-[var(--color-danger)] flex items-center justify-center border border-[var(--color-danger)]/20">
                <Lock className="w-5 h-5" />
              </div>
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-danger)]">
                  Akses Level Dibatasi
                </p>
                <h2 className="font-display text-xl font-bold text-[var(--color-primary)]">
                  {activeLevelMeta.title} Khusus Peserta Level {activeLevelMeta.levelNumber}
                </h2>
                <p className="text-xs sm:text-sm text-[var(--color-secondary)] leading-relaxed">
                  Akun Anda saat ini terdaftar di{' '}
                  <strong className="text-[var(--color-primary)]">
                    {enrolledLevels
                      .map((lv) => `Level ${MUTHOLAAH_LEVEL_META[lv].levelNumber}`)
                      .join(', ')}
                  </strong>
                  . Setiap halaman Muthola&apos;ah hanya terbuka bagi peserta yang mengikuti level
                  tersebut.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[var(--color-rule)]">
              <button
                type="button"
                onClick={() => handleSelectAuthorizedLevel(fallbackLevel)}
                className="atelier-btn-obsidian h-10 px-5 inline-flex items-center gap-2 text-xs font-bold cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>Buka {fallbackMeta.title}</span>
              </button>
              <a
                href="./pelajar.html"
                className="h-10 px-4 inline-flex items-center gap-2 text-xs font-semibold border border-[var(--color-rule)] bg-[var(--color-card)] text-[var(--color-primary)] hover:border-[var(--color-strong)]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali ke Portal Pelajar</span>
              </a>
            </div>
          </div>
        </div>
      </StudentAppShell>
    );
  }

  // 3. Tampilan khusus bagi peserta Level 2 / Level 3 / Level 4 (saat teks Muthola'ah level tersebut belum diisi)
  if (!activeLevelMeta.hasContent) {
    return (
      <StudentAppShell
        activePage="mutolaah"
        pageTitle={activeLevelMeta.title}
        pageSubtitle={activeLevelMeta.subtitle}
      >
        <div className="max-w-3xl mx-auto px-4 sm:px-8 py-10 space-y-5">
          {enrolledLevels.length > 1 && (
            <div className="bg-[var(--color-card)] border border-[var(--color-rule)] p-3 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-muted)] px-1">
                Level Anda:
              </span>
              {enrolledLevels.map((lv) => {
                const meta = MUTHOLAAH_LEVEL_META[lv];
                const isCurrent = lv === selectedLevelId;
                return (
                  <button
                    key={lv}
                    type="button"
                    onClick={() => handleSelectAuthorizedLevel(lv)}
                    className={`h-8 px-3 text-xs font-bold border transition-colors cursor-pointer ${
                      isCurrent
                        ? 'bg-[var(--color-obsidian)] text-[var(--color-on-obsidian)] border-[var(--color-obsidian)]'
                        : 'bg-[var(--color-canvas)] text-[var(--color-secondary)] border-[var(--color-rule)] hover:text-[var(--color-primary)]'
                    }`}
                  >
                    Level {meta.levelNumber}
                  </button>
                );
              })}
            </div>
          )}

          <div className="bg-[var(--color-card)] border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-accent)] p-6 sm:p-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 shrink-0 bg-[var(--color-accent-soft)] text-[var(--color-accent)] flex items-center justify-center border border-[var(--color-accent)]/30">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                  Khusus Peserta Level {activeLevelMeta.levelNumber}
                </p>
                <h2 className="font-display text-xl font-bold text-[var(--color-primary)]">
                  Materi {activeLevelMeta.title} Sedang Disiapkan
                </h2>
                <p className="text-xs sm:text-sm text-[var(--color-secondary)] leading-relaxed">
                  Akses Anda untuk{' '}
                  <strong className="text-[var(--color-primary)]">{activeLevelMeta.title}</strong>{' '}
                  sudah terverifikasi. Kumpulan teks bacaan Muthola&apos;ah khusus Level{' '}
                  {activeLevelMeta.levelNumber} sedang disusun oleh tim pengajar dan akan otomatis
                  tampil di halaman ini setelah dipublikasikan.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-[var(--color-rule)]">
              <a
                href={`./materi.html?program=${encodeURIComponent(selectedLevelId)}`}
                className="atelier-btn-obsidian h-10 px-5 inline-flex items-center gap-2 text-xs font-bold"
              >
                <BookOpen className="w-4 h-4" />
                <span>Buka Modul Materi Level {activeLevelMeta.levelNumber}</span>
              </a>
              <a
                href="./pelajar.html"
                className="h-10 px-4 inline-flex items-center gap-2 text-xs font-semibold border border-[var(--color-rule)] bg-[var(--color-card)] text-[var(--color-primary)] hover:border-[var(--color-strong)]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali ke Portal Pelajar</span>
              </a>
            </div>
          </div>
        </div>
      </StudentAppShell>
    );
  }

  return (
    <StudentAppShell
      activePage="mutolaah"
      pageTitle={activeLevelMeta.title}
      pageSubtitle={`Tadribat Mukhtarat Durus al-Lughah · ${seasonMeta.title} (${seasonMeta.pages})`}
      sidebarExtra={
        <div className="space-y-3">
          {enrolledLevels.length > 1 && (
            <div className="space-y-1.5 pb-2 border-b border-[var(--color-rule)]">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-muted)]">
                Level Muthola&apos;ah
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {enrolledLevels.map((lv) => {
                  const meta = MUTHOLAAH_LEVEL_META[lv];
                  const isCurrent = lv === selectedLevelId;
                  return (
                    <button
                      key={lv}
                      type="button"
                      onClick={() => handleSelectAuthorizedLevel(lv)}
                      className={`h-8 px-2 text-xs font-bold border transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-[var(--color-obsidian)] text-[var(--color-on-obsidian)] border-[var(--color-obsidian)]'
                          : 'bg-[var(--color-canvas)] text-[var(--color-secondary)] border-[var(--color-rule)] hover:text-[var(--color-primary)]'
                      }`}
                    >
                      Level {meta.levelNumber}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-muted)]">
            Ringkasan Muthola'ah
          </p>
          <div className="bg-[var(--color-canvas)] border border-[var(--color-rule)] p-3 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--color-secondary)] font-medium">
                {seasonMeta.title}
              </span>
              <span className="font-bold text-[var(--color-primary)] tabular-nums">
                {seasonCompletedCount}/{seasonItems.length}
              </span>
            </div>
            <div className="w-full h-1.5 bg-[var(--color-rule)] overflow-hidden">
              <div
                className="h-full bg-[var(--color-accent)] transition-all duration-300"
                style={{
                  width: `${Math.round(
                    (seasonCompletedCount / Math.max(1, seasonItems.length)) * 100
                  )}%`
                }}
              />
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowTasks((v) => !v)}
            className="w-full h-9 px-3 border border-[var(--color-strong)] bg-[var(--color-card)] text-xs font-semibold text-[var(--color-primary)] hover:bg-[var(--color-elevated)] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-[var(--color-accent)]" />
            <span>{showTasks ? 'Tutup Panduan' : 'Panduan Baca'}</span>
          </button>
        </div>
      }
      headerRight={
        <div className="flex items-center gap-2 sm:gap-3">
          <span
            className={`inline-flex items-center gap-1.5 h-8 sm:h-9 px-2.5 sm:px-3 text-xs font-semibold border border-[var(--color-rule)] whitespace-nowrap ${
              dbSyncStatus === 'error'
                ? 'bg-[var(--color-warning-soft)] text-[var(--color-warning)]'
                : dbSyncStatus === 'saving' || dbSyncStatus === 'loading'
                ? 'bg-[var(--color-elevated)] text-[var(--color-secondary)]'
                : 'bg-[var(--color-success-soft)] text-[var(--color-success)]'
            }`}
            title={
              dbSyncStatus === 'error'
                ? 'Progres tersimpan sementara di browser'
                : 'Progres tersinkronisasi dengan database server'
            }
          >
            {dbSyncStatus === 'loading' || dbSyncStatus === 'saving' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
            ) : dbSyncStatus === 'error' ? (
              <CloudOff className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Cloud className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="sm:hidden">{syncLabelShort}</span>
            <span className="hidden sm:inline">{syncLabelFull}</span>
          </span>

          <button
            type="button"
            onClick={() => setShowTasks((v) => !v)}
            aria-expanded={showTasks}
            className={`hidden sm:inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              showTasks
                ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                : 'border-[var(--color-strong)] bg-[var(--color-card)] text-[var(--color-primary)] hover:bg-[var(--color-elevated)]'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Panduan Baca</span>
          </button>
        </div>
      }
    >
      {/* Sharjah Atelier 2-Row Architectural Index Sub-Header */}
      <section className="bg-[var(--color-card)] border-b border-[var(--color-rule)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-8">
          {/* Row 1: Season Hairline Tabs + Overall Progress + Mobile Panduan Trigger */}
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-[var(--color-rule)]">
            <div
              role="tablist"
              aria-label="Pilih Season Muthola'ah"
              className="flex items-center gap-5 sm:gap-7"
            >
              {activeLevelSeasons.map((s) => {
                const isActive = activeSeason === s.season;
                const sItems = activeLevelItems.filter(
                  (i) => i.season === s.season
                );
                const sDone = sItems.filter((i) =>
                  completedIds.includes(i.id)
                ).length;
                return (
                  <button
                    key={s.season}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveSeason(s.season);
                      setIndexFilter('all');
                    }}
                    className={`min-h-[46px] py-2.5 text-[13px] border-b-2 transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap ${
                      isActive
                        ? 'border-[var(--color-accent)] text-[var(--color-primary)] font-bold'
                        : 'border-transparent text-[var(--color-secondary)] hover:text-[var(--color-primary)] font-medium'
                    }`}
                  >
                    <span>{s.title}</span>
                    <span
                      className={`tabular-nums text-xs ${
                        isActive
                          ? 'text-[var(--color-accent)] font-bold'
                          : 'text-[var(--color-muted)] font-medium'
                      }`}
                    >
                      {sDone}/{sItems.length}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3 py-2">
              <div className="flex items-center gap-2.5 text-xs text-[var(--color-secondary)] tabular-nums">
                <span>
                  <span className="hidden sm:inline">Progres Total: </span>
                  <strong className="text-[var(--color-primary)] font-semibold">
                    {totalCompletedCount}/{totalItemsCount}
                  </strong>{' '}
                  <span>({overallProgressPercent}%)</span>
                </span>
                <div className="hidden sm:block w-24 h-1.5 bg-[var(--color-rule)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--color-accent)] transition-all duration-300"
                    style={{ width: `${overallProgressPercent}%` }}
                  />
                </div>
              </div>

              {/* Mobile-visible Panduan trigger (solves hidden-on-mobile gap) */}
              <button
                type="button"
                onClick={() => setShowTasks((v) => !v)}
                aria-expanded={showTasks}
                className={`sm:hidden inline-flex items-center gap-1 h-8 px-2.5 text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  showTasks
                    ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                    : 'border-[var(--color-strong)] bg-[var(--color-card)] text-[var(--color-primary)]'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5 shrink-0" />
                <span>Panduan</span>
              </button>
            </div>
          </div>

          {/* Row 2: Horizontal Quick Nomor Rail + Full Grid Trigger */}
          <div className="py-2.5 flex items-center gap-2.5">
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-muted)] shrink-0">
              Nomor
            </span>

            <div
              ref={nomorRailRef}
              className="flex-1 min-w-0 flex items-center gap-1.5 overflow-x-auto no-scrollbar"
            >
              {seasonItems.map((item, idx) => {
                const isCurrent = idx === currentIndex;
                const isDone = completedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    ref={isCurrent ? activeTileRef : null}
                    type="button"
                    onClick={() => goToIndex(idx)}
                    aria-current={isCurrent ? 'step' : undefined}
                    title={`Nomor ${item.numberLabel}${isDone ? ' (Selesai)' : ''}`}
                    className={`shrink-0 min-w-[36px] h-9 px-2 text-xs font-semibold tabular-nums border transition-colors cursor-pointer inline-flex items-center justify-center gap-1 ${
                      isCurrent
                        ? 'atelier-btn-accent border-transparent font-bold'
                        : isDone
                        ? 'bg-[var(--color-success-soft)] text-[var(--color-success)] border-[var(--color-success)]/45 hover:border-[var(--color-success)]'
                        : 'bg-[var(--color-card)] text-[var(--color-secondary)] border-[var(--color-rule)] hover:border-[var(--color-strong)] hover:text-[var(--color-primary)]'
                    }`}
                  >
                    <span>{item.numberLabel}</span>
                    {isDone && !isCurrent && (
                      <Check className="w-3 h-3 shrink-0" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setIndexFilter('all');
                setShowNumberGrid(true);
              }}
              className="shrink-0 h-9 px-3 border border-[var(--color-strong)] bg-[var(--color-card)] hover:bg-[var(--color-elevated)] text-xs font-semibold text-[var(--color-primary)] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap tabular-nums"
            >
              <Grid className="w-3.5 h-3.5 text-[var(--color-accent)] shrink-0" />
              <span>Semua ({seasonItems.length})</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Sharjah Atelier Reading Workspace */}
      <div className="max-w-5xl w-full mx-auto px-4 sm:px-8 py-5 sm:py-6 space-y-5">
        {/* Collapsible Panduan Baca Panel */}
        {showTasks && (
          <section
            aria-label="Panduan Muthola'ah"
            className="bg-[var(--color-card)] border border-[var(--color-rule)] border-l-[3px] border-l-[var(--color-ochre-display)] p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                  Panduan Metode Muthola'ah · {seasonMeta.pages}
                </p>
                <h2 className="font-display font-bold text-base sm:text-lg text-[var(--color-primary)]">
                  {seasonMeta.title} — {seasonMeta.subtitle}
                </h2>
                <p className="text-xs sm:text-sm text-[var(--color-secondary)] leading-relaxed max-w-[72ch]">
                  {seasonMeta.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowTasks(false)}
                className="shrink-0 h-9 px-3 border border-[var(--color-rule)] hover:border-[var(--color-strong)] bg-[var(--color-canvas)] text-xs font-semibold text-[var(--color-secondary)] hover:text-[var(--color-primary)] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Tutup</span>
              </button>
            </div>

            <ol className="pt-4 border-t border-[var(--color-rule)] grid grid-cols-1 md:grid-cols-2 gap-3">
              {seasonMeta.tasks.map((task, idx) => (
                <li
                  key={idx}
                  className="bg-[var(--color-canvas)] border border-[var(--color-rule)] p-3.5 flex items-start gap-3"
                >
                  <span className="shrink-0 w-6 h-6 bg-[var(--color-navy-soft)] text-[var(--color-navy)] text-xs font-bold tabular-nums flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <span className="text-xs sm:text-[13px] text-[var(--color-secondary)] leading-relaxed">
                    {task}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Sharjah Atelier Editorial Reading Folio Card */}
        {currentItem && (
          <article className="bg-[var(--color-card)] border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-navy)]">
            {/* Band 1: Passage Identity Masthead & Mark Completed Action */}
            <div className="px-4 sm:px-8 py-4 sm:py-5 border-b border-[var(--color-rule)] flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
              <div className="space-y-1 min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent)] tabular-nums">
                  {seasonMeta.title} · {seasonMeta.pages} · Bacaan{' '}
                  {String(currentIndex + 1).padStart(2, '0')} dari{' '}
                  {seasonItems.length}
                </p>
                <div className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
                  <h2 className="font-display font-bold text-xl sm:text-[22px] tracking-[-0.02em] text-[var(--color-primary)]">
                    Muthola'ah Nomor {currentItem.numberLabel}
                  </h2>
                  <span
                    dir="rtl"
                    lang="ar"
                    className="font-arabic-ui text-[15px] font-medium text-[var(--color-accent)]"
                  >
                    {currentItem.title
                      ? `${currentItem.title} · رَقْمُ ${toArabicIndicNumerals(
                          currentItem.numberLabel
                        )}`
                      : `المُطَالَعَةُ رَقْمُ ${toArabicIndicNumerals(
                          currentItem.numberLabel
                        )}`}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => toggleCompleted(currentItem.id)}
                aria-pressed={isCurrentCompleted}
                className={`h-10 px-4 text-xs sm:text-[13px] font-semibold border transition-colors cursor-pointer inline-flex items-center justify-center gap-2 shrink-0 whitespace-nowrap ${
                  isCurrentCompleted
                    ? 'bg-[var(--color-success-soft)] text-[var(--color-success)] border-[var(--color-success)]/50 hover:border-[var(--color-success)]'
                    : 'bg-[var(--color-card)] text-[var(--color-primary)] border-[var(--color-strong)] hover:bg-[var(--color-elevated)] hover:border-[var(--color-navy)]'
                }`}
              >
                <Check className="w-4 h-4 shrink-0" />
                <span>
                  {isCurrentCompleted ? 'Sudah Selesai' : 'Tandai Selesai'}
                </span>
              </button>
            </div>

            {/* Band 2: Reading Studio Control Bar (Zero Layout Shift & Accessible Touch Targets) */}
            <div className="px-4 sm:px-8 py-3 bg-[var(--color-canvas)] border-b border-[var(--color-rule)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              {/* Left Group: Harokat Mode + Contextual Shuffle */}
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs font-semibold text-[var(--color-secondary)] shrink-0">
                  Harokat:
                </span>
                <div
                  role="group"
                  aria-label="Mode tampilan harokat"
                  className="inline-flex border border-[var(--color-rule)] bg-[var(--color-card)] divide-x divide-[var(--color-rule)]"
                >
                  {(
                    [
                      { level: 100 as HarakatLevel, short: '100%', full: '100% Penuh' },
                      { level: 50 as HarakatLevel, short: '50%', full: '50% Sebagian' },
                      { level: 0 as HarakatLevel, short: '0%', full: '0% Gundul' }
                    ] as const
                  ).map(({ level, short, full }) => {
                    const active = harakatLevel === level;
                    return (
                      <button
                        key={level}
                        type="button"
                        aria-pressed={active}
                        onClick={() => handleSelectHarakatLevel(level)}
                        className={`h-9 px-3 sm:px-3.5 text-xs font-semibold tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'atelier-btn-accent font-bold'
                            : 'text-[var(--color-secondary)] hover:bg-[var(--color-elevated)] hover:text-[var(--color-primary)]'
                        }`}
                      >
                        <span className="sm:hidden">{short}</span>
                        <span className="hidden sm:inline">{full}</span>
                      </button>
                    );
                  })}
                </div>

                {harakatLevel === 50 && (
                  <button
                    type="button"
                    onClick={() => {
                      setShuffleSeed((s) => s + 1);
                      setWordHarakatOverrides({});
                    }}
                    className="h-9 px-3 border border-[var(--color-strong)] bg-[var(--color-card)] hover:bg-[var(--color-accent-soft)] text-xs font-semibold text-[var(--color-accent)] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    title="Acak ulang kata yang digundulkan"
                  >
                    <Shuffle className="w-3.5 h-3.5 shrink-0" />
                    <span>Acak</span>
                  </button>
                )}
              </div>

              {/* Right Group: Arabic Font Size Stepper (Always Labeled) */}
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-semibold text-[var(--color-secondary)] shrink-0">
                  <span className="sm:hidden">Ukuran:</span>
                  <span className="hidden sm:inline">Ukuran Teks:</span>
                </span>
                <div
                  role="group"
                  aria-label="Ukuran teks Arab"
                  className="inline-flex border border-[var(--color-rule)] bg-[var(--color-card)] divide-x divide-[var(--color-rule)]"
                >
                  {(
                    [
                      { key: 'md' as ArabicFontSize, label: 'A-', title: 'Ukuran sedang' },
                      { key: 'lg' as ArabicFontSize, label: 'A', title: 'Ukuran standar' },
                      { key: 'xl' as ArabicFontSize, label: 'A+', title: 'Ukuran besar' }
                    ] as const
                  ).map(({ key, label, title }) => {
                    const active = fontSize === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        title={title}
                        aria-pressed={active}
                        onClick={() => setFontSize(key)}
                        className={`h-9 w-10 text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--color-navy-soft)] text-[var(--color-navy)] font-bold'
                            : 'text-[var(--color-secondary)] hover:bg-[var(--color-elevated)] hover:text-[var(--color-primary)]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Band 3: Instruction Callout & Classical Manuscript Arabic Stage */}
            <div className="px-4 sm:px-8 py-5 sm:py-6 space-y-4 sm:space-y-5">
              {/* Quiet Hairline Instruction Note */}
              <div className="border-l-2 border-[var(--color-ochre-display)] pl-3.5 py-0.5 space-y-0.5">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-accent)]">
                  Petunjuk Bacaan
                </p>
                <p className="text-[13px] sm:text-sm text-[var(--color-secondary)] leading-relaxed">
                  {currentItem.instruction}
                </p>
              </div>

              {/* Classical Amiri Manuscript Stage */}
              <div className="bg-[var(--color-canvas)] border border-[var(--color-rule)] px-4 py-7 sm:px-10 sm:py-9 space-y-5">
                <div
                  aria-hidden="true"
                  className="w-12 h-[2px] bg-[var(--color-ochre-display)] mx-auto"
                />

                <div
                  dir="rtl"
                  lang="ar"
                  className={`font-arabic ${ARABIC_SIZE_CLASSES[fontSize]} text-[var(--color-primary)] whitespace-pre-line ${
                    isLongPassage
                      ? 'text-right max-w-[40ch] mx-auto'
                      : 'text-center'
                  }`}
                >
                  {arabicTokens.map((tok, idx) => {
                    const isArabicWord =
                      tok && !/^\s+$/.test(tok) && /[\u0600-\u06FF]/.test(tok);
                    if (!isArabicWord) {
                      return <React.Fragment key={idx}>{tok}</React.Fragment>;
                    }
                    const isOverridden = wordHarakatOverrides[idx] !== undefined;
                    const wordState = wordHarakatOverrides[idx] ?? baseWordState;
                    const displayWord =
                      wordState === 'full'
                        ? tok
                        : wordState === 'partial'
                        ? partialWordVariants.get(idx) ?? tok
                        : stripArabicHarakat(tok);
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => toggleWordHarakat(idx)}
                        title={
                          wordState === 'full'
                            ? 'Ketuk untuk menyembunyikan harokat kata ini'
                            : 'Ketuk untuk menampilkan harokat kata ini'
                        }
                        className={`inline bg-transparent border-0 font-inherit px-1 py-0.5 transition-colors cursor-pointer hover:bg-[var(--color-accent-soft)] hover:text-[var(--color-accent)] ${
                          isOverridden
                            ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                            : 'text-[var(--color-primary)]'
                        }`}
                      >
                        {displayWord}
                      </button>
                    );
                  })}
                </div>

                <div className="pt-1 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-[var(--color-secondary)] text-center">
                  <span>
                    {harakatLevel === 0
                      ? 'Mode gundul (0%) aktif — ketuk kata tertentu untuk mengintip harokatnya.'
                      : harakatLevel === 50
                      ? 'Mode sebagian (50%) aktif — ketuk kata mana saja untuk mengubah harokatnya.'
                      : 'Ketuk kata mana saja untuk menyembunyikan atau mengintip harokatnya.'}
                  </span>
                  {hasWordOverrides && (
                    <button
                      type="button"
                      onClick={() => setWordHarakatOverrides({})}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-accent)] hover:underline cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                      <span>Reset {overrideCount} kata diubah</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Band 4: Translation Toggle & Editorial Drawer */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setShowTranslation((v) => !v)}
                    aria-expanded={showTranslation}
                    className={`h-10 px-4 text-xs sm:text-[13px] font-semibold border transition-colors cursor-pointer inline-flex items-center gap-2 ${
                      showTranslation
                        ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                        : 'border-[var(--color-strong)] bg-[var(--color-card)] text-[var(--color-primary)] hover:bg-[var(--color-elevated)]'
                    }`}
                  >
                    <Languages className="w-4 h-4 shrink-0" />
                    <span>
                      {showTranslation ? 'Tutup Terjemahan' : 'Buka Terjemahan'}
                    </span>
                  </button>

                  <p className="hidden md:block text-xs text-[var(--color-muted)]">
                    Pintasan keyboard: panah ← / → untuk berpindah nomor
                  </p>
                </div>

                {showTranslation && (
                  <div className="bg-[var(--color-canvas)] border border-[var(--color-rule)] border-l-[3px] border-l-[var(--color-navy)] p-4 sm:p-5 space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                      Terjemahan Bahasa Indonesia
                    </p>
                    <p className="text-sm sm:text-[15px] text-[var(--color-primary)] leading-[1.75] whitespace-pre-line max-w-[68ch]">
                      {currentItem.translation}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Band 5: Balanced Pagination Footer */}
            <div className="px-4 sm:px-8 py-4 border-t border-[var(--color-rule)] bg-[var(--color-canvas)] flex items-center justify-between gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => goToIndex(currentIndex - 1)}
                disabled={currentIndex === 0}
                aria-label="Nomor sebelumnya"
                className="inline-flex items-center justify-center gap-2 h-10 px-3.5 sm:px-4 text-xs sm:text-[13px] font-semibold border border-[var(--color-strong)] bg-[var(--color-card)] text-[var(--color-primary)] hover:bg-[var(--color-elevated)] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Sebelumnya</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIndexFilter('all');
                  setShowNumberGrid(true);
                }}
                aria-expanded={showNumberGrid}
                className={`inline-flex items-center justify-center gap-2 h-10 px-3.5 sm:px-4 text-xs sm:text-[13px] font-semibold border transition-colors cursor-pointer tabular-nums whitespace-nowrap ${
                  showNumberGrid
                    ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                    : 'border-[var(--color-strong)] bg-[var(--color-card)] text-[var(--color-primary)] hover:bg-[var(--color-elevated)]'
                }`}
              >
                <Grid className="w-3.5 h-3.5 shrink-0" />
                <span>
                  Indeks ({currentIndex + 1}/{seasonItems.length})
                </span>
              </button>

              <button
                type="button"
                onClick={() => goToIndex(currentIndex + 1)}
                disabled={currentIndex >= seasonItems.length - 1}
                aria-label="Nomor selanjutnya"
                className="atelier-btn-accent inline-flex items-center justify-center gap-2 h-10 px-4 sm:px-5 text-xs sm:text-[13px] font-semibold disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
              >
                <span className="hidden sm:inline">Selanjutnya</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </article>
        )}
      </div>

      {/* In-View Architectural Indeks Nomor Dialog (Never Hidden Below Fold) */}
      {showNumberGrid && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55"
          role="dialog"
          aria-modal="true"
          aria-label={`Daftar Nomor ${seasonMeta.title}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowNumberGrid(false);
          }}
        >
          <div className="w-full max-w-2xl max-h-[85vh] bg-[var(--color-card)] border border-[var(--color-strong)] border-t-[3px] border-t-[var(--color-navy)] flex flex-col overflow-hidden">
            {/* Dialog Header */}
            <div className="px-5 sm:px-6 py-4 border-b border-[var(--color-rule)] flex items-start justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                  Indeks Bacaan · {seasonMeta.pages}
                </p>
                <h3 className="font-display font-bold text-base sm:text-lg text-[var(--color-primary)]">
                  {seasonMeta.title} — {seasonMeta.subtitle}
                </h3>
                <p className="text-xs text-[var(--color-secondary)] tabular-nums">
                  Selesai:{' '}
                  <strong className="text-[var(--color-primary)]">
                    {seasonCompletedCount}/{seasonItems.length}
                  </strong>{' '}
                  bacaan
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNumberGrid(false)}
                aria-label="Tutup indeks nomor"
                className="w-9 h-9 border border-[var(--color-rule)] hover:border-[var(--color-strong)] bg-[var(--color-canvas)] flex items-center justify-center text-[var(--color-primary)] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Filter Hairline Tabs */}
            <div className="px-5 sm:px-6 bg-[var(--color-canvas)] border-b border-[var(--color-rule)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-5">
                {(
                  [
                    {
                      key: 'all' as IndexFilter,
                      label: `Semua (${seasonItems.length})`
                    },
                    {
                      key: 'pending' as IndexFilter,
                      label: `Belum (${seasonItems.length - seasonCompletedCount})`
                    },
                    {
                      key: 'done' as IndexFilter,
                      label: `Selesai (${seasonCompletedCount})`
                    }
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setIndexFilter(tab.key)}
                    className={`py-3 text-xs font-semibold border-b-2 transition-colors cursor-pointer tabular-nums whitespace-nowrap ${
                      indexFilter === tab.key
                        ? 'border-[var(--color-accent)] text-[var(--color-primary)] font-bold'
                        : 'border-transparent text-[var(--color-secondary)] hover:text-[var(--color-primary)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Scrollable Number Tile Grid */}
            <div className="p-5 sm:p-6 overflow-y-auto flex-1">
              {filteredModalItems.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <BookOpen className="w-6 h-6 mx-auto text-[var(--color-muted)]" />
                  <p className="text-sm font-semibold text-[var(--color-primary)]">
                    Tidak ada bacaan pada filter ini
                  </p>
                  <p className="text-xs text-[var(--color-secondary)]">
                    Pilih tab "Semua" untuk melihat seluruh nomor pada{' '}
                    {seasonMeta.title}.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2">
                  {filteredModalItems.map(({ item, idx, isDone }) => {
                    const isCurrent = idx === currentIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          goToIndex(idx);
                          setShowNumberGrid(false);
                        }}
                        className={`h-10 text-xs font-bold tabular-nums border transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                          isCurrent
                            ? 'atelier-btn-accent border-transparent'
                            : isDone
                            ? 'bg-[var(--color-success-soft)] text-[var(--color-success)] border-[var(--color-success)]/45 hover:border-[var(--color-success)]'
                            : 'bg-[var(--color-canvas)] text-[var(--color-primary)] border-[var(--color-rule)] hover:border-[var(--color-strong)]'
                        }`}
                      >
                        <span>{item.numberLabel}</span>
                        {isDone && !isCurrent && (
                          <Check className="w-3 h-3 shrink-0" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Dialog Footer: Legend + Optional Reset */}
            <div className="px-5 sm:px-6 py-3.5 bg-[var(--color-canvas)] border-t border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-4 text-[var(--color-secondary)]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 atelier-btn-accent inline-block" />
                  <span>Aktif</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 bg-[var(--color-success-soft)] border border-[var(--color-success)]/60 inline-block" />
                  <span>Selesai</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 bg-[var(--color-card)] border border-[var(--color-rule)] inline-block" />
                  <span>Belum</span>
                </span>
              </div>

              {seasonCompletedCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const seasonIds = new Set(seasonItems.map((i) => i.id));
                    updateCompletedIds((prev) =>
                      prev.filter((id) => !seasonIds.has(id))
                    );
                  }}
                  className="inline-flex items-center gap-1.5 h-8 px-2.5 text-xs font-semibold text-[var(--color-danger)] hover:bg-[var(--color-danger-soft)] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                  <span>Reset Selesai Season Ini</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </StudentAppShell>
  );
}
