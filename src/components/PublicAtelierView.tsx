import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Lock,
  Menu,
  X
} from 'lucide-react';
import {
  ClassSchedule,
  HERO_IMAGE_PATH,
  LEVEL_1_MATERI_TABLE,
  LEVEL_2_MATERI_TABLE,
  ProgramTrack,
  RegistrationRecord,
  TURATS_IMAGE_PATH,
  isProgramHasAnyOpenSchedule,
  isScheduleRegistrationOpen
} from '../data/arabicAcademyData';
import { BrandLogo } from './BrandLogo';
import { ThemeToggle } from './ThemeToggle';
import { RegistrationWorkspace } from './RegistrationWorkspace';
import { SuperAdminPanel } from './SuperAdminPanel';
import { CpanelDbConfig } from '../utils/cpanelSqlGenerator';
import type { User } from '../firebase';
import type { PageRoute } from '../App';

interface PublicAtelierViewProps {
  activePage: PageRoute;
  navigateToPage: (page: PageRoute) => void;
  programs: ProgramTrack[];
  filteredPrograms: ProgramTrack[];
  schedules: ClassSchedule[];
  openSchedules: ClassSchedule[];
  filteredSchedules: ClassSchedule[];
  activeRegistrations: RegistrationRecord[];
  programCategoryFilter: 'all' | 'nahwu' | 'shorof';
  setProgramCategoryFilter: (f: 'all' | 'nahwu' | 'shorof') => void;
  scheduleLevelFilter: 'all' | 'lv1' | 'lv2' | 'lv3-4';
  setScheduleLevelFilter: (f: 'all' | 'lv1' | 'lv2' | 'lv3-4') => void;
  expandedSyllabusProgramId: string;
  setExpandedSyllabusProgramId: (id: string) => void;
  selectedProgramId: string;
  setSelectedProgramId: (id: string) => void;
  selectedScheduleId: string;
  setSelectedScheduleId: (id: string) => void;
  brokenImages: Record<string, boolean>;
  setBrokenImages: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  handleChooseProgram: (programId: string) => void;
  handleChooseSchedule: (scheduleId: string, programId: string) => void;
  handleAddRegistration: (newRecord: RegistrationRecord) => Promise<void>;
  currentUser: User | null;
  isSuperAdmin: boolean;
  authLoading: boolean;
  handleLoginGoogle: () => Promise<void>;
  handleLogout: () => Promise<void>;
  handleSaveProgram: (prog: ProgramTrack) => Promise<void>;
  handleSaveSchedule: (sch: ClassSchedule) => Promise<void>;
  handleDeleteSchedule: (scheduleId: string) => Promise<void>;
  handleSaveRegistration: (record: RegistrationRecord) => Promise<void>;
  handleDeleteRegistration: (registrationNumber: string) => Promise<void>;
  handleSeedDefaults: () => Promise<void>;
  cpanelConfig: CpanelDbConfig;
  handleSaveCpanelConfig: (newCfg: CpanelDbConfig) => void;
}

const NAV_ITEMS: { id: PageRoute; label: string }[] = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'kurikulum', label: 'Kurikulum 1–4' },
  { id: 'jadwal', label: 'Jadwal Malam' },
  { id: 'pendaftaran', label: 'Pendaftaran' }
];

