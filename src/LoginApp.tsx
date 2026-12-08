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
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  LogOut,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { BrandLogo } from './components/BrandLogo';
import { ThemeToggle } from './components/ThemeToggle';
import { TURATS_IMAGE_PATH } from './data/arabicAcademyData';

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
        (redirectParam.includes('edit-jadwal.html') ||
          redirectParam.includes('superadmin.html'))
      ) {
        target = redirectParam.startsWith('./')
          ? redirectParam
          : `./${redirectParam}`;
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
      if (
        redirectParam &&
        !redirectParam.startsWith('http') &&
        redirectParam.includes('pelajar.html')
      ) {
        target = redirectParam.startsWith('./')
          ? redirectParam
          : `./${redirectParam}`;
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
    syncStudentAccountsFromServer().catch(() => {});
    syncRegistrationsFromServer().catch(() => {});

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
    <div className="min-h-screen flex flex-col bg-[var(--color-canvas)] text-[var(--color-primary)]">
      {/* Top Architectural Bar */}
      <header className="sticky top-0 z-30 h-[60px] bg-[var(--color-card)] border-b border-[var(--color-rule)] px-4 sm:px-8 lg:px-12 flex items-center justify-between gap-2 sm:gap-4">
        <a href="./index.html" className="min-w-0 shrink">
          <BrandLogo size="sm" />
        </a>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="hidden sm:block">
            <ThemeToggle variant="text" />
          </div>
          <div className="sm:hidden">
            <ThemeToggle variant="compact" />
          </div>
          <a
            href="./index.html"
            className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 h-9 sm:h-auto sm:py-1.5 text-xs font-semibold border border-[var(--color-rule)] bg-[var(--color-card)] text-[var(--color-primary)] hover:border-[var(--color-primary)] transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Kembali ke Beranda</span>
            <span className="sm:hidden">Beranda</span>
          </a>
        </div>
      </header>

      {/* Full-Height Sharjah Atelier Split Architectural Login */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12">
        {/* Left 5 Cols: Stark Obsidian Editorial Brand Column + Kitab Photo Strip */}
        <section className="lg:col-span-5 atelier-obsidian flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/10">
          <div className="p-8 sm:p-12 lg:p-14 space-y-8">
            <BrandLogo
              stacked
              inverted
              size="md"
              arabicSubtitle="تدريب اللغة العربية"
            />

            <div className="space-y-4 pt-2">
              <p
                dir="rtl"
                className="font-arabic-ui text-2xl sm:text-3xl font-semibold text-[#DFBE7D] text-right lg:text-left"
              >
                أَهْلًا وَسَهْلًا فِي تَدْرِيبِ اللُّغَةِ
              </p>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-on-obsidian-muted)]">
                {portalRole === 'pelajar'
                  ? 'OTENTIKASI AKUN PELAJAR'
                  : 'OTENTIKASI PENGELOLA SUPERADMIN'}
              </p>
              <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-[-0.025em] leading-[1.1] text-white">
                Portal Akademik &amp; Ruang Belajar Daring.
              </h1>
              <p className="text-sm text-[var(--color-on-obsidian-muted)] leading-relaxed max-w-md">
                {portalRole === 'pelajar'
                  ? "Masuk untuk mengakses modul PDF pekanan, rekaman kelas malam 20.00–22.00 WIB, ruang Muthola'ah berharokat adaptif, absensi, dan nilai ujian."
                  : 'Masuk menggunakan akun Superadmin resmi untuk mengelola jadwal, angkatan, peserta terdaftar, materi, dan keuangan.'}
              </p>
            </div>
          </div>

          <div className="hidden lg:block">
            <div className="h-48 w-full overflow-hidden border-t border-white/10 opacity-85">
              <img
                src={TURATS_IMAGE_PATH}
                alt="Kitab Klasik Bahasa Arab Tadribul Lughah"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover block"
              />
            </div>
            <div className="px-14 py-4 border-t border-white/10 text-[11px] text-[var(--color-on-obsidian-muted)] tabular-nums">
              Kelas Online Malam 20.00–22.00 WIB · Level 1–3 Nahwu &amp; Level 4
              Shorof
            </div>
          </div>
        </section>

        {/* Right 7 Cols: Crisp Minimal Architectural Form Workspace */}
        <section className="lg:col-span-7 flex items-center justify-center p-6 sm:p-12 lg:p-16 bg-[var(--color-canvas)]">
          <div className="w-full max-w-[460px] space-y-8">
            {/* Sharp 0px Architectural Role Switcher */}
            <div className="grid grid-cols-2 border-b border-[var(--color-rule)]">
              <button
                type="button"
                onClick={() => {
                  setPortalRole('pelajar');
                  setErrorMsg(null);
                }}
                className={`py-3.5 text-xs font-bold uppercase tracking-[0.12em] border-b-2 transition-colors cursor-pointer ${
                  portalRole === 'pelajar'
                    ? 'border-[var(--color-accent)] text-[var(--color-primary)]'
                    : 'border-transparent text-[var(--color-muted)] hover:text-[var(--color-primary)]'
                }`}
              >
                Masuk Pelajar
              </button>

              <button
                type="button"
                onClick={() => {
                  setPortalRole('superadmin');
                  setErrorMsg(null);
                }}
                className={`py-3.5 text-xs font-bold uppercase tracking-[0.12em] border-b-2 transition-colors cursor-pointer ${
                  portalRole === 'superadmin'
                    ? 'border-[var(--color-accent)] text-[var(--color-primary)]'
                    : 'border-transparent text-[var(--color-muted)] hover:text-[var(--color-primary)]'
                }`}
              >
                Masuk Superadmin
              </button>
            </div>

            <div className="space-y-1">
              <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.02em] text-[var(--color-primary)]">
                {portalRole === 'pelajar'
                  ? 'Masuk ke Portal Pelajar'
                  : 'Masuk ke Panel Superadmin'}
              </h2>
              <p className="text-xs text-[var(--color-muted)]">
                {portalRole === 'pelajar'
                  ? 'Gunakan email terdaftar atau nomor registrasi Anda.'
                  : 'Khusus pengelola resmi Tadribul Lughah.'}
              </p>
            </div>

            {redirectTarget ? (
              <div className="p-6 border border-[var(--color-rule)] bg-[var(--color-success-soft)] text-center space-y-2">
                <CheckCircle2 className="w-7 h-7 text-[var(--color-success)] mx-auto" />
                <h3 className="font-display font-bold text-base text-[var(--color-primary)]">
                  Otentikasi Berhasil
                </h3>
                <p className="text-xs text-[var(--color-secondary)]">
                  Mengarahkan Anda secara otomatis ke portal tujuan...
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {errorMsg && (
                  <div
                    role="alert"
                    className="p-4 border-l-2 border-[var(--color-danger)] bg-[var(--color-danger-soft)] text-[var(--color-danger)] flex items-start gap-2.5 text-xs"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span className="leading-relaxed font-medium">
                      {errorMsg}
                    </span>
                  </div>
                )}

                {portalRole === 'pelajar' && (
                  <div className="space-y-6">
                    <form
                      onSubmit={handleStudentLoginSubmit}
                      className="space-y-5"
                    >
                      <div className="space-y-1.5">
                        <label
                          htmlFor="student-id-input"
                          className="block text-xs font-bold uppercase tracking-[0.08em] text-[var(--color-secondary)]"
                        >
                          Email Pelajar / Nomor Registrasi *
                        </label>
                        <input
                          id="student-id-input"
                          type="text"
                          required
                          value={studentIdentifier}
                          onChange={(e) => setStudentIdentifier(e.target.value)}
                          placeholder="TL-2026-8419 atau email Anda"
                          className="w-full h-11 px-3.5 text-sm bg-[var(--color-card)] text-[var(--color-primary)] border border-[var(--color-strong)] focus:border-[var(--color-accent)]"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="student-pass-input"
                          className="block text-xs font-bold uppercase tracking-[0.08em] text-[var(--color-secondary)]"
                        >
                          Kata Sandi Akun *
                        </label>
                        <div className="relative">
                          <input
                            id="student-pass-input"
                            type={showStudentPassword ? 'text' : 'password'}
                            required
                            value={studentPassword}
                            onChange={(e) => setStudentPassword(e.target.value)}
                            placeholder="Masukkan kata sandi akun pelajar"
                            className="w-full h-11 px-3.5 pr-11 text-sm bg-[var(--color-card)] text-[var(--color-primary)] border border-[var(--color-strong)] focus:border-[var(--color-accent)]"
                          />
                          <button
                            type="button"
                            onClick={() => setShowStudentPassword((v) => !v)}
                            aria-label={
                              showStudentPassword
                                ? 'Sembunyikan kata sandi'
                                : 'Lihat kata sandi'
                            }
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[var(--color-muted)] hover:text-[var(--color-primary)] cursor-pointer"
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
                        className="atelier-btn-accent w-full h-12 px-5 inline-flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.12em] disabled:opacity-50 cursor-pointer"
                      >
                        <span>
                          {isSubmitting
                            ? 'Memverifikasi Akun...'
                            : 'Masuk ke Portal Pelajar'}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </form>

                    {/* Demo Accounts Accordion */}
                    <div className="border border-[var(--color-rule)] bg-[var(--color-card)]">
                      <button
                        type="button"
                        onClick={() => setShowDemoAccounts((v) => !v)}
                        className="w-full px-4 py-3 flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-secondary)] hover:bg-[var(--color-elevated)] transition-colors cursor-pointer"
                      >
                        <span>Akun Demo / Uji Coba</span>
                        {showDemoAccounts ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>

                      {showDemoAccounts && (
                        <div className="px-4 py-3.5 border-t border-[var(--color-rule)] space-y-3">
                          <div className="flex flex-wrap gap-2">
                            {sampleAccounts.map((acc) => {
                              const isMulti =
                                (acc.enrolledRegistrationNumbers?.length || 0) >
                                1;
                              return (
                                <button
                                  key={acc.registrationNumber}
                                  type="button"
                                  onClick={() => {
                                    setStudentIdentifier(acc.email);
                                    setStudentPassword(acc.password);
                                    setErrorMsg(null);
                                  }}
                                  className={`px-2.5 py-1.5 text-[11px] tabular-nums border transition-colors cursor-pointer ${
                                    isMulti
                                      ? 'bg-[var(--color-accent-soft)] border-[var(--color-accent)] text-[var(--color-accent)] font-bold'
                                      : 'bg-[var(--color-canvas)] border-[var(--color-rule)] hover:border-[var(--color-primary)] text-[var(--color-primary)]'
                                  }`}
                                >
                                  {acc.registrationNumber} (
                                  {acc.fullName.split(' ')[0]}
                                  {isMulti ? ' · Demo Lv 1 2x' : ''})
                                </button>
                              );
                            })}
                          </div>
                          <p className="text-[11px] text-[var(--color-muted)] leading-normal pt-2 border-t border-[var(--color-rule)]">
                            Pilih <strong>TL-2026-8452 (Siti)</strong> untuk
                            uji akun yang telah lulus Angkatan 1 dan terdaftar
                            di Angkatan 2.
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="pt-4 border-t border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-secondary)]">
                      <span>Belum memiliki akun pelajar?</span>
                      <a
                        href="./index.html#/pendaftaran"
                        className="font-bold text-[var(--color-accent)] hover:underline"
                      >
                        Daftar Angkatan Baru →
                      </a>
                    </div>
                  </div>
                )}

                {portalRole === 'superadmin' && (
                  <div className="space-y-5">
                    {currentUser && !isUserSuperAdmin(currentUser) && (
                      <div className="p-4 border-l-2 border-[var(--color-warning)] bg-[var(--color-warning-soft)] space-y-2.5 text-xs">
                        <p className="font-semibold text-[var(--color-primary)]">
                          Sesi aktif: {currentUser.email}
                        </p>
                        <p className="text-[var(--color-secondary)] leading-relaxed">
                          Akun ini tidak memiliki hak akses Superadmin.
                        </p>
                        <button
                          type="button"
                          onClick={handleSwitchAccount}
                          className="atelier-btn-obsidian px-3 py-1.5 inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Keluar &amp; Ganti Akun</span>
                        </button>
                      </div>
                    )}

                    <form
                      onSubmit={handleSuperadminFormLogin}
                      className="space-y-5"
                    >
                      <div className="space-y-1.5">
                        <label
                          htmlFor="superadmin-email"
                          className="block text-xs font-bold uppercase tracking-[0.08em] text-[var(--color-secondary)]"
                        >
                          Email Superadmin *
                        </label>
                        <input
                          id="superadmin-email"
                          type="email"
                          required
                          value={emailInput}
                          onChange={(e) => setEmailInput(e.target.value)}
                          placeholder="Masukkan email Superadmin"
                          className="w-full h-11 px-3.5 text-sm bg-[var(--color-card)] text-[var(--color-primary)] border border-[var(--color-strong)] focus:border-[var(--color-accent)]"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="superadmin-pass"
                          className="block text-xs font-bold uppercase tracking-[0.08em] text-[var(--color-secondary)]"
                        >
                          Kode Akses / Kata Sandi *
                        </label>
                        <div className="relative">
                          <input
                            id="superadmin-pass"
                            type={showSuperadminPassword ? 'text' : 'password'}
                            required
                            value={passwordInput}
                            onChange={(e) => setPasswordInput(e.target.value)}
                            placeholder="••••••••"
                            className="w-full h-11 px-3.5 pr-11 text-sm bg-[var(--color-card)] text-[var(--color-primary)] border border-[var(--color-strong)] focus:border-[var(--color-accent)]"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setShowSuperadminPassword((v) => !v)
                            }
                            aria-label={
                              showSuperadminPassword
                                ? 'Sembunyikan kata sandi'
                                : 'Lihat kata sandi'
                            }
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[var(--color-muted)] hover:text-[var(--color-primary)] cursor-pointer"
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
                        className="atelier-btn-obsidian w-full h-12 px-5 inline-flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.12em] cursor-pointer"
                      >
                        <span>Masuk ke Panel Superadmin</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </form>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
