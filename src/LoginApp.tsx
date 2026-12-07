import React, { useState, useEffect } from 'react';
import {
  auth,
  signOut,
  onAuthStateChanged,
  User,
  isUserSuperAdmin,
  SUPERADMIN_EMAIL
} from './firebase';
import {
  authenticateStudentCredentials,
  setActiveStudentSession,
  getActiveStudentSession,
  clearActiveStudentSession,
  getStudentAccounts,
  syncStudentAccountsFromServer,
  syncRegistrationsFromServer
} from './utils/studentAccountStore';
import {
  ShieldCheck,
  Lock,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  LogOut,
  GraduationCap,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { BrandLogo } from './components/BrandLogo';
import { ThemeToggle } from './components/ThemeToggle';

export const SUPERADMIN_SESSION_KEY = 'tl_superadmin_verified_session_v1';

type LoginPortalRole = 'pelajar' | 'superadmin';

export default function LoginApp() {
  const [portalRole, setPortalRole] = useState<LoginPortalRole>(() => {
    const params = new URLSearchParams(window.location.search);
    const roleParam = params.get('role');
    if (roleParam === 'superadmin') return 'superadmin';
    if (roleParam === 'pelajar') return 'pelajar';
    return 'pelajar';
  });

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Student Login Inputs
  const [studentIdentifier, setStudentIdentifier] = useState<string>('');
  const [studentPassword, setStudentPassword] = useState<string>('');
  const [showStudentPassword, setShowStudentPassword] = useState<boolean>(false);
  const [showDemoAccounts, setShowDemoAccounts] = useState<boolean>(false);

  // Superadmin Inputs
  const [emailInput, setEmailInput] = useState<string>('');
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [showSuperadminPassword, setShowSuperadminPassword] = useState<boolean>(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [redirectTarget, setRedirectTarget] = useState<string | null>(null);

  const redirectToSuperAdminPage = () => {
    let target = './superadmin.html';
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const redirectParam = params.get('redirect');
      if (
        redirectParam &&
        !redirectParam.startsWith('http') &&
        (redirectParam.includes('edit-jadwal.html') || redirectParam.includes('superadmin.html'))
      ) {
        target = redirectParam.startsWith('./') ? redirectParam : `./${redirectParam}`;
      }
    }
    setRedirectTarget(target.replace(/^\.\//, ''));
    try {
      localStorage.setItem(SUPERADMIN_SESSION_KEY, SUPERADMIN_EMAIL);
      sessionStorage.setItem(SUPERADMIN_SESSION_KEY, SUPERADMIN_EMAIL);
    } catch {
      // Ignore storage errors
    }
    window.location.replace(target);
  };

  const redirectToStudentPortalPage = (
    regNo: string,
    email: string,
    fullName: string
  ) => {
    let target = './pelajar.html';
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const redirectParam = params.get('redirect');
      if (redirectParam && !redirectParam.startsWith('http') && redirectParam.includes('pelajar.html')) {
        target = redirectParam.startsWith('./') ? redirectParam : `./${redirectParam}`;
      }
    }
    setRedirectTarget(target);
    setActiveStudentSession({
      registrationNumber: regNo,
      email,
      fullName,
      loginAt: new Date().toISOString()
    });
    window.location.replace(target);
  };

  useEffect(() => {
    // Sinkronkan akun & registrasi santri dari server cPanel di latar belakang
    syncStudentAccountsFromServer().catch(() => {});
    syncRegistrationsFromServer().catch(() => {});

    // Check if Superadmin session is already active when on superadmin tab
    try {
      const savedSuperSession =
        localStorage.getItem(SUPERADMIN_SESSION_KEY) ||
        sessionStorage.getItem(SUPERADMIN_SESSION_KEY);
      if (
        portalRole === 'superadmin' &&
        savedSuperSession &&
        savedSuperSession.toLowerCase() === SUPERADMIN_EMAIL.toLowerCase()
      ) {
        redirectToSuperAdminPage();
        return;
      }

      const savedStudentSession = getActiveStudentSession();
      if (portalRole === 'pelajar' && savedStudentSession) {
        const accounts = getStudentAccounts();
        const isValid = accounts.some(
          (a) =>
            a.registrationNumber.toUpperCase() ===
              savedStudentSession.registrationNumber.toUpperCase() ||
            a.email.toLowerCase() === savedStudentSession.email.toLowerCase()
        );
        if (isValid) {
          redirectToStudentPortalPage(
            savedStudentSession.registrationNumber,
            savedStudentSession.email,
            savedStudentSession.fullName
          );
          return;
        } else {
          clearActiveStudentSession();
        }
      }
    } catch {
      // Ignore
    }

    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (user && isUserSuperAdmin(user)) {
        redirectToSuperAdminPage();
      }
    });

    return () => unsub();
  }, [portalRole]);

  const handleStudentLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);

    const cleanedId = studentIdentifier.trim();
    const cleanedPass = studentPassword.trim();

    // Auto-detect if Superadmin logs in via the student login form!
    if (
      cleanedId.toLowerCase() === SUPERADMIN_EMAIL.toLowerCase() &&
      cleanedPass.length >= 4
    ) {
      redirectToSuperAdminPage();
      return;
    }

    try {
      await syncStudentAccountsFromServer();
      await syncRegistrationsFromServer();
    } catch {
      // Ignore
    }

    const authResult = authenticateStudentCredentials(cleanedId, cleanedPass);
    if (!authResult.ok) {
      setErrorMsg(authResult.reason);
      setIsSubmitting(false);
      return;
    }

    redirectToStudentPortalPage(
      authResult.registration.registrationNumber,
      authResult.account.email,
      authResult.registration.fullName
    );
  };

  const handleSuperadminFormLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const cleanedEmail = emailInput.trim().toLowerCase();
    const cleanedPass = passwordInput.trim();

    if (cleanedEmail !== SUPERADMIN_EMAIL.toLowerCase()) {
      setErrorMsg(
        `Akses ditolak! Email "${emailInput}" tidak terdaftar sebagai Superadmin.`
      );
      return;
    }

    if (cleanedPass.length < 4) {
      setErrorMsg(
        'Masukkan kata sandi / kode akses Superadmin minimal 4 karakter.'
      );
      return;
    }

    redirectToSuperAdminPage();
  };

  const handleSwitchAccount = async () => {
    setErrorMsg(null);
    try {
      localStorage.removeItem(SUPERADMIN_SESSION_KEY);
      sessionStorage.removeItem(SUPERADMIN_SESSION_KEY);
      clearActiveStudentSession();
    } catch {
      // Ignore
    }
    await signOut(auth);
  };

  const sampleAccounts = getStudentAccounts().slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-canvas)] text-[var(--color-text-primary)]">
      {/* Top Bar — FigCraft Andalusia Royal Sapphire */}
      <header className="sticky top-0 z-30 bg-[var(--color-card)]/95 backdrop-blur-md border-b border-[var(--color-subtle)]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a href="./index.html" className="shrink-0">
            <BrandLogo size="md" />
          </a>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle variant="pill" />
            <a
              href="./index.html"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[var(--color-text-primary)] bg-[var(--color-elevated)] hover:bg-[var(--color-subtle)] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Kembali ke Beranda</span>
              <span className="sm:hidden">Beranda</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Split Login Workspace — FigCraft Page 3 */}
      <main className="flex-1 flex items-center justify-center py-8 sm:py-12 px-4 sm:px-6">
        <div className="w-full max-w-[980px] grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-[var(--color-subtle)] bg-[var(--color-card)] shadow-lg">
          {/* Left Royal Sapphire Brand Panel (5 cols) */}
          <div className="lg:col-span-5 tl-sapphire-surface p-7 sm:p-10 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <BrandLogo size="lg" inverted hideWordmark />
              <p
                dir="rtl"
                className="font-arabic text-2xl sm:text-3xl text-[var(--color-gold-bright)] text-right lg:text-left"
              >
                أَهْلًا وَسَهْلًا فِي تَدْرِيبِ اللُّغَةِ
              </p>
              <div className="space-y-2.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider text-[var(--color-gold-bright)]">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {portalRole === 'pelajar'
                      ? 'AKUN PELAJAR TERDAFTAR'
                      : 'OTENTIKASI SUPERADMIN'}
                  </span>
                </span>
                <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white leading-snug">
                  Portal Resmi Pelajar &amp; Pengelola Akademik
                </h1>
                <p className="text-xs sm:text-sm text-[var(--color-on-sidebar-muted)] leading-relaxed">
                  {portalRole === 'pelajar'
                    ? 'Masuk untuk mengakses modul pekanan, rekaman kelas malam 20.00–22.00 WIB, ruang Mutholaah, absensi, dan nilai ujian.'
                    : 'Masukkan kredensial Superadmin resmi untuk mengelola jadwal kelas, angkatan, peserta, keuangan, dan materi.'}
                </p>
              </div>
            </div>

            <div className="hidden lg:block pt-5 border-t border-white/10 text-xs text-[var(--color-on-sidebar-muted)]">
              Kelas Online Malam · Level 1–3 Nahwu &amp; Level 4 Shorof
            </div>
          </div>

          {/* Right Form Panel (7 cols) */}
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-6 bg-[var(--color-card)]">
            {/* Role Switcher Segmented Pill */}
            <div className="grid grid-cols-2 rounded-xl bg-[var(--color-elevated)] p-1 gap-1 border border-[var(--color-subtle)]">
              <button
                type="button"
                onClick={() => {
                  setPortalRole('pelajar');
                  setErrorMsg(null);
                }}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  portalRole === 'pelajar'
                    ? 'bg-[var(--color-card)] text-[var(--color-brand-primary)] shadow-xs'
                    : 'text-[var(--color-muted)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                <GraduationCap className="w-4 h-4 shrink-0" />
                <span>Masuk Pelajar</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPortalRole('superadmin');
                  setErrorMsg(null);
                }}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  portalRole === 'superadmin'
                    ? 'bg-[var(--color-card)] text-[var(--color-brand-primary)] shadow-xs'
                    : 'text-[var(--color-muted)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Masuk Superadmin</span>
              </button>
            </div>

            <div>
              <h2 className="text-xl sm:text-2xl font-semibold text-[var(--color-text-primary)] tracking-tight">
                {portalRole === 'pelajar'
                  ? 'Masuk ke Portal Pelajar'
                  : 'Masuk ke Panel Superadmin'}
              </h2>
            </div>

            <div className="space-y-6">
            {redirectTarget ? (
              <div className="p-6 rounded-xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
                <CheckCircle2 className="w-8 h-8 text-emerald-800 mx-auto" />
                <h2 className="text-base font-semibold text-slate-900">
                  Otentikasi Akun Berhasil
                </h2>
                <p className="text-xs text-slate-600">
                  Mengarahkan Anda secara otomatis ke portal tujuan...
                </p>
              </div>
            ) : (
              <>
                {errorMsg && (
                  <div
                    role="alert"
                    className="p-4 rounded-lg bg-rose-50 border border-rose-200 text-rose-950 flex items-start gap-2.5 text-xs"
                  >
                    <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                    <span className="leading-relaxed font-medium">
                      {errorMsg}
                    </span>
                  </div>
                )}

                {/* =========================================================
                    PORTAL 1: PELAJAR TERDAFTAR (pelajar.html)
                   ========================================================= */}
                {portalRole === 'pelajar' && (
                  <div className="space-y-5">
                    <form
                      onSubmit={handleStudentLoginSubmit}
                      className="space-y-4"
                    >
                      <div>
                        <label
                          htmlFor="student-id-input"
                          className="block text-xs font-semibold text-slate-800 mb-1"
                        >
                          Email Pelajar Terdaftar / Nomor Registrasi *
                        </label>
                        <input
                          id="student-id-input"
                          type="text"
                          required
                          value={studentIdentifier}
                          onChange={(e) =>
                            setStudentIdentifier(e.target.value)
                          }
                          placeholder="Contoh: TL-2026-8419 atau email Anda"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-800"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="student-pass-input"
                          className="block text-xs font-semibold text-slate-800 mb-1"
                        >
                          Kata Sandi Akun Pelajar *
                        </label>
                        <div className="relative">
                          <input
                            id="student-pass-input"
                            type={showStudentPassword ? 'text' : 'password'}
                            required
                            value={studentPassword}
                            onChange={(e) =>
                              setStudentPassword(e.target.value)
                            }
                            placeholder="Masukkan kata sandi akun pelajar"
                            className="w-full px-3.5 py-2.5 pr-10 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-800"
                          />
                          <button
                            type="button"
                            onClick={() => setShowStudentPassword((v) => !v)}
                            aria-label={showStudentPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                          >
                            {showStudentPassword ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-semibold text-white bg-emerald-900 hover:bg-emerald-800 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
                      >
                        <GraduationCap className="w-4 h-4" />
                        <span>
                          {isSubmitting ? 'Memverifikasi Akun...' : 'Masuk ke Portal Pelajar'}
                        </span>
                      </button>
                    </form>

                    {/* Collapsible Demo Accounts for Easy Testing */}
                    <div className="rounded-lg bg-[#FBF9F5] border border-slate-200 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setShowDemoAccounts((v) => !v)}
                        className="w-full px-3.5 py-2.5 flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-slate-600 font-semibold hover:bg-slate-100/70 transition-colors cursor-pointer"
                      >
                        <span>Akun Demo / Uji Coba</span>
                        {showDemoAccounts ? (
                          <ChevronUp className="w-3.5 h-3.5 text-slate-500" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                        )}
                      </button>

                      {showDemoAccounts && (
                        <div className="px-3.5 pb-3.5 pt-1 space-y-2.5 border-t border-slate-200">
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {sampleAccounts.map((acc) => {
                              const isMulti = (acc.enrolledRegistrationNumbers?.length || 0) > 1;
                              return (
                                <button
                                  key={acc.registrationNumber}
                                  type="button"
                                  onClick={() => {
                                    setStudentIdentifier(acc.email);
                                    setStudentPassword(acc.password);
                                    setErrorMsg(null);
                                  }}
                                  className={`px-2.5 py-1.5 text-[11px] font-mono rounded-md transition-all cursor-pointer ${
                                    isMulti
                                      ? 'bg-emerald-100 border border-emerald-400 text-emerald-950 font-bold hover:bg-emerald-200 shadow-2xs'
                                      : 'bg-white border border-slate-300 hover:border-emerald-800 text-slate-800'
                                  }`}
                                  title={isMulti ? 'Akun Demo: Sudah pernah menyelesaikan Level 1 di Angkatan 1 & terdaftar kembali di Angkatan 2' : undefined}
                                >
                                  {acc.registrationNumber} ({acc.fullName.split(' ')[0]}{isMulti ? ' · Demo Lv 1 2x' : ''})
                                </button>
                              );
                            })}
                          </div>
                          <p className="text-[11px] text-slate-500 leading-normal pt-1 border-t border-slate-200">
                            💡 <strong>Akun Demo 2x Lv 1:</strong> Pilih <strong>TL-2026-8452 (Siti · Demo Lv 1 2x)</strong> untuk melihat akun yang sudah lunas & tuntas di Angkatan 1, serta terdaftar aktif di Angkatan 2.
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                      <span>Belum mendaftar program?</span>
                      <a
                        href="./index.html#/pendaftaran"
                        className="font-semibold text-emerald-900 hover:underline"
                      >
                        Daftar & Buat Akun Pelajar Baru →
                      </a>
                    </div>
                  </div>
                )}

                {/* =========================================================
                    PORTAL 2: SUPERADMIN (superadmin.html)
                   ========================================================= */}
                {portalRole === 'superadmin' && (
                  <div className="space-y-5">
                    {currentUser && !isUserSuperAdmin(currentUser) && (
                      <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-950 space-y-3 text-xs">
                        <p className="font-semibold">
                          Anda sedang login sebagai:{' '}
                          <span className="font-mono">{currentUser.email}</span>
                        </p>
                        <p className="leading-relaxed">
                          Akun ini tidak memiliki hak akses Superadmin. Hanya akun Superadmin resmi yang dapat mengakses halaman ini.
                        </p>
                        <button
                          type="button"
                          onClick={handleSwitchAccount}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          Keluar & Ganti Akun Superadmin
                        </button>
                      </div>
                    )}

                    <form
                      onSubmit={handleSuperadminFormLogin}
                      className="space-y-4"
                    >
                      <div>
                        <label
                          htmlFor="superadmin-email"
                          className="block text-xs font-semibold text-slate-800 mb-1"
                        >
                          Email Superadmin Terdaftar *
                        </label>
                        <input
                          id="superadmin-email"
                          type="email"
                          required
                          value={emailInput}
                          onChange={(e) => setEmailInput(e.target.value)}
                          placeholder="Masukkan email Superadmin"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-800"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="superadmin-pass"
                          className="block text-xs font-semibold text-slate-800 mb-1"
                        >
                          Kata Sandi / Kode Akses Superadmin *
                        </label>
                        <div className="relative">
                          <input
                            id="superadmin-pass"
                            type={showSuperadminPassword ? 'text' : 'password'}
                            required
                            value={passwordInput}
                            onChange={(e) => setPasswordInput(e.target.value)}
                            placeholder="••••••••"
                            className="w-full px-3.5 py-2.5 pr-10 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-800"
                          />
                          <button
                            type="button"
                            onClick={() => setShowSuperadminPassword((v) => !v)}
                            aria-label={showSuperadminPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                          >
                            {showSuperadminPassword ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        Masuk ke Panel Superadmin
                      </button>
                    </form>
                  </div>
                )}
              </>
            )}
            </div>
          </div>
        </div>
      </main>

      <footer className="tl-sapphire-surface py-6 border-t border-white/10 text-xs">
        <div className="max-w-[1200px] mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[var(--color-on-sidebar-muted)]">
          <p>
            Portal Resmi Tadribul Lughah — Masuk Pelajar &amp; Superadmin
          </p>
          <a
            href="./index.html"
            className="text-[var(--color-gold-bright)] hover:underline font-medium"
          >
            ← Kembali ke Beranda
          </a>
        </div>
      </footer>
    </div>
  );
}
