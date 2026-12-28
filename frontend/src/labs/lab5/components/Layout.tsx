import React, { useState } from 'react';
import {
  Compass,
  LayoutDashboard,
  Menu,
  Moon,
  Sun,
  X,
  FlaskConical,
  GraduationCap,
  ShieldCheck,
} from 'lucide-react';
import { RouteId, WorkspaceId } from '../types';
import { ROUTES } from '../data/seedData';

interface LayoutProps {
  activeRoute: RouteId;
  onNavigate: (route: RouteId) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  children: React.ReactNode;
}

const WORKSPACE_LABELS: Record<WorkspaceId, string> = {
  overview: 'Plateforme Unifiée',
  researcher: 'Espace Chercheur',
  teacher: 'Espace Enseignant',
  admin: 'Administration',
};

const WORKSPACE_SWITCH: { id: WorkspaceId; label: string; defaultRoute: RouteId; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'researcher', label: 'Chercheur', defaultRoute: 'researcher-dashboard', icon: FlaskConical },
  { id: 'teacher', label: 'Enseignant', defaultRoute: 'assignment-creator', icon: GraduationCap },
  { id: 'admin', label: 'Admin', defaultRoute: 'platform-admin', icon: ShieldCheck },
];

export const Layout: React.FC<LayoutProps> = ({
  activeRoute,
  onNavigate,
  isDark,
  onToggleTheme,
  children,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentMeta = ROUTES.find((r) => r.id === activeRoute) ?? ROUTES[0];
  const currentWorkspace: WorkspaceId = currentMeta.workspace;

  const sidebarRoutes =
    currentWorkspace === 'overview'
      ? ROUTES.filter((r) =>
          ['researcher-dashboard', 'research-projects', 'experimental', 'assignment-creator', 'pedagogical-reports', 'platform-admin', 'ai-governance'].includes(r.id)
        )
      : ROUTES.filter((r) => r.workspace === currentWorkspace);

  const subnavRoutes =
    currentWorkspace === 'overview' ? [] : ROUTES.filter((r) => r.workspace === currentWorkspace);

  const handleNav = (route: RouteId) => {
    onNavigate(route);
    setMobileOpen(false);
  };

  const sidebarSubtitle =
    activeRoute === 'ai-governance' ? 'Gouvernance IA' : WORKSPACE_LABELS[currentWorkspace];

  const SidebarContent = (
    <div className="flex flex-col justify-between h-full">
      <div className="flex flex-col gap-3 p-4">
        {/* Brand Block matching Stitch */}
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <button
            type="button"
            onClick={() => handleNav('main-dashboard')}
            className="flex items-center gap-2.5 text-left min-w-0 cursor-pointer group"
          >
            <div className="w-8 h-8 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0 transition-transform group-hover:scale-105">
              <Compass className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-headline text-[16px] font-semibold leading-tight text-light-on-surface dark:text-dark-on-surface truncate">
                StructuraLab
              </span>
              <span className="font-mono text-[12px] leading-tight text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {sidebarSubtitle}
              </span>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Fermer le menu"
            className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded hover:bg-light-surface-container dark:hover:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Workspace Quick Switcher */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant">
          {WORKSPACE_SWITCH.map((ws) => {
            const Icon = ws.icon;
            const active = currentWorkspace === ws.id;
            return (
              <button
                key={ws.id}
                type="button"
                onClick={() => handleNav(ws.defaultRoute)}
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary shadow-sm'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{ws.label}</span>
              </button>
            );
          })}
        </div>

        {/* Primary Workspace Navigation */}
        <nav aria-label={WORKSPACE_LABELS[currentWorkspace]} className="flex flex-col gap-1 mt-1">
          <button
            type="button"
            onClick={() => handleNav('main-dashboard')}
            className={`flex items-center gap-3 px-3 py-2 rounded text-[13px] font-medium text-left transition-colors cursor-pointer ${
              activeRoute === 'main-dashboard'
                ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            <LayoutDashboard className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate">Tableau de bord</span>
          </button>

          {currentWorkspace === 'overview' && (
            <div className="px-3 pt-3 pb-1 text-[11px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Accès rapide modules
            </div>
          )}

          {sidebarRoutes.map((route) => {
            const isActive = activeRoute === route.id;
            const isSecondary = route.isAccentSecondary;
            let stateClasses =
              'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface font-normal';

            if (isActive && isSecondary) {
              stateClasses =
                'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-medium';
            } else if (isActive) {
              stateClasses =
                'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary font-medium';
            } else if (isSecondary) {
              stateClasses =
                'text-light-secondary dark:text-dark-secondary hover:bg-light-surface-container dark:hover:bg-dark-surface-container font-medium';
            }

            return (
              <button
                key={route.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleNav(route.id)}
                className={`px-3 py-1.5 rounded text-[12px] text-left transition-colors cursor-pointer whitespace-nowrap truncate ${stateClasses}`}
              >
                {route.sidebarLabel}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Context matching Stitch */}
      <div
        className={`p-4 border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest font-mono text-[12px] ${
          currentMeta.isAccentSecondary
            ? 'text-light-secondary dark:text-dark-secondary'
            : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
        }`}
      >
        {currentMeta.footerMeta}
      </div>
    </div>
  );

  return (
    <div className="min-h-[calc(100vh-3rem)] flex flex-col lg:flex-row bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 flex-col bg-light-surface-container-low dark:bg-dark-surface-container-low border-r border-light-outline-variant dark:border-dark-outline-variant sticky top-12 h-[calc(100vh-3rem)] overflow-y-auto">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-r border-light-outline-variant dark:border-dark-outline-variant overflow-y-auto shadow-xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-14 shrink-0 px-4 sm:px-6 bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-4 sticky top-12 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Basculer le menu"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shrink-0 cursor-pointer"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <span className="font-title text-[14px] font-semibold truncate text-light-on-surface dark:text-dark-on-surface">
              {currentMeta.headerTitle}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden md:inline-block font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
              Données d’exemple illustratives
            </span>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Passer au thème clair' : 'Passer au thème sombre'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary font-label text-[12px] font-medium shrink-0 cursor-pointer transition-colors whitespace-nowrap"
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Clair</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sombre</span>
                </>
              )}
            </button>
          </div>
        </header>

        {/* Contextual Workspace Sub-navigation Bar matching Stitch */}
        {subnavRoutes.length > 0 && (
          <div className="px-4 sm:px-6 py-2 bg-light-surface-container dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-1.5 overflow-x-auto">
            {subnavRoutes.map((route) => {
              const isActive = activeRoute === route.id;
              const isSecondary = route.isAccentSecondary;
              let tabClass =
                'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container-high/60 dark:hover:bg-dark-surface-container-high/60';
              if (isActive && isSecondary) {
                tabClass =
                  'bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary';
              } else if (isActive) {
                tabClass =
                  'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary';
              } else if (isSecondary) {
                tabClass =
                  'text-light-secondary dark:text-dark-secondary hover:bg-light-secondary-container/15 dark:hover:bg-dark-secondary-container/25';
              }

              return (
                <button
                  key={route.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => handleNav(route.id)}
                  className={`px-3 py-1 rounded font-label text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${tabClass}`}
                >
                  {route.tabLabel}
                </button>
              );
            })}
          </div>
        )}

        {/* Viewport Content */}
        <main className="flex-1 p-4 sm:p-6 min-w-0 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
