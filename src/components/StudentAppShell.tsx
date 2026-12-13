import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  BookMarked,
  BookOpen,
  BookText,
  ChevronsLeft,
  ChevronsRight,
  ClipboardCheck,
  GraduationCap,
  Home,
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { ThemeToggle } from './ThemeToggle';

export type StudentNavKey = 'portal' | 'materi' | 'ujian' | 'mutolaah' | 'tadribat';

interface StudentAppShellProps {
  activePage: StudentNavKey;
  pageTitle: string;
  pageSubtitle?: string;
  studentBadge?: string;
  headerRight?: React.ReactNode;
  sidebarExtra?: React.ReactNode;
  onLogout?: () => void;
  children: React.ReactNode;
}

const SIDEBAR_STORAGE_KEY = 'tl_sidebar_collapsed_v1';

const PRIMARY_NAV: Array<{
  key: StudentNavKey;
  label: string;
  shortLabel: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    key: 'portal',
    label: 'Dashboard Portal',
    shortLabel: 'Portal',
    href: './pelajar.html',
    icon: GraduationCap
  },
  {
    key: 'materi',
    label: 'Materi & Modul PDF',
    shortLabel: 'Materi',
    href: './materi.html',
    icon: BookOpen
  },
  {
    key: 'ujian',
    label: 'Ujian & Latihan',
    shortLabel: 'Ujian',
    href: './ujian.html',
    icon: ClipboardCheck
  },
  {
    key: 'mutolaah',
    label: "Muthola'ah",
    shortLabel: 'Mutholaah',
    href: './mutolaah.html',
    icon: BookText
  },
  {
    key: 'tadribat',
    label: 'Buku Tadribat',
    shortLabel: 'Tadribat',
    href: './tadribat.html',
    icon: BookMarked
  }
];

