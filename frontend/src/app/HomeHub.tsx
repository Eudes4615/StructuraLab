import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Info } from 'lucide-react';
import { StructuraLabLogo } from '../components/StructuraLabLogo';
import { UNIFIED_LABS } from '../navigation/labsRegistry';

export function HomeHub() {
  return (
    <main className="min-h-[calc(100vh-3rem)] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <header className="mb-10 pb-8 border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="inline-flex items-center gap-2 font-mono text-[12px] tracking-wide text-light-primary dark:text-dark-primary mb-2.5">
              <StructuraLabLogo className="h-5 w-5 shrink-0" />
              <span>Apprendre le génie civil par la simulation</span>
            </p>
            <h1 className="font-headline text-3xl sm:text-5xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface">
              StructuraLab
            </h1>
            <p className="mt-3.5 max-w-2xl text-[15px] sm:text-[16px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Un espace pour comprendre comment les ouvrages résistent aux charges : modélisez une
              poutre ou un portique, observez les efforts et la déformation, puis vérifiez vos
              résultats pas à pas. Les notions restent expliquées en langage clair, avec les
              unités et les hypothèses affichées.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/lab1/lab-structural"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <span>Lancer le solveur structures</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/mvp"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high font-label text-[13px] font-medium whitespace-nowrap transition-colors"
            >
              <span>Exercice guidé : la poutre</span>
            </Link>
            <Link
              to="/guide"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low hover:border-light-primary dark:hover:border-dark-primary font-label text-[13px] font-medium whitespace-nowrap transition-colors"
            >
              <BookOpen className="w-4 h-4 text-light-primary dark:text-dark-primary" aria-hidden="true" />
              <span>Guide d’utilisation</span>
            </Link>
          </div>
        </header>

        <section
          aria-labelledby="unified-labs-heading"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 items-stretch"
        >
          <h2 id="unified-labs-heading" className="sr-only">
            Laboratoires et modules intégrés
          </h2>
          {UNIFIED_LABS.map((lab) => (
            <article
              key={lab.id}
              className={`h-full flex flex-col justify-between rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 transition-colors hover:bg-light-surface-container dark:hover:bg-dark-surface-container ${lab.hoverBorderClass}`}
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-2.5 font-mono text-[12px]">
                  <span className={`font-semibold tabular-nums ${lab.codeToneClass}`}>
                    {lab.index} · {lab.code}
                  </span>
                  <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {lab.domain}
                  </span>
                </div>

                <h3 className="font-headline text-[19px] font-bold leading-snug text-light-on-surface dark:text-dark-on-surface">
                  {lab.title}
                </h3>
                <p className="mt-2.5 text-[14px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {lab.summary}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {lab.quickLinks.map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      className="text-[12px] font-label px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest hover:border-light-primary dark:hover:border-dark-primary text-light-on-surface dark:text-dark-on-surface transition-colors whitespace-nowrap"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>

                {lab.note ? (
                  <p className="mt-3.5 flex items-start gap-1.5 text-[12px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <Info className="w-3.5 h-3.5 mt-0.5 shrink-0 text-light-tertiary dark:text-dark-tertiary" aria-hidden="true" />
                    <span>{lab.note}</span>
                  </p>
                ) : null}
              </div>

              <div className="mt-5 pt-4 border-t border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                <Link
                  to={lab.defaultPath}
                  className="inline-flex items-center gap-2 font-label text-[13px] font-semibold text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap"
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
