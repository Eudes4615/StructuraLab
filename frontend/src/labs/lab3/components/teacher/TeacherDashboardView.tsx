import { ArrowRight } from 'lucide-react';
import type { ScreenId } from '../../types';

interface TeacherDashboardViewProps {
  studentCount: number;
  onNavigate: (screen: ScreenId) => void;
}

export function TeacherDashboardView({
  studentCount,
  onNavigate,
}: TeacherDashboardViewProps) {
  return (
    <div className="p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md font-mono tabular-nums">
        <div className="p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Étudiants actifs
          </div>
          <div className="font-headline text-xl font-semibold text-light-primary dark:text-dark-primary mt-1">
            {studentCount}
          </div>
        </div>
        <div className="p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            TP rendus (semaine)
          </div>
          <div className="font-headline text-xl font-semibold text-light-success dark:text-dark-success mt-1">
            92 %
          </div>
        </div>
        <div className="p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Alertes conceptuelles
          </div>
          <div className="font-headline text-xl font-semibold text-light-tertiary dark:text-dark-tertiary mt-1">
            14
          </div>
        </div>
        <div className="p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Sessions Tuteur IA
          </div>
          <div className="font-headline text-xl font-semibold text-light-secondary dark:text-dark-secondary mt-1">
            312
          </div>
        </div>
      </div>

      {/* Main Split Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
        <section className="p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-2">
            <h1 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
              Alertes pédagogiques de cohorte
            </h1>
            <button
              type="button"
              onClick={() => onNavigate('students')}
              className="inline-flex items-center gap-1 font-label text-xs text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
            >
              <span>Voir les étudiants</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
          <div className="p-gutter-md rounded bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container font-body text-xs md:text-sm leading-relaxed">
            <strong>ING-GC3 (Génie Civil) :</strong> 19 étudiants sur 42 présentent une divergence sur les conditions aux limites d&apos;encastrement élastique dans le TP RDM-04.
          </div>
          <div className="p-gutter-md rounded bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-body text-xs md:text-sm leading-relaxed">
            <strong>Synthèse IA Enseignant :</strong> Recommandation de consacrer 10 min en amphi à la matrice de rigidité réduite avant le devoir de vendredi.
          </div>
        </section>

        <section className="p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
              Devoirs &amp; TP en cours
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('courses')}
              className="inline-flex items-center gap-1 font-label text-xs text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
            >
              <span>Gérer les cours</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
          <div className="flex flex-col gap-gutter-sm font-mono text-xs tabular-nums">
            <button
              type="button"
              onClick={() => onNavigate('evaluation')}
              className="p-gutter-md rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
            >
              <span className="text-light-on-surface dark:text-dark-on-surface">
                TP-04 · Poutre continue Hyperstatique
              </span>
              <span className="text-light-success dark:text-dark-success whitespace-nowrap shrink-0">
                39/42 rendus
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('exercises')}
              className="p-gutter-md rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
            >
              <span className="text-light-on-surface dark:text-dark-on-surface">
                DM-02 · Stabilité talus Bishop
              </span>
              <span className="text-light-primary dark:text-dark-primary whitespace-nowrap shrink-0">
                Échéance J-2
              </span>
            </button>
            <div className="p-gutter-md rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2">
              <span className="text-light-on-surface dark:text-dark-on-surface">
                Quiz-05 · Analyse dimensionnelle
              </span>
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap shrink-0">
                Clôturé · 15.9/20
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
