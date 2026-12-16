/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { StudentAppShell } from './components/StudentAppShell';

import {
  PROGRAM_TRACKS,
  CLASS_SCHEDULES,
  ProgramTrack,
  ClassSchedule,
  formatIDR,
  applyScheduleStartDateOverrides,
  syncProgramStatesFromServer
} from './data/arabicAcademyData';
import {
  getStudentAccounts,
  getStudentRegistrations,
  syncRegistrationsFromServer,
  StudentAccount,
  saveStudentAccount,
  saveStudentQuizScore,
  isPekanExamAlreadySubmitted,
  syncQuizScoresFromServer
} from './utils/studentAccountStore';
import {
  getWeeklyPekanContent,
  getProgramPekanList,
  WeeklyPekanData,
  saveCustomMateriOverride,
  syncCustomMateriFromServer,
  extractOptionalYouTubeId,
  getPekanYouTubeId,
  isValidYouTubeVideoInput,
  isPekanUnlocked,
  savePekanUnlockState,
  syncPekanUnlockFromServer,
  getNormalizedPekanAudioItems,
  getNormalizedPekanVideoItems
} from './data/moduleContentData';
import { GoogleDriveAudioPlayer } from './components/GoogleDriveAudioPlayer';
import {
  fetchYouTubeMetadata,
  YouTubeVideoMetadata
} from './utils/youtubeVideoMetadata';
import {
  SUPERADMIN_EMAIL,
  SUPERADMIN_SESSION_KEY,
  verifySuperadminSessionOnServer
} from './utils/serverAuth';
import { getActiveStudentSession } from './utils/studentAccountStore';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Download,
  GraduationCap,
  HelpCircle,
  ListChecks,
  Lock,
  Unlock,
  Printer,
  Sparkles,
  Video,
  FileText,
  PlayCircle,
  ExternalLink,
  Share2,
  ShieldCheck,
  Settings,
  Edit3,
  Save,
  X,
  Award,
  RotateCcw,
  Trophy,
  Check,
  AlertCircle,
  Plus,
  AlertTriangle,
  ChevronRight,
  Headphones,
  Loader2
} from 'lucide-react';

export function getScoreGradeInfo(score: number) {
  if (score >= 100) {
    return {
      arabic: 'مُمْتَازٌ مُرْتَفِعٌ',
      label: 'Mumtaz Murtafi\' (Sempurna 100)',
      color: 'text-amber-900 bg-amber-50 border-amber-300',
      badgeColor: 'bg-amber-600 text-white',
      borderRing: 'border-amber-400 ring-2 ring-amber-200',
      desc: 'Maa syaa Allah! Nilai sempurna 100 tanpa kesalahan. Penguasaan kaidah sangat istimewa.'
    };
  }
  if (score >= 85) {
    return {
      arabic: 'مُمْتَازٌ',
      label: 'Mumtaz (Sangat Memuaskan / A)',
      color: 'text-emerald-950 bg-emerald-50 border-emerald-300',
      badgeColor: 'bg-emerald-700 text-white',
      borderRing: 'border-emerald-400 ring-2 ring-emerald-200',
      desc: 'Barakallahu fiik! Pemahaman kaidah dan penguasaan materi sangat baik.'
    };
  }
  if (score >= 75) {
    return {
      arabic: 'جَيِّدٌ جِدًّا',
      label: 'Jayyid Jiddan (Sangat Baik / B+)',
      color: 'text-teal-950 bg-teal-50 border-teal-300',
      badgeColor: 'bg-teal-700 text-white',
      borderRing: 'border-teal-400 ring-2 ring-teal-200',
      desc: 'Alhamdulillah, capaian sangat baik dan tuntas melampaui batas KKM.'
    };
  }
  if (score >= 70) {
    return {
      arabic: 'جَيِّدٌ',
      label: 'Jayyid (Baik / Lulus KKM)',
      color: 'text-blue-950 bg-blue-50 border-blue-300',
      badgeColor: 'bg-blue-700 text-white',
      borderRing: 'border-blue-400 ring-2 ring-blue-200',
      desc: 'Memenuhi Kriteria Ketuntasan Minimal (KKM 70). Pertahankan dan terus tingkatkan!'
    };
  }
  if (score >= 50) {
    return {
      arabic: 'مَقْبُولٌ',
      label: 'Maqbul (Cukup / Perlu Penguatan)',
      color: 'text-amber-950 bg-amber-50 border-amber-300',
      badgeColor: 'bg-amber-700 text-white',
      borderRing: 'border-amber-300',
      desc: 'Belum mencapai standar KKM (70). Disarankan membaca kembali bab kaidah dan menyimak rekaman video pemateri.'
    };
  }
  return {
    arabic: 'رَاسِبٌ / إِعَادَة',
    label: 'I\'adah (Perlu Penguatan Materi)',
    color: 'text-rose-950 bg-rose-50 border-rose-300',
    badgeColor: 'bg-rose-700 text-white',
    borderRing: 'border-rose-400 ring-2 ring-rose-200',
    desc: 'Nilai di bawah batas kelulusan. Pelajari kembali materi dan catatan kaidah untuk memperkuat pemahaman.'
  };
}

