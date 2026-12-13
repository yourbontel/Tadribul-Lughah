import React, { useState, useEffect, useRef } from 'react';
import { BrandLogo } from './components/BrandLogo';
import { ThemeToggle } from './components/ThemeToggle';
import { StudentAppShell } from './components/StudentAppShell';
import { AcademicCalendarView } from './components/AcademicCalendarView';
import { sanitizeExternalHttpUrl } from './utils/serverAuth';
import {
  PROGRAM_TRACKS,
  CLASS_SCHEDULES,
  ProgramTrack,
  ClassSchedule,
  RegistrationRecord,
  formatIDR,
  formatWhatsAppNumber,
  applyRegistrationOpenOverrides,
  applyScheduleStartDateOverrides,
  syncProgramStatesFromServer,
  ProgramOnlineMeeting,
  buildProgramMeetings,
  getModulePekanNumber,
  isScheduleRegistrationOpen,
  isProgramHasAnyOpenSchedule,
  getPreferredScheduleForProgram,
  findExistingBatchEnrollment,
  getNextAvailableOpenScheduleForProgram
} from './data/arabicAcademyData';
import {
  StudentAccount,
  getActiveStudentSession,
  clearActiveStudentSession,
  getStudentAccounts,
  saveStudentAccount,
  loadMergedRegistrations,
  getStudentRegistrations,
  enrollStudentInProgram,
  isPekanExamAlreadySubmitted,
  syncQuizScoresFromServer,
  syncStudentAccountsFromServer,
  syncRegistrationsFromServer,
  AttendanceEntry,
  AttendanceStatus,
  getStudentAttendanceRecords,
  saveStudentAttendanceEntry,
  syncAttendanceFromServer,
  isAttendanceSessionUnlocked,
  syncAttendanceUnlockFromServer
} from './utils/studentAccountStore';
import {
  isPekanUnlocked,
  syncPekanUnlockFromServer,
  getWeeklyPekanContent,
  getNormalizedPekanAudioItems,
  syncCustomMateriFromServer
} from './data/moduleContentData';
import { GoogleDriveAudioPlayer } from './components/GoogleDriveAudioPlayer';
import { ScheduleClassSelector } from './components/ScheduleClassSelector';
import {
  EnrollmentConfirmModal,
  PendingEnrollmentConfirmation
} from './components/EnrollmentConfirmModal';
import {
  EnrollmentSuccessInfo,
  EnrollmentSuccessModal
} from './components/EnrollmentSuccessModal';
import { LogoutConfirmModal } from './components/LogoutConfirmModal';
import {
  db,
  auth,
  doc,
  setDoc,
  onSnapshot,
  collection,
  signOut,
  onAuthStateChanged,
  firestoreDocToProgram,
  firestoreDocToSchedule,
  firestoreDocToRegistration,
  registrationToPrivateFirestoreDoc,
  registrationToPublicStatusDoc
} from './firebase';
import {
  BookOpen,
  Calendar,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  Clock,
  Download,
  Filter,
  GraduationCap,
  KeyRound,
  Lock,
  LogOut,
  Printer,
  ShieldAlert,
  UserCheck,
  Video,
  ArrowRight,
  Sparkles,
  X,
  Menu,
  FileText,
  Eye,
  CreditCard,
  Wallet,
  Receipt,
  Copy,
  Check,
  AlertCircle,
  ExternalLink,
  MessageCircle,
  RotateCcw,
  Headphones,
  ClipboardCheck,
  BookText,
  CalendarDays
} from 'lucide-react';

type PortalTab = 'dashboard' | 'kalender' | 'absensi' | 'modul' | 'pembayaran' | 'akun';

