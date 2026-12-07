/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  PROGRAM_TRACKS,
  CLASS_SCHEDULES,
  INITIAL_REGISTRATIONS,
  LEVEL_1_MATERI_TABLE,
  HERO_IMAGE_PATH,
  ProgramTrack,
  ClassSchedule,
  RegistrationRecord,
  formatIDR,
  applyRegistrationOpenOverrides,
  applyScheduleStartDateOverrides,
  saveProgramRegistrationOpenState,
  saveProgramAngkatanState,
  saveProgramStartDate,
  saveProgramFullState,
  saveScheduleOverride,
  deleteScheduleOverride,
  syncProgramStatesFromServer,
  isScheduleRegistrationOpen,
  isProgramHasAnyOpenSchedule
} from './data/arabicAcademyData';
import { RegistrationWorkspace } from './components/RegistrationWorkspace';
import { SuperAdminPanel } from './components/SuperAdminPanel';
import { BrandLogo } from './components/BrandLogo';
import { ThemeToggle } from './components/ThemeToggle';
import { CpanelDbConfig } from './utils/cpanelSqlGenerator';
import {
  cleanupStudentAccountAfterRegistrationDelete,
  fetchServerRegistrations
} from './utils/studentAccountStore';
import {
  db,
  auth,
  googleProvider,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  collection,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User,
  isUserSuperAdmin,
  testFirestoreConnection,
  handleFirestoreError,
  OperationType,
  programToFirestoreDoc,
  firestoreDocToProgram,
  scheduleToFirestoreDoc,
  firestoreDocToSchedule,
  registrationToPrivateFirestoreDoc,
  registrationToPublicStatusDoc,
  firestoreDocToRegistration
} from './firebase';
import {
  ArrowRight,
  BookOpen,
  ShieldCheck,
  Calendar
} from 'lucide-react';

const STORAGE_KEY = 'tadribul_lughah_registrations_v3';
const CPANEL_CONFIG_KEY = 'tadribul_lughah_cpanel_sql_config_v1';

export type PageRoute =
  | 'beranda'
  | 'kurikulum'
  | 'jadwal'
  | 'pendaftaran'
  | 'superadmin';

