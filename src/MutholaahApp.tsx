import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Cloud,
  CloudOff,
  Grid,
  HelpCircle,
  Languages,
  Loader2,
  RotateCcw,
  Shuffle
} from 'lucide-react';
import {
  MUTHOLAAH_LEVEL_1_ITEMS,
  MUTHOLAAH_SEASONS,
  MutholaahItem
} from './data/mutolaahLevel1';
import { getActiveStudentSession } from './utils/studentAccountStore';
import { StudentAppShell } from './components/StudentAppShell';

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

const ARABIC_SIZE_CLASSES: Record<ArabicFontSize, string> = {
  md: 'text-2xl sm:text-[1.9rem]',
  lg: 'text-3xl sm:text-[2.35rem]',
  xl: 'text-3xl sm:text-[2.8rem]'
};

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
  const [showTasks, setShowTasks] = useState<boolean>(false);
  const [fontSize, setFontSize] = useState<ArabicFontSize>('lg');

  const seasonItems = useMemo(
    () =>
      MUTHOLAAH_LEVEL_1_ITEMS.filter((item) => item.season === activeSeason),
    [activeSeason]
  );

  const currentIndex = Math.min(
    Math.max(0, seasonIndices[activeSeason] ?? 0),
    Math.max(0, seasonItems.length - 1)
  );

  const currentItem: MutholaahItem | undefined = seasonItems[currentIndex];
  const seasonMeta = MUTHOLAAH_SEASONS.find((s) => s.season === activeSeason)!;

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
          headers: { 'Content-Type': 'application/json' },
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
    let cancelled = false;
    async function loadFromDatabase() {
      setDbSyncStatus('loading');
      try {
        const res = await fetch(`${MUTHOLAAH_API_URL}&_t=${Date.now()}`, {
          cache: 'no-store'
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
  }, [progressOwnerKey, syncCompletedToDatabase]);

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

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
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
  });

  const goToIndex = (index: number) => {
    if (index < 0 || index >= seasonItems.length) return;
    setSeasonIndices((prev) => ({
      ...prev,
      [activeSeason]: index
    }));
  };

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
  const totalCompletedCount = completedIds.length;
  const totalItemsCount = MUTHOLAAH_LEVEL_1_ITEMS.length;
  const overallProgressPercent = Math.round(
    (totalCompletedCount / totalItemsCount) * 100
  );
  const isCurrentCompleted = currentItem
    ? completedIds.includes(currentItem.id)
    : false;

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

  const hasWordOverrides = Object.keys(wordHarakatOverrides).length > 0;

  return (
    <StudentAppShell
      activePage="mutolaah"
      pageTitle="Muthola'ah Bahasa Arab — Level 1"
      pageSubtitle={`${seasonMeta.title} · ${seasonMeta.pages} (${seasonCompletedCount}/${seasonItems.length} selesai)`}
      headerRight={
        <div className="flex items-center gap-3 text-xs">
          <span
            className={`inline-flex items-center gap-1.5 font-medium ${
              dbSyncStatus === 'error'
                ? 'text-[var(--color-warning)]'
                : dbSyncStatus === 'saving' || dbSyncStatus === 'loading'
                ? 'text-[var(--color-muted)]'
                : 'text-[var(--color-success)]'
            }`}
            title={
              dbSyncStatus === 'error'
                ? 'Tersimpan sementara di browser'
                : 'Tersinkronisasi dengan database server'
            }
          >
            {dbSyncStatus === 'loading' || dbSyncStatus === 'saving' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : dbSyncStatus === 'error' ? (
              <CloudOff className="w-3.5 h-3.5" />
            ) : (
              <Cloud className="w-3.5 h-3.5" />
            )}
            <span className="hidden md:inline">
              {dbSyncStatus === 'loading'
                ? 'Memuat DB'
                : dbSyncStatus === 'saving'
                ? 'Menyimpan'
                : dbSyncStatus === 'error'
                ? 'Lokal'
                : 'Tersimpan DB'}
            </span>
          </span>

          <span
            aria-hidden="true"
            className="hidden sm:inline-block w-px h-4 bg-[var(--color-rule)]"
          />

          <button
            type="button"
            onClick={() => setShowTasks((v) => !v)}
            className={`hidden sm:inline-flex items-center gap-1.5 font-semibold transition-colors cursor-pointer ${
              showTasks
                ? 'text-[var(--color-accent)]'
                : 'text-[var(--color-secondary)] hover:text-[var(--color-primary)]'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Panduan</span>
          </button>
        </div>
      }
    >
      {/* Flat Hairline Season Tabs & Progress Bar (Zero Pill Soup) */}
      <div className="bg-[var(--color-card)] border-b border-[var(--color-rule)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            {MUTHOLAAH_SEASONS.map((s) => {
              const isActive = activeSeason === s.season;
              const sItems = MUTHOLAAH_LEVEL_1_ITEMS.filter(
                (i) => i.season === s.season
              );
              const sDone = sItems.filter((i) =>
                completedIds.includes(i.id)
              ).length;
              return (
                <button
                  key={s.season}
                  type="button"
                  onClick={() => setActiveSeason(s.season)}
                  className={`py-3.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
                    isActive
                      ? 'border-[var(--color-accent)] text-[var(--color-primary)]'
                      : 'border-transparent text-[var(--color-muted)] hover:text-[var(--color-primary)]'
                  }`}
                >
                  <span>{s.title}</span>
                  <span className="tabular-nums text-[11px] text-[var(--color-muted)]">
                    {sDone}/{sItems.length}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 py-2 text-xs text-[var(--color-muted)] tabular-nums">
            <span>
              Total:{' '}
              <strong className="text-[var(--color-primary)]">
                {totalCompletedCount}/{totalItemsCount}
              </strong>{' '}
              ({overallProgressPercent}%)
            </span>
            <div className="hidden sm:block w-24 h-1 bg-[var(--color-rule)] overflow-hidden">
              <div
                className="h-full bg-[var(--color-accent)] transition-all duration-300"
                style={{ width: `${overallProgressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Architectural Reading Folio */}
      <div className="max-w-5xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6">
        {/* Collapsible Panduan */}
        {showTasks && (
          <section className="border-l-2 border-[var(--color-accent)] border-y border-r border-y-[var(--color-rule)] border-r-[var(--color-rule)] bg-[var(--color-card)] p-5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display font-bold text-base text-[var(--color-primary)]">
                  {seasonMeta.title} — {seasonMeta.subtitle} ({seasonMeta.pages}
                  )
                </h2>
                <p className="text-xs sm:text-sm text-[var(--color-secondary)] mt-1 leading-relaxed">
                  {seasonMeta.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowTasks(false)}
                className="text-xs font-semibold text-[var(--color-muted)] hover:text-[var(--color-primary)] cursor-pointer"
              >
                Tutup
              </button>
            </div>
            <ol className="list-decimal list-inside pt-3 border-t border-[var(--color-rule)] space-y-1.5 text-xs sm:text-sm text-[var(--color-secondary)]">
              {seasonMeta.tasks.map((task, idx) => (
                <li key={idx} className="leading-relaxed">
                  {task}
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Sharjah Atelier Reading Sheet (0px Sharp Frame) */}
        {currentItem && (
          <article className="bg-[var(--color-card)] border border-[var(--color-rule)]">
            {/* Editorial Control Bar (No Pill Soup!) */}
            <div className="px-5 sm:px-8 py-4 border-b border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-baseline gap-3">
                <span className="font-display font-bold text-sm uppercase tracking-[0.12em] text-[var(--color-accent)] tabular-nums">
                  Nomor {currentItem.numberLabel}
                </span>
                <span className="text-xs text-[var(--color-muted)] tabular-nums">
                  {currentIndex + 1} / {seasonItems.length}
                </span>
              </div>

              {/* Clean Hairline-Separated Reading Controls */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                {/* Harokat Switch */}
                <div className="flex items-center gap-2">
                  <span className="text-[var(--color-muted)] font-medium">
                    Harokat:
                  </span>
                  <div className="flex items-center gap-2">
                    {([100, 50, 0] as HarakatLevel[]).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => handleSelectHarakatLevel(lvl)}
                        className={`pb-0.5 tabular-nums transition-colors cursor-pointer border-b-2 ${
                          harakatLevel === lvl
                            ? 'border-[var(--color-accent)] text-[var(--color-accent)] font-bold'
                            : 'border-transparent text-[var(--color-secondary)] hover:text-[var(--color-primary)] font-medium'
                        }`}
                      >
                        {lvl}%
                      </button>
                    ))}
                  </div>
                  {harakatLevel === 50 && (
                    <button
                      type="button"
                      onClick={() => {
                        setShuffleSeed((s) => s + 1);
                        setWordHarakatOverrides({});
                      }}
                      className="ml-1 inline-flex items-center gap-1 text-[var(--color-accent)] hover:underline font-semibold cursor-pointer"
                      title="Acak ulang kata yang digundulkan"
                    >
                      <Shuffle className="w-3 h-3" />
                      <span>Acak</span>
                    </button>
                  )}
                </div>

                <span
                  aria-hidden="true"
                  className="hidden sm:inline-block w-px h-4 bg-[var(--color-rule)]"
                />

                {/* Font Size Switch */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[var(--color-muted)] font-medium hidden md:inline">
                    Ukuran:
                  </span>
                  {(['md', 'lg', 'xl'] as ArabicFontSize[]).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setFontSize(sz)}
                      className={`px-1.5 py-0.5 transition-colors cursor-pointer ${
                        fontSize === sz
                          ? 'text-[var(--color-primary)] font-bold underline decoration-2 decoration-[var(--color-accent)] underline-offset-4'
                          : 'text-[var(--color-muted)] hover:text-[var(--color-primary)] font-medium'
                      }`}
                    >
                      {sz === 'md' ? 'A-' : sz === 'lg' ? 'A' : 'A+'}
                    </button>
                  ))}
                </div>

                <span
                  aria-hidden="true"
                  className="hidden sm:inline-block w-px h-4 bg-[var(--color-rule)]"
                />

                {/* Mark Completed Action */}
                <button
                  type="button"
                  onClick={() => toggleCompleted(currentItem.id)}
                  className={`inline-flex items-center gap-1.5 font-semibold transition-colors cursor-pointer ${
                    isCurrentCompleted
                      ? 'text-[var(--color-success)]'
                      : 'text-[var(--color-secondary)] hover:text-[var(--color-primary)]'
                  }`}
                >
                  <Check
                    className={`w-3.5 h-3.5 ${
                      isCurrentCompleted ? 'opacity-100' : 'opacity-40'
                    }`}
                  />
                  <span>{isCurrentCompleted ? 'Selesai' : 'Tandai Selesai'}</span>
                </button>
              </div>
            </div>

            {/* Quiet Hairline Instruction Note */}
            <div className="px-5 sm:px-8 pt-6">
              <p className="border-l-2 border-[var(--color-accent)] pl-3.5 text-xs sm:text-sm text-[var(--color-secondary)] leading-relaxed">
                <strong className="font-semibold text-[var(--color-primary)] mr-1.5">
                  Petunjuk:
                </strong>
                {currentItem.instruction}
              </p>
            </div>

            {/* Classical Amiri Arabic Reading Folio */}
            <div className="px-5 sm:px-8 py-6 sm:py-8">
              <div
                dir="rtl"
                lang="ar"
                className={`font-arabic ${ARABIC_SIZE_CLASSES[fontSize]} text-[var(--color-primary)] bg-[var(--color-elevated)] border border-[var(--color-rule)] px-6 py-10 sm:px-12 sm:py-14 whitespace-pre-line text-center leading-[2.2]`}
              >
                {arabicTokens.map((tok, idx) => {
                  const isArabicWord =
                    tok && !/^\s+$/.test(tok) && /[\u0600-\u06FF]/.test(tok);
                  if (!isArabicWord) {
                    return <React.Fragment key={idx}>{tok}</React.Fragment>;
                  }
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
                          ? 'Klik untuk sembunyikan harokat kata ini'
                          : 'Klik untuk tampilkan harokat kata ini'
                      }
                      className={`inline bg-transparent border-0 p-0 font-inherit text-[var(--color-primary)] px-0.5 transition-colors cursor-pointer hover:text-[var(--color-accent)] ${
                        wordState === 'none'
                          ? 'underline decoration-dotted decoration-[var(--color-strong)] underline-offset-8'
                          : ''
                      }`}
                    >
                      {displayWord}
                    </button>
                  );
                })}
              </div>

              <p className="mt-3 text-center text-[11px] text-[var(--color-muted)]">
                {harakatLevel === 0
                  ? 'Mode gundul (0%) aktif — klik kata tertentu untuk menampilkan harokatnya.'
                  : harakatLevel === 50
                  ? 'Mode sebagian (50%) aktif — klik kata mana saja untuk mengubah harokatnya.'
                  : 'Klik kata mana saja untuk menyembunyikan harokat pada kata tersebut.'}
              </p>
            </div>

            {/* Translation Toggle & Editorial Drawer */}
            <div className="px-5 sm:px-8 pb-7 space-y-4">
              <button
                type="button"
                onClick={() => setShowTranslation((v) => !v)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border transition-colors cursor-pointer ${
                  showTranslation
                    ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                    : 'border-[var(--color-strong)] bg-[var(--color-card)] text-[var(--color-primary)] hover:bg-[var(--color-elevated)]'
                }`}
              >
                <Languages className="w-4 h-4" />
                <span>
                  {showTranslation ? 'Tutup Terjemahan' : 'Buka Terjemahan'}
                </span>
              </button>

              {showTranslation && (
                <div className="border-l-2 border-[var(--color-primary)] bg-[var(--color-canvas)] border-y border-r border-y-[var(--color-rule)] border-r-[var(--color-rule)] p-5 text-sm sm:text-[15px] text-[var(--color-primary)] leading-relaxed whitespace-pre-line">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-muted)] mb-2">
                    Terjemahan Bahasa Indonesia
                  </p>
                  {currentItem.translation}
                </div>
              )}
            </div>

            {/* Bottom Pagination Footer */}
            <div className="px-5 sm:px-8 py-4 border-t border-[var(--color-rule)] bg-[var(--color-canvas)] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => goToIndex(currentIndex - 1)}
                disabled={currentIndex === 0}
                className="inline-flex items-center gap-2 h-10 px-4 text-xs font-semibold border border-[var(--color-strong)] bg-[var(--color-card)] text-[var(--color-primary)] hover:bg-[var(--color-elevated)] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sebelumnya</span>
              </button>

              <button
                type="button"
                onClick={() => setShowNumberGrid((v) => !v)}
                className={`inline-flex items-center gap-2 h-10 px-4 text-xs font-semibold border transition-colors cursor-pointer tabular-nums ${
                  showNumberGrid
                    ? 'atelier-btn-obsidian border-transparent'
                    : 'border-[var(--color-rule)] bg-[var(--color-card)] text-[var(--color-primary)] hover:border-[var(--color-strong)]'
                }`}
              >
                <Grid className="w-3.5 h-3.5" />
                <span>
                  Indeks Nomor ({currentIndex + 1}/{seasonItems.length})
                </span>
              </button>

              <button
                type="button"
                onClick={() => goToIndex(currentIndex + 1)}
                disabled={currentIndex >= seasonItems.length - 1}
                className="atelier-btn-obsidian inline-flex items-center gap-2 h-10 px-5 text-xs font-semibold disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <span className="hidden sm:inline">Selanjutnya</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </article>
        )}

        {/* Quick Index Grid */}
        {showNumberGrid && (
          <section className="bg-[var(--color-card)] border border-[var(--color-rule)] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--color-rule)]">
              <h3 className="font-display font-bold text-sm text-[var(--color-primary)]">
                Daftar Nomor — {seasonMeta.title} ({seasonItems.length} Materi)
              </h3>
              {seasonCompletedCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const seasonIds = new Set(seasonItems.map((i) => i.id));
                    updateCompletedIds((prev) =>
                      prev.filter((id) => !seasonIds.has(id))
                    );
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-muted)] hover:text-[var(--color-danger)] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset Selesai Season Ini</span>
                </button>
              )}
            </div>
            <div className="grid grid-cols-5 sm:grid-cols-9 md:grid-cols-11 gap-1.5">
              {seasonItems.map((item, idx) => {
                const isCurrent = idx === currentIndex;
                const isDone = completedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      goToIndex(idx);
                      setShowNumberGrid(false);
                    }}
                    className={`relative h-10 text-xs font-bold tabular-nums border transition-colors cursor-pointer flex items-center justify-center ${
                      isCurrent
                        ? 'atelier-btn-obsidian border-transparent'
                        : isDone
                        ? 'bg-[var(--color-success-soft)] text-[var(--color-success)] border-[var(--color-success)]/40'
                        : 'bg-[var(--color-canvas)] text-[var(--color-primary)] border-[var(--color-rule)] hover:border-[var(--color-primary)]'
                    }`}
                  >
                    {item.numberLabel}
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {hasWordOverrides && (
        <button
          type="button"
          onClick={() => setWordHarakatOverrides({})}
          title="Reset pilihan kata"
          aria-label="Reset pilihan kata"
          className="fixed bottom-20 right-4 lg:bottom-6 lg:right-8 z-40 atelier-btn-accent inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 shrink-0" />
          <span>Reset pilihan kata</span>
        </button>
      )}
    </StudentAppShell>
  );
}
