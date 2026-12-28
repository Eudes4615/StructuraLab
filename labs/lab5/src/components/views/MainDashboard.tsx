import React from 'react';
import {
  ArrowRight,
  FlaskConical,
  GraduationCap,
  ShieldCheck,
} from 'lucide-react';
import { RouteId, ReproRun, ResearchProject } from '../../types';
import { ROUTES } from '../../data/seedData';

interface MainDashboardProps {
  onNavigate: (route: RouteId) => void;
  runs: ReproRun[];
  projects: ResearchProject[];
  activePluginsCount: number;
  activePoliciesCount: number;
  totalPoliciesCount: number;
}

export const MainDashboardView: React.FC<MainDashboardProps> = ({
  onNavigate,
  runs,
  projects,
  activePluginsCount,
  activePoliciesCount,
  totalPoliciesCount,
}) => {
  const researcherRoutes = ROUTES.filter((r) => r.workspace === 'researcher');
  const teacherRoutes = ROUTES.filter((r) => r.workspace === 'teacher');
  const adminRoutes = ROUTES.filter((r) => r.workspace === 'admin');

  return (
    <div className="flex flex-col gap-6">
      {/* Intro Hero Band */}
      <section className="p-6 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="max-w-2xl">
          <div className="font-mono text-[12px] text-light-primary dark:text-dark-primary">
            StructuraLab · Environnement unifié
          </div>
          <h1 className="font-headline text-[24px] sm:text-[28px] font-bold tracking-tight mt-1 text-balance">
            Simulation numérique, pédagogie paramétrée et gouvernance IA
          </h1>
          <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2 leading-relaxed">
            Accédez à l’ensemble des 15 modules de la plateforme répartis entre la recherche reproductible, l’enseignement d’ingénierie et l’administration du cluster scientifique.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('researcher-dashboard')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-medium cursor-pointer"
          >
            <span>Ouvrir Espace Chercheur</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('ai-governance')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded border border-light-secondary dark:border-dark-secondary text-light-secondary dark:text-dark-secondary hover:bg-light-secondary-container/15 dark:hover:bg-dark-secondary-container/25 font-label text-[13px] font-medium cursor-pointer"
          >
            <span>Gouvernance IA</span>
          </button>
        </div>
      </section>

      {/* Global KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 font-mono tabular-nums">
        <button
          type="button"
          onClick={() => onNavigate('research-projects')}
          className="text-left p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary transition-colors cursor-pointer"
        >
          <div className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Projets de recherche
          </div>
          <div className="font-headline text-[22px] font-semibold text-light-primary dark:text-dark-primary mt-1">
            {projects.length} actifs
          </div>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('researcher-dashboard')}
          className="text-left p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary transition-colors cursor-pointer"
        >
          <div className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Reproductibilité SHA-256
          </div>
          <div className="font-headline text-[22px] font-semibold text-light-success dark:text-dark-success mt-1">
            100 %
          </div>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('plugins-center')}
          className="text-left p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary transition-colors cursor-pointer"
        >
          <div className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Extensions WASM actives
          </div>
          <div className="font-headline text-[22px] font-semibold mt-1">
            {activePluginsCount} signées
          </div>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('ai-governance')}
          className="text-left p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-secondary dark:hover:border-dark-secondary transition-colors cursor-pointer"
        >
          <div className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Garde-fous IA actifs
          </div>
          <div className="font-headline text-[22px] font-semibold text-light-secondary dark:text-dark-secondary mt-1">
            {activePoliciesCount} / {totalPoliciesCount}
          </div>
        </button>
      </div>

      {/* 3 Workspaces Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
        {/* Espace Chercheur */}
        <section className="p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
          <div className="flex items-center gap-2.5 pb-2 border-b border-light-outline-variant/60 dark:border-dark-outline-variant">
            <FlaskConical className="w-4 h-4 text-light-primary dark:text-dark-primary" />
            <h2 className="font-headline text-[16px] font-semibold">Espace Chercheur</h2>
          </div>
          <div className="flex flex-col gap-1">
            {researcherRoutes.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => onNavigate(r.id)}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded text-[13px] text-left hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors cursor-pointer group"
              >
                <span className="truncate">{r.sidebarLabel}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-40 group-hover:opacity-100 text-light-primary dark:text-dark-primary transition-opacity" />
              </button>
            ))}
          </div>
        </section>

        {/* Espace Enseignant */}
        <section className="p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
          <div className="flex items-center gap-2.5 pb-2 border-b border-light-outline-variant/60 dark:border-dark-outline-variant">
            <GraduationCap className="w-4 h-4 text-light-primary dark:text-dark-primary" />
            <h2 className="font-headline text-[16px] font-semibold">Espace Enseignant</h2>
          </div>
          <div className="flex flex-col gap-1">
            {teacherRoutes.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => onNavigate(r.id)}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded text-[13px] text-left hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors cursor-pointer group"
              >
                <span className="truncate">{r.sidebarLabel}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-40 group-hover:opacity-100 text-light-primary dark:text-dark-primary transition-opacity" />
              </button>
            ))}
          </div>
          <div className="mt-auto p-3.5 rounded bg-light-surface-container dark:bg-dark-surface-container font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
            Semestre S7 · ING-GC3 (42) &amp; L3-MECA (48) · Accréditation CTI active
          </div>
        </section>

        {/* Administration */}
        <section className="p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
          <div className="flex items-center gap-2.5 pb-2 border-b border-light-outline-variant/60 dark:border-dark-outline-variant">
            <ShieldCheck className="w-4 h-4 text-light-primary dark:text-dark-primary" />
            <h2 className="font-headline text-[16px] font-semibold">Administration</h2>
          </div>
          <div className="flex flex-col gap-1">
            {adminRoutes.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => onNavigate(r.id)}
                className={`flex items-center justify-between gap-2 px-3 py-1.5 rounded text-[13px] text-left hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors cursor-pointer group ${
                  r.isAccentSecondary ? 'text-light-secondary dark:text-dark-secondary font-medium' : ''
                }`}
              >
                <span className="truncate">{r.sidebarLabel}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-40 group-hover:opacity-100 transition-opacity" />
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Recent Reproducible Runs Preview */}
      <section className="p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="font-headline text-[16px] font-semibold">
            Dernières exécutions certifiées
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('researcher-dashboard')}
            className="text-[12px] text-light-primary dark:text-dark-primary hover:underline font-medium cursor-pointer"
          >
            Voir tout le journal →
          </button>
        </div>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant font-label text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <th className="py-2 pr-4">Run ID</th>
              <th className="py-2 pr-4">Étude</th>
              <th className="py-2 pr-4">Solveur &amp; Version</th>
              <th className="py-2">Empreinte</th>
            </tr>
          </thead>
          <tbody className="font-mono text-[12px] tabular-nums divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant">
            {runs.slice(0, 3).map((run) => (
              <tr key={run.id}>
                <td className="py-2.5 pr-4 text-light-primary dark:text-dark-primary font-semibold whitespace-nowrap">
                  {run.id}
                </td>
                <td className="py-2.5 pr-4 font-body text-[13px] min-w-[200px]">{run.study}</td>
                <td className="py-2.5 pr-4 whitespace-nowrap text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {run.solver}
                </td>
                <td className="py-2.5 text-light-success dark:text-dark-success whitespace-nowrap">
                  {run.fingerprintShort}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
};
