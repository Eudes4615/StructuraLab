import { useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Compass, Home, Menu, Moon, Sun, X } from 'lucide-react';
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

  const linkClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-label text-[12px] font-medium whitespace-nowrap transition-colors ${
      active
        ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      <header className="sticky top-0 z-[60] h-12 shrink-0 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-lowest/95 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="h-full px-3 sm:px-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="xl:hidden inline-flex items-center justify-center p-1.5 rounded-md border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high cursor-pointer"
              aria-label={mobileOpen ? 'Fermer la navigation globale' : 'Ouvrir la navigation globale'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center gap-2 shrink-0 font-headline font-bold text-[14px] tracking-tight text-light-on-surface dark:text-dark-on-surface"
            >
              <span className="inline-flex items-center justify-center w-6 h-6 rounded bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary">
                <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span>StructuraLab</span>
            </Link>

            <nav
              aria-label="Navigation globale des laboratoires"
              className="hidden xl:flex items-center gap-1 ml-2 pl-3 border-l border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto"
            >
              <Link to="/" className={linkClass(isHome)}>
                <Home className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Accueil</span>
              </Link>
              {UNIFIED_LABS.map((lab) => (
                <Link
                  key={lab.id}
                  to={lab.defaultPath}
                  className={linkClass(isEntryActive(lab.path))}
                >
                  {lab.shortTitle}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high font-label text-[12px] font-medium cursor-pointer"
              aria-label={isDark ? 'Passer en mode clair' : 'Passer en mode sombre'}
            >
              {isDark ? <Sun className="w-3.5 h-3.5" aria-hidden="true" /> : <Moon className="w-3.5 h-3.5" aria-hidden="true" />}
              <span className="hidden sm:inline">{isDark ? 'Clair' : 'Sombre'}</span>
            </button>
          </div>
        </div>

        {mobileOpen ? (
          <nav
            aria-label="Navigation globale mobile"
            className="xl:hidden absolute inset-x-0 top-12 z-[60] bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-b border-light-outline-variant dark:border-dark-outline-variant p-3 shadow-lg flex flex-col gap-1"
          >
            <Link to="/" onClick={() => setMobileOpen(false)} className={linkClass(isHome)}>
              <Home className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Accueil</span>
            </Link>
            {UNIFIED_LABS.map((lab) => (
              <Link
                key={lab.id}
                to={lab.defaultPath}
                onClick={() => setMobileOpen(false)}
                className={linkClass(isEntryActive(lab.path))}
              >
                <span className="font-mono text-[10px] opacity-75">{lab.code}</span>
                <span>{lab.title}</span>
              </Link>
            ))}
          </nav>
        ) : null}
      </header>

      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}