export const StudentAppShell: React.FC<StudentAppShellProps> = ({
  activePage,
  pageTitle,
  pageSubtitle,
  studentBadge,
  headerRight,
  sidebarExtra,
  onLogout,
  children
}) => {
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(collapsed));
    } catch {
      // ignore
    }
  }, [collapsed]);

  useEffect(() => {
    if (!drawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [drawerOpen]);

  return (
    <div className="min-h-screen flex bg-[var(--color-canvas)] text-[var(--color-primary)]">
      <a
        href="#student-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:text-xs focus:font-bold atelier-btn-accent"
      >
        Lewati ke konten utama
      </a>
      {/* Desktop Collapsible Sharjah Atelier Architectural Rail */}
      <aside
        aria-label="Navigasi Ruang Pelajar"
        className={`hidden lg:flex flex-col shrink-0 sticky top-0 h-screen bg-[var(--color-rail)] border-r border-[var(--color-rule)] transition-[width] duration-200 z-30 ${
          collapsed ? 'w-[68px]' : 'w-[236px]'
        }`}
      >
        {/* Rail Header */}
        <div
          className={`h-[72px] flex items-center gap-2 border-b border-[var(--color-rule)] ${
            collapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <a
            href="./pelajar.html"
            className="min-w-0"
            title="Portal Pelajar Tadribul Lughah"
          >
            <BrandLogo
              size="sm"
              hideWordmark={collapsed}
              subtitle={collapsed ? undefined : 'Ruang Pelajar'}
            />
          </a>
          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              title="Lipat panel navigasi"
              aria-label="Lipat panel navigasi"
              className="w-7 h-7 border border-[var(--color-rule)] flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-primary)] hover:border-[var(--color-strong)] transition-colors cursor-pointer shrink-0"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Expand Trigger when Collapsed */}
        {collapsed && (
          <div className="py-3 flex justify-center border-b border-[var(--color-rule)]">
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              title="Buka panel navigasi"
              aria-label="Buka panel navigasi"
              className="w-9 h-8 border border-[var(--color-rule)] flex items-center justify-center text-[var(--color-accent)] hover:border-[var(--color-accent)] transition-colors cursor-pointer"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Primary Learning Navigation */}
        <div className="flex-1 overflow-y-auto py-5 space-y-6">
          <div>
            {!collapsed && (
              <p className="px-5 mb-2.5 text-[11px] font-bold uppercase tracking-[0.15em] text-[var(--color-muted)]">
                Ruang Belajar
              </p>
            )}
            <nav className="space-y-0.5">
              {PRIMARY_NAV.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.key;
                return (
                  <a
                    key={item.key}
                    href={item.href}
                    title={collapsed ? item.label : undefined}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex items-center ${
                      collapsed ? 'justify-center px-2' : 'gap-3 px-5'
                    } py-2.5 text-[13.5px] transition-colors border-l-[3px] ${
                      isActive
                        ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] font-bold border-[var(--color-accent)]'
                        : 'border-transparent text-[var(--color-secondary)] hover:bg-[var(--color-elevated)] hover:text-[var(--color-primary)] font-medium'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {!collapsed && (
                      <span className="truncate">{item.label}</span>
                    )}
                  </a>
                );
              })}
            </nav>
          </div>

          {/* Optional Page-Specific Sub-Navigation */}
          {!collapsed && sidebarExtra && (
            <div className="px-5 pt-4 border-t border-[var(--color-rule)]">
              {sidebarExtra}
            </div>
          )}
        </div>

        {/* Rail Footer: Theme + Beranda + Logout */}
        <div className="p-4 border-t border-[var(--color-rule)] space-y-2">
          <ThemeToggle variant="sidebar" collapsed={collapsed} />
          <a
            href="./index.html"
            title={collapsed ? 'Beranda Website' : undefined}
            className={`w-full flex items-center ${
              collapsed ? 'justify-center px-2' : 'justify-between px-3'
            } py-2 text-xs font-medium text-[var(--color-secondary)] hover:text-[var(--color-primary)] hover:bg-[var(--color-elevated)] transition-colors`}
          >
            <span className="inline-flex items-center gap-2">
              <Home className="w-3.5 h-3.5 shrink-0" />
              {!collapsed && <span>Beranda Utama</span>}
            </span>
            {!collapsed && <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />}
          </a>
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              title={collapsed ? 'Keluar Akun' : undefined}
              className={`w-full flex items-center ${
                collapsed ? 'justify-center px-2' : 'gap-2 px-3'
              } py-2 text-xs font-semibold text-[var(--color-danger)] hover:bg-[var(--color-danger-soft)] transition-colors cursor-pointer`}
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              {!collapsed && <span>Keluar Akun</span>}
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Architectural Bar */}
        <header className="sticky top-0 z-20 h-14 lg:h-[72px] flex items-center justify-between gap-3 px-4 lg:px-10 bg-[var(--color-card)] border-b border-[var(--color-rule)]">
          <div className="flex items-center gap-3 min-w-0">
            <a href="./pelajar.html" className="lg:hidden shrink-0">
              <BrandLogo size="sm" hideWordmark />
            </a>
            <div className="min-w-0">
              <h1 className="font-display font-bold text-base lg:text-[21px] tracking-[-0.02em] truncate text-[var(--color-primary)]">
                {pageTitle}
              </h1>
              {pageSubtitle && (
                <p className="hidden sm:block text-xs truncate text-[var(--color-muted)]">
                  {pageSubtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {headerRight}
            <div className="hidden sm:block lg:hidden">
              <ThemeToggle variant="text" />
            </div>
            <div className="sm:hidden">
              <ThemeToggle variant="compact" />
            </div>
            {studentBadge && (
              <span className="hidden xl:inline-flex items-center px-2.5 py-1 text-[11px] font-semibold bg-[var(--color-elevated)] text-[var(--color-primary)] border border-[var(--color-rule)] tabular-nums">
                {studentBadge}
              </span>
            )}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka menu ruang pelajar"
              className="lg:hidden w-9 h-9 border border-[var(--color-rule)] flex items-center justify-center text-[var(--color-primary)] cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main id="student-main-content" className="flex-1 min-w-0 pb-mobile-nav">{children}</main>
      </div>

      {/* Mobile Bottom 4-Tab Architectural Bar */}
      <nav
        aria-label="Navigasi Cepat Mobile"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--color-card)] border-t border-[var(--color-strong)] shadow-[0_-4px_16px_rgba(15,23,42,0.08)] grid grid-cols-5"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        {PRIMARY_NAV.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.key;
          return (
            <a
              key={item.key}
              href={item.href}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] border-t-2 transition-colors ${
                isActive
                  ? 'border-[var(--color-accent)] text-[var(--color-accent)] font-bold bg-[var(--color-accent-soft)]'
                  : 'border-transparent text-[var(--color-muted)] font-medium'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate max-w-[76px]">{item.shortLabel}</span>
            </a>
          );
        })}
      </nav>

      {/* Mobile Slide-Over Architectural Drawer */}
      {drawerOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Menu Ruang Pelajar"
        >
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 w-[280px] max-w-[85vw] h-full bg-[var(--color-rail)] border-r border-[var(--color-rule)] flex flex-col">
            <div className="h-14 px-4 flex items-center justify-between border-b border-[var(--color-rule)]">
              <BrandLogo size="sm" subtitle="Ruang Pelajar" />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Tutup menu"
                className="w-9 h-9 border border-[var(--color-rule)] flex items-center justify-center text-[var(--color-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-5">
              <nav className="space-y-0.5">
                {PRIMARY_NAV.map((item) => {
                  const Icon = item.icon;
                  const isActive = activePage === item.key;
                  return (
                    <a
                      key={item.key}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className={`flex items-center gap-3 px-4 py-2.5 text-sm border-l-[3px] ${
                        isActive
                          ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] font-bold border-[var(--color-accent)]'
                          : 'border-transparent text-[var(--color-secondary)] font-medium'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </a>
                  );
                })}
              </nav>

              {sidebarExtra && (
                <div className="px-4 pt-4 border-t border-[var(--color-rule)]">
                  {sidebarExtra}
                </div>
              )}
            </div>

            <div className="p-4 border-t border-[var(--color-rule)] space-y-2">
              <ThemeToggle variant="sidebar" />
              <a
                href="./index.html"
                className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium text-[var(--color-secondary)] hover:bg-[var(--color-elevated)]"
              >
                <span className="inline-flex items-center gap-2">
                  <Home className="w-3.5 h-3.5" />
                  <span>Beranda Utama</span>
                </span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              {onLogout && (
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onLogout();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[var(--color-danger)] hover:bg-[var(--color-danger-soft)] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Keluar Akun</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
