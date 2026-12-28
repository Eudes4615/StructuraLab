import { useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Home, Menu, Moon, Sun, X } from 'lucide-react';
import { StructuraLabLogo } from '../components/StructuraLabLogo';
import { UNIFIED_LABS } from '../navigation/labsRegistry';

export interface GlobalLayoutProps {
  isDark: boolean;
  onToggleTheme: () => void;
  children: ReactNode;
}

export function GlobalLayout({ isDark, onToggleTheme, children }: GlobalLayoutProps) {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHome = location.pathname === '/';
  const isEntryActive = (basePath: string) =>
    location.pathname === basePath || location.pathname.startsWith(`${basePath}/`);

  const desktopLinkClass = (active: boolean) =>
    `relative inline-flex items-center gap-1.5 h-12 px-2.5 font-label text-[12.5px] font-medium whitespace-nowrap shrink-0 transition-colors border-b-2 ${
      active
        ? 'border-light-primary dark:border-dark-primary text-light-on-surface dark:text-dark-on-surface font-semibold'
        : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:border-light-outline-variant dark:hover:border-dark-outline-variant'
    }`;

  const mobileLinkClass = (active: boolean) =>
    `flex items-center justify-between gap-2 px-3 py-2.5 rounded-md font-label text-[13px] font-medium whitespace-nowrap transition-colors ${
      active
        ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary font-semibold'
        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      <header className="sticky top-0 z-[60] h-12 shrink-0 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-lowest/95 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="h-full px-3 sm:px-5 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="xl:hidden inline-flex items-center justify-center w-8 h-8 rounded-md border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high cursor-pointer"
              aria-label={mobileOpen ? 'Fermer la navigation globale' : 'Ouvrir la navigation globale'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center gap-2 shrink-0 font-headline font-bold text-[15px] tracking-tight text-light-on-surface dark:text-dark-on-surface whitespace-nowrap"
            >
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary shrink-0">
                <StructuraLabLogo className="h-6 w-6" />
              </span>
              <span>StructuraLab</span>
            </Link>
          </div>

          {/* Zone 2: Clean Typographic Navigation */}
          <nav
            aria-label="Navigation globale des laboratoires"
            className="hidden xl:flex items-center gap-3 overflow-x-auto min-w-0"
          >
            <Link to="/" className={desktopLinkClass(isHome)}>
              <Home className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Accueil</span>
            </Link>
            <Link to="/guide" className={desktopLinkClass(isEntryActive('/guide'))}>
              <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Guide</span>
            </Link>
            {UNIFIED_LABS.map((lab) => (
              <Link
                key={lab.id}
                to={lab.defaultPath}
                className={desktopLinkClass(isEntryActive(lab.path))}
              >
                {lab.shortTitle}
              </Link>
            ))}
          </nav>

          {/* Zone 3: Theme Polarity Switch */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high font-label text-[12px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              aria-label={isDark ? 'Passer en mode clair' : 'Passer en mode sombre'}
            >
              {isDark ? (
                <Sun className="w-3.5 h-3.5 text-dark-primary" aria-hidden="true" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-light-primary" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{isDark ? 'Clair' : 'Sombre'}</span>
            </button>
          </div>
        </div>

        {mobileOpen ? (
          <nav
            aria-label="Navigation globale mobile"
            className="xl:hidden absolute inset-x-0 top-12 z-[60] bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-b border-light-outline-variant dark:border-dark-outline-variant p-3 shadow-lg flex flex-col gap-1"
          >
            <Link to="/" onClick={() => setMobileOpen(false)} className={mobileLinkClass(isHome)}>
              <span className="inline-flex items-center gap-2">
                <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Accueil</span>
              </span>
            </Link>
            <Link
              to="/guide"
              onClick={() => setMobileOpen(false)}
              className={mobileLinkClass(isEntryActive('/guide'))}
            >
              <span className="inline-flex items-center gap-2">
                <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Guide d’utilisation</span>
              </span>
            </Link>
            {UNIFIED_LABS.map((lab) => (
              <Link
                key={lab.id}
                to={lab.defaultPath}
                onClick={() => setMobileOpen(false)}
                className={mobileLinkClass(isEntryActive(lab.path))}
              >
                <span className="truncate">{lab.title}</span>
                <span className="font-mono text-[11px] opacity-75 shrink-0">{lab.code}</span>
              </Link>
            ))}
          </nav>
        ) : null}
      </header>

      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}
