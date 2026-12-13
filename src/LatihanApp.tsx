/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { StudentAppShell } from './components/StudentAppShell';

import {
  PROGRAM_TRACKS,
  CLASS_SCHEDULES,
  ProgramTrack,
  ClassSchedule,
  applyScheduleStartDateOverrides,
  syncProgramStatesFromServer
} from './data/arabicAcademyData';
import {
  getActiveStudentSession,
  getStudentAccounts,
  getStudentRegistrations,
  syncRegistrationsFromServer,
  StudentAccount,
  saveStudentQuizScore,
  isPekanExamAlreadySubmitted,
  syncQuizScoresFromServer
} from './utils/studentAccountStore';
import {
  SUPERADMIN_EMAIL,
  verifySuperadminSessionOnServer
} from './utils/serverAuth';
import {
  getWeeklyPekanContent,
  getProgramPekanList,
  WeeklyPekanData,
  getScoreGradeInfo,
  syncCustomMateriFromServer,
  isPekanUnlocked,
  syncPekanUnlockFromServer
} from './data/moduleContentData';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Lock,
  AlertTriangle,
  Award,
  Trophy,
  Check,
  AlertCircle,
  Sparkles,
  ChevronRight
} from 'lucide-react';

export default function LatihanApp() {
  const [studentSession, setStudentSession] = useState<{
    email: string;
    fullName: string;
    registrationNumber: string;
  } | null>(null);

  const [studentAccount, setStudentAccount] = useState<StudentAccount | null>(null);
  const [authChecking, setAuthChecking] = useState<boolean>(true);

  // Read URL parameters: ?program=tl-level-1&pekan=1&reg=TL-2026-8452
  const [selectedProgramId, setSelectedProgramId] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('program') || 'tl-level-1';
  });

  const [selectedPekan, setSelectedPekan] = useState<number>(() => {
    const params = new URLSearchParams(window.location.search);
    const p = parseInt(params.get('pekan') || '', 10);
    return !isNaN(p) && p >= 1 && p <= 24 ? p : 1;
  });

  const selectedRegNo = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('reg') || '';
  }, []);

  const [urlScheduleId, setUrlScheduleId] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('schedule') || '';
  });

  const [enrolledScheduleId, setEnrolledScheduleId] = useState<string>('');
  const [enrolledProgramIds, setEnrolledProgramIds] = useState<string[]>([]);
  const [enrolledScheduleMap, setEnrolledScheduleMap] = useState<Record<string, string>>({});
  const [materiVersion, setMateriVersion] = useState<number>(0);

  const activeProgram =
    PROGRAM_TRACKS.find((p) => p.id === selectedProgramId) || PROGRAM_TRACKS[0];

  const allResolvedSchedules = React.useMemo(
    () => applyScheduleStartDateOverrides(CLASS_SCHEDULES),
    [materiVersion]
  );

  const urlMatchedSchedule = urlScheduleId
    ? allResolvedSchedules.find((s) => s.id === urlScheduleId)
    : undefined;

  const enrolledForActive = enrolledScheduleMap[activeProgram.id] || enrolledScheduleId;
  const activeSchedule =
    (urlMatchedSchedule && urlMatchedSchedule.programId === activeProgram.id
      ? urlMatchedSchedule
      : undefined) ||
    (enrolledForActive
      ? allResolvedSchedules.find((s) => s.id === enrolledForActive)
      : undefined) ||
    allResolvedSchedules.find((s) => s.programId === activeProgram.id) ||
    allResolvedSchedules[0];

  const activeScheduleId =
    (urlScheduleId && (!urlMatchedSchedule || urlMatchedSchedule.programId === activeProgram.id)
      ? urlScheduleId
      : '') ||
    enrolledForActive ||
    activeSchedule?.id;

  const allPekanList = useMemo(
    () => getProgramPekanList(activeProgram.id, activeScheduleId),
    [activeProgram.id, activeScheduleId, materiVersion]
  );

  const pekanCompletionKey = `${activeProgram.id}-pekan-${selectedPekan}`;

  const [isSuperAdmin, setIsSuperAdmin] = useState<boolean>(false);

  const isCurrentPekanUnlocked = isPekanUnlocked(activeProgram.id, selectedPekan, activeScheduleId);

  const pekanData: WeeklyPekanData = React.useMemo(
    () => getWeeklyPekanContent(activeProgram.id, selectedPekan, activeScheduleId),
    [activeProgram.id, selectedPekan, activeScheduleId, materiVersion]
  );

  const quizzes = pekanData.quizzes || [];
  const totalQuestions = quizzes.length;
  const defaultWeight = 10;
  const totalPossiblePoints = quizzes.reduce((sum, q) => sum + (q.points || defaultWeight), 0);
  const passingThreshold = pekanData.passingScore || 70;

  // State: whether student has confirmed starting the exam
  const [isExamStarted, setIsExamStarted] = useState<boolean>(false);
  const [showStartConfirmModal, setShowStartConfirmModal] = useState<boolean>(false);
  const [showSubmitConfirmModal, setShowSubmitConfirmModal] = useState<boolean>(false);

  // Active quiz answers
  const [activeAnswers, setActiveAnswers] = useState<Record<number, number>>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const initAuthAndScores = async () => {
      const parsedStudent = getActiveStudentSession();
      const rawSuperFlag =
        localStorage.getItem('tl_superadmin_verified_session_v1') ||
        sessionStorage.getItem('tl_superadmin_verified_session_v1');
      const verifiedSuper = rawSuperFlag ? await verifySuperadminSessionOnServer() : false;
      if (isMounted) {
        setIsSuperAdmin(verifiedSuper);
      }

      if (!parsedStudent && !verifiedSuper) {
        const pageFile = window.location.pathname.toLowerCase().includes('latihan')
          ? 'latihan.html'
          : 'ujian.html';
        const ret = `${pageFile}${window.location.search || ''}`;
        window.location.replace(`./login.html?role=pelajar&redirect=${encodeURIComponent(ret)}`);
        return;
      }

      try {
        let currentEmail = '';
        let currentReg = '';

        if (parsedStudent) {
          if (isMounted) {
            setStudentSession(parsedStudent);
          }
          currentEmail = parsedStudent.email || '';
          currentReg = parsedStudent.registrationNumber || '';
        } else if (verifiedSuper) {
          if (isMounted) {
            setStudentSession({
              email: SUPERADMIN_EMAIL,
              fullName: "Superadmin Ma'had (Pratinjau Hasil Latihan)",
              registrationNumber: 'ADMIN'
            });
          }
          currentEmail = SUPERADMIN_EMAIL;
          currentReg = 'ADMIN';
        }

        const userIdent = currentEmail || currentReg || '';
        // Sinkronisasi status nilai, registrasi, jadwal, dan kunci ujian langsung dari cPanel sebelum render
        await syncQuizScoresFromServer(userIdent);
        await syncRegistrationsFromServer().catch(() => {});
        await syncProgramStatesFromServer().catch(() => {});
        await syncPekanUnlockFromServer().catch(() => {});

        const accounts = getStudentAccounts();
        const match = accounts.find(
          (a) =>
            (currentEmail && a.email.toLowerCase() === currentEmail.toLowerCase()) ||
            (currentReg && a.registrationNumber.toUpperCase() === currentReg.toUpperCase())
        );
        if (match && isMounted) {
          setStudentAccount(match);
        }

        if (userIdent) {
          const userRegs = getStudentRegistrations(userIdent, []);
          const schedulesNow = applyScheduleStartDateOverrides(CLASS_SCHEDULES);
          const schedMap: Record<string, string> = {};
          for (const r of userRegs) {
            const matchedSch =
              schedulesNow.find((s) => s.id === r.selectedScheduleId) ||
              schedulesNow.find(
                (s) =>
                  Boolean(r.selectedScheduleSummary) &&
                  r.selectedScheduleSummary.includes(s.batchCode)
              ) ||
              schedulesNow.find((s) => s.programId === r.selectedProgramId);
            if (r.selectedProgramId && (matchedSch?.id || r.selectedScheduleId)) {
              schedMap[r.selectedProgramId] = matchedSch?.id || r.selectedScheduleId;
            }
          }

          const fromRegs = userRegs.map((r) => r.selectedProgramId);
          const fromAcc = match?.enrolledProgramIds || [];
          const combined = Array.from(new Set([...fromRegs, ...fromAcc]));
          const finalEnrolled =
            combined.length > 0 ? combined : [match?.enrolledProgramIds?.[0] || 'tl-level-1'];

          const resolvedReg =
            (selectedRegNo
              ? userRegs.find((r) => r.registrationNumber.toUpperCase() === selectedRegNo.toUpperCase())
              : undefined) ||
            userRegs.find((r) => r.selectedProgramId === selectedProgramId) ||
            userRegs[0];

          if (isMounted) {
            setEnrolledScheduleMap(schedMap);
            if (!verifiedSuper) {
              setEnrolledProgramIds(finalEnrolled);
              setSelectedProgramId((prev) =>
                finalEnrolled.includes(prev) ? prev : finalEnrolled[0]
              );
            }
            if (resolvedReg) {
              const matchedSch =
                schedulesNow.find((s) => s.id === resolvedReg.selectedScheduleId) ||
                schedulesNow.find(
                  (s) =>
                    Boolean(resolvedReg.selectedScheduleSummary) &&
                    resolvedReg.selectedScheduleSummary.includes(s.batchCode)
                );
              setEnrolledScheduleId(matchedSch?.id || resolvedReg.selectedScheduleId || '');
            }
          }
        }

        // Restore ujian yang sedang berjalan di sesi browser ini jika belum submit
        const savedActive = sessionStorage.getItem(`tl_exam_active_${pekanCompletionKey}`);
        if (savedActive === 'in_progress') {
          const savedAnswers = sessionStorage.getItem(`tl_exam_answers_${pekanCompletionKey}`);
          if (savedAnswers) {
            try {
              setActiveAnswers(JSON.parse(savedAnswers));
            } catch {
              // Ignore
            }
          }
          if (isMounted) {
            setIsExamStarted(true);
          }
        }
      } catch (err) {
        console.error('Gagal inisialisasi sesi ujian:', err);
      } finally {
        if (isMounted) {
          setAuthChecking(false);
        }
      }
    };

    initAuthAndScores();

    const handleScoresUpdate = () => {
      const accounts = getStudentAccounts();
      const parsed = getActiveStudentSession();
      if (parsed) {
        const match = accounts.find(
          (a) =>
            a.email.toLowerCase() === (parsed.email || '').toLowerCase() ||
            a.registrationNumber.toUpperCase() === (parsed.registrationNumber || '').toUpperCase()
        );
        if (match && isMounted) {
          setStudentAccount(match);
        }
      }
    };

    const handlePekanUnlockUpdated = () => {
      setMateriVersion((v) => v + 1);
    };

    const scheduleQuery = activeScheduleId ? `&schedule=${encodeURIComponent(activeScheduleId)}` : '';
    window.addEventListener('quiz-scores-updated', handleScoresUpdate);
    window.addEventListener('pekan-unlock-updated', handlePekanUnlockUpdated);
    window.addEventListener('program-open-updated', handlePekanUnlockUpdated);
    window.addEventListener('storage', handleScoresUpdate);

    return () => {
      void scheduleQuery;
      isMounted = false;
      window.removeEventListener('quiz-scores-updated', handleScoresUpdate);
      window.removeEventListener('pekan-unlock-updated', handlePekanUnlockUpdated);
      window.removeEventListener('program-open-updated', handlePekanUnlockUpdated);
      window.removeEventListener('storage', handleScoresUpdate);
    };
  }, [pekanCompletionKey, activeScheduleId]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  useEffect(() => {
    syncCustomMateriFromServer().catch(() => {});
    const handleMateriChange = () => {
      setMateriVersion((v) => v + 1);
    };
    window.addEventListener('materi-updated', handleMateriChange);
    window.addEventListener('storage', handleMateriChange);
    return () => {
      window.removeEventListener('materi-updated', handleMateriChange);
      window.removeEventListener('storage', handleMateriChange);
    };
  }, []);

  // Check if this student has ALREADY submitted this exam (Locked & 1-time attempt enforced!)
  const submissionStatus = isPekanExamAlreadySubmitted(
    studentSession?.email ||
      studentSession?.registrationNumber ||
      studentAccount?.email ||
      studentAccount?.registrationNumber ||
      '',
    pekanCompletionKey,
    selectedRegNo || studentSession?.registrationNumber
  );

  const isAlreadySubmitted =
    submissionStatus.submitted ||
    studentAccount?.quizScores?.[pekanCompletionKey] !== undefined;

  const recordedScore =
    submissionStatus.score ?? studentAccount?.quizScores?.[pekanCompletionKey];

  const recordedSubmissionTime =
    submissionStatus.submittedAt || studentAccount?.quizSubmittedAt?.[pekanCompletionKey];

  const recordedAnswers =
    submissionStatus.answers || studentAccount?.quizAnswersRecord?.[pekanCompletionKey];

  // Number of answered questions in active session
  const answeredCount = Object.keys(activeAnswers).length;
  const allAnswered = totalQuestions > 0 && answeredCount === totalQuestions;

  // Final score for display when submitted
  const effectiveScore = isAlreadySubmitted ? (recordedScore ?? 0) : 0;
  const isPassed = effectiveScore >= passingThreshold;
  const gradeInfo = getScoreGradeInfo(effectiveScore);

  const handleStartExam = () => {
    if (!isCurrentPekanUnlocked && !isSuperAdmin) {
      showToast('Akses Ditolak: Latihan pekan ini belum dibuka oleh Superadmin/Asatidz.');
      return;
    }
    if (isAlreadySubmitted) {
      showToast('Latihan ini sudah pernah dikerjakan dan telah dikunci permanen.');
      return;
    }
    setShowStartConfirmModal(false);
    setIsExamStarted(true);
    try {
      sessionStorage.setItem(`tl_exam_active_${pekanCompletionKey}`, 'in_progress');
    } catch {
      // Ignore
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Sesi latihan dimulai. Kerjakan dengan jujur dan teliti.');
  };

  const handleSubmitExam = async () => {
    setShowSubmitConfirmModal(false);

    if (isAlreadySubmitted) {
      showToast('Latihan ini sudah pernah dikumpulkan dan dikunci permanen.');
      return;
    }

    // Calculate score
    const earned = quizzes.reduce((sum, q) => {
      const chosen = activeAnswers[q.id];
      return chosen === q.correctIndex ? sum + (q.points || defaultWeight) : sum;
    }, 0);

    const calculatedFinalScore =
      totalPossiblePoints > 0 ? Math.round((earned / totalPossiblePoints) * 100) : 0;

    const userIdent =
      studentSession?.email ||
      studentSession?.registrationNumber ||
      studentAccount?.email ||
      studentAccount?.registrationNumber ||
      'santri';

    if (userIdent) {
      const updated = saveStudentQuizScore(
        userIdent,
        pekanCompletionKey,
        calculatedFinalScore,
        activeAnswers,
        selectedRegNo || studentSession?.registrationNumber
      );
      if (updated) {
        setStudentAccount(updated);
      }
      try {
        sessionStorage.removeItem(`tl_exam_active_${pekanCompletionKey}`);
        sessionStorage.removeItem(`tl_exam_answers_${pekanCompletionKey}`);
      } catch {
        // Ignore
      }
      await syncQuizScoresFromServer(userIdent);
    }

    setIsExamStarted(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(
      `Alhamdulillah! Nilai ujian Anda: ${calculatedFinalScore} / 100. Hasil telah dikunci resmi di rapor.`
    );
  };

  const handleSwitchPekan = (progId: string, pekanNum: number) => {
    if (isExamStarted) {
      showToast('Selesaikan atau kumpulkan ujian yang sedang berjalan terlebih dahulu.');
      return;
    }
    if (!isSuperAdmin && enrolledProgramIds.length > 0 && !enrolledProgramIds.includes(progId)) {
      showToast('Level ini belum Anda ikuti. Silakan daftar program ini di Portal Pelajar.');
      return;
    }
    setSelectedProgramId(progId);
    setSelectedPekan(pekanNum);
    setActiveAnswers({});
    setShowStartConfirmModal(false);
    setShowSubmitConfirmModal(false);

    const nextSchedId =
      progId === activeProgram.id && activeScheduleId
        ? activeScheduleId
        : enrolledScheduleMap[progId] ||
          allResolvedSchedules.find((s) => s.programId === progId)?.id ||
          '';
    if (progId !== activeProgram.id) {
      setUrlScheduleId(nextSchedId);
    }

    const params = new URLSearchParams();
    params.set('program', progId);
    params.set('pekan', String(pekanNum));
    if (nextSchedId) params.set('schedule', nextSchedId);
    if (selectedRegNo) params.set('reg', selectedRegNo);
    window.history.pushState({}, '', `${window.location.pathname}?${params.toString()}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[var(--color-canvas)] flex items-center justify-center p-6 text-xs text-[var(--color-muted)]">
        Memverifikasi sesi akun pelajar...
      </div>
    );
  }

  const studentIdentifier =
    studentSession?.email ||
    studentSession?.registrationNumber ||
    studentAccount?.email ||
    studentAccount?.registrationNumber ||
    '';

  const answeredPercent =
    totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  return (
    <StudentAppShell
      activePage="ujian"
      pageTitle={`Ruang Ujian & Latihan — ${activeProgram.code} Pekan ${pekanData.pekanNumber}`}
      pageSubtitle={activeProgram.title}
      studentBadge={studentSession?.fullName || studentSession?.registrationNumber || 'Pelajar'}
      headerRight={
        <a
          href={`./materi.html?program=${encodeURIComponent(activeProgram.id)}&pekan=${selectedPekan}${activeScheduleId ? `&schedule=${encodeURIComponent(activeScheduleId)}` : ''}`}
          className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3.5 bg-[var(--color-card)] hover:bg-[var(--color-elevated)] text-xs font-semibold text-[var(--color-primary)] transition-colors border border-[var(--color-strong)]"
          title="Kembali ke halaman materi pembelajaran"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Ke Materi</span>
        </a>
      }
    >
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 atelier-obsidian px-5 py-3 text-xs flex items-center gap-3 border border-white/15 animate-in fade-in">
          <Sparkles className="w-4 h-4 text-[#DFBE7D] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Sub-Header: Level & Pekan Index (hidden during active exam to prevent accidental switch) */}
      {!isExamStarted && (
        <section className="bg-[var(--color-card)] border-b border-[var(--color-rule)]">
          <div className="max-w-5xl mx-auto px-4 sm:px-8">
            {/* Row 1: Level Switcher */}
            <div className="py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-muted)] mr-2">
                  Level
                </span>
                {PROGRAM_TRACKS.map((prog) => {
                  const isEnrolled =
                    isSuperAdmin ||
                    enrolledProgramIds.length === 0 ||
                    enrolledProgramIds.includes(prog.id);
                  const isSelected = prog.id === activeProgram.id;

                  if (!isEnrolled) {
                    return (
                      <button
                        key={prog.id}
                        type="button"
                        disabled
                        title={`Level ${prog.code} (${prog.title}) belum Anda ikuti.`}
                        className="h-8 px-2.5 text-xs font-medium bg-[var(--color-elevated)] text-[var(--color-muted)] border border-[var(--color-rule)] cursor-not-allowed opacity-55 inline-flex items-center gap-1.5 select-none"
                      >
                        <span>{prog.code}</span>
                        <Lock className="w-3 h-3 opacity-70" />
                      </button>
                    );
                  }

                  return (
                    <button
                      key={prog.id}
                      type="button"
                      onClick={() => handleSwitchPekan(prog.id, 1)}
                      className={`h-8 px-3 text-xs font-semibold transition-colors cursor-pointer ${
                        isSelected
                          ? 'atelier-btn-accent'
                          : 'bg-[var(--color-canvas)] text-[var(--color-secondary)] hover:text-[var(--color-primary)] border border-[var(--color-rule)] hover:border-[var(--color-strong)]'
                      }`}
                    >
                      {prog.code} · {prog.levelNumber === 4 ? 'Shorof' : 'Nahwu'}
                    </button>
                  );
                })}
              </div>

              <div className="text-xs text-[var(--color-muted)] tabular-nums">
                Evaluasi:{' '}
                <strong className="text-[var(--color-primary)] font-semibold">
                  Pekan {selectedPekan}
                </strong>{' '}
                dari {allPekanList.length}
              </div>
            </div>

            {/* Row 2: Pekan Horizontal Index */}
            <div className="border-t border-[var(--color-rule)] py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar text-xs">
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-muted)] shrink-0 mr-1">
                Pekan
              </span>
              {allPekanList.map((item) => {
                const isCurrent = item.pekanNumber === selectedPekan;
                const pKey = `${activeProgram.id}-pekan-${item.pekanNumber}`;
                const pStatus = isPekanExamAlreadySubmitted(
                  studentIdentifier,
                  pKey,
                  selectedRegNo || studentSession?.registrationNumber
                );
                const isDone =
                  pStatus.submitted || studentAccount?.quizScores?.[pKey] !== undefined;
                const unlocked = isPekanUnlocked(
                  activeProgram.id,
                  item.pekanNumber,
                  activeScheduleId
                );

                return (
                  <button
                    key={item.pekanNumber}
                    type="button"
                    onClick={() => handleSwitchPekan(activeProgram.id, item.pekanNumber)}
                    className={`shrink-0 h-8 inline-flex items-center gap-1.5 px-3 border text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                      isCurrent
                        ? 'atelier-btn-obsidian border-transparent'
                        : isDone
                          ? 'bg-[var(--color-success-soft)] text-[var(--color-success)] border-[var(--color-success)]/30 hover:border-[var(--color-success)]'
                          : !unlocked && !isSuperAdmin
                            ? 'bg-[var(--color-elevated)] text-[var(--color-muted)] border-[var(--color-rule)] opacity-70 hover:opacity-100'
                            : 'bg-[var(--color-card)] text-[var(--color-secondary)] border-[var(--color-rule)] hover:border-[var(--color-strong)] hover:text-[var(--color-primary)]'
                    }`}
                  >
                    <span>Pekan {item.pekanNumber}</span>
                    {!unlocked && (
                      <Lock className="w-3 h-3 opacity-70" aria-label="Belum dibuka" />
                    )}
                    {isDone && <Check className="w-3 h-3" />}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Banner Peringatan Superadmin Jika Pekan Sedang Dikunci */}
      {isSuperAdmin && !isCurrentPekanUnlocked && (
        <div className="bg-[var(--color-warning-soft)] border-b border-[var(--color-rule)] px-4 sm:px-8 py-3 text-xs">
          <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[var(--color-primary)]">
              <Lock className="w-3.5 h-3.5 text-[var(--color-warning)] shrink-0" />
              <span>
                <strong>Pratinjau Superadmin:</strong> Pekan {selectedPekan} ({activeProgram.code}) saat ini berstatus{' '}
                <strong className="text-[var(--color-warning)]">terkunci</strong> untuk santri.
              </span>
            </div>
            <a
              href={`./materi.html?program=${encodeURIComponent(activeProgram.id)}&pekan=${selectedPekan}${activeScheduleId ? `&schedule=${encodeURIComponent(activeScheduleId)}` : ''}`}
              className="font-semibold text-[var(--color-accent)] hover:underline shrink-0"
            >
              Buka Kunci di Materi →
            </a>
          </div>
        </div>
      )}

      {/* Main Content Container */}
      <div className="max-w-5xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6">
        {/* =====================================================================
            KONDISI 0: PEKAN TERKUNCI (DI DALAM SHELL AGAR NAVIGASI TETAP TERSEDIA)
           ===================================================================== */}
        {!isCurrentPekanUnlocked && !isSuperAdmin ? (
          <section className="bg-[var(--color-card)] border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-warning)] p-8 sm:p-12 text-center max-w-2xl mx-auto space-y-6 my-4">
            <div className="w-14 h-14 bg-[var(--color-warning-soft)] border border-[var(--color-rule)] text-[var(--color-warning)] flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <div className="space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-warning)]">
                Pekan {selectedPekan} Terkunci
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--color-primary)]">
                Latihan Pekan ke-{selectedPekan} Belum Dibuka
              </h2>
              <p className="text-xs sm:text-sm text-[var(--color-secondary)] max-w-lg mx-auto leading-relaxed">
                Afwan, sesi evaluasi mandiri untuk{' '}
                <strong className="text-[var(--color-primary)]">
                  Pekan ke-{selectedPekan} ({activeProgram.code} — {activeProgram.title})
                </strong>{' '}
                belum dibuka oleh Asatidz. Silakan pilih pekan yang sudah terbuka di atas atau pelajari materi Pekan 1 terlebih dahulu.
              </p>
            </div>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => handleSwitchPekan(activeProgram.id, 1)}
                className="w-full sm:w-auto h-10 inline-flex items-center justify-center gap-2 px-5 text-xs font-semibold atelier-btn-accent cursor-pointer"
              >
                <span>Buka Evaluasi Pekan 1</span>
              </button>
              <a
                href={`./materi.html?program=${encodeURIComponent(activeProgram.id)}&pekan=1${activeScheduleId ? `&schedule=${encodeURIComponent(activeScheduleId)}` : ''}`}
                className="w-full sm:w-auto h-10 inline-flex items-center justify-center gap-2 px-5 text-xs font-semibold atelier-btn-outline"
              >
                <span>Buka Materi Pekan 1 →</span>
              </a>
            </div>
          </section>
        ) : isAlreadySubmitted ? (
          /* =====================================================================
              KONDISI 1: SUDAH PERNAH DIKERJAKAN -> RAPOR RESMI & TINJAUAN JAWABAN
             ===================================================================== */
          <div className="space-y-6">
            {/* Sharjah Atelier Rapor Resmi Folio */}
            <section className="bg-[var(--color-card)] border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-navy)]">
              <div className="p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
                {/* Left 7 Cols: Academic Status & Actions */}
                <div className="lg:col-span-7 flex flex-col justify-between gap-6">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                        Rapor Resmi Evaluasi · Terkunci Permanen
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 bg-[var(--color-elevated)] text-[var(--color-secondary)] border border-[var(--color-rule)]">
                        1 Kali Kesempatan
                      </span>
                    </div>
                    <h2 className="font-display font-bold text-2xl sm:text-[28px] tracking-[-0.02em] leading-[1.15] text-[var(--color-primary)]">
                      Hasil Latihan Pekan ke-{pekanData.pekanNumber}
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--color-secondary)] leading-[1.7] max-w-[58ch]">
                      Anda telah menyelesaikan evaluasi mandiri ini{' '}
                      {recordedSubmissionTime ? `pada ${recordedSubmissionTime}` : 'sebelumnya'}. Sesuai ketentuan akademik Tadribul Lughah, latihan ini hanya dapat dikerjakan satu kali dan nilai telah dikunci secara permanen di rapor Anda.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <a
                      href={`./materi.html?program=${encodeURIComponent(activeProgram.id)}&pekan=${selectedPekan}${activeScheduleId ? `&schedule=${encodeURIComponent(activeScheduleId)}` : ''}`}
                      className="inline-flex items-center gap-2 h-10 px-4 text-xs font-semibold atelier-btn-accent"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Kembali ke Materi Pekan {selectedPekan}</span>
                    </a>
                    <a
                      href="./pelajar.html"
                      className="inline-flex items-center gap-2 h-10 px-4 text-xs font-semibold atelier-btn-outline"
                    >
                      <span>Portal Pelajar →</span>
                    </a>
                  </div>
                </div>

                {/* Right 5 Cols: Authoritative Calm Navy / Obsidian Score Block */}
                <div className="lg:col-span-5 atelier-obsidian p-6 sm:p-7 flex flex-col justify-between gap-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-on-obsidian-muted)] block">
                        Nilai Akhir Rapor
                      </span>
                      <div className="flex items-baseline gap-1.5 mt-1 tabular-nums">
                        <span className="font-display text-4xl sm:text-5xl font-bold text-white leading-none">
                          {effectiveScore}
                        </span>
                        <span className="text-sm text-[var(--color-on-obsidian-muted)]">/ 100</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="inline-flex items-center justify-center w-9 h-9 bg-white/10 mb-2">
                        {isPassed ? (
                          <Trophy className="w-4 h-4 text-[#DFBE7D]" />
                        ) : (
                          <Award className="w-4 h-4 text-[var(--color-on-obsidian-muted)]" />
                        )}
                      </div>
                      <span
                        dir="rtl"
                        lang="ar"
                        className="font-arabic text-2xl sm:text-[26px] font-bold text-[#DFBE7D] block leading-snug"
                      >
                        {gradeInfo.arabic}
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/15 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-white">{gradeInfo.label}</span>
                      <span
                        className={`px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
                          isPassed ? 'bg-[#1E6B43] text-white' : 'bg-[#A62424] text-white'
                        }`}
                      >
                        {isPassed ? `Lulus KKM ${passingThreshold}` : `Belum KKM ${passingThreshold}`}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--color-on-obsidian-muted)] leading-relaxed">
                      {gradeInfo.desc}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Review Jawaban & Pembahasan (Read-Only Mode) */}
            <section className="bg-[var(--color-card)] border border-[var(--color-rule)] p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[var(--color-rule)] pb-5">
                <div className="space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                    Tinjauan Jawaban &amp; Pembahasan · Terkunci (Read-Only)
                  </p>
                  <h3 className="font-display text-xl font-bold text-[var(--color-primary)]">
                    Evaluasi Pekan ke-{pekanData.pekanNumber}: {pekanData.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--color-secondary)]">
                    Bandingkan jawaban yang Anda pilih dengan kunci jawaban dan pembahasan kaidahnya.
                  </p>
                </div>
                <span className="text-xs font-semibold text-[var(--color-muted)] tabular-nums shrink-0">
                  {quizzes.length} Butir Soal
                </span>
              </div>

              <div className="space-y-5">
                {quizzes.map((q, qIdx) => {
                  const studentAnswer = recordedAnswers?.[q.id];
                  const hasAnswered = studentAnswer !== undefined;
                  const isCorrect = hasAnswered && studentAnswer === q.correctIndex;
                  const questionWeight = q.points || defaultWeight;

                  return (
                    <article
                      key={q.id}
                      className={`border border-[var(--color-rule)] border-l-[3px] bg-[var(--color-canvas)] ${
                        isCorrect
                          ? 'border-l-[var(--color-success)]'
                          : 'border-l-[var(--color-danger)]'
                      }`}
                    >
                      <div className="px-5 py-3.5 bg-[var(--color-card)] border-b border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="text-xs font-display font-bold text-[var(--color-primary)] tabular-nums">
                            Soal {String(qIdx + 1).padStart(2, '0')}
                          </span>
                          <span className="text-[var(--color-strong)]">·</span>
                          <span className="text-xs text-[var(--color-muted)] tabular-nums">
                            Bobot {questionWeight} Poin
                          </span>
                        </div>

                        <span
                          className={`text-[11px] font-bold uppercase tracking-[0.08em] px-2.5 py-0.5 tabular-nums ${
                            isCorrect
                              ? 'bg-[var(--color-success-soft)] text-[var(--color-success)]'
                              : 'bg-[var(--color-danger-soft)] text-[var(--color-danger)]'
                          }`}
                        >
                          {isCorrect ? `+${questionWeight} Poin · Benar` : '0 Poin · Kurang Tepat'}
                        </span>
                      </div>

                      <div className="p-5 sm:p-6 space-y-5">
                        <div className="space-y-3">
                          <h4 className="text-sm sm:text-[15px] font-semibold text-[var(--color-primary)] leading-relaxed">
                            {q.question}
                          </h4>
                          {q.arabicPrompt && (
                            <div className="px-5 py-4 bg-[var(--color-card)] border border-[var(--color-rule)]">
                              <p
                                dir="rtl"
                                lang="ar"
                                className="font-arabic text-2xl sm:text-[26px] text-[var(--color-primary)] font-bold text-right leading-[1.95]"
                              >
                                {q.arabicPrompt}
                              </p>
                            </div>
                          )}
                        </div>

                        {/* 4 Options Grid (Read Only) */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {q.options.map((opt, optIdx) => {
                            const isStudentSelected = studentAnswer === optIdx;
                            const isOptionCorrect = optIdx === q.correctIndex;

                            return (
                              <div
                                key={optIdx}
                                className={`p-3.5 text-xs sm:text-[13px] border flex items-center gap-3 ${
                                  isOptionCorrect
                                    ? 'bg-[var(--color-success-soft)] text-[var(--color-primary)] border-[var(--color-success)] font-semibold'
                                    : isStudentSelected && !isOptionCorrect
                                      ? 'bg-[var(--color-danger-soft)] text-[var(--color-primary)] border-[var(--color-danger)] font-medium'
                                      : 'bg-[var(--color-card)] text-[var(--color-secondary)] border-[var(--color-rule)] opacity-75'
                                }`}
                              >
                                <span
                                  className={`w-6 h-6 text-xs font-bold flex items-center justify-center shrink-0 tabular-nums ${
                                    isOptionCorrect
                                      ? 'bg-[var(--color-success)] text-white'
                                      : isStudentSelected
                                        ? 'bg-[var(--color-danger)] text-white'
                                        : 'bg-[var(--color-elevated)] text-[var(--color-secondary)] border border-[var(--color-rule)]'
                                  }`}
                                >
                                  {String.fromCharCode(65 + optIdx)}
                                </span>
                                <span className="flex-1 leading-snug">{opt}</span>
                                {isOptionCorrect && (
                                  <span className="text-[11px] font-bold text-[var(--color-success)] shrink-0">
                                    Kunci
                                  </span>
                                )}
                                {isStudentSelected && !isOptionCorrect && (
                                  <span className="text-[11px] font-bold text-[var(--color-danger)] shrink-0">
                                    Pilihan Anda
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {/* Pembahasan */}
                        <div className="p-4 bg-[var(--color-card)] border border-[var(--color-rule)] text-xs sm:text-[13px] leading-relaxed space-y-1">
                          <p
                            className={`text-[11px] font-bold uppercase tracking-[0.1em] ${
                              isCorrect ? 'text-[var(--color-success)]' : 'text-[var(--color-danger)]'
                            }`}
                          >
                            {isCorrect ? 'Jawaban Tepat — Pembahasan' : 'Pembahasan Kaidah'}
                          </p>
                          <p className="text-[var(--color-secondary)]">{q.explanation}</p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          </div>
        ) : quizzes.length === 0 ? (
          /* =====================================================================
              KONDISI 1B: BELUM ADA SOAL UNTUK PEKAN INI
             ===================================================================== */
          <section className="bg-[var(--color-card)] border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-navy)] p-8 sm:p-12 text-center max-w-2xl mx-auto space-y-5 my-4">
            <div className="w-12 h-12 bg-[var(--color-navy-soft)] text-[var(--color-navy)] border border-[var(--color-rule)] flex items-center justify-center mx-auto">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                {activeProgram.code} · Pekan {pekanData.pekanNumber}
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--color-primary)]">
                Belum Ada Soal Latihan Mandiri untuk Pekan Ini
              </h2>
              <p className="text-xs sm:text-sm text-[var(--color-secondary)] max-w-md mx-auto leading-relaxed">
                Evaluasi untuk pekan ini dibahas langsung bersama Ustadz Pengampu pada sesi kelas live ({activeSchedule.timeWIB} · {activeSchedule.days}).
              </p>
            </div>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <a
                href={`./materi.html?program=${encodeURIComponent(activeProgram.id)}&pekan=${selectedPekan}${activeScheduleId ? `&schedule=${encodeURIComponent(activeScheduleId)}` : ''}`}
                className="w-full sm:w-auto h-10 inline-flex items-center justify-center gap-2 px-5 text-xs font-semibold atelier-btn-accent"
              >
                <span>← Buka Materi Pekan {pekanData.pekanNumber}</span>
              </a>
              <a
                href="./pelajar.html"
                className="w-full sm:w-auto h-10 inline-flex items-center justify-center px-5 text-xs font-semibold atelier-btn-outline"
              >
                Portal Pelajar
              </a>
            </div>
          </section>
        ) : !isExamStarted ? (
          /* =====================================================================
              KONDISI 2: BELUM DIKERJAKAN & BELUM MULAI -> SHARJAH ATELIER BRIEFING
             ===================================================================== */
          <section className="bg-[var(--color-card)] border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-navy)]">
            {/* Asymmetric Swiss-Arabic Exam Masthead */}
            <div className="p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
              <div className="lg:col-span-7 space-y-3 min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                  Evaluasi Mandiri · {activeProgram.code} ({activeProgram.categoryLabel}) · Pekan {pekanData.pekanNumber}
                </p>
                <h2 className="font-display font-bold text-2xl sm:text-[28px] lg:text-[32px] tracking-[-0.025em] leading-[1.15] text-[var(--color-primary)]">
                  Latihan Soal &amp; Evaluasi Pekan {pekanData.pekanNumber}
                </h2>
                <p className="text-xs sm:text-sm text-[var(--color-secondary)] leading-relaxed">
                  Kitab Rujukan:{' '}
                  <strong className="text-[var(--color-primary)]">{pekanData.kitabReference}</strong> · Pengampu:{' '}
                  <strong className="text-[var(--color-primary)]">{activeSchedule.instructor}</strong>
                </p>
              </div>

              <div className="lg:col-span-5 lg:border-l lg:border-[var(--color-rule)] lg:pl-8 pt-4 lg:pt-0 border-t lg:border-t-0 border-[var(--color-rule)] space-y-2 min-w-0">
                <div className="w-11 h-[2px] bg-[var(--color-ochre-display)] ml-auto" aria-hidden="true" />
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-muted)] text-right">
                  Materi Evaluasi
                </p>
                <p
                  dir="rtl"
                  lang="ar"
                  className="font-arabic text-2xl sm:text-[26px] leading-[1.85] text-[var(--color-primary)] text-right font-bold break-words"
                >
                  {pekanData.arabicTitle}
                </p>
              </div>
            </div>

            {/* Integrated 3-Cell Exam Spec Strip */}
            <div className="border-y border-[var(--color-rule)] bg-[var(--color-canvas)] grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[var(--color-rule)]">
              <div className="px-6 py-5 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-muted)] block">
                  Jumlah Soal
                </span>
                <p className="font-display text-xl font-bold text-[var(--color-primary)] tabular-nums">
                  {totalQuestions} Butir Soal
                </p>
                <p className="text-xs text-[var(--color-muted)]">Pilihan Ganda (A, B, C, D)</p>
              </div>

              <div className="px-6 py-5 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-muted)] block">
                  Standar Kelulusan (KKM)
                </span>
                <p className="font-display text-xl font-bold text-[var(--color-navy)] tabular-nums">
                  {passingThreshold} / 100 Poin
                </p>
                <p className="text-xs text-[var(--color-muted)]">Otomatis tuntas jika memenuhi KKM</p>
              </div>

              <div className="px-6 py-5 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-muted)] block">
                  Batas Pengerjaan
                </span>
                <p className="font-display text-xl font-bold text-[var(--color-danger)]">
                  1 Kali Saja
                </p>
                <p className="text-xs text-[var(--color-muted)]">Terkunci permanen setelah dikumpulkan</p>
              </div>
            </div>

            {/* Single-Attempt Guidelines & Actions */}
            <div className="p-6 sm:p-8 lg:p-10 space-y-6">
              <div className="p-5 bg-[var(--color-warning-soft)] border border-[var(--color-rule)] border-l-[3px] border-l-[var(--color-warning)] space-y-3">
                <div className="flex items-center gap-2 text-[var(--color-primary)] font-bold text-xs uppercase tracking-[0.1em]">
                  <AlertTriangle className="w-4 h-4 text-[var(--color-warning)] shrink-0" />
                  <span>Ketentuan Sebelum Memulai Latihan</span>
                </div>
                <ul className="space-y-1.5 text-xs sm:text-[13px] text-[var(--color-secondary)] list-disc list-inside leading-relaxed">
                  <li>
                    Latihan pekanan bersifat <strong className="text-[var(--color-primary)]">satu kali pengerjaan</strong> (single attempt).
                  </li>
                  <li>
                    Pastikan Anda telah menyimak video pembelajaran dan membaca kaidah pekan ini sebelum memulai.
                  </li>
                  <li>
                    Setelah jawaban dikumpulkan, nilai otomatis tercatat ke rapor santri dan{' '}
                    <strong className="text-[var(--color-primary)]">tidak dapat diulang kembali</strong>.
                  </li>
                  <li>
                    Hasil langsung disertai predikat akademik bahasa Arab (<em>Mumtaz, Jayyid Jiddan, Jayyid</em>) dan pembahasan setiap soal.
                  </li>
                </ul>
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-2">
                <a
                  href={`./materi.html?program=${encodeURIComponent(activeProgram.id)}&pekan=${selectedPekan}${activeScheduleId ? `&schedule=${encodeURIComponent(activeScheduleId)}` : ''}`}
                  className="w-full sm:w-auto h-11 inline-flex items-center justify-center gap-2 px-5 text-xs font-semibold atelier-btn-outline"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Belum Siap, Pelajari Materi</span>
                </a>

                <button
                  type="button"
                  onClick={() => setShowStartConfirmModal(true)}
                  className="w-full sm:w-auto h-11 inline-flex items-center justify-center gap-2 px-6 text-xs font-semibold atelier-btn-accent cursor-pointer"
                >
                  <span>Mulai Kerjakan Latihan</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </section>
        ) : (
          /* =====================================================================
              KONDISI 3: SESI PENGERJAAN AKTIF (IS_EXAM_STARTED)
             ===================================================================== */
          <div className="space-y-6">
            {/* Sticky Exam Progress Bar (snaps flush under StudentAppShell top bar) */}
            <div className="sticky top-14 lg:top-[72px] z-20 bg-[var(--color-card)] border border-[var(--color-rule)]">
              <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                    Sesi Ujian Aktif · {activeProgram.code} Pekan {pekanData.pekanNumber}
                  </p>
                  <p className="text-xs text-[var(--color-secondary)] mt-0.5">
                    Pilih jawaban paling tepat untuk setiap pertanyaan di bawah.
                  </p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className="text-right tabular-nums">
                    <span className="text-[11px] uppercase tracking-[0.08em] text-[var(--color-muted)] block">
                      Terjawab
                    </span>
                    <span className="text-sm font-display font-bold text-[var(--color-primary)]">
                      {answeredCount} / {totalQuestions}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowSubmitConfirmModal(true)}
                    className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold atelier-btn-accent cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Kumpulkan</span>
                  </button>
                </div>
              </div>

              {/* Thin Architectural Progress Rule */}
              <div className="h-[3px] w-full bg-[var(--color-elevated)] overflow-hidden">
                <div
                  className="h-full bg-[var(--color-accent)] transition-all duration-300"
                  style={{ width: `${answeredPercent}%` }}
                />
              </div>
            </div>

            {/* Daftar Soal yang Sedang Dikerjakan */}
            <div className="space-y-5">
              {quizzes.map((q, qIdx) => {
                const selectedOpt = activeAnswers[q.id];
                const hasSelected = selectedOpt !== undefined;
                const questionWeight = q.points || defaultWeight;

                return (
                  <article
                    key={q.id}
                    className={`bg-[var(--color-card)] border transition-colors ${
                      hasSelected
                        ? 'border-[var(--color-navy)] border-l-[3px]'
                        : 'border-[var(--color-rule)]'
                    }`}
                  >
                    <div className="px-5 sm:px-6 py-3.5 border-b border-[var(--color-rule)] bg-[var(--color-canvas)] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 atelier-btn-obsidian text-xs font-bold tabular-nums flex items-center justify-center shrink-0">
                          {String(qIdx + 1).padStart(2, '0')}
                        </span>
                        <span className="text-xs font-semibold text-[var(--color-primary)] tabular-nums">
                          Soal {qIdx + 1} dari {totalQuestions}
                        </span>
                      </div>

                      <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)] tabular-nums">
                        Bobot {questionWeight} Poin
                      </span>
                    </div>

                    <div className="p-5 sm:p-6 space-y-5">
                      <div className="space-y-3">
                        <h3 className="text-sm sm:text-base font-semibold text-[var(--color-primary)] leading-relaxed">
                          {q.question}
                        </h3>
                        {q.arabicPrompt && (
                          <div className="px-5 py-4 bg-[var(--color-elevated)] border border-[var(--color-rule)]">
                            <p
                              dir="rtl"
                              lang="ar"
                              className="font-arabic text-2xl sm:text-[28px] text-[var(--color-primary)] font-bold text-right leading-[2]"
                            >
                              {q.arabicPrompt}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* 4 Pilihan Jawaban */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {q.options.map((opt, optIdx) => {
                          const isChosen = selectedOpt === optIdx;
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() => {
                                setActiveAnswers((prev) => {
                                  const next = { ...prev, [q.id]: optIdx };
                                  try {
                                    sessionStorage.setItem(
                                      `tl_exam_answers_${pekanCompletionKey}`,
                                      JSON.stringify(next)
                                    );
                                  } catch {
                                    // Ignore
                                  }
                                  return next;
                                });
                              }}
                              className={`p-3.5 text-xs sm:text-[13px] text-left border transition-colors cursor-pointer flex items-center gap-3 ${
                                isChosen
                                  ? 'atelier-btn-obsidian border-transparent font-semibold'
                                  : 'bg-[var(--color-canvas)] text-[var(--color-primary)] border-[var(--color-rule)] hover:border-[var(--color-strong)] hover:bg-[var(--color-elevated)]'
                              }`}
                            >
                              <span
                                className={`w-6 h-6 text-xs font-bold flex items-center justify-center shrink-0 tabular-nums border ${
                                  isChosen
                                    ? 'bg-white text-[#152233] border-white'
                                    : 'bg-[var(--color-card)] text-[var(--color-secondary)] border-[var(--color-strong)]'
                                }`}
                              >
                                {String.fromCharCode(65 + optIdx)}
                              </span>
                              <span className="flex-1 leading-snug">{opt}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Bottom Final Submit Strip */}
            <div className="bg-[var(--color-card)] p-6 border border-[var(--color-rule)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs sm:text-sm font-semibold">
                  {allAnswered ? (
                    <span className="text-[var(--color-success)] inline-flex items-center gap-1.5 font-bold">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Semua {totalQuestions} soal telah Anda jawab.</span>
                    </span>
                  ) : (
                    <span className="text-[var(--color-warning)] inline-flex items-center gap-1.5 font-semibold">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>Masih ada {totalQuestions - answeredCount} soal yang belum dipilih.</span>
                    </span>
                  )}
                </p>
                <p className="text-xs text-[var(--color-muted)] mt-0.5">
                  Periksa kembali seluruh jawaban sebelum mengumpulkan.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowSubmitConfirmModal(true)}
                className="w-full sm:w-auto h-11 inline-flex items-center justify-center gap-2 px-6 atelier-btn-accent text-xs font-semibold cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Selesaikan &amp; Kumpulkan Jawaban</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Minimal Architectural Footer */}
      <footer className="bg-[var(--color-card)] border-t border-[var(--color-rule)] py-6 text-xs mt-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <p className="text-[var(--color-muted)]">
            Tadribul Lughah · Ruang Ujian &amp; Evaluasi Pekanan
          </p>
          <div className="flex items-center gap-4 text-[var(--color-secondary)]">
            <a
              href={`./materi.html?program=${encodeURIComponent(activeProgram.id)}&pekan=${selectedPekan}${activeScheduleId ? `&schedule=${encodeURIComponent(activeScheduleId)}` : ''}`}
              className="hover:text-[var(--color-accent)] font-medium transition-colors"
            >
              Materi Pekan {pekanData.pekanNumber}
            </a>
            <span className="text-[var(--color-rule)]">·</span>
            <a href="./pelajar.html" className="hover:text-[var(--color-primary)] transition-colors">
              Portal Pelajar
            </a>
          </div>
        </div>
      </footer>

      {/* =====================================================================
          MODAL 1: KONFIRMASI MULAI UJIAN
         ===================================================================== */}
      {showStartConfirmModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-in fade-in"
        >
          <div className="bg-[var(--color-card)] border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-warning)] max-w-md w-full p-6 sm:p-7 space-y-5">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 bg-[var(--color-warning-soft)] text-[var(--color-warning)] border border-[var(--color-rule)] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-[var(--color-primary)]">
                  Apakah Anda Yakin Ingin Memulai?
                </h3>
                <p className="text-xs text-[var(--color-secondary)] mt-1 leading-relaxed">
                  Latihan Pekan ke-{pekanData.pekanNumber} hanya dapat dikerjakan{' '}
                  <strong className="text-[var(--color-danger)]">satu kali</strong>. Setelah dikumpulkan, Anda tidak dapat mengerjakan ulang.
                </p>
              </div>
            </div>

            <div className="p-4 bg-[var(--color-canvas)] border border-[var(--color-rule)] text-xs text-[var(--color-secondary)] space-y-1.5">
              <p>
                Jumlah Soal:{' '}
                <strong className="text-[var(--color-primary)]">{totalQuestions} Butir Pilihan Ganda</strong>
              </p>
              <p>
                Standar Kelulusan KKM:{' '}
                <strong className="text-[var(--color-primary)]">{passingThreshold} / 100 Poin</strong>
              </p>
              <p>Nilai otomatis tersimpan ke rapor profil akun Anda.</p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[var(--color-rule)]">
              <button
                type="button"
                onClick={() => setShowStartConfirmModal(false)}
                className="h-9 px-4 text-xs font-semibold text-[var(--color-secondary)] bg-[var(--color-elevated)] hover:bg-[var(--color-rule)] transition-colors cursor-pointer"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={handleStartExam}
                className="h-9 px-5 text-xs font-semibold atelier-btn-accent cursor-pointer"
              >
                Ya, Mulai Sekarang →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2: KONFIRMASI PENGUMPULAN AKHIR UJIAN
         ===================================================================== */}
      {showSubmitConfirmModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-in fade-in"
        >
          <div className="bg-[var(--color-card)] border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-navy)] max-w-md w-full p-6 sm:p-7 space-y-5">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 bg-[var(--color-navy-soft)] text-[var(--color-navy)] border border-[var(--color-rule)] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-[var(--color-primary)]">
                  Konfirmasi Pengumpulan Jawaban
                </h3>
                <p className="text-xs text-[var(--color-secondary)] mt-1 leading-relaxed">
                  Anda telah menjawab{' '}
                  <strong className="text-[var(--color-primary)]">
                    {answeredCount} dari {totalQuestions} soal
                  </strong>
                  .
                  {!allAnswered && (
                    <span className="block text-[var(--color-danger)] font-semibold mt-1.5">
                      Perhatian: Terdapat {totalQuestions - answeredCount} soal yang belum dijawab dan akan bernilai 0 poin jika dikumpulkan sekarang.
                    </span>
                  )}
                  <span className="block mt-1">
                    Setelah dikumpulkan, latihan akan langsung dikunci dan tidak dapat diubah lagi.
                  </span>
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[var(--color-rule)]">
              <button
                type="button"
                onClick={() => setShowSubmitConfirmModal(false)}
                className="h-9 px-4 text-xs font-semibold text-[var(--color-secondary)] bg-[var(--color-elevated)] hover:bg-[var(--color-rule)] transition-colors cursor-pointer"
              >
                Periksa Kembali
              </button>

              <button
                type="button"
                onClick={handleSubmitExam}
                className="h-9 px-5 text-xs font-semibold atelier-btn-accent cursor-pointer"
              >
                Ya, Kumpulkan Jawaban
              </button>
            </div>
          </div>
        </div>
      )}
    </StudentAppShell>
  );
}
