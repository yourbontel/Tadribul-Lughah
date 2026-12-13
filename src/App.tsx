/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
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
  isScheduleRegistrationOpen
} from './data/arabicAcademyData';
import { PublicAtelierView } from './components/PublicAtelierView';
import { CpanelDbConfig } from './utils/cpanelSqlGenerator';
import {
  cleanupStudentAccountAfterRegistrationDelete,
  fetchServerRegistrations
} from './utils/studentAccountStore';
import {
  SUPERADMIN_EMAIL,
  SUPERADMIN_SESSION_KEY,
  getAuthHeaders,
  logoutServerSession,
  verifySuperadminSessionOnServer
} from './utils/serverAuth';
import type { User } from './firebase';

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

    const interval = setInterval(sync, 10000);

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
      // Ignore hash restrictions
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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
      // Fallback
    }
    return INITIAL_REGISTRATIONS;
  });

  const [isSuperAdmin, setIsSuperAdmin] = useState<boolean>(false);
  const [authLoading] = useState<boolean>(false);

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
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload)
      });
    } catch (err) {
      console.warn('cPanel MySQL API sync notice:', err);
    }
  };

  const [programCategoryFilter, setProgramCategoryFilter] = useState<
    'all' | 'nahwu' | 'shorof'
  >('all');
  const [scheduleLevelFilter, setScheduleLevelFilter] = useState<
    'all' | 'lv1' | 'lv2' | 'lv3-4'
  >('all');
  const [expandedSyllabusProgramId, setExpandedSyllabusProgramId] =
    useState<string>('tl-level-1');

  const [selectedProgramId, setSelectedProgramId] =
    useState<string>('tl-level-1');
  const [selectedScheduleId, setSelectedScheduleId] =
    useState<string>('sch-lv1-malam');

  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let mounted = true;
    const hasSavedSuperFlag = Boolean(
      localStorage.getItem(SUPERADMIN_SESSION_KEY) ||
      sessionStorage.getItem(SUPERADMIN_SESSION_KEY)
    );
    if (hasSavedSuperFlag) {
      verifySuperadminSessionOnServer()
        .then((valid) => {
          if (mounted) setIsSuperAdmin(valid);
        })
        .catch(() => {});
    }

    fetchServerRegistrations()
      .then((serverRegs) => {
        if (!mounted || serverRegs.length === 0) return;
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

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(publicRegistrations));
    } catch {
      // Ignore storage quota errors
    }
  }, [publicRegistrations]);

  const handleLoginGoogle = async () => {
    window.location.href = './login.html?role=superadmin';
  };

  const handleLogout = async () => {
    await logoutServerSession();
    setIsSuperAdmin(false);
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
  };

  const handleDeleteSchedule = async (scheduleId: string) => {
    deleteScheduleOverride(scheduleId);
    setSchedules((prev) => prev.filter((s) => s.id !== scheduleId));
  };

  const handleSaveRegistration = async (record: RegistrationRecord) => {
    setPublicRegistrations((prev) => {
      const exists = prev.some((r) => r.registrationNumber === record.registrationNumber);
      return exists
        ? prev.map((r) => (r.registrationNumber === record.registrationNumber ? record : r))
        : [record, ...prev];
    });
    try {
      await fetch('./api.php?entity=registrations', {
        method: 'POST',
        credentials: 'same-origin',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(record)
      });
    } catch (err) {
      console.warn('cPanel registration sync notice:', err);
    }
    await syncToCpanelMySql('registration', record);
  };

  const handleDeleteRegistration = async (registrationNumber: string) => {
    const deletedRecord = publicRegistrations.find(
      (r) => r.registrationNumber === registrationNumber
    );
    const remainingPublic = publicRegistrations.filter(
      (r) => r.registrationNumber !== registrationNumber
    );

    setPublicRegistrations((prev) => {
      const updated = prev.filter((r) => r.registrationNumber !== registrationNumber);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        localStorage.setItem('tl_registrations_v1', JSON.stringify(updated));
        window.dispatchEvent(new Event('storage'));
      } catch {}
      return updated;
    });

    cleanupStudentAccountAfterRegistrationDelete(
      registrationNumber,
      deletedRecord?.email,
      remainingPublic
    );

    try {
      fetch(
        `./api.php?entity=registrations&action=delete&key=${encodeURIComponent(registrationNumber)}`,
        {
          method: 'POST',
          credentials: 'same-origin',
          headers: getAuthHeaders()
        }
      ).catch(() => {});
    } catch {}
  };

  const handleSeedDefaults = async () => {
    setPrograms(PROGRAM_TRACKS);
    setSchedules(CLASS_SCHEDULES);
    setPublicRegistrations(INITIAL_REGISTRATIONS);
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
      await fetch('./api.php?entity=registrations', {
        method: 'POST',
        credentials: 'same-origin',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(newRecord)
      });
    } catch (error) {
      console.warn('cPanel registration sync warning:', error);
    }
    await syncToCpanelMySql('registration', newRecord);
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
      const realCount = publicRegistrations.filter(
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

  const currentUser: User | null = isSuperAdmin
    ? ({ email: SUPERADMIN_EMAIL, emailVerified: true } as User)
    : null;

  return (
    <PublicAtelierView
      activePage={activePage}
      navigateToPage={navigateToPage}
      programs={programs}
      filteredPrograms={filteredPrograms}
      schedules={schedules}
      openSchedules={openSchedules}
      filteredSchedules={filteredSchedules}
      activeRegistrations={publicRegistrations}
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