export default function StudentPortalApp() {
  const [activeTab, setActiveTab] = useState<PortalTab>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab');
      if (tabParam === 'kalender' || tabParam === 'absensi' || tabParam === 'modul' || tabParam === 'pembayaran' || tabParam === 'akun') {
        return tabParam;
      }
    }
    return 'dashboard';
  });
  const [authChecking, setAuthChecking] = useState<boolean>(true);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);
  const [programs, setPrograms] = useState<ProgramTrack[]>(() =>
    applyRegistrationOpenOverrides(PROGRAM_TRACKS)
  );
  const [schedules, setSchedules] = useState<ClassSchedule[]>(() =>
    applyScheduleStartDateOverrides(CLASS_SCHEDULES)
  );
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>(() =>
    loadMergedRegistrations()
  );

  const [studentAccount, setStudentAccount] = useState<StudentAccount | null>(() => {
    const session = getActiveStudentSession();
    if (!session) return null;
    const accounts = getStudentAccounts();
    return (
      accounts.find(
        (a) =>
          a.registrationNumber.toUpperCase() === session.registrationNumber.toUpperCase() ||
          a.email.toLowerCase() === session.email.toLowerCase()
      ) || null
    );
  });
  const [studentRegistration, setStudentRegistration] =
    useState<RegistrationRecord | null>(() => {
      const session = getActiveStudentSession();
      if (!session) return null;
      const allRegs = loadMergedRegistrations();
      const studentRegs = getStudentRegistrations(
        session.email || session.registrationNumber,
        allRegs
      );
      return studentRegs[0] || null;
    });

  // Password Update Form State
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [passwordBanner, setPasswordBanner] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Level Switch / Upgrade State
  const [upgradeBanner, setUpgradeBanner] = useState<string | null>(null);
  const [upgradeErrorBanner, setUpgradeErrorBanner] = useState<string | null>(null);
  const enrollingRef = useRef<boolean>(false);
  const [pendingLevelId, setPendingLevelId] = useState<string>('tl-level-1');
  const [pendingScheduleId, setPendingScheduleId] = useState<string>('');
  const [pendingLearningGoal, setPendingLearningGoal] = useState<string>('');
  const [pendingEnrollVerify, setPendingEnrollVerify] = useState<
    (PendingEnrollmentConfirmation & { mode: 'direct' | 'additional' }) | null
  >(null);
  const [isConfirmingEnrollModal, setIsConfirmingEnrollModal] = useState<boolean>(false);
  const [enrollmentSuccessModal, setEnrollmentSuccessModal] =
    useState<EnrollmentSuccessInfo | null>(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState<boolean>(false);
  const [isLoggingOut, setIsLoggingOut] = useState<boolean>(false);
  const [activeEnrolledProgramId, setActiveEnrolledProgramId] = useState<string>('');
  const [activeRegistrationNumber, setActiveRegistrationNumber] = useState<string>('');
  const [openedModuleIndex, setOpenedModuleIndex] = useState<number | null>(null);
  const [copiedMeetingLink, setCopiedMeetingLink] = useState<boolean>(false);

  const handleCopyMeetingLink = (url: string) => {
    if (!url) return;
    navigator.clipboard.writeText(url).then(() => {
      setCopiedMeetingLink(true);
      setTimeout(() => setCopiedMeetingLink(false), 2500);
    }).catch(() => {});
  };

  const enrolledRegistrations = studentAccount
    ? getStudentRegistrations(studentAccount.email, registrations)
    : studentRegistration
      ? [studentRegistration]
      : [];

  // Set initial activeEnrolledProgramId and activeRegistrationNumber
  useEffect(() => {
    if (!activeRegistrationNumber && enrolledRegistrations.length > 0) {
      setActiveRegistrationNumber(enrolledRegistrations[0].registrationNumber);
      setActiveEnrolledProgramId(enrolledRegistrations[0].selectedProgramId);
    }
  }, [enrolledRegistrations, activeRegistrationNumber]);

  const handleSelectRegistration = (reg: RegistrationRecord) => {
    setActiveRegistrationNumber(reg.registrationNumber);
    setActiveEnrolledProgramId(reg.selectedProgramId);
    setStudentRegistration(reg);
  };

  const [pekanUnlockVersion, setPekanUnlockVersion] = useState<number>(0);
  const [materiVersion, setMateriVersion] = useState<number>(0);
  const [selectedAudioPekan, setSelectedAudioPekan] = useState<number>(1);

  useEffect(() => {
    syncPekanUnlockFromServer().catch(() => {});
    syncCustomMateriFromServer().catch(() => {});
    const handlePekanUnlockUpdated = () => {
      setPekanUnlockVersion((v) => v + 1);
    };
    const handleMateriUpdated = () => {
      setMateriVersion((v) => v + 1);
    };
    window.addEventListener('pekan-unlock-updated', handlePekanUnlockUpdated);
    window.addEventListener('materi-updated', handleMateriUpdated);
    window.addEventListener('storage', handlePekanUnlockUpdated);
    window.addEventListener('storage', handleMateriUpdated);
    return () => {
      window.removeEventListener('pekan-unlock-updated', handlePekanUnlockUpdated);
      window.removeEventListener('materi-updated', handleMateriUpdated);
      window.removeEventListener('storage', handlePekanUnlockUpdated);
      window.removeEventListener('storage', handleMateriUpdated);
    };
  }, []);

  // Attendance State & Sync
  const [attendanceVersion, setAttendanceVersion] = useState<number>(0);
  const [attendanceUnlockVersion, setAttendanceUnlockVersion] = useState<number>(0);
  const [selectedSessionForAbsen, setSelectedSessionForAbsen] = useState<number>(1);
  const [absenStatus, setAbsenStatus] = useState<AttendanceStatus>('hadir');
  const [absenNotes, setAbsenNotes] = useState<string>('');
  const [absenSuccessMsg, setAbsenSuccessMsg] = useState<string | null>(null);
  const [attendanceFilter, setAttendanceFilter] = useState<'semua' | 'hadir' | 'izin-sakit' | 'belum'>('semua');
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState<boolean>(false);
  const [attendanceTargetSession, setAttendanceTargetSession] = useState<number | null>(null);
  const [modalAbsenStatus, setModalAbsenStatus] = useState<AttendanceStatus>('hadir');
  const [modalAbsenNotes, setModalAbsenNotes] = useState<string>('');

  useEffect(() => {
    syncAttendanceFromServer().catch(() => {});
    syncAttendanceUnlockFromServer().catch(() => {});
    const handleAttendanceUpdated = () => {
      setAttendanceVersion((v) => v + 1);
    };
    const handleAttendanceUnlockUpdated = () => {
      setAttendanceUnlockVersion((v) => v + 1);
    };
    window.addEventListener('attendance-updated', handleAttendanceUpdated);
    window.addEventListener('attendance-unlock-updated', handleAttendanceUnlockUpdated);
    window.addEventListener('storage', handleAttendanceUpdated);
    window.addEventListener('storage', handleAttendanceUnlockUpdated);
    return () => {
      window.removeEventListener('attendance-updated', handleAttendanceUpdated);
      window.removeEventListener('attendance-unlock-updated', handleAttendanceUnlockUpdated);
      window.removeEventListener('storage', handleAttendanceUpdated);
      window.removeEventListener('storage', handleAttendanceUnlockUpdated);
    };
  }, []);

  // Sync program open/closed states from cPanel server across all devices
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

  // Listen to live Firestore programs, schedules, and registrationStatuses
  useEffect(() => {
    const unsubPrograms = onSnapshot(
      collection(db, 'programs'),
      (snap) => {
        if (!snap.empty) {
          const loaded = snap.docs
            .map((d) =>
              firestoreDocToProgram(d.data() as Record<string, unknown>)
            )
            .sort((a, b) => a.levelNumber - b.levelNumber);
          setPrograms(loaded);
        }
      },
      () => {}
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
      () => {}
    );

    const unsubRegs = onSnapshot(
      collection(db, 'registrationStatuses'),
      (snap) => {
        if (!snap.empty) {
          const loaded = snap.docs.map((d) =>
            firestoreDocToRegistration(d.data() as Record<string, unknown>)
          );
          setRegistrations(loadMergedRegistrations(loaded));
        }
      },
      () => {}
    );

    return () => {
      unsubPrograms();
      unsubSchedules();
      unsubRegs();
    };
  }, []);

  // Verify Student Account Session & Registration
  useEffect(() => {
    syncStudentAccountsFromServer().catch(() => {});
    syncRegistrationsFromServer().catch(() => {});

    const session = getActiveStudentSession();
    if (session) {
      syncQuizScoresFromServer(session.email || session.registrationNumber).then(() => {
        const freshAccounts = getStudentAccounts();
        const found = freshAccounts.find(
          (a) =>
            a.registrationNumber.toUpperCase() ===
              session.registrationNumber.toUpperCase() ||
            a.email.toLowerCase() === session.email.toLowerCase()
        );
        if (found) {
          setStudentAccount(found);
        }
      }).catch(() => {});
    }

    const verifyAccess = () => {
      const allRegs = loadMergedRegistrations(registrations);
      const allAccounts = getStudentAccounts();
      const currentSession = getActiveStudentSession();

      if (currentSession) {
        const foundAcc = allAccounts.find(
          (a) =>
            a.registrationNumber.toUpperCase() ===
              currentSession.registrationNumber.toUpperCase() ||
            a.email.toLowerCase() === currentSession.email.toLowerCase() ||
            (a.enrolledRegistrationNumbers &&
              a.enrolledRegistrationNumbers.some(
                (rn) => rn.toUpperCase() === currentSession.registrationNumber.toUpperCase()
              ))
        );
        const foundReg = allRegs.find(
          (r) =>
            r.registrationNumber.toUpperCase() ===
              currentSession.registrationNumber.toUpperCase() ||
            (foundAcc &&
              r.registrationNumber.toUpperCase() ===
                foundAcc.registrationNumber.toUpperCase()) ||
            (foundAcc &&
              r.email &&
              r.email.toLowerCase() === foundAcc.email.toLowerCase())
        );

        const studentRegs = foundAcc ? getStudentRegistrations(foundAcc.email, allRegs) : [];
        const resolvedReg = foundReg || (studentRegs.length > 0 ? studentRegs[0] : null);

        if (foundAcc) {
          setStudentAccount(foundAcc);
          if (resolvedReg) {
            setStudentRegistration({
              ...resolvedReg,
              email: foundAcc.email || resolvedReg.email,
              whatsapp: foundAcc.whatsapp || resolvedReg.whatsapp
            });
          } else {
            setStudentRegistration(null);
          }
          setAuthChecking(false);
          return true;
        } else {
          // Sesi santri sudah tidak berlaku karena akun telah dihapus Superadmin
          clearActiveStudentSession();
          setStudentAccount(null);
          setStudentRegistration(null);
        }
      }
      return false;
    };

    if (verifyAccess()) {
      return;
    }

    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (user && user.email) {
        const allRegs = loadMergedRegistrations(registrations);
        const allAccounts = getStudentAccounts();
        const emailLower = user.email.toLowerCase();

        const foundAcc = allAccounts.find(
          (a) => a.email.toLowerCase() === emailLower
        );
        const foundReg = allRegs.find(
          (r) =>
            (r.email && r.email.toLowerCase() === emailLower) ||
            (foundAcc &&
              r.registrationNumber.toUpperCase() ===
                foundAcc.registrationNumber.toUpperCase())
        );

        const studentRegs = foundAcc ? getStudentRegistrations(foundAcc.email, allRegs) : [];
        const resolvedReg = foundReg || (studentRegs.length > 0 ? studentRegs[0] : null);

        if (foundAcc) {
          setStudentAccount(foundAcc);
          if (resolvedReg) {
            setStudentRegistration({
              ...resolvedReg,
              email: foundAcc.email
            });
          } else {
            setStudentRegistration(null);
          }
          setAuthChecking(false);
          return;
        }
      }
      setAuthChecking(false);
    });

    return () => unsubAuth();
  }, [registrations]);

  // Automatic redirect to login.html?role=pelajar ONLY if user is not authenticated at all
  useEffect(() => {
    if (!authChecking && !studentAccount) {
      const timer = setTimeout(() => {
        const currentSearch = typeof window !== 'undefined' ? window.location.search : '';
        const redirectParam = currentSearch ? `&redirect=${encodeURIComponent('pelajar.html' + currentSearch)}` : '';
        window.location.replace(`./login.html?role=pelajar${redirectParam}`);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [authChecking, studentAccount]);

  const resolvedCurrentRegForHook =
    (activeRegistrationNumber
      ? enrolledRegistrations.find((r) => r.registrationNumber === activeRegistrationNumber)
      : null) ||
    enrolledRegistrations.find((r) => r.selectedProgramId === activeEnrolledProgramId) ||
    enrolledRegistrations[0] ||
    studentRegistration;

  const resolvedEnrolledProgramIdForHook =
    studentAccount && resolvedCurrentRegForHook
      ? (programs.find((p) => p.id === resolvedCurrentRegForHook.selectedProgramId)?.id ||
          resolvedCurrentRegForHook.selectedProgramId ||
          programs[0]?.id ||
          PROGRAM_TRACKS[0].id)
      : '';

  const openAttendanceModalRef = useRef<(sessionNum: number) => void>(() => {});

  // Auto-switch to attendance tab & open popup modal when URL has ?tab=absensi&session=X from WhatsApp
  useEffect(() => {
    if (typeof window === 'undefined' || !resolvedEnrolledProgramIdForHook) return;
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    const sessParam = parseInt(params.get('session') || params.get('sesi') || '', 10);

    if (tabParam === 'absensi') {
      setActiveTab('absensi');
      if (!isNaN(sessParam) && sessParam > 0) {
        setSelectedSessionForAbsen(sessParam);
        const timer = setTimeout(() => {
          if (isAttendanceSessionUnlocked(resolvedEnrolledProgramIdForHook, sessParam)) {
            openAttendanceModalRef.current(sessParam);
          }
        }, 500);
        return () => clearTimeout(timer);
      }
    }
  }, [resolvedEnrolledProgramIdForHook, attendanceUnlockVersion]);

  const requestLogoutStudent = () => {
    setShowLogoutConfirm(true);
  };

  const handleLogoutStudent = async () => {
    setIsLoggingOut(true);
    clearActiveStudentSession();
    try {
      await signOut(auth);
    } catch {
      // Ignore
    }
    window.location.replace('./login.html?role=pelajar');
  };

  const handleEnrollLevelDirectly = async (
    programToEnroll: ProgramTrack,
    explicitSchedule?: ClassSchedule,
    customGoal?: string
  ) => {
    if (!studentAccount || enrollingRef.current) return;
    const chosenSchedule =
      (explicitSchedule && isScheduleRegistrationOpen(explicitSchedule, programToEnroll)
        ? explicitSchedule
        : null) || getPreferredScheduleForProgram(programToEnroll, schedules);
    if (!isScheduleRegistrationOpen(chosenSchedule, programToEnroll)) {
      alert(`Mohon maaf, seluruh angkatan pada Level ${programToEnroll.levelNumber} saat ini sedang ditutup (OFF).`);
      return;
    }
    const targetAngkatan = chosenSchedule.angkatan?.trim() || programToEnroll.angkatan || 'Angkatan 1';
    const existingForStudent = getStudentRegistrations(
      studentAccount.email,
      loadMergedRegistrations(registrations)
    );
    const duplicateBatch = findExistingBatchEnrollment(
      existingForStudent,
      programToEnroll.id,
      targetAngkatan,
      schedules,
      programs
    );
    if (duplicateBatch) {
      alert(
        `Anda sudah terdaftar pada ${programToEnroll.title} (${targetAngkatan}) dengan nomor registrasi ${duplicateBatch.registrationNumber}.`
      );
      return;
    }
    enrollingRef.current = true;
    try {
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const newRegNo = `TL-2026-${randomDigits}`;
    const nowStr = new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date()) + ' WIB';

    const newRecord: RegistrationRecord = {
      registrationNumber: newRegNo,
      fullName: studentAccount.fullName,
      gender: studentAccount.gender || 'Laki-laki',
      email: studentAccount.email,
      whatsapp: studentAccount.whatsapp,
      occupation: studentAccount.occupation || 'Pelajar Terdaftar',
      city: studentAccount.city || 'Indonesia',
      selectedProgramId: programToEnroll.id,
      selectedProgramName: `${programToEnroll.title} (${targetAngkatan})`,
      selectedScheduleId: chosenSchedule.id,
      selectedScheduleSummary: `${chosenSchedule.batchCode} · ${chosenSchedule.days} (${chosenSchedule.timeWIB}) · ${targetAngkatan} · Online`,
      learningGoal:
        customGoal?.trim() ||
        `Menguasai kaidah ${programToEnroll.category === 'shorof' ? 'Shorof' : 'Nahwu'} secara sistematis melalui Tadribul Lughah Level ${programToEnroll.levelNumber} (${targetAngkatan}).`,
      totalTuitionIDR: chosenSchedule?.feeIDR || programToEnroll.tuitionIDR,
      registeredAt: nowStr,
      status: 'Terverifikasi — Menunggu Orientasi'
    };

    // Attach program registration to existing student account
    enrollStudentInProgram(studentAccount.email, programToEnroll.id, newRegNo);

    // Save to registrations in localStorage
    const existing = loadMergedRegistrations(registrations);
    const updated = [newRecord, ...existing];
    try {
      localStorage.setItem('tadribul_lughah_registrations_v3', JSON.stringify(updated));
      localStorage.setItem('tl_registrations_v1', JSON.stringify(updated));
    } catch {}

    // Async sync to cPanel server & Firestore
    try {
      fetch('./api.php?entity=registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [newRecord.registrationNumber]: newRecord })
      }).catch(() => {});
    } catch {}

    try {
      await setDoc(
        doc(db, 'registrations', newRecord.registrationNumber),
        registrationToPrivateFirestoreDoc(newRecord)
      );
      await setDoc(
        doc(db, 'registrationStatuses', newRecord.registrationNumber),
        registrationToPublicStatusDoc(newRecord)
      );
    } catch {}

    // Update state to immediately render full portal
    setRegistrations(updated);
    setStudentRegistration(newRecord);
    setActiveRegistrationNumber(newRegNo);
    setActiveEnrolledProgramId(programToEnroll.id);
    setEnrollmentSuccessModal({
      registrationNumber: newRegNo,
      programTitle: programToEnroll.title,
      angkatan: targetAngkatan,
      days: chosenSchedule.days,
      timeWIB: chosenSchedule.timeWIB
    });
    setToastMsg(`Alhamdulillah! Anda telah resmi memilih ${programToEnroll.title}. Silabus materi dan jadwal telah dibuka.`);
    setTimeout(() => setToastMsg(null), 4000);
    } finally {
      enrollingRef.current = false;
    }
  };

  const handleRequestDirectEnrollConfirm = (
    programToEnroll: ProgramTrack,
    explicitSchedule?: ClassSchedule,
    customGoal?: string
  ) => {
    if (!studentAccount) return;
    const chosenSchedule =
      (explicitSchedule && isScheduleRegistrationOpen(explicitSchedule, programToEnroll)
        ? explicitSchedule
        : null) || getPreferredScheduleForProgram(programToEnroll, schedules);
    if (!isScheduleRegistrationOpen(chosenSchedule, programToEnroll)) {
      alert(
        `Mohon maaf, seluruh angkatan pada Level ${programToEnroll.levelNumber} saat ini sedang ditutup (OFF).`
      );
      return;
    }
    const targetAngkatan = chosenSchedule.angkatan?.trim() || programToEnroll.angkatan || 'Angkatan 1';
    const existingForStudent = getStudentRegistrations(
      studentAccount.email,
      loadMergedRegistrations(registrations)
    );
    const duplicateBatch = findExistingBatchEnrollment(
      existingForStudent,
      programToEnroll.id,
      targetAngkatan,
      schedules,
      programs
    );
    if (duplicateBatch) {
      alert(
        `Anda sudah terdaftar pada ${programToEnroll.title} (${targetAngkatan}) dengan nomor registrasi ${duplicateBatch.registrationNumber}.`
      );
      return;
    }
    setPendingEnrollVerify({
      mode: 'direct',
      program: programToEnroll,
      schedule: chosenSchedule,
      angkatan: targetAngkatan,
      learningGoal: customGoal,
      isReEnrollment: false
    });
  };

  const handleRequestAdditionalEnrollConfirm = (
    newProgram: ProgramTrack,
    isReEnrollment?: boolean,
    explicitSchedule?: ClassSchedule | null
  ) => {
    if (!studentAccount) return;
    setUpgradeBanner(null);
    setUpgradeErrorBanner(null);
    const existingForStudent = getStudentRegistrations(
      studentAccount.email,
      loadMergedRegistrations(registrations)
    );
    const matchingSchedule =
      (explicitSchedule && isScheduleRegistrationOpen(explicitSchedule, newProgram)
        ? explicitSchedule
        : null) ||
      (isReEnrollment
        ? getNextAvailableOpenScheduleForProgram(newProgram, schedules, existingForStudent, programs)
        : getPreferredScheduleForProgram(newProgram, schedules));

    if (!matchingSchedule || !isScheduleRegistrationOpen(matchingSchedule, newProgram)) {
      setUpgradeErrorBanner(
        isReEnrollment
          ? `Anda sudah terdaftar pada seluruh angkatan yang sedang dibuka untuk ${newProgram.title} (atau pendaftaran angkatan baru sedang ditutup/OFF).`
          : `Mohon maaf, pendaftaran untuk Level ${newProgram.levelNumber} saat ini sedang ditutup (OFF).`
      );
      return;
    }

    const targetAngkatan = matchingSchedule.angkatan?.trim() || newProgram.angkatan || 'Angkatan 1';
    const duplicateBatch = findExistingBatchEnrollment(
      existingForStudent,
      newProgram.id,
      targetAngkatan,
      schedules,
      programs
    );
    if (duplicateBatch) {
      setUpgradeErrorBanner(
        `Anda sudah terdaftar di ${newProgram.title} (${targetAngkatan}) dengan nomor registrasi ${duplicateBatch.registrationNumber}. Satu akun tidak dapat mendaftar dua kali pada level dan angkatan yang sama.`
      );
      return;
    }

    setPendingEnrollVerify({
      mode: 'additional',
      program: newProgram,
      schedule: matchingSchedule,
      angkatan: targetAngkatan,
      isReEnrollment: Boolean(isReEnrollment)
    });
  };

  const handleExecuteVerifiedEnrollment = async () => {
    if (!pendingEnrollVerify) return;
    setIsConfirmingEnrollModal(true);
    try {
      if (pendingEnrollVerify.mode === 'direct') {
        await handleEnrollLevelDirectly(
          pendingEnrollVerify.program,
          pendingEnrollVerify.schedule,
          pendingEnrollVerify.learningGoal
        );
      } else {
        await handleEnrollAdditionalProgram(
          pendingEnrollVerify.program,
          pendingEnrollVerify.isReEnrollment,
          pendingEnrollVerify.schedule
        );
      }
      setPendingEnrollVerify(null);
    } finally {
      setIsConfirmingEnrollModal(false);
    }
  };

  // 1. Strict Access Lock Screen if user is not logged in with an Account at all
  if (!studentAccount) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--color-canvas)] text-[var(--color-primary)] px-6">
        <div className="w-full max-w-md bg-[var(--color-card)] border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-danger)] p-8 text-center space-y-5">
          <div className="w-11 h-11 bg-[var(--color-danger-soft)] border border-[var(--color-rule)] flex items-center justify-center mx-auto text-[var(--color-danger)]">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-danger)]">
              AKSES TERKUNCI · WAJIB LOGIN AKUN PELAJAR
            </p>
            <h1 className="text-xl font-bold text-[var(--color-primary)] font-display">
              Portal Pelajar Khusus Akun Terdaftar
            </h1>
            <p className="text-xs text-[var(--color-secondary)] leading-relaxed">
              {authChecking
                ? 'Memverifikasi sesi akun pelajar terdaftar...'
                : 'Anda belum masuk menggunakan akun pelajar terdaftar. Mengarahkan Anda ke halaman login...'}
            </p>
          </div>
          <div className="pt-2 flex flex-col gap-2.5">
            <a
              href="./login.html?role=pelajar"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-semibold atelier-btn-accent"
            >
              <Lock className="w-4 h-4" />
              <span>Masuk / Aktivasi Akun Pelajar</span>
            </a>
            <a
              href="./index.html#/pendaftaran"
              className="w-full inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold atelier-btn-outline"
            >
              Belum Memiliki Akun? Buat Akun &amp; Daftar
            </a>
          </div>
        </div>
      </div>
    );
  }

  // 2. Active Account but No Level Selected Yet: Display Level Selection Screen (No Redirect Loop!)
  if (!studentRegistration) {
    return (
      <div className="min-h-screen bg-[var(--color-canvas)] text-[var(--color-primary)] flex flex-col font-sans">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 bg-[var(--color-card)] border-b border-[var(--color-rule)]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
            <a href="./index.html" className="shrink-0">
              <BrandLogo size="sm" subtitle="Portal Pelajar" />
            </a>
            <div className="flex items-center gap-2.5">
              <ThemeToggle variant="text" />
              <div className="text-right hidden sm:block pl-2 border-l border-[var(--color-rule)]">
                <p className="text-xs font-bold text-[var(--color-primary)]">{studentAccount.fullName}</p>
                <p className="text-[11px] font-mono text-[var(--color-muted)]">ID: {studentAccount.registrationNumber}</p>
              </div>
              <button
                type="button"
                onClick={requestLogoutStudent}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[var(--color-danger)] bg-[var(--color-danger-soft)] hover:opacity-90 border border-[var(--color-rule)] transition-opacity cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          {/* Editorial Welcome Folio */}
          <div className="bg-[var(--color-card)] border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-navy)] p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-[var(--color-navy-soft)] border border-[var(--color-rule)] text-[var(--color-navy)] flex items-center justify-center shrink-0">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div className="space-y-2 min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap text-[11px]">
                  <span className="px-2 py-0.5 font-bold uppercase tracking-[0.1em] bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                    AKUN AKTIF TERDAFTAR
                  </span>
                  <span className="text-[var(--color-muted)]">
                    ID Akun: <span className="font-mono font-semibold text-[var(--color-primary)]">{studentAccount.registrationNumber}</span>
                  </span>
                  <span className="text-[var(--color-rule)]">·</span>
                  <span className="text-[var(--color-muted)]">{studentAccount.email}</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-bold text-[var(--color-primary)] font-display">
                  Ahlan wa Sahlan, {studentAccount.fullName}
                </h1>
                <p className="text-xs sm:text-sm text-[var(--color-secondary)] max-w-2xl leading-relaxed">
                  Akun Anda telah aktif di Ma&apos;had Tadribul Lughah. Saat ini Anda <strong className="text-[var(--color-primary)]">belum memilih level pembelajaran</strong>. Tentukan level yang ingin Anda pelajari di bawah ini untuk membuka silabus materi, tautan kelas online, dan pencatatan presensi.
                </p>
              </div>
            </div>
          </div>

          {/* Program Levels Grid */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-2 border-b border-[var(--color-rule)]">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-accent)]">
                  KURIKULUM BERJENJANG
                </p>
                <h2 className="text-lg font-bold font-display text-[var(--color-primary)] mt-0.5">
                  Pilih Level Pembelajaran Tersedia
                </h2>
                <p className="text-xs text-[var(--color-muted)] mt-0.5">
                  Satu akun pelajar dapat memilih dan mengikuti hingga 4 level pembelajaran berjenjang secara terstruktur.
                </p>
              </div>
              <a
                href="./index.html#/pendaftaran"
                className="text-xs font-semibold text-[var(--color-accent)] hover:underline inline-flex items-center gap-1 shrink-0"
              >
                <span>Buka Formulir Pendaftaran Lengkap</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            {(() => {
              const openPrograms = programs
                .slice(0, 4)
                .filter((prog) => isProgramHasAnyOpenSchedule(prog, schedules));
              if (openPrograms.length === 0) {
                return (
                  <div className="p-8 border border-[var(--color-rule)] bg-[var(--color-card)] text-center text-xs sm:text-sm text-[var(--color-secondary)]">
                    Saat ini belum ada level pembelajaran yang membuka pendaftaran baru. Silakan cek kembali secara berkala.
                  </div>
                );
              }
              return (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {openPrograms.map((prog) => {
                const progSchedules = schedules.filter((s) => s.programId === prog.id);
                const openProgSchedules = progSchedules.filter((s) =>
                  isScheduleRegistrationOpen(s, prog)
                );
                const isClosed = !isProgramHasAnyOpenSchedule(prog, schedules);
                const isSelectedToEnroll = !isClosed && pendingLevelId === prog.id;

                const defaultSchedule = getPreferredScheduleForProgram(prog, schedules);
                const selectedSchForProg = isSelectedToEnroll
                  ? openProgSchedules.find((s) => s.id === pendingScheduleId)
                  : undefined;
                const displaySchedule = selectedSchForProg || defaultSchedule;
                const displayAngkatan =
                  displaySchedule?.angkatan?.trim() || prog.angkatan || 'Angkatan 1';
                const displayStartDate =
                  displaySchedule?.startDate || prog.startDate || '19 November 2026';
                const displayDays = displaySchedule?.days || prog.scheduleDays;
                const displayTime = displaySchedule?.timeWIB || prog.scheduleTime;

                return (
                  <div
                    key={prog.id}
                    className={`border transition-colors flex flex-col justify-between relative overflow-hidden bg-[var(--color-card)] ${
                      isSelectedToEnroll
                        ? 'border-[var(--color-navy)] border-t-[3px]'
                        : 'border-[var(--color-rule)] hover:border-[var(--color-strong)]'
                    }`}
                  >
                    {/* Card Header */}
                    <div className="p-5 sm:p-6 border-b border-[var(--color-rule)] space-y-2.5 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-accent)] px-2.5 py-0.5 bg-[var(--color-accent-soft)]">
                          {prog.code} · {displayAngkatan}
                        </span>
                        <span className="text-xs font-semibold text-[var(--color-muted)] shrink-0">
                          {prog.category === 'shorof' ? 'Morfologi Arab' : 'Sintaksis Nahwu'}
                        </span>
                      </div>

                      <div className="pt-0.5 space-y-1.5 min-w-0">
                        <h3 className="font-display text-base sm:text-lg font-bold text-[var(--color-primary)] leading-snug">
                          {prog.title}
                        </h3>
                        <p
                          dir="rtl"
                          lang="ar"
                          className="font-arabic text-base sm:text-lg text-[var(--color-secondary)] text-right leading-[1.85] break-words"
                        >
                          {prog.arabicTitle || prog.title}
                        </p>
                      </div>

                      <p className="text-xs text-[var(--color-secondary)] leading-relaxed line-clamp-2">
                        {prog.summary || prog.targetOutcome}
                      </p>
                    </div>

                    {/* Card Body: Schedule & Pricing */}
                    <div className="p-5 sm:p-6 space-y-3 text-xs text-[var(--color-secondary)] bg-[var(--color-canvas)]">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[var(--color-muted)]">Angkatan Program</span>
                        <span className="font-semibold text-[var(--color-navy)] bg-[var(--color-navy-soft)] px-2 py-0.5">
                          {displayAngkatan}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[var(--color-muted)]">Mulai Program</span>
                        <span className="font-mono font-semibold text-[var(--color-primary)] inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                          <span>{displayStartDate}</span>
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[var(--color-muted)]">Jadwal Kelas Malam</span>
                        <span className="font-mono font-semibold text-[var(--color-primary)] text-right">
                          {displayDays} ({displayTime})
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[var(--color-muted)]">Kitab Rujukan</span>
                        <span className="font-medium text-[var(--color-primary)] text-right">
                          {prog.kitabReference}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-2.5 border-t border-[var(--color-rule)]">
                        <span className="font-semibold text-[var(--color-primary)]">Biaya Level</span>
                        <div className="text-right">
                          <span className="font-mono font-bold text-[var(--color-navy)] text-sm">
                            {formatIDR(displaySchedule?.feeIDR || prog.tuitionIDR)}
                          </span>
                          <span className="block text-[11px] font-mono text-[var(--color-muted)]">
                            Cicilan 6x: {formatIDR(Math.round((displaySchedule?.feeIDR || prog.tuitionIDR) / 6))}/bln
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Card Footer: Status & Interactive Actions */}
                    <div className="p-5 sm:p-6 bg-[var(--color-card)] border-t border-[var(--color-rule)] space-y-3">
                      {isClosed ? (
                        <div className="p-3 bg-[var(--color-danger-soft)] border border-[var(--color-rule)] text-xs text-[var(--color-danger)] flex items-center gap-2 font-medium">
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          <span>Pendaftaran Level Ini Sedang Ditutup (OFF) oleh Superadmin</span>
                        </div>
                      ) : isSelectedToEnroll ? (
                        <div className="space-y-3 pt-1">
                          <div className="p-2.5 bg-[var(--color-elevated)] border border-[var(--color-rule)] text-xs flex items-center justify-between">
                            <span className="text-[var(--color-secondary)] font-medium">Angkatan Pembelajaran:</span>
                            <span className="font-bold text-[var(--color-navy)]">
                              {displayAngkatan}
                            </span>
                          </div>

                          <div className="space-y-2">
                            <label
                              htmlFor={`portal-sch-select-${prog.id}`}
                              className="block text-xs font-semibold text-[var(--color-primary)]"
                            >
                              Pilih Jadwal Kelas Online (1 Angkatan = 1 Kelas):
                            </label>
                            <ScheduleClassSelector
                              id={`portal-sch-select-${prog.id}`}
                              schedules={openProgSchedules}
                              selectedScheduleId={displaySchedule.id}
                              programAngkatan={prog.angkatan || 'Angkatan 1'}
                              onSelect={(schId) => setPendingScheduleId(schId)}
                            />
                          </div>

                          <div className="space-y-1">
                            <label
                              htmlFor={`portal-goal-${prog.id}`}
                              className="block text-xs font-semibold text-[var(--color-primary)]"
                            >
                              Target Belajar (Opsional):
                            </label>
                            <input
                              id={`portal-goal-${prog.id}`}
                              type="text"
                              value={pendingLearningGoal}
                              onChange={(e) => setPendingLearningGoal(e.target.value)}
                              placeholder="Contoh: Menguasai baca kitab gundul..."
                              className="w-full px-3 py-2 text-xs bg-[var(--color-canvas)] border border-[var(--color-strong)] text-[var(--color-primary)] focus:outline-none focus:border-[var(--color-navy)]"
                            />
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                handleRequestDirectEnrollConfirm(prog, displaySchedule, pendingLearningGoal)
                              }
                              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold atelier-btn-accent cursor-pointer"
                            >
                              <span>
                                Konfirmasi Level {prog.levelNumber} – {displayAngkatan} ({formatIDR(displaySchedule?.feeIDR || prog.tuitionIDR)})
                              </span>
                              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setPendingLevelId('');
                                setPendingLearningGoal('');
                              }}
                              className="px-3.5 py-2.5 text-xs font-medium atelier-btn-outline cursor-pointer"
                            >
                              Batal
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setPendingLevelId(prog.id);
                            setPendingScheduleId(defaultSchedule.id);
                            setPendingLearningGoal('');
                          }}
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold atelier-btn-accent cursor-pointer"
                        >
                          <span>Pilih &amp; Daftar Level {prog.levelNumber} ({displayAngkatan})</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
                </div>
              );
            })()}
          </div>
        </main>

        <EnrollmentConfirmModal
          pending={pendingEnrollVerify}
          studentName={studentAccount.fullName}
          studentEmail={studentAccount.email}
          studentWhatsapp={studentAccount.whatsapp}
          isSubmitting={isConfirmingEnrollModal}
          onCancel={() => setPendingEnrollVerify(null)}
          onConfirm={handleExecuteVerifiedEnrollment}
        />
        <EnrollmentSuccessModal
          success={enrollmentSuccessModal}
          studentName={studentAccount.fullName}
          primaryButtonLabel="Mulai Belajar Sekarang"
          onClose={() => setEnrollmentSuccessModal(null)}
        />
        <LogoutConfirmModal
          isOpen={showLogoutConfirm}
          studentName={studentAccount.fullName}
          isLoading={isLoggingOut}
          onCancel={() => setShowLogoutConfirm(false)}
          onConfirm={handleLogoutStudent}
        />
      </div>
    );
  }

  const currentRegistration =
    (activeRegistrationNumber
      ? enrolledRegistrations.find((r) => r.registrationNumber === activeRegistrationNumber)
      : null) ||
    enrolledRegistrations.find((r) => r.selectedProgramId === activeEnrolledProgramId) ||
    enrolledRegistrations[0] ||
    studentRegistration || {
      registrationNumber: studentAccount.registrationNumber,
      fullName: studentAccount.fullName,
      email: studentAccount.email,
      whatsapp: studentAccount.whatsapp,
      occupation: studentAccount.occupation || 'Pelajar',
      city: studentAccount.city || 'Indonesia',
      selectedProgramId: 'tl-level-1',
      selectedProgramName: 'Tadribul Lughah Level 1 — Nahwu Dasar',
      selectedScheduleId: 'sch-lv1-malam',
      selectedScheduleSummary: 'Kamis & Jumat (20.00 – 22.00 WIB) · Online',
      learningGoal: 'Belajar kaidah bahasa Arab',
      totalTuitionIDR: 510000,
      registeredAt: studentAccount.createdAt,
      status: 'Terverifikasi — Menunggu Orientasi'
    };

  const enrolledProgram =
    programs.find((p) => p.id === currentRegistration.selectedProgramId) ||
    programs.find((p) => p.id === studentRegistration.selectedProgramId) ||
    programs[0] ||
    PROGRAM_TRACKS[0];

  const enrolledSchedule =
    schedules.find((s) => s.id === currentRegistration.selectedScheduleId) ||
    schedules.find(
      (s) =>
        Boolean(currentRegistration.selectedScheduleSummary) &&
        currentRegistration.selectedScheduleSummary.includes(s.batchCode)
    ) ||
    schedules.find((s) => s.programId === enrolledProgram.id) ||
    schedules[0] ||
    CLASS_SCHEDULES[0];

  const matchBatch = currentRegistration.selectedProgramName?.match(/(Angkatan\s*\d+)/i);
  const activeBatchLabel = matchBatch
    ? matchBatch[1]
    : (enrolledSchedule?.angkatan || enrolledProgram.angkatan || 'Angkatan 1');
  const isBatchGraduated =
    currentRegistration.status?.toLowerCase().includes('lulus') ||
    (currentRegistration.installmentPaidCount !== undefined &&
      currentRegistration.installmentPaidCount >= 6 &&
      currentRegistration.registrationNumber === 'TL-2026-8452');

  const isModuleDoneForCurrentRegistration = (moduleIdx: number, pekanNum: number): boolean => {
    const regNo = (currentRegistration.registrationNumber || '').toUpperCase();
    const completedKeys = studentAccount?.completedModuleKeys || [];

    // 1. Direct scoped key for this registration (e.g. TL-2026-8453-modul-0)
    if (
      completedKeys.includes(`${regNo}-modul-${moduleIdx}`) ||
      completedKeys.includes(`${regNo}-${enrolledProgram.id}-${moduleIdx}`) ||
      completedKeys.includes(`${regNo}-pekan-${pekanNum}`)
    ) {
      return true;
    }

    // 2. Backward compatibility: if this is the FIRST/primary registration of this program
    const firstRegForProgram = enrolledRegistrations.find(
      (r) => r.selectedProgramId === enrolledProgram.id
    );
    const isFirstRegistration = !firstRegForProgram || firstRegForProgram.registrationNumber.toUpperCase() === regNo;

    if (isFirstRegistration) {
      if (
        completedKeys.includes(`${enrolledProgram.id}-${moduleIdx}`) ||
        completedKeys.includes(`${enrolledProgram.id}-pekan-${pekanNum}`)
      ) {
        return true;
      }
    }

    return false;
  };

  const completedModulesForProgram = enrolledProgram.modules.filter((mod, idx) => {
    const pekanNum = getModulePekanNumber(mod.weekRange, idx);
    const scoreKey = `${enrolledProgram.id}-pekan-${pekanNum}`;
    const examStatus = isPekanExamAlreadySubmitted(
      studentAccount?.email || studentAccount?.registrationNumber || '',
      scoreKey,
      currentRegistration.registrationNumber
    );
    return isModuleDoneForCurrentRegistration(idx, pekanNum) || (examStatus.submitted && (examStatus.score ?? 0) >= 70);
  }).length;
  const totalModulesForProgram = enrolledProgram.modules.length || 4;
  const progressPercentage = Math.round(
    (completedModulesForProgram / totalModulesForProgram) * 100
  );

  // --- Kalkulasi Keuangan & Sisa Cicilan Pendidikan ---
  const totalTuition = currentRegistration.totalTuitionIDR || enrolledProgram.tuitionIDR || 510000;
  const totalInstallmentMonths = 6;
  const monthlyInstallment = Math.round(totalTuition / totalInstallmentMonths); // default Rp 85.000

  // Nominal yang sudah dibayar santri
  const paidTuition = typeof currentRegistration.paidTuitionIDR === 'number'
    ? currentRegistration.paidTuitionIDR
    : 0;

  // Jumlah cicilan yang sudah lunas (0 - 6)
  const paidInstallmentsCount = typeof currentRegistration.installmentPaidCount === 'number'
    ? currentRegistration.installmentPaidCount
    : Math.min(totalInstallmentMonths, Math.floor(paidTuition / (monthlyInstallment || 85000)));

  const basePaidTuition = Math.min(totalTuition, paidInstallmentsCount * monthlyInstallment);
  const extraAmount = Math.max(0, paidTuition - paidInstallmentsCount * monthlyInstallment);
  const remainingInstallmentsCount = Math.max(0, totalInstallmentMonths - paidInstallmentsCount);
  const remainingTuition = remainingInstallmentsCount * monthlyInstallment;
  const isTuitionFullyPaid = paidInstallmentsCount >= totalInstallmentMonths;
  const paymentProgressPercent = Math.min(100, Math.round((paidInstallmentsCount / totalInstallmentMonths) * 100));

  // --- Kalkulasi Pertemuan & Presensi Online Live Zoom ---
  const programMeetings = buildProgramMeetings(enrolledProgram, enrolledSchedule);

  const totalMeetingsCount = programMeetings.length || enrolledProgram.sessionsCount || 22;

  const studentAttendances = getStudentAttendanceRecords(
    (currentRegistration.registrationNumber || '').toUpperCase(),
    enrolledProgram.id
  );

  const attendedCount = programMeetings.filter((m) => {
    const key = `${(currentRegistration.registrationNumber || '').toUpperCase()}_${enrolledProgram.id}_s${m.sessionNumber}`;
    return studentAttendances[key]?.status === 'hadir';
  }).length;

  const excusedCount = programMeetings.filter((m) => {
    const key = `${(currentRegistration.registrationNumber || '').toUpperCase()}_${enrolledProgram.id}_s${m.sessionNumber}`;
    const st = studentAttendances[key]?.status;
    return st === 'izin' || st === 'sakit';
  }).length;

  const sickCount = programMeetings.filter((m) => {
    const key = `${(currentRegistration.registrationNumber || '').toUpperCase()}_${enrolledProgram.id}_s${m.sessionNumber}`;
    return studentAttendances[key]?.status === 'sakit';
  }).length;

  const unattendedCount = Math.max(0, totalMeetingsCount - (attendedCount + excusedCount));

  const attendanceRate = totalMeetingsCount > 0
    ? Math.round((attendedCount / totalMeetingsCount) * 100)
    : 0;

  const isAttendanceQualified = attendanceRate >= 75; // Minimal 75% kehadiran untuk kelulusan

  const handleSelectSessionForAbsen = (sessionNum: number) => {
    setSelectedSessionForAbsen(sessionNum);
    const key = `${(currentRegistration.registrationNumber || '').toUpperCase()}_${enrolledProgram.id}_s${sessionNum}`;
    const existing = studentAttendances[key];
    if (existing) {
      setAbsenStatus(existing.status);
      setAbsenNotes(existing.notes || '');
    } else {
      setAbsenStatus('hadir');
      setAbsenNotes('');
    }
  };

  const handleOpenAttendanceModal = (sessionNum: number) => {
    if (!isAttendanceSessionUnlocked(enrolledProgram.id, sessionNum)) {
      alert(`Mohon maaf, presensi untuk Pertemuan ke-${sessionNum} belum diizinkan / dibuka oleh Superadmin/Pengajar.`);
      return;
    }
    setAttendanceTargetSession(sessionNum);
    setSelectedSessionForAbsen(sessionNum);
    const key = `${(currentRegistration.registrationNumber || '').toUpperCase()}_${enrolledProgram.id}_s${sessionNum}`;
    const existing = studentAttendances[key];
    if (existing) {
      setModalAbsenStatus(existing.status);
      setModalAbsenNotes(existing.notes || '');
    } else {
      setModalAbsenStatus('hadir');
      setModalAbsenNotes('');
    }
    setIsAttendanceModalOpen(true);
  };
  openAttendanceModalRef.current = handleOpenAttendanceModal;

  const handleSaveAttendanceFromModal = () => {
    if (attendanceTargetSession === null) return;
    handleSubmitAttendance(attendanceTargetSession, modalAbsenStatus, modalAbsenNotes);
    setIsAttendanceModalOpen(false);
  };

  const handleSubmitAttendance = (sessionNum: number, status: AttendanceStatus, notes?: string) => {
    if (!isAttendanceSessionUnlocked(enrolledProgram.id, sessionNum)) {
      alert(`Mohon maaf, presensi untuk Pertemuan ke-${sessionNum} belum diizinkan oleh Superadmin.`);
      return;
    }
    const meeting = programMeetings.find((m) => m.sessionNumber === sessionNum);
    const nowStr = new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date()) + ' WIB';

    const defaultNote = status === 'hadir'
      ? 'Hadir di kelas Live Zoom'
      : status === 'izin'
        ? (notes?.trim() || 'Izin berhalangan hadir')
        : (notes?.trim() || 'Sakit berhalangan hadir');

    const entry: AttendanceEntry = {
      id: `${(currentRegistration.registrationNumber || '').toUpperCase()}_${enrolledProgram.id}_s${sessionNum}`,
      registrationNumber: (currentRegistration.registrationNumber || '').toUpperCase(),
      studentName: studentRegistration.fullName,
      programId: enrolledProgram.id,
      sessionNumber: sessionNum,
      pekanNumber: meeting?.pekanNumber || sessionNum,
      topicTitle: meeting?.title,
      status,
      notes: notes?.trim() || defaultNote,
      submittedAt: nowStr
    };

    saveStudentAttendanceEntry(entry);
    setAttendanceVersion((v) => v + 1);
    setAbsenSuccessMsg(`Alhamdulillah, presensi Pertemuan ${sessionNum} (${status.toUpperCase()}) berhasil disimpan!`);
    setTimeout(() => setAbsenSuccessMsg(null), 4000);
  };

  const handleDownloadAttendanceReport = () => {
    const regNo = currentRegistration.registrationNumber;
    let report = `========================================================================\n`;
    report += `   MA'HAD AL-BAYAN — TADRIBUL LUGHAH\n`;
    report += `   REKAPITULASI RESMI PRESENSI KEHADIRAN KELAS ONLINE LIVE ZOOM\n`;
    report += `========================================================================\n\n`;
    report += `Identitas Santri:\n`;
    report += `  Nama Lengkap     : ${studentRegistration.fullName}\n`;
    report += `  Nomor Registrasi : ${regNo}\n`;
    report += `  Email / Kontak   : ${studentRegistration.email} / ${studentRegistration.whatsapp}\n`;
    report += `  Program Belajar  : ${enrolledProgram.title}\n`;
    report += `  Jadwal & Angkatan: ${enrolledSchedule.days} (${enrolledSchedule.timeWIB}) · ${activeBatchLabel}\n`;
    report += `  Pengajar         : ${enrolledSchedule.instructor}\n`;
    report += `  Tanggal Cetak    : ${new Date().toLocaleDateString('id-ID')} WIB\n\n`;
    report += `Ringkasan Kehadiran:\n`;
    report += `  Total Pertemuan  : ${totalMeetingsCount} Pertemuan\n`;
    report += `  Jumlah Hadir     : ${attendedCount} Pertemuan\n`;
    report += `  Izin / Sakit     : ${excusedCount} Pertemuan\n`;
    report += `  Persentase Hadir : ${attendanceRate}%\n`;
    report += `  Status Kelulusan : ${isAttendanceQualified ? 'MEMENUHI SYARAT KELULUSAN (MIN. 75%)' : 'BELUM MEMENUHI SYARAT KELULUSAN (MIN. 75%)'}\n\n`;
    report += `------------------------------------------------------------------------\n`;
    report += `RINCIAN KEHADIRAN PER PERTEMUAN:\n`;
    report += `------------------------------------------------------------------------\n`;

    programMeetings.forEach((m) => {
      const key = `${(regNo || '').toUpperCase()}_${enrolledProgram.id}_s${m.sessionNumber}`;
      const rec = studentAttendances[key];
      const statusLabel = rec ? rec.status.toUpperCase() : 'BELUM ABSEN';
      report += `[Pertemuan ${String(m.sessionNumber).padStart(2, '0')}] ${m.dateStr} (${m.timeWIB})\n`;
      report += `  Materi   : ${m.title}\n`;
      report += `  Status   : ${statusLabel}\n`;
      if (rec?.submittedAt) report += `  Dicatat  : ${rec.submittedAt}\n`;
      if (rec?.notes) report += `  Catatan  : ${rec.notes}\n`;
      report += `\n`;
    });

    report += `========================================================================\n`;
    report += `Dicatat secara digital oleh Sistem Presensi Tadribul Lughah Ma'had Al-Bayan.\n`;
    report += `========================================================================\n`;

    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Rekap_Presensi_${studentRegistration.fullName.replace(/\s+/g, '_')}_${regNo}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const handleCopyText = (text: string, label: string) => {
    try {
      navigator.clipboard.writeText(text);
      showToast(`${label} berhasil disalin ke clipboard!`);
    } catch {
      showToast(`${label}: ${text}`);
    }
  };

  const getConfirmationWaUrl = (amount: number, installmentIndex?: number) => {
    const extraLine =
      extraAmount > 0
        ? `\n- Uang Tambahan / Infak: ${formatIDR(extraAmount)}`
        : '';
    const text = `Bismillah Ustadz / Admin Tadribul Lughah, saya santri terdaftar ingin konfirmasi pembayaran cicilan:\n\n- Nama Lengkap: ${currentRegistration.fullName}\n- Nomor Registrasi: ${currentRegistration.registrationNumber}\n- Program: ${enrolledProgram.title}\n- Keterangan: ${installmentIndex ? `Cicilan ke-${installmentIndex} (Bulan ke-${installmentIndex})` : 'Pembayaran Biaya Belajar'}\n- Nominal Transfer: ${formatIDR(amount)}\n- Total Terbayar Saat Ini: ${formatIDR(paidTuition)} (${paidInstallmentsCount}/${totalInstallmentMonths} Cicilan Lunas)${extraLine}\n- Bank Tujuan: Bank Syariah Indonesia (BSI)\n\nMohon diverifikasi. Syukran wa jazakumullahu khairan.`;
    return `https://wa.me/6281288419023?text=${encodeURIComponent(text)}`;
  };

  const installmentMonthsList = [
    { monthIndex: 1, monthLabel: 'Bulan ke-1 (Pekan 1–4)', note: 'DP / Registrasi Awal Kelas', dueDate: '10 November 2026' },
    { monthIndex: 2, monthLabel: 'Bulan ke-2 (Pekan 5–8)', note: 'Cicilan Pembelajaran Bulan ke-2', dueDate: '10 Desember 2026' },
    { monthIndex: 3, monthLabel: 'Bulan ke-3 (Pekan 9–12)', note: 'Cicilan Pembelajaran Bulan ke-3', dueDate: '10 Januari 2027' },
    { monthIndex: 4, monthLabel: 'Bulan ke-4 (Pekan 13–16)', note: 'Cicilan Pembelajaran Bulan ke-4', dueDate: '10 Februari 2027' },
    { monthIndex: 5, monthLabel: 'Bulan ke-5 (Pekan 17–20)', note: 'Cicilan Pembelajaran Bulan ke-5', dueDate: '10 Maret 2027' },
    { monthIndex: 6, monthLabel: 'Bulan ke-6 (Pekan 21–24)', note: 'Pelunasan Menjelang Ujian & Rapor', dueDate: '10 April 2027' }
  ];

  const getModuleStudyContent = (programId: string, idx: number) => {
    if (programId === 'tl-level-1' || !programId) {
      if (idx === 0) {
        return {
          babTitle: 'Pondasi Ilmu Nahwu & Pembagian Kalam',
          arabicBab: 'مُقَدِّمَةُ بَرْنَامَجِ التَّدْرِيبَات · الكَلِمَةُ وَأَقْسَامُهَا',
          kitabChapter: 'Al-Mabadi\' An-Nahwiyyah — Jilid 1 (Bab 1–3)',
          intro: 'Kalam dalam gramatika bahasa Arab adalah lafadz yang tersusun rapi serta memberikan faedah makna yang sempurna bagi pendengar (مُفِيدٌ بِالْوَضْعِ).',
          lessons: [
            {
              title: 'Pekan 1: Pengenalan Silabus & Hakikat Bahasa Arab',
              desc: 'Tujuan mempelajari Nahwu adalah menjaga lisan dari kesalahan dalam membaca Al-Qur\'an, Hadits, dan kitab-kitab para ulama.'
            },
            {
              title: 'Pekan 2: Pembagian Kata (Isim, Fi\'il, dan Huruf)',
              desc: 'Setiap kata dalam bahasa Arab pasti termasuk dalam salah satu dari tiga kategori: Isim (Kata Benda/Sifat), Fi\'il (Kata Kerja), atau Huruf (Kata Tugas).'
            },
            {
              title: 'Pekan 3: Karakteristik & Tanda-Tanda Isim',
              desc: 'Isim memiliki tanda khas: menerima Kasrah (خَفْضٌ), Tanwin (تَنْوِينٌ), Alif Lam (الأَلِفُ وَاللَّامُ), serta didahului huruf-huruf Jar (حُرُوفُ الجَرِّ).'
            }
          ],
          rules: [
            'Isim (اسم): Kata yang mempunyai makna tersendiri dan tidak terikat dengan waktu lampau, sekarang, atau masa depan (contoh: زَيْدٌ, كِتَابٌ, مَسْجِدٌ).',
            'Fi\'il (فعل): Kata yang menunjukkan terjadinya suatu perbuatan dan terikat dengan dimensi waktu: Madhi (lampau), Mudhari\' (sekarang/akan datang), atau Amr (perintah).',
            'Huruf (حرف): Kata penghubung atau tugas yang tidak memiliki makna mandiri kecuali dirangkaikan dengan isim atau fi\'il (contoh: مِنْ, إِلَى, عَنْ, عَلَى, فِي).'
          ],
          examples: [
            {
              ar: 'جَاءَ زَيْدٌ إِلَى الْمَسْجِدِ',
              tr: 'Zaid telah datang ke masjid (جَاءَ = Fi\'il Madhi, زَيْدٌ = Isim ber-tanwin, إِلَى = Huruf Jar, الْمَسْجِدِ = Isim ber-Alif Lam dan berharokat kasrah).'
            },
            {
              ar: 'كَتَبَ الطَّالِبُ الدَّرْسَ بِالْقَلَمِ',
              tr: 'Pelajar itu telah menulis pelajaran dengan pena.'
            },
            {
              ar: 'قَدْ أَفْلَحَ الْمُؤْمِنُونَ',
              tr: 'Sungguh beruntunglah orang-orang yang beriman (قَدْ = Tanda Fi\'il Madhi أَفْلَحَ).'
            }
          ]
        };
      } else if (idx === 1) {
        return {
          babTitle: 'Pembahasan Isim: Bangunan, Jenis & Tashrif Dasar',
          arabicBab: 'الاسْمُ: بِنْيَتُهُ وَنَوْعُهُ (المُذَكَّرُ وَالمُؤَنَّثُ)',
          kitabChapter: 'Al-Mabadi\' An-Nahwiyyah — Jilid 1 (Bab 4–6)',
          intro: 'Mempelajari klasifikasi isim ditinjau dari susunan huruf akhirnya serta jenis kelamin gramatikal (mudzakkar dan mu\'annats).',
          lessons: [
            {
              title: 'Pekan 4: Isim Shahih, Maqshur, Manqush, dan Mamdud',
              desc: 'Mengenal bentuk huruf akhir isim untuk menentukan kaidah penulisan dan i\'rab di level berikutnya.'
            },
            {
              title: 'Pekan 5: Isim Mudzakkar (Maskulin)',
              desc: 'Kategori kata benda untuk laki-laki, baik manusia, hewan, maupun benda mati yang disepakati secara gramatikal.'
            },
            {
              title: 'Pekan 6: Isim Mu\'annats (Feminin) & Tanda-Tandanya',
              desc: 'Mengenal Ta\' Marbuthah (ـة), Alif Maqshurah (ى), Alif Mamdudah (اء), serta mu\'annats majazi (seperti شَمْسٌ, أَرْضٌ).'
            }
          ],
          rules: [
            'Mudzakkar adalah bentuk asal kata yang tidak memiliki tanda mu\'annats (contoh: مُعَلِّمٌ, بَابٌ, قَلَمٌ).',
            'Mu\'annats Haqiqi menunjukkan perempuan bernyawa (contoh: فَاطِمَةُ, بَقَرَةٌ), sedangkan Mu\'annats Majazi adalah benda yang diberlakukan perempuan oleh orang Arab (contoh: عَيْنٌ, نَفْسٌ).'
          ],
          examples: [
            {
              ar: 'هَذَا كِتَابٌ مُفِيدٌ وَهَذِهِ مَدْرَسَةٌ كَبِيرَةٌ',
              tr: 'Ini adalah kitab yang bermanfaat (Mudzakkar) dan ini adalah sekolah yang besar (Mu\'annats).'
            },
            {
              ar: 'طَلَعَتِ الشَّمْسُ عَلَى الأَرْضِ',
              tr: 'Matahari telah terbit di atas bumi (الشَّمْسُ dan الأَرْضُ mu\'annats majazi).'
            }
          ]
        };
      } else if (idx === 2) {
        return {
          babTitle: 'Isim: Jumlah, Kejelasan & I\'rab Awal',
          arabicBab: 'العَدَدُ وَالتَّعْيِينُ (المُفْرَدُ وَالمُثَنَّى وَالجَمْعُ وَالنَّكِرَةُ وَالمَعْرِفَةُ)',
          kitabChapter: 'Al-Mabadi\' An-Nahwiyyah — Jilid 1 (Bab 7–11)',
          intro: 'Mempelajari pembagian isim dari segi kuantitas bilangan (1, 2, atau jamak) serta status definit (ma\'rifah) dan indefinit (nakirah).',
          lessons: [
            {
              title: 'Pekan 7: Isim Mufrad & Mutsanna (Dua)',
              desc: 'Rumus pembentukan mutsanna dengan menambahkan alif-nun (ـَانِ) atau ya-nun (ـَيْنِ).'
            },
            {
              title: 'Pekan 8: Jamak Mudzakkar Salim, Mu\'annats Salim & Jamak Taksir',
              desc: 'Perubahan bentuk jamak teratur dan jamak yang pecah polanya.'
            },
            {
              title: 'Pekan 9: Isim Nakirah & 6 Macam Isim Ma\'rifah',
              desc: 'Dhamir, Isim Alam, Isim Isyarah, Isim Maushul, Isim ber-Alif Lam, dan Isim Mudhaf.'
            }
          ],
          rules: [
            'Mufrad = 1 (قَلَمٌ), Mutsanna = 2 (قَلَمَانِ), Jamak = 3 atau lebih (أَقْلَامٌ).',
            'Nakirah bersifat umum (رَجُلٌ = seorang lelaki), Ma\'rifah bersifat khusus (الرَّجُلُ = lelaki tersebut).'
          ],
          examples: [
            {
              ar: 'حَضَرَ الْمُعَلِّمَانِ وَالْمُعَلِّمُونَ',
              tr: 'Dua orang guru dan para guru telah hadir.'
            },
            {
              ar: 'قَرَأْتُ كِتَابَ اللهِ فِي الْبَيْتِ',
              tr: 'Saya telah membaca kitab Allah di rumah (كِتَابَ ma\'rifah karena mudhaf kepada lafadz Jalalah).'
            }
          ]
        };
      } else {
        return {
          babTitle: 'Kaidah Fi\'il & Pondasi I\'rab',
          arabicBab: 'الفِعْلُ وَمَبَادِئُ الإِعْرَابِ (المَاضِي وَالمُضَارِعُ وَالأَمْرُ)',
          kitabChapter: 'Al-Mabadi\' An-Nahwiyyah — Jilid 1 (Bab 12–15)',
          intro: 'Memahami perubahan kata kerja (Fi\'il) dan konsep dasar I\'rab sebagai puncak kaidah Nahwu dalam bahasa Arab.',
          lessons: [
            {
              title: 'Pekan 10: Fi\'il Shahih Akhir vs Mu\'tal Akhir',
              desc: 'Kata kerja yang diakhiri huruf shahih atau huruf illah (waw, alif, ya).'
            },
            {
              title: 'Pekan 11: Fi\'il Madhi, Mudhari\', dan Amr',
              desc: 'Mabni dan mu\'rab pada kata kerja dalam kalimat.'
            },
            {
              title: 'Pekan 12: Pengenalan 4 Keadaan I\'rab',
              desc: 'Rafa\' (الرَّفْعُ), Nashab (النَّصْبُ), Khafdh/Jar (الخَفْضُ), dan Jazm (الجَزْمُ).'
            }
          ],
          rules: [
            'Fi\'il Madhi asalnya mabni di atas fathah (كَتَبَ).',
            'Fi\'il Mudhari\' asalnya mu\'rab dan marfu\' dengan dhammah jika tidak didahului amil (يَكْتُبُ).',
            'Fi\'il Amr asalnya mabni di atas sukun (اكْتُبْ).'
          ],
          examples: [
            {
              ar: 'يَكْتُبُ زَيْدٌ رِسَالَةً جَدِيدَةً',
              tr: 'Zaid sedang menulis surat yang baru (يَكْتُبُ = Fi\'il Mudhari\' marfu\').'
            },
            {
              ar: 'لَنْ يَنْجَحَ الْكَسْلَانُ',
              tr: 'Orang yang malas tidak akan berhasil (يَنْجَحَ = Manshub karena didahului لَنْ).'
            }
          ]
        };
      }
    }

    return {
      babTitle: `Silabus Modul ${idx + 1}: ${enrolledProgram.modules[idx]?.topic || 'Materi Inti'}`,
      arabicBab: enrolledProgram.modules[idx]?.arabicTerm || 'دِرَاسَاتٌ نَحْوِيَّةٌ وَصَرْفِيَّةٌ',
      kitabChapter: `${enrolledProgram.kitabReference} (Modul ${idx + 1})`,
      intro: `Modul pekan ${enrolledProgram.modules[idx]?.weekRange || '1–3'} pada program ${enrolledProgram.title}. Target: ${enrolledProgram.modules[idx]?.outcome || 'Menguasai materi'}`,
      lessons: [
        {
          title: `Pertemuan 1: Pengantar Bab ${idx + 1}`,
          desc: 'Penjelasan teori kaidah kitab rujukan dan takhrij kaidah.'
        },
        {
          title: `Pertemuan 2: Bedah Kitab & Qawa\'id`,
          desc: 'Latihan membaca nash kitab gundul dan pengenalan tarakib.'
        },
        {
          title: `Pertemuan 3: Praktik I\'rab / Tashrif Mandiri`,
          desc: 'Tadribat aplikatif dari ayat-ayat Al-Qur\'an dan matan kitab.'
        }
      ],
      rules: [
        'Kaidah dipelajari secara bertahap bersama ustadz pembina pada kelas malam live.',
        'Setiap kaidah dilengkapi dengan contoh i\'rab kalimat lengkap ber-harokat.'
      ],
      examples: [
        {
          ar: 'العِلْمُ يَرْفَعُ بَيْتًا لَا عِمَادَ لَهُ',
          tr: 'Ilmu meninggikan rumah yang tiada bertiang.'
        },
        {
          ar: 'وَالجَهْلُ يَهْدِمُ بَيْتَ العِزِّ وَالشَّرَفِ',
          tr: 'Sedangkan kebodohan meruntuhkan rumah kemuliaan dan kehormatan.'
        }
      ]
    };
  };

  const handleDownloadModuleContent = (mod: {
    weekRange: string;
    topic: string;
    arabicTerm: string;
    outcome: string;
  }) => {
    const details = getModuleStudyContent(enrolledProgram.id, openedModuleIndex ?? 0);
    const content = [
      '==============================================================',
      '      TADRIBUL LUGHAH — DIKTAT & MODUL PEMBELAJARAN           ',
      '==============================================================',
      `Program Level      : ${enrolledProgram.title}`,
      `Kitab Rujukan      : ${enrolledProgram.kitabReference}`,
      `Pekan Pembahasan   : ${mod.weekRange}`,
      `Judul Materi       : ${mod.topic}`,
      `Istilah Arab       : ${mod.arabicTerm}`,
      `Target Capaian     : ${mod.outcome}`,
      `Pelajar Terdaftar  : ${currentRegistration.fullName} (${currentRegistration.registrationNumber})`,
      '--------------------------------------------------------------',
      'RINGKASAN KAIDAH & MATERI PEMBAHASAN:',
      `Pengantar: ${details.intro}`,
      '',
      'Kaidah-Kaidah Utama:',
      ...details.rules.map((r, i) => `  ${i + 1}. ${r}`),
      '',
      'Contoh Kalimat (Al-Amtsilah):',
      ...details.examples.map((ex, i) => `  ${i + 1}. ${ex.ar}\n     Artinya: ${ex.tr}`),
      '==============================================================',
      'Hak Cipta Modul Resmi — Lembaga Tadribul Lughah (pelajar.html)'
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Modul_${mod.weekRange.replace(/\s+/g, '_')}_${enrolledProgram.code}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleToggleModuleComplete = (moduleIndex: number) => {
    if (!studentAccount) return;
    const regNo = (currentRegistration.registrationNumber || '').toUpperCase();
    const primaryKey = `${regNo}-modul-${moduleIndex}`;
    const legacyKey = `${enrolledProgram.id}-${moduleIndex}`;

    const currentCompleted = Array.isArray(studentAccount.completedModuleKeys)
      ? [...studentAccount.completedModuleKeys]
      : [];

    const mod = enrolledProgram.modules[moduleIndex];
    const pekanNum = getModulePekanNumber(mod?.weekRange || '', moduleIndex);
    const isCurrentlyDone = isModuleDoneForCurrentRegistration(moduleIndex, pekanNum);

    const firstRegForProgram = enrolledRegistrations.find(
      (r) => r.selectedProgramId === enrolledProgram.id
    );
    const isFirstRegistration = !firstRegForProgram || firstRegForProgram.registrationNumber.toUpperCase() === regNo;

    let updatedKeys: string[];
    if (isCurrentlyDone) {
      updatedKeys = currentCompleted.filter(
        (k) =>
          k !== primaryKey &&
          k !== `${regNo}-${enrolledProgram.id}-${moduleIndex}` &&
          k !== `${regNo}-pekan-${pekanNum}` &&
          (!isFirstRegistration || (k !== legacyKey && k !== `${enrolledProgram.id}-pekan-${pekanNum}`))
      );
    } else {
      updatedKeys = [...currentCompleted, primaryKey];
    }

    const updatedAccount: StudentAccount = {
      ...studentAccount,
      completedModuleKeys: updatedKeys
    };
    setStudentAccount(updatedAccount);
    saveStudentAccount(updatedAccount);
  };

  const handleEnrollAdditionalProgram = async (
    newProgram: ProgramTrack,
    isReEnrollment?: boolean,
    explicitSchedule?: ClassSchedule | null
  ) => {
    if (!studentAccount || enrollingRef.current) return;
    setUpgradeBanner(null);
    setUpgradeErrorBanner(null);

    const existingForStudent = getStudentRegistrations(
      studentAccount.email,
      loadMergedRegistrations(registrations)
    );
    const matchingSchedule =
      (explicitSchedule && isScheduleRegistrationOpen(explicitSchedule, newProgram)
        ? explicitSchedule
        : null) ||
      (isReEnrollment
        ? getNextAvailableOpenScheduleForProgram(newProgram, schedules, existingForStudent, programs)
        : getPreferredScheduleForProgram(newProgram, schedules));

    if (!matchingSchedule || !isScheduleRegistrationOpen(matchingSchedule, newProgram)) {
      setUpgradeErrorBanner(
        isReEnrollment
          ? `Anda sudah terdaftar pada seluruh angkatan yang sedang dibuka untuk ${newProgram.title} (atau pendaftaran angkatan baru sedang ditutup/OFF).`
          : `Mohon maaf, pendaftaran untuk Level ${newProgram.levelNumber} saat ini sedang ditutup (OFF).`
      );
      return;
    }

    const targetAngkatan = matchingSchedule.angkatan?.trim() || newProgram.angkatan || 'Angkatan 1';
    const duplicateBatch = findExistingBatchEnrollment(
      existingForStudent,
      newProgram.id,
      targetAngkatan,
      schedules,
      programs
    );
    if (duplicateBatch) {
      setUpgradeErrorBanner(
        `Anda sudah terdaftar di ${newProgram.title} (${targetAngkatan}) dengan nomor registrasi ${duplicateBatch.registrationNumber}. Satu akun tidak dapat mendaftar dua kali pada level dan angkatan yang sama.`
      );
      return;
    }

    enrollingRef.current = true;
    try {
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const newRegNo = `TL-2026-${randomDigits}`;
    const nowStr =
      new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }).format(new Date()) + ' WIB';

    const newReg: RegistrationRecord = {
      registrationNumber: newRegNo,
      fullName: studentAccount.fullName,
      gender: studentAccount.gender || 'Laki-laki',
      email: studentAccount.email,
      whatsapp: studentAccount.whatsapp,
      occupation: studentAccount.occupation || 'Pelajar Terdaftar',
      city: studentAccount.city || 'Indonesia',
      selectedProgramId: newProgram.id,
      selectedProgramName: `${newProgram.title} (${targetAngkatan})`,
      selectedScheduleId: matchingSchedule.id,
      selectedScheduleSummary: `${matchingSchedule.batchCode} · ${matchingSchedule.days} (${matchingSchedule.timeWIB}) · ${targetAngkatan} · Online`,
      learningGoal: isReEnrollment
        ? `Mengulang & memantapkan materi ${newProgram.title} di ${targetAngkatan}.`
        : `Mempelajari ${newProgram.title} (${targetAngkatan}) dengan akun terdaftar.`,
      totalTuitionIDR: matchingSchedule?.feeIDR || newProgram.tuitionIDR,
      registeredAt: nowStr,
      status: 'Terverifikasi — Menunggu Orientasi'
    };

    enrollStudentInProgram(studentAccount.email, newProgram.id, newRegNo);
    const updatedAccounts = getStudentAccounts();
    const freshAcc = updatedAccounts.find(
      (a) => a.email.toLowerCase() === studentAccount.email.toLowerCase()
    );
    if (freshAcc) {
      setStudentAccount(freshAcc);
    }

    try {
      const merged = loadMergedRegistrations(registrations);
      merged.unshift(newReg);
      setRegistrations(merged);
      localStorage.setItem('tadribul_lughah_registrations_v3', JSON.stringify(merged));
      await setDoc(
        doc(db, 'registrations', newReg.registrationNumber),
        registrationToPrivateFirestoreDoc(newReg)
      );
      await setDoc(
        doc(db, 'registrationStatuses', newReg.registrationNumber),
        registrationToPublicStatusDoc(newReg)
      );
      await fetch('./api.php?entity=registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [newReg.registrationNumber]: newReg })
      }).catch(() => {});
    } catch {
      // Ignored
    }

    setActiveRegistrationNumber(newRegNo);
    setActiveEnrolledProgramId(newProgram.id);
    setStudentRegistration(newReg);
    setEnrollmentSuccessModal({
      registrationNumber: newRegNo,
      programTitle: newProgram.title,
      angkatan: targetAngkatan,
      days: matchingSchedule.days,
      timeWIB: matchingSchedule.timeWIB,
      isReEnrollment: Boolean(isReEnrollment)
    });
    setUpgradeBanner(
      isReEnrollment
        ? `Alhamdulillah! Pendaftaran ulang ${newProgram.title} (${targetAngkatan}) berhasil ditambahkan ke akun Anda! Nomor Registrasi baru: ${newRegNo}. Seluruh riwayat dan kelulusan angkatan sebelumnya tetap aman tersimpan di akun Anda.`
        : `Pendaftaran ${newProgram.title} (${targetAngkatan}) berhasil ditambahkan ke akun Anda! Nomor Registrasi: ${newRegNo}.`
    );
    } finally {
      enrollingRef.current = false;
    }
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordBanner(null);

    if (newPassword.trim().length < 6) {
      setPasswordBanner({
        type: 'error',
        text: 'Kata sandi baru minimal harus terdiri dari 6 karakter.'
      });
      return;
    }

    if (newPassword.trim() !== confirmPassword.trim()) {
      setPasswordBanner({
        type: 'error',
        text: 'Konfirmasi kata sandi tidak cocok.'
      });
      return;
    }

    const updatedAcc: StudentAccount = {
      ...studentAccount,
      password: newPassword.trim()
    };
    setStudentAccount(updatedAcc);
    saveStudentAccount(updatedAcc);
    setNewPassword('');
    setConfirmPassword('');
    setPasswordBanner({
      type: 'success',
      text: 'Kata sandi akun pelajar Anda berhasil diperbarui.'
    });
  };

  const handleDownloadStudentCard = () => {
    const content = [
      '==============================================================',
      '     KARTU TANDA PELAJAR TERDAFTAR — TADRIBUL LUGHAH          ',
      '==============================================================',
      `Nomor Registrasi   : ${studentRegistration.registrationNumber}`,
      `Nama Lengkap       : ${studentRegistration.fullName}`,
      `Email Akun Pelajar : ${studentAccount.email}`,
      `Nomor WhatsApp     : ${studentAccount.whatsapp}`,
      `Domisili           : ${studentRegistration.city}`,
      `Status Pembayaran : ${isTuitionFullyPaid ? 'Lunas Penuh (6/6)' : paidInstallmentsCount > 0 ? `Cicilan ${paidInstallmentsCount}/6 Lunas` : 'Belum Lunas (Bulan 1)'}`,
      '--------------------------------------------------------------',
      'KELAS MALAM ONLINE YANG DIIKUTI (20.00 – 22.00 WIB):',
      `Level Program      : ${enrolledProgram.title}`,
      `Hari & Jam Belajar : ${enrolledSchedule.days} (${enrolledSchedule.timeWIB})`,
      `Kode Kelas Online  : ${enrolledSchedule.batchCode} — ${enrolledSchedule.modeLabel}`,
      `Pengajar Pengampu  : ${enrolledSchedule.instructor}`,
      `Kitab Rujukan      : ${enrolledProgram.kitabReference}`,
      `Biaya Pendidikan   : ${formatIDR(enrolledProgram.tuitionIDR)} / Level (Cicilan 6x ${formatIDR(Math.round(enrolledProgram.tuitionIDR / 6))}/bln)`,
      `Progres Modul      : ${completedModulesForProgram} dari ${totalModulesForProgram} Modul (${progressPercentage}%)`,
      '==============================================================',
      'Akun Pelajar Resmi — Portal Akademik Tadribul Lughah (pelajar.html)'
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Kartu_Pelajar_${studentRegistration.registrationNumber}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <StudentAppShell
      activePage="portal"
      pageTitle="Dashboard Portal Pelajar"
      pageSubtitle={`${currentRegistration.fullName} · ${studentAccount.email}`}
      studentBadge={`${enrolledProgram.code} · ${currentRegistration.registrationNumber}`}
      onLogout={requestLogoutStudent}
      sidebarExtra={
        <div className="space-y-0.5">
          <p className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-muted)]">
            Menu Portal
          </p>
          {[
            { id: 'dashboard' as PortalTab, label: 'Kelas Malam & Zoom', icon: Video, badge: null as string | null, accentBadge: false },
            { id: 'kalender' as PortalTab, label: 'Kalender Pendidikan', icon: CalendarDays, badge: null as string | null, accentBadge: false },
            { id: 'absensi' as PortalTab, label: 'Absensi Online', icon: CalendarCheck, badge: `${attendedCount}/${totalMeetingsCount}`, accentBadge: false },
            { id: 'modul' as PortalTab, label: 'Progres Modul', icon: BookOpen, badge: `${completedModulesForProgram}/${totalModulesForProgram}`, accentBadge: false },
            { id: 'pembayaran' as PortalTab, label: 'Biaya & Cicilan', icon: CreditCard, badge: !isTuitionFullyPaid ? `${remainingInstallmentsCount}x` : null, accentBadge: true },
            { id: 'akun' as PortalTab, label: 'Kartu & Akun', icon: UserCheck, badge: null, accentBadge: false }
          ].map((item) => {
            const Icon = item.icon;
            const isCurrent = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileNavOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 text-xs transition-colors cursor-pointer text-left border-l-2 ${
                  isCurrent
                    ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] font-bold border-[var(--color-accent)]'
                    : 'border-transparent text-[var(--color-secondary)] hover:bg-[var(--color-elevated)] hover:text-[var(--color-primary)] font-medium'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge && (
                  <span
                    className={`text-[11px] font-bold tabular-nums px-1.5 py-0.5 ${
                      item.accentBadge
                        ? 'bg-[var(--color-warning-soft)] text-[var(--color-warning)]'
                        : 'text-[var(--color-muted)]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      }
    >
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-5 right-5 z-50 atelier-obsidian px-4 py-3 text-xs flex items-center gap-2.5 border border-white/15 animate-in fade-in">
          <Sparkles className="w-4 h-4 text-[#DFBE7D] shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Flat Hairline Sub-Tabs Strip (Zero Pill Soup, No Native Scrollbar) */}
      <div className="bg-[var(--color-card)] border-b border-[var(--color-rule)] px-4 lg:px-10 overflow-x-auto no-scrollbar">
        <div className="max-w-[1200px] mx-auto flex items-center gap-6 min-w-max">
          {[
            { id: 'dashboard' as PortalTab, label: 'Kelas Malam & Zoom', meta: null as string | null },
            { id: 'kalender' as PortalTab, label: 'Kalender Pendidikan', meta: null as string | null },
            { id: 'absensi' as PortalTab, label: 'Absensi', meta: `${attendedCount}/${totalMeetingsCount}` },
            { id: 'modul' as PortalTab, label: 'Modul', meta: `${completedModulesForProgram}/${totalModulesForProgram}` },
            { id: 'pembayaran' as PortalTab, label: 'Biaya & Cicilan', meta: !isTuitionFullyPaid ? `${remainingInstallmentsCount}x` : 'Lunas' },
            { id: 'akun' as PortalTab, label: 'Kartu & Akun', meta: null }
          ].map((tab) => {
            const isCurrent = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setMobileNavOpen(false);
                }}
                className={`py-3.5 text-xs font-semibold whitespace-nowrap border-b-2 flex items-center gap-2 cursor-pointer transition-colors ${
                  isCurrent
                    ? 'border-[var(--color-accent)] text-[var(--color-primary)]'
                    : 'border-transparent text-[var(--color-muted)] hover:text-[var(--color-primary)]'
                }`}
              >
                <span>{tab.label}</span>
                {tab.meta && (
                  <span
                    className={`text-[11px] font-bold tabular-nums ${
                      tab.id === 'pembayaran' && !isTuitionFullyPaid
                        ? 'text-[var(--color-accent)]'
                        : 'text-[var(--color-muted)]'
                    }`}
                  >
                    {tab.meta}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Integrated Architectural Class / Registration Switcher Bar */}
      <div className="bg-[var(--color-card)] border-b border-[var(--color-rule)] px-4 lg:px-10">
        <div className="max-w-[1200px] mx-auto py-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-muted)] whitespace-nowrap mr-1">
              Kelas Terdaftar ({enrolledRegistrations.length})
            </span>
            {enrolledRegistrations.map((reg) => {
              const prog = programs.find((p) => p.id === reg.selectedProgramId) || programs[0];
              const isActive = reg.registrationNumber === currentRegistration.registrationNumber;
              const isPaidFull = Boolean(reg.installmentPaidCount && reg.installmentPaidCount >= 6);
              const regBatchMatch = reg.selectedProgramName?.match(/(Angkatan\s*\d+)/i);
              const batchLabel = regBatchMatch ? regBatchMatch[1] : (prog.angkatan || 'Angkatan 1');
              const payLabel = isPaidFull ? 'Lunas' : `${reg.installmentPaidCount || 0}/6`;

              return (
                <button
                  key={reg.registrationNumber}
                  type="button"
                  onClick={() => handleSelectRegistration(reg)}
                  title={`${prog.title} · ${batchLabel} · No. Reg ${reg.registrationNumber}`}
                  className={`h-8 px-3 text-xs font-semibold whitespace-nowrap inline-flex items-center gap-2 transition-colors cursor-pointer shrink-0 ${
                    isActive
                      ? 'atelier-btn-accent'
                      : 'bg-[var(--color-elevated)] text-[var(--color-primary)] border border-[var(--color-rule)] hover:border-[var(--color-strong)]'
                  }`}
                >
                  <span>{prog.code}</span>
                  <span className="opacity-60">·</span>
                  <span>{batchLabel}</span>
                  <span className="opacity-60">·</span>
                  <span className="tabular-nums">{payLabel}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('modul')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-accent)] hover:underline transition-colors shrink-0 self-start md:self-auto cursor-pointer"
          >
            <span>+ Daftar Level Lainnya</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Student Portal Content */}
      <div className="max-w-[1200px] w-full mx-auto px-4 lg:px-10 py-6 sm:py-8">
        <div className="min-w-0 w-full">
          <div className="space-y-8">

          {/* =====================================================================
              TAB KALENDER PENDIDIKAN PESERTA (LEVEL 1–4)
             ===================================================================== */}
          {activeTab === 'kalender' && (
            <AcademicCalendarView
              programs={programs}
              schedules={schedules}
              enrolledProgramId={enrolledProgram.id}
              enrolledAngkatan={activeBatchLabel}
              enrolledScheduleId={enrolledSchedule?.id}
            />
          )}

          {/* =====================================================================
              TAB 1: DASHBOARD KELAS MALAM & RUANG ZOOM
             ===================================================================== */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              {/* Editorial Welcome Masthead Folio (Airy Light/Slate Card + Single Calm Navy Signature Well) */}
              <section className="bg-[var(--color-card)] border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-navy)]">
                <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
                  {/* Left 7 Cols: Greeting, Arabic Title, Active Class Summary */}
                  <div className="lg:col-span-7 xl:col-span-8 space-y-3 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-accent)]">
                      <span>AKUN PELAJAR TERVERIFIKASI</span>
                      <span className="text-[var(--color-strong)]">·</span>
                      <span className="tabular-nums">NO. REG {currentRegistration.registrationNumber}</span>
                      <span className="text-[var(--color-strong)]">·</span>
                      <span>
                        {isTuitionFullyPaid
                          ? 'LUNAS 6/6'
                          : paidInstallmentsCount > 0
                            ? `CICILAN ${paidInstallmentsCount}/6`
                            : 'BULAN 1'}
                      </span>
                    </div>

                    <h2 className="text-2xl sm:text-[30px] font-bold text-[var(--color-primary)] font-display tracking-[-0.02em] leading-tight">
                      Ahlan wa Sahlan, {currentRegistration.fullName}
                    </h2>

                    {enrolledProgram.arabicTitle && (
                      <div className="flex items-center gap-3 pt-0.5 min-w-0">
                        <span className="w-8 h-[2px] bg-[var(--color-ochre-display)] shrink-0" aria-hidden="true" />
                        <p
                          dir="rtl"
                          lang="ar"
                          className="font-arabic text-lg sm:text-[22px] font-bold text-[var(--color-primary)] leading-[1.85] break-words min-w-0"
                        >
                          {enrolledProgram.arabicTitle}
                        </p>
                      </div>
                    )}

                    <p className="text-xs sm:text-sm text-[var(--color-secondary)] max-w-[62ch] leading-relaxed">
                      Terdaftar aktif pada{' '}
                      <strong className="text-[var(--color-primary)] font-semibold">{enrolledProgram.title}</strong> ({activeBatchLabel}). Sesi pembelajaran berlangsung secara online setiap{' '}
                      <strong className="text-[var(--color-primary)] font-semibold">{enrolledSchedule.days}</strong> pukul{' '}
                      <strong className="text-[var(--color-primary)] font-semibold tabular-nums">{enrolledSchedule.timeWIB}</strong>.
                    </p>
                  </div>

                  {/* Right 5 Cols: Calm Navy Signature Progress Well */}
                  <div className="lg:col-span-5 xl:col-span-4 atelier-obsidian border-t-[3px] border-t-[#DFBE7D] p-5 sm:p-6 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-on-obsidian-muted)]">
                        Capaian Modul Level {enrolledProgram.levelNumber}
                      </span>
                      <span className="text-[11px] font-semibold text-[#DFBE7D] tabular-nums">
                        {activeBatchLabel}
                      </span>
                    </div>

                    <div className="flex items-baseline gap-3">
                      <span className="font-display text-4xl font-extrabold text-[var(--color-on-obsidian)] tracking-[-0.03em] tabular-nums leading-none">
                        {progressPercentage}%
                      </span>
                      <span className="text-xs font-medium text-[var(--color-on-obsidian-muted)] tabular-nums">
                        {completedModulesForProgram} / {totalModulesForProgram} Modul Selesai
                      </span>
                    </div>

                    <div className="w-full h-1.5 bg-white/15 overflow-hidden">
                      <div
                        className="h-full bg-[#DFBE7D] transition-all duration-300"
                        style={{ width: `${progressPercentage}%` }}
                      />
                    </div>

                    <div className="pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--color-on-obsidian-muted)] tabular-nums">
                      <span>Presensi: {attendanceRate}% ({attendedCount}/{totalMeetingsCount})</span>
                      <span>
                        Biaya: {isTuitionFullyPaid ? 'Lunas 6/6' : `${paidInstallmentsCount}/6 Cicilan`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Integrated 4-Cell Academic Metadata Strip */}
                <div className="border-t border-[var(--color-rule)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--color-rule)]">
                  <div className="p-4 sm:p-5 space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--color-muted)]">
                      Jadwal Kelas Malam
                    </p>
                    <p className="text-xs sm:text-[13px] font-bold text-[var(--color-primary)] tabular-nums">
                      {enrolledSchedule.days} · {enrolledSchedule.timeWIB}
                    </p>
                    <p className="text-[11px] font-semibold text-[var(--color-accent)]">
                      Mulai {enrolledSchedule.startDate || enrolledProgram.startDate || '19 November 2026'}
                    </p>
                  </div>

                  <div className="p-4 sm:p-5 space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--color-muted)]">
                      Pengajar Pengampu
                    </p>
                    <p className="text-xs sm:text-[13px] font-bold text-[var(--color-primary)]">
                      {enrolledSchedule.instructor}
                    </p>
                    <p className="text-[11px] text-[var(--color-muted)]">
                      {enrolledSchedule.modeLabel}
                    </p>
                  </div>

                  <div className="p-4 sm:p-5 space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--color-muted)]">
                      Kitab Rujukan
                    </p>
                    <p className="text-xs sm:text-[13px] font-bold text-[var(--color-primary)]">
                      {enrolledProgram.kitabReference}
                    </p>
                    <p className="text-[11px] text-[var(--color-muted)] tabular-nums">
                      {enrolledProgram.durationWeeks} Pekan · {programMeetings.length || enrolledProgram.sessionsCount} Pertemuan
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTab('pembayaran')}
                    title="Klik untuk membuka rincian pembayaran & cicilan"
                    className="p-4 sm:p-5 space-y-1 text-left hover:bg-[var(--color-elevated)] transition-colors cursor-pointer"
                  >
                    <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--color-muted)]">
                      Biaya &amp; Cicilan Level {enrolledProgram.levelNumber}
                    </p>
                    <p className={`text-xs sm:text-[13px] font-bold tabular-nums ${isTuitionFullyPaid ? 'text-[var(--color-success)]' : 'text-[var(--color-warning)]'}`}>
                      {isTuitionFullyPaid
                        ? `${formatIDR(totalTuition)} · Lunas 6/6`
                        : `Sisa ${formatIDR(remainingTuition)} (${remainingInstallmentsCount}x)`}
                    </p>
                    <p className="text-[11px] font-semibold text-[var(--color-accent)]">
                      Lihat Rincian Pembayaran →
                    </p>
                  </button>
                </div>
              </section>

              {/* Main 8/4 Architectural Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
                {/* Left 8 Cols: Live Classroom, Presensi, Tuition Summary */}
                <div className="lg:col-span-8 space-y-6">
                  {/* 1. Ruang Kelas Tatap Muka Online Card */}
                  <section className="bg-[var(--color-card)] border border-[var(--color-rule)] border-l-[3px] border-l-[var(--color-navy)] p-6 sm:p-7 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[var(--color-rule)]">
                      <div className="space-y-1 min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-accent)]">
                          RUANG KELAS TATAP MUKA ONLINE · {enrolledSchedule.meetingPlatform || 'GOOGLE MEET'}
                        </p>
                        <h3 className="text-lg sm:text-xl font-bold font-display text-[var(--color-primary)]">
                          Tautan Kelas Malam {enrolledProgram.title}
                        </h3>
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold bg-[var(--color-navy-soft)] text-[var(--color-navy)] shrink-0 self-start">
                        <Lock className="w-3.5 h-3.5 shrink-0" />
                        <span>Privat Peserta Terdaftar</span>
                      </span>
                    </div>

                    <p className="text-xs sm:text-[13px] text-[var(--color-secondary)] leading-relaxed">
                      Ruang kelas dibuka <strong className="text-[var(--color-primary)]">15 menit sebelum kuliah dimulai</strong> (pukul{' '}
                      <span className="font-mono font-semibold text-[var(--color-primary)]">19.45 WIB</span>) setiap hari{' '}
                      <strong className="text-[var(--color-primary)]">{enrolledSchedule.days}</strong> ({enrolledSchedule.timeWIB}). Gunakan format nama akun:{' '}
                      <span className="font-mono text-xs px-2 py-0.5 bg-[var(--color-elevated)] text-[var(--color-primary)] border border-[var(--color-rule)] inline-block mt-1 sm:mt-0">
                        {currentRegistration.registrationNumber} - {studentAccount?.fullName || currentRegistration.fullName}
                      </span>
                    </p>

                    {(() => {
                      const safeMeetingUrl = sanitizeExternalHttpUrl(enrolledSchedule.meetingLink);
                      return safeMeetingUrl ? (
                        <div className="space-y-3 bg-[var(--color-canvas)] p-4 sm:p-5 border border-[var(--color-rule)]">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="min-w-0">
                              <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--color-muted)] block">
                                Tautan Resmi {enrolledSchedule.meetingPlatform || 'Google Meet'}
                              </span>
                              <a
                                href={safeMeetingUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-mono text-xs sm:text-[13px] font-semibold text-[var(--color-primary)] hover:text-[var(--color-accent)] underline truncate block mt-1"
                                title={safeMeetingUrl}
                              >
                                {safeMeetingUrl}
                              </a>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleCopyMeetingLink(safeMeetingUrl)}
                                className="px-3.5 py-2 text-xs font-semibold atelier-btn-outline inline-flex items-center gap-1.5 cursor-pointer"
                                title="Salin tautan ke clipboard"
                              >
                                {copiedMeetingLink ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-[var(--color-success)]" />
                                    <span>Tersalin</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>Salin Link</span>
                                  </>
                                )}
                              </button>

                              <a
                                href={safeMeetingUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold atelier-btn-accent whitespace-nowrap"
                              >
                                <Video className="w-4 h-4 shrink-0" />
                                <span>Masuk Ruang Kelas</span>
                                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                              </a>
                            </div>
                          </div>

                        {enrolledSchedule.meetingNotes && enrolledSchedule.meetingNotes.trim() && (
                          <div className="pt-3 border-t border-[var(--color-rule)] flex items-start gap-2.5 text-xs bg-[var(--color-warning-soft)] p-3 border-l-2 border-l-[var(--color-warning)] text-[var(--color-primary)]">
                            <span className="font-bold text-[var(--color-warning)] shrink-0">Catatan / Passcode:</span>
                            <span className="leading-relaxed">{enrolledSchedule.meetingNotes.trim()}</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="bg-[var(--color-canvas)] p-4 border border-[var(--color-rule)] flex items-start gap-3 text-xs">
                        <div className="w-8 h-8 bg-[var(--color-warning-soft)] text-[var(--color-warning)] flex items-center justify-center shrink-0">
                          <Clock className="w-4 h-4" />
                        </div>
                        <div className="space-y-1">
                          <p className="font-semibold text-[var(--color-primary)]">
                            Tautan {enrolledSchedule.meetingPlatform || 'Google Meet / Zoom'} Sedang Disiapkan
                          </p>
                          <p className="text-[var(--color-secondary)] text-xs leading-relaxed">
                            Admin sedang menyiapkan ruang tatap muka online untuk jadwal ini. Tautan resmi akan tampil otomatis menjelang kelas perdana dimulai ({enrolledSchedule.days}, pukul {enrolledSchedule.timeWIB}).
                          </p>
                        </div>
                      </div>
                      );
                    })()}

                    <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[var(--color-rule)]">
                      <p className="text-xs text-[var(--color-muted)]">
                        Kendala akses ruang kelas? Hubungi Admin Ma&apos;had via WhatsApp untuk bantuan teknis.
                      </p>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setActiveTab('absensi')}
                          className="px-3.5 py-2 text-xs font-semibold atelier-btn-outline inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <CalendarCheck className="w-3.5 h-3.5" />
                          <span>Presensi ({attendedCount}/{totalMeetingsCount})</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('modul')}
                          className="px-3.5 py-2 text-xs font-semibold atelier-btn-outline cursor-pointer"
                        >
                          Modul &amp; Silabus →
                        </button>
                      </div>
                    </div>
                  </section>

                  {/* 2. Kehadiran & Presensi Summary Card */}
                  <section className="bg-[var(--color-card)] border border-[var(--color-rule)] p-6 sm:p-7 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[var(--color-rule)]">
                      <div className="space-y-1">
                        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-accent)]">
                          PRESENSI PERTEMUAN ONLINE LIVE
                        </p>
                        <h3 className="text-lg font-bold font-display text-[var(--color-primary)]">
                          Kehadiran Kelas · Syarat Kelulusan Min. 75%
                        </h3>
                      </div>

                      <span
                        className={`text-[11px] font-bold uppercase tracking-[0.06em] px-2.5 py-1 self-start tabular-nums ${
                          isAttendanceQualified
                            ? 'bg-[var(--color-success-soft)] text-[var(--color-success)]'
                            : 'bg-[var(--color-warning-soft)] text-[var(--color-warning)]'
                        }`}
                      >
                        {isAttendanceQualified ? 'Memenuhi Syarat Kelulusan' : `Kehadiran ${attendanceRate}% · Min 75%`}
                      </span>
                    </div>

                    {/* 4-Cell Hairline KPI Strip */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 border border-[var(--color-rule)] bg-[var(--color-canvas)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--color-rule)]">
                      <div className="p-3.5 sm:p-4 space-y-1">
                        <span className="text-[11px] font-semibold text-[var(--color-muted)] block">Total Pertemuan</span>
                        <p className="font-display font-bold text-[var(--color-primary)] text-lg tabular-nums">
                          {totalMeetingsCount} Sesi
                        </p>
                        <p className="text-[11px] text-[var(--color-muted)]">{enrolledProgram.durationWeeks} Pekan</p>
                      </div>
                      <div className="p-3.5 sm:p-4 space-y-1">
                        <span className="text-[11px] font-semibold text-[var(--color-success)] block">Hadir (حَاضِرٌ)</span>
                        <p className="font-display font-bold text-[var(--color-success)] text-lg tabular-nums">
                          {attendedCount} Kali
                        </p>
                        <p className="text-[11px] text-[var(--color-muted)]">Tercatat di sistem</p>
                      </div>
                      <div className="p-3.5 sm:p-4 space-y-1">
                        <span className="text-[11px] font-semibold text-[var(--color-warning)] block">Izin / Sakit</span>
                        <p className="font-display font-bold text-[var(--color-warning)] text-lg tabular-nums">
                          {excusedCount} Kali
                        </p>
                        <p className="text-[11px] text-[var(--color-muted)]">Dengan udzur</p>
                      </div>
                      <div className="p-3.5 sm:p-4 space-y-1">
                        <span className="text-[11px] font-semibold text-[var(--color-muted)] block">Persentase Hadir</span>
                        <p className={`font-display font-bold text-lg tabular-nums ${isAttendanceQualified ? 'text-[var(--color-success)]' : 'text-[var(--color-warning)]'}`}>
                          {attendanceRate}%
                        </p>
                        <p className="text-[11px] text-[var(--color-muted)]">Standar lulus 75%</p>
                      </div>
                    </div>

                    {/* Progress Bar Kehadiran dengan Garis KKM 75% */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs text-[var(--color-secondary)]">
                        <span>Capaian Kehadiran Santri ({attendanceRate}%)</span>
                        <span className="font-mono font-semibold text-[var(--color-primary)] tabular-nums">
                          {attendedCount} / {totalMeetingsCount} Pertemuan
                        </span>
                      </div>
                      <div className="relative w-full h-2 bg-[var(--color-elevated)] overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${
                            isAttendanceQualified ? 'bg-[var(--color-success)]' : 'bg-[var(--color-warning)]'
                          }`}
                          style={{ width: `${Math.min(attendanceRate, 100)}%` }}
                        />
                        <div
                          className="absolute top-0 bottom-0 w-0.5 bg-[var(--color-danger)] z-10"
                          style={{ left: '75%' }}
                          title="Batas Minimal Kelulusan: 75%"
                        />
                      </div>
                      <div className="flex justify-between text-[11px] text-[var(--color-muted)] font-mono">
                        <span>0%</span>
                        <span className="text-[var(--color-danger)] font-semibold">Target Minimal: 75%</span>
                        <span>100%</span>
                      </div>
                    </div>

                    <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[var(--color-rule)]">
                      <p className="text-xs text-[var(--color-muted)]">
                        Presensi dibuka setiap jadwal perkuliahan online ({enrolledSchedule.days}, {enrolledSchedule.timeWIB}).
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveTab('absensi')}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold atelier-btn-accent cursor-pointer shrink-0"
                      >
                        <CalendarCheck className="w-3.5 h-3.5" />
                        <span>Buka Halaman Presensi Lengkap →</span>
                      </button>
                    </div>
                  </section>

                  {/* 3. Ringkasan Biaya & Status Cicilan Card (Airy Architectural Surface) */}
                  <section className="bg-[var(--color-card)] border border-[var(--color-rule)] p-6 sm:p-7 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[var(--color-rule)]">
                      <div className="space-y-1">
                        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-accent)]">
                          INFORMASI BIAYA &amp; STATUS CICILAN BELAJAR
                        </p>
                        <h3 className="text-lg font-bold font-display text-[var(--color-primary)]">
                          {enrolledProgram.title}
                        </h3>
                      </div>

                      <span
                        className={`text-[11px] font-bold uppercase tracking-[0.06em] px-2.5 py-1 self-start tabular-nums ${
                          isTuitionFullyPaid
                            ? 'bg-[var(--color-success-soft)] text-[var(--color-success)]'
                            : 'bg-[var(--color-warning-soft)] text-[var(--color-warning)]'
                        }`}
                      >
                        {isTuitionFullyPaid ? 'Biaya Lunas 100%' : `Cicilan ${paidInstallmentsCount} dari 6 Lunas`}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 border border-[var(--color-rule)] bg-[var(--color-canvas)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--color-rule)]">
                      <div className="p-4 space-y-1">
                        <span className="text-[11px] font-semibold text-[var(--color-muted)] block">Total Biaya Pendidikan</span>
                        <p className="font-display font-bold text-[var(--color-primary)] text-lg tabular-nums">
                          {formatIDR(totalTuition)}
                        </p>
                        <p className="text-[11px] text-[var(--color-muted)]">
                          Skema 6x @ {formatIDR(monthlyInstallment)}/bln
                        </p>
                      </div>

                      <div className="p-4 space-y-1">
                        <span className="text-[11px] font-semibold text-[var(--color-success)] block">Sudah Dibayar</span>
                        <p className="font-display font-bold text-[var(--color-success)] text-lg tabular-nums">
                          {formatIDR(paidTuition)}
                        </p>
                        <p className="text-[11px] text-[var(--color-muted)]">
                          {paidInstallmentsCount} dari {totalInstallmentMonths} Cicilan Bulanan
                        </p>
                        {extraAmount > 0 && (
                          <p className="text-[11px] text-[var(--color-navy)] font-semibold">
                            + Tambahan: {formatIDR(extraAmount)}
                          </p>
                        )}
                      </div>

                      <div className="p-4 space-y-1">
                        <span className="text-[11px] font-semibold text-[var(--color-muted)] block">Sisa Cicilan</span>
                        <p className={`font-display font-bold text-lg tabular-nums ${isTuitionFullyPaid ? 'text-[var(--color-success)]' : 'text-[var(--color-warning)]'}`}>
                          {isTuitionFullyPaid ? 'Rp 0 (Tuntas)' : formatIDR(remainingTuition)}
                        </p>
                        <p className="text-[11px] text-[var(--color-muted)]">
                          {isTuitionFullyPaid ? 'Bebas tanggungan administrasi' : `Tersisa ${remainingInstallmentsCount} kali cicilan`}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs text-[var(--color-secondary)]">
                        <span>Progres Pelunasan Biaya Belajar ({paymentProgressPercent}%)</span>
                        <span className="font-mono font-semibold text-[var(--color-primary)] tabular-nums">
                          {formatIDR(basePaidTuition)} / {formatIDR(totalTuition)}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-[var(--color-elevated)] overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${isTuitionFullyPaid ? 'bg-[var(--color-success)]' : 'bg-[var(--color-accent)]'}`}
                          style={{ width: `${paymentProgressPercent}%` }}
                        />
                      </div>
                    </div>

                    <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[var(--color-rule)]">
                      <p className="text-xs text-[var(--color-muted)]">
                        {!isTuitionFullyPaid
                          ? `Jatuh tempo berikutnya: Cicilan ke-${paidInstallmentsCount + 1} sebesar ${formatIDR(monthlyInstallment)}.`
                          : 'Alhamdulillah, seluruh pembayaran program telah selesai diverifikasi.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveTab('pembayaran')}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold atelier-btn-outline cursor-pointer shrink-0"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        <span>Rincian Tagihan &amp; Rekening →</span>
                      </button>
                    </div>
                  </section>
                </div>

                {/* Right 4 Cols: Student Identity Card & Quick Learning Links */}
                <div className="lg:col-span-4 space-y-6">
                  <section className="bg-[var(--color-card)] border border-[var(--color-rule)] border-t-2 border-t-[var(--color-accent)] p-6 space-y-4">
                    <div className="flex items-center justify-between border-b border-[var(--color-rule)] pb-3">
                      <h3 className="text-sm font-bold font-display text-[var(--color-primary)]">
                        Identitas Akun Pelajar
                      </h3>
                      <GraduationCap className="w-4 h-4 text-[var(--color-accent)]" />
                    </div>
                    <dl className="space-y-3 text-xs">
                      <div className="flex justify-between gap-3">
                        <dt className="text-[var(--color-muted)] shrink-0">Nomor Registrasi</dt>
                        <dd className="font-mono font-semibold text-[var(--color-primary)] text-right">
                          {currentRegistration.registrationNumber}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-[var(--color-muted)] shrink-0">Nama Pelajar</dt>
                        <dd className="font-semibold text-[var(--color-primary)] text-right">
                          {currentRegistration.fullName}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-[var(--color-muted)] shrink-0">Email Akun</dt>
                        <dd className="font-mono text-[var(--color-secondary)] text-right break-all">
                          {studentAccount.email}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-[var(--color-muted)] shrink-0">Domisili</dt>
                        <dd className="text-[var(--color-primary)] text-right">
                          {currentRegistration.city}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-[var(--color-muted)] shrink-0">Tanggal Terdaftar</dt>
                        <dd className="font-mono text-[var(--color-secondary)] text-right">
                          {currentRegistration.registeredAt}
                        </dd>
                      </div>
                    </dl>
                    <div className="pt-2 flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={handleDownloadStudentCard}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold atelier-btn-obsidian cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Unduh Kartu Pelajar (.TXT)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('akun')}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold atelier-btn-outline cursor-pointer"
                      >
                        <span>Buka Kartu Digital &amp; Keamanan →</span>
                      </button>
                    </div>
                  </section>

                  {/* Akses Cepat Ruang Belajar */}
                  <section className="bg-[var(--color-card)] border border-[var(--color-rule)] p-6 space-y-3">
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-muted)]">
                      Akses Cepat Ruang Belajar
                    </p>
                    <nav className="divide-y divide-[var(--color-rule)]">
                      <a
                        href={`./materi.html?program=${encodeURIComponent(enrolledProgram.id)}&pekan=1&schedule=${encodeURIComponent(enrolledSchedule.id)}`}
                        className="py-3 flex items-center justify-between gap-2 text-xs font-semibold text-[var(--color-primary)] hover:text-[var(--color-accent)] transition-colors"
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <BookOpen className="w-4 h-4 text-[var(--color-accent)] shrink-0" />
                          <span>Materi &amp; Modul Pekan 1–{enrolledProgram.durationWeeks}</span>
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[var(--color-muted)] shrink-0" />
                      </a>
                      <a
                        href={`./ujian.html?program=${encodeURIComponent(enrolledProgram.id)}&pekan=1&schedule=${encodeURIComponent(enrolledSchedule.id)}&reg=${encodeURIComponent(currentRegistration.registrationNumber)}`}
                        className="py-3 flex items-center justify-between gap-2 text-xs font-semibold text-[var(--color-primary)] hover:text-[var(--color-accent)] transition-colors"
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <ClipboardCheck className="w-4 h-4 text-[var(--color-accent)] shrink-0" />
                          <span>Ruang Ujian &amp; Rapor Evaluasi</span>
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[var(--color-muted)] shrink-0" />
                      </a>
                      <a
                        href={`./mutolaah.html?program=${encodeURIComponent(enrolledProgram.id)}`}
                        className="py-3 flex items-center justify-between gap-2 text-xs font-semibold text-[var(--color-primary)] hover:text-[var(--color-accent)] transition-colors"
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <BookText className="w-4 h-4 text-[var(--color-accent)] shrink-0" />
                          <span>Muthola&apos;ah Bacaan Arab</span>
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[var(--color-muted)] shrink-0" />
                      </a>
                      {(enrolledProgram.id === 'tl-level-1' ||
                        enrolledProgram.id === 'tl-level-2') && (
                        <a
                          href={
                            enrolledProgram.id === 'tl-level-2'
                              ? './tadribat.html?level=2'
                              : './tadribat.html?level=1'
                          }
                          className="pt-3 flex items-center justify-between gap-2 text-xs font-semibold text-[var(--color-primary)] hover:text-[var(--color-accent)] transition-colors"
                        >
                          <span className="inline-flex items-center gap-2.5">
                            <BookOpen className="w-4 h-4 text-[var(--color-accent)] shrink-0" />
                            <span>
                              Buku Tadribat Mukhtarat (
                              {enrolledProgram.id === 'tl-level-2'
                                ? 'Level 2'
                                : 'Level 1'}
                              )
                            </span>
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-[var(--color-muted)] shrink-0" />
                        </a>
                      )}
                    </nav>
                  </section>
                </div>
              </div>
            </div>
          )}

          {/* =====================================================================
              TAB: ABSENSI & PRESENSI PERTEMUAN ONLINE LIVE ZOOM
             ===================================================================== */}
          {activeTab === 'absensi' && (
            <div className="space-y-8">
              {/* Absensi Editorial Folio */}
              <section className="bg-[var(--color-card)] border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-navy)] p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[var(--color-rule)]">
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-accent)]">
                      <span>PRESENSI AKADEMIK RESMI · KELAS LIVE</span>
                      {activeBatchLabel && (
                        <>
                          <span className="text-[var(--color-strong)]">·</span>
                          <span>{activeBatchLabel}</span>
                        </>
                      )}
                      <span className="text-[var(--color-strong)]">·</span>
                      <span className="tabular-nums">NO. REG {currentRegistration.registrationNumber}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-xl sm:text-2xl font-bold font-display text-[var(--color-primary)]">
                        Absensi Pertemuan — {enrolledProgram.title}
                      </h2>
                      <span
                        className={`text-[11px] px-2.5 py-1 font-bold uppercase tracking-[0.06em] ${
                          isAttendanceQualified
                            ? 'bg-[var(--color-success-soft)] text-[var(--color-success)]'
                            : 'bg-[var(--color-warning-soft)] text-[var(--color-warning)]'
                        }`}
                      >
                        {isAttendanceQualified ? 'Memenuhi Syarat Kelulusan' : 'Target Min. 75%'}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--color-secondary)]">
                      Jadwal: <strong className="text-[var(--color-primary)]">{enrolledSchedule.days}</strong> pukul{' '}
                      <strong className="text-[var(--color-primary)] tabular-nums">{enrolledSchedule.timeWIB}</strong> · Pengajar:{' '}
                      <strong className="text-[var(--color-primary)]">{enrolledSchedule.instructor}</strong>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleDownloadAttendanceReport}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold atelier-btn-outline cursor-pointer"
                      title="Unduh rekap bukti presensi santri format teks resmi"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Unduh Rekap (.TXT)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold atelier-btn-outline cursor-pointer"
                      title="Cetak halaman rekap presensi"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Cetak</span>
                    </button>
                  </div>
                </div>

                {/* Academic Attendance Policy Notice */}
                <div className="p-4 bg-[var(--color-accent-soft)] border border-[var(--color-rule)] border-l-[3px] border-l-[var(--color-accent)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <ShieldAlert className="w-4 h-4 text-[var(--color-accent)] shrink-0 mt-0.5" />
                    <div className="space-y-0.5 text-xs">
                      <p className="font-bold text-[var(--color-primary)]">
                        Ketentuan Akademik Kehadiran Perkuliahan Tadribul Lughah
                      </p>
                      <p className="text-[var(--color-secondary)] leading-relaxed">
                        Santri wajib mencapai minimal <strong className="text-[var(--color-primary)]">75% kehadiran</strong> ({Math.ceil(totalMeetingsCount * 0.75)} dari {totalMeetingsCount} pertemuan) untuk memenuhi prasyarat evaluasi akhir &amp; diterbitkan <strong className="text-[var(--color-primary)]">Syahadah Kelulusan Resmi Ma&apos;had Al-Bayan</strong>.
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-[var(--color-navy)] bg-[var(--color-card)] px-3 py-1.5 border border-[var(--color-rule)] whitespace-nowrap self-start sm:self-center">
                    Batas Min. 75%
                  </span>
                </div>

                {/* 4 Attendance Metrics Hairline Strip */}
                <div className="grid grid-cols-2 lg:grid-cols-4 border border-[var(--color-rule)] bg-[var(--color-canvas)] divide-y lg:divide-y-0 sm:divide-x divide-[var(--color-rule)]">
                  <div className="p-4 sm:p-5 space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--color-muted)]">
                      <span>Total Pertemuan</span>
                      <Calendar className="w-3.5 h-3.5" />
                    </div>
                    <p className="text-2xl font-bold font-display text-[var(--color-primary)] tabular-nums">
                      {totalMeetingsCount}
                    </p>
                    <p className="text-[11px] text-[var(--color-muted)]">
                      {enrolledProgram.durationWeeks} Pekan Kurikulum
                    </p>
                  </div>

                  <div className="p-4 sm:p-5 space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--color-success)]">
                      <span>Hadir (حَاضِرٌ)</span>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </div>
                    <p className="text-2xl font-bold font-display text-[var(--color-success)] tabular-nums">
                      {attendedCount}
                    </p>
                    <p className="text-[11px] text-[var(--color-muted)]">
                      {attendedCount > 0 ? `${Math.round((attendedCount / totalMeetingsCount) * 100)}% dari total sesi` : 'Belum ada presensi'}
                    </p>
                  </div>

                  <div className="p-4 sm:p-5 space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--color-warning)]">
                      <span>Izin / Sakit (بِعُذْرٍ)</span>
                      <Clock className="w-3.5 h-3.5" />
                    </div>
                    <p className="text-2xl font-bold font-display text-[var(--color-warning)] tabular-nums">
                      {excusedCount}
                    </p>
                    <p className="text-[11px] text-[var(--color-muted)]">
                      {excusedCount > 0 ? `${excusedCount} sesi berhalangan` : 'Nihil udzur'}
                    </p>
                  </div>

                  <div className="p-4 sm:p-5 space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--color-muted)]">
                      <span>Persentase Kehadiran</span>
                      <CalendarCheck className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                    </div>
                    <p className={`text-2xl font-bold font-display tabular-nums ${isAttendanceQualified ? 'text-[var(--color-success)]' : 'text-[var(--color-warning)]'}`}>
                      {attendanceRate}%
                    </p>
                    <p className="text-[11px] text-[var(--color-muted)]">
                      {isAttendanceQualified ? 'Syarat kelulusan terpenuhi' : `Kurang ${Math.max(0, 75 - attendanceRate)}% dari standar`}
                    </p>
                  </div>
                </div>

                {/* Progress Bar Kehadiran */}
                <div className="space-y-1.5 bg-[var(--color-canvas)] p-4 border border-[var(--color-rule)]">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--color-secondary)]">
                      Progres Kehadiran Perkuliahan Santri
                    </span>
                    <span className="font-mono font-bold text-[var(--color-primary)] tabular-nums">
                      {attendedCount} dari {totalMeetingsCount} Pertemuan ({attendanceRate}%)
                    </span>
                  </div>
                  <div className="relative w-full h-2.5 bg-[var(--color-elevated)] overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        isAttendanceQualified ? 'bg-[var(--color-success)]' : 'bg-[var(--color-warning)]'
                      }`}
                      style={{ width: `${Math.min(attendanceRate, 100)}%` }}
                    />
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-[var(--color-danger)] z-10"
                      style={{ left: '75%' }}
                      title="KKM Kehadiran 75%"
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-[var(--color-muted)] font-mono">
                    <span>0%</span>
                    <span className="text-[var(--color-danger)] font-semibold">Ambang Minimal Syahadah: 75%</span>
                    <span>100%</span>
                  </div>
                </div>
              </section>

              {/* Form Presensi Mandiri Santri */}
              <section className="bg-[var(--color-card)] border border-[var(--color-rule)] p-6 sm:p-8 space-y-6">
                <div className="border-b border-[var(--color-rule)] pb-4 space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-accent)]">
                    FORMULIR PRESENSI MANDIRI KELAS LIVE
                  </p>
                  <h3 className="text-lg font-bold font-display text-[var(--color-primary)]">
                    Isi / Perbarui Kehadiran Perkuliahan
                  </h3>
                  <p className="text-xs text-[var(--color-secondary)]">
                    Pilih sesi pertemuan yang ingin dicatat, tentukan status kehadiran Anda, dan simpan. Data otomatis tercatat di sistem akademik.
                  </p>
                </div>

                {absenSuccessMsg && (
                  <div className="p-3.5 bg-[var(--color-success-soft)] border-l-[3px] border-l-[var(--color-success)] border border-[var(--color-rule)] text-[var(--color-primary)] text-xs flex items-center gap-2 animate-in fade-in">
                    <CheckCircle2 className="w-4 h-4 text-[var(--color-success)] shrink-0" />
                    <span className="font-medium">{absenSuccessMsg}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                  {/* Select Pertemuan */}
                  <div className="md:col-span-6 space-y-3">
                    <label className="block text-xs font-bold text-[var(--color-primary)]">
                      1. Pilih Pertemuan / Sesi Kelas
                    </label>
                    <select
                      value={selectedSessionForAbsen}
                      onChange={(e) => handleSelectSessionForAbsen(parseInt(e.target.value, 10))}
                      className="w-full px-3.5 py-2.5 text-xs bg-[var(--color-canvas)] border border-[var(--color-strong)] text-[var(--color-primary)] focus:outline-none focus:border-[var(--color-navy)]"
                    >
                      {programMeetings.map((m) => {
                        const key = `${(currentRegistration.registrationNumber || '').toUpperCase()}_${enrolledProgram.id}_s${m.sessionNumber}`;
                        const rec = studentAttendances[key];
                        const isUnlocked = isAttendanceSessionUnlocked(enrolledProgram.id, m.sessionNumber);
                        const statusTag = rec ? `[${rec.status.toUpperCase()}]` : isUnlocked ? '[BELUM ABSEN]' : '[TERKUNCI]';
                        return (
                          <option key={m.sessionNumber} value={m.sessionNumber}>
                            Pertemuan {m.sessionNumber} · Pekan {m.pekanNumber} ({m.dateStr}) — {statusTag} {m.title.slice(0, 45)}
                          </option>
                        );
                      })}
                    </select>

                    {/* Quick Preview of selected meeting */}
                    {(() => {
                      const curMeeting = programMeetings.find((m) => m.sessionNumber === selectedSessionForAbsen);
                      const key = `${(currentRegistration.registrationNumber || '').toUpperCase()}_${enrolledProgram.id}_s${selectedSessionForAbsen}`;
                      const rec = studentAttendances[key];
                      const isSelectedSessionUnlocked = isAttendanceSessionUnlocked(enrolledProgram.id, selectedSessionForAbsen);
                      if (!curMeeting) return null;
                      return (
                        <div className="space-y-2.5">
                          <div className="p-4 bg-[var(--color-canvas)] border border-[var(--color-rule)] text-xs space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-[var(--color-primary)]">
                                Pertemuan {curMeeting.sessionNumber} (Pekan {curMeeting.pekanNumber})
                              </span>
                              {rec ? (
                                <span
                                  className={`px-2 py-0.5 text-[11px] font-bold uppercase ${
                                    rec.status === 'hadir'
                                      ? 'bg-[var(--color-success-soft)] text-[var(--color-success)]'
                                      : rec.status === 'izin'
                                        ? 'bg-[var(--color-warning-soft)] text-[var(--color-warning)]'
                                        : 'bg-[var(--color-navy-soft)] text-[var(--color-navy)]'
                                  }`}
                                >
                                  {rec.status.toUpperCase()}
                                </span>
                              ) : isSelectedSessionUnlocked ? (
                                <span className="px-2 py-0.5 text-[11px] font-medium bg-[var(--color-elevated)] text-[var(--color-muted)]">
                                  Belum Absen
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold bg-[var(--color-warning-soft)] text-[var(--color-warning)]">
                                  <Lock className="w-3 h-3" />
                                  Belum Diizinkan
                                </span>
                              )}
                            </div>
                            <p className="text-[var(--color-primary)] font-semibold">{curMeeting.title}</p>
                            {curMeeting.arabicTitle && (
                              <p className="font-arabic text-[var(--color-primary)] text-base leading-relaxed" dir="rtl" lang="ar">
                                {curMeeting.arabicTitle}
                              </p>
                            )}
                            <p className="text-[11px] text-[var(--color-muted)] font-mono">
                              {curMeeting.dateStr} · {curMeeting.timeWIB}
                            </p>
                            {rec?.submittedAt && (
                              <p className="text-[11px] text-[var(--color-success)] font-mono pt-1.5 border-t border-[var(--color-rule)]">
                                Tercatat: {rec.submittedAt} {rec.notes ? `(${rec.notes})` : ''}
                              </p>
                            )}
                          </div>

                          {!isSelectedSessionUnlocked && (
                            <div className="p-3.5 bg-[var(--color-warning-soft)] border-l-[3px] border-l-[var(--color-warning)] border border-[var(--color-rule)] text-xs flex items-start gap-2.5 text-[var(--color-primary)]">
                              <Lock className="w-4 h-4 text-[var(--color-warning)] shrink-0 mt-0.5" />
                              <div className="leading-relaxed">
                                <strong className="block font-semibold text-[var(--color-warning)]">
                                  Presensi Belum Diizinkan oleh Superadmin
                                </strong>
                                <span className="text-[var(--color-secondary)]">
                                  Pertemuan ke-{selectedSessionForAbsen} belum dibuka untuk pengisian presensi oleh pengajar.
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>

                  {/* Status Selection & Notes */}
                  <div className="md:col-span-6 space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-[var(--color-primary)] mb-2">
                        2. Pilih Status Kehadiran
                      </label>
                      <div className="grid grid-cols-3 gap-2.5">
                        <button
                          type="button"
                          onClick={() => setAbsenStatus('hadir')}
                          className={`p-3 border text-left transition-colors cursor-pointer ${
                            absenStatus === 'hadir'
                              ? 'bg-[var(--color-success-soft)] border-[var(--color-success)] text-[var(--color-primary)]'
                              : 'bg-[var(--color-card)] border-[var(--color-rule)] text-[var(--color-secondary)] hover:bg-[var(--color-elevated)]'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-primary)]">
                              <span className="w-2 h-2 bg-[var(--color-success)] shrink-0" />
                              Hadir
                            </span>
                            {absenStatus === 'hadir' && <Check className="w-3.5 h-3.5 text-[var(--color-success)]" />}
                          </div>
                          <p className="text-xs font-arabic text-[var(--color-success)]" lang="ar">حَاضِرٌ</p>
                          <p className="text-[11px] text-[var(--color-muted)] mt-1 leading-tight">
                            Live Zoom aktif
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => setAbsenStatus('izin')}
                          className={`p-3 border text-left transition-colors cursor-pointer ${
                            absenStatus === 'izin'
                              ? 'bg-[var(--color-warning-soft)] border-[var(--color-warning)] text-[var(--color-primary)]'
                              : 'bg-[var(--color-card)] border-[var(--color-rule)] text-[var(--color-secondary)] hover:bg-[var(--color-elevated)]'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-primary)]">
                              <span className="w-2 h-2 bg-[var(--color-warning)] shrink-0" />
                              Izin
                            </span>
                            {absenStatus === 'izin' && <Check className="w-3.5 h-3.5 text-[var(--color-warning)]" />}
                          </div>
                          <p className="text-xs font-arabic text-[var(--color-warning)]" lang="ar">مُسْتَأْذِنٌ</p>
                          <p className="text-[11px] text-[var(--color-muted)] mt-1 leading-tight">
                            Ada udzur syar&apos;i
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => setAbsenStatus('sakit')}
                          className={`p-3 border text-left transition-colors cursor-pointer ${
                            absenStatus === 'sakit'
                              ? 'bg-[var(--color-navy-soft)] border-[var(--color-navy)] text-[var(--color-primary)]'
                              : 'bg-[var(--color-card)] border-[var(--color-rule)] text-[var(--color-secondary)] hover:bg-[var(--color-elevated)]'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-primary)]">
                              <span className="w-2 h-2 bg-[var(--color-navy)] shrink-0" />
                              Sakit
                            </span>
                            {absenStatus === 'sakit' && <Check className="w-3.5 h-3.5 text-[var(--color-navy)]" />}
                          </div>
                          <p className="text-xs font-arabic text-[var(--color-navy)]" lang="ar">مَرِيْضٌ</p>
                          <p className="text-[11px] text-[var(--color-muted)] mt-1 leading-tight">
                            Kondisi sakit
                          </p>
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[var(--color-primary)] mb-1.5">
                        3. Catatan / Alasan Kehadiran
                      </label>
                      <input
                        type="text"
                        value={absenNotes}
                        onChange={(e) => setAbsenNotes(e.target.value)}
                        placeholder={
                          absenStatus === 'hadir'
                            ? 'Contoh: Hadir tepat waktu mengikuti pemaparan materi dari Ustadz'
                            : 'Contoh: Izin tugas dinas luar kota / sedang flu & istirahat'
                        }
                        className="w-full px-3.5 py-2.5 text-xs bg-[var(--color-canvas)] border border-[var(--color-strong)] text-[var(--color-primary)] focus:outline-none focus:border-[var(--color-navy)]"
                      />
                    </div>

                    {(() => {
                      const isSelectedSessionUnlocked = isAttendanceSessionUnlocked(enrolledProgram.id, selectedSessionForAbsen);
                      const key = `${(currentRegistration.registrationNumber || '').toUpperCase()}_${enrolledProgram.id}_s${selectedSessionForAbsen}`;
                      const rec = studentAttendances[key];

                      if (!isSelectedSessionUnlocked) {
                        return (
                          <button
                            type="button"
                            disabled
                            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[var(--color-muted)] bg-[var(--color-elevated)] border border-[var(--color-rule)] cursor-not-allowed select-none"
                            title="Presensi untuk pertemuan ini belum diizinkan oleh Superadmin"
                          >
                            <Lock className="w-4 h-4" />
                            <span>Presensi Pertemuan {selectedSessionForAbsen} Belum Dibuka</span>
                          </button>
                        );
                      }

                      return (
                        <button
                          type="button"
                          onClick={() => handleOpenAttendanceModal(selectedSessionForAbsen)}
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold atelier-btn-accent cursor-pointer"
                        >
                          <CalendarClock className="w-4 h-4" />
                          <span>
                            Buka Formulir Presensi Pertemuan {selectedSessionForAbsen} ({rec ? 'Ubah Status' : 'Isi Absen'})
                          </span>
                        </button>
                      );
                    })()}
                  </div>
                </div>
              </section>

              {/* Daftar Seluruh Pertemuan Online */}
              <section className="bg-[var(--color-card)] border border-[var(--color-rule)] p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--color-rule)]">
                  <div>
                    <h3 className="text-lg font-bold font-display text-[var(--color-primary)]">
                      Riwayat Presensi Seluruh Pertemuan ({programMeetings.length} Sesi)
                    </h3>
                    <p className="text-xs text-[var(--color-secondary)] mt-0.5">
                      Rincian presensi kehadiran kelas online per pertemuan kurikulum.
                    </p>
                  </div>

                  {/* Architectural Filter Controls */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[
                      { id: 'semua' as const, label: `Semua (${totalMeetingsCount})` },
                      { id: 'hadir' as const, label: `Hadir (${attendedCount})` },
                      { id: 'izin-sakit' as const, label: `Izin & Sakit (${excusedCount})` },
                      { id: 'belum' as const, label: `Belum Absen (${unattendedCount})` }
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setAttendanceFilter(f.id)}
                        className={`px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          attendanceFilter === f.id
                            ? 'atelier-btn-accent'
                            : 'bg-[var(--color-elevated)] text-[var(--color-secondary)] border border-[var(--color-rule)] hover:text-[var(--color-primary)]'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Table View */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--color-rule)] text-[11px] font-bold text-[var(--color-muted)] uppercase tracking-[0.08em]">
                        <th className="py-3 pr-4">Sesi &amp; Pekan</th>
                        <th className="py-3 px-4">Topik Pembelajaran</th>
                        <th className="py-3 px-4">Jadwal Perkuliahan</th>
                        <th className="py-3 px-4">Status Presensi</th>
                        <th className="py-3 px-4">Catatan Santri</th>
                        <th className="py-3 pl-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--color-rule)] text-xs">
                      {programMeetings
                        .filter((m) => {
                          const key = `${(currentRegistration.registrationNumber || '').toUpperCase()}_${enrolledProgram.id}_s${m.sessionNumber}`;
                          const rec = studentAttendances[key];
                          if (attendanceFilter === 'hadir') return rec?.status === 'hadir';
                          if (attendanceFilter === 'izin-sakit') return rec?.status === 'izin' || rec?.status === 'sakit';
                          if (attendanceFilter === 'belum') return !rec;
                          return true;
                        })
                        .map((m) => {
                          const key = `${(currentRegistration.registrationNumber || '').toUpperCase()}_${enrolledProgram.id}_s${m.sessionNumber}`;
                          const rec = studentAttendances[key];
                          const isUnlocked = isAttendanceSessionUnlocked(enrolledProgram.id, m.sessionNumber);
                          return (
                            <tr key={m.sessionNumber} className="hover:bg-[var(--color-elevated)]/60 transition-colors">
                              <td className="py-4 pr-4 whitespace-nowrap">
                                <span className="font-mono font-bold text-[var(--color-primary)] block">
                                  Pertemuan {String(m.sessionNumber).padStart(2, '0')}
                                </span>
                                <span className="text-[11px] font-semibold text-[var(--color-accent)]">
                                  Pekan {m.pekanNumber}
                                </span>
                              </td>

                              <td className="py-4 px-4 max-w-xs">
                                <p className="font-semibold text-[var(--color-primary)] leading-snug">
                                  {m.title}
                                </p>
                                {m.arabicTitle && (
                                  <p className="font-arabic text-[var(--color-secondary)] text-sm mt-0.5" dir="rtl" lang="ar">
                                    {m.arabicTitle}
                                  </p>
                                )}
                                {m.category && (
                                  <span className="inline-block mt-1 text-[11px] text-[var(--color-muted)]">
                                    {m.category}
                                  </span>
                                )}
                              </td>

                              <td className="py-4 px-4 whitespace-nowrap">
                                <p className="font-medium text-[var(--color-primary)]">
                                  {m.dateStr}
                                </p>
                                <p className="text-[var(--color-muted)] text-[11px] font-mono mt-0.5">
                                  {m.timeWIB}
                                </p>
                              </td>

                              <td className="py-4 px-4 whitespace-nowrap">
                                {rec ? (
                                  <div className="space-y-0.5">
                                    <span
                                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold uppercase ${
                                        rec.status === 'hadir'
                                          ? 'bg-[var(--color-success-soft)] text-[var(--color-success)]'
                                          : rec.status === 'izin'
                                            ? 'bg-[var(--color-warning-soft)] text-[var(--color-warning)]'
                                            : 'bg-[var(--color-navy-soft)] text-[var(--color-navy)]'
                                      }`}
                                    >
                                      <span
                                        className={`w-1.5 h-1.5 ${
                                          rec.status === 'hadir'
                                            ? 'bg-[var(--color-success)]'
                                            : rec.status === 'izin'
                                              ? 'bg-[var(--color-warning)]'
                                              : 'bg-[var(--color-navy)]'
                                        }`}
                                      />
                                      {rec.status === 'hadir' ? 'Hadir' : rec.status === 'izin' ? 'Izin' : 'Sakit'}
                                    </span>
                                    {rec.submittedAt && (
                                      <p className="text-[11px] text-[var(--color-muted)] font-mono">
                                        {rec.submittedAt}
                                      </p>
                                    )}
                                  </div>
                                ) : isUnlocked ? (
                                  <span className="inline-flex items-center px-2.5 py-1 text-[11px] font-medium bg-[var(--color-elevated)] text-[var(--color-muted)]">
                                    Belum Absen
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold bg-[var(--color-warning-soft)] text-[var(--color-warning)]">
                                    <Lock className="w-3 h-3" />
                                    Belum Diizinkan
                                  </span>
                                )}
                              </td>

                              <td className="py-4 px-4 text-[var(--color-secondary)] text-[11px] max-w-[200px] truncate">
                                {rec?.notes || '—'}
                              </td>

                              <td className="py-4 pl-4 text-right whitespace-nowrap">
                                {isUnlocked ? (
                                  <button
                                    type="button"
                                    onClick={() => handleOpenAttendanceModal(m.sessionNumber)}
                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                                      rec ? 'atelier-btn-outline' : 'atelier-btn-accent'
                                    }`}
                                    title={rec ? 'Klik untuk mengubah status presensi pertemuan ini' : 'Klik untuk mengisi presensi pertemuan ini'}
                                  >
                                    <CalendarClock className="w-3.5 h-3.5" />
                                    <span>{rec ? 'Ubah Status' : 'Isi Absen'}</span>
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    disabled
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[var(--color-elevated)] text-[var(--color-muted)] border border-[var(--color-rule)] cursor-not-allowed select-none"
                                    title="Pengisian presensi pertemuan ini belum diizinkan oleh Superadmin / Pengajar"
                                  >
                                    <Lock className="w-3.5 h-3.5" />
                                    <span>{rec ? 'Terkunci' : 'Belum Dibuka'}</span>
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* =====================================================================
                  POPUP / MODAL FORMULIR PRESENSI SANTRI
                 ===================================================================== */}
              {isAttendanceModalOpen && attendanceTargetSession !== null && (() => {
                const targetMeeting = programMeetings.find((m) => m.sessionNumber === attendanceTargetSession);
                if (!targetMeeting) return null;
                const key = `${(currentRegistration.registrationNumber || '').toUpperCase()}_${enrolledProgram.id}_s${attendanceTargetSession}`;
                const existingRecord = studentAttendances[key];

                return (
                  <div
                    role="dialog"
                    aria-modal="true"
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/65 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150"
                    onClick={(e) => {
                      if (e.target === e.currentTarget) setIsAttendanceModalOpen(false);
                    }}
                  >
                    <div className="bg-[var(--color-card)] border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-navy)] max-w-lg w-full max-h-[92vh] overflow-y-auto flex flex-col my-auto animate-in zoom-in-95 duration-150">
                      {/* Modal Header */}
                      <div className="p-5 sm:p-6 bg-[var(--color-card)] border-b border-[var(--color-rule)] flex items-start justify-between gap-4 sticky top-0 z-10">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-accent)]">
                            <span>PRESENSI KELAS LIVE</span>
                            <span className="text-[var(--color-strong)]">·</span>
                            <span>PERTEMUAN {String(targetMeeting.sessionNumber).padStart(2, '0')}</span>
                          </div>
                          <h3 className="text-base sm:text-lg font-bold font-display text-[var(--color-primary)]">
                            {existingRecord ? 'Ubah Status Presensi' : 'Isi Presensi Kehadiran'}
                          </h3>
                        </div>

                        <button
                          type="button"
                          onClick={() => setIsAttendanceModalOpen(false)}
                          className="w-8 h-8 flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-primary)] hover:bg-[var(--color-elevated)] border border-[var(--color-rule)] transition-colors cursor-pointer shrink-0"
                          title="Tutup Popup"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Modal Body */}
                      <div className="p-5 sm:p-6 space-y-5 text-[var(--color-secondary)] text-xs sm:text-sm leading-relaxed flex-1">
                        {/* Card Rincian Pertemuan */}
                        <div className="p-4 bg-[var(--color-canvas)] border border-[var(--color-rule)] space-y-2">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-mono text-[var(--color-accent)] font-bold">
                              Pekan ke-{targetMeeting.pekanNumber} · Pertemuan {targetMeeting.sessionNumber}
                            </span>
                            <span className="text-[var(--color-muted)] font-mono text-[11px]">
                              {targetMeeting.dateStr} · {targetMeeting.timeWIB}
                            </span>
                          </div>

                          <p className="font-bold text-[var(--color-primary)] text-sm leading-snug">
                            {targetMeeting.title}
                          </p>
                          {targetMeeting.arabicTitle && (
                            <p className="font-arabic text-[var(--color-primary)] text-base" dir="rtl" lang="ar">
                              {targetMeeting.arabicTitle}
                            </p>
                          )}

                          {/* Status Sebelumnya */}
                          <div className="pt-2 border-t border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="text-[var(--color-muted)] text-[11px]">Status Saat Ini</span>
                            {existingRecord ? (
                              <div className="flex items-center gap-2">
                                <span
                                  className={`px-2 py-0.5 text-[11px] font-bold uppercase ${
                                    existingRecord.status === 'hadir'
                                      ? 'bg-[var(--color-success-soft)] text-[var(--color-success)]'
                                      : existingRecord.status === 'izin'
                                        ? 'bg-[var(--color-warning-soft)] text-[var(--color-warning)]'
                                        : 'bg-[var(--color-navy-soft)] text-[var(--color-navy)]'
                                  }`}
                                >
                                  {existingRecord.status === 'hadir' ? 'Hadir' : existingRecord.status === 'izin' ? 'Izin' : 'Sakit'}
                                </span>
                                {existingRecord.submittedAt && (
                                  <span className="text-[11px] font-mono text-[var(--color-muted)]">
                                    ({existingRecord.submittedAt})
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="px-2 py-0.5 text-[11px] font-medium bg-[var(--color-elevated)] text-[var(--color-muted)]">
                                Belum Pernah Mengisi
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Pilihan Status Kehadiran */}
                        <div className="space-y-2">
                          <label className="block text-xs font-bold text-[var(--color-primary)]">
                            Pilih Status Kehadiran Anda
                          </label>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            <button
                              type="button"
                              onClick={() => setModalAbsenStatus('hadir')}
                              className={`p-3.5 border text-left transition-colors cursor-pointer ${
                                modalAbsenStatus === 'hadir'
                                  ? 'bg-[var(--color-success-soft)] border-[var(--color-success)] text-[var(--color-primary)]'
                                  : 'bg-[var(--color-card)] border-[var(--color-rule)] text-[var(--color-secondary)] hover:bg-[var(--color-elevated)]'
                              }`}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-primary)]">
                                  <span className="w-2 h-2 bg-[var(--color-success)] shrink-0" />
                                  Hadir
                                </span>
                                {modalAbsenStatus === 'hadir' && <Check className="w-4 h-4 text-[var(--color-success)]" />}
                              </div>
                              <p className="text-xs font-arabic text-[var(--color-success)] font-semibold" lang="ar">حَاضِرٌ</p>
                              <p className="text-[11px] text-[var(--color-muted)] mt-1 leading-tight">
                                Mengikuti Live Zoom aktif
                              </p>
                            </button>

                            <button
                              type="button"
                              onClick={() => setModalAbsenStatus('izin')}
                              className={`p-3.5 border text-left transition-colors cursor-pointer ${
                                modalAbsenStatus === 'izin'
                                  ? 'bg-[var(--color-warning-soft)] border-[var(--color-warning)] text-[var(--color-primary)]'
                                  : 'bg-[var(--color-card)] border-[var(--color-rule)] text-[var(--color-secondary)] hover:bg-[var(--color-elevated)]'
                              }`}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-primary)]">
                                  <span className="w-2 h-2 bg-[var(--color-warning)] shrink-0" />
                                  Izin
                                </span>
                                {modalAbsenStatus === 'izin' && <Check className="w-4 h-4 text-[var(--color-warning)]" />}
                              </div>
                              <p className="text-xs font-arabic text-[var(--color-warning)] font-semibold" lang="ar">مُسْتَأْذِنٌ</p>
                              <p className="text-[11px] text-[var(--color-muted)] mt-1 leading-tight">
                                Ada udzur / berhalangan
                              </p>
                            </button>

                            <button
                              type="button"
                              onClick={() => setModalAbsenStatus('sakit')}
                              className={`p-3.5 border text-left transition-colors cursor-pointer ${
                                modalAbsenStatus === 'sakit'
                                  ? 'bg-[var(--color-navy-soft)] border-[var(--color-navy)] text-[var(--color-primary)]'
                                  : 'bg-[var(--color-card)] border-[var(--color-rule)] text-[var(--color-secondary)] hover:bg-[var(--color-elevated)]'
                              }`}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-primary)]">
                                  <span className="w-2 h-2 bg-[var(--color-navy)] shrink-0" />
                                  Sakit
                                </span>
                                {modalAbsenStatus === 'sakit' && <Check className="w-4 h-4 text-[var(--color-navy)]" />}
                              </div>
                              <p className="text-xs font-arabic text-[var(--color-navy)] font-semibold" lang="ar">مَرِيْضٌ</p>
                              <p className="text-[11px] text-[var(--color-muted)] mt-1 leading-tight">
                                Kondisi fisik sedang sakit
                              </p>
                            </button>
                          </div>
                        </div>

                        {/* Catatan / Alasan Kehadiran */}
                        <div className="space-y-1.5">
                          <label className="block text-xs font-bold text-[var(--color-primary)]">
                            Catatan / Keterangan Santri (Opsional)
                          </label>
                          <input
                            type="text"
                            value={modalAbsenNotes}
                            onChange={(e) => setModalAbsenNotes(e.target.value)}
                            placeholder={
                              modalAbsenStatus === 'hadir'
                                ? 'Contoh: Hadir tepat waktu mengikuti pemaparan materi dari Ustadz'
                                : modalAbsenStatus === 'izin'
                                  ? 'Contoh: Izin ada tugas kantor luar kota / acara keluarga'
                                  : 'Contoh: Sedang demam & flu, istirahat di rumah'
                            }
                            className="w-full px-3.5 py-2.5 text-xs bg-[var(--color-canvas)] border border-[var(--color-strong)] text-[var(--color-primary)] focus:outline-none focus:border-[var(--color-navy)]"
                          />
                        </div>

                        {/* Info Syarat Kelulusan */}
                        <div className="p-3.5 bg-[var(--color-accent-soft)] border-l-[3px] border-l-[var(--color-accent)] border border-[var(--color-rule)] text-xs text-[var(--color-secondary)] flex items-start gap-2.5">
                          <GraduationCap className="w-4 h-4 text-[var(--color-accent)] shrink-0 mt-0.5" />
                          <p className="leading-relaxed">
                            <strong className="text-[var(--color-primary)]">Standar Kelulusan Akademik:</strong> Santri diwajibkan memenuhi minimal <strong className="text-[var(--color-primary)]">75% kehadiran</strong> kelas Live untuk mengikuti evaluasi akhir dan memperoleh sertifikat resmi.
                          </p>
                        </div>
                      </div>

                      {/* Modal Footer Actions */}
                      <div className="p-4 sm:p-5 bg-[var(--color-elevated)] border-t border-[var(--color-rule)] flex items-center justify-end gap-2.5 sticky bottom-0">
                        <button
                          type="button"
                          onClick={() => setIsAttendanceModalOpen(false)}
                          className="px-4 py-2.5 text-xs font-semibold atelier-btn-outline cursor-pointer"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          disabled={!isAttendanceSessionUnlocked(enrolledProgram.id, targetMeeting.sessionNumber)}
                          onClick={handleSaveAttendanceFromModal}
                          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold atelier-btn-accent disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>
                            {isAttendanceSessionUnlocked(enrolledProgram.id, targetMeeting.sessionNumber)
                              ? `Simpan Presensi (${modalAbsenStatus.toUpperCase()})`
                              : `Presensi Belum Diizinkan`}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* =====================================================================
              TAB 2: PROGRES MODUL & KURIKULUM LEVEL PELAJAR
             ===================================================================== */}
          {activeTab === 'modul' && (
            <div className="space-y-8">
              <section className="bg-[var(--color-card)] border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-navy)] p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[var(--color-rule)]">
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-accent)]">
                      <span>SILABUS &amp; CEKLIS CAPAIAN BELAJAR MANDIRI</span>
                      {activeBatchLabel && (
                        <>
                          <span className="text-[var(--color-strong)]">·</span>
                          <span>{activeBatchLabel}</span>
                        </>
                      )}
                      <span className="text-[var(--color-strong)]">·</span>
                      <span className="tabular-nums">NO. REG {currentRegistration.registrationNumber}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-xl sm:text-2xl font-bold font-display text-[var(--color-primary)]">
                        Modul {enrolledProgram.title}
                      </h2>
                      <span
                        className={`text-[11px] px-2.5 py-1 font-bold uppercase tracking-[0.06em] ${
                          isBatchGraduated
                            ? 'bg-[var(--color-success-soft)] text-[var(--color-success)]'
                            : 'bg-[var(--color-navy-soft)] text-[var(--color-navy)]'
                        }`}
                      >
                        {isBatchGraduated ? 'Lulus & Selesai' : 'Sedang Berjalan'}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--color-secondary)] max-w-[66ch] leading-relaxed">
                      {isBatchGraduated
                        ? 'Alhamdulillah, Anda telah menyelesaikan seluruh rangkaian materi dan ujian mandiri pada angkatan ini. Riwayat kelulusan Anda tersimpan rapi.'
                        : `Buka halaman materi setiap pekan atau tandai modul yang sudah Anda kuasai pada jadwal ${enrolledSchedule.days} (${enrolledSchedule.timeWIB}).`}
                    </p>
                  </div>
                  <div className="px-4 py-2.5 bg-[var(--color-canvas)] border border-[var(--color-rule)] shrink-0 self-start">
                    <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--color-muted)]">
                      Capaian Modul
                    </p>
                    <p className="text-sm font-bold font-mono text-[var(--color-primary)] tabular-nums mt-0.5">
                      {completedModulesForProgram} / {totalModulesForProgram} ({progressPercentage}%)
                    </p>
                  </div>
                </div>

                {/* Pelajaran Mendengar (Istima') - Audio Google Drive */}
                {(() => {
                  void materiVersion;
                  void pekanUnlockVersion;
                  const maxAudioPekan = enrolledProgram.id === 'tl-level-1' ? 22 : enrolledProgram.modules.length;
                  const pekanAudioEntries = Array.from({ length: maxAudioPekan }, (_, i) => {
                    const pNum = i + 1;
                    const pContent = getWeeklyPekanContent(enrolledProgram.id, pNum, enrolledSchedule?.id);
                    const audioItems = getNormalizedPekanAudioItems(pContent);
                    return {
                      pekanNum: pNum,
                      title: pContent.title,
                      arabicTitle: pContent.arabicTitle,
                      audioItems,
                      isUnlocked: isPekanUnlocked(enrolledProgram.id, pNum, enrolledSchedule?.id)
                    };
                  });
                  const totalAudioTracks = pekanAudioEntries.reduce(
                    (sum, entry) => sum + entry.audioItems.length,
                    0
                  );

                  if (enrolledProgram.id !== 'tl-level-1' && totalAudioTracks === 0) {
                    return null;
                  }

                  const activeAudioEntry =
                    pekanAudioEntries.find((e) => e.pekanNum === selectedAudioPekan) ||
                    pekanAudioEntries[0];

                  return (
                    <div className="border border-[var(--color-rule)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-canvas)] p-5 sm:p-6 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--color-rule)]">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 bg-[var(--color-accent-soft)] border border-[var(--color-rule)] text-[var(--color-accent)] flex items-center justify-center shrink-0">
                            <Headphones className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-3">
                              <h3 className="font-display text-base sm:text-lg font-bold text-[var(--color-primary)]">
                                Pelajaran Mendengar (Istima&apos;)
                              </h3>
                              <span className="font-arabic text-base font-bold text-[var(--color-accent)]" lang="ar" dir="rtl">
                                دَرْسُ الاسْتِمَاعِ
                              </span>
                            </div>
                            <p className="text-xs text-[var(--color-secondary)] mt-0.5">
                              Dengarkan rekaman audio pelajaran Bahasa Arab sesuai pekan pembelajaran {enrolledProgram.title}.
                            </p>
                          </div>
                        </div>
                        <span className="text-[11px] font-bold uppercase tracking-[0.06em] px-3 py-1 bg-[var(--color-card)] border border-[var(--color-rule)] text-[var(--color-primary)] shrink-0 self-start sm:self-center tabular-nums">
                          {totalAudioTracks > 0
                            ? `${totalAudioTracks} Audio Tersedia`
                            : 'Menunggu Upload Audio'}
                        </span>
                      </div>

                      {/* Pilihan Pekan Audio (Clean Scroll Strip without Native Scrollbar) */}
                      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                        {pekanAudioEntries.map((entry) => {
                          const isSelected = activeAudioEntry?.pekanNum === entry.pekanNum;
                          const hasAudio = entry.audioItems.length > 0;
                          return (
                            <button
                              key={entry.pekanNum}
                              type="button"
                              onClick={() => setSelectedAudioPekan(entry.pekanNum)}
                              className={`inline-flex items-center gap-1.5 h-8 px-3 text-xs font-semibold border whitespace-nowrap transition-colors shrink-0 cursor-pointer ${
                                isSelected
                                  ? 'atelier-btn-accent border-transparent'
                                  : hasAudio
                                    ? 'bg-[var(--color-card)] text-[var(--color-primary)] border-[var(--color-strong)] hover:border-[var(--color-navy)]'
                                    : 'bg-[var(--color-card)] text-[var(--color-muted)] border-[var(--color-rule)] hover:text-[var(--color-primary)]'
                              }`}
                            >
                              {!entry.isUnlocked && <Lock className="w-3 h-3 shrink-0 opacity-70" />}
                              <span>Pekan {entry.pekanNum}</span>
                              {hasAudio && (
                                <span
                                  className={`px-1.5 py-0.5 text-[11px] font-mono tabular-nums ${
                                    isSelected
                                      ? 'bg-black/15 text-current font-bold'
                                      : 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] font-bold'
                                  }`}
                                >
                                  {entry.audioItems.length}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {/* Pemutar Audio Pekan Terpilih */}
                      {activeAudioEntry && (
                        <div className="space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-[var(--color-primary)]">
                              Pekan {activeAudioEntry.pekanNum}: {activeAudioEntry.title}
                            </span>
                            {activeAudioEntry.arabicTitle && (
                              <span dir="rtl" lang="ar" className="font-arabic font-bold text-[var(--color-primary)] text-base">
                                {activeAudioEntry.arabicTitle}
                              </span>
                            )}
                          </div>

                          {!activeAudioEntry.isUnlocked ? (
                            <div className="p-4 bg-[var(--color-warning-soft)] border-l-[3px] border-l-[var(--color-warning)] border border-[var(--color-rule)] text-[var(--color-primary)] text-xs flex items-center gap-2.5">
                              <Lock className="w-4 h-4 shrink-0 text-[var(--color-warning)]" />
                              <span className="text-[var(--color-secondary)]">
                                Audio pelajaran mendengar untuk <strong className="text-[var(--color-primary)]">Pekan {activeAudioEntry.pekanNum}</strong> saat ini masih dikunci oleh Asatidz/Superadmin. Audio akan otomatis aktif saat pekan ini dibuka.
                              </span>
                            </div>
                          ) : (
                            <GoogleDriveAudioPlayer
                              items={activeAudioEntry.audioItems}
                              pekanNumber={activeAudioEntry.pekanNum}
                            />
                          )}
                        </div>
                      )}
                    </div>
                  );
                })()}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {enrolledProgram.modules.map((mod, idx) => {
                    const pekanNum = getModulePekanNumber(mod.weekRange, idx);
                    const isUnlocked = isPekanUnlocked(enrolledProgram.id, pekanNum, enrolledSchedule?.id);
                    const scoreKey = `${enrolledProgram.id}-pekan-${pekanNum}`;
                    const status = isPekanExamAlreadySubmitted(
                      studentAccount?.email || studentAccount?.registrationNumber || '',
                      scoreKey,
                      currentRegistration.registrationNumber
                    );
                    const quizScore = status.score;
                    const isDone =
                      isModuleDoneForCurrentRegistration(idx, pekanNum) ||
                      (status.submitted && (status.score ?? 0) >= 70);
                    return (
                      <div
                        key={mod.weekRange}
                        className={`p-5 border transition-colors flex flex-col justify-between gap-4 ${
                          isDone
                            ? 'bg-[var(--color-success-soft)]/50 border-[var(--color-success)]/50'
                            : 'bg-[var(--color-canvas)] border-[var(--color-rule)] hover:border-[var(--color-strong)]'
                        }`}
                      >
                        <div
                          className={`space-y-2.5 ${
                            !isUnlocked ? 'cursor-not-allowed opacity-90' : 'cursor-pointer'
                          }`}
                          onClick={() => {
                            if (!isUnlocked) {
                              showToast(`Materi untuk ${mod.weekRange} (${enrolledSchedule.batchCode}) saat ini masih dikunci oleh Asatidz. Akses akan dibuka sesuai jadwal kelas Anda.`);
                              return;
                            }
                            window.location.href = `./materi.html?program=${encodeURIComponent(enrolledProgram.id)}&pekan=${pekanNum}&schedule=${encodeURIComponent(enrolledSchedule.id)}`;
                          }}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--color-accent)] bg-[var(--color-accent-soft)] px-2 py-0.5">
                                {mod.weekRange}
                              </span>
                              {!isUnlocked && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 bg-[var(--color-warning-soft)] text-[var(--color-warning)]">
                                  <Lock className="w-3 h-3" />
                                  <span>Terkunci</span>
                                </span>
                              )}
                            </div>
                            <span
                              className="font-arabic text-base font-bold text-[var(--color-primary)] text-right"
                              dir="rtl"
                              lang="ar"
                            >
                              {mod.arabicTerm}
                            </span>
                          </div>

                          <h3 className="text-sm sm:text-[15px] font-bold font-display text-[var(--color-primary)] leading-snug">
                            {mod.topic}
                          </h3>

                          <p className="text-xs text-[var(--color-secondary)] leading-relaxed">
                            Target: {mod.outcome}
                          </p>

                          {/* Quiz Score or Exam Link (Clean human labels, zero raw filenames) */}
                          {quizScore !== undefined ? (
                            <div className="pt-1 flex items-center gap-2 text-xs">
                              <a
                                href={`./ujian.html?program=${encodeURIComponent(enrolledProgram.id)}&pekan=${pekanNum}&schedule=${encodeURIComponent(enrolledSchedule.id)}&reg=${encodeURIComponent(currentRegistration.registrationNumber)}`}
                                onClick={(e) => e.stopPropagation()}
                                className={`px-2.5 py-1 text-[11px] font-bold inline-flex items-center gap-1.5 transition-opacity hover:opacity-85 ${
                                  quizScore >= 70
                                    ? 'bg-[var(--color-success-soft)] text-[var(--color-success)]'
                                    : 'bg-[var(--color-danger-soft)] text-[var(--color-danger)]'
                                }`}
                                title="Buka rapor dan evaluasi jawaban ujian"
                              >
                                <span className="tabular-nums">Nilai Ujian: {quizScore}/100</span>
                                <span>·</span>
                                <span>{quizScore >= 70 ? 'Lulus' : 'Belum KKM'}</span>
                                <span className="underline ml-0.5">Rapor →</span>
                              </a>
                            </div>
                          ) : !isUnlocked ? (
                            <div className="pt-1 flex items-center gap-2 text-xs">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium text-[var(--color-muted)] bg-[var(--color-elevated)]">
                                <Lock className="w-3 h-3" />
                                <span>Ujian Mandiri Belum Dibuka</span>
                              </span>
                            </div>
                          ) : (
                            <div className="pt-1 flex items-center gap-2 text-xs">
                              <a
                                href={`./ujian.html?program=${encodeURIComponent(enrolledProgram.id)}&pekan=${pekanNum}&schedule=${encodeURIComponent(enrolledSchedule.id)}&reg=${encodeURIComponent(currentRegistration.registrationNumber)}`}
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold text-[var(--color-warning)] bg-[var(--color-warning-soft)] hover:opacity-85 transition-opacity"
                                title="Kerjakan ujian mandiri pekan ini"
                              >
                                <ClipboardCheck className="w-3.5 h-3.5" />
                                <span>Ujian Mandiri →</span>
                              </a>
                            </div>
                          )}
                        </div>

                        <div className="pt-3 border-t border-[var(--color-rule)] flex items-center gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!isUnlocked) {
                                showToast(`Materi untuk ${mod.weekRange} (${enrolledSchedule.batchCode}) saat ini masih dikunci oleh Asatidz.`);
                                return;
                              }
                              window.location.href = `./materi.html?program=${encodeURIComponent(enrolledProgram.id)}&pekan=${pekanNum}&schedule=${encodeURIComponent(enrolledSchedule.id)}`;
                            }}
                            className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold transition-colors ${
                              !isUnlocked
                                ? 'bg-[var(--color-elevated)] text-[var(--color-muted)] border border-[var(--color-rule)] cursor-not-allowed'
                                : 'atelier-btn-accent cursor-pointer'
                            }`}
                            title={!isUnlocked ? `Materi Pekan ${pekanNum} masih dikunci oleh Asatidz` : `Buka Materi Pekan ${pekanNum}`}
                          >
                            {!isUnlocked ? (
                              <>
                                <Lock className="w-3.5 h-3.5" />
                                <span>Materi Pekan {pekanNum} (Terkunci)</span>
                              </>
                            ) : (
                              <>
                                <BookOpen className="w-3.5 h-3.5" />
                                <span>
                                  {pekanNum === 1
                                    ? 'Buka Materi Muqaddimah →'
                                    : `Buka Materi Pekan ${pekanNum} →`}
                                </span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleModuleComplete(idx);
                            }}
                            title={isDone ? 'Tuntas — klik untuk batalkan tanda' : 'Tandai modul selesai dipelajari'}
                            className={`inline-flex items-center justify-center w-9 h-9 border transition-colors cursor-pointer shrink-0 ${
                              isDone
                                ? 'bg-[var(--color-success-soft)] text-[var(--color-success)] border-[var(--color-success)]/50'
                                : 'bg-[var(--color-card)] text-[var(--color-muted)] border-[var(--color-strong)] hover:text-[var(--color-primary)]'
                            }`}
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Modal Buka Materi & Modul Belajar */}
                {openedModuleIndex !== null && (() => {
                  const mod = enrolledProgram.modules[openedModuleIndex];
                  if (!mod) return null;
                  const openedPekanNum = getModulePekanNumber(mod.weekRange, openedModuleIndex);
                  const details = getModuleStudyContent(enrolledProgram.id, openedModuleIndex);
                  const isDone = isModuleDoneForCurrentRegistration(openedModuleIndex, openedPekanNum);

                  return (
                    <div
                      role="dialog"
                      aria-modal="true"
                      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/65 backdrop-blur-xs overflow-y-auto"
                    >
                      <div className="bg-[var(--color-card)] border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-navy)] max-w-3xl w-full max-h-[92vh] overflow-y-auto flex flex-col my-auto">
                        {/* Modal Header */}
                        <div className="p-6 bg-[var(--color-card)] border-b border-[var(--color-rule)] flex items-start justify-between gap-4 sticky top-0 z-10">
                          <div className="space-y-1.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-accent)]">
                              <span>{mod.weekRange}</span>
                              <span className="text-[var(--color-strong)]">·</span>
                              <span>{enrolledProgram.title}</span>
                            </div>
                            <h2 className="text-xl sm:text-2xl font-bold font-display text-[var(--color-primary)]">
                              {mod.topic}
                            </h2>
                            <p dir="rtl" lang="ar" className="font-arabic text-xl font-bold text-[var(--color-primary)] pt-0.5">
                              {details.arabicBab || mod.arabicTerm}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setOpenedModuleIndex(null)}
                            className="w-8 h-8 flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-primary)] hover:bg-[var(--color-elevated)] border border-[var(--color-rule)] transition-colors shrink-0 cursor-pointer"
                            aria-label="Tutup Modul"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-6 sm:p-8 space-y-6 text-[var(--color-secondary)] text-xs sm:text-sm leading-relaxed flex-1">
                          {!isPekanUnlocked(enrolledProgram.id, openedPekanNum, enrolledSchedule?.id) && (
                            <div className="p-3.5 bg-[var(--color-warning-soft)] border-l-[3px] border-l-[var(--color-warning)] border border-[var(--color-rule)] text-[var(--color-primary)] text-xs flex items-center gap-2.5">
                              <Lock className="w-4 h-4 shrink-0 text-[var(--color-warning)]" />
                              <span>
                                <strong>Pemberitahuan Asatidz:</strong> Materi untuk modul {mod.weekRange} saat ini berstatus <strong>TERKUNCI</strong> untuk kelas {enrolledSchedule.batchCode}.
                              </span>
                            </div>
                          )}

                          {/* Target Box */}
                          <div className="p-4 bg-[var(--color-canvas)] border border-[var(--color-rule)] space-y-1.5">
                            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--color-accent)]">
                              <BookOpen className="w-4 h-4" />
                              <span>Kitab Rujukan: {details.kitabChapter}</span>
                            </div>
                            <p className="text-[var(--color-primary)]">
                              <strong>Target Capaian Pembelajaran:</strong> {mod.outcome}
                            </p>
                            <p className="text-xs text-[var(--color-secondary)] mt-1">
                              {details.intro}
                            </p>
                          </div>

                          {/* Audio Pelajaran Mendengar */}
                          {(() => {
                            if (!isPekanUnlocked(enrolledProgram.id, openedPekanNum, enrolledSchedule?.id)) return null;
                            const pekanAudioContent = getWeeklyPekanContent(enrolledProgram.id, openedPekanNum, enrolledSchedule?.id);
                            const openedAudioItems = getNormalizedPekanAudioItems(pekanAudioContent);
                            if (openedAudioItems.length === 0) return null;
                            return (
                              <div className="space-y-2.5">
                                <h3 className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--color-accent)] border-b border-[var(--color-rule)] pb-2 flex items-center gap-2">
                                  <Headphones className="w-4 h-4" />
                                  <span>Pelajaran Mendengar (Istima&apos;)</span>
                                </h3>
                                <GoogleDriveAudioPlayer
                                  items={openedAudioItems}
                                  pekanNumber={openedPekanNum}
                                  compact
                                />
                              </div>
                            );
                          })()}

                          {/* Pekanan Syllabus Breakdown */}
                          <div className="space-y-3">
                            <h3 className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--color-accent)] border-b border-[var(--color-rule)] pb-2">
                              Materi Perkuliahan Kelas Malam ({mod.weekRange})
                            </h3>
                            <div className="space-y-2.5">
                              {details.lessons.map((lesson, lIdx) => (
                                <div
                                  key={lIdx}
                                  className="p-3.5 bg-[var(--color-canvas)] border border-[var(--color-rule)] space-y-1"
                                >
                                  <p className="font-semibold text-[var(--color-primary)] text-xs sm:text-sm">
                                    {lesson.title}
                                  </p>
                                  <p className="text-xs text-[var(--color-secondary)]">
                                    {lesson.desc}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Qawa'id / Rules */}
                          <div className="space-y-3">
                            <h3 className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--color-accent)] border-b border-[var(--color-rule)] pb-2">
                              Kaidah Nahwu &amp; Shorof Penting (الْقَوَاعِدُ)
                            </h3>
                            <ul className="space-y-2 list-disc list-inside text-xs sm:text-sm text-[var(--color-secondary)]">
                              {details.rules.map((rule, rIdx) => (
                                <li key={rIdx} className="leading-relaxed">
                                  {rule}
                                </li>
                              ))}
                            </ul>
                          </div>

                          {/* Examples (Al-Amtsilah) */}
                          <div className="space-y-3">
                            <h3 className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--color-accent)] border-b border-[var(--color-rule)] pb-2">
                              Contoh Kalimat Ber-harokat &amp; Terjemah (الأَمْثِلَةُ)
                            </h3>
                            <div className="space-y-2.5">
                              {details.examples.map((ex, exIdx) => (
                                <div
                                  key={exIdx}
                                  className="p-4 bg-[var(--color-canvas)] border border-[var(--color-rule)] border-r-[3px] border-r-[var(--color-accent)] space-y-1.5"
                                >
                                  <p
                                    dir="rtl"
                                    lang="ar"
                                    className="font-arabic text-lg sm:text-xl font-bold text-[var(--color-primary)] text-right leading-loose"
                                  >
                                    {ex.ar}
                                  </p>
                                  <p className="text-xs text-[var(--color-secondary)] italic border-t border-[var(--color-rule)] pt-1.5">
                                    Artinya: {ex.tr}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Classroom Schedule Notice */}
                          <div className="p-4 atelier-obsidian flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                            <div>
                              <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#DFBE7D] block">
                                KELAS LIVE ({enrolledSchedule.days}, {enrolledSchedule.timeWIB})
                              </span>
                              <span className="text-[var(--color-on-obsidian-muted)]">
                                Pengampu: {enrolledSchedule.instructor} · Kode: {enrolledSchedule.batchCode}
                              </span>
                            </div>
                            <span className="px-2.5 py-1 bg-white/10 text-[var(--color-on-obsidian)] font-mono text-[11px] shrink-0 self-start sm:self-center">
                              {currentRegistration.registrationNumber}
                            </span>
                          </div>
                        </div>

                        {/* Modal Footer Actions */}
                        <div className="p-5 sm:p-6 bg-[var(--color-elevated)] border-t border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-3 sticky bottom-0">
                          <button
                            type="button"
                            onClick={() => handleDownloadModuleContent(mod)}
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold atelier-btn-outline cursor-pointer"
                          >
                            <Download className="w-4 h-4" />
                            <span>Unduh Ringkasan Modul (.TXT)</span>
                          </button>

                          <div className="flex items-center gap-2 ml-auto">
                            <button
                              type="button"
                              onClick={() => {
                                handleToggleModuleComplete(openedModuleIndex);
                              }}
                              className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                                isDone
                                  ? 'bg-[var(--color-success-soft)] text-[var(--color-success)] border border-[var(--color-success)]/50'
                                  : 'atelier-btn-accent'
                              }`}
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              <span>
                                {isDone ? 'Tuntas Dipelajari' : 'Tandai Selesai'}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setOpenedModuleIndex(null)}
                              className="px-4 py-2.5 text-xs font-semibold atelier-btn-outline cursor-pointer"
                            >
                              Tutup
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </section>

              {/* Switch / Enroll Next Level Directly with Existing Student Account */}
              <section className="bg-[var(--color-card)] border border-[var(--color-rule)] p-6 sm:p-8 space-y-5">
                <div className="space-y-1.5 pb-4 border-b border-[var(--color-rule)]">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-accent)]">
                    DAFTAR / AMBIL LEVEL LAINNYA (1 AKUN UNTUK 4 PROGRAM)
                  </p>
                  <h3 className="text-lg font-bold font-display text-[var(--color-primary)]">
                    Pilihan Program Kurikulum Tadribul Lughah (Level 1–4)
                  </h3>
                  <p className="text-xs text-[var(--color-secondary)] max-w-[70ch]">
                    Dengan 1 akun pelajar Anda (<span className="font-mono text-[var(--color-primary)] font-semibold">{studentAccount.email}</span>), Anda dapat mengambil hingga 4 level tanpa membuat akun baru. Biaya per level{' '}
                    <strong className="text-[var(--color-primary)]">Rp 510.000 / Level</strong> (cicilan 6x: <strong className="text-[var(--color-primary)]">Rp 85.000 / bulan</strong>).
                  </p>
                </div>

                {upgradeBanner && (
                  <div className="p-4 bg-[var(--color-success-soft)] border-l-[3px] border-l-[var(--color-success)] border border-[var(--color-rule)] text-[var(--color-primary)] text-xs font-medium flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[var(--color-success)] shrink-0" />
                    <span>{upgradeBanner}</span>
                  </div>
                )}

                {upgradeErrorBanner && (
                  <div className="p-4 bg-[var(--color-danger-soft)] border-l-[3px] border-l-[var(--color-danger)] border border-[var(--color-rule)] text-[var(--color-danger)] text-xs font-medium flex items-center gap-2.5">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{upgradeErrorBanner}</span>
                  </div>
                )}

                {(() => {
                  const visibleCurriculumPrograms = programs.filter(
                    (prog) =>
                      prog.id === activeEnrolledProgramId ||
                      enrolledRegistrations.some((r) => r.selectedProgramId === prog.id) ||
                      isProgramHasAnyOpenSchedule(prog, schedules)
                  );
                  const gridColsClass =
                    visibleCurriculumPrograms.length === 1
                      ? 'grid-cols-1 md:grid-cols-2'
                      : visibleCurriculumPrograms.length === 2
                        ? 'grid-cols-1 md:grid-cols-2'
                        : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4';

                  return (
                    <div className={`grid ${gridColsClass} gap-5`}>
                      {visibleCurriculumPrograms.map((prog) => {
                        const isCurrent = prog.id === activeEnrolledProgramId;
                        const progRegs = enrolledRegistrations.filter(
                          (r) => r.selectedProgramId === prog.id
                        );
                        const existingReg = progRegs[0];
                        const isAlreadyEnrolled = Boolean(existingReg);
                        const otherRegs = progRegs.filter(
                          (r) => r.registrationNumber !== currentRegistration.registrationNumber
                        );
                        const preferredSchedule = getPreferredScheduleForProgram(prog, schedules);
                        const nextAvailableSchedule = getNextAvailableOpenScheduleForProgram(
                          prog,
                          schedules,
                          progRegs,
                          programs
                        );
                        const hasAnyOpenSchedule = isProgramHasAnyOpenSchedule(prog, schedules);
                        const displayBatchLabel =
                          nextAvailableSchedule?.angkatan?.trim() ||
                          preferredSchedule?.angkatan?.trim() ||
                          prog.angkatan ||
                          'Angkatan 1';

                        return (
                          <div
                            key={prog.id}
                            className={`p-5 border flex flex-col justify-between gap-5 ${
                              isCurrent
                                ? 'bg-[var(--color-canvas)] border-[var(--color-navy)] border-t-[3px]'
                                : isAlreadyEnrolled
                                  ? 'bg-[var(--color-canvas)] border-[var(--color-strong)]'
                                  : 'bg-[var(--color-card)] border-[var(--color-rule)]'
                            }`}
                          >
                            <div className="space-y-2">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-accent)]">
                                  {prog.categoryLabel}
                                </span>
                                {isAlreadyEnrolled && (
                                  <span className="text-[11px] font-bold px-2 py-0.5 bg-[var(--color-success-soft)] text-[var(--color-success)]">
                                    Terdaftar
                                  </span>
                                )}
                              </div>
                              <h4 className="text-sm font-bold font-display text-[var(--color-primary)] leading-snug">
                                {prog.title}
                              </h4>
                              <p className="text-xs font-semibold text-[var(--color-navy)]">
                                {displayBatchLabel}
                              </p>
                              <p className="text-xs font-mono text-[var(--color-secondary)]">
                                {(nextAvailableSchedule || preferredSchedule)?.days || prog.scheduleDays} · {(nextAvailableSchedule || preferredSchedule)?.timeWIB || prog.scheduleTime}
                              </p>
                              <div className="pt-2 border-t border-[var(--color-rule)] space-y-0.5">
                                <p className="text-xs font-mono font-bold text-[var(--color-primary)] tabular-nums">
                                  {formatIDR((nextAvailableSchedule || preferredSchedule)?.feeIDR || prog.tuitionIDR)} / Level
                                </p>
                                <p className="text-[11px] font-mono text-[var(--color-muted)] tabular-nums">
                                  Cicilan 6x: {formatIDR(Math.round(((nextAvailableSchedule || preferredSchedule)?.feeIDR || prog.tuitionIDR) / 6))}/bln
                                </p>
                              </div>
                            </div>

                            {isCurrent ? (
                              <div className="space-y-2 w-full">
                                <button
                                  type="button"
                                  disabled
                                  className="w-full px-3.5 py-2 text-xs font-semibold atelier-btn-accent cursor-default"
                                >
                                  Sedang Dibuka
                                </button>
                                {otherRegs.map((oReg) => {
                                  const oBatch = oReg.selectedProgramName?.match(/(Angkatan\s*\d+)/i)?.[1] || oReg.registrationNumber;
                                  return (
                                    <button
                                      key={oReg.registrationNumber}
                                      type="button"
                                      onClick={() => handleSelectRegistration(oReg)}
                                      className="w-full px-3.5 py-2 text-xs font-semibold atelier-btn-outline flex items-center justify-center gap-1.5 cursor-pointer"
                                      title={`Buka ${oBatch} (${oReg.registrationNumber})`}
                                    >
                                      <span>Buka {oBatch}</span>
                                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                                    </button>
                                  );
                                })}
                                {nextAvailableSchedule ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleRequestAdditionalEnrollConfirm(prog, true, nextAvailableSchedule)
                                    }
                                    className="w-full px-3.5 py-2 text-xs font-semibold atelier-btn-outline flex items-center justify-center gap-1.5 cursor-pointer"
                                    title="Daftar ulang untuk mengikuti kelas Live di angkatan baru tanpa menghapus data sebelumnya"
                                  >
                                    <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                                    <span>Daftar Ulang ({nextAvailableSchedule.angkatan?.trim() || prog.angkatan || 'Angkatan Baru'})</span>
                                  </button>
                                ) : (
                                  <div className="w-full px-3 py-2 text-[11px] font-semibold text-[var(--color-muted)] bg-[var(--color-elevated)] border border-[var(--color-rule)] text-center">
                                    {hasAnyOpenSchedule
                                      ? `Sudah Terdaftar (${displayBatchLabel})`
                                      : 'Pendaftaran Angkatan Baru Ditutup'}
                                  </div>
                                )}
                              </div>
                            ) : isAlreadyEnrolled && existingReg ? (
                              <div className="space-y-2 w-full">
                                <button
                                  type="button"
                                  onClick={() => {
                                    handleSelectRegistration(existingReg);
                                  }}
                                  className="w-full px-3.5 py-2 text-xs font-semibold atelier-btn-outline cursor-pointer"
                                >
                                  Buka Kelas Ini →
                                </button>
                                {nextAvailableSchedule ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleRequestAdditionalEnrollConfirm(prog, true, nextAvailableSchedule)
                                    }
                                    className="w-full px-3.5 py-2 text-xs font-semibold atelier-btn-outline flex items-center justify-center gap-1.5 cursor-pointer"
                                    title="Daftar ulang untuk mengikuti kelas Live di angkatan baru tanpa menghapus data sebelumnya"
                                  >
                                    <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                                    <span>Daftar Ulang ({nextAvailableSchedule.angkatan?.trim() || prog.angkatan || 'Angkatan Baru'})</span>
                                  </button>
                                ) : (
                                  <div className="w-full px-3 py-2 text-[11px] font-semibold text-[var(--color-muted)] bg-[var(--color-elevated)] border border-[var(--color-rule)] text-center">
                                    {hasAnyOpenSchedule
                                      ? `Sudah Terdaftar (${displayBatchLabel})`
                                      : 'Pendaftaran Angkatan Baru Ditutup'}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <button
                                type="button"
                                disabled={!hasAnyOpenSchedule}
                                onClick={() =>
                                  handleRequestAdditionalEnrollConfirm(prog, false, preferredSchedule)
                                }
                                className={`w-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                                  !hasAnyOpenSchedule
                                    ? 'bg-[var(--color-danger-soft)] text-[var(--color-danger)] border border-[var(--color-rule)] cursor-not-allowed'
                                    : 'atelier-btn-accent cursor-pointer'
                                }`}
                              >
                                {!hasAnyOpenSchedule
                                  ? 'Pendaftaran Ditutup (OFF)'
                                  : `+ Daftar Level ${prog.levelNumber} (${displayBatchLabel})`}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </section>
            </div>
          )}

          {/* =====================================================================
              TAB: BIAYA PENDIDIKAN & SISA CICILAN BELAJAR
             ===================================================================== */}
          {activeTab === 'pembayaran' && (
            <div className="space-y-8">
              {/* Editorial Finance Folio */}
              <section className="bg-[var(--color-card)] border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-navy)] p-6 sm:p-8 space-y-6">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-5 border-b border-[var(--color-rule)]">
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-accent)]">
                      <span>SISTEM KEUANGAN &amp; BIAYA SANTRI</span>
                      <span className="text-[var(--color-strong)]">·</span>
                      <span className="tabular-nums">NO. REG {currentRegistration.registrationNumber}</span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-display font-bold text-[var(--color-primary)] tracking-tight">
                      Informasi Biaya Pendidikan &amp; Sisa Cicilan
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--color-secondary)]">
                      Program: <strong className="text-[var(--color-primary)]">{enrolledProgram.title}</strong> ({activeBatchLabel}) · Santri:{' '}
                      <strong className="text-[var(--color-primary)]">{currentRegistration.fullName}</strong>
                    </p>
                  </div>

                  <a
                    href={getConfirmationWaUrl(remainingTuition > 0 ? monthlyInstallment : totalTuition)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold atelier-btn-accent shrink-0 self-start"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Konfirmasi Pembayaran via WA</span>
                  </a>
                </div>

                {/* 3 Metric Hairline Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-3 border border-[var(--color-rule)] bg-[var(--color-canvas)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--color-rule)]">
                  <div className="p-4 sm:p-5 space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--color-muted)]">
                      <span>Total Biaya Level Ini</span>
                      <Receipt className="w-4 h-4" />
                    </div>
                    <div className="text-xl sm:text-2xl font-bold font-display text-[var(--color-primary)] tabular-nums">
                      {formatIDR(totalTuition)}
                    </div>
                    <div className="text-[11px] text-[var(--color-muted)]">
                      Skema 6 Bulan (@ {formatIDR(monthlyInstallment)}/bln)
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--color-success)]">
                      <span>Sudah Dibayarkan</span>
                      <Wallet className="w-4 h-4" />
                    </div>
                    <div className="text-xl sm:text-2xl font-bold font-display text-[var(--color-success)] tabular-nums">
                      {formatIDR(paidTuition)}
                    </div>
                    <div className="text-[11px] text-[var(--color-muted)] flex items-center gap-1">
                      <Check className="w-3.5 h-3.5 text-[var(--color-success)] shrink-0" />
                      <span>{paidInstallmentsCount} dari {totalInstallmentMonths} cicilan lunas</span>
                    </div>
                    {extraAmount > 0 && (
                      <div className="mt-1.5 inline-block px-2 py-0.5 bg-[var(--color-navy-soft)] text-[11px] font-semibold text-[var(--color-navy)]">
                        + Tambahan: {formatIDR(extraAmount)} (tidak memotong bulan berikutnya)
                      </div>
                    )}
                  </div>

                  <div className="p-4 sm:p-5 space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--color-muted)]">
                      <span>Sisa Tagihan Belajar</span>
                      <AlertCircle className={`w-4 h-4 ${isTuitionFullyPaid ? 'text-[var(--color-success)]' : 'text-[var(--color-warning)]'}`} />
                    </div>
                    <div className={`text-xl sm:text-2xl font-bold font-display tabular-nums ${isTuitionFullyPaid ? 'text-[var(--color-success)]' : 'text-[var(--color-warning)]'}`}>
                      {formatIDR(remainingTuition)}
                    </div>
                    <div className="text-[11px] font-medium">
                      {isTuitionFullyPaid ? (
                        <span className="text-[var(--color-success)]">Lunas Sepenuhnya (Alhamdulillah)</span>
                      ) : (
                        <span className="text-[var(--color-warning)]">Sisa {remainingInstallmentsCount}x Cicilan (@ {formatIDR(monthlyInstallment)})</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5 bg-[var(--color-canvas)] p-4 border border-[var(--color-rule)]">
                  <div className="flex items-center justify-between text-xs text-[var(--color-secondary)]">
                    <span className="font-medium">Kemajuan Pelunasan Biaya ({paymentProgressPercent}%)</span>
                    <span className="font-mono font-bold text-[var(--color-primary)] tabular-nums">
                      {formatIDR(basePaidTuition)} / {formatIDR(totalTuition)}
                    </span>
                  </div>
                  <div className="w-full bg-[var(--color-elevated)] h-2 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 ${
                        isTuitionFullyPaid ? 'bg-[var(--color-success)]' : 'bg-[var(--color-accent)]'
                      }`}
                      style={{ width: `${paymentProgressPercent}%` }}
                    />
                  </div>
                  <p className="text-xs text-[var(--color-muted)] pt-1">
                    {isTuitionFullyPaid
                      ? 'Barakallahu fiikum! Seluruh kewajiban biaya pendidikan Anda untuk tingkatan ini telah berstatus Lunas.'
                      : `Biaya pendidikan di Ma'had Al-Bayan dapat dicicil per bulan tanpa bunga dan denda. Sisa cicilan Anda: ${remainingInstallmentsCount} bulan lagi.`}
                  </p>
                </div>
              </section>

              {/* Grid 2 Kolom: Jadwal Cicilan (Kiri) & Info Transfer Bank + Panduan (Kanan) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
                {/* Kolom Kiri: Rincian Jadwal 6 Bulan Cicilan */}
                <section className="lg:col-span-7 bg-[var(--color-card)] border border-[var(--color-rule)] p-6 sm:p-7 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--color-rule)]">
                    <div>
                      <h3 className="text-base font-bold font-display text-[var(--color-primary)]">
                        Jadwal &amp; Riwayat Cicilan 6 Bulan
                      </h3>
                      <p className="text-xs text-[var(--color-muted)] mt-0.5">
                        Rincian jatuh tempo dan status pelunasan per bulan belajar
                      </p>
                    </div>
                    <span className="px-2.5 py-1 text-[11px] font-mono font-semibold bg-[var(--color-elevated)] text-[var(--color-secondary)] border border-[var(--color-rule)]">
                      Total 6 Bulan / Periode
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {installmentMonthsList.map((item) => {
                      const isPaid = item.monthIndex <= paidInstallmentsCount;
                      const isNextDue = item.monthIndex === paidInstallmentsCount + 1 && !isTuitionFullyPaid;
                      const monthExtra = Number(currentRegistration.monthlyExtraPayments?.[String(item.monthIndex)] || 0);
                      const monthDisplayTotal = isPaid ? monthlyInstallment + monthExtra : monthlyInstallment;

                      return (
                        <div
                          key={item.monthIndex}
                          className={`p-4 border transition-colors ${
                            isPaid
                              ? 'bg-[var(--color-success-soft)]/45 border-[var(--color-rule)] border-l-[3px] border-l-[var(--color-success)]'
                              : isNextDue
                                ? 'bg-[var(--color-warning-soft)]/50 border-[var(--color-rule)] border-l-[3px] border-l-[var(--color-warning)]'
                                : 'bg-[var(--color-canvas)] border-[var(--color-rule)]'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <div
                                className={`w-8 h-8 flex items-center justify-center font-mono font-bold text-xs shrink-0 mt-0.5 ${
                                  isPaid
                                    ? 'bg-[var(--color-success-soft)] text-[var(--color-success)] border border-[var(--color-success)]/40'
                                    : isNextDue
                                      ? 'bg-[var(--color-warning-soft)] text-[var(--color-warning)] border border-[var(--color-warning)]/40'
                                      : 'bg-[var(--color-elevated)] text-[var(--color-muted)] border border-[var(--color-rule)]'
                                }`}
                              >
                                {isPaid ? <Check className="w-4 h-4" /> : item.monthIndex}
                              </div>
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-xs font-bold text-[var(--color-primary)]">
                                    {item.monthLabel}
                                  </span>
                                  {isPaid ? (
                                    <span className="px-2 py-0.5 text-[11px] font-bold bg-[var(--color-success-soft)] text-[var(--color-success)]">
                                      Lunas
                                    </span>
                                  ) : isNextDue ? (
                                    <span className="px-2 py-0.5 text-[11px] font-bold bg-[var(--color-warning-soft)] text-[var(--color-warning)]">
                                      Jatuh Tempo Berikutnya
                                    </span>
                                  ) : (
                                    <span className="px-2 py-0.5 text-[11px] font-semibold bg-[var(--color-elevated)] text-[var(--color-muted)]">
                                      Belum Jatuh Tempo
                                    </span>
                                  )}
                                  {monthExtra > 0 && (
                                    <span className="px-2 py-0.5 text-[11px] font-semibold bg-[var(--color-navy-soft)] text-[var(--color-navy)]">
                                      + Kelebihan {formatIDR(monthExtra)}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-[var(--color-muted)] mt-0.5">
                                  {item.note} · <span className="font-medium text-[var(--color-secondary)]">Estimasi: {item.dueDate}</span>
                                </p>
                              </div>
                            </div>

                            <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-1.5 pt-2 sm:pt-0 border-t sm:border-t-0 border-[var(--color-rule)] shrink-0">
                              <div className="text-right">
                                <span className="text-xs font-mono font-bold text-[var(--color-primary)] tabular-nums">
                                  {formatIDR(monthDisplayTotal)}
                                </span>
                                {monthExtra > 0 && (
                                  <span className="block text-[11px] font-medium text-[var(--color-navy)] tabular-nums">
                                    Pokok {formatIDR(monthlyInstallment)} + {formatIDR(monthExtra)}
                                  </span>
                                )}
                              </div>
                              {isPaid ? (
                                <span className="text-[11px] text-[var(--color-success)] font-semibold inline-flex items-center gap-1">
                                  <Check className="w-3 h-3" />
                                  <span>Terverifikasi</span>
                                </span>
                              ) : (
                                <a
                                  href={getConfirmationWaUrl(monthlyInstallment, item.monthIndex)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold atelier-btn-accent"
                                >
                                  <span>Bayar / Konfirmasi</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Catatan Muamalah */}
                  <div className="p-4 bg-[var(--color-canvas)] border border-[var(--color-rule)] border-l-[3px] border-l-[var(--color-accent)] text-xs text-[var(--color-secondary)] space-y-1.5">
                    <div className="font-bold text-[var(--color-primary)] flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 text-[var(--color-accent)] shrink-0" />
                      <span>Akad &amp; Kebijakan Cicilan Syar&apos;i</span>
                    </div>
                    <p className="text-xs leading-relaxed">
                      1. Ma&apos;had tidak mengenakan denda atau bunga atas keterlambatan cicilan demi menjaga kesucian muamalah.
                    </p>
                    <p className="text-xs leading-relaxed">
                      2. Santri diperbolehkan melunasi sisa seluruh cicilan sekaligus kapan saja selama masa pembelajaran aktif.
                    </p>
                  </div>
                </section>

                {/* Kolom Kanan: Rekening Resmi Pembayaran & Tata Cara */}
                <div className="lg:col-span-5 space-y-6">
                  {/* Rekening Pembayaran Card */}
                  <section className="bg-[var(--color-card)] border border-[var(--color-rule)] border-t-2 border-t-[var(--color-accent)] p-6 space-y-4">
                    <div className="pb-3 border-b border-[var(--color-rule)]">
                      <h3 className="text-sm font-bold font-display text-[var(--color-primary)] flex items-center gap-2">
                        <Wallet className="w-4 h-4 text-[var(--color-accent)]" />
                        <span>Rekening Resmi Ma&apos;had</span>
                      </h3>
                      <p className="text-xs text-[var(--color-muted)] mt-0.5">
                        Transfer pembayaran cicilan hanya ditujukan ke rekening resmi berikut:
                      </p>
                    </div>

                    {/* Bank 1: BSI */}
                    <div className="p-4 bg-[var(--color-canvas)] border border-[var(--color-rule)] space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[11px] text-[var(--color-navy)] px-2 py-0.5 bg-[var(--color-navy-soft)]">
                            BSI
                          </span>
                          <span className="text-xs font-semibold text-[var(--color-primary)]">
                            Bank Syariah Indonesia
                          </span>
                        </div>
                        <span className="text-[11px] font-mono text-[var(--color-muted)]">Kode: 451</span>
                      </div>
                      <div className="flex items-center justify-between bg-[var(--color-card)] px-3.5 py-2.5 border border-[var(--color-rule)]">
                        <div>
                          <p className="text-[11px] text-[var(--color-muted)] font-medium">Nomor Rekening</p>
                          <p className="text-sm font-mono font-bold text-[var(--color-primary)] tracking-wider tabular-nums">
                            7198234551
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopyText('7198234551', 'No. Rekening BSI')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold atelier-btn-outline cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>Salin</span>
                        </button>
                      </div>
                      <p className="text-xs text-[var(--color-secondary)]">
                        Atas Nama: <strong className="text-[var(--color-primary)]">Ma&apos;had Tadribul Lughah Al-Bayan</strong>
                      </p>
                    </div>

                    {/* Bank 2: BCA */}
                    <div className="p-4 bg-[var(--color-canvas)] border border-[var(--color-rule)] space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[11px] text-[var(--color-accent)] px-2 py-0.5 bg-[var(--color-accent-soft)]">
                            BCA
                          </span>
                          <span className="text-xs font-semibold text-[var(--color-primary)]">
                            Bank Central Asia
                          </span>
                        </div>
                        <span className="text-[11px] font-mono text-[var(--color-muted)]">Kode: 014</span>
                      </div>
                      <div className="flex items-center justify-between bg-[var(--color-card)] px-3.5 py-2.5 border border-[var(--color-rule)]">
                        <div>
                          <p className="text-[11px] text-[var(--color-muted)] font-medium">Nomor Rekening</p>
                          <p className="text-sm font-mono font-bold text-[var(--color-primary)] tracking-wider tabular-nums">
                            8410294821
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopyText('8410294821', 'No. Rekening BCA')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold atelier-btn-outline cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>Salin</span>
                        </button>
                      </div>
                      <p className="text-xs text-[var(--color-secondary)]">
                        Atas Nama: <strong className="text-[var(--color-primary)]">Tadribul Lughah Al-Bayan</strong>
                      </p>
                    </div>
                  </section>

                  {/* Panduan Konfirmasi */}
                  <section className="bg-[var(--color-card)] border border-[var(--color-rule)] p-6 space-y-4">
                    <h3 className="text-sm font-bold font-display text-[var(--color-primary)]">
                      Cara Konfirmasi Setelah Transfer
                    </h3>
                    <ol className="text-xs text-[var(--color-secondary)] space-y-2.5 list-decimal pl-4 leading-relaxed">
                      <li>
                        Transfer nominal cicilan (sebesar <strong className="text-[var(--color-primary)]">{formatIDR(monthlyInstallment)}</strong>) ke rekening BSI atau BCA di atas.
                      </li>
                      <li>
                        Simpan bukti transfer (struk ATM, tangkapan layar m-banking, atau mutasi).
                      </li>
                      <li>
                        Klik tombol <strong className="text-[var(--color-primary)]">&ldquo;Kirim Bukti Pembayaran ke WhatsApp Admin&rdquo;</strong> di bawah ini atau kirim manual ke nomor resmi <strong className="text-[var(--color-primary)]">+62 812-8841-9023</strong>.
                      </li>
                      <li>
                        Sertakan foto bukti transfer dan nomor registrasi Anda: <strong className="font-mono text-[var(--color-accent)]">{currentRegistration.registrationNumber}</strong>.
                      </li>
                      <li>
                        Bagian keuangan Ma&apos;had akan memperbarui data cicilan Anda di portal ini maksimal 1×24 jam kerja.
                      </li>
                    </ol>

                    <a
                      href={getConfirmationWaUrl(remainingTuition > 0 ? monthlyInstallment : totalTuition)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold atelier-btn-accent"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Kirim Bukti Pembayaran ke WhatsApp Admin</span>
                    </a>
                  </section>
                </div>
              </div>
            </div>
          )}

          {/* =====================================================================
              TAB 3: KARTU TANDA PELAJAR & PENGATURAN AKUN
             ===================================================================== */}
          {activeTab === 'akun' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              {/* Digital Student ID Card */}
              <section className="lg:col-span-7 bg-[var(--color-card)] border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-navy)] p-6 sm:p-8 space-y-6">
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--color-rule)]">
                  <div className="space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-accent)]">
                      DOKUMEN AKADEMIK RESMI
                    </p>
                    <h2 className="text-xl font-bold font-display text-[var(--color-primary)]">
                      Kartu Tanda Pelajar Tadribul Lughah
                    </h2>
                  </div>
                  <GraduationCap className="w-5 h-5 text-[var(--color-accent)] shrink-0 mt-1" />
                </div>

                {/* Dignified Calm Navy Signature Credential Card */}
                <div className="p-6 sm:p-7 atelier-obsidian border-t-[3px] border-t-[#DFBE7D] space-y-5">
                  <div className="space-y-2 border-b border-white/15 pb-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#DFBE7D]">
                        MA&apos;HAD TADRIBUL LUGHAH · KARTU PELAJAR
                      </p>
                      <span className="px-2.5 py-0.5 bg-white/10 text-[var(--color-on-obsidian)] font-mono text-xs font-semibold shrink-0 tabular-nums">
                        {currentRegistration.registrationNumber}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-[var(--color-on-obsidian)] font-display">
                      {currentRegistration.fullName}
                    </h3>
                    <p className="text-xs font-mono text-[var(--color-on-obsidian-muted)] break-all">
                      {studentAccount.email} · {formatWhatsAppNumber(studentAccount.whatsapp) || studentAccount.whatsapp}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.08em] text-[var(--color-on-obsidian-muted)]">
                        Level Terdaftar
                      </p>
                      <p className="font-semibold text-[var(--color-on-obsidian)] mt-1">
                        {enrolledProgram.categoryLabel} · {activeBatchLabel}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.08em] text-[var(--color-on-obsidian-muted)]">
                        Jadwal Kelas Malam Online
                      </p>
                      <p className="font-mono font-semibold text-[#DFBE7D] mt-1">
                        {enrolledSchedule.days} ({enrolledSchedule.timeWIB})
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.08em] text-[var(--color-on-obsidian-muted)]">
                        Profesi &amp; Domisili
                      </p>
                      <p className="text-[var(--color-on-obsidian)] mt-1">
                        {currentRegistration.occupation} — {currentRegistration.city}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.08em] text-[var(--color-on-obsidian-muted)]">
                        Status Pembayaran
                      </p>
                      <p className="text-[#DFBE7D] font-semibold mt-1">
                        {isTuitionFullyPaid
                          ? 'Lunas Penuh (6/6)'
                          : paidInstallmentsCount > 0
                            ? `Cicilan ${paidInstallmentsCount}/6 Lunas`
                            : 'Belum Lunas (Bulan 1)'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleDownloadStudentCard}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold atelier-btn-accent cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Unduh Kartu Pelajar (.TXT)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold atelier-btn-outline cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Cetak Kartu Pelajar</span>
                  </button>
                </div>
              </section>

              {/* Account Security & Password Settings */}
              <section className="lg:col-span-5 bg-[var(--color-card)] border border-[var(--color-rule)] border-t-2 border-t-[var(--color-accent)] p-6 sm:p-8 space-y-5">
                <div className="flex items-start gap-3 pb-4 border-b border-[var(--color-rule)]">
                  <KeyRound className="w-5 h-5 text-[var(--color-accent)] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-base font-bold font-display text-[var(--color-primary)]">
                      Keamanan Akun Pelajar
                    </h3>
                    <p className="text-xs text-[var(--color-muted)] mt-0.5">
                      Perbarui kata sandi untuk akses Portal Pelajar Tadribul Lughah
                    </p>
                  </div>
                </div>

                {passwordBanner && (
                  <div
                    className={`p-3.5 text-xs font-medium border border-[var(--color-rule)] border-l-[3px] ${
                      passwordBanner.type === 'success'
                        ? 'bg-[var(--color-success-soft)] border-l-[var(--color-success)] text-[var(--color-primary)]'
                        : 'bg-[var(--color-danger-soft)] border-l-[var(--color-danger)] text-[var(--color-danger)]'
                    }`}
                  >
                    {passwordBanner.text}
                  </div>
                )}

                <form onSubmit={handleUpdatePassword} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--color-secondary)] mb-1.5">
                      Email / Nomor Registrasi Akun
                    </label>
                    <input
                      type="text"
                      disabled
                      value={`${studentAccount.email} (${currentRegistration.registrationNumber})`}
                      className="w-full px-3.5 py-2.5 text-xs font-mono bg-[var(--color-elevated)] text-[var(--color-muted)] border border-[var(--color-rule)]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="new-student-pass"
                      className="block text-xs font-semibold text-[var(--color-primary)] mb-1.5"
                    >
                      Kata Sandi Baru (Minimal 6 Karakter) *
                    </label>
                    <input
                      id="new-student-pass"
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Masukkan kata sandi baru"
                      className="w-full px-3.5 py-2.5 text-sm bg-[var(--color-canvas)] text-[var(--color-primary)] border border-[var(--color-strong)] focus:outline-none focus:border-[var(--color-navy)]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="confirm-student-pass"
                      className="block text-xs font-semibold text-[var(--color-primary)] mb-1.5"
                    >
                      Ulangi Kata Sandi Baru *
                    </label>
                    <input
                      id="confirm-student-pass"
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Ketik ulang kata sandi baru"
                      className="w-full px-3.5 py-2.5 text-sm bg-[var(--color-canvas)] text-[var(--color-primary)] border border-[var(--color-strong)] focus:outline-none focus:border-[var(--color-navy)]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-semibold atelier-btn-obsidian cursor-pointer"
                  >
                    Simpan Kata Sandi Akun Pelajar
                  </button>
                </form>
              </section>
            </div>
          )}

          {/* Minimal Architectural Footer */}
          <footer className="pt-6 border-t border-[var(--color-rule)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-[var(--color-muted)]">
            <span>Portal Akademik Tadribul Lughah · Ma&apos;had Al-Bayan</span>
            <span className="font-mono">
              {enrolledProgram.code} · {activeBatchLabel} · {currentRegistration.registrationNumber}
            </span>
          </footer>
          </div>
        </div>
      </div>

      <EnrollmentConfirmModal
        pending={pendingEnrollVerify}
        studentName={studentAccount.fullName}
        studentEmail={studentAccount.email}
        studentWhatsapp={studentAccount.whatsapp}
        isSubmitting={isConfirmingEnrollModal}
        onCancel={() => setPendingEnrollVerify(null)}
        onConfirm={handleExecuteVerifiedEnrollment}
      />
      <EnrollmentSuccessModal
        success={enrollmentSuccessModal}
        studentName={studentAccount.fullName}
        primaryButtonLabel="Mulai Belajar Sekarang"
        onClose={() => setEnrollmentSuccessModal(null)}
      />
      <LogoutConfirmModal
        isOpen={showLogoutConfirm}
        studentName={studentAccount.fullName}
        isLoading={isLoggingOut}
        onCancel={() => setShowLogoutConfirm(false)}
        onConfirm={handleLogoutStudent}
      />
    </StudentAppShell>
  );
}
