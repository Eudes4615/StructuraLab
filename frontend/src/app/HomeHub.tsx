import { Link } from 'react-router-dom';
import { ArrowRight, Layers, Info } from 'lucide-react';
import { UNIFIED_LABS } from '../navigation/labsRegistry';

export function HomeHub() {
  return (
    <main className="min-h-[calc(100vh-3rem)] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <header className="mb-10">
          <p className="inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-widest text-light-primary dark:text-dark-primary mb-3">
            <Layers className="w-4 h-4" aria-hidden="true" />
            <span>Plateforme scientifique unifiée</span>
          </p>
          <h1 className="font-headline text-3xl sm:text-5xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface">
            StructuraLab
          </h1>
          <p className="mt-4 max-w-3xl text-[15px] sm:text-[16px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Accédez depuis une seule application React aux cinq laboratoires intégrés (mécanique des
            structures, multi-physique géotechnique/hydraulique/matériaux, apprentissage adaptatif,
            validation V&amp;V et recherche/gouvernance IA) ainsi qu’au laboratoire poutre analytique v1.0.
          </p>
        </header>

        <section
          aria-labelledby="unified-labs-heading"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5"
        >
          <h2 id="unified-labs-heading" className="sr-only">
            Laboratoires et modules intégrés
          </h2>
          {UNIFIED_LABS.map((lab) => (
            <article
              key={lab.id}
              className={`flex flex-col justify-between rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 transition-colors hover:bg-light-surface-container dark:hover:bg-dark-surface-container ${lab.accentClass}`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded ${lab.badgeClass}`}>
                    {lab.code}
                  </span>
                </div>
                <h3 className="font-headline text-[19px] font-bold leading-snug text-light-on-surface dark:text-dark-on-surface">
                  {lab.title}
                </h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {lab.summary}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {lab.quickLinks.map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      className="text-[11.5px] font-label px-2.5 py-1 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest hover:border-light-primary dark:hover:border-dark-primary text-light-on-surface dark:text-dark-on-surface transition-colors"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>

                {lab.note ? (
                  <p className="mt-3 flex items-start gap-1.5 text-[11.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <Info className="w-3.5 h-3.5 mt-0.5 shrink-0 text-light-tertiary dark:text-dark-tertiary" aria-hidden="true" />
                    <span>{lab.note}</span>
                  </p>
                ) : null}
              </div>

              <div className="mt-5 pt-4 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
                <Link
                  to={lab.defaultPath}
                  className="inline-flex items-center gap-2 font-label text-[13px] font-semibold text-light-primary dark:text-dark-primary hover:underline"
                >
                  <span>Ouvrir {lab.code}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