export const PublicAtelierView: React.FC<PublicAtelierViewProps> = ({
  activePage,
  navigateToPage,
  programs,
  filteredPrograms,
  schedules,
  openSchedules,
  filteredSchedules,
  activeRegistrations,
  programCategoryFilter,
  setProgramCategoryFilter,
  scheduleLevelFilter,
  setScheduleLevelFilter,
  expandedSyllabusProgramId,
  setExpandedSyllabusProgramId,
  selectedProgramId,
  setSelectedProgramId,
  selectedScheduleId,
  setSelectedScheduleId,
  brokenImages,
  setBrokenImages,
  handleChooseProgram,
  handleChooseSchedule,
  handleAddRegistration,
  currentUser,
  isSuperAdmin,
  authLoading,
  handleLoginGoogle,
  handleLogout,
  handleSaveProgram,
  handleSaveSchedule,
  handleDeleteSchedule,
  handleSaveRegistration,
  handleDeleteRegistration,
  handleSeedDefaults,
  cpanelConfig,
  handleSaveCpanelConfig
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (page: PageRoute) => {
    setMobileMenuOpen(false);
    navigateToPage(page);
  };

  const hasAnyOpen = programs.some((p) =>
    isProgramHasAnyOpenSchedule(p, schedules)
  );

  const metaBreadcrumb =
    activePage === 'beranda'
      ? 'PROGRAM BAHASA ARAB KLASIK  ·  KELAS MALAM ONLINE'
      : activePage === 'kurikulum'
      ? 'TADRIBUL LUGHAH  /  KURIKULUM LEVEL 1–4'
      : activePage === 'jadwal'
      ? 'TADRIBUL LUGHAH  /  JADWAL MALAM 20.00–22.00 WIB'
      : activePage === 'pendaftaran'
      ? 'TADRIBUL LUGHAH  /  PENDAFTARAN ANGKATAN'
      : 'TADRIBUL LUGHAH  /  AKSES SUPERADMIN';

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[var(--color-canvas)] text-[var(--color-primary)] overflow-x-clip">
      {/* =====================================================================
          DESKTOP FIXED LEFT ARCHITECTURAL INDEX RAIL (Sharjah Atelier 236px)
         ===================================================================== */}
      <aside
        aria-label="Indeks Navigasi Tadribul Lughah"
        className="hidden lg:flex flex-col shrink-0 w-[236px] sticky top-0 h-screen bg-[var(--color-rail)] border-r border-[var(--color-rule)] z-30"
      >
        {/* Brand Block */}
        <div className="px-7 py-8 border-b border-[var(--color-rule)]">
          <a
            href="#/beranda"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('beranda');
            }}
            className="block"
          >
            <BrandLogo
              stacked
              size="md"
              arabicSubtitle="تدريب اللغة العربية"
            />
          </a>
        </div>

        {/* Architectural Index Navigation */}
        <nav className="flex-1 overflow-y-auto px-7 py-8 space-y-5">
          {NAV_ITEMS.map((item) => {
            const isCurrent = activePage === item.id;
            return (
              <a
                key={item.id}
                href={`#/${item.id}`}
                aria-current={isCurrent ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
                className={`group flex items-center gap-3 text-[15px] leading-snug transition-colors ${
                  isCurrent
                    ? 'text-[var(--color-primary)] font-bold'
                    : 'text-[var(--color-secondary)] font-medium hover:text-[var(--color-primary)]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`w-2 h-2 shrink-0 transition-colors ${
                    isCurrent
                      ? 'bg-[var(--color-accent)]'
                      : 'bg-transparent group-hover:bg-[var(--color-strong)]'
                  }`}
                />
                <span>{item.label}</span>
              </a>
            );
          })}

          <div className="pt-4 mt-4 border-t border-[var(--color-rule)] space-y-4">
            <a
              href="./mutolaah.html"
              className="group flex items-center justify-between text-[14px] font-medium text-[var(--color-secondary)] hover:text-[var(--color-accent)] transition-colors pl-5"
            >
              <span>Ruang Muthola&apos;ah</span>
              <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" />
            </a>
          </div>
        </nav>

        {/* Bottom Pinned Schedule Stamp + Portal Pelajar CTA */}
        <div className="px-7 py-6 border-t border-[var(--color-rule)] space-y-4">
          <div className="space-y-0.5 text-[11px] leading-relaxed text-[var(--color-muted)]">
            <p className="font-bold uppercase tracking-[0.12em] text-[var(--color-secondary)]">
              Kelas Malam
            </p>
            <p className="tabular-nums">20.00 – 22.00 WIB</p>
          </div>
          <a
            href={isSuperAdmin ? './superadmin.html' : './login.html'}
            className="atelier-btn-obsidian w-full h-[42px] px-4 inline-flex items-center justify-between text-[13px] font-semibold tracking-wide"
          >
            <span>{isSuperAdmin ? 'Panel Superadmin' : 'Portal Pelajar'}</span>
            <ArrowUpRight className="w-4 h-4 shrink-0" />
          </a>
        </div>
      </aside>

      {/* =====================================================================
          MOBILE ARCHITECTURAL HEADER + SLIDE-OVER DRAWER
         ===================================================================== */}
      <header className="lg:hidden sticky top-0 z-30 bg-[var(--color-rail)] border-b border-[var(--color-rule)]">
        <div className="h-14 px-3.5 flex items-center justify-between gap-2">
          <a
            href="#/beranda"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('beranda');
            }}
            className="min-w-0"
          >
            <BrandLogo size="sm" />
          </a>
          <div className="flex items-center gap-1.5 shrink-0">
            <ThemeToggle variant="compact" />
            <a
              href={isSuperAdmin ? './superadmin.html' : './login.html'}
              className="atelier-btn-obsidian h-8 px-2.5 inline-flex items-center gap-1 text-[11px] font-semibold whitespace-nowrap"
            >
              <span>{isSuperAdmin ? 'Admin' : 'Portal'}</span>
              <ArrowUpRight className="w-3 h-3" />
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Buka menu navigasi"
              className="w-8 h-8 border border-[var(--color-rule)] bg-[var(--color-card)] text-[var(--color-primary)] inline-flex items-center justify-center cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" />
              ) : (
                <Menu className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Quick Index Bar (All 5 items fit cleanly on 375px with zero overflow) */}
        <div className="border-t border-[var(--color-rule)] bg-[var(--color-canvas)] px-3.5 flex items-center justify-between gap-2.5 overflow-x-auto no-scrollbar">
          {[
            { id: 'beranda' as PageRoute, label: 'Beranda' },
            { id: 'kurikulum' as PageRoute, label: 'Kurikulum' },
            { id: 'jadwal' as PageRoute, label: 'Jadwal' },
            { id: 'pendaftaran' as PageRoute, label: 'Daftar' }
          ].map((item) => {
            const isCurrent = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`py-2.5 text-[11px] font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer shrink-0 ${
                  isCurrent
                    ? 'border-[var(--color-accent)] text-[var(--color-primary)]'
                    : 'border-transparent text-[var(--color-muted)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <a
            href="./mutolaah.html"
            className="py-2.5 text-[11px] font-semibold whitespace-nowrap text-[var(--color-accent)] inline-flex items-center gap-0.5 shrink-0"
          >
            <span>Muthola&apos;ah</span>
            <ArrowUpRight className="w-3 h-3" />
          </a>
        </div>
      </header>

      {/* Mobile Full Architectural Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-[280px] max-w-[85vw] h-full bg-[var(--color-rail)] border-r border-[var(--color-rule)] flex flex-col justify-between p-6">
            <div className="space-y-8">
              <div className="flex items-start justify-between">
                <BrandLogo
                  stacked
                  size="sm"
                  arabicSubtitle="تدريب اللغة العربية"
                />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Tutup menu"
                  className="w-8 h-8 border border-[var(--color-rule)] inline-flex items-center justify-center text-[var(--color-primary)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <nav className="space-y-4">
                {NAV_ITEMS.map((item) => {
                  const isCurrent = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavClick(item.id)}
                      className={`w-full flex items-center gap-3 text-left text-base cursor-pointer ${
                        isCurrent
                          ? 'font-bold text-[var(--color-primary)]'
                          : 'font-medium text-[var(--color-secondary)]'
                      }`}
                    >
                      <span
                        className={`w-2 h-2 shrink-0 ${
                          isCurrent ? 'bg-[var(--color-accent)]' : 'bg-transparent'
                        }`}
                      />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
                <a
                  href="./mutolaah.html"
                  className="flex items-center justify-between pl-5 pt-3 border-t border-[var(--color-rule)] text-sm font-semibold text-[var(--color-accent)]"
                >
                  <span>Ruang Muthola&apos;ah</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </nav>
            </div>
            <div className="space-y-3 pt-6 border-t border-[var(--color-rule)]">
              <ThemeToggle variant="sidebar" />
              <a
                href={isSuperAdmin ? './superadmin.html' : './login.html'}
                className="atelier-btn-obsidian w-full h-11 px-4 inline-flex items-center justify-between text-xs font-semibold"
              >
                <span>{isSuperAdmin ? 'Panel Superadmin' : 'Portal Pelajar'}</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MAIN ARCHITECTURAL CONTENT COLUMN
         ===================================================================== */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Desktop Meta Bar */}
        <div className="hidden lg:flex items-center justify-between h-[60px] px-10 xl:px-12 border-b border-[var(--color-rule)] bg-[var(--color-canvas)]">
          <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[var(--color-accent)]">
            {metaBreadcrumb}
          </p>
          <div className="flex items-center gap-4">
            <ThemeToggle variant="text" />
            {activePage !== 'pendaftaran' && (
              <button
                type="button"
                onClick={() => handleNavClick('pendaftaran')}
                className="atelier-btn-accent h-8 px-4 text-xs font-semibold tracking-wide cursor-pointer"
              >
                Daftar Program
              </button>
            )}
          </div>
        </div>

        <main className="flex-1">
          {/* =================================================================
              HALAMAN 1: BERANDA — SHARJAH ATELIER SWISS-ARABIC ARCHITECTURE
             ================================================================= */}
          {activePage === 'beranda' && (
            <>
              {/* Band 1: Monumental Asymmetric Typographic Hero */}
              <section className="px-5 sm:px-8 lg:px-10 xl:px-12 py-10 sm:py-12 lg:py-14 bg-[var(--color-canvas)]">
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 xl:gap-10 items-start">
                  {/* Left 7 cols: Tight Swiss Grotesque Headline + Crisp Rectangular CTAs */}
                  <div className="xl:col-span-7 space-y-7">
                    <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-[56px] xl:text-[62px] tracking-[-0.03em] leading-[1.05] text-[var(--color-primary)]">
                      Struktur Kaidah
                      <br />
                      Nahwu &amp; Shorof.
                    </h1>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleNavClick('pendaftaran')}
                        className="atelier-btn-accent h-[46px] px-6 inline-flex items-center gap-3 text-[13px] font-semibold tracking-wide cursor-pointer"
                      >
                        <span>
                          {programs[0] &&
                          !isProgramHasAnyOpenSchedule(programs[0], schedules)
                            ? hasAnyOpen
                              ? 'Pilih Level Tersedia'
                              : 'Pendaftaran Ditutup'
                            : 'Daftar Angkatan Baru'}
                        </span>
                        <ArrowRight className="w-4 h-4 shrink-0" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleNavClick('kurikulum')}
                        className="atelier-btn-outline h-[46px] px-6 inline-flex items-center gap-2 text-[13px] font-semibold tracking-wide cursor-pointer"
                      >
                        <span>Eksplorasi Kurikulum</span>
                      </button>
                    </div>
                  </div>

                  {/* Right 5 cols: Monumental Readex Pro Arabic Title + Editorial Standfirst */}
                  <div className="xl:col-span-5 xl:pt-1 space-y-4">
                    <p
                      dir="rtl"
                      className="font-arabic-ui text-2xl sm:text-3xl lg:text-[32px] font-semibold text-[var(--color-ochre-display)] text-right xl:text-right leading-snug"
                    >
                      تَدْرِيبُ اللُّغَةِ العَرَبِيَّةِ
                    </p>
                    <p className="text-sm sm:text-[15px] text-[var(--color-secondary)] leading-[1.65]">
                      Program pembelajaran bahasa Arab intensif khusus{' '}
                      <strong className="font-semibold text-[var(--color-primary)]">
                        malam hari pukul 20.00–22.00 WIB
                      </strong>
                      . Menuntaskan kaidah kalimat pada{' '}
                      <strong className="font-semibold text-[var(--color-primary)]">
                        Level 1–3 Ilmu Nahwu
                      </strong>{' '}
                      dan perubahan bentuk kata pada{' '}
                      <strong className="font-semibold text-[var(--color-primary)]">
                        Level 4 Ilmu Shorof
                      </strong>{' '}
                      melalui kelas live, modul digital, dan ruang Muthola&apos;ah.
                    </p>
                  </div>
                </div>
              </section>

              {/* Band 2: Full-Bleed Architectural Library Photography (0px sharp crop) */}
              <section className="border-t border-[var(--color-rule)] bg-[var(--color-obsidian)]">
                <div className="w-full h-[220px] sm:h-[300px] lg:h-[360px] overflow-hidden">
                  <img
                    src={HERO_IMAGE_PATH}
                    alt="Ruang Perpustakaan dan Kajian Bahasa Arab Tadribul Lughah"
                    fetchPriority="high"
                    decoding="async"
                    className="w-full h-full object-cover object-center block"
                  />
                </div>

                {/* Band 3: Flush Obsidian 4-Cell Institutional Data Strip */}
                <div className="atelier-obsidian grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 xl:divide-x divide-white/10 border-t border-white/10">
                  <div className="px-5 lg:px-6 py-4 sm:py-5 space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-on-obsidian-muted)]">
                      Jadwal Malam
                    </p>
                    <p className="text-[13px] font-semibold text-white tabular-nums">
                      20.00–22.00 WIB · Zoom
                    </p>
                  </div>

                  <div className="px-5 lg:px-6 py-4 sm:py-5 space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-on-obsidian-muted)]">
                      Struktur Program
                    </p>
                    <p className="text-[13px] font-semibold text-white">
                      Lv 1–3 Nahwu · Lv 4 Shorof
                    </p>
                  </div>

                  <div className="px-5 lg:px-6 py-4 sm:py-5 space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-on-obsidian-muted)]">
                      Fasilitas Belajar
                    </p>
                    <p className="text-[13px] font-semibold text-white">
                      PDF · Audio · Ujian Pekanan
                    </p>
                  </div>

                  <div className="px-5 lg:px-6 py-4 sm:py-5 space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#DFBE7D]">
                      Muthola&apos;ah Adaptif
                    </p>
                    <p className="text-[13px] font-semibold text-white tabular-nums">
                      Harokat 100% · 50% · 0%
                    </p>
                  </div>
                </div>
              </section>

              {/* Band 4: Spacious 2x2 Architectural Curriculum Matrix (Zero cramped 257px columns) */}
              <section
                aria-label="Matriks Empat Level Kurikulum"
                className="bg-[var(--color-card)] border-b border-[var(--color-rule)]"
              >
                <div className="grid grid-cols-1 md:grid-cols-2">
                  {programs.slice(0, 4).map((prog, idx) => {
                    const isHighlighted =
                      prog.levelNumber === 1 || prog.category === 'shorof';
                    const isOpen = isProgramHasAnyOpenSchedule(prog, schedules);
                    return (
                      <article
                        key={prog.id}
                        className={`p-6 sm:p-8 lg:p-9 flex flex-col justify-between gap-6 border-[var(--color-rule)] hover:bg-[var(--color-canvas)] transition-colors ${
                          idx % 2 === 0 ? 'md:border-r' : ''
                        } ${idx < 3 ? 'border-b' : ''} ${
                          idx === 2 ? 'md:border-b-0' : ''
                        }`}
                      >
                        <div className="space-y-3.5 min-w-0">
                          <div className="flex items-center justify-between gap-3">
                            <p
                              className={`text-[11px] font-bold uppercase tracking-[0.1em] tabular-nums ${
                                isHighlighted
                                  ? 'text-[var(--color-accent)]'
                                  : 'text-[var(--color-navy)]'
                              }`}
                            >
                              LEVEL 0{prog.levelNumber} ·{' '}
                              {prog.category === 'shorof'
                                ? 'ILMU SHOROF'
                                : prog.levelNumber === 1
                                ? 'NAHWU DASAR'
                                : prog.levelNumber === 2
                                ? 'NAHWU MENENGAH'
                                : 'NAHWU LANJUTAN'}
                            </p>
                            <span className="text-[11px] font-semibold text-[var(--color-muted)] shrink-0">
                              {prog.angkatan || 'Angkatan 1'}
                            </span>
                          </div>

                          <h2 className="font-display font-bold text-xl lg:text-[22px] tracking-[-0.02em] leading-[1.25] text-[var(--color-primary)]">
                            {prog.title}
                          </h2>

                          <p
                            dir="rtl"
                            lang="ar"
                            className="font-arabic text-lg font-bold text-[var(--color-primary)] text-right leading-[1.85] break-words"
                          >
                            {prog.arabicTitle}
                          </p>

                          <p className="text-xs sm:text-[13px] text-[var(--color-secondary)] leading-relaxed line-clamp-2">
                            {prog.summary}
                          </p>
                        </div>

                        <div className="pt-4 border-t border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-3">
                          <div className="text-xs text-[var(--color-secondary)] tabular-nums">
                            <span className="font-semibold text-[var(--color-primary)]">
                              {prog.scheduleDays}
                            </span>{' '}
                            <span>· {prog.scheduleTime}</span>
                          </div>

                          {!isOpen ? (
                            <span className="inline-block text-xs font-semibold text-[var(--color-danger)]">
                              Pendaftaran Ditutup (OFF)
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleChooseProgram(prog.id)}
                              className="inline-flex items-center gap-2 text-[13px] font-bold text-[var(--color-accent)] hover:underline underline-offset-4 transition-colors cursor-pointer"
                            >
                              <span>Daftar Level {prog.levelNumber}</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>

              {/* Band 5: Editorial Split Showcase — Classical Kitab & Ruang Muthola'ah */}
              <section className="grid grid-cols-1 lg:grid-cols-12 border-b border-[var(--color-rule)] bg-[var(--color-canvas)]">
                {/* Left 5 cols: True Full-Height Classical Kitab Photo (Zero dark gap above) */}
                <div className="relative overflow-hidden lg:col-span-5 lg:border-r border-[var(--color-rule)] bg-[var(--color-obsidian)] min-h-[260px] sm:min-h-[320px] lg:min-h-[440px]">
                  <img
                    src={TURATS_IMAGE_PATH}
                    alt="Manuskrip dan Kitab Klasik Qawaid al-Lughah al-Arabiyyah"
                    decoding="async"
                    className="w-full h-[260px] sm:h-[320px] lg:h-full lg:absolute lg:inset-0 object-cover object-center block"
                  />
                </div>

                {/* Right 7 cols: Muthola'ah + Student Portal Editorial Feature */}
                <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-between gap-8">
                  <div className="space-y-4">
                    <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[var(--color-accent)]">
                      Ruang Belajar Digital · Muthola&apos;ah &amp; Portal
                    </p>
                    <h2 className="font-display font-bold text-2xl sm:text-3xl lg:text-[34px] tracking-[-0.025em] leading-[1.15] text-[var(--color-primary)]">
                      Latih Membaca Teks Arab dari Berharokat Penuh hingga Kitab
                      Gundul.
                    </h2>
                    <p className="text-sm sm:text-[15px] text-[var(--color-secondary)] leading-relaxed max-w-2xl">
                      Peserta terdaftar memperoleh akses langsung ke Portal
                      Pelajar: modul PDF pekanan, audio muraja&apos;ah, absensi
                      kehadiran, ujian pekanan, serta ruang Muthola&apos;ah
                      interaktif untuk menyembunyikan harokat secara bertahap.
                    </p>
                  </div>

                  {/* Authentic Amiri Reading Swatch */}
                  <div className="border border-[var(--color-rule)] bg-[var(--color-elevated)] px-6 py-5">
                    <div className="flex items-center justify-between gap-4 pb-3 mb-3 border-b border-[var(--color-rule)] text-[11px] font-semibold text-[var(--color-muted)] uppercase tracking-[0.12em]">
                      <span>Cuplikan Teks Muthola&apos;ah Level 1</span>
                      <span className="text-[var(--color-accent)] tabular-nums">
                        Harokat 100% · 50% · 0%
                      </span>
                    </div>
                    <p
                      dir="rtl"
                      className="font-arabic text-2xl sm:text-3xl text-[var(--color-primary)] text-right leading-[2]"
                    >
                      الكِتَابُ جَدِيدٌ وَالقَلَمُ قَدِيمٌ، البَيْتُ قَرِيبٌ
                      وَالمَسْجِدُ بَعِيدٌ.
                    </p>
                  </div>

                  {/* Direct Architectural Links */}
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href="./mutolaah.html"
                      className="atelier-btn-obsidian h-[44px] px-6 inline-flex items-center gap-2.5 text-[13px] font-semibold"
                    >
                      <span>Buka Ruang Muthola&apos;ah</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                    <a
                      href={isSuperAdmin ? './superadmin.html' : './login.html'}
                      className="atelier-btn-outline h-[44px] px-6 inline-flex items-center gap-2 text-[13px] font-semibold"
                    >
                      <span>
                        {isSuperAdmin
                          ? 'Panel Superadmin'
                          : 'Masuk Portal Pelajar'}
                      </span>
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleNavClick('jadwal')}
                      className="h-[44px] px-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--color-secondary)] hover:text-[var(--color-accent)] transition-colors cursor-pointer"
                    >
                      <span>Cek Jadwal Malam</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </section>
            </>
          )}

          {/* =================================================================
              HALAMAN 2: KURIKULUM 1–4 — ARCHITECTURAL SYLLABUS LEDGER
             ================================================================= */}
          {activePage === 'kurikulum' && (
            <section className="bg-[var(--color-canvas)]">
              {/* Page Header Band */}
              <div className="px-5 sm:px-8 lg:px-10 xl:px-12 py-10 border-b border-[var(--color-rule)] flex flex-col xl:flex-row xl:items-end justify-between gap-6">
                <div className="space-y-3 max-w-2xl">
                  <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[var(--color-accent)]">
                    Struktur Akademik Berjenjang
                  </p>
                  <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-[42px] tracking-[-0.025em] leading-[1.1] text-[var(--color-primary)]">
                    Kurikulum Level 1–3 Ilmu Nahwu &amp; Level 4 Ilmu Shorof.
                  </h1>
                  <p className="text-sm sm:text-[15px] text-[var(--color-secondary)] leading-relaxed">
                    Seluruh pertemuan berlangsung daring malam hari pukul{' '}
                    <strong className="text-[var(--color-primary)]">
                      20.00–22.00 WIB
                    </strong>
                    . Rincian biaya pendidikan dan skema cicilan tersedia pada
                    halaman pendaftaran.
                  </p>
                </div>

                {/* Sharp 0px Filter Strip */}
                <div
                  role="tablist"
                  aria-label="Filter kategori kurikulum"
                  className="grid grid-cols-3 sm:inline-flex sm:flex-nowrap border border-[var(--color-rule)] bg-[var(--color-card)] w-full sm:w-auto self-start xl:self-auto shrink-0"
                >
                  {[
                    { id: 'all', label: 'Semua (1–4)' },
                    { id: 'nahwu', label: 'Nahwu 1–3' },
                    { id: 'shorof', label: 'Shorof 4' }
                  ].map((tab, idx) => (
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
                      className={`px-3 sm:px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer text-center ${
                        idx > 0 ? 'border-l border-[var(--color-rule)]' : ''
                      } ${
                        programCategoryFilter === tab.id
                          ? 'atelier-btn-accent'
                          : 'text-[var(--color-secondary)] hover:text-[var(--color-primary)] hover:bg-[var(--color-elevated)]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Seamless Full-Width Architectural Rows */}
              <div className="divide-y divide-[var(--color-rule)] bg-[var(--color-card)]">
                {filteredPrograms.map((prog) => {
                  const isExpanded = expandedSyllabusProgramId === prog.id;
                  const isOpen = isProgramHasAnyOpenSchedule(prog, schedules);

                  return (
                    <article
                      key={prog.id}
                      className="grid grid-cols-1 xl:grid-cols-12"
                    >
                      {/* Left Column (4 cols): Level Index + Photo/Monograph Plate + Quick Facts */}
                      <div className="xl:col-span-4 xl:border-r border-[var(--color-rule)] p-6 sm:p-8 lg:p-10 bg-[var(--color-canvas)] flex flex-col gap-6">
                        <div className="space-y-4">
                          <div className="flex items-baseline justify-between gap-3">
                            <span className="font-display font-bold text-4xl tracking-[-0.04em] text-[var(--color-accent)] tabular-nums">
                              0{prog.levelNumber}
                            </span>
                            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-muted)]">
                              {prog.categoryLabel}
                            </span>
                          </div>

                          <p
                            dir="rtl"
                            lang="ar"
                            className="font-arabic text-lg sm:text-xl font-bold text-[var(--color-primary)] text-right leading-[1.85] break-words"
                          >
                            {prog.arabicTitle}
                          </p>

                          {prog.image && !brokenImages[prog.id] ? (
                            <div className="w-full h-44 overflow-hidden border border-[var(--color-rule)] bg-[var(--color-obsidian)]">
                              <img
                                src={prog.image}
                                alt={prog.title}
                                loading="lazy"
                                decoding="async"
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setBrokenImages((prev) => ({
                                    ...prev,
                                    [prog.id]: true
                                  }))
                                }
                                className="w-full h-full object-cover block"
                              />
                            </div>
                          ) : (
                            <div className="w-full p-5 border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-navy)] bg-[var(--color-card)] space-y-2.5">
                              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-accent)]">
                                MONOGRAF KITAB · {prog.code}
                              </p>
                              <p className="text-xs font-semibold text-[var(--color-primary)] leading-snug">
                                {prog.kitabReference}
                              </p>
                              <p className="text-[11px] text-[var(--color-muted)] tabular-nums">
                                {prog.durationWeeks} Pekan · {prog.sessionsCount} Sesi Interaktif ({prog.sessionMinutes} Menit)
                              </p>
                            </div>
                          )}
                        </div>

                        <dl className="divide-y divide-[var(--color-rule)] border-t border-[var(--color-rule)] text-xs mt-auto">
                          <div className="py-2.5 flex justify-between gap-3">
                            <dt className="text-[var(--color-muted)]">
                              Angkatan
                            </dt>
                            <dd className="font-semibold text-[var(--color-primary)]">
                              {prog.angkatan || 'Angkatan 1'}
                            </dd>
                          </div>
                          <div className="py-2.5 flex justify-between gap-3">
                            <dt className="text-[var(--color-muted)] shrink-0">
                              Jadwal Malam
                            </dt>
                            <dd className="font-semibold text-[var(--color-primary)] tabular-nums text-right whitespace-nowrap">
                              {prog.scheduleDays} · {prog.scheduleTime}
                            </dd>
                          </div>
                          <div className="py-2.5 flex justify-between gap-3">
                            <dt className="text-[var(--color-muted)]">
                              Pertemuan
                            </dt>
                            <dd className="font-semibold text-[var(--color-primary)] tabular-nums">
                              {prog.sessionsCount} Sesi Daring
                            </dd>
                          </div>
                        </dl>
                      </div>

                      {/* Right Column (8 cols): Full Details + Expandable Syllabus Table + CTA */}
                      <div className="xl:col-span-8 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
                        <div className="space-y-5">
                          <h2 className="font-display font-bold text-2xl sm:text-[26px] tracking-[-0.02em] text-[var(--color-primary)]">
                            {prog.title}
                          </h2>

                          <p className="text-sm sm:text-[15px] text-[var(--color-secondary)] leading-relaxed">
                            {prog.summary}
                          </p>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4 border-t border-[var(--color-rule)] text-xs">
                            <div className="space-y-1">
                              <p className="font-bold uppercase tracking-[0.12em] text-[var(--color-muted)]">
                                Sasaran Peserta
                              </p>
                              <p className="text-[var(--color-primary)] leading-relaxed">
                                {prog.levelRecommendation}
                              </p>
                            </div>
                            <div className="space-y-1">
                              <p className="font-bold uppercase tracking-[0.12em] text-[var(--color-muted)]">
                                Modul Pegangan
                              </p>
                              <p className="text-[var(--color-primary)] leading-relaxed">
                                {prog.kitabReference}
                              </p>
                            </div>
                            <div className="space-y-1">
                              <p className="font-bold uppercase tracking-[0.12em] text-[var(--color-muted)]">
                                Target Capaian
                              </p>
                              <p className="text-[var(--color-primary)] leading-relaxed">
                                {prog.targetOutcome}
                              </p>
                            </div>
                          </div>

                          {/* Syllabus Accordion */}
                          <div className="pt-2">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedSyllabusProgramId(
                                  isExpanded ? '' : prog.id
                                )
                              }
                              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.1em] text-[var(--color-accent)] hover:underline underline-offset-4 cursor-pointer"
                            >
                              <span>
                                {isExpanded
                                  ? 'Tutup Rincian Silabus'
                                  : `Buka Silabus (${
                                      prog.levelNumber === 1
                                        ? `${LEVEL_1_MATERI_TABLE.length} Materi Pekanan`
                                        : prog.levelNumber === 2
                                          ? `${LEVEL_2_MATERI_TABLE.length} Materi Pekanan`
                                          : `${prog.modules.length} Tahap`
                                    })`}
                              </span>
                              {isExpanded ? (
                                <ChevronUp className="w-4 h-4" />
                              ) : (
                                <ChevronDown className="w-4 h-4" />
                              )}
                            </button>

                            {isExpanded && (
                              <div className="mt-4 border border-[var(--color-rule)]">
                                {prog.levelNumber === 1 || prog.levelNumber === 2 ? (
                                  <div className="overflow-x-auto max-h-[380px] overflow-y-auto">
                                    <table className="w-full text-left border-collapse text-[11px] sm:text-xs">
                                      <thead className="sticky top-0 bg-[var(--color-elevated)] border-b border-[var(--color-rule)] text-[11px] font-bold text-[var(--color-muted)] uppercase tracking-[0.1em]">
                                        <tr>
                                          <th className="hidden sm:table-cell py-3 pl-4 pr-2 w-12">
                                            No
                                          </th>
                                          <th className="py-3 pl-3 sm:pl-3 pr-2 w-20 sm:w-24">
                                            Pekan
                                          </th>
                                          <th className="py-3 px-2 sm:px-3">
                                            Materi Level {prog.levelNumber}
                                          </th>
                                          <th className="py-3 pl-2 pr-3 sm:pr-4 text-right">
                                            Kaidah
                                          </th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-[var(--color-rule)] bg-[var(--color-card)]">
                                        {(prog.levelNumber === 1
                                          ? LEVEL_1_MATERI_TABLE
                                          : LEVEL_2_MATERI_TABLE
                                        ).map((row) => (
                                          <tr
                                            key={row.code}
                                            className="hover:bg-[var(--color-canvas)] transition-colors"
                                          >
                                            <td className="hidden sm:table-cell py-2.5 pl-4 pr-2 tabular-nums font-semibold text-[var(--color-muted)]">
                                              {row.no}
                                            </td>
                                            <td className="py-2.5 pl-3 pr-2 tabular-nums font-semibold text-[var(--color-accent)] whitespace-nowrap">
                                              {row.pekan}
                                            </td>
                                            <td className="py-2.5 px-2 sm:px-3 font-medium text-[var(--color-primary)]">
                                              {row.title}
                                            </td>
                                            <td
                                              dir="rtl"
                                              className="py-2.5 pl-2 pr-3 sm:pr-4 font-arabic text-sm sm:text-base text-[var(--color-primary)] text-right"
                                            >
                                              {row.arabicTerm}
                                            </td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                ) : (
                                  <div className="divide-y divide-[var(--color-rule)] bg-[var(--color-card)]">
                                    {prog.modules.map((mod) => (
                                      <div
                                        key={mod.weekRange}
                                        className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                                      >
                                        <div>
                                          <span className="font-bold text-[var(--color-accent)] tabular-nums">
                                            {mod.weekRange}
                                          </span>{' '}
                                          <span className="text-[var(--color-muted)]">
                                            —
                                          </span>{' '}
                                          <span className="font-semibold text-[var(--color-primary)]">
                                            {mod.topic}
                                          </span>
                                          <p className="text-[var(--color-secondary)] mt-0.5">
                                            {mod.outcome}
                                          </p>
                                        </div>
                                        <span
                                          dir="rtl"
                                          className="font-arabic text-lg text-[var(--color-primary)] shrink-0"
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

                        {/* Action Bar */}
                        <div className="pt-5 border-t border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-4">
                          <p className="text-xs text-[var(--color-muted)]">
                            Rincian biaya pendidikan &amp; opsi cicilan tampil
                            pada halaman pendaftaran.
                          </p>
                          {!isOpen ? (
                            <span className="px-4 py-2.5 text-xs font-semibold bg-[var(--color-danger-soft)] text-[var(--color-danger)] border border-[var(--color-danger)]/30">
                              Pendaftaran Ditutup (OFF)
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleChooseProgram(prog.id)}
                              className="atelier-btn-obsidian h-[42px] px-5 inline-flex items-center gap-2 text-xs font-semibold cursor-pointer"
                            >
                              <span>Daftar Level {prog.levelNumber}</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Cross-Page Footer Bar */}
              <div className="px-5 sm:px-8 lg:px-10 xl:px-12 py-8 border-t border-[var(--color-rule)] bg-[var(--color-canvas)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-display font-bold text-lg text-[var(--color-primary)]">
                    Periksa hari kelas, pengajar, dan sisa kuota kursi aktif.
                  </h3>
                  <p className="text-xs text-[var(--color-secondary)] mt-0.5">
                    Lanjutkan ke matriks Jadwal Kelas Malam Online (20.00–22.00
                    WIB).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleNavClick('jadwal')}
                  className="atelier-btn-accent h-[42px] px-5 inline-flex items-center gap-2 text-xs font-semibold shrink-0 cursor-pointer"
                >
                  <span>Buka Jadwal Malam</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </section>
          )}

          {/* =================================================================
              HALAMAN 3: JADWAL KELAS MALAM — ARCHITECTURAL SCHEDULE LEDGER
             ================================================================= */}
          {activePage === 'jadwal' && (
            <section className="bg-[var(--color-canvas)]">
              <div className="px-5 sm:px-8 lg:px-10 xl:px-12 py-10 border-b border-[var(--color-rule)] flex flex-col xl:flex-row xl:items-end justify-between gap-6">
                <div className="space-y-3 max-w-2xl">
                  <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[var(--color-accent)]">
                    Matriks Kelas Daring Malam
                  </p>
                  <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-[42px] tracking-[-0.025em] leading-[1.1] text-[var(--color-primary)]">
                    Jadwal Perkuliahan (20.00 – 22.00 WIB).
                  </h1>
                  <p className="text-sm sm:text-[15px] text-[var(--color-secondary)] leading-relaxed">
                    Seluruh kelas berlangsung live via Zoom pukul 20.00–22.00
                    WIB. Level 1 setiap{' '}
                    <strong className="text-[var(--color-primary)]">
                      {programs[0]?.scheduleDays || 'Kamis & Jumat'}
                    </strong>
                    , Level 2 setiap{' '}
                    <strong className="text-[var(--color-primary)]">
                      {programs[1]?.scheduleDays || 'Selasa & Rabu'}
                    </strong>
                    , serta Level 3 &amp; 4 setiap{' '}
                    <strong className="text-[var(--color-primary)]">
                      {programs[2]?.scheduleDays || 'Sabtu & Ahad'}
                    </strong>
                    .
                  </p>
                </div>

                {/* Sharp 0px Level Filter Tabs */}
                <div
                  role="tablist"
                  aria-label="Filter jadwal berdasarkan level"
                  className="grid grid-cols-2 sm:inline-flex sm:flex-nowrap border border-[var(--color-rule)] bg-[var(--color-card)] w-full sm:w-auto self-start xl:self-auto shrink-0"
                >
                  {[
                    { id: 'all', label: `Semua (${openSchedules.length})` },
                    { id: 'lv1', label: 'Level 1' },
                    { id: 'lv2', label: 'Level 2' },
                    { id: 'lv3-4', label: 'Level 3 & 4' }
                  ].map((tab, idx) => (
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
                      className={`px-3 sm:px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer text-center ${
                        idx % 2 === 1 ? 'border-l border-[var(--color-rule)]' : ''
                      } ${
                        idx >= 2
                          ? 'border-t sm:border-t-0 sm:border-l border-[var(--color-rule)]'
                          : ''
                      } ${
                        scheduleLevelFilter === tab.id
                          ? 'atelier-btn-accent'
                          : 'text-[var(--color-secondary)] hover:text-[var(--color-primary)] hover:bg-[var(--color-elevated)]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mobile Architectural Schedule Cards (< md: 0px horizontal overflow) */}
              <div className="md:hidden divide-y divide-[var(--color-rule)] bg-[var(--color-card)] border-b border-[var(--color-rule)]">
                {filteredSchedules.length === 0 ? (
                  <p className="py-10 px-5 text-center text-sm text-[var(--color-muted)]">
                    Belum ada jadwal kelas dengan pendaftaran terbuka pada
                    kategori ini.
                  </p>
                ) : (
                  filteredSchedules.map((sch) => {
                    const remainingSeats = Math.max(
                      0,
                      sch.capacity - sch.enrolled
                    );
                    const isSelected = selectedScheduleId === sch.id;
                    const isOpen = isScheduleRegistrationOpen(
                      sch,
                      programs.find((p) => p.id === sch.programId)
                    );
                    return (
                      <div
                        key={sch.id}
                        className={`p-5 space-y-4 ${
                          isSelected ? 'bg-[var(--color-accent-soft)]' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-0.5">
                            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--color-accent)] tabular-nums">
                              {sch.batchCode} · {sch.modeLabel}
                            </p>
                            <h2 className="font-display font-bold text-base text-[var(--color-primary)]">
                              {sch.programName}
                            </h2>
                            <p className="text-xs text-[var(--color-muted)]">
                              {sch.levelName} · Mulai {sch.startDate}
                            </p>
                          </div>
                        </div>

                        <dl className="grid grid-cols-2 gap-3 pt-3 border-t border-[var(--color-rule)] text-xs tabular-nums">
                          <div>
                            <dt className="text-[11px] uppercase tracking-[0.08em] text-[var(--color-muted)]">
                              Hari &amp; Jam
                            </dt>
                            <dd className="font-semibold text-[var(--color-primary)] mt-0.5">
                              {sch.days}
                            </dd>
                            <dd className="text-[var(--color-secondary)]">
                              {sch.timeWIB}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[11px] uppercase tracking-[0.08em] text-[var(--color-muted)]">
                              Kuota &amp; Pengajar
                            </dt>
                            <dd className="font-semibold text-[var(--color-primary)] mt-0.5">
                              {remainingSeats} Kursi Tersisa ({sch.enrolled}/
                              {sch.capacity})
                            </dd>
                            <dd className="text-[var(--color-secondary)] truncate">
                              {sch.instructor}
                            </dd>
                          </div>
                        </dl>

                        {!isOpen ? (
                          <span className="block text-center py-2.5 text-xs font-semibold bg-[var(--color-danger-soft)] text-[var(--color-danger)]">
                            Pendaftaran Ditutup
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              handleChooseSchedule(sch.id, sch.programId)
                            }
                            className={`w-full py-2.5 text-xs font-semibold cursor-pointer ${
                              isSelected
                                ? 'atelier-btn-accent'
                                : 'atelier-btn-obsidian'
                            }`}
                          >
                            {isSelected
                              ? 'Lanjut Daftar →'
                              : 'Pilih & Daftar →'}
                          </button>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Desktop Seamless Full-Width Schedule Table */}
              <div className="hidden md:block overflow-x-auto bg-[var(--color-card)] border-b border-[var(--color-rule)]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[var(--color-elevated)] border-b border-[var(--color-rule)] text-[11px] font-bold text-[var(--color-muted)] uppercase tracking-[0.1em]">
                      <th className="py-4 pl-5 lg:pl-8 pr-3 whitespace-nowrap">Kode Kelas</th>
                      <th className="py-4 px-3.5 whitespace-nowrap">Level &amp; Materi</th>
                      <th className="py-4 px-3.5 whitespace-nowrap">Moda &amp; Pengajar</th>
                      <th className="py-4 px-3.5 whitespace-nowrap">Hari &amp; Jam (WIB)</th>
                      <th className="py-4 px-3.5 whitespace-nowrap">Sisa Kuota</th>
                      <th className="py-4 pl-3 pr-5 lg:pr-8 text-right whitespace-nowrap">
                        Tindakan
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-rule)] text-xs">
                    {filteredSchedules.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="py-12 px-6 text-center text-sm text-[var(--color-muted)]"
                        >
                          Belum ada jadwal kelas dengan pendaftaran terbuka pada
                          kategori ini.
                        </td>
                      </tr>
                    ) : (
                      filteredSchedules.map((sch) => {
                        const remainingSeats = Math.max(
                          0,
                          sch.capacity - sch.enrolled
                        );
                        const isSelected = selectedScheduleId === sch.id;
                        const isOpen = isScheduleRegistrationOpen(
                          sch,
                          programs.find((p) => p.id === sch.programId)
                        );
                        return (
                          <tr
                            key={sch.id}
                            className={
                              isSelected
                                ? 'bg-[var(--color-accent-soft)]'
                                : 'hover:bg-[var(--color-canvas)] transition-colors'
                            }
                          >
                            <td className="py-5 pl-5 lg:pl-8 pr-3 font-bold tabular-nums text-[var(--color-primary)] whitespace-nowrap">
                              {sch.batchCode}
                            </td>
                            <td className="py-5 px-3.5">
                              <p className="font-semibold text-[13px] text-[var(--color-primary)]">
                                {sch.programName}
                              </p>
                              <p className="text-[var(--color-muted)] mt-0.5">
                                {sch.levelName} · Mulai {sch.startDate}
                              </p>
                            </td>
                            <td className="py-5 px-3.5">
                              <p className="font-semibold text-[var(--color-accent)] whitespace-nowrap">
                                {sch.modeLabel}
                              </p>
                              <p className="text-[var(--color-secondary)] mt-0.5 whitespace-nowrap">
                                {sch.instructor}
                              </p>
                            </td>
                            <td className="py-5 px-3.5 tabular-nums whitespace-nowrap">
                              <p className="font-semibold text-[var(--color-primary)]">
                                {sch.days}
                              </p>
                              <p className="text-[var(--color-muted)] mt-0.5">
                                {sch.timeWIB}
                              </p>
                            </td>
                            <td className="py-5 px-3.5 tabular-nums whitespace-nowrap">
                              <span className="font-bold text-[var(--color-primary)]">
                                {remainingSeats} Kursi Tersisa
                              </span>
                              <span className="block text-[var(--color-muted)] mt-0.5">
                                Terisi {sch.enrolled} / {sch.capacity}
                              </span>
                            </td>
                            <td className="py-5 pl-3 pr-5 lg:pr-8 text-right whitespace-nowrap">
                              {!isOpen ? (
                                <span className="inline-block px-3.5 py-2 text-xs font-semibold bg-[var(--color-danger-soft)] text-[var(--color-danger)]">
                                  Ditutup
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleChooseSchedule(sch.id, sch.programId)
                                  }
                                  className={`px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                                    isSelected
                                      ? 'atelier-btn-accent'
                                      : 'atelier-btn-obsidian'
                                  }`}
                                >
                                  {isSelected
                                    ? 'Lanjut Daftar →'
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

              {/* Seamless 3-Column Hairline Provisions Strip */}
              <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--color-rule)] bg-[var(--color-canvas)] border-b border-[var(--color-rule)]">
                <div className="p-6 lg:p-10 space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-accent)]">
                    Waktu Kondusif
                  </p>
                  <h2 className="font-display font-bold text-lg text-[var(--color-primary)]">
                    Khusus Malam Hari (20.00–22.00 WIB)
                  </h2>
                  <p className="text-xs text-[var(--color-secondary)] leading-relaxed">
                    Dirancang agar dapat diikuti oleh mahasiswa, karyawan, guru,
                    maupun umum setelah selesai beraktivitas harian.
                  </p>
                </div>

                <div className="p-6 lg:p-10 space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-accent)]">
                    Fasilitas Daring
                  </p>
                  <h2 className="font-display font-bold text-lg text-[var(--color-primary)]">
                    Live Zoom, Rekaman, &amp; Modul PDF
                  </h2>
                  <p className="text-xs text-[var(--color-secondary)] leading-relaxed">
                    Setiap sesi direkam penuh sehingga peserta yang berhalangan
                    hadir tetap dapat menyimak ulang penjelasan pengajar.
                  </p>
                </div>

                <div className="p-6 lg:p-10 space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-accent)]">
                    Biaya &amp; Cicilan
                  </p>
                  <h2 className="font-display font-bold text-lg text-[var(--color-primary)]">
                    Transparan di Formulir Pendaftaran
                  </h2>
                  <p className="text-xs text-[var(--color-secondary)] leading-relaxed">
                    Rincian biaya pendidikan dan skema pembayaran bertahap
                    ditampilkan langsung saat memilih level di halaman
                    pendaftaran.
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* =================================================================
              HALAMAN 4: FORMULIR PENDAFTARAN
             ================================================================= */}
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

          {/* =================================================================
              HALAMAN 5: SUPERADMIN GATE
             ================================================================= */}
          {activePage === 'superadmin' &&
            (isSuperAdmin ? (
              <SuperAdminPanel
                isOpen={true}
                onNavigateHome={() => handleNavClick('beranda')}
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
              <section className="px-5 sm:px-8 lg:px-12 py-16">
                <div className="max-w-lg border border-[var(--color-rule)] bg-[var(--color-card)] p-8 space-y-5">
                  <div className="space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[var(--color-danger)] inline-flex items-center gap-2">
                      <Lock className="w-3.5 h-3.5" />
                      <span>Akses Terkunci · Wajib Login Superadmin</span>
                    </p>
                    <h2 className="font-display font-bold text-2xl text-[var(--color-primary)]">
                      Otentikasi Superadmin Diperlukan
                    </h2>
                    <p className="text-xs text-[var(--color-secondary)] leading-relaxed">
                      Halaman{' '}
                      <span className="font-semibold text-[var(--color-primary)]">
                        Panel Superadmin
                      </span>{' '}
                      hanya dapat diakses oleh pengelola resmi. Silakan masuk
                      terlebih dahulu melalui halaman login.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <a
                      href="./login.html?role=superadmin"
                      className="atelier-btn-obsidian h-10 px-5 inline-flex items-center gap-2 text-xs font-semibold"
                    >
                      <span>Buka Halaman Login</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleNavClick('beranda')}
                      className="atelier-btn-outline h-10 px-4 text-xs font-semibold cursor-pointer"
                    >
                      Kembali ke Beranda
                    </button>
                  </div>
                </div>
              </section>
            ))}
        </main>

        {/* ===================================================================
            SHARJAH ATELIER MINIMAL ARCHITECTURAL FOOTER
           =================================================================== */}
        <footer className="bg-[var(--color-card)] border-t border-[var(--color-rule)] px-5 sm:px-8 lg:px-10 xl:px-12 py-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-[var(--color-rule)]">
            <div className="md:col-span-5 space-y-3">
              <BrandLogo size="sm" subtitle="Program Bahasa Arab Online" />
              <p
                dir="rtl"
                lang="ar"
                className="font-arabic-ui text-base font-medium text-[var(--color-accent)] text-left"
              >
                بَرْنَامَجُ تَدْرِيبِ اللُّغَةِ العَرَبِيَّةِ — النَّحْوُ
                وَالصَّرْفُ
              </p>
              <p className="text-xs text-[var(--color-secondary)] leading-relaxed max-w-sm">
                Kurikulum berjenjang Level 1–3 Ilmu Nahwu dan Level 4 Ilmu
                Shorof. Dilaksanakan daring setiap malam pukul 20.00–22.00 WIB.
              </p>
            </div>

            <div className="md:col-span-4 space-y-1.5 text-xs text-[var(--color-secondary)] tabular-nums">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-muted)] mb-2">
                Jadwal Kelas Malam (20.00–22.00 WIB)
              </p>
              <p>
                Level 1 (Nahwu Dasar):{' '}
                <strong className="text-[var(--color-primary)]">
                  {programs[0]?.scheduleDays || 'Kamis & Jumat'}
                </strong>
              </p>
              <p>
                Level 2 (Nahwu Menengah):{' '}
                <strong className="text-[var(--color-primary)]">
                  {programs[1]?.scheduleDays || 'Selasa & Rabu'}
                </strong>
              </p>
              <p>
                Level 3 (Nahwu) &amp; Level 4 (Shorof):{' '}
                <strong className="text-[var(--color-primary)]">
                  {programs[2]?.scheduleDays || 'Sabtu & Ahad'}
                </strong>
              </p>
              <p className="pt-2 text-[var(--color-primary)] font-medium">
                admisi@tadribullughah.or.id · WA 0812-7918-4402
              </p>
            </div>

            <div className="md:col-span-3 space-y-2 text-xs">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-muted)] mb-2">
                Indeks Halaman
              </p>
              <ul className="space-y-1.5 text-[var(--color-secondary)]">
                {NAV_ITEMS.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleNavClick(item.id)}
                      className={`hover:text-[var(--color-accent)] transition-colors cursor-pointer ${
                        activePage === item.id
                          ? 'text-[var(--color-primary)] font-semibold'
                          : ''
                      }`}
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
                <li className="pt-1">
                  <a
                    href="./mutolaah.html"
                    className="font-semibold text-[var(--color-accent)] hover:underline"
                  >
                    Ruang Muthola&apos;ah ↗
                  </a>
                </li>
                <li>
                  <a
                    href="./login.html"
                    className="font-semibold text-[var(--color-primary)] hover:text-[var(--color-accent)]"
                  >
                    Portal Pelajar / Login ↗
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-[var(--color-muted)]">
            <p>
              © {new Date().getFullYear()} Tadribul Lughah. Seluruh hak cipta
              dilindungi.
            </p>
            <p className="tabular-nums">
              Kelas Online Malam 20.00–22.00 WIB · Nahwu &amp; Shorof
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
};
