import { Link, useLocation } from 'react-router-dom';
import { AlertTriangle, Home } from 'lucide-react';
import { UNIFIED_LABS } from '../navigation/labsRegistry';

export function NotFoundPage() {
  const location = useLocation();

  return (
    <main className="min-h-[calc(100vh-3rem)] flex items-center justify-center px-4 py-16 bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      <div className="max-w-xl w-full rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-8 text-center">
        <span className="inline-flex items-center justify-center w-11 h-11 rounded-lg border border-light-tertiary/30 dark:border-dark-tertiary/30 bg-light-tertiary/10 text-light-tertiary dark:bg-dark-tertiary/10 dark:text-dark-tertiary mb-4">
          <AlertTriangle className="w-5 h-5" aria-hidden="true" />
        </span>
        <p className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1.5">
          HTTP 404 · Route introuvable
        </p>
        <h1 className="font-headline text-2xl font-bold mb-2">Cette page n’existe pas</h1>
        <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant mb-6 leading-relaxed">
          Aucun module StructuraLab ne correspond à{' '}
          <code className="font-mono text-[12.5px] px-1.5 py-0.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high">
            {location.pathname}
          </code>
          .
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-label text-[13px] font-medium whitespace-nowrap"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Retour à l’accueil</span>
          </Link>
          {UNIFIED_LABS.slice(0, 5).map((lab) => (
            <Link
              key={lab.id}
              to={lab.defaultPath}
              className="px-3 py-2 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-[12.5px] font-label hover:border-light-primary dark:hover:border-dark-primary whitespace-nowrap transition-colors"
            >
              {lab.code}
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
