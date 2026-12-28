import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, FileDown, ShieldCheck, Layers } from 'lucide-react';
import {
  ExperimentRun,
  ExportRecord,
  NotificationItem,
  UserProfile,
  ValidationCase,
  ViewId,
} from '../../types/structuralab';
import { formatMetricValue } from '../../utils/scientific';
import femMeshVisual from '../../assets/images/fem_mesh_visual_1798419682556.jpg';

interface DashboardViewProps {
  profile: UserProfile;
  experiments: ExperimentRun[];
  totalArchivedCount: number;
  validationCases: ValidationCase[];
  notifications: NotificationItem[];
  exports: ExportRecord[];
  onNavigate: (view: ViewId, refId?: string) => void;
  onRunValidationSuite: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  experiments,
  totalArchivedCount,
  validationCases,
  notifications,
  exports,
  onNavigate,
  onRunValidationSuite,
}) => {
  const [imgError, setImgError] = useState(false);

  const passCount = validationCases.filter((c) => c.status === 'PASS').length;
  const unreadCount = notifications.filter((n) => !n.read).length;
  const recentRuns = experiments.slice(0, 4);
  const recentAlerts = notifications.slice(0, 3);
  const readyExports = exports.filter((e) => e.status === 'Prêt').length;

  return (
    <div className="flex flex-col gap-6">
      {/* Hero Overview Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 p-6 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between gap-5">
          <div className="flex flex-col gap-2">
            <span className="font-mono text-[12px] text-light-primary dark:text-dark-primary">
              StructuraLab · {profile.unitSystem === 'si_strict' ? 'SI Strict (m, kg, s, N, Pa)' : 'SI Ingénieur (mm, kN, MPa)'}
            </span>
            <h1 className="font-headline text-[24px] sm:text-[28px] font-bold leading-tight tracking-tight text-balance">
              Pilotage transversal de la validation numérique et des simulations
            </h1>
            <p className="font-body text-[14px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-2xl">
              Centralisez les cas tests de référence NAFEMS, le journal des exécutions reproductibles, les imports/exports scientifiques et la documentation mathématique depuis un seul environnement calibré.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onRunValidationSuite}
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-medium hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Voir la suite V&amp;V</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high font-label text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Ouvrir l&apos;historique</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Scientific Mesh Visual Panel */}
        <div className="lg:col-span-5 rounded-lg overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-[#0B1326] relative min-h-[200px] flex flex-col justify-end">
          {!imgError ? (
            <img
              src={femMeshVisual}
              alt="Maillage éléments finis de la plaque elliptique NAFEMS LE10"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#0B1326] via-[#17284A] to-[#0B1326] flex items-center justify-center">
              <Layers className="w-12 h-12 text-dark-primary/60" />
            </div>
          )}
          <div className="relative p-4 bg-gradient-to-t from-[#060E20]/95 via-[#060E20]/70 to-transparent text-[#DAE2FD]">
            <div className="font-mono text-[11px] text-[#93CCFF]">NAFEMS LE10 · Plaque elliptique Q8</div>
            <div className="flex items-baseline justify-between gap-2 mt-0.5">
              <span className="font-headline text-[15px] font-semibold">
                {formatMetricValue(-5370000, 'stress', profile.unitSystem, profile.significantDigits)}
              </span>
              <span className="font-mono text-[11px] text-[#6EE7B7] tabular-nums">
                Écart 0.19 % (PASS)
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column Metric Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('validation')}
          className="p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary/60 dark:hover:border-dark-primary/60 text-left transition-colors cursor-pointer"
        >
          <span className="block font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Cas tests V&amp;V conformes
          </span>
          <span className="block mt-1.5 font-mono text-[22px] font-bold tabular-nums text-light-success dark:text-dark-success">
            {passCount}/{validationCases.length}
          </span>
          <span className="block mt-1 font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Référentiels NAFEMS · ACADS
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('history')}
          className="p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary/60 dark:hover:border-dark-primary/60 text-left transition-colors cursor-pointer"
        >
          <span className="block font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Exécutions archivées
          </span>
          <span className="block mt-1.5 font-mono text-[22px] font-bold tabular-nums">
            {totalArchivedCount}
          </span>
          <span className="block mt-1 font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Journal reproductible SHA-256
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('notifications')}
          className="p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary/60 dark:hover:border-dark-primary/60 text-left transition-colors cursor-pointer"
        >
          <span className="block font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Notifications non lues
          </span>
          <span className="block mt-1.5 font-mono text-[22px] font-bold tabular-nums text-light-primary dark:text-dark-primary">
            {unreadCount}
          </span>
          <span className="block mt-1 font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Solveurs · Pédagogie · V&amp;V
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('io')}
          className="p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary/60 dark:hover:border-dark-primary/60 text-left transition-colors cursor-pointer"
        >
          <span className="block font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Exports scientifiques prêts
          </span>
          <span className="block mt-1.5 font-mono text-[22px] font-bold tabular-nums">
            {readyExports}
          </span>
          <span className="block mt-1 font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            VTU · LaTeX IMRaD · CSV
          </span>
        </button>
      </section>

      {/* Main Split: Recent Runs + Alerts */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recent Experiments Table */}
        <div className="lg:col-span-7 p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-[16px] font-semibold">
              Dernières exécutions reproductibles
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="text-[12px] font-label font-medium text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Tout voir →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <th className="py-2 pr-4 font-medium">Run ID</th>
                  <th className="py-2 pr-4 font-medium">Laboratoire</th>
                  <th className="py-2 pr-4 font-medium text-right">Durée</th>
                  <th className="py-2 font-medium text-right">Statut</th>
                </tr>
              </thead>
              <tbody className="font-mono text-[12px] tabular-nums divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {recentRuns.map((run) => (
                  <tr
                    key={run.id}
                    onClick={() => onNavigate('history', run.id)}
                    className="hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors cursor-pointer"
                  >
                    <td className="py-2.5 pr-4 whitespace-nowrap">{run.id}</td>
                    <td className="py-2.5 pr-4 font-body text-[12.5px]">{run.labName}</td>
                    <td className="py-2.5 pr-4 text-right whitespace-nowrap">
                      {run.durationSec.toFixed(2)} s
                    </td>
                    <td
                      className={`py-2.5 text-right whitespace-nowrap ${
                        run.status === 'Convergé'
                          ? 'text-light-success dark:text-dark-success'
                          : run.status === 'Limite'
                          ? 'text-light-tertiary dark:text-dark-tertiary'
                          : run.status === 'Brouillon'
                          ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                          : 'text-light-error dark:text-dark-error'
                      }`}
                    >
                      {run.status === 'Limite' || run.status === 'Brouillon' ? run.statusNote : run.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Alerts */}
        <div className="lg:col-span-5 p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-[16px] font-semibold">Alertes &amp; notifications récentes</h2>
            <button
              type="button"
              onClick={() => onNavigate('notifications')}
              className="text-[12px] font-label font-medium text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ouvrir →
            </button>
          </div>
          <div className="flex flex-col divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {recentAlerts.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => onNavigate(n.targetView, n.targetRefId)}
                className="py-3 first:pt-1 last:pb-1 text-left hover:opacity-85 transition-opacity cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                  <span
                    className={
                      n.severity === 'success'
                        ? 'text-light-success dark:text-dark-success'
                        : n.severity === 'warning'
                        ? 'text-light-tertiary dark:text-dark-tertiary'
                        : 'text-light-primary dark:text-dark-primary'
                    }
                  >
                    {n.sourceLabel} · {n.timestampLabel}
                  </span>
                  {!n.read && (
                    <span className="text-light-primary dark:text-dark-primary">Non lue</span>
                  )}
                </div>
                <p className="mt-1 font-title text-[13px] font-medium leading-snug text-light-on-surface dark:text-dark-on-surface">
                  {n.title}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom 3-Column Quick Entry Cards (mirroring Stitch docs rhythm) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('validation')}
          className="p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary/60 dark:hover:border-dark-primary/60 text-left flex flex-col gap-2 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] text-light-primary dark:text-dark-primary">
              BENCHMARKS V&amp;V
            </span>
            <CheckCircle2 className="w-4 h-4 text-light-success dark:text-dark-success" aria-hidden="true" />
          </div>
          <h3 className="font-headline text-[15px] font-semibold">
            Suite NAFEMS &amp; Analytiques
          </h3>
          <p className="text-[12.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Vérifiez LE10, Bishop ACADS 1a et le ressaut de Bélanger avec calculatrice interactive.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('io')}
          className="p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary/60 dark:hover:border-dark-primary/60 text-left flex flex-col gap-2 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] text-light-primary dark:text-dark-primary">
              STEP · GMSH · VTK
            </span>
            <FileDown className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true" />
          </div>
          <h3 className="font-headline text-[15px] font-semibold">
            Imports &amp; Exports scientifiques
          </h3>
          <p className="text-[12.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Importez des maillages (.msh, .step, .csv) et générez vos rapports LaTeX IMRaD ou VTU.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('docs')}
          className="p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary/60 dark:hover:border-dark-primary/60 text-left flex flex-col gap-2 transition-colors cursor-pointer"
        >
          <span className="font-mono text-[11px] text-light-primary dark:text-dark-primary">
            DOCUMENTATION SI
          </span>
          <h3 className="font-headline text-[15px] font-semibold">
            Formulations &amp; SDK Plugins
          </h3>
          <p className="text-[12.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Théorie EF, conventions de signes N, V, M, convertisseur SI et exemples Python/HDF5.
          </p>
        </button>
      </section>
    </div>
  );
};
