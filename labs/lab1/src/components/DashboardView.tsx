import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Droplets,
  FileText,
  FunctionSquare,
  Layers,
  Microscope,
  Plus,
  Ruler,
  Sparkles,
} from 'lucide-react';
import type { AppRoute, ProjectRecord, SolverRunRecord, StructuralStage } from '../types';
import type { NotificationItem } from './AppShell';
import { StatusBadge } from './Badges';

interface DashboardViewProps {
  projects: ProjectRecord[];
  searchQuery: string;
  runHistory: SolverRunRecord[];
  notifications: NotificationItem[];
  onNavigate: (route: AppRoute) => void;
  onOpenStructuralStage: (stage: StructuralStage, project?: ProjectRecord) => void;
  onCreateExperiment: () => void;
}

const LAB_CARDS: Array<{
  route: AppRoute;
  code: string;
  title: string;
  description: string;
  cta: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    route: 'lab-structural',
    code: 'LAB 01',
    title: 'Structural Mechanics',
    description:
      'Beams, columns, frames, N/V/M diagrams, deflection, buckling, and 2D/3D finite element analysis.',
    cta: 'Launch 2D/3D Solver',
    icon: Ruler,
  },
  {
    route: 'lab-geotech',
    code: 'LAB 02',
    title: 'Geotechnical Engineering',
    description:
      'Soil cross-sections, foundations, groundwater seepage, Mohr-Coulomb testing, and slope stability.',
    cta: 'Launch Cross-Section',
    icon: Layers,
  },
  {
    route: 'lab-hydraulics',
    code: 'LAB 03',
    title: 'Hydraulics',
    description:
      'Pipe networks, reservoirs, pumps, open channels, head losses, and Darcy-Weisbach flow fields.',
    cta: 'Launch Flow Network',
    icon: Droplets,
  },
  {
    route: 'lab-materials',
    code: 'LAB 04',
    title: 'Materials Science',
    description:
      'Tensile and compression testing machines, concrete, steel, composites, and live stress-strain curves.',
    cta: 'Launch Testing Rig',
    icon: Microscope,
  },
  {
    route: 'lab-math',
    code: 'LAB 05',
    title: 'Mathematics & Physics',
    description:
      'Differential equations, vector fields, beam bending ODEs, dynamics, and interactive phase plots.',
    cta: 'Launch Field Solver',
    icon: FunctionSquare,
  },
  {
    route: 'lab-robotics',
    code: 'LAB 06',
    title: 'Robotics & Mechanical Systems',
    description:
      'Planar robotic arms, inverse kinematics, joint torques, linkages, and trajectory planning.',
    cta: 'Launch Kinematics',
    icon: Cpu,
  },
];

