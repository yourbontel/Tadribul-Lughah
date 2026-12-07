import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  BookText,
  ChevronsLeft,
  ChevronsRight,
  ClipboardCheck,
  GraduationCap,
  Home,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { ThemeToggle } from './ThemeToggle';

export type StudentNavKey = 'portal' | 'materi' | 'ujian' | 'mutolaah';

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
    icon: GraduationCap,
  },
  {
    key: 'materi',
    label: 'Materi & Modul PDF',
    shortLabel: 'Materi',
    href: './materi.html',
    icon: BookOpen,
  },
  {
    key: 'ujian',
    label: 'Ujian & Latihan',
    shortLabel: 'Ujian',
    href: './ujian.html',
    icon: ClipboardCheck,
  },
  {
    key: 'mutolaah',
    label: "Muthola'ah Level 1",
    shortLabel: 'Mutholaah',
    href: './mutolaah.html',
    icon: BookText,
  },
];

export const StudentAppShell: React.FC<StudentAppShellProps> = ({
  activePage,
  pageTitle,
  pageSubtitle,
  studentBadge,
  headerRight,
  sidebarExtra,
  onLogout,
  children,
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

  return (
    <div className="min-h-screen flex bg-[var(--color-canvas)] text-[var(--color-text-primary)]">
      {/* Desktop Collapsible Royal Sapphire Sidebar (FigCraft Page 4 Opsi 2) */}
      <aside
        aria-label="Navigasi Ruang Pelajar"
        className={`hidden lg:flex flex-col shrink-0 sticky top-0 h-screen tl-sapphire-surface border-r border-white/10 transition-[width] duration-200 z-30 ${
          collapsed ? 'w-[76px]' : 'w-[248px]'
        }`}
      >
        {/* Sidebar Header */}
        <div
          className={`h-16 flex items-center border-b border-white/10 ${
            collapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <a
            href="./pelajar.html"
            className="min-w-0 focus:outline-none"
            title="Portal Pelajar Tadribul Lughah"
          >
            <BrandLogo
              size="sm"
              inverted
              hideWordmark={collapsed}
              subtitle={collapsed ? undefined : 'Ruang Pelajar'}
            />
          </a>
          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              title="Lipat sidebar untuk area baca lebih luas"
              aria-label="Lipat sidebar"
              className="w-7 h-7 rounded-md flex items-center justify-center bg-[var(--color-sidebar-active)] text-[var(--color-gold-bright)] hover:brightness-110 transition cursor-pointer shrink-0"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Expand button when collapsed */}
        {collapsed && (
          <div className="px-2 pt-3 flex justify-center">
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              title="Buka sidebar"
              aria-label="Buka sidebar"
              className="w-10 h-8 rounded-md flex items-center justify-center bg-[var(--color-sidebar-active)] text-[var(--color-gold-bright)] hover:brightness-110 transition cursor-pointer"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Primary Learning Navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          <div>
            {!collapsed && (
              <p className="px-2.5 mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--color-on-sidebar-muted)]">
                Ruang Belajar
              </p>
            )}
            <nav className="space-y-1">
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
                      collapsed ? 'justify-center px-2' : 'gap-3 px-3'
                    } py-2.5 rounded-lg text-sm transition-colors ${
                      isActive
                        ? 'bg-[var(--color-sidebar-active)] text-white font-semibold border-l-[3px] border-[var(--color-gold-bright)]'
                        : 'text-[var(--color-on-sidebar-muted)] hover:bg-white/5 hover:text-white font-medium'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-[var(--color-gold-bright)]' : ''
                      }`}
                    />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </a>
                );
              })}
            </nav>
          </div>

          {/* Optional Page-Specific Sub-Navigation (e.g., Portal sections) */}
          {!collapsed && sidebarExtra && (
            <div className="pt-3 border-t border-white/10">{sidebarExtra}</div>
          )}
        </div>

        {/* Sidebar Footer: Theme Toggle + Beranda + Logout */}
        <div className="p-3 border-t border-white/10 space-y-2">
          <ThemeToggle variant="sidebar" collapsed={collapsed} />
          <a
            href="./index.html"
            title={collapsed ? 'Beranda Website' : undefined}
            className={`w-full flex items-center ${
              collapsed ? 'justify-center px-2' : 'gap-2.5 px-3'
            } py-2 rounded-lg text-xs font-medium text-[var(--color-on-sidebar-muted)] hover:bg-white/5 hover:text-white transition-colors`}
          >
            <Home className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Beranda Utama</span>}
          </a>
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              title={collapsed ? 'Keluar Akun' : undefined}
              className={`w-full flex items-center ${
                collapsed ? 'justify-center px-2' : 'gap-2.5 px-3'
              } py-2 rounded-lg text-xs font-medium text-rose-300 hover:bg-rose-500/15 hover:text-rose-200 transition-colors cursor-pointer`}
            >
              <LogOut className="w-4 h-4 shrink-0" />
              {!collapsed && <span>Keluar Akun</span>}
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Topbar — Mobile Royal Sapphire Header / Desktop Crisp Card Topbar */}
        <header className="sticky top-0 z-20 h-14 lg:h-16 flex items-center justify-between gap-3 px-4 lg:px-8 border-b tl-sapphire-surface lg:!bg-[var(--color-card)] lg:!text-[var(--color-text-primary)] border-white/10 lg:border-[var(--color-subtle)]">
          <div className="flex items-center gap-3 min-w-0">
            <a href="./pelajar.html" className="lg:hidden shrink-0">
              <BrandLogo size="sm" inverted hideWordmark />
            </a>
            <div className="min-w-0">
              <h1 className="font-display font-semibold text-base lg:text-xl truncate text-white lg:text-[var(--color-text-primary)]">
                {pageTitle}
              </h1>
              {pageSubtitle && (
                <p className="hidden sm:block text-xs truncate text-[var(--color-on-sidebar-muted)] lg:text-[var(--color-muted)]">
                  {pageSubtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {headerRight}
            <div className="hidden sm:block">
              <ThemeToggle variant="pill" />
            </div>
            <div className="sm:hidden">
              <ThemeToggle variant="compact" />
            </div>
            {studentBadge && (
              <span className="hidden md:inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[var(--color-tint)] text-[var(--color-brand-primary)] max-w-[180px] truncate">
                {studentBadge}
              </span>
            )}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka menu navigasi"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white/10 text-white hover:bg-white/15 transition cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Main Workspace Body */}
        <main className="flex-1 min-w-0 pb-mobile-nav">{children}</main>
      </div>

      {/* Mobile Fixed 4-Tab Bottom Navigation Bar + Menu (FigCraft Page 4 Mobile) */}
      <nav
        aria-label="Navigasi Cepat Pelajar"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-[var(--color-card)] border-t border-[var(--color-subtle)] px-2 flex items-center justify-around shadow-lg"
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
              className={`flex flex-col items-center justify-center gap-0.5 px-2.5 py-1.5 rounded-xl text-[11px] transition-colors ${
                isActive
                  ? 'bg-[var(--color-tint)] text-[var(--color-brand-primary)] font-bold'
                  : 'text-[var(--color-muted)] font-medium'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.shortLabel}</span>
            </a>
          );
        })}
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 px-2.5 py-1.5 rounded-xl text-[11px] font-medium text-[var(--color-muted)] cursor-pointer"
        >
          <Menu className="w-4 h-4" />
          <span>Menu</span>
        </button>
      </nav>

      {/* Mobile Slide-Over Drawer */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 w-[280px] max-w-[84vw] h-full tl-sapphire-surface flex flex-col shadow-2xl">
            <div className="h-14 px-4 flex items-center justify-between border-b border-white/10">
              <BrandLogo size="sm" inverted subtitle="Ruang Pelajar" />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Tutup menu"
                className="w-8 h-8 rounded-lg flex items-center justify-center bg-white/10 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              {studentBadge && (
                <div className="px-3 py-2 rounded-lg bg-white/10 text-xs font-semibold text-[var(--color-gold-bright)] truncate">
                  {studentBadge}
                </div>
              )}

              <nav className="space-y-1">
                {PRIMARY_NAV.map((item) => {
                  const Icon = item.icon;
                  const isActive = activePage === item.key;
                  return (
                    <a
                      key={item.key}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm ${
                        isActive
                          ? 'bg-[var(--color-sidebar-active)] text-white font-semibold border-l-[3px] border-[var(--color-gold-bright)]'
                          : 'text-[var(--color-on-sidebar-muted)] hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 ${
                          isActive ? 'text-[var(--color-gold-bright)]' : ''
                        }`}
                      />
                      <span>{item.label}</span>
                    </a>
                  );
                })}
              </nav>

              {sidebarExtra && (
                <div
                  className="pt-3 border-t border-white/10"
                  onClick={() => setDrawerOpen(false)}
                >
                  {sidebarExtra}
                </div>
              )}
            </div>

            <div className="p-4 border-t border-white/10 space-y-2">
              <ThemeToggle variant="sidebar" />
              <a
                href="./index.html"
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[var(--color-on-sidebar-muted)] hover:bg-white/5 hover:text-white"
              >
                <Home className="w-4 h-4" />
                <span>Beranda Utama</span>
              </a>
              {onLogout && (
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onLogout();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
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
