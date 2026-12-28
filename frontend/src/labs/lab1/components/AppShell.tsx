import React, { useState, useRef, useEffect } from 'react';
import {
  Bell,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  FolderOpen,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Menu,
  Moon,
  Search,
  Settings,
  Sparkles,
  Sun,
  Users,
  X,
  AlertTriangle,
  FileText,
  XCircle,
} from 'lucide-react';
import type { AppRoute, SolverStatus } from '../types';

export interface NotificationItem {
  id: string;
  kind: 'success' | 'warning' | 'info';
  text: string;
  time: string;
  unread: boolean;
}

interface AppShellProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  breadcrumbTitle: string;
  breadcrumbContext: string;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  footerLeft: string;
  footerRight: string;
  footerStatus?: SolverStatus | 'ai';
  children: React.ReactNode;
}

const PLATFORM_NAV: Array<{
  id: AppRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  isAi?: boolean;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'projects', label: 'Projects', icon: FolderOpen },
  { id: 'library', label: 'Scientific Library', icon: BookOpen },
  { id: 'ai-tutor', label: 'AI Tutor', icon: Sparkles, isAi: true },
  { id: 'learning', label: 'Learning Path', icon: GraduationCap },
  { id: 'research', label: 'Research', icon: FlaskConical },
  { id: 'teacher', label: 'Teacher', icon: Users },
  { id: 'admin', label: 'Administration', icon: Settings },
];

const LAB_NAV: Array<{ id: AppRoute; label: string; code: string }> = [
  { id: 'lab-structural', label: 'Structural Mechanics', code: '01' },
  { id: 'lab-geotech', label: 'Geotechnical Eng.', code: '02' },
  { id: 'lab-hydraulics', label: 'Hydraulics', code: '03' },
  { id: 'lab-materials', label: 'Materials Science', code: '04' },
  { id: 'lab-math', label: 'Math & Physics', code: '05' },
  { id: 'lab-robotics', label: 'Robotics & Systems', code: '06' },
];