export function DashboardView({
  projects,
  searchQuery,
  runHistory,
  notifications,
  onNavigate,
  onOpenStructuralStage,
  onCreateExperiment,
}: DashboardViewProps) {
  const q = searchQuery.trim().toLowerCase();
  const visibleProjects = projects
    .filter(
      (p) =>
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.engine.toLowerCase().includes(q)
    )
    .slice(0, 3);

  const visibleLabs = LAB_CARDS.filter(
    (l) =>
      !q ||
      l.title.toLowerCase().includes(q) ||
      l.description.toLowerCase().includes(q) ||
      l.code.toLowerCase().includes(q)
  );

  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <main className="flex-1 p-4 lg:p-6 flex flex-col gap-8 max-w-[1440px] w-full mx-auto">
      {/* Page Header & Quick Actions */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-headline text-[28px] md:text-[36px] leading-tight font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface">
              Engineering &amp; Research Overview
            </h1>
            <StatusBadge variant="neutral" label="Interactive Deterministic Kernels" />
          </div>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
            Construct physical models, execute deterministic numerical solvers, and inspect verified results with AI-assisted interpretation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onCreateExperiment}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-medium hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>New Experiment</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenStructuralStage('viewport')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant text-[13px] font-medium hover:bg-light-surface-container-highest dark:hover:bg-dark-surface-container-highest transition-colors whitespace-nowrap"
          >
            <span>Open Structural Lab</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('ai-tutor')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container text-[13px] font-medium hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4" />
            <span>Ask AI Tutor</span>
          </button>
        </div>
      </section>

      {/* Recent Projects */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-headline text-xl font-semibold">Recent Projects</h2>
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="text-[13px] font-medium text-light-primary dark:text-dark-primary hover:underline"
          >
            View All Projects
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {visibleProjects.map((project) => (
            <article
              key={project.id}
              className="h-full flex flex-col justify-between gap-3 p-4 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
            >
              <div className="flex flex-col gap-2">
                <header className="flex items-start justify-between gap-2">
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-mono text-xs text-light-primary dark:text-dark-primary">
                      {project.code} · {project.engine}
                    </span>
                    <h3 className="text-base font-semibold text-light-on-surface dark:text-dark-on-surface leading-snug">
                      {project.title}
                    </h3>
                  </div>
                  <StatusBadge
                    variant={
                      project.status === 'converged'
                        ? 'success'
                        : project.status === 'warning'
                        ? 'warning'
                        : 'error'
                    }
                    label={project.statusLabel}
                  />
                </header>
                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                  {project.summary}
                </p>
              </div>
              <footer className="flex items-center justify-between gap-2 pt-2.5 border-t border-light-outline-variant dark:border-dark-outline-variant">
                <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Updated {project.updatedAgo}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (project.id === 'prj-198') {
                      onNavigate('lab-geotech');
                    } else if (project.id === 'prj-191') {
                      onOpenStructuralStage('model', project);
                    } else if (project.modelPreset) {
                      onOpenStructuralStage('viewport', project);
                    } else {
                      onNavigate('lab-materials');
                    }
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface text-xs font-medium hover:bg-light-surface-container-highest dark:hover:bg-dark-surface-container-highest transition-colors whitespace-nowrap"
                >
                  {project.actionLabel}
                </button>
              </footer>
            </article>
          ))}
        </div>
      </section>

      {/* Available Scientific Laboratories */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-headline text-xl font-semibold">Available Laboratories</h2>
          <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            6 Active Engines · Extensible Plugin Architecture
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
          {visibleLabs.map((lab) => {
            const Icon = lab.icon;
            return (
              <button
                key={lab.route}
                type="button"
                onClick={() => onNavigate(lab.route)}
                className="text-left h-full flex flex-col justify-between gap-3 p-4 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-light-primary dark:text-dark-primary">
                      <Icon className="w-[18px] h-[18px]" />
                      {lab.code}
                    </span>
                    <span className="font-mono text-xs text-light-success dark:text-dark-success">
                      READY
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
                    {lab.title}
                  </h3>
                  <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                    {lab.description}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2.5 border-t border-light-outline-variant dark:border-dark-outline-variant text-xs font-medium text-light-primary dark:text-dark-primary">
                  <span>{lab.cta}</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Lower Split Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 cols */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Recent Experiments Table */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-xl font-semibold">Recent Experiments</h2>
              <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Verified Runs
              </span>
            </div>
            <div className="w-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
                  <tr>
                    <th className="px-4 py-2.5 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Experiment
                    </th>
                    <th className="px-4 py-2.5 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Solver State
                    </th>
                    <th className="px-4 py-2.5 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                      Output
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                  {runHistory.slice(0, 1).map((r) => (
                    <tr
                      key={r.id}
                      onClick={() => onOpenStructuralStage('viewport')}
                      className="cursor-pointer hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="flex flex-col">
                          <span className="text-sm font-medium">
                            PRJ-204 {r.sectionName} — {r.materialName}
                          </span>
                          <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            Structural Mechanics · Run #{r.runNumber}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`font-mono text-xs ${
                            r.status === 'converged'
                              ? 'text-light-success dark:text-dark-success'
                              : r.status === 'warning'
                              ? 'text-light-tertiary dark:text-dark-tertiary'
                              : 'text-light-error dark:text-dark-error'
                          }`}
                        >
                          {r.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-[13px] tabular-nums">
                        Mz = {r.maxMomentKNm.toFixed(1)} kN·m
                      </td>
                    </tr>
                  ))}
                  <tr
                    onClick={() => onNavigate('lab-hydraulics')}
                    className="cursor-pointer hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex flex-col">
                        <span className="text-sm">Loop Network Hardy-Cross</span>
                        <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          Hydraulics
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs text-light-tertiary dark:text-dark-tertiary">
                        MAX ITER (WARN)
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[13px] tabular-nums">
                      ΔH = 4.82 m
                    </td>
                  </tr>
                  <tr
                    onClick={() => onNavigate('lab-materials')}
                    className="cursor-pointer hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex flex-col">
                        <span className="text-sm">ASTM A36 Tensile Coupon</span>
                        <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          Materials Science
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs text-light-success dark:text-dark-success">
                        CONVERGED
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[13px] tabular-nums">
                      σy = 250.0 MPa
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Learning Progress */}
          <div className="flex flex-col gap-3 p-4 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-xl font-semibold">Learning Progress</h2>
              <button
                type="button"
                onClick={() => onNavigate('learning')}
                className="text-xs font-medium text-light-primary dark:text-dark-primary hover:underline"
              >
                Open Curriculum
              </button>
            </div>
            <div className="flex flex-col gap-3">
              {[
                { label: 'Euler-Bernoulli Beam Theory & N/V/M', pct: 92, color: 'bg-light-success dark:bg-dark-success', text: 'text-light-success dark:text-dark-success' },
                { label: 'Mohr-Coulomb Shear Strength & Slope Stability', pct: 76, color: 'bg-light-primary dark:bg-dark-primary', text: 'text-light-primary dark:text-dark-primary' },
                { label: 'Hydraulic Pipe Network Convergence', pct: 64, color: 'bg-light-tertiary dark:bg-dark-tertiary', text: 'text-light-tertiary dark:text-dark-tertiary' },
              ].map((m) => (
                <div key={m.label} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm">{m.label}</span>
                    <span className={`font-mono text-xs tabular-nums shrink-0 ${m.text}`}>
                      {m.pct}% Mastery
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest overflow-hidden">
                    <div className={`h-full rounded-full ${m.color}`} style={{ width: `${m.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 5 cols */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Suggested Activities (AI Interpretation) */}
          <div className="flex flex-col gap-3 p-4 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-xl font-semibold">Suggested Activities</h2>
              <StatusBadge variant="ai" label="AI Interpretation" />
            </div>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Based on verified solver outputs from your last three runs:
            </p>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() =>
                  onOpenStructuralStage(
                    'model',
                    projects.find((p) => p.id === 'prj-191')
                  )
                }
                className="text-left p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary transition-colors flex flex-col gap-1"
              >
                <span className="text-sm font-semibold">Resolve Support Singularity in PRJ-191</span>
                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Add a pinned or roller constraint with Ux locked to eliminate rigid-body translation before re-running buckling eigenvalues.
                </p>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('lab-hydraulics')}
                className="text-left p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary transition-colors flex flex-col gap-1"
              >
                <span className="text-sm font-semibold">Complete Hydraulics Tolerance Exercise</span>
                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Compare Darcy-Weisbach head loss residuals down to ε = 10⁻⁵ across loop iterations.
                </p>
              </button>
            </div>
          </div>

          {/* Notifications */}
          <div className="flex flex-col gap-3 p-4 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-xl font-semibold">Notifications</h2>
              <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {unreadCount} Unread
              </span>
            </div>
            <ul className="flex flex-col divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {notifications.map((n) => (
                <li key={n.id} className="py-2.5 flex items-start gap-2.5">
                  {n.kind === 'success' ? (
                    <CheckCircle2 className="w-[18px] h-[18px] text-light-success dark:text-dark-success mt-0.5 shrink-0" />
                  ) : n.kind === 'warning' ? (
                    <AlertTriangle className="w-[18px] h-[18px] text-light-tertiary dark:text-dark-tertiary mt-0.5 shrink-0" />
                  ) : (
                    <FileText className="w-[18px] h-[18px] text-light-primary dark:text-dark-primary mt-0.5 shrink-0" />
                  )}
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs">{n.text}</span>
                    <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {n.time}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
