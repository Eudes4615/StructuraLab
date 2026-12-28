import React, { useState } from 'react';
import {
  ArrowRight,
  Download,
  GraduationCap,
  ShieldCheck,
  Users,
} from 'lucide-react';
import type { AppRoute, StructuralModel, SolverResult, StructuralStage } from '../types';
import { StatusBadge } from './Badges';

interface PlatformSectionsViewProps {
  section: 'learning' | 'research' | 'teacher' | 'admin';
  model: StructuralModel;
  result: SolverResult;
  onNavigate: (route: AppRoute) => void;
  onOpenStage: (stage: StructuralStage) => void;
}

export function PlatformSectionsView({
  section,
  model,
  result,
  onNavigate,
  onOpenStage,
}: PlatformSectionsViewProps) {
  const [exportDone, setExportDone] = useState(false);

  if (section === 'learning') {
    const modules = [
      { title: '1. Equilibrium & Direct Stiffness Method', pct: 100, lab: 'lab-structural' as AppRoute, stage: 'model' as StructuralStage },
      { title: '2. Portal Frame Moment Distribution', pct: 74, lab: 'lab-structural' as AppRoute, stage: 'viewport' as StructuralStage },
      { title: '3. Eurocode 3 Deflection & Yield Checks', pct: 58, lab: 'lab-structural' as AppRoute, stage: 'stress' as StructuralStage },
      { title: '4. Mohr-Coulomb Slope Stability', pct: 42, lab: 'lab-geotech' as AppRoute },
      { title: '5. Hardy-Cross Loop Hydraulics', pct: 35, lab: 'lab-hydraulics' as AppRoute },
    ];

    return (
      <main className="flex-1 p-4 lg:p-6 flex flex-col gap-5">
        <header className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <div className="flex items-center gap-2.5">
            <GraduationCap className="w-6 h-6 text-light-primary dark:text-dark-primary" />
            <div>
              <h1 className="font-headline text-2xl font-semibold">Learning Path</h1>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Structured computational mechanics modules paired with live solvers.
              </p>
            </div>
          </div>
          <StatusBadge variant="success" label="CE-302 Track" />
        </header>

        <div className="flex flex-col gap-3">
          {modules.map((mod) => (
            <div
              key={mod.title}
              className="p-4 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-4"
            >
              <div className="flex-1 min-w-60 flex flex-col gap-2">
                <div className="flex items-center justify-between text-sm font-medium">
                  <span>{mod.title}</span>
                  <span className="font-mono text-xs tabular-nums text-light-primary dark:text-dark-primary">
                    {mod.pct}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-light-surface-container-highest dark:bg-dark-surface-container-highest overflow-hidden">
                  <div
                    className="h-full rounded-full bg-light-primary dark:bg-dark-primary"
                    style={{ width: `${mod.pct}%` }}
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (mod.stage) onOpenStage(mod.stage);
                  else onNavigate(mod.lab);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-xs font-medium hover:text-light-primary dark:hover:text-dark-primary whitespace-nowrap"
              >
                <span>Open Lab</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </main>
    );
  }

  if (section === 'research') {
    const handleExportJson = () => {
      const payload = JSON.stringify({ model, result, exportedAt: new Date().toISOString() }, null, 2);
      const blob = new Blob([payload], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${model.code.toLowerCase()}-results.json`;
      a.click();
      URL.revokeObjectURL(url);
      setExportDone(true);
      window.setTimeout(() => setExportDone(false), 2000);
    };

    return (
      <main className="flex-1 p-4 lg:p-6 flex flex-col gap-5">
        <header className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <div>
            <h1 className="font-headline text-2xl font-semibold">Research &amp; Reproducibility</h1>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Export deterministic input decks and verified solver arrays for archival peer review.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs font-medium whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>{exportDone ? 'Exported JSON' : 'Export Active Deck'}</span>
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InfoCard title="Active Dataset" value={`${model.code} · ${model.nodes.length} Nodes`} detail={`${model.members.length} elements, ${result.dofTotal} DOFs`} />
          <InfoCard title="Equilibrium Residual" value={`${result.equilibriumResidualKN.toExponential(1)} kN`} detail="Direct Stiffness Method (IEEE-754)" />
          <InfoCard title="Solver Kernel" value="FEA-EB-2D v2.4" detail={`Runtime ${result.runtimeMs.toFixed(1)} ms`} />
        </div>
      </main>
    );
  }

  if (section === 'teacher') {
    const cohorts = [
      { id: 'ce302-a', name: 'CE-302 Lab A — Portal Frames', submitted: '28 / 32', status: 'warning' as const, label: 'Due Friday 17:00' },
      { id: 'ce302-b', name: 'CE-302 Lab B — Column Buckling', submitted: '31 / 32', status: 'success' as const, label: 'Graded' },
      { id: 'ge401', name: 'GE-401 — Slope Strength Reduction', submitted: '19 / 24', status: 'warning' as const, label: 'In Review' },
    ];
    return (
      <main className="flex-1 p-4 lg:p-6 flex flex-col gap-5">
        <header className="flex items-center gap-2.5 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <Users className="w-6 h-6 text-light-primary dark:text-dark-primary" />
          <div>
            <h1 className="font-headline text-2xl font-semibold">Teacher Dashboard</h1>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Monitor lab submissions and distribute verified starter models.
            </p>
          </div>
        </header>
        <div className="rounded-md overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant">
          <table className="w-full text-left text-xs">
            <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <tr>
                <th className="px-4 py-2.5 font-medium">Course Module</th>
                <th className="px-4 py-2.5 font-medium">Submissions</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container">
              {cohorts.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3 font-medium">{c.name}</td>
                  <td className="px-4 py-3 font-mono tabular-nums">{c.submitted}</td>
                  <td className="px-4 py-3">
                    <StatusBadge variant={c.status} label={c.label} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 p-4 lg:p-6 flex flex-col gap-5">
      <header className="flex items-center gap-2.5 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <ShieldCheck className="w-6 h-6 text-light-primary dark:text-dark-primary" />
        <div>
          <h1 className="font-headline text-2xl font-semibold">Administration &amp; Solver Registry</h1>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Manage unit systems, convergence tolerances, and installed laboratory modules.
          </p>
        </div>
      </header>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <InfoCard title="Unit System" value="SI (kN, m, MPa)" detail="Locked globally across solvers" />
        <InfoCard title="Tolerance" value="1.0e-8" detail="Equilibrium residual threshold" />
        <InfoCard title="Installed Engines" value="6 Active" detail="Structural, Geotech, Hydraulics, Materials, Math, Robotics" />
      </div>
    </main>
  );
}

function InfoCard({ title, value, detail }: { title: string; value: string; detail: string }) {
  return (
    <div className="p-4 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1">
      <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {title}
      </span>
      <span className="font-mono text-lg font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
        {value}
      </span>
      <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {detail}
      </span>
    </div>
  );
}
