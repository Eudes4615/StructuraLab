import type { ReactNode } from 'react';
import {
  Compass,
  FlaskConical,
  GraduationCap,
  Menu,
  Moon,
  Presentation,
  Sun,
  X,
} from 'lucide-react';
import { SCREENS } from '../data/mockData';
import type { ScreenId, SectionId } from '../types';

interface AppShellProps {
  activeScreen: ScreenId;
  onSelectScreen: (screen: ScreenId) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  mobileNavOpen: boolean;
  onSetMobileNavOpen: (open: boolean) => void;
  globalMastery: number;
  classCount: number;
  studentCount: number;
  exerciseCount: number;
  children: ReactNode;
}

export function AppShell({
  activeScreen,
  onSelectScreen,
  isDark,
  onToggleTheme,
  mobileNavOpen,
  onSetMobileNavOpen,
  globalMastery,
  classCount,
  studentCount,
  exerciseCount,
  children,
}: AppShellProps) {
  const currentMeta = SCREENS.find((s) => s.id === activeScreen) ?? SCREENS[0];
  const currentSection: SectionId = currentMeta.section;
  const sectionScreens = SCREENS.filter((s) => s.section === currentSection);

  const handleNav = (id: ScreenId) => {
    onSelectScreen(id);
    onSetMobileNavOpen(false);
  };

  const renderFooterInfo = () => {
    if (activeScreen === 'adaptive-hub') {
      return (
        <div className="flex items-center justify-between gap-gutter-sm font-mono text-xs tabular-nums">
          <span>Maîtrise globale</span>
          <span className="text-light-success dark:text-dark-success font-bold">
            {globalMastery} %
          </span>
        </div>
      );
    }
    if (activeScreen === 'exercises') {
      return (
        <div className="font-mono text-xs tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {exerciseCount} exercices paramétrés
        </div>
      );
    }
    if (activeScreen === 'teacher-dashboard') {
      return (
        <div className="font-mono text-xs tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {classCount} cohortes · {studentCount} étudiants
        </div>
      );
    }
    if (currentSection === 'labs') {
      return (
        <div className="flex items-center justify-between gap-gutter-sm font-mono text-xs tabular-nums">
          <div className="flex items-center gap-gutter-sm">
            <span
              role="status"
              aria-label="Solveur actif"
              className="inline-block w-2 h-2 rounded-full bg-light-success dark:bg-dark-success shrink-0"
            />
            <span className="text-light-on-surface dark:text-dark-on-surface">
              {currentMeta.sidebarFooterLabel}
            </span>
          </div>
          {currentMeta.sidebarFooterValue && (
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {currentMeta.sidebarFooterValue}
            </span>
          )}
        </div>
      );
    }
    return (
      <div className="font-mono text-xs tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {currentMeta.sidebarFooterLabel}
      </div>
    );
  };

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full">
      <div className="flex flex-col gap-gutter-md p-gutter-lg overflow-y-auto">
        {/* Brand Block */}
        <div className="flex items-center justify-between gap-gutter-sm pb-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant">
          <button
            type="button"
            onClick={() => handleNav('adaptive-hub')}
            className="flex items-center gap-gutter-sm text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 rounded"
          >
            <div className="w-8 h-8 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-base font-bold leading-tight text-light-on-surface dark:text-dark-on-surface">
                StructuraLab
              </span>
              <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {currentSection === 'teacher' ? 'Espace Enseignant' : 'v2.4 · Unités SI'}
              </span>
            </div>
          </button>
          <button
            type="button"
            onClick={() => onSetMobileNavOpen(false)}
            aria-label="Fermer le menu"
            className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded hover:bg-light-surface-container dark:hover:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Platform Switcher */}
        <nav aria-label="Navigation principale" className="flex flex-col gap-gutter-xs">
          <span className="px-gutter-sm py-gutter-xs font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider">
            Plateforme
          </span>
          <button
            type="button"
            onClick={() => handleNav('adaptive-hub')}
            aria-current={currentSection === 'learning' ? 'page' : undefined}
            className={`w-full flex items-center gap-gutter-md px-gutter-md py-2 rounded font-label text-[13px] transition-colors cursor-pointer whitespace-nowrap ${
              currentSection === 'learning'
                ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary font-semibold'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
            }`}
          >
            <GraduationCap className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Apprentissage</span>
          </button>
          <button
            type="button"
            onClick={() => handleNav('teacher-dashboard')}
            aria-current={currentSection === 'teacher' ? 'page' : undefined}
            className={`w-full flex items-center gap-gutter-md px-gutter-md py-2 rounded font-label text-[13px] transition-colors cursor-pointer whitespace-nowrap ${
              currentSection === 'teacher'
                ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary font-semibold'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
            }`}
          >
            <Presentation className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Enseignant</span>
          </button>
          <button
            type="button"
            onClick={() => handleNav('lab-math')}
            aria-current={currentSection === 'labs' ? 'page' : undefined}
            className={`w-full flex items-center gap-gutter-md px-gutter-md py-2 rounded font-label text-[13px] transition-colors cursor-pointer whitespace-nowrap ${
              currentSection === 'labs'
                ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary font-semibold'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
            }`}
          >
            <FlaskConical className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Laboratoires</span>
          </button>
        </nav>

        {/* Contextual Navigation */}
        <nav
          aria-label={
            currentSection === 'learning'
              ? 'Parcours pédagogique'
              : currentSection === 'teacher'
                ? 'Outils enseignant'
                : 'Laboratoires scientifiques'
          }
          className="flex flex-col gap-gutter-xs pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant"
        >
          <span className="px-gutter-sm py-gutter-xs font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider">
            {currentSection === 'learning'
              ? 'Parcours'
              : currentSection === 'teacher'
                ? 'Espace Enseignant'
                : 'Laboratoires'}
          </span>
          {sectionScreens.map((screen) => {
            const isActive = screen.id === activeScreen;
            return (
              <button
                key={screen.id}
                type="button"
                onClick={() => handleNav(screen.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center justify-between gap-2 px-gutter-md py-1.5 rounded text-left transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary font-label text-[13px] font-semibold'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container font-body text-[13px]'
                }`}
              >
                <span className="truncate">
                  {currentSection === 'learning'
                    ? screen.shortLabel
                    : screen.label}
                </span>
                {screen.badgeNumber && (
                  <span className="font-mono text-[11px] tabular-nums opacity-80 shrink-0">
                    {screen.badgeNumber}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Secondary shortcut to Labs from Learning / Teacher */}
        {currentSection !== 'labs' && (
          <nav
            aria-label="Accès rapide laboratoires"
            className="flex flex-col gap-gutter-xs pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant"
          >
            <span className="px-gutter-sm py-gutter-xs font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider">
              Laboratoires actifs
            </span>
            {SCREENS.filter((s) => s.section === 'labs').map((lab) => (
              <button
                key={lab.id}
                type="button"
                onClick={() => handleNav(lab.id)}
                className="w-full flex items-center justify-between gap-2 px-gutter-md py-1.5 rounded text-left text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container font-body text-xs transition-colors cursor-pointer"
              >
                <span className="truncate">{lab.label}</span>
                <span className="font-mono text-[11px] tabular-nums opacity-70 shrink-0">
                  {lab.badgeNumber}
                </span>
              </button>
            ))}
          </nav>
        )}
      </div>

      {/* Sidebar Footer */}
      <div className="p-gutter-lg border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
        {renderFooterInfo()}
      </div>
    </div>
  );

  return (
    <div className="min-h-[calc(100vh-3rem)] flex flex-col lg:flex-row bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 flex-col bg-light-surface-container-low dark:bg-dark-surface-container-low border-r border-light-outline-variant dark:border-dark-outline-variant lg:sticky lg:top-12 lg:h-[calc(100vh-3rem)]">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <button
            type="button"
            aria-label="Fermer la navigation"
            onClick={() => onSetMobileNavOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-r border-light-outline-variant dark:border-dark-outline-variant shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-12 z-30 h-14 shrink-0 px-gutter-lg lg:px-gutter-xl bg-light-surface-container-low/95 dark:bg-dark-surface-container-low/95 backdrop-blur-sm border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-lg">
          <div className="flex items-center gap-gutter-md min-w-0">
            <button
              type="button"
              onClick={() => onSetMobileNavOpen(!mobileNavOpen)}
              aria-label="Basculer le menu"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface shrink-0 cursor-pointer"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-gutter-sm min-w-0">
              <span className="font-title text-sm font-semibold truncate text-light-on-surface dark:text-dark-on-surface">
                {currentMeta.breadcrumbParent}
              </span>
              {currentMeta.breadcrumbLeaf && (
                <>
                  <span
                    className="hidden sm:inline text-light-outline-variant dark:text-dark-outline-variant"
                    aria-hidden="true"
                  >
                    /
                  </span>
                  <span className="hidden sm:inline font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {currentMeta.breadcrumbLeaf}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-gutter-md shrink-0">
            <span className="hidden md:inline-flex items-center font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
              Données d&apos;exemple illustratives
            </span>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Changer de thème"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high font-label text-xs font-medium text-light-on-surface dark:text-dark-on-surface transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isDark ? (
                <Sun className="w-3.5 h-3.5 text-dark-primary" aria-hidden="true" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-light-primary" aria-hidden="true" />
              )}
              <span>{isDark ? 'Clair' : 'Sombre'}</span>
            </button>
            <div
              className="w-8 h-8 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center font-headline text-xs font-bold shrink-0"
              title="Utilisateur StructuraLab"
            >
              EV
            </div>
          </div>
        </header>

        {/* Contextual Sub-Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Sous-navigation de la section"
          className="px-gutter-lg lg:px-gutter-xl py-gutter-sm bg-light-surface-container dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-gutter-sm overflow-x-auto"
        >
          {sectionScreens.map((screen) => {
            const isActive = screen.id === activeScreen;
            return (
              <button
                key={screen.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => handleNav(screen.id)}
                className={`px-3 py-1.5 rounded font-label text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {screen.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Workspace Content */}
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}