export function AppShell({
  route,
  onNavigate,
  isDark,
  onToggleTheme,
  breadcrumbTitle,
  breadcrumbContext,
  searchQuery,
  onSearchChange,
  notifications,
  onMarkAllRead,
  footerLeft,
  footerRight,
  footerStatus = 'converged',
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement | null>(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    }
    if (notifOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [notifOpen]);

  const handleSelectRoute = (target: AppRoute) => {
    onNavigate(target);
    setMobileMenuOpen(false);
  };

  const renderFooterStatusIcon = () => {
    if (footerStatus === 'ai') {
      return <Sparkles className="w-3.5 h-3.5 text-light-secondary dark:text-dark-secondary shrink-0" aria-hidden="true" />;
    }
    if (footerStatus === 'unstable' || footerStatus === 'error') {
      return <XCircle className="w-3.5 h-3.5 text-light-error dark:text-dark-error shrink-0" aria-hidden="true" />;
    }
    if (footerStatus === 'warning') {
      return <AlertTriangle className="w-3.5 h-3.5 text-light-tertiary dark:text-dark-tertiary shrink-0" aria-hidden="true" />;
    }
    return <CheckCircle2 className="w-3.5 h-3.5 text-light-success dark:text-dark-success shrink-0" aria-hidden="true" />;
  };

  return (
    <div className="min-h-[calc(100vh-3rem)] flex flex-col lg:flex-row bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Navigation Rail */}
      <aside
        className={`${
          mobileMenuOpen ? 'fixed inset-y-0 top-12 left-0 z-50 flex w-64 shadow-2xl' : 'hidden'
        } lg:sticky lg:top-12 lg:h-[calc(100vh-3rem)] lg:flex lg:w-64 lg:shrink-0 flex-col justify-between bg-light-surface-container-low dark:bg-dark-surface-container-low border-r border-light-outline-variant dark:border-dark-outline-variant`}
      >
        <div className="flex flex-col gap-4 p-4 overflow-y-auto">
          {/* Workspace Context Header */}
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
            <button
              type="button"
              onClick={() => handleSelectRoute('dashboard')}
              className="flex items-center gap-2.5 text-left rounded cursor-pointer"
            >
              <div className="w-7 h-7 rounded-md bg-light-primary/12 dark:bg-dark-primary/15 text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0">
                <Layers className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="flex flex-col">
                <span className="font-headline text-[14px] font-bold text-light-on-surface dark:text-dark-on-surface leading-tight">
                  Structural Workbench
                </span>
                <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  SI Units · FEA 2D
                </span>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
              aria-label="Close navigation menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Primary Platform Navigation */}
          <nav aria-label="Primary workspace navigation" className="flex flex-col gap-1">
            <span className="px-2.5 py-1 font-title text-[11.5px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Workspace
            </span>
            {PLATFORM_NAV.map((item) => {
              const Icon = item.icon;
              const isActive = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectRoute(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-md text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? item.isAi
                        ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-secondary dark:text-dark-secondary font-semibold'
                        : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary font-semibold'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`w-[17px] h-[17px] shrink-0 ${
                        item.isAi ? 'text-light-secondary dark:text-dark-secondary' : ''
                      }`}
                    />
                    <span>{item.label}</span>
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Scientific Laboratories */}
          <nav
            aria-label="Scientific laboratories"
            className="flex flex-col gap-1 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant"
          >
            <span className="px-2.5 py-1 font-title text-[11.5px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Laboratories
            </span>
            {LAB_NAV.map((lab) => {
              const isActive = route === lab.id;
              return (
                <button
                  key={lab.id}
                  type="button"
                  onClick={() => handleSelectRoute(lab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center justify-between px-3 py-1.5 rounded-md text-[12.5px] transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary font-semibold'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  <span>{lab.label}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      lab.id === 'lab-structural' || isActive
                        ? 'text-light-primary dark:text-dark-primary'
                        : 'opacity-75'
                    }`}
                  >
                    {lab.code}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Solver Kernel Footer */}
        <div className="p-3.5 border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
          <div className="flex items-center justify-between gap-2 text-xs font-mono">
            <div className="flex items-center gap-2 min-w-0">
              {renderFooterStatusIcon()}
              <span className="text-light-on-surface dark:text-dark-on-surface truncate">
                {footerLeft}
              </span>
            </div>
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
              {footerRight}
            </span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Context Bar */}
        <header className="sticky top-12 z-30 h-13 shrink-0 px-4 lg:px-6 bg-light-surface-container-low/95 dark:bg-dark-surface-container-low/95 backdrop-blur-sm border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Toggle navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface shrink-0 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-title text-[13.5px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                {breadcrumbTitle}
              </span>
              <span className="hidden sm:inline text-light-outline-variant dark:text-dark-outline-variant">
                /
              </span>
              <span className="hidden sm:inline font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {breadcrumbContext}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Search Bar */}
            <label className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant w-60 focus-within:border-light-primary dark:focus-within:border-dark-primary transition-colors">
              <Search className="w-3.5 h-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search models, papers, solvers..."
                aria-label="Search models, papers, and solvers"
                className="w-full bg-transparent border-0 p-0 text-xs text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:outline-none"
              />
            </label>

            {/* Theme Polarity Switch */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle dark and light theme"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-xs font-medium hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isDark ? <Sun className="w-3.5 h-3.5 text-dark-primary" /> : <Moon className="w-3.5 h-3.5 text-light-primary" />}
              <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>
            </button>

            {/* Notifications Popover */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label={`${unreadCount} unread notifications`}
                aria-expanded={notifOpen}
                className="relative inline-flex items-center justify-center w-8 h-8 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-4 h-4 px-1 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[10px] font-mono font-semibold tabular-nums"
                  >
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 z-50 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-xl p-3 flex flex-col gap-2">
                  <div className="flex items-center justify-between pb-2 border-b border-light-outline-variant dark:border-dark-outline-variant">
                    <span className="text-xs font-semibold">Notifications</span>
                    <button
                      type="button"
                      onClick={() => {
                        onMarkAllRead();
                      }}
                      className="text-xs text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
                    >
                      Mark all read
                    </button>
                  </div>
                  <ul className="flex flex-col divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                    {notifications.map((item) => (
                      <li key={item.id} className="py-2 flex items-start gap-2.5 text-xs">
                        {item.kind === 'success' ? (
                          <CheckCircle2 className="w-4 h-4 text-light-success dark:text-dark-success mt-0.5 shrink-0" />
                        ) : item.kind === 'warning' ? (
                          <AlertTriangle className="w-4 h-4 text-light-tertiary dark:text-dark-tertiary mt-0.5 shrink-0" />
                        ) : (
                          <FileText className="w-4 h-4 text-light-primary dark:text-dark-primary mt-0.5 shrink-0" />
                        )}
                        <div className="flex flex-col gap-0.5">
                          <span className={item.unread ? 'font-medium' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'}>
                            {item.text}
                          </span>
                          <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {item.time}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* User Identity */}
            <div className="hidden sm:flex items-center gap-2 pl-2.5 border-l border-light-outline-variant dark:border-dark-outline-variant">
              <div className="w-7 h-7 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-white flex items-center justify-center font-headline text-[11px] font-bold shrink-0">
                EV
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-medium text-light-on-surface dark:text-dark-on-surface leading-tight whitespace-nowrap">
                  Dr. Elena Vance
                </span>
                <span className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant leading-tight">
                  Researcher
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Screen Body */}
        <div className="flex-1 flex flex-col min-w-0">{children}</div>
      </div>
    </div>
  );
}