export default function ModuleReaderApp() {
  const [studentSession, setStudentSession] = useState<{
    email: string;
    fullName: string;
    registrationNumber: string;
  } | null>(null);

  const [studentAccount, setStudentAccount] = useState<StudentAccount | null>(null);
  const [enrolledProgramIds, setEnrolledProgramIds] = useState<string[]>([]);
  const [authChecking, setAuthChecking] = useState<boolean>(true);

  // Check if visitor is verified Superadmin on server
  const [isSuperAdmin, setIsSuperAdmin] = useState<boolean>(false);

  // Read URL parameters: ?program=tl-level-1&pekan=1&schedule=sch-lv1-malam
  const [selectedProgramId, setSelectedProgramId] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('program') || 'tl-level-1';
  });

  const [selectedScheduleId, setSelectedScheduleId] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('schedule') || '';
  });

  const [enrolledScheduleMap, setEnrolledScheduleMap] = useState<Record<string, string>>({});

  const [selectedPekan, setSelectedPekan] = useState<number>(() => {
    const params = new URLSearchParams(window.location.search);
    const p = parseInt(params.get('pekan') || '', 10);
    if (!isNaN(p) && p >= 1 && p <= 24) return p;
    const mod = parseInt(params.get('module') || '0', 10);
    return isNaN(mod) ? 1 : mod * 3 + 1;
  });

  const [activeTab, setActiveTab] = useState<'video' | 'audio' | 'silabus' | 'kaidah' | 'contoh' | 'kuis' | 'mufradat'>('video');
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<Record<number, boolean>>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [materiVersion, setMateriVersion] = useState<number>(0);
  const [showExamConfirmModal, setShowExamConfirmModal] = useState<boolean>(false);

  // Quick edit modal states (EXCLUSIVELY for Superadmin)
  const [isQuickEditOpen, setIsQuickEditOpen] = useState<boolean>(false);
  const [quickEditYoutubeInput, setQuickEditYoutubeInput] = useState<string>('');
  const [quickEditTitle, setQuickEditTitle] = useState<string>('');
  const [quickEditChannel, setQuickEditChannel] = useState<string>('');
  const [isQuickFetchingMeta, setIsQuickFetchingMeta] = useState<boolean>(false);
  const [quickYtMeta, setQuickYtMeta] = useState<YouTubeVideoMetadata | null>(null);
  const [quickInitialYtId, setQuickInitialYtId] = useState<string>('');

  useEffect(() => {
    if (!isQuickEditOpen) return;
    const ytId = extractOptionalYouTubeId(quickEditYoutubeInput);
    if (!ytId || ytId === quickInitialYtId) return;

    const timer = setTimeout(async () => {
      setIsQuickFetchingMeta(true);
      try {
        const meta = await fetchYouTubeMetadata(quickEditYoutubeInput);
        if (meta) {
          setQuickYtMeta(meta);
          if (meta.title) setQuickEditTitle(meta.title);
          if (meta.channel) setQuickEditChannel(meta.channel);
        }
      } finally {
        setIsQuickFetchingMeta(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [isQuickEditOpen, quickEditYoutubeInput, quickInitialYtId]);

  useEffect(() => {
    syncCustomMateriFromServer().catch(() => {});
    syncPekanUnlockFromServer().catch(() => {});
    syncProgramStatesFromServer().catch(() => {});
    const handleMateriUpdated = () => {
      setMateriVersion((v) => v + 1);
    };
    const handlePekanUnlockUpdated = () => {
      setMateriVersion((v) => v + 1);
    };
    const handleProgramStatesUpdated = () => {
      setMateriVersion((v) => v + 1);
    };
    const handleVisibilityRefresh = () => {
      if (document.visibilityState === 'visible') {
        syncCustomMateriFromServer().catch(() => {});
        syncPekanUnlockFromServer().catch(() => {});
        syncProgramStatesFromServer().catch(() => {});
      }
    };
    window.addEventListener('materi-updated', handleMateriUpdated);
    window.addEventListener('pekan-unlock-updated', handlePekanUnlockUpdated);
    window.addEventListener('program-open-updated', handleProgramStatesUpdated);
    window.addEventListener('storage', handleMateriUpdated);
    document.addEventListener('visibilitychange', handleVisibilityRefresh);
    return () => {
      window.removeEventListener('materi-updated', handleMateriUpdated);
      window.removeEventListener('pekan-unlock-updated', handlePekanUnlockUpdated);
      window.removeEventListener('program-open-updated', handleProgramStatesUpdated);
      window.removeEventListener('storage', handleMateriUpdated);
      document.removeEventListener('visibilitychange', handleVisibilityRefresh);
    };
  }, []);

  // Verify Superadmin session against server (no Firebase dependency)
  useEffect(() => {
    let active = true;
    const saved =
      localStorage.getItem(SUPERADMIN_SESSION_KEY) ||
      sessionStorage.getItem(SUPERADMIN_SESSION_KEY);
    if (saved) {
      verifySuperadminSessionOnServer()
        .then((valid) => {
          if (active) setIsSuperAdmin(valid);
        })
        .catch(() => {});
    }
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const parsed = getActiveStudentSession();
    if (!parsed) {
      setAuthChecking(false);
      return;
    }

    let isMounted = true;
    const initData = async () => {
      try {
        if (isMounted) {
          setStudentSession(parsed);
        }

        const userIdent = parsed.email || parsed.registrationNumber || '';
        // Sinkronkan nilai ujian & registrasi dari server cPanel
        await syncQuizScoresFromServer(userIdent);
        await syncRegistrationsFromServer().catch(() => {});
        await syncProgramStatesFromServer().catch(() => {});

        const accounts = getStudentAccounts();
        const match = accounts.find(
          (a) =>
            a.email.toLowerCase() === (parsed.email || '').toLowerCase() ||
            a.registrationNumber.toUpperCase() === (parsed.registrationNumber || '').toUpperCase()
        );
        if (match && isMounted) {
          setStudentAccount(match);
        }

        // Check all programs student is enrolled in
        const userRegs = getStudentRegistrations(
          parsed.email || parsed.registrationNumber || '',
          []
        );
        const allSchedules = applyScheduleStartDateOverrides(CLASS_SCHEDULES);
        const schedMap: Record<string, string> = {};
        for (const r of userRegs) {
          const matchedSch =
            allSchedules.find((s) => s.id === r.selectedScheduleId) ||
            allSchedules.find(
              (s) => Boolean(r.selectedScheduleSummary) && r.selectedScheduleSummary.includes(s.batchCode)
            ) ||
            allSchedules.find((s) => s.programId === r.selectedProgramId);
          if (r.selectedProgramId && (matchedSch?.id || r.selectedScheduleId)) {
            schedMap[r.selectedProgramId] = matchedSch?.id || r.selectedScheduleId;
          }
        }
        const fromRegs = userRegs.map((r) => r.selectedProgramId);
        const fromAcc = match?.enrolledProgramIds || [];
        const combined = Array.from(new Set([...fromRegs, ...fromAcc]));
        const finalEnrolled =
          combined.length > 0 ? combined : [match?.enrolledProgramIds?.[0] || 'tl-level-1'];
        if (isMounted) {
          setEnrolledScheduleMap(schedMap);
          setEnrolledProgramIds(finalEnrolled);

          // Clamp selected level if student is not enrolled in it
          setSelectedProgramId((prev) => {
            if (!finalEnrolled.includes(prev)) {
              return finalEnrolled[0];
            }
            return prev;
          });
        }
      } catch {
        // Ignored
      } finally {
        if (isMounted) {
          setAuthChecking(false);
        }
      }
    };

    initData();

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

    window.addEventListener('quiz-scores-updated', handleScoresUpdate);
    window.addEventListener('storage', handleScoresUpdate);

    return () => {
      isMounted = false;
      window.removeEventListener('quiz-scores-updated', handleScoresUpdate);
      window.removeEventListener('storage', handleScoresUpdate);
    };
  }, []);

  const activeProgram =
    PROGRAM_TRACKS.find((p) => p.id === selectedProgramId) || PROGRAM_TRACKS[0];

  const allResolvedSchedules = React.useMemo(
    () => applyScheduleStartDateOverrides(CLASS_SCHEDULES),
    [materiVersion]
  );

  const urlMatchedSchedule = selectedScheduleId
    ? allResolvedSchedules.find((s) => s.id === selectedScheduleId)
    : undefined;

  const enrolledForActive = enrolledScheduleMap[activeProgram.id];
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
    (selectedScheduleId && (!urlMatchedSchedule || urlMatchedSchedule.programId === activeProgram.id)
      ? selectedScheduleId
      : '') ||
    enrolledForActive ||
    activeSchedule?.id;

  // Update URL search parameters when pekan changes
  const handleSelectPekan = (progId: string, pekanNum: number) => {
    if (enrolledProgramIds.length > 0 && !enrolledProgramIds.includes(progId)) {
      showToast(`Level ini belum Anda ikuti. Silakan daftar program ini di Portal Pelajar.`);
      return;
    }
    setSelectedProgramId(progId);
    setSelectedPekan(pekanNum);
    setActiveTab('silabus');
    setQuizAnswers({});
    setQuizSubmitted({});

    const nextSchedId =
      progId === activeProgram.id && activeScheduleId
        ? activeScheduleId
        : enrolledScheduleMap[progId] ||
          allResolvedSchedules.find((s) => s.programId === progId)?.id ||
          '';
    if (progId !== activeProgram.id && nextSchedId) {
      setSelectedScheduleId(nextSchedId);
    }

    const schedParam = nextSchedId ? `&schedule=${encodeURIComponent(nextSchedId)}` : '';
    const newUrl = `${window.location.pathname}?program=${encodeURIComponent(progId)}&pekan=${pekanNum}${schedParam}`;
    window.history.pushState({ path: newUrl }, '', newUrl);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Get ONLY the data for the selected pekan with auto-reload on materiVersion update!
  const pekanData: WeeklyPekanData = React.useMemo(
    () => getWeeklyPekanContent(activeProgram.id, selectedPekan, activeScheduleId),
    [activeProgram.id, selectedPekan, activeScheduleId, materiVersion]
  );

  const isCurrentPekanOpen = isPekanUnlocked(activeProgram.id, selectedPekan, activeScheduleId);

  const [activeVideoIndex, setActiveVideoIndex] = useState<number>(0);

  useEffect(() => {
    setActiveVideoIndex(0);
  }, [activeProgram.id, selectedPekan]);

  const videoItems = getNormalizedPekanVideoItems(pekanData);
  const safeVideoIndex = videoItems.length > 0 ? Math.min(activeVideoIndex, videoItems.length - 1) : 0;
  const activeVideo = videoItems[safeVideoIndex] || null;

  const effectiveYouTubeId = activeVideo?.youtubeVideoId || getPekanYouTubeId(pekanData);
  const hasPlayableVideo = isValidYouTubeVideoInput(effectiveYouTubeId);
  const youtubeWatchUrl = effectiveYouTubeId
    ? `https://www.youtube.com/watch?v=${effectiveYouTubeId}`
    : '';
  const originalYoutubeId = extractOptionalYouTubeId(pekanData.originalYoutubeVideoId);
  const originalYoutubeWatchUrl = originalYoutubeId
    ? `https://www.youtube.com/watch?v=${originalYoutubeId}`
    : '';
  const youtubeEmbedUrl = effectiveYouTubeId
    ? `https://www.youtube.com/embed/${effectiveYouTubeId}?rel=0&modestbranding=1`
    : '';
  const displayVideoTitle =
    activeVideo?.title || pekanData.youtubeTitle || pekanData.videoTitle || `Simak Video Materi: ${pekanData.title}`;
  const displayVideoChannel =
    activeVideo?.channel || pekanData.youtubeChannel || pekanData.videoInstructor || 'Tadribul Lughah Official';

  const handleOpenQuickEdit = () => {
    if (!isSuperAdmin) {
      showToast('Akses Ditolak: Hanya Superadmin (mazharhajid@gmail.com) yang diizinkan mengubah link video!');
      return;
    }
    const currentId = getPekanYouTubeId(pekanData);
    setQuickEditYoutubeInput(currentId ? `https://www.youtube.com/watch?v=${currentId}` : '');
    setQuickEditTitle(pekanData.youtubeTitle || pekanData.videoTitle || pekanData.title);
    setQuickEditChannel(pekanData.youtubeChannel || pekanData.videoInstructor || 'Tadribul Lughah Official');
    setQuickYtMeta(null);
    setQuickInitialYtId(currentId);
    setIsQuickEditOpen(true);
  };

  const handleSaveQuickEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) {
      showToast('Akses Ditolak: Hanya Superadmin yang berwenang menyimpan perubahan!');
      setIsQuickEditOpen(false);
      return;
    }
    const cleanInput = quickEditYoutubeInput.trim();
    const parsedId = extractOptionalYouTubeId(cleanInput) || cleanInput;
    const hadFetchedMeta = Boolean(quickYtMeta && quickYtMeta.videoId === parsedId);
    const freshMeta =
      !hadFetchedMeta && isValidYouTubeVideoInput(cleanInput) && parsedId !== effectiveYouTubeId
        ? await fetchYouTubeMetadata(cleanInput)
        : quickYtMeta;
    const baseUpdated: WeeklyPekanData = {
      ...pekanData,
      youtubeVideoId: parsedId,
      youtubeTitle: hadFetchedMeta ? quickEditTitle : (freshMeta?.title || quickEditTitle),
      youtubeChannel: hadFetchedMeta ? quickEditChannel : (freshMeta?.channel || quickEditChannel),
      videoDriveUrl: '',
      videoTitle: '',
      videoInstructor: ''
    };
    const syncResult = await saveCustomMateriOverride(activeProgram.id, selectedPekan, baseUpdated);
    setMateriVersion((v) => v + 1);
    setIsQuickEditOpen(false);
    if (syncResult.syncedToServer) {
      showToast(`Video YouTube Pekan ${selectedPekan} berhasil diperbarui & disinkronkan ke server!`);
    } else {
      showToast(
        `Video tersimpan di browser ini, tetapi gagal sinkron ke server (${syncResult.error || 'api.php tidak merespons'}).`
      );
    }
  };

  const allPekanList = getProgramPekanList(activeProgram.id, activeScheduleId);

  const pekanCompletionKey = `${activeProgram.id}-pekan-${selectedPekan}`;
  const isPekanDone =
    Array.isArray(studentAccount?.completedModuleKeys) &&
    studentAccount.completedModuleKeys.includes(pekanCompletionKey);

  const handleToggleComplete = () => {
    if (!studentAccount) return;
    const currentCompleted = Array.isArray(studentAccount.completedModuleKeys)
      ? studentAccount.completedModuleKeys
      : [];
    const exists = currentCompleted.includes(pekanCompletionKey);
    const updatedKeys = exists
      ? currentCompleted.filter((k) => k !== pekanCompletionKey)
      : [...currentCompleted, pekanCompletionKey];

    const updatedAccount: StudentAccount = {
      ...studentAccount,
      completedModuleKeys: updatedKeys
    };

    setStudentAccount(updatedAccount);
    saveStudentAccount(updatedAccount);

    if (!exists) {
      showToast(`Barakallahu fiik! Materi Pekan ${selectedPekan} telah ditandai tuntas dipelajari.`);
    } else {
      showToast(`Status materi Pekan ${selectedPekan} diperbarui.`);
    }
  };

  // --- Weekly Quiz & Grading Calculations ---
  const quizzes = pekanData.quizzes || [];
  const totalQuestions = quizzes.length;
  const defaultWeight = 10;
  const totalPossiblePoints = quizzes.reduce((sum, q) => sum + (q.points || defaultWeight), 0);
  const passingThreshold = pekanData.passingScore || 70;

  // Answered questions
  const answeredCount = quizzes.filter((q) => quizSubmitted[q.id]).length;
  const isAllAnswered = totalQuestions > 0 && answeredCount === totalQuestions;

  // Earned points
  const earnedPoints = quizzes.reduce((sum, q) => {
    if (quizSubmitted[q.id] && quizAnswers[q.id] === q.correctIndex) {
      return sum + (q.points || defaultWeight);
    }
    return sum;
  }, 0);

  const correctCount = quizzes.filter(
    (q) => quizSubmitted[q.id] && quizAnswers[q.id] === q.correctIndex
  ).length;

  const calculatedScore = totalPossiblePoints > 0
    ? Math.round((earnedPoints / totalPossiblePoints) * 100)
    : 0;

  const submissionStatus = isPekanExamAlreadySubmitted(
    studentSession?.email ||
      studentSession?.registrationNumber ||
      studentAccount?.email ||
      studentAccount?.registrationNumber ||
      '',
    pekanCompletionKey
  );

  const isExamLocked =
    submissionStatus.submitted ||
    studentAccount?.quizScores?.[pekanCompletionKey] !== undefined;

  const savedScore =
    submissionStatus.score ?? studentAccount?.quizScores?.[pekanCompletionKey];

  const hasAttempted = isExamLocked || answeredCount > 0;
  const displayScore = isExamLocked ? (savedScore ?? 0) : calculatedScore;
  const isPassed = displayScore >= passingThreshold;
  const gradeInfo = getScoreGradeInfo(displayScore);

  const submissionDateFormatted =
    submissionStatus.submittedAt || studentAccount?.quizSubmittedAt?.[pekanCompletionKey];

  const handleAnswerOption = (questionId: number, optionIdx: number) => {
    const nextAnswers = { ...quizAnswers, [questionId]: optionIdx };
    const nextSubmitted = { ...quizSubmitted, [questionId]: true };
    setQuizAnswers(nextAnswers);
    setQuizSubmitted(nextSubmitted);

    // If answering the last question, auto-calculate and save score!
    const allDone = quizzes.every((q) => q.id === questionId || nextSubmitted[q.id]);
    if (allDone) {
      const earned = quizzes.reduce((sum, q) => {
        const sel = q.id === questionId ? optionIdx : nextAnswers[q.id];
        return sel === q.correctIndex ? sum + (q.points || defaultWeight) : sum;
      }, 0);
      const score = totalPossiblePoints > 0 ? Math.round((earned / totalPossiblePoints) * 100) : 0;
      const userIdent = studentSession?.email || studentSession?.registrationNumber || studentAccount?.email;
      if (userIdent) {
        const updated = saveStudentQuizScore(userIdent, pekanCompletionKey, score);
        if (updated) {
          setStudentAccount(updated);
        }
      } else if (studentAccount) {
        setStudentAccount((prev) => {
          if (!prev) return null;
          return {
            ...prev,
            quizScores: { ...(prev.quizScores || {}), [pekanCompletionKey]: score }
          };
        });
      }
      showToast(`Alhamdulillah! Latihan selesai dengan nilai: ${score}/100 (${score >= passingThreshold ? 'LULUS KKM' : 'Perlu Penguatan'})`);
    }
  };

  const handleResetQuiz = () => {
    setQuizAnswers({});
    setQuizSubmitted({});
    showToast('Latihan soal telah direset. Silakan kerjakan kembali untuk menguji pemahaman!');
  };

  const handleSaveScoreToAccount = () => {
    const userIdent = studentSession?.email || studentSession?.registrationNumber || studentAccount?.email;
    if (!userIdent) {
      showToast('Silakan login terlebih dahulu untuk menyimpan nilai ke rapor akun Anda.');
      return;
    }
    const updated = saveStudentQuizScore(userIdent, pekanCompletionKey, displayScore);
    if (updated) {
      setStudentAccount(updated);
      showToast(`Nilai ${displayScore}/100 berhasil disimpan ke rapor profil Anda!`);
    }
  };

  const handleDownloadNotes = () => {
    const lines = [
      '=========================================================================',
      `TADRIBUL LUGHAH — FILE MATERI PEMBELAJARAN (materi.html)`,
      `Level: ${activeProgram.title} (${activeProgram.arabicTitle})`,
      `Angkatan: ${activeProgram.angkatan || 'Angkatan 1'}`,
      `Pekan: Pekan ke-${pekanData.pekanNumber}`,
      `Judul Materi: ${pekanData.title}`,
      `Judul Bahasa Arab: ${pekanData.arabicTitle}`,
      `Kitab Rujukan: ${pekanData.kitabReference}`,
      `Jadwal Kelas: Malam 20.00 – 22.00 WIB (${activeSchedule.days})`,
      `Pengampu: ${activeSchedule.instructor}`,
      '=========================================================================\n',
      'RINGKASAN MATERI KHUSUS PEKAN INI:',
      pekanData.summary,
      '\n-------------------------------------------------------------------------',
      'POIN-POIN PEMBAHASAN PEKAN INI:',
      ...pekanData.points.map((p, i) => `${i + 1}. ${p}`),
      '\n-------------------------------------------------------------------------',
      'KAIDAH NAHWU / SHOROF PEKAN INI:',
      ...pekanData.rules.map((r, i) => `${i + 1}. ${r}`),
      '\n-------------------------------------------------------------------------',
      'CONTOH KALIMAT TERAPAN & I\'ROB:',
      ...pekanData.examples.map(
        (ex, i) => `\n(${i + 1}) ${ex.ar}\n    Arti: ${ex.tr}${ex.breakdown ? `\n    Analisis: ${ex.breakdown}` : ''}`
      ),
      '\n=========================================================================',
      `Diunduh oleh Pelajar: ${studentSession?.fullName || 'Akun Pelajar'} (${studentSession?.registrationNumber || 'Terdaftar'})`,
      `Tanggal: ${new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}`
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Materi_${activeProgram.code}_Pekan_${pekanData.pekanNumber}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Rangkuman materi Pekan ${pekanData.pekanNumber} berhasil diunduh!`);
  };

  if (!authChecking && !studentSession && !isSuperAdmin) {
    return (
      <div className="min-h-screen bg-[var(--color-canvas)] flex items-center justify-center p-6 text-[var(--color-primary)]">
        <div className="max-w-md w-full bg-[var(--color-card)] border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-navy)] p-8 space-y-6 text-center">
          <div className="w-12 h-12 bg-[var(--color-navy-soft)] border border-[var(--color-rule)] text-[var(--color-navy)] flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" />
          </div>
          <div className="space-y-2">
            <p className="text-[11px] font-bold text-[var(--color-accent)] uppercase tracking-[0.14em]">
              Ruang Materi Pembelajaran
            </p>
            <h1 className="text-xl font-bold font-display text-[var(--color-primary)]">
              Akses Khusus Pelajar Terdaftar
            </h1>
            <p className="text-xs sm:text-sm text-[var(--color-secondary)] leading-relaxed">
              Halaman materi pembelajaran ini khusus untuk pelajar yang sudah memiliki akun aktif atau Superadmin. Silakan masuk terlebih dahulu untuk membuka materi.
            </p>
          </div>
          <div className="space-y-2.5">
            <a
              href="./login.html?role=pelajar"
              className="w-full h-11 inline-flex items-center justify-center gap-2 px-5 text-xs font-semibold atelier-btn-accent"
            >
              <span>Masuk Akun Pelajar →</span>
            </a>
            <a
              href="./login.html?role=superadmin"
              className="w-full h-10 inline-flex items-center justify-center gap-2 px-5 text-xs font-semibold text-[var(--color-warning)] bg-[var(--color-warning-soft)] border border-[var(--color-rule)] hover:border-[var(--color-strong)] transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Masuk sebagai Superadmin →</span>
            </a>
            <a
              href="./index.html"
              className="w-full h-10 inline-flex items-center justify-center px-5 text-xs font-semibold text-[var(--color-secondary)] hover:text-[var(--color-primary)] transition-colors"
            >
              Kembali ke Beranda Utama
            </a>
          </div>
        </div>
      </div>
    );
  }

  const prevPekan = selectedPekan > 1 ? selectedPekan - 1 : null;
  const nextPekan = selectedPekan < allPekanList.length ? selectedPekan + 1 : null;
  const audioItems = getNormalizedPekanAudioItems(pekanData);
  const showAudioTab = activeProgram.id === 'tl-level-1' || audioItems.length > 0;

  return (
    <StudentAppShell
      activePage="materi"
      pageTitle={`Materi & Modul — ${activeProgram.code} Pekan ${pekanData.pekanNumber}`}
      pageSubtitle={`${activeProgram.title} (${activeProgram.category === 'shorof' ? 'Shorof' : 'Nahwu'})`}
      headerRight={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleComplete}
            className={`hidden sm:inline-flex items-center gap-1.5 h-9 px-3 text-xs font-semibold border transition-colors cursor-pointer ${
              isPekanDone
                ? 'bg-[var(--color-success-soft)] text-[var(--color-success)] border-[var(--color-success)]/30'
                : 'bg-[var(--color-card)] text-[var(--color-primary)] border-[var(--color-strong)] hover:bg-[var(--color-elevated)]'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isPekanDone ? 'Pekan Tuntas' : 'Tandai Tuntas'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadNotes}
            className="hidden md:inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold atelier-btn-accent cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Unduh Catatan</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="hidden md:inline-flex items-center justify-center w-9 h-9 border border-[var(--color-rule)] text-[var(--color-secondary)] hover:text-[var(--color-primary)] hover:bg-[var(--color-elevated)] transition-colors cursor-pointer"
            title="Cetak Halaman Materi"
            aria-label="Cetak Halaman Materi"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      }
    >
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 atelier-obsidian px-5 py-3 text-xs flex items-center gap-3 border border-white/15 animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-[#DFBE7D] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Sub-Header: Sharjah Atelier Level & Pekan Architectural Index */}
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
                  enrolledProgramIds.length === 0 || enrolledProgramIds.includes(prog.id);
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
                    onClick={() => handleSelectPekan(prog.id, 1)}
                    title={`Buka materi ${prog.code} (${prog.title})`}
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
              Aktif:{' '}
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
              const isCompleted =
                Array.isArray(studentAccount?.completedModuleKeys) &&
                studentAccount.completedModuleKeys.includes(
                  `${activeProgram.id}-pekan-${item.pekanNumber}`
                );
              const unlocked = isPekanUnlocked(activeProgram.id, item.pekanNumber, activeScheduleId);
              return (
                <button
                  key={item.pekanNumber}
                  type="button"
                  onClick={() => handleSelectPekan(activeProgram.id, item.pekanNumber)}
                  className={`shrink-0 h-8 inline-flex items-center gap-1.5 px-3 border text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                    isCurrent
                      ? 'atelier-btn-obsidian border-transparent'
                      : isCompleted
                        ? 'bg-[var(--color-success-soft)] text-[var(--color-success)] border-[var(--color-success)]/30 hover:border-[var(--color-success)]'
                        : !unlocked && !isSuperAdmin
                          ? 'bg-[var(--color-elevated)] text-[var(--color-muted)] border-[var(--color-rule)] opacity-70 hover:opacity-100'
                          : 'bg-[var(--color-card)] text-[var(--color-secondary)] border-[var(--color-rule)] hover:border-[var(--color-strong)] hover:text-[var(--color-primary)]'
                  }`}
                >
                  <span>Pekan {item.pekanNumber}</span>
                  {item.pekanNumber === 1 && (
                    <span className="text-[10px] opacity-80 font-medium">
                      · Muqaddimah
                    </span>
                  )}
                  {!unlocked && (
                    <Lock
                      className="w-3 h-3 opacity-70"
                      aria-label="Pekan ini belum dibuka"
                    />
                  )}
                  {isCompleted && <Check className="w-3 h-3" />}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Content Container (not nested <main> because StudentAppShell already wraps in <main>) */}
      <div className="max-w-5xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6">
        {/* Banner Status Akses Pekan Khusus Superadmin */}
        {isSuperAdmin && (
          <div
            className={`p-4 border border-[var(--color-rule)] border-l-[3px] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs bg-[var(--color-card)] ${
              !isCurrentPekanOpen
                ? 'border-l-[var(--color-warning)]'
                : 'border-l-[var(--color-success)]'
            }`}
          >
            <div className="flex items-start sm:items-center gap-3">
              <div
                className={`w-8 h-8 flex items-center justify-center shrink-0 ${
                  !isCurrentPekanOpen
                    ? 'bg-[var(--color-warning-soft)] text-[var(--color-warning)]'
                    : 'bg-[var(--color-success-soft)] text-[var(--color-success)]'
                }`}
              >
                {!isCurrentPekanOpen ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
              </div>
              <div>
                <p className="font-bold uppercase tracking-[0.08em] text-[var(--color-primary)]">
                  {!isCurrentPekanOpen
                    ? `Status Akses Santri: Pekan ${selectedPekan} Terkunci`
                    : `Status Akses Santri: Pekan ${selectedPekan} Terbuka`}
                </p>
                <p className="text-xs text-[var(--color-secondary)] mt-0.5">
                  {!isCurrentPekanOpen
                    ? 'Santri belum dapat membuka materi pekan ini. Anda sedang melihat pratinjau Superadmin.'
                    : 'Semua santri terdaftar dapat membaca materi dan mengerjakan latihan pekan ini.'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {!isCurrentPekanOpen ? (
                <button
                  type="button"
                  onClick={async () => {
                    await savePekanUnlockState(activeProgram.id, selectedPekan, true, activeScheduleId);
                    setMateriVersion((v) => v + 1);
                    showToast(`Akses Pekan ${selectedPekan} (${activeSchedule?.batchCode || activeProgram.code}) berhasil DIBUKA (ON) untuk santri!`);
                  }}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold atelier-btn-accent cursor-pointer"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  <span>Buka Akses Pekan {selectedPekan}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={async () => {
                    await savePekanUnlockState(activeProgram.id, selectedPekan, false, activeScheduleId);
                    setMateriVersion((v) => v + 1);
                    showToast(`Akses Pekan ${selectedPekan} (${activeSchedule?.batchCode || activeProgram.code}) telah DIKUNCI (OFF) kembali.`);
                  }}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold text-[var(--color-danger)] bg-[var(--color-danger-soft)] border border-[var(--color-danger)]/30 hover:border-[var(--color-danger)] transition-colors cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Kunci Pekan {selectedPekan}</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Tampilan Terkunci Jika Santri Mencoba Membuka Pekan yang Belum Dibuka */}
        {!isCurrentPekanOpen && !isSuperAdmin ? (
          <section className="bg-[var(--color-card)] border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-warning)] p-8 sm:p-12 text-center max-w-2xl mx-auto space-y-6 my-6">
            <div className="w-14 h-14 bg-[var(--color-warning-soft)] border border-[var(--color-rule)] text-[var(--color-warning)] flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <div className="space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-warning)]">
                Pekan {selectedPekan} Terkunci
              </p>
              <h2 className="text-xl sm:text-2xl font-bold font-display text-[var(--color-primary)]">
                Materi Pekan ke-{selectedPekan} Belum Dibuka
              </h2>
              <p className="text-xs sm:text-sm text-[var(--color-secondary)] max-w-lg mx-auto leading-relaxed">
                Afwan, materi pembelajaran, rekaman video, kaidah, dan latihan untuk{' '}
                <strong className="text-[var(--color-primary)]">
                  Pekan ke-{selectedPekan} ({activeProgram.code} — {activeProgram.title})
                </strong>{' '}
                belum dibuka oleh Asatidz. Materi dibuka secara bertahap setiap pekan sesuai jadwal perkuliahan berjalan.
              </p>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => handleSelectPekan(activeProgram.id, 1)}
                className="w-full sm:w-auto h-10 inline-flex items-center justify-center gap-2 px-5 text-xs font-semibold atelier-btn-accent cursor-pointer"
              >
                <span>← Buka Materi Pekan 1 (Muqaddimah)</span>
              </button>
              <a
                href="./pelajar.html"
                className="w-full sm:w-auto h-10 inline-flex items-center justify-center gap-2 px-5 text-xs font-semibold atelier-btn-outline"
              >
                <span>Ke Portal Pelajar →</span>
              </a>
            </div>
          </section>
        ) : (
          <>
            {/* Sharjah Atelier Editorial Lesson Folio Header (Airy, Balanced, Restful) */}
            <section className="bg-[var(--color-card)] border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-navy)]">
              <div className="p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
                {/* Left 7 Cols: Eyebrow, Title & Comfortable Reading Measure */}
                <div className="lg:col-span-7 space-y-3.5 min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                    Pekan {pekanData.pekanNumber} · {activeProgram.code} ({activeProgram.categoryLabel}) ·{' '}
                    {activeProgram.angkatan || 'Angkatan 1'}
                  </p>
                  <h2 className="font-display font-bold text-2xl sm:text-[28px] lg:text-[32px] tracking-[-0.025em] leading-[1.15] text-[var(--color-primary)]">
                    {pekanData.title}
                  </h2>
                  <p className="text-sm sm:text-[15px] text-[var(--color-secondary)] leading-[1.7] max-w-[60ch]">
                    {pekanData.summary}
                  </p>
                </div>

                {/* Right 5 Cols: Dedicated Classical Arabic Masthead */}
                <div className="lg:col-span-5 lg:border-l lg:border-[var(--color-rule)] lg:pl-8 pt-5 lg:pt-0 border-t lg:border-t-0 border-[var(--color-rule)] space-y-2.5 min-w-0">
                  <div className="w-11 h-[2px] bg-[var(--color-ochre-display)] ml-auto" aria-hidden="true" />
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-muted)] text-right">
                    Judul Materi Arab
                  </p>
                  <p
                    dir="rtl"
                    lang="ar"
                    className="font-arabic text-2xl sm:text-[26px] leading-[1.9] text-[var(--color-primary)] text-right font-bold break-words"
                  >
                    {pekanData.arabicTitle}
                  </p>
                </div>
              </div>

              {/* Integrated 3-Cell Architectural Metadata Strip */}
              <div className="border-t border-[var(--color-rule)] bg-[var(--color-canvas)] grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[var(--color-rule)]">
                <div className="px-6 py-4 space-y-1">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-muted)]">
                    <BookOpen className="w-3.5 h-3.5 text-[var(--color-accent)] shrink-0" />
                    <span>Kitab Rujukan</span>
                  </p>
                  <p className="text-[13px] font-semibold text-[var(--color-primary)] leading-snug">
                    {pekanData.kitabReference}
                  </p>
                </div>
                <div className="px-6 py-4 space-y-1">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-muted)]">
                    <Video className="w-3.5 h-3.5 text-[var(--color-accent)] shrink-0" />
                    <span>Jadwal Kelas Live</span>
                  </p>
                  <p className="text-[13px] font-semibold text-[var(--color-primary)] leading-snug tabular-nums">
                    {activeSchedule.timeWIB} · {activeSchedule.days}
                  </p>
                </div>
                <div className="px-6 py-4 space-y-1">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-muted)]">
                    <GraduationCap className="w-3.5 h-3.5 text-[var(--color-accent)] shrink-0" />
                    <span>Pengampu</span>
                  </p>
                  <p className="text-[13px] font-semibold text-[var(--color-primary)] leading-snug">
                    {activeSchedule.instructor}
                  </p>
                </div>
              </div>
            </section>

            {/* Sharjah Atelier Hairline Lesson Tab Bar (Zero Pill Soup) */}
            <section className="bg-[var(--color-card)] border border-[var(--color-rule)]">
              <div className="px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3">
                <nav
                  aria-label="Bagian Materi Pekan"
                  className="flex items-center gap-5 sm:gap-6 overflow-x-auto no-scrollbar flex-1 min-w-0"
                >
                  {[
                    {
                      id: 'video' as const,
                      label: 'Video Materi',
                      icon: Video,
                      badge: videoItems.length > 1 ? `${videoItems.length} Video` : hasPlayableVideo ? 'HD' : undefined
                    },
                    ...(showAudioTab
                      ? [
                          {
                            id: 'audio' as const,
                            label: "Audio Istima'",
                            icon: Headphones,
                            badge: audioItems.length > 0 ? String(audioItems.length) : undefined
                          }
                        ]
                      : []),
                    { id: 'silabus' as const, label: 'Uraian Materi', icon: BookOpen },
                    { id: 'kaidah' as const, label: 'Kaidah', icon: Sparkles },
                    { id: 'contoh' as const, label: "Contoh & I'rab", icon: FileText },
                    { id: 'kuis' as const, label: 'Latihan', icon: HelpCircle },
                    { id: 'mufradat' as const, label: 'Kosakata', icon: ListChecks }
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`py-3.5 text-xs sm:text-[13px] whitespace-nowrap inline-flex items-center gap-1.5 border-b-2 transition-colors cursor-pointer shrink-0 ${
                          isActive
                            ? 'border-[var(--color-accent)] text-[var(--color-primary)] font-bold'
                            : 'border-transparent text-[var(--color-muted)] hover:text-[var(--color-primary)] font-medium'
                        }`}
                      >
                        <Icon
                          className={`w-3.5 h-3.5 shrink-0 ${
                            isActive ? 'text-[var(--color-accent)]' : 'opacity-70'
                          }`}
                        />
                        <span>{tab.label}</span>
                        {tab.badge && (
                          <span className="text-[11px] font-semibold px-1.5 py-0.5 bg-[var(--color-elevated)] text-[var(--color-secondary)] tabular-nums">
                            {tab.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>

                <div className="flex items-center gap-2 py-2 shrink-0">
                  {hasPlayableVideo && (
                    <a
                      href={youtubeWatchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 h-8 px-3 text-xs font-semibold text-[var(--color-navy)] bg-[var(--color-navy-soft)] border border-[var(--color-rule)] hover:border-[var(--color-navy)] transition-colors whitespace-nowrap"
                      title="Buka langsung video materi di YouTube"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span className="hidden xl:inline">YouTube</span>
                    </a>
                  )}

                  {isSuperAdmin && (
                    <>
                      <button
                        type="button"
                        onClick={handleOpenQuickEdit}
                        className="inline-flex items-center gap-1.5 h-8 px-3 text-xs font-semibold text-[var(--color-primary)] bg-[var(--color-elevated)] hover:bg-[var(--color-rule)] border border-[var(--color-strong)] transition-colors cursor-pointer whitespace-nowrap"
                        title="Edit cepat link video YouTube materi ini (Khusus Superadmin)"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Edit Video</span>
                      </button>
                      <a
                        href={`./superadmin.html?tab=materi&program=${encodeURIComponent(activeProgram.id)}&pekan=${selectedPekan}`}
                        className="inline-flex items-center gap-1.5 h-8 px-3 text-xs font-semibold text-[var(--color-warning)] bg-[var(--color-warning-soft)] border border-[var(--color-rule)] hover:border-[var(--color-warning)] transition-colors whitespace-nowrap"
                        title="Edit materi dan video YouTube ini di Panel Superadmin"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Kelola Admin</span>
                      </a>
                    </>
                  )}
                </div>
              </div>
            </section>

            {/* Banner Mode Superadmin */}
            {isSuperAdmin && (
              <div className="bg-[var(--color-warning-soft)] border border-[var(--color-rule)] border-l-[3px] border-l-[var(--color-warning)] px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5 text-[var(--color-primary)]">
                  <ShieldCheck className="w-4 h-4 text-[var(--color-warning)] shrink-0" />
                  <div>
                    <p className="font-bold">Mode Superadmin Aktif ({SUPERADMIN_EMAIL})</p>
                    <p className="text-[11px] text-[var(--color-secondary)]">
                      Anda memiliki hak akses untuk mengedit tautan video YouTube dan konten kurikulum pekan ini.
                    </p>
                  </div>
                </div>
                <a
                  href={`./superadmin.html?tab=materi&program=${encodeURIComponent(activeProgram.id)}&pekan=${selectedPekan}`}
                  className="inline-flex items-center gap-1.5 h-8 px-3.5 atelier-btn-obsidian font-semibold text-xs shrink-0 self-start sm:self-auto"
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>Kelola di Superadmin →</span>
                </a>
              </div>
            )}

        {/* Tab Audio: Pelajaran Mendengar (Istima') dari Google Drive */}
        {activeTab === 'audio' && (
          <section className="bg-[var(--color-card)] border border-[var(--color-rule)] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[var(--color-rule)] pb-5">
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent)] flex items-center gap-1.5">
                  <Headphones className="w-3.5 h-3.5" />
                  <span>Pelajaran Mendengar (Istima&apos;) · Pekan {pekanData.pekanNumber}</span>
                </p>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--color-primary)]">
                  Audio Bahasa Arab: {pekanData.title}
                </h3>
                <p className="text-xs sm:text-sm text-[var(--color-secondary)]">
                  Putar rekaman audio pembelajaran dengan saksama untuk melatih pendengaran Bahasa Arab Anda.
                </p>
              </div>
              <span dir="rtl" lang="ar" className="font-arabic text-2xl font-bold text-[var(--color-primary)] shrink-0">
                دَرْسُ الاسْتِمَاعِ
              </span>
            </div>

            <GoogleDriveAudioPlayer
              items={audioItems}
              pekanNumber={pekanData.pekanNumber}
            />
          </section>
        )}

        {/* Tab Video: Video Pembelajaran Langsung dari YouTube */}
        {activeTab === 'video' && (
          <section className="bg-[var(--color-card)] border border-[var(--color-rule)] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--color-rule)] pb-5">
              <div className="space-y-1.5 min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent)] flex flex-wrap items-center gap-1.5">
                  <Video className="w-3.5 h-3.5 shrink-0" />
                  <span>Video Materi · Pekan {pekanData.pekanNumber}</span>
                  <span className="text-[var(--color-strong)]">·</span>
                  <span className="text-[var(--color-muted)] normal-case tracking-normal font-medium">
                    {displayVideoChannel}
                  </span>
                </p>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--color-primary)]">
                  {displayVideoTitle}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {hasPlayableVideo && (
                  <a
                    href={youtubeWatchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold atelier-btn-accent"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Tonton di YouTube ↗</span>
                  </a>
                )}

                {originalYoutubeWatchUrl && (
                  <a
                    href={originalYoutubeWatchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold text-[var(--color-primary)] bg-[var(--color-elevated)] hover:bg-[var(--color-rule)] border border-[var(--color-strong)] transition-colors"
                    title="Tonton video rekaman asli di YouTube"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Video Asli ↗</span>
                  </a>
                )}

                {isSuperAdmin && (
                  <>
                    <button
                      type="button"
                      onClick={handleOpenQuickEdit}
                      className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold text-[var(--color-primary)] bg-[var(--color-elevated)] hover:bg-[var(--color-rule)] border border-[var(--color-strong)] transition-colors cursor-pointer"
                      title="Edit video YouTube ini (Khusus Superadmin)"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit Video</span>
                    </button>
                    <a
                      href={`./superadmin.html?tab=materi&program=${encodeURIComponent(activeProgram.id)}&pekan=${selectedPekan}`}
                      className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold text-[var(--color-warning)] bg-[var(--color-warning-soft)] border border-[var(--color-rule)] hover:border-[var(--color-warning)] transition-colors"
                      title="Buka panel lengkap Superadmin"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Superadmin</span>
                    </a>
                  </>
                )}
              </div>
            </div>

            {/* Multi-Video Switcher (shown when pekan has 2+ videos) */}
            {videoItems.length > 1 && (
              <div className="bg-[var(--color-canvas)] border border-[var(--color-rule)] p-3 sm:p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-muted)]">
                  <span>Pilih Bagian Video ({videoItems.length} Video)</span>
                  <span className="tabular-nums text-[var(--color-accent)]">
                    Video {safeVideoIndex + 1} / {videoItems.length}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {videoItems.map((vid, idx) => {
                    const isSelected = idx === safeVideoIndex;
                    return (
                      <button
                        key={vid.id}
                        type="button"
                        onClick={() => setActiveVideoIndex(idx)}
                        className={`text-left px-3.5 py-2.5 border transition-colors cursor-pointer flex items-start gap-2.5 ${
                          isSelected
                            ? 'bg-[var(--color-card)] border-[var(--color-accent)] ring-1 ring-[var(--color-accent)]/25'
                            : 'bg-[var(--color-card)]/60 border-[var(--color-rule)] hover:border-[var(--color-strong)]'
                        }`}
                      >
                        <span
                          className={`mt-0.5 inline-flex items-center justify-center w-5 h-5 text-[11px] font-bold shrink-0 ${
                            isSelected
                              ? 'bg-[var(--color-accent)] text-white'
                              : 'bg-[var(--color-elevated)] text-[var(--color-secondary)]'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span
                            className={`block text-xs font-semibold leading-snug ${
                              isSelected ? 'text-[var(--color-primary)]' : 'text-[var(--color-secondary)]'
                            }`}
                          >
                            {vid.title}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Embedded YouTube Player Container */}
            {hasPlayableVideo ? (
              <div className="w-full bg-[#0C121B] border border-[var(--color-rule)] overflow-hidden">
                <div className="relative aspect-video w-full">
                  <iframe
                    key={effectiveYouTubeId}
                    className="absolute inset-0 w-full h-full border-0"
                    src={youtubeEmbedUrl}
                    title={displayVideoTitle}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </div>
                <div className="px-5 py-3.5 bg-[var(--color-canvas)] border-t border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 text-[var(--color-secondary)]">
                    <span className="w-2 h-2 bg-[var(--color-accent)] shrink-0" aria-hidden="true" />
                    <span className="font-semibold text-[var(--color-primary)]">Video Pembelajaran YouTube</span>
                    {effectiveYouTubeId && (
                      <>
                        <span className="text-[var(--color-strong)]">·</span>
                        <span className="text-[var(--color-muted)] tabular-nums truncate max-w-[180px]">
                          ID: {effectiveYouTubeId}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(youtubeWatchUrl);
                        showToast('Tautan video YouTube berhasil disalin!');
                      }}
                      className="inline-flex items-center gap-1.5 h-8 px-3 text-xs font-medium text-[var(--color-secondary)] hover:text-[var(--color-primary)] bg-[var(--color-card)] border border-[var(--color-rule)] hover:border-[var(--color-strong)] transition-colors cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Salin Tautan</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleToggleComplete}
                      className={`inline-flex items-center gap-1.5 h-8 px-3 text-xs font-semibold transition-colors cursor-pointer ${
                        isPekanDone
                          ? 'bg-[var(--color-success-soft)] text-[var(--color-success)] border border-[var(--color-success)]/30'
                          : 'atelier-btn-accent'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isPekanDone ? 'Sudah Tuntas' : 'Tandai Tuntas'}</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="border border-dashed border-[var(--color-strong)] bg-[var(--color-canvas)] p-8 sm:p-10 text-center space-y-3">
                <div className="w-12 h-12 bg-[var(--color-navy-soft)] text-[var(--color-navy)] flex items-center justify-center mx-auto">
                  <Video className="w-5 h-5" />
                </div>
                <div className="space-y-1 max-w-md mx-auto">
                  <h4 className="text-sm font-bold text-[var(--color-primary)]">
                    Video YouTube Pekan {pekanData.pekanNumber} Belum Diatur
                  </h4>
                  <p className="text-xs text-[var(--color-secondary)] leading-relaxed">
                    Video pembelajaran untuk pekan ini belum ditautkan. Silakan pelajari{' '}
                    <strong className="text-[var(--color-primary)]">Uraian Materi</strong> atau{' '}
                    <strong className="text-[var(--color-primary)]">Kaidah</strong> terlebih dahulu.
                  </p>
                </div>
                {isSuperAdmin && (
                  <button
                    type="button"
                    onClick={handleOpenQuickEdit}
                    className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold atelier-btn-accent cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Masukkan Tautan Video YouTube</span>
                  </button>
                )}
              </div>
            )}

            {/* Video Study Tips — Seamless 3-Cell Architectural Strip */}
            <div className="grid grid-cols-1 md:grid-cols-3 border border-[var(--color-rule)] divide-y md:divide-y-0 md:divide-x divide-[var(--color-rule)] bg-[var(--color-canvas)]">
              <div className="p-5 space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-accent)]">
                  01 · Siapkan Catatan
                </p>
                <p className="text-xs sm:text-[13px] text-[var(--color-secondary)] leading-relaxed">
                  Catat setiap rukun dan definisi yang disampaikan pemateri. Ulangi pelafalan kalimat Arab hingga fasih.
                </p>
              </div>
              <div className="p-5 space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-accent)]">
                  02 · Jeda &amp; Analisis
                </p>
                <p className="text-xs sm:text-[13px] text-[var(--color-secondary)] leading-relaxed">
                  Hentikan video pada contoh kalimat untuk menebak i&apos;rab dan harakatnya sebelum dijelaskan ustadz.
                </p>
              </div>
              <div className="p-5 space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-accent)]">
                  03 · Kerjakan Latihan
                </p>
                <p className="text-xs sm:text-[13px] text-[var(--color-secondary)] leading-relaxed">
                  Setelah selesai menyimak, uji pemahaman Anda di tab Latihan dan hafalkan Kaidah pekan ini.
                </p>
              </div>
            </div>

            {/* Next Steps Strip */}
            <div className="pt-4 border-t border-[var(--color-rule)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold text-[var(--color-primary)] block">
                  Selesai Menyimak Video?
                </span>
                <span className="text-xs text-[var(--color-secondary)]">
                  Lanjutkan membaca uraian lengkap silabus atau hafalkan kaidah pekan ini.
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveTab('silabus')}
                  className="h-9 px-4 text-xs font-semibold atelier-btn-outline cursor-pointer"
                >
                  Baca Uraian Materi →
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('kaidah')}
                  className="h-9 px-4 text-xs font-semibold atelier-btn-accent cursor-pointer"
                >
                  Pelajari Kaidah →
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Tab 1: Silabus & Uraian Khusus Pekan Ini */}
        {activeTab === 'silabus' && (
          <section className="bg-[var(--color-card)] border border-[var(--color-rule)] p-6 sm:p-8 space-y-6">
            <div className="border-b border-[var(--color-rule)] pb-5 space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                Bagian 1 · Pokok Bahasan Pekan {pekanData.pekanNumber}
              </p>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--color-primary)]">
                {pekanData.title}
              </h3>
              <p className="text-xs sm:text-sm text-[var(--color-secondary)]">
                Target Capaian:{' '}
                <strong className="text-[var(--color-primary)]">{pekanData.targetOutcome}</strong>
              </p>
            </div>

            <div className="space-y-6">
              <div className="border-l-2 border-[var(--color-accent)] pl-4 space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-muted)]">
                  Pengantar Pokok Bahasan
                </p>
                <p className="text-sm sm:text-[15px] text-[var(--color-primary)] leading-[1.7] max-w-[68ch]">
                  {pekanData.summary}
                </p>
              </div>

              {pekanData.points && pekanData.points.length > 0 && (
                <div className="pt-5 border-t border-[var(--color-rule)] space-y-3">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-muted)]">
                    Poin Pembahasan Pekan {pekanData.pekanNumber}
                  </p>
                  <ol className="divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)]">
                    {pekanData.points.map((pt, pIdx) => (
                      <li key={pIdx} className="py-3.5 flex items-start gap-4 text-sm text-[var(--color-secondary)]">
                        <span className="font-display font-bold text-xs text-[var(--color-accent)] tabular-nums w-6 shrink-0 pt-0.5">
                          {String(pIdx + 1).padStart(2, '0')}
                        </span>
                        <span className="leading-relaxed text-[var(--color-primary)]">{pt}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Tab 2: Kaidah Inti Khusus Pekan Ini */}
        {activeTab === 'kaidah' && (
          <section className="bg-[var(--color-card)] border border-[var(--color-rule)] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[var(--color-rule)] pb-5">
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                  Bagian 2 · Kaidah Tata Bahasa Pekan {pekanData.pekanNumber}
                </p>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--color-primary)]">
                  Kaidah Pokok
                </h3>
                <p className="text-xs sm:text-sm text-[var(--color-secondary)]">
                  Ringkasan kaidah inti yang berkaitan langsung dengan materi Pekan ke-{pekanData.pekanNumber}.
                </p>
              </div>
              <span dir="rtl" lang="ar" className="font-arabic text-xl sm:text-2xl font-bold text-[var(--color-primary)] shrink-0">
                القَوَاعِدُ المُقَرَّرَةُ لِهَذَا الأُسْبُوعِ
              </span>
            </div>

            <div className="divide-y divide-[var(--color-rule)] border border-[var(--color-rule)]">
              {pekanData.rules.map((rule, idx) => (
                <div
                  key={idx}
                  className="p-5 sm:p-6 bg-[var(--color-canvas)] flex items-start gap-4"
                >
                  <div className="w-8 h-8 atelier-btn-obsidian text-xs font-bold tabular-nums flex items-center justify-center shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </div>
                  <div className="space-y-1 min-w-0">
                    <h4 className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-accent)]">
                      Kaidah {idx + 1} · Pekan {pekanData.pekanNumber}
                    </h4>
                    <p className="text-sm sm:text-[15px] text-[var(--color-primary)] leading-[1.7]">
                      {rule}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Tab 3: Contoh Khusus Pekan Ini */}
        {activeTab === 'contoh' && (
          <section className="bg-[var(--color-card)] border border-[var(--color-rule)] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[var(--color-rule)] pb-5">
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                  Bagian 3 · Contoh Kalimat Pekan {pekanData.pekanNumber}
                </p>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--color-primary)]">
                  Contoh Kalimat Terapan &amp; Bedah Tarkib
                </h3>
                <p className="text-xs sm:text-sm text-[var(--color-secondary)]">
                  Penerapan kaidah dan analisis kedudukan kata (i&apos;rab) pada Pekan ke-{pekanData.pekanNumber}.
                </p>
              </div>
              <span dir="rtl" lang="ar" className="font-arabic text-xl sm:text-2xl font-bold text-[var(--color-primary)] shrink-0">
                الأَمْثِلَةُ التَّطْبِيقِيَّةُ
              </span>
            </div>

            <div className="space-y-4">
              {pekanData.examples.map((item, idx) => (
                <div
                  key={idx}
                  className="border border-[var(--color-rule)] bg-[var(--color-canvas)]"
                >
                  <div className="px-5 py-4 border-b border-[var(--color-rule)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[var(--color-card)]">
                    <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-accent)] tabular-nums shrink-0">
                      Contoh {String(idx + 1).padStart(2, '0')}
                    </span>
                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-2xl sm:text-[26px] text-[var(--color-primary)] font-bold text-right leading-[1.9]"
                    >
                      {item.ar}
                    </p>
                  </div>
                  <div className="p-5 space-y-2.5 text-xs sm:text-sm">
                    <p className="text-[var(--color-primary)] leading-relaxed">
                      <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--color-muted)] mr-2">
                        Terjemahan:
                      </span>
                      {item.tr}
                    </p>
                    {item.breakdown && (
                      <p className="text-[var(--color-secondary)] bg-[var(--color-card)] px-4 py-3 border-l-2 border-[var(--color-navy)] text-xs leading-relaxed">
                        <strong className="text-[var(--color-primary)] mr-1.5">Analisis Kedudukan:</strong>
                        {item.breakdown}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Tab 4: Latihan & Kuis Khusus Pekan Ini */}
        {activeTab === 'kuis' && (
          <section className="bg-[var(--color-card)] border border-[var(--color-rule)] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[var(--color-rule)] pb-5">
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                  Bagian 4 · Uji Pemahaman Pekan {pekanData.pekanNumber} · KKM {passingThreshold}
                </p>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--color-primary)]">
                  Latihan Soal &amp; Evaluasi Mandiri
                </h3>
                <p className="text-xs sm:text-sm text-[var(--color-secondary)]">
                  Evaluasi pemahaman kaidah pekan ini dengan penilaian otomatis, predikat, dan pencatatan ke rapor.
                </p>
              </div>

              {isSuperAdmin && (
                <a
                  href={`./superadmin.html?tab=materi&program=${encodeURIComponent(activeProgram.id)}&pekan=${selectedPekan}#section-latihan`}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold text-[var(--color-warning)] bg-[var(--color-warning-soft)] border border-[var(--color-rule)] hover:border-[var(--color-warning)] transition-colors shrink-0 self-start sm:self-auto"
                  title="Buat atau edit soal latihan pekan ini di panel Superadmin"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Kelola Latihan</span>
                </a>
              )}
            </div>

            {quizzes && quizzes.length > 0 ? (
              <div className="space-y-6">
                {isExamLocked ? (
                  <div className="atelier-obsidian p-6 sm:p-8 border border-white/10 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/15 pb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-[#DFBE7D]/15 text-[#DFBE7D] border border-[#DFBE7D]/30 flex items-center justify-center shrink-0">
                          <Lock className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="text-[11px] uppercase tracking-[0.12em] text-[#DFBE7D] font-bold block">
                            Selesai Dikerjakan &amp; Terkunci
                          </span>
                          <h4 className="font-display text-lg font-bold text-white">
                            Rapor Resmi Latihan Pekan {pekanData.pekanNumber}
                          </h4>
                        </div>
                      </div>
                      <span className="text-xs px-3 py-1 bg-white/10 border border-white/15 text-[var(--color-on-obsidian-muted)]">
                        1 Kali Kesempatan (Selesai)
                      </span>
                    </div>

                    <p className="p-4 bg-white/5 border border-white/10 text-xs text-[var(--color-on-obsidian-muted)] leading-relaxed">
                      Latihan pekan ini telah Anda selesaikan{' '}
                      {submissionDateFormatted ? `pada ${submissionDateFormatted}` : ''}. Sesuai ketentuan Ma&apos;had, latihan ini bersifat{' '}
                      <strong className="text-white">satu kali pengerjaan</strong> dan tidak dapat diulang kembali.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center bg-white/5 p-5 border border-white/15">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white/10 flex items-center justify-center shrink-0">
                          {isPassed ? (
                            <Trophy className="w-6 h-6 text-[#DFBE7D]" />
                          ) : (
                            <Award className="w-6 h-6 text-[var(--color-on-obsidian-muted)]" />
                          )}
                        </div>
                        <div>
                          <span className="text-[11px] text-[var(--color-on-obsidian-muted)] uppercase tracking-wider block">
                            Nilai Tersimpan
                          </span>
                          <div className="flex items-baseline gap-1 tabular-nums">
                            <span className="text-3xl font-bold font-display text-white">{displayScore}</span>
                            <span className="text-xs text-[var(--color-on-obsidian-muted)]">/ 100</span>
                          </div>
                          <span
                            className={`inline-block px-2 py-0.5 text-[11px] font-bold mt-1 ${
                              isPassed ? 'bg-[#1E6B43] text-white' : 'bg-[#A62424] text-white'
                            }`}
                          >
                            {isPassed ? 'Lulus KKM' : 'Belum KKM'}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-1 sm:border-l sm:border-white/15 sm:pl-5">
                        <span dir="rtl" lang="ar" className="font-arabic text-xl font-bold text-[#DFBE7D] block">
                          {gradeInfo.arabic}
                        </span>
                        <p className="text-xs font-semibold text-white">{gradeInfo.label}</p>
                        <p className="text-xs text-[var(--color-on-obsidian-muted)] leading-relaxed">{gradeInfo.desc}</p>
                      </div>
                    </div>

                    <div>
                      <a
                        href={`./latihan.html?program=${encodeURIComponent(activeProgram.id)}&pekan=${selectedPekan}${activeScheduleId ? `&schedule=${encodeURIComponent(activeScheduleId)}` : ''}`}
                        className="inline-flex items-center gap-2 h-10 px-5 bg-[#DFBE7D] hover:bg-[#E9CE99] text-[#101722] text-xs font-bold transition-colors"
                      >
                        <span>Tinjau Hasil Lengkap Latihan →</span>
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="bg-[var(--color-canvas)] border border-[var(--color-rule)] p-6 sm:p-8 space-y-6">
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                        Evaluasi Mandiri · 1 Kali Pengerjaan (Single Attempt)
                      </p>
                      <h4 className="font-display text-lg sm:text-xl font-bold text-[var(--color-primary)]">
                        Ruang Latihan Mandiri Pekan {pekanData.pekanNumber}
                      </h4>
                      <p className="text-xs sm:text-sm text-[var(--color-secondary)] leading-relaxed max-w-2xl">
                        Ujian evaluasi pekanan ini dilaksanakan secara mandiri di halaman ujian khusus. Pastikan Anda telah menguasai materi dan kaidah sebelum memulai.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 border border-[var(--color-rule)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--color-rule)] bg-[var(--color-card)]">
                      <div className="p-4 space-y-0.5">
                        <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--color-muted)] block">
                          Jumlah Soal
                        </span>
                        <span className="text-base font-bold font-display text-[var(--color-primary)] tabular-nums block">
                          {totalQuestions} Butir
                        </span>
                        <span className="text-xs text-[var(--color-muted)] block">Pilihan Ganda</span>
                      </div>
                      <div className="p-4 space-y-0.5">
                        <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--color-muted)] block">
                          Standar KKM
                        </span>
                        <span className="text-base font-bold font-display text-[var(--color-navy)] tabular-nums block">
                          {passingThreshold} / 100
                        </span>
                        <span className="text-xs text-[var(--color-muted)] block">Batas Kelulusan</span>
                      </div>
                      <div className="p-4 space-y-0.5">
                        <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--color-muted)] block">
                          Ketentuan
                        </span>
                        <span className="text-base font-bold font-display text-[var(--color-danger)] block">
                          1 Kali Ujian
                        </span>
                        <span className="text-xs text-[var(--color-muted)] block">Tidak dapat diulang</span>
                      </div>
                    </div>

                    <div className="p-4 bg-[var(--color-warning-soft)] border border-[var(--color-rule)] border-l-[3px] border-l-[var(--color-warning)] text-xs text-[var(--color-primary)] flex items-start gap-3">
                      <AlertTriangle className="w-4 h-4 text-[var(--color-warning)] shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="font-bold">Perhatian Sebelum Membuka Halaman Ujian</p>
                        <p className="text-[var(--color-secondary)] leading-relaxed">
                          Setelah Anda membuka halaman ujian dan menyelesaikan latihan, jawaban akan langsung dikunci dan{' '}
                          <strong className="text-[var(--color-primary)]">tidak dapat dikerjakan ulang</strong>. Sistem akan menanyakan konfirmasi kesiapan sebelum soal dimulai.
                        </p>
                      </div>
                    </div>

                    <div>
                      <button
                        type="button"
                        onClick={() => setShowExamConfirmModal(true)}
                        className="w-full sm:w-auto h-11 inline-flex items-center justify-center gap-2 px-6 atelier-btn-accent text-xs font-semibold cursor-pointer"
                      >
                        <span>Buka Halaman Ujian Pekan {pekanData.pekanNumber}</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : isSuperAdmin ? (
              <div className="p-8 text-center bg-[var(--color-warning-soft)] border border-[var(--color-rule)] space-y-4">
                <div className="w-12 h-12 bg-[var(--color-card)] border border-[var(--color-rule)] text-[var(--color-warning)] flex items-center justify-center mx-auto">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-[var(--color-primary)]">
                    Belum Ada Soal Latihan untuk Pekan ke-{pekanData.pekanNumber}
                  </h4>
                  <p className="text-xs text-[var(--color-secondary)] max-w-md mx-auto leading-relaxed">
                    Sebagai Superadmin, Anda dapat membuat latihan soal mandiri baru untuk pekan ini di panel Superadmin.
                  </p>
                </div>
                <a
                  href={`./superadmin.html?tab=materi&program=${encodeURIComponent(activeProgram.id)}&pekan=${selectedPekan}#section-latihan`}
                  className="inline-flex items-center gap-2 h-10 px-5 text-xs font-semibold atelier-btn-obsidian"
                >
                  <Plus className="w-4 h-4" />
                  <span>Buat Latihan Pekan Ini</span>
                </a>
              </div>
            ) : (
              <div className="p-8 text-center text-xs sm:text-sm text-[var(--color-secondary)] bg-[var(--color-canvas)] border border-[var(--color-rule)] space-y-2">
                <p>Latihan mandiri untuk materi pekan ini akan dibahas langsung bersama Ustadz Pengampu di ruang kelas Zoom.</p>
                <p className="font-semibold text-[var(--color-primary)] tabular-nums">
                  Waktu Kelas Malam: {activeSchedule.timeWIB} · {activeSchedule.days}
                </p>
              </div>
            )}
          </section>
        )}

        {/* Tab 5: Kosakata Khusus Pekan Ini */}
        {activeTab === 'mufradat' && (
          <section className="bg-[var(--color-card)] border border-[var(--color-rule)] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[var(--color-rule)] pb-5">
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                  Bagian 5 · Kosakata Pekan {pekanData.pekanNumber}
                </p>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--color-primary)]">
                  Kosakata Terkait (Mufradat)
                </h3>
                <p className="text-xs sm:text-sm text-[var(--color-secondary)]">
                  Daftar istilah penting yang dipelajari pada Pekan ke-{pekanData.pekanNumber}.
                </p>
              </div>
              <span dir="rtl" lang="ar" className="font-arabic text-xl sm:text-2xl font-bold text-[var(--color-primary)] shrink-0">
                المُفْرَدَاتُ الخَاصَّةُ
              </span>
            </div>

            {pekanData.vocabularies && pekanData.vocabularies.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 border-t border-l border-[var(--color-rule)]">
                {pekanData.vocabularies.map((v, idx) => (
                  <div
                    key={idx}
                    className="p-5 border-r border-b border-[var(--color-rule)] bg-[var(--color-canvas)] flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-[0.08em] px-2 py-0.5 bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                        {v.type}
                      </span>
                      <span dir="rtl" lang="ar" className="font-arabic text-2xl font-bold text-[var(--color-primary)]">
                        {v.ar}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--color-secondary)] font-medium">
                      {v.id}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-xs sm:text-sm text-[var(--color-secondary)] bg-[var(--color-canvas)] border border-[var(--color-rule)]">
                Kosakata untuk pekan ini diselaraskan dengan teks kitab rujukan {pekanData.kitabReference}.
              </div>
            )}
          </section>
        )}

        {/* Bottom Pagination & Navigation */}
        <section className="bg-[var(--color-card)] border border-[var(--color-rule)] p-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            {prevPekan !== null ? (
              <button
                type="button"
                onClick={() => handleSelectPekan(activeProgram.id, prevPekan)}
                className="inline-flex items-center gap-2 h-10 px-4 text-xs font-semibold atelier-btn-outline cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Pekan {prevPekan}</span>
              </button>
            ) : (
              <span className="text-xs text-[var(--color-muted)]">Pekan pertama (Muqaddimah)</span>
            )}
          </div>

          <a
            href="./pelajar.html"
            className="text-xs font-semibold text-[var(--color-secondary)] hover:text-[var(--color-accent)] transition-colors"
          >
            ← Kembali ke Portal Pelajar
          </a>

          <div>
            {nextPekan !== null ? (
              <button
                type="button"
                onClick={() => handleSelectPekan(activeProgram.id, nextPekan)}
                className="inline-flex items-center gap-2 h-10 px-4 text-xs font-semibold atelier-btn-accent cursor-pointer"
              >
                <span>Pekan {nextPekan}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <span className="text-xs text-[var(--color-muted)]">Pekan terakhir pada level ini</span>
            )}
          </div>
        </section>
          </>
        )}
      </div>

      {/* Minimal Architectural Footer */}
      <footer className="bg-[var(--color-card)] border-t border-[var(--color-rule)] py-6 text-xs mt-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <p className="text-[var(--color-muted)]">
            {isSuperAdmin ? (
              <span className="text-[var(--color-warning)] font-medium">
                Mode Superadmin aktif ({SUPERADMIN_EMAIL})
              </span>
            ) : (
              <span>Tadribul Lughah · Ruang Materi &amp; Modul Pembelajaran</span>
            )}
          </p>
          <div className="flex items-center gap-4 text-[var(--color-secondary)]">
            <a href="./pelajar.html" className="hover:text-[var(--color-accent)] font-medium transition-colors">
              Portal Pelajar
            </a>
            <span className="text-[var(--color-rule)]">·</span>
            <a href="./index.html" className="hover:text-[var(--color-primary)] transition-colors">
              Beranda Utama
            </a>
          </div>
        </div>
      </footer>

      {/* Quick Edit Video Modal for Superadmin */}
      {isQuickEditOpen && isSuperAdmin && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="bg-[var(--color-card)] border border-[var(--color-rule)] max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95">
            <div className="atelier-obsidian px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Video className="w-4 h-4 text-[#DFBE7D]" />
                <div>
                  <span className="text-[11px] text-[#DFBE7D] block uppercase tracking-[0.12em] font-bold">
                    Edit Cepat Video YouTube
                  </span>
                  <h3 className="text-sm font-bold text-white">
                    Pekan {selectedPekan} ({activeProgram.code})
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsQuickEditOpen(false)}
                className="p-1.5 text-[var(--color-on-obsidian-muted)] hover:text-white transition-colors cursor-pointer"
                aria-label="Tutup modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveQuickEdit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--color-primary)] mb-1">
                  Link Video YouTube atau Video ID <span className="text-[var(--color-danger)]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={quickEditYoutubeInput}
                  onChange={(e) => setQuickEditYoutubeInput(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=... atau https://youtu.be/..."
                  className="w-full px-3 py-2 text-xs bg-[var(--color-card)] border border-[var(--color-strong)] text-[var(--color-primary)] focus:outline-none focus:border-[var(--color-accent)]"
                />
                <p className="text-[11px] text-[var(--color-muted)] mt-1 flex items-center justify-between gap-2">
                  <span>
                    YouTube ID:{' '}
                    <strong className="text-[var(--color-primary)] tabular-nums">
                      {extractOptionalYouTubeId(quickEditYoutubeInput) || '—'}
                    </strong>
                  </span>
                  {isQuickFetchingMeta && (
                    <span className="text-[var(--color-accent)] font-medium inline-flex items-center gap-1">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      Mengambil judul &amp; channel...
                    </span>
                  )}
                </p>
              </div>

              {(() => {
                const previewYtId = extractOptionalYouTubeId(quickEditYoutubeInput);
                return (
                  <div className="aspect-video w-full overflow-hidden bg-black border border-[var(--color-rule)] flex items-center justify-center">
                    {previewYtId ? (
                      <iframe
                        key={previewYtId}
                        className="w-full h-full border-0"
                        src={`https://www.youtube.com/embed/${previewYtId}?rel=0`}
                        title="Pratinjau Video YouTube"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                      />
                    ) : (
                      <div className="text-center p-4 text-slate-400 text-xs">
                        <Video className="w-8 h-8 mx-auto mb-1.5 text-[#DFBE7D] opacity-70" />
                        <p>Tempel link atau ID YouTube di atas (judul &amp; channel terisi otomatis).</p>
                      </div>
                    )}
                  </div>
                );
              })()}

              <div>
                <label className="block text-xs font-semibold text-[var(--color-primary)] mb-1">
                  Judul Video YouTube
                </label>
                <input
                  type="text"
                  value={quickEditTitle}
                  onChange={(e) => setQuickEditTitle(e.target.value)}
                  placeholder="Judul Video Pembahasan"
                  className="w-full px-3 py-2 text-xs bg-[var(--color-card)] border border-[var(--color-strong)] text-[var(--color-primary)] focus:outline-none focus:border-[var(--color-accent)]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--color-primary)] mb-1">
                  Nama Channel / Pemateri
                </label>
                <input
                  type="text"
                  value={quickEditChannel}
                  onChange={(e) => setQuickEditChannel(e.target.value)}
                  placeholder="Nama Channel YouTube / Tadribul Lughah Official"
                  className="w-full px-3 py-2 text-xs bg-[var(--color-card)] border border-[var(--color-strong)] text-[var(--color-primary)] focus:outline-none focus:border-[var(--color-accent)]"
                />
              </div>

              <div className="pt-3 border-t border-[var(--color-rule)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <a
                  href={`./superadmin.html?tab=materi&program=${encodeURIComponent(activeProgram.id)}&pekan=${selectedPekan}`}
                  className="text-xs text-[var(--color-accent)] hover:underline font-semibold flex items-center gap-1"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Editor Lengkap di Superadmin →</span>
                </a>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setIsQuickEditOpen(false)}
                    className="h-9 px-3.5 text-xs font-medium text-[var(--color-secondary)] hover:bg-[var(--color-elevated)] border border-[var(--color-strong)] cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold atelier-btn-accent cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Simpan Video</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Buka Halaman Ujian */}
      {showExamConfirmModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-in fade-in"
        >
          <div className="bg-[var(--color-card)] border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-warning)] max-w-md w-full p-6 space-y-5">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 bg-[var(--color-warning-soft)] text-[var(--color-warning)] border border-[var(--color-rule)] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-[var(--color-primary)]">
                  Apakah Anda Yakin Ingin Mengerjakan?
                </h3>
                <p className="text-xs text-[var(--color-secondary)] mt-1 leading-relaxed">
                  Latihan Pekan ke-{pekanData.pekanNumber} hanya dapat dikerjakan{' '}
                  <strong className="text-[var(--color-danger)]">satu kali</strong>. Setelah selesai, Anda tidak dapat mengerjakan ulang.
                </p>
              </div>
            </div>

            <div className="p-4 bg-[var(--color-canvas)] border border-[var(--color-rule)] text-xs text-[var(--color-secondary)] space-y-1.5">
              <p>
                Level: <strong className="text-[var(--color-primary)]">{activeProgram.title}</strong>
              </p>
              <p>
                Pekan:{' '}
                <strong className="text-[var(--color-primary)]">
                  Pekan ke-{pekanData.pekanNumber} ({totalQuestions} Butir Soal)
                </strong>
              </p>
              <p>
                Batas KKM:{' '}
                <strong className="text-[var(--color-primary)]">{passingThreshold} / 100 Poin</strong>
              </p>
              <p className="text-[11px] text-[var(--color-warning)] pt-1">
                Pastikan koneksi internet stabil dan Anda telah memahami kaidah sebelum memulai.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[var(--color-rule)]">
              <button
                type="button"
                onClick={() => setShowExamConfirmModal(false)}
                className="h-9 px-4 text-xs font-semibold text-[var(--color-secondary)] bg-[var(--color-elevated)] hover:bg-[var(--color-rule)] transition-colors cursor-pointer"
              >
                Batal
              </button>

              <a
                href={`./latihan.html?program=${encodeURIComponent(activeProgram.id)}&pekan=${selectedPekan}${activeScheduleId ? `&schedule=${encodeURIComponent(activeScheduleId)}` : ''}`}
                className="inline-flex items-center h-9 px-5 text-xs font-semibold atelier-btn-accent"
              >
                Ya, Mulai Mengerjakan →
              </a>
            </div>
          </div>
        </div>
      )}
    </StudentAppShell>
  );
}
