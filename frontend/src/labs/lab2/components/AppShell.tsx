import React, { useState } from 'react';
import {
  LayoutDashboard,
  FolderOpen,
  BookOpen,
  Layers,
  Sun,
  Moon,
  Menu,
  X,
} from 'lucide-react';
import { WorkspaceSection } from '../types';

interface AppShellProps {
  activeSection: WorkspaceSection;
  onSelectSection: (section: WorkspaceSection) => void;
  breadcrumbLab: string;
  breadcrumbStage: string;
  footerLeft: string;
  footerRight: string;
  footerOk?: boolean;
  isDark: boolean;
  onToggleTheme: () => void;
  subNav?: React.ReactNode;
  showSampleBadge?: boolean;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  activeSection,
  onSelectSection,
  breadcrumbLab,
  breadcrumbStage,
  footerLeft,
  footerRight,
  footerOk = true,
  isDark,
  onToggleTheme,
  subNav,
  children,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (section: WorkspaceSection) => {
    onSelectSection(section);
    setMobileOpen(false);
  };

  const platformItems: { id: WorkspaceSection; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-[17px] h-[17px]" /> },
    { id: 'projects', label: 'Projects', icon: <FolderOpen className="w-[17px] h-[17px]" /> },
    { id: 'library', label: 'Scientific Library', icon: <BookOpen className="w-[17px] h-[17px]" /> },
  ];

  const labItems: { id: WorkspaceSection; label: string; code: string }[] = [
    { id: 'geotech', label: 'Geotechnical Eng.', code: '01' },
    { id: 'hydraulics', label: 'Hydraulics', code: '02' },
    { id: 'materials', label: 'Materials Science', code: '03' },
  ];

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full">
      <div className="flex flex-col gap-gutter-lg p-gutter-lg">
        {/* Workspace Context Header */}
        <div className="flex items-center justify-between gap-gutter-sm pb-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant">
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className="flex items-center gap-gutter-sm text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary rounded cursor-pointer"
          >
            <div className="w-7 h-7 rounded-md bg-light-primary/12 dark:bg-dark-primary/15 text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-[14px] leading-tight font-bold text-light-on-surface dark:text-dark-on-surface">
                Multi-Physics Lab
              </span>
              <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                SI Units · Workbench
              </span>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="lg:hidden p-1.5 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Platform nav */}
        <nav aria-label="Primary workspace navigation" className="flex flex-col gap-gutter-xs">
          <span className="px-gutter-sm py-gutter-xs font-title text-[11.5px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Workspace
          </span>
          {platformItems.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded-md text-left text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary font-semibold'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Laboratories nav */}
        <nav
          aria-label="Scientific laboratories"
          className="flex flex-col gap-gutter-xs pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant"
        >
          <span className="px-gutter-sm py-gutter-xs font-title text-[11.5px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Laboratories
          </span>
          {labItems.map((lab) => {
            const active = activeSection === lab.id;
            return (
              <button
                key={lab.id}
                type="button"
                onClick={() => handleNav(lab.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center justify-between px-gutter-md py-gutter-sm rounded-md text-left transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary text-[13px] font-semibold'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface text-[12.5px]'
                }`}
              >
                <span>{lab.label}</span>
                <span className="font-mono text-[11px] tabular-nums opacity-80">{lab.code}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer summary */}
      <div className="p-gutter-lg border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
        <div className="flex items-center justify-between gap-gutter-sm text-[12px] font-mono tabular-nums">
          <span className="text-light-on-surface dark:text-dark-on-surface truncate">
            {footerLeft}
          </span>
          <span
            className={`shrink-0 ${
              footerOk
                ? 'text-light-success dark:text-dark-success'
                : 'text-light-error dark:text-dark-error'
            }`}
          >
            {footerRight}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-[calc(100vh-3rem)] flex flex-col lg:flex-row bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* Desktop Rail */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 flex-col bg-light-surface-container-low dark:bg-dark-surface-container-low border-r border-light-outline-variant dark:border-dark-outline-variant lg:sticky lg:top-12 lg:h-[calc(100vh-3rem)]">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 top-12 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[85vw] h-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-r border-light-outline-variant dark:border-dark-outline-variant">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-12 z-30 h-13 shrink-0 px-gutter-lg sm:px-gutter-xl bg-light-surface-container-low/95 dark:bg-dark-surface-container-low/95 backdrop-blur-sm border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-lg">
          <div className="flex items-center gap-gutter-md min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Toggle navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-gutter-sm min-w-0">
              <span className="font-title text-[13.5px] font-semibold truncate text-light-on-surface dark:text-dark-on-surface">
                {breadcrumbLab}
              </span>
              <span className="hidden sm:inline text-light-outline-variant dark:text-dark-outline-variant">
                /
              </span>
              <span className="hidden sm:inline font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {breadcrumbStage}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-gutter-md shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle dark and light theme"
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-1.5 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high font-label text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isDark ? <Sun className="w-3.5 h-3.5 text-dark-primary" /> : <Moon className="w-3.5 h-3.5 text-light-primary" />}
              <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </header>

        {/* Optional Workflow Sub-Nav */}
        {subNav && (
          <div className="px-gutter-lg sm:px-gutter-xl py-gutter-sm bg-light-surface-container dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
            {subNav}
          </div>
        )}

        {/* Workspace Body */}
        <div className="flex-1 flex flex-col min-w-0">{children}</div>
      </div>
    </div>
  );
};
