/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  PROGRAM_TRACKS,
  CLASS_SCHEDULES,
  INITIAL_REGISTRATIONS,
  ProgramTrack,
  ClassSchedule,
  RegistrationRecord,
  applyRegistrationOpenOverrides,
  applyScheduleStartDateOverrides,
  saveProgramFullState,
  saveScheduleOverride,
  deleteScheduleOverride,
  syncProgramStatesFromServer,
  isScheduleRegistrationOpen,
} from './data/arabicAcademyData';
import { PublicAtelierView } from './components/PublicAtelierView';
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

  return (
    <PublicAtelierView
      activePage={activePage}
      navigateToPage={navigateToPage}
      programs={programs}
      filteredPrograms={filteredPrograms}
      schedules={schedules}
      openSchedules={openSchedules}
      filteredSchedules={filteredSchedules}
      activeRegistrations={activeRegistrations}
      programCategoryFilter={programCategoryFilter}
      setProgramCategoryFilter={setProgramCategoryFilter}
      scheduleLevelFilter={scheduleLevelFilter}
      setScheduleLevelFilter={setScheduleLevelFilter}
      expandedSyllabusProgramId={expandedSyllabusProgramId}
      setExpandedSyllabusProgramId={setExpandedSyllabusProgramId}
      selectedProgramId={selectedProgramId}
      setSelectedProgramId={setSelectedProgramId}
      selectedScheduleId={selectedScheduleId}
      setSelectedScheduleId={setSelectedScheduleId}
      brokenImages={brokenImages}
      setBrokenImages={setBrokenImages}
      handleChooseProgram={handleChooseProgram}
      handleChooseSchedule={handleChooseSchedule}
      handleAddRegistration={handleAddRegistration}
      currentUser={currentUser}
      isSuperAdmin={isSuperAdmin}
      authLoading={authLoading}
      handleLoginGoogle={handleLoginGoogle}
      handleLogout={handleLogout}
      handleSaveProgram={handleSaveProgram}
      handleSaveSchedule={handleSaveSchedule}
      handleDeleteSchedule={handleDeleteSchedule}
      handleSaveRegistration={handleSaveRegistration}
      handleDeleteRegistration={handleDeleteRegistration}
      handleSeedDefaults={handleSeedDefaults}
      cpanelConfig={cpanelConfig}
      handleSaveCpanelConfig={handleSaveCpanelConfig}
    />
  );
}