function parseHashToPage(hash: string): PageRoute {
  const cleaned = hash.replace(/^#\/?/, '').toLowerCase();
  if (cleaned === 'kurikulum' || cleaned === 'program-studi') return 'kurikulum';
  if (cleaned === 'jadwal' || cleaned === 'jadwal-biaya') return 'jadwal';
  if (cleaned === 'pendaftaran' || cleaned === 'formulir-pendaftaran' || cleaned === 'cek-status')
    return 'pendaftaran';
  if (cleaned === 'superadmin' || cleaned === 'admin') return 'superadmin';
  return 'beranda';
}

export default function App() {
  // Multi-Page Navigation State synced with URL Hash
  const [activePage, setActivePage] = useState<PageRoute>(() =>
    parseHashToPage(window.location.hash)
  );

  useEffect(() => {
    const onHashChange = () => {
      setActivePage(parseHashToPage(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Listen to program registration open / close (ON / OFF) state changes across tabs & cPanel server
  useEffect(() => {
    const sync = () => {
      syncProgramStatesFromServer().catch(() => {});
    };

    sync();

    const reloadOverrides = () => {
      setPrograms((prev) => applyRegistrationOpenOverrides(prev));
      setSchedules((prev) => applyScheduleStartDateOverrides(prev));
    };

    window.addEventListener('program-open-updated', reloadOverrides);
    window.addEventListener('storage', reloadOverrides);
    window.addEventListener('focus', sync);
    document.addEventListener('visibilitychange', sync);

    const interval = setInterval(sync, 6000);

    return () => {
      window.removeEventListener('program-open-updated', reloadOverrides);
      window.removeEventListener('storage', reloadOverrides);
      window.removeEventListener('focus', sync);
      document.removeEventListener('visibilitychange', sync);
      clearInterval(interval);
    };
  }, []);

  const navigateToPage = (page: PageRoute) => {
    setActivePage(page);
    try {
      window.location.hash = `/${page}`;
    } catch {
      // Ignore hash restrictions in sandboxed environments
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Dynamic Firestore-Backed State (with immediate fallback to defaults)
  const [programs, setPrograms] = useState<ProgramTrack[]>(() =>
    applyRegistrationOpenOverrides(PROGRAM_TRACKS)
  );
  const [schedules, setSchedules] = useState<ClassSchedule[]>(() =>
    applyScheduleStartDateOverrides(CLASS_SCHEDULES)
  );
  const [publicRegistrations, setPublicRegistrations] = useState<
    RegistrationRecord[]
  >(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fallback to initial registrations
    }
    return INITIAL_REGISTRATIONS;
  });
  const [privateRegistrations, setPrivateRegistrations] = useState<
    RegistrationRecord[]
  >([]);

  // Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const hasAutoSeededRef = useRef<boolean>(false);

  // cPanel MySQL Configuration State
  const [cpanelConfig, setCpanelConfig] = useState<CpanelDbConfig>(() => {
    try {
      const saved = localStorage.getItem(CPANEL_CONFIG_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Fallback
    }
    return {
      dbHost: 'localhost',
      dbName: 'cpaneluser_tadribullughah',
      dbUser: 'cpaneluser_admin',
      dbPassPlaceholder: 'GANTI_PASSWORD_MYSQL_CPANEL',
      apiEndpointUrl: ''
    };
  });

  const handleSaveCpanelConfig = (newCfg: CpanelDbConfig) => {
    setCpanelConfig(newCfg);
    try {
      localStorage.setItem(CPANEL_CONFIG_KEY, JSON.stringify(newCfg));
    } catch {
      // Ignore quota errors
    }
  };

  const syncToCpanelMySql = async (
    entity: 'program' | 'schedule' | 'registration',
    payload: unknown
  ) => {
    const endpoint = cpanelConfig.apiEndpointUrl?.trim();
    if (!endpoint) return;
    try {
      await fetch(`${endpoint}?entity=${entity}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (err) {
      console.warn('cPanel MySQL API sync notice:', err);
    }
  };

  const isSuperAdmin = isUserSuperAdmin(currentUser);

  // Interactive Filter States
  const [programCategoryFilter, setProgramCategoryFilter] = useState<
    'all' | 'nahwu' | 'shorof'
  >('all');
  const [scheduleLevelFilter, setScheduleLevelFilter] = useState<
    'all' | 'lv1' | 'lv2' | 'lv3-4'
  >('all');
  const [expandedSyllabusProgramId, setExpandedSyllabusProgramId] =
    useState<string>('tl-level-1');

  // Registration Shared State
  const [selectedProgramId, setSelectedProgramId] =
    useState<string>('tl-level-1');
  const [selectedScheduleId, setSelectedScheduleId] =
    useState<string>('sch-lv1-malam');

  // Image Error Fallbacks (Zero-Broken-Image Policy)
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  // Test Firestore connection & listen to Auth state
  useEffect(() => {
    fetchServerRegistrations()
      .then((serverRegs) => {
        if (serverRegs.length === 0) return;
        setPublicRegistrations((prev) => {
          const map = new Map<string, RegistrationRecord>();
          for (const item of prev) {
            if (item?.registrationNumber) {
              map.set(item.registrationNumber.toUpperCase(), item);
            }
          }
          for (const srv of serverRegs) {
            const key = srv.registrationNumber.toUpperCase();
            map.set(key, { ...(map.get(key) || {}), ...srv });
          }
          return Array.from(map.values());
        });
      })
      .catch(() => {});
    testFirestoreConnection();
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubAuth();
  }, []);

  // Real-time listeners for public collections: /programs, /schedules, /registrationStatuses
  useEffect(() => {
    const unsubPrograms = onSnapshot(
      collection(db, 'programs'),
      (snap) => {
        if (!snap.empty) {
          const loaded = snap.docs
            .map((d) =>
              firestoreDocToProgram(d.data() as Record<string, unknown>, d.id)
            )
            .sort((a, b) => a.levelNumber - b.levelNumber);
          setPrograms(applyRegistrationOpenOverrides(loaded));
        }
      },
      (error) => {
        console.warn('Programs listener fallback:', error.message);
      }
    );

    const unsubSchedules = onSnapshot(
      collection(db, 'schedules'),
      (snap) => {
        if (!snap.empty) {
          const loaded = snap.docs
            .map((d) =>
              firestoreDocToSchedule(d.data() as Record<string, unknown>)
            )
            .sort((a, b) => a.levelNumber - b.levelNumber);
          setSchedules(applyScheduleStartDateOverrides(loaded));
        }
      },
      (error) => {
        console.warn('Schedules listener fallback:', error.message);
      }
    );

    const unsubPublicStatuses = onSnapshot(
      collection(db, 'registrationStatuses'),
      (snap) => {
        if (!snap.empty) {
          const loaded = snap.docs.map((d) =>
            firestoreDocToRegistration(d.data() as Record<string, unknown>)
          );
          setPublicRegistrations(loaded);
        }
      },
      (error) => {
        console.warn('RegistrationStatuses listener fallback:', error.message);
      }
    );

    return () => {
      unsubPrograms();
      unsubSchedules();
      unsubPublicStatuses();
    };
  }, []);

  // Real-time listener for private PII registrations when logged in as Superadmin
  useEffect(() => {
    if (!isSuperAdmin) {
      setPrivateRegistrations([]);
      return;
    }

    const unsubPrivate = onSnapshot(
      collection(db, 'registrations'),
      (snap) => {
        if (!snap.empty) {
          const loaded = snap.docs.map((d) =>
            firestoreDocToRegistration(d.data() as Record<string, unknown>)
          );
          setPrivateRegistrations(loaded);
        } else if (!hasAutoSeededRef.current) {
          hasAutoSeededRef.current = true;
          handleSeedDefaults().catch((err) =>
            console.warn('Initial seed warning:', err)
          );
        }
      },
      (error) => {
        console.warn('Private registrations listener error:', error.message);
      }
    );

    return () => unsubPrivate();
  }, [isSuperAdmin]);

  const activeRegistrations =
    isSuperAdmin && privateRegistrations.length > 0
      ? privateRegistrations
      : publicRegistrations;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(publicRegistrations));
    } catch {
      // Ignore storage quota errors
    }
  }, [publicRegistrations]);

  // Superadmin CRUD Operations
  const handleLoginGoogle = async () => {
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  const handleSaveProgram = async (prog: ProgramTrack) => {
    saveProgramFullState(prog.id, {
      registrationOpen: prog.registrationOpen !== false,
      angkatan: prog.angkatan || 'Angkatan 1',
      startDate: prog.startDate || '19 November 2026'
    });
    setPrograms((prev) =>
      prev
        .map((p) => (p.id === prog.id ? prog : p))
        .sort((a, b) => a.levelNumber - b.levelNumber)
    );
    setSchedules((prev) =>
      prev.map((s) =>
        s.programId === prog.id || s.levelNumber === prog.levelNumber
          ? { ...s, startDate: prog.startDate || s.startDate }
          : s
      )
    );
    await syncToCpanelMySql('program', prog);
    const matchingSchedule = schedules.find(
      (s) => s.programId === prog.id || s.levelNumber === prog.levelNumber
    );
    if (matchingSchedule && prog.startDate) {
      const updatedSch = { ...matchingSchedule, startDate: prog.startDate };
      await syncToCpanelMySql('schedule', updatedSch);
    }
    const path = `programs/${prog.id}`;
    if (isUserSuperAdmin(currentUser)) {
      try {
        await setDoc(doc(db, 'programs', prog.id), programToFirestoreDoc(prog));
        if (matchingSchedule && prog.startDate) {
          const updatedSch = { ...matchingSchedule, startDate: prog.startDate };
          await setDoc(doc(db, 'schedules', updatedSch.id), scheduleToFirestoreDoc(updatedSch));
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    }
  };

  const handleSaveSchedule = async (sch: ClassSchedule) => {
    saveScheduleOverride(sch);
    setSchedules((prev) => {
      const exists = prev.some((s) => s.id === sch.id);
      const updated = exists
        ? prev.map((s) => (s.id === sch.id ? sch : s))
        : [...prev, sch];
      return applyScheduleStartDateOverrides(updated);
    });
    await syncToCpanelMySql('schedule', sch);
    const path = `schedules/${sch.id}`;
    if (isUserSuperAdmin(currentUser)) {
      try {
        await setDoc(doc(db, 'schedules', sch.id), scheduleToFirestoreDoc(sch));
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    }
  };

  const handleDeleteSchedule = async (scheduleId: string) => {
    deleteScheduleOverride(scheduleId);
    setSchedules((prev) => prev.filter((s) => s.id !== scheduleId));
    const path = `schedules/${scheduleId}`;
    if (isUserSuperAdmin(currentUser)) {
      try {
        await deleteDoc(doc(db, 'schedules', scheduleId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    }
  };

  const handleSaveRegistration = async (record: RegistrationRecord) => {
    const privatePath = `registrations/${record.registrationNumber}`;
    try {
      await setDoc(
        doc(db, 'registrations', record.registrationNumber),
        registrationToPrivateFirestoreDoc(record)
      );
      await setDoc(
        doc(db, 'registrationStatuses', record.registrationNumber),
        registrationToPublicStatusDoc(record)
      );
      await syncToCpanelMySql('registration', record);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, privatePath);
    }
  };

  const handleDeleteRegistration = async (registrationNumber: string) => {
    const deletedRecord =
      publicRegistrations.find((r) => r.registrationNumber === registrationNumber) ||
      privateRegistrations.find((r) => r.registrationNumber === registrationNumber);
    const remainingPublic = publicRegistrations.filter((r) => r.registrationNumber !== registrationNumber);
    const remainingPrivate = privateRegistrations.filter((r) => r.registrationNumber !== registrationNumber);
    const remainingAll =
      isSuperAdmin && privateRegistrations.length > 0 ? remainingPrivate : remainingPublic;

    // 1. Update React state & localStorage
    setPublicRegistrations((prev) => {
      const updated = prev.filter((r) => r.registrationNumber !== registrationNumber);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        localStorage.setItem('tl_registrations_v1', JSON.stringify(updated));
        window.dispatchEvent(new Event('storage'));
      } catch {}
      return updated;
    });
    setPrivateRegistrations((prev) =>
      prev.filter((r) => r.registrationNumber !== registrationNumber)
    );

    // 2. Remove registration from student account, or delete account completely if no other registrations left
    cleanupStudentAccountAfterRegistrationDelete(
      registrationNumber,
      deletedRecord?.email,
      remainingAll
    );

    // 3. Delete from cPanel registrations.json
    try {
      fetch(`./api.php?entity=registrations&action=delete&key=${encodeURIComponent(registrationNumber)}`, {
        method: 'POST'
      }).catch(() => {});
    } catch {}

    // 4. Delete from Firestore
    const privatePath = `registrations/${registrationNumber}`;
    try {
      await deleteDoc(doc(db, 'registrations', registrationNumber));
      await deleteDoc(doc(db, 'registrationStatuses', registrationNumber));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, privatePath);
    }
  };

  const handleSeedDefaults = async () => {
    try {
      for (const prog of PROGRAM_TRACKS) {
        await setDoc(doc(db, 'programs', prog.id), programToFirestoreDoc(prog));
      }
      for (const sch of CLASS_SCHEDULES) {
        await setDoc(
          doc(db, 'schedules', sch.id),
          scheduleToFirestoreDoc(sch)
        );
      }
      for (const rec of INITIAL_REGISTRATIONS) {
        await setDoc(
          doc(db, 'registrations', rec.registrationNumber),
          registrationToPrivateFirestoreDoc(rec)
        );
        await setDoc(
          doc(db, 'registrationStatuses', rec.registrationNumber),
          registrationToPublicStatusDoc(rec)
        );
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'seedDefaults');
    }
  };

  const handleChooseProgram = (programId: string) => {
    setSelectedProgramId(programId);
    const matchingSchedule = schedules.find((s) => s.programId === programId);
    if (matchingSchedule) {
      setSelectedScheduleId(matchingSchedule.id);
    }
    navigateToPage('pendaftaran');
  };

  const handleChooseSchedule = (scheduleId: string, programId: string) => {
    setSelectedProgramId(programId);
    setSelectedScheduleId(scheduleId);
    navigateToPage('pendaftaran');
  };

  const handleAddRegistration = async (newRecord: RegistrationRecord) => {
    setPublicRegistrations((prev) => [newRecord, ...prev]);
    try {
      await syncToCpanelMySql('registration', newRecord);
      await setDoc(
        doc(db, 'registrations', newRecord.registrationNumber),
        registrationToPrivateFirestoreDoc(newRecord)
      );
      await setDoc(
        doc(db, 'registrationStatuses', newRecord.registrationNumber),
        registrationToPublicStatusDoc(newRecord)
      );
    } catch (error) {
      console.warn('Firestore registration sync warning:', error);
    }
  };

  const filteredPrograms = programs.filter((p) =>
    programCategoryFilter === 'all' ? true : p.category === programCategoryFilter
  );

  const openSchedules = schedules
    .filter((s) =>
      isScheduleRegistrationOpen(
        s,
        programs.find((p) => p.id === s.programId)
      )
    )
    .map((s) => {
      const realCount = activeRegistrations.filter(
        (r) =>
          r.selectedScheduleId === s.id ||
          (r.selectedScheduleSummary && r.selectedScheduleSummary.includes(s.batchCode)) ||
          (!r.selectedScheduleId && r.selectedProgramId === s.programId)
      ).length;
      return { ...s, enrolled: realCount };
    });

  const filteredSchedules = openSchedules.filter((s) => {
    if (scheduleLevelFilter === 'all') return true;
    if (scheduleLevelFilter === 'lv1') return s.levelNumber === 1;
    if (scheduleLevelFilter === 'lv2') return s.levelNumber === 2;
    return s.levelNumber === 3 || s.levelNumber === 4;
  });

  const primaryProgramTuition = programs[0]?.tuitionIDR || 85000;

  const navItems: { id: PageRoute; label: string }[] = [
    { id: 'beranda', label: 'Beranda' },
    { id: 'kurikulum', label: 'Kurikulum' },
    { id: 'jadwal', label: 'Jadwal Malam' },
    { id: 'pendaftaran', label: 'Pendaftaran' }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-canvas)] text-[var(--color-text-primary)]">
      {/* Top Bar — FigCraft Page 3 Andalusia Royal Sapphire */}
      <header className="sticky top-0 z-30 bg-[var(--color-card)]/95 backdrop-blur-md border-b border-[var(--color-subtle)]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-[68px] flex items-center justify-between gap-3 sm:gap-6">
          {/* Zone 1: VectorCraft Brand Lockup */}
          <a
            href="#/beranda"
            onClick={(e) => {
              e.preventDefault();
              navigateToPage('beranda');
            }}
            className="shrink-0 focus:outline-none"
          >
            <BrandLogo size="md" />
          </a>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Navigasi Halaman Utama"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {navItems.map((item) => {
              const isCurrent = activePage === item.id;
              return (
                <a
                  key={item.id}
                  href={`#/${item.id}`}
                  aria-current={isCurrent ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateToPage(item.id);
                  }}
                  className={`transition-colors whitespace-nowrap shrink-0 underline-offset-8 ${
                    isCurrent
                      ? 'text-[var(--color-brand-primary)] font-semibold underline decoration-2 decoration-[var(--color-gold-bright)]'
                      : 'text-[var(--color-secondary)] hover:text-[var(--color-text-primary)]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Theme Switch + Portal + Primary CTA */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <div className="hidden sm:block">
              <ThemeToggle variant="pill" />
            </div>
            <div className="sm:hidden">
              <ThemeToggle variant="compact" />
            </div>
            <a
              href={isSuperAdmin ? './superadmin.html' : './login.html'}
              className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 text-xs font-semibold rounded-lg border bg-[var(--color-card)] text-[var(--color-text-primary)] border-[var(--color-strong)] hover:bg-[var(--color-elevated)] transition-colors whitespace-nowrap shrink-0"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[var(--color-brand-primary)]" />
              <span>{isSuperAdmin ? 'Panel Superadmin' : 'Portal Pelajar'}</span>
            </a>
            <button
              type="button"
              onClick={() => navigateToPage('pendaftaran')}
              className="hidden sm:inline-flex items-center px-4 py-2 text-xs font-semibold text-white bg-emerald-900 rounded-lg hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Daftar Program
            </button>
          </div>
        </div>
      </header>

      {/* Sub-Header Mobile Page Switcher + Active Page Breadcrumb (hidden on desktop Beranda) */}
      <div
        className={`bg-[var(--color-card)] border-b border-[var(--color-subtle)] ${
          activePage === 'beranda' ? 'md:hidden' : ''
        }`}
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-3">
          {/* Mobile Horizontal Page Links (visible on small viewports) */}
          <div className="flex md:hidden items-center gap-1.5 overflow-x-auto py-0.5 w-full">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateToPage(item.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-full whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activePage === item.id
                    ? 'bg-emerald-900 text-white'
                    : 'text-[var(--color-secondary)] bg-[var(--color-elevated)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Desktop Page Context Indicator */}
          <div className="hidden md:flex items-center gap-2 text-xs text-[var(--color-muted)]">
            <span>Tadribul Lughah</span>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-[var(--color-text-primary)]">
              {activePage === 'beranda' && 'Halaman Beranda'}
              {activePage === 'kurikulum' &&
                'Halaman Kurikulum Level 1–4 (Nahwu & Shorof)'}
              {activePage === 'jadwal' &&
                'Halaman Jadwal Kelas Malam Online (20.00 – 22.00 WIB)'}
              {activePage === 'pendaftaran' &&
                'Halaman Formulir Pendaftaran Online'}
              {activePage === 'superadmin' &&
                'Halaman Khusus Superadmin & Database SQL cPanel'}
            </span>
          </div>
        </div>
      </div>

      {/* MULTI-PAGE VIEWPORT CONTENT */}
      <main className="flex-1">
        {/* =====================================================================
            HALAMAN 1: BERANDA (HOME PAGE) — FigCraft Andalusia Royal Sapphire
           ===================================================================== */}
        {activePage === 'beranda' && (
          <>
            {/* Hero Section: 2-Column Split with VectorCraft Andalusian Illustration + 4-Column Bento Strip */}
            <section className="py-10 sm:py-14 lg:py-16 bg-[var(--color-canvas)] border-b border-[var(--color-subtle)]">
              <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                  {/* Left Column: Editorial Value Proposition (7 cols) */}
                  <div className="lg:col-span-7 flex flex-col justify-between space-y-6 order-2 lg:order-1">
                    <div className="space-y-4">
                      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--color-tint)] text-[var(--color-brand-primary)] text-xs font-semibold tracking-wide w-fit">
                        <span className="w-2 h-2 rounded-full bg-[var(--color-gold-bright)] shrink-0" />
                        <span>KELAS MALAM ONLINE • 20.00–22.00 WIB • LIVE &amp; REKAMAN</span>
                      </div>

                      <p
                        dir="rtl"
                        className="font-arabic text-2xl sm:text-3xl text-[var(--color-brand-primary)] text-right sm:text-left"
                      >
                        بَرْنَامَجُ تَدْرِيبِ اللُّغَةِ العَرَبِيَّةِ — النَّحْوُ وَالصَّرْفُ التَّطْبِيقِيّ
                      </p>

                      <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[var(--color-text-primary)] tracking-tight leading-[1.16]">
                        Belajar Nahwu (Level 1–3) &amp; Shorof (Level 4) secara Terstruktur
                      </h1>

                      <p className="text-sm sm:text-base text-[var(--color-secondary)] leading-relaxed max-w-xl">
                        Kurikulum bahasa Arab online berjenjang khusus{' '}
                        <strong className="text-[var(--color-text-primary)]">malam hari pukul 20.00 – 22.00 WIB</strong>. Menuntaskan kaidah kalimat pada{' '}
                        <strong className="text-[var(--color-text-primary)]">Level 1–3 (Nahwu)</strong> dan perubahan bentuk kata pada{' '}
                        <strong className="text-[var(--color-text-primary)]">Level 4 (Shorof)</strong>, dilengkapi modul digital, ujian pekanan, dan ruang Muthola&apos;ah berharokat adaptif.
                      </p>
                    </div>

                    {/* Primary + Secondary CTA */}
                    <div className="pt-2 space-y-3">
                      <div className="flex flex-wrap items-center gap-3">
                        {programs[0] && !isProgramHasAnyOpenSchedule(programs[0], schedules) ? (
                          <button
                            type="button"
                            onClick={() => navigateToPage('pendaftaran')}
                            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-emerald-900 rounded-xl hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
                          >
                            {programs.some((p) => isProgramHasAnyOpenSchedule(p, schedules))
                              ? 'Pilih Level Pendaftaran Tersedia'
                              : 'Pendaftaran Ditutup (OFF)'}
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => navigateToPage('pendaftaran')}
                            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-emerald-900 rounded-xl hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
                          >
                            Daftar Angkatan Baru
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => navigateToPage('kurikulum')}
                          className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[var(--color-text-primary)] bg-[var(--color-card)] border border-[var(--color-strong)] rounded-xl hover:bg-[var(--color-elevated)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Eksplorasi Kurikulum
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-muted)]">
                        <span>
                          Level 1:{' '}
                          <strong className="text-[var(--color-secondary)]">
                            {programs[0]?.scheduleDays || 'Kamis & Jumat'} ({programs[0]?.scheduleTime || '20.00 – 22.00 WIB'})
                          </strong>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          Level 2:{' '}
                          <strong className="text-[var(--color-secondary)]">
                            {programs[1]?.scheduleDays || 'Selasa & Rabu'} ({programs[1]?.scheduleTime || '20.00 – 22.00 WIB'})
                          </strong>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Bespoke VectorCraft Andalusian Arch & Kitab SVG (5 cols) */}
                  <div className="lg:col-span-5 order-1 lg:order-2">
                    <div className="tl-sapphire-surface relative rounded-2xl overflow-hidden border border-[#24376A] shadow-xl">
                      <img
                        src={HERO_IMAGE_PATH}
                        alt="Ilustrasi Lengkungan Andalusia, Rub el Hizb, dan Kitab Terbuka Tadribul Lughah"
                        className="w-full h-auto block"
                      />
                    </div>
                  </div>
                </div>

                {/* Full-Width 4-Column Curriculum Bento Cards (FigCraft Page 3) */}
                <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {programs.slice(0, 4).map((prog) => {
                    const isGoldAccent = prog.levelNumber === 1 || prog.category === 'shorof';
                    return (
                      <div
                        key={prog.id}
                        className="rounded-xl bg-[var(--color-card)] border border-[var(--color-subtle)] p-5 flex flex-col justify-between gap-4 hover:border-[var(--color-strong)] transition-colors shadow-2xs"
                      >
                        <div className="space-y-1.5">
                          <p
                            className={`text-[11px] font-bold uppercase tracking-wider font-mono ${
                              isGoldAccent
                                ? 'text-[var(--color-gold)]'
                                : 'text-[var(--color-brand-primary)]'
                            }`}
                          >
                            LEVEL 0{prog.levelNumber} • {prog.category === 'shorof' ? 'SHOROF' : prog.scheduleDays.toUpperCase()}
                          </p>
                          <h2 className="text-lg font-semibold text-[var(--color-text-primary)] leading-snug">
                            {prog.title}
                          </h2>
                          <p className="text-xs text-[var(--color-secondary)] leading-relaxed">
                            <strong className="text-[var(--color-brand-primary)]">
                              {prog.angkatan || 'Angkatan 1'}
                            </strong>{' '}
                            · {prog.scheduleDays} ({prog.scheduleTime})
                          </p>
                        </div>
                        {!isProgramHasAnyOpenSchedule(prog, schedules) ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-danger)]">
                            Pendaftaran Level {prog.levelNumber} Ditutup (OFF)
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleChooseProgram(prog.id)}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-brand-primary)] hover:underline underline-offset-4 w-fit cursor-pointer"
                          >
                            Daftar Level {prog.levelNumber}
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Home Page Section 2: Portal Multi-Halaman Tadribul Lughah */}
            <section className="py-16 bg-[#F8FAFC]">
              <div className="max-w-[1200px] mx-auto px-6">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-slate-200">
                  <div>
                    <p className="text-xs font-medium text-emerald-800 tracking-wide mb-1.5">
                      Eksplorasi Halaman Portal Tadribul Lughah
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
                      Panduan Lengkap Kurikulum, Jadwal Malam, & Admisi Online
                    </h2>
                  </div>
                </div>

                <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Card 1: Halaman Kurikulum */}
                  <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-6">
                    <div className="space-y-2.5">
                      <span className="text-xs font-mono font-semibold text-emerald-800">
                        01. HALAMAN KURIKULUM
                      </span>
                      <h3 className="text-lg font-semibold text-slate-900">
                        Silabus Level 1–3 Nahwu & Level 4 Shorof
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Pelajari rincian materi per pekan, kitab pegangan, serta target capaian lulusan untuk setiap level Tadribul Lughah.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigateToPage('kurikulum')}
                      className="inline-flex items-center justify-between w-full px-4 py-2.5 text-xs font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                    >
                      <span>Buka Halaman Kurikulum</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Card 2: Halaman Jadwal Malam */}
                  <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-6">
                    <div className="space-y-2.5">
                      <span className="text-xs font-mono font-semibold text-emerald-800">
                        02. HALAMAN JADWAL MALAM
                      </span>
                      <h3 className="text-lg font-semibold text-slate-900">
                        Jadwal Online 20.00 – 22.00 WIB
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Cek jadwal hari perkuliahan (Kamis-Jumat, Selasa-Rabu, Sabtu-Ahad), daftar pengajar, dan sisa kuota kursi tiap kelas.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigateToPage('jadwal')}
                      className="inline-flex items-center justify-between w-full px-4 py-2.5 text-xs font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                    >
                      <span>Buka Halaman Jadwal</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Card 3: Halaman Formulir Pendaftaran */}
                  <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-6">
                    <div className="space-y-2.5">
                      <span className="text-xs font-mono font-semibold text-emerald-800">
                        03. HALAMAN PENDAFTARAN
                      </span>
                      <h3 className="text-lg font-semibold text-slate-900">
                        Formulir Daftar & Kartu Peserta
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Isi formulir pendaftaran online untuk melihat rincian biaya pendidikan dan dapatkan Kartu Peserta Digital secara instan.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigateToPage('pendaftaran')}
                      className="inline-flex items-center justify-between w-full px-4 py-2.5 text-xs font-semibold text-white bg-emerald-900 hover:bg-emerald-800 rounded-lg transition-colors"
                    >
                      <span>Buka Formulir Pendaftaran</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Portal Peserta Banner Card */}
                <div className="mt-6 bg-slate-900 text-white border border-slate-800 rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-mono text-emerald-400">
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                      <span>04. PORTAL PESERTA</span>
                    </div>
                    <h3 className="text-lg sm:text-xl font-semibold text-white">
                      Sudah Terdaftar sebagai Peserta Tadribul Lughah?
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                      Masuk ke akun Anda untuk melihat jadwal kelas malam, mengunduh modul PDF, mengakses rekaman pembelajaran, serta mengikuti evaluasi dan absensi.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => navigateToPage('pendaftaran')}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Daftar Program</span>
                    </button>
                    <a
                      href={isSuperAdmin ? '/superadmin.html' : '/login.html'}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-600 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>{isSuperAdmin ? 'Panel Superadmin' : 'Login Akun'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {/* =====================================================================
            HALAMAN 2: KURIKULUM LEVEL 1–4 (CURRICULUM PAGE)
           ===================================================================== */}
        {activePage === 'kurikulum' && (
          <section className="py-12 sm:py-16 bg-[#F8FAFC]">
            <div className="max-w-[1200px] mx-auto px-6">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-slate-200">
                <div>
                  <p className="text-xs font-medium text-emerald-800 tracking-wide mb-2">
                    Halaman Kurikulum Berjenjang · Tadribul Lughah (Level 1–4)
                  </p>
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-slate-900 tracking-tight">
                    Struktur Kurikulum Level 1–3 Ilmu Nahwu & Level 4 Ilmu Shorof
                  </h1>
                  <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
                    Seluruh kelas dilaksanakan secara Online pada malam hari (
                    <strong>20.00 – 22.00 WIB</strong>). Rincian biaya pendidikan dan skema cicilan dapat dilihat langsung pada bagian pendaftaran.
                  </p>
                </div>

                {/* Interactive Category Filter Buttons */}
                <div
                  role="tablist"
                  aria-label="Filter kategori level Tadribul Lughah"
                  className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start lg:self-auto"
                >
                  {[
                    { id: 'all', label: 'Semua Level (1–4)' },
                    { id: 'nahwu', label: 'Level 1–3: Ilmu Nahwu' },
                    { id: 'shorof', label: 'Level 4: Ilmu Shorof' }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={programCategoryFilter === tab.id}
                      onClick={() =>
                        setProgramCategoryFilter(
                          tab.id as 'all' | 'nahwu' | 'shorof'
                        )
                      }
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        programCategoryFilter === tab.id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Asymmetric Bento Grid of Programs */}
              <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
                {filteredPrograms.map((prog, index) => {
                  let colSpanClass = 'lg:col-span-6';
                  if (filteredPrograms.length === 4) {
                    colSpanClass =
                      index === 0 || index === 3
                        ? 'lg:col-span-7'
                        : 'lg:col-span-5';
                  } else if (filteredPrograms.length === 1) {
                    colSpanClass = 'lg:col-span-12';
                  }

                  const isExpanded = expandedSyllabusProgramId === prog.id;

                  return (
                    <article
                      key={prog.id}
                      className={`${colSpanClass} bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between`}
                    >
                      <div>
                        {prog.image && !brokenImages[prog.id] && (
                          <div className="relative h-52 w-full overflow-hidden border-b border-slate-200 bg-slate-900">
                            <img
                              src={prog.image}
                              alt={prog.title}
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setBrokenImages((prev) => ({
                                  ...prev,
                                  [prog.id]: true
                                }))
                              }
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex items-end justify-between p-5 text-white">
                              <span className="text-xs font-mono">
                                {prog.indexNumber}. {prog.categoryLabel} ·{' '}
                                {prog.scheduleDays} ({prog.scheduleTime})
                              </span>
                              <span
                                dir="rtl"
                                className="font-arabic text-xl text-emerald-200"
                              >
                                {prog.arabicTitle}
                              </span>
                            </div>
                          </div>
                        )}

                        <div className="p-6 sm:p-8">
                          {/* Unboxed Metadata Line (Zero-Pill Discipline) */}
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono tabular-nums mb-3">
                            <span className="font-semibold text-emerald-900">
                              {prog.indexNumber}. {prog.categoryLabel}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-emerald-800">
                              {prog.angkatan || 'Angkatan 1'}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-slate-800">
                              {prog.scheduleDays} ({prog.scheduleTime})
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{prog.sessionsCount} Pertemuan Online</span>
                          </div>

                          {!prog.image && (
                            <p
                              dir="rtl"
                              className="font-arabic text-xl text-emerald-900 mb-2 text-right"
                            >
                              {prog.arabicTitle}
                            </p>
                          )}

                          <h2 className="text-xl font-semibold text-slate-900 leading-snug">
                            {prog.title}
                          </h2>

                          <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                            {prog.summary}
                          </p>

                          <div className="mt-5 pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                            <p>
                              <span className="font-semibold text-slate-900">
                                Sasaran Peserta:{' '}
                              </span>
                              {prog.levelRecommendation}
                            </p>
                            <p>
                              <span className="font-semibold text-slate-900">
                                Modul Pegangan:{' '}
                              </span>
                              {prog.kitabReference}
                            </p>
                            <p>
                              <span className="font-semibold text-slate-900">
                                Target Capaian:{' '}
                              </span>
                              {prog.targetOutcome}
                            </p>
                          </div>

                          {/* Interactive Syllabus Toggle */}
                          <div className="mt-5">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedSyllabusProgramId(
                                  isExpanded ? '' : prog.id
                                )
                              }
                              className="text-xs font-semibold text-emerald-900 hover:underline underline-offset-4 whitespace-nowrap"
                            >
                              {isExpanded
                                ? 'Sembunyikan Rincian Silabus ↑'
                                : `Lihat Silabus ${prog.modules.length} Tahap Pembelajaran ↓`}
                            </button>

                            {isExpanded && (
                              <div className="mt-4 pt-4 border-t border-slate-200">
                                {prog.levelNumber === 1 ? (
                                  <div className="overflow-x-auto border border-slate-200 rounded-lg max-h-[380px] overflow-y-auto">
                                    <table className="w-full text-left border-collapse text-xs">
                                      <thead className="sticky top-0 bg-slate-100 border-b border-slate-200 text-[11px] font-semibold text-slate-600 uppercase">
                                        <tr>
                                          <th className="py-2.5 pl-3.5 pr-2 w-12">
                                            No
                                          </th>
                                          <th className="py-2.5 px-2.5 w-24">
                                            Pekan
                                          </th>
                                          <th className="py-2.5 px-2.5">
                                            Daftar Materi Level 1 (1 Pekan 1 Materi)
                                          </th>
                                          <th className="py-2.5 pl-2.5 pr-3.5 text-right">
                                            Pokok Kaidah
                                          </th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-slate-200 bg-white">
                                        {LEVEL_1_MATERI_TABLE.map((row) => (
                                          <tr
                                            key={row.code}
                                            className="hover:bg-slate-50/80 transition-colors"
                                          >
                                            <td className="py-2.5 pl-3.5 pr-2 font-mono font-semibold text-slate-500">
                                              {row.no}
                                            </td>
                                            <td className="py-2.5 px-2.5 font-mono font-semibold text-emerald-900 whitespace-nowrap">
                                              {row.pekan}
                                            </td>
                                            <td className="py-2.5 px-2.5 font-medium text-slate-900">
                                              {row.title}
                                            </td>
                                            <td
                                              dir="rtl"
                                              className="py-2.5 pl-2.5 pr-3.5 font-arabic text-sm text-emerald-900 text-right whitespace-nowrap"
                                            >
                                              {row.arabicTerm}
                                            </td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                ) : (
                                  <div className="space-y-3">
                                    {prog.modules.map((mod) => (
                                      <div
                                        key={mod.weekRange}
                                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-slate-100 last:border-b-0 text-xs"
                                      >
                                        <div>
                                          <span className="font-mono font-semibold text-slate-900">
                                            {mod.weekRange}
                                          </span>{' '}
                                          —{' '}
                                          <span className="font-semibold text-slate-800">
                                            {mod.topic}
                                          </span>
                                          <p className="text-slate-500 mt-0.5">
                                            {mod.outcome}
                                          </p>
                                        </div>
                                        <span
                                          dir="rtl"
                                          className="font-arabic text-base text-emerald-900 shrink-0"
                                        >
                                          {mod.arabicTerm}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Card Footer: Price + Select CTA */}
                      <div className="px-6 sm:px-8 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <span className="text-xs block text-slate-500">
                            Informasi Biaya Pendidikan
                          </span>
                          <span className="text-xs font-semibold text-emerald-950 mt-1 block">
                            Rincian biaya & cicilan di bagian pendaftaran
                          </span>
                        </div>

                        {!isProgramHasAnyOpenSchedule(prog, schedules) ? (
                          <button
                            type="button"
                            disabled
                            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-rose-900 bg-rose-100 border border-rose-300 rounded-lg cursor-not-allowed whitespace-nowrap shrink-0"
                          >
                            Pendaftaran Ditutup (OFF)
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleChooseProgram(prog.id)}
                            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-emerald-900 transition-colors whitespace-nowrap shrink-0"
                          >
                            Daftar Level {prog.levelNumber}
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Cross-page Footer Bar */}
              <div className="mt-12 p-6 bg-white border border-slate-200 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    Ingin melihat rincian hari, pengajar, dan sisa kursi setiap kelas?
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Lanjutkan ke halaman Jadwal Kelas Malam Online (20.00 – 22.00 WIB).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateToPage('jadwal')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-emerald-900 rounded-lg hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  Buka Halaman Jadwal Kelas Malam
                </button>
              </div>
            </div>
          </section>
        )}

        {/* =====================================================================
            HALAMAN 3: JADWAL KELAS MALAM (SCHEDULE PAGE)
           ===================================================================== */}
        {activePage === 'jadwal' && (
          <section className="py-12 sm:py-16 bg-white">
            <div className="max-w-[1200px] mx-auto px-6">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-slate-200">
                <div>
                  <p className="text-xs font-medium text-emerald-800 tracking-wide mb-2">
                    Halaman Jadwal Kelas Online Malam
                  </p>
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-slate-900 tracking-tight">
                    Jadwal Kelas Online Tadribul Lughah (20.00 – 22.00 WIB)
                  </h1>
                  <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
                    Seluruh kelas dilaksanakan secara{' '}
                    <strong>
                      Online Live via Zoom pada pukul 20.00 – 22.00 WIB
                    </strong>
                    . Level 1 setiap{' '}
                    <strong>
                      {programs[0]?.scheduleDays || 'Kamis & Jumat'}
                    </strong>
                    , Level 2 setiap{' '}
                    <strong>
                      {programs[1]?.scheduleDays || 'Selasa & Rabu'}
                    </strong>
                    , serta Level 3 &amp; 4 setiap{' '}
                    <strong>
                      {programs[2]?.scheduleDays || 'Sabtu & Ahad'}
                    </strong>
                    .
                  </p>
                </div>

                {/* Interactive Level Filter */}
                <div
                  role="tablist"
                  aria-label="Filter jadwal berdasarkan level"
                  className="inline-flex flex-nowrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 self-start lg:self-auto shrink-0 max-w-full overflow-x-auto"
                >
                  {[
                    { id: 'all', label: `Semua Jadwal (${openSchedules.length})` },
                    { id: 'lv1', label: 'Level 1' },
                    { id: 'lv2', label: 'Level 2' },
                    { id: 'lv3-4', label: 'Level 3 & 4' }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={scheduleLevelFilter === tab.id}
                      onClick={() =>
                        setScheduleLevelFilter(
                          tab.id as 'all' | 'lv1' | 'lv2' | 'lv3-4'
                        )
                      }
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        scheduleLevelFilter === tab.id
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tabular Schedule Matrix */}
              <div className="mt-8 overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                      <th className="py-3.5 pl-6 pr-4">Kode Kelas</th>
                      <th className="py-3.5 px-4">Level & Materi</th>
                      <th className="py-3.5 px-4">Moda & Pengajar</th>
                      <th className="py-3.5 px-4">Hari & Jam Malam (WIB)</th>
                      <th className="py-3.5 px-4">Sisa Kuota</th>
                      <th className="py-3.5 pl-4 pr-6 text-right">
                        Pendaftaran
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-xs bg-white">
                    {filteredSchedules.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="py-10 px-6 text-center text-xs text-slate-500"
                        >
                          Belum ada jadwal kelas dengan pendaftaran terbuka pada kategori ini.
                        </td>
                      </tr>
                    ) : (
                      filteredSchedules.map((sch) => {
                      const remainingSeats = Math.max(
                        0,
                        sch.capacity - sch.enrolled
                      );
                      const isSelected = selectedScheduleId === sch.id;
                      return (
                        <tr
                          key={sch.id}
                          className={
                            isSelected
                              ? 'bg-emerald-50/50'
                              : 'hover:bg-slate-50'
                          }
                        >
                          <td className="py-4 pl-6 pr-4 font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                            {sch.batchCode}
                          </td>
                          <td className="py-4 px-4">
                            <p className="font-semibold text-slate-900">
                              {sch.programName}
                            </p>
                            <p className="text-slate-500 mt-0.5">
                              {sch.levelName} · Mulai {sch.startDate}
                            </p>
                          </td>
                          <td className="py-4 px-4">
                            <p className="font-medium text-emerald-900">
                              {sch.modeLabel}
                            </p>
                            <p className="text-slate-500 mt-0.5">
                              {sch.instructor}
                            </p>
                          </td>
                          <td className="py-4 px-4 font-mono tabular-nums whitespace-nowrap">
                            <p className="font-semibold text-slate-900">
                              {sch.days}
                            </p>
                            <p className="text-slate-500 mt-0.5">
                              {sch.timeWIB}
                            </p>
                          </td>
                          <td className="py-4 px-4 font-mono tabular-nums whitespace-nowrap">
                            <span className="font-semibold text-emerald-900">
                              Tersisa {remainingSeats} Kursi
                            </span>
                            <span className="block text-slate-400">
                              Terisi {sch.enrolled}/{sch.capacity}
                            </span>
                          </td>
                          <td className="py-4 pl-4 pr-6 text-right whitespace-nowrap">
                            {!isScheduleRegistrationOpen(
                              sch,
                              programs.find((p) => p.id === sch.programId)
                            ) ? (
                              <button
                                type="button"
                                disabled
                                className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-rose-100 text-rose-900 border border-rose-300 cursor-not-allowed whitespace-nowrap shrink-0"
                              >
                                Pendaftaran Ditutup
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  handleChooseSchedule(sch.id, sch.programId)
                                }
                                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                                  isSelected
                                    ? 'bg-emerald-900 text-white'
                                    : 'bg-slate-900 text-white hover:bg-emerald-900'
                                }`}
                              >
                                {isSelected
                                  ? '✓ Lanjut Daftar'
                                  : 'Pilih & Daftar'}
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Learning Provisions Strip */}
              <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <p className="text-xs font-mono font-semibold text-emerald-800">
                    01. WAKTU BELAJAR KONDUSIF
                  </p>
                  <h2 className="text-base font-semibold text-slate-900">
                    Khusus Malam Hari (20.00 – 22.00 WIB)
                  </h2>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Dirancang agar dapat diikuti oleh mahasiswa, karyawan, guru, maupun umum setelah selesai beraktivitas harian.
                  </p>
                </div>

                <div className="p-6 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <p className="text-xs font-mono font-semibold text-emerald-800">
                    02. FASILITAS KELAS ONLINE
                  </p>
                  <h2 className="text-base font-semibold text-slate-900">
                    Live Zoom, Rekaman Ulang, & Modul PDF
                  </h2>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Setiap sesi direkam secara penuh sehingga peserta yang berhalangan hadir tetap dapat menyimak ulang penjelasan Ustadz.
                  </p>
                </div>

                <div className="p-6 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <p className="text-xs font-mono font-semibold text-emerald-800">
                    03. INFORMASI BIAYA & CICILAN
                  </p>
                  <h2 className="text-base font-semibold text-slate-900">
                    Diinformasikan di Halaman Pendaftaran
                  </h2>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Rincian biaya pendidikan dan pilihan skema cicilan dapat dilihat secara lengkap pada bagian formulir pendaftaran saat memilih level dan jadwal belajar.
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* =====================================================================
            HALAMAN 4: FORMULIR PENDAFTARAN MAHASISWA BARU
           ===================================================================== */}
        {activePage === 'pendaftaran' && (
          <RegistrationWorkspace
            programs={programs}
            schedules={schedules}
            selectedProgramId={selectedProgramId}
            selectedScheduleId={selectedScheduleId}
            registrations={activeRegistrations}
            onSelectProgram={setSelectedProgramId}
            onSelectSchedule={setSelectedScheduleId}
            onSubmitRegistration={handleAddRegistration}
            mode="form"
            onNavigatePage={navigateToPage}
          />
        )}

        {/* =====================================================================
            PROTEKSI AKSES SUPERADMIN: REDIRECT KE FILE TERPISAH login.html / superadmin.html
           ===================================================================== */}
        {activePage === 'superadmin' &&
          (isSuperAdmin ? (
            <SuperAdminPanel
              isOpen={true}
              onNavigateHome={() => navigateToPage('beranda')}
              currentUser={currentUser}
              isSuperAdmin={isSuperAdmin}
              authLoading={authLoading}
              onLoginGoogle={handleLoginGoogle}
              onLogout={handleLogout}
              programs={programs}
              schedules={schedules}
              registrations={activeRegistrations}
              onSaveProgram={handleSaveProgram}
              onSaveSchedule={handleSaveSchedule}
              onDeleteSchedule={handleDeleteSchedule}
              onSaveRegistration={handleSaveRegistration}
              onDeleteRegistration={handleDeleteRegistration}
              onSeedDefaults={handleSeedDefaults}
              cpanelConfig={cpanelConfig}
              onSaveCpanelConfig={handleSaveCpanelConfig}
            />
          ) : (
            <section className="py-20 bg-[#FBF9F5]">
              <div className="max-w-[540px] mx-auto px-6">
                <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-5">
                  <div className="space-y-2">
                    <p className="text-xs font-mono uppercase tracking-wider text-rose-700 font-semibold">
                      AKSES TERKUNCI · WAJIB LOGIN SUPERADMIN
                    </p>
                    <h2 className="text-xl font-bold text-slate-900 font-display">
                      Halaman Superadmin Tidak Dapat Diakses Tanpa Otentikasi
                    </h2>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Halaman <span className="font-mono font-semibold text-slate-900">superadmin.html</span> berada di file terpisah dan dikunci khusus untuk Superadmin (<span className="font-mono font-semibold text-emerald-900">mazharhajid@gmail.com</span>). Silakan login terlebih dahulu melalui halaman <span className="font-mono font-semibold text-slate-900">login.html</span>.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <a
                      href="/login.html"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-semibold text-white bg-emerald-900 hover:bg-emerald-800 rounded-lg transition-colors"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Buka Halaman Login (login.html)</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => navigateToPage('beranda')}
                      className="inline-flex items-center justify-center px-4 py-3 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                    >
                      Kembali ke Beranda
                    </button>
                  </div>
                </div>
              </div>
            </section>
          ))}
      </main>

      {/* Royal Sapphire Institutional Footer */}
      <footer className="tl-sapphire-surface py-12 border-t border-white/10">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/10">
            <div className="md:col-span-5 space-y-3">
              <BrandLogo size="md" inverted subtitle="Program Pembelajaran Bahasa Arab" />
              <p className="font-arabic text-xl text-[var(--color-gold-bright)]">
                بَرْنَامَجُ تَدْرِيبِ اللُّغَةِ العَرَبِيَّةِ — النَّحْوُ وَالصَّرْفُ
              </p>
              <p className="text-xs text-[var(--color-on-sidebar-muted)] leading-relaxed max-w-sm">
                Kurikulum Pembelajaran Bahasa Arab Online Terstruktur: Level 1–3 Ilmu Nahwu dan Level 4 Ilmu Shorof. Rincian biaya pendidikan diinformasikan pada formulir pendaftaran.
              </p>
            </div>

            <div className="md:col-span-4 space-y-2 text-xs text-[var(--color-on-sidebar-muted)]">
              <p className="font-semibold text-white">
                Jadwal Kelas Malam Online (20.00 – 22.00 WIB)
              </p>
              <p>
                Level 1 (Nahwu Dasar):{' '}
                {programs[0]?.scheduleDays || 'Kamis & Jumat'} (
                {programs[0]?.scheduleTime || '20.00 – 22.00 WIB'})
              </p>
              <p>
                Level 2 (Nahwu Menengah):{' '}
                {programs[1]?.scheduleDays || 'Selasa & Rabu'} (
                {programs[1]?.scheduleTime || '20.00 – 22.00 WIB'})
              </p>
              <p>
                Level 3 (Nahwu) &amp; Level 4 (Shorof):{' '}
                {programs[2]?.scheduleDays || 'Sabtu & Ahad'} (
                {programs[2]?.scheduleTime || '20.00 – 22.00 WIB'})
              </p>
              <p className="font-mono text-white/90 pt-1">
                Email: admisi@tadribullughah.or.id · WhatsApp Admin: 0812-7918-4402
              </p>
            </div>

            <div className="md:col-span-3 space-y-2 text-xs text-[var(--color-on-sidebar-muted)]">
              <p className="font-semibold text-white">Daftar Halaman Website</p>
              <ul className="space-y-1.5">
                {navItems.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => navigateToPage(item.id)}
                      className={`hover:text-white transition-colors cursor-pointer ${
                        activePage === item.id ? 'text-white font-semibold' : ''
                      }`}
                    >
                      Halaman {item.label}
                    </button>
                  </li>
                ))}
                <li className="pt-1">
                  <a
                    href="./pelajar.html"
                    className="inline-flex items-center gap-1.5 font-medium text-[var(--color-gold-bright)] hover:underline transition-colors"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Portal Pelajar
                  </a>
                </li>
                <li>
                  <a
                    href="./login.html"
                    className="inline-flex items-center gap-1.5 font-medium text-[var(--color-gold-bright)] hover:underline transition-colors"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Login Akun
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--color-on-sidebar-muted)]">
            <p>
              © {new Date().getFullYear()} Program Tadribul Lughah. Seluruh hak cipta dilindungi undang-undang.
            </p>
            <p>
              Kelas Online Malam (20.00 – 22.00 WIB) · Level 1–3 Ilmu Nahwu &amp; Level 4 Ilmu Shorof
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
