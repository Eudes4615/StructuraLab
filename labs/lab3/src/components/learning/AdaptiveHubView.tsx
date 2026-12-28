import { ArrowRight, Check, Sparkles } from 'lucide-react';
import type { RetentionItem, ScreenId } from '../../types';

interface AdaptiveHubViewProps {
  retentionItems: RetentionItem[];
  onReviewRetention: (id: string) => void;
  onNavigate: (screen: ScreenId) => void;
  onOpenExercise: (exerciseId: string) => void;
}

export function AdaptiveHubView({
  retentionItems,
  onReviewRetention,
  onNavigate,
  onOpenExercise,
}: AdaptiveHubViewProps) {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg p-gutter-lg lg:p-gutter-xl">
      <section className="xl:col-span-8 flex flex-col gap-gutter-lg">
        {/* Adaptive Recommendation Banner (Violet) */}
        <div className="p-gutter-lg rounded-lg bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container border border-light-secondary dark:border-dark-secondary flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-md">
          <div className="flex items-start gap-gutter-md">
            <Sparkles className="w-6 h-6 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <span className="font-mono text-xs uppercase tracking-wider opacity-90">
                Recommandation adaptative · Modèle BKT
              </span>
              <h1 className="font-headline text-base md:text-lg font-semibold leading-snug">
                Prochaine étape ciblée : Flambement d&apos;Euler &amp; Élancement critique
              </h1>
              <p className="font-body text-xs md:text-sm opacity-90 leading-relaxed max-w-2xl">
                Votre précision sur les diagrammes M(x) atteint 94 %, mais 2 erreurs récentes sur la longueur de flambement L_k justifient un atelier guidé de 15 min.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('exercises')}
            className="px-4 py-2 rounded bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary font-label text-xs font-semibold whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity cursor-pointer"
          >
            Démarrer l&apos;atelier
          </button>
        </div>

        {/* Active Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
          <article className="p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm font-mono text-xs tabular-nums">
              <span className="text-light-primary dark:text-dark-primary font-semibold">
                MODULE RDM-204
              </span>
              <span className="text-light-success dark:text-dark-success font-medium">
                92 % maîtrisé
              </span>
            </div>
            <h2 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
              Flexion hyperstatique &amp; Théorème de Castigliano
            </h2>
            <p className="font-body text-xs md:text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
              Couplage laboratoire : poutre continue à 3 appuis, vérification de flèche admissible L/300.
            </p>
            <div className="flex items-center justify-between pt-gutter-sm mt-auto border-t border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                Prérequis : 4/4 validés
              </span>
              <button
                type="button"
                onClick={() => onNavigate('lab-mechanics')}
                className="inline-flex items-center gap-1 text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Ouvrir le labo</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </article>

          <article className="p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm font-mono text-xs tabular-nums">
              <span className="text-light-tertiary dark:text-dark-tertiary font-semibold">
                MODULE GEO-108
              </span>
              <span className="text-light-tertiary dark:text-dark-tertiary font-medium">
                En cours · 61 %
              </span>
            </div>
            <h2 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
              Stabilité des pentes · Méthode de Bishop simplifiée
            </h2>
            <p className="font-body text-xs md:text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
              Analyse de la pression interstitielle u_w et sensibilité du facteur de sécurité F_s.
            </p>
            <div className="flex items-center justify-between pt-gutter-sm mt-auto border-t border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Alerte : réviser Mohr-Coulomb
              </span>
              <button
                type="button"
                onClick={() => onOpenExercise('ex-geo-04')}
                className="inline-flex items-center gap-1 text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Ouvrir l&apos;exercice</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>

        {/* Quick access strip to Labs */}
        <div className="p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
              Passerelles directes vers les simulateurs
            </h2>
            <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              5 laboratoires interactifs
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-sm font-mono text-xs">
            {[
              { id: 'lab-math' as ScreenId, code: '05', title: 'Mathématiques', sub: 'Van der Pol · RK4' },
              { id: 'lab-physics' as ScreenId, code: '06', title: 'Physique', sub: 'FDTD · Interférences' },
              { id: 'lab-robotics' as ScreenId, code: '07', title: 'Robotique', sub: 'Cinématique 6-DDL' },
              { id: 'lab-hpc' as ScreenId, code: '08', title: 'Calcul Scientifique', sub: 'GMRES · CSR' },
              { id: 'lab-mechanics' as ScreenId, code: '09', title: 'Mécanique Générale', sub: 'Bielle-Manivelle' },
            ].map((lab) => (
              <button
                key={lab.id}
                type="button"
                onClick={() => onNavigate(lab.id)}
                className="p-gutter-md rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between text-light-primary dark:text-dark-primary mb-1">
                  <span>{lab.code} · {lab.title}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </div>
                <div className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {lab.sub}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SM-2 Memory Retention Sidebar */}
      <aside className="xl:col-span-4 p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md h-fit">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
            Rétention mémorielle (SM-2)
          </h2>
          <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Cliquez pour réviser
          </span>
        </div>
        <div className="flex flex-col gap-gutter-sm font-mono text-xs tabular-nums">
          {retentionItems.map((item) => {
            const statusColor =
              item.status === 'success'
                ? 'text-light-success dark:text-dark-success'
                : item.status === 'error'
                  ? 'text-light-error dark:text-dark-error'
                  : 'text-light-primary dark:text-dark-primary';

            return (
              <div
                key={item.id}
                className="p-gutter-md rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-body text-xs text-light-on-surface dark:text-dark-on-surface">
                    {item.label}
                  </span>
                  <span className={`${statusColor} font-semibold whitespace-nowrap shrink-0`}>
                    {item.retention} % · {item.schedule}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex-1 h-1.5 rounded bg-light-surface-container-highest dark:bg-dark-surface-container-highest overflow-hidden">
                    <div
                      className={`h-full rounded transition-all duration-300 ${
                        item.status === 'success'
                          ? 'bg-light-success dark:bg-dark-success'
                          : item.status === 'error'
                            ? 'bg-light-error dark:bg-dark-error'
                            : 'bg-light-primary dark:bg-dark-primary'
                      }`}
                      style={{ width: `${item.retention}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => onReviewRetention(item.id)}
                    className="inline-flex items-center gap-1 text-[11px] font-label text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {item.lastReviewed ? (
                      <>
                        <Check className="w-3 h-3" aria-hidden="true" />
                        <span>Révisé</span>
                      </>
                    ) : (
                      <span>Valider révision</span>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => onNavigate('diagnostic')}
          className="mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
        >
          Lancer un diagnostic rapide
        </button>
      </aside>
    </div>
  );
}
