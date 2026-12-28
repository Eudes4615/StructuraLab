import React from 'react';
import { Sparkles } from 'lucide-react';
import {
  createPinnedN5Model,
  createStiffenedModel,
} from '../../data/catalog';
import { getSection, solveStructuralModel } from '../../lib/structuralSolver';
import type { StructuralModel } from '../../types';

interface ScenarioComparisonStageProps {
  model: StructuralModel;
  onOpenAiTutor: (prompt?: string) => void;
}

export function ScenarioComparisonStage({
  model,
  onOpenAiTutor,
}: ScenarioComparisonStageProps) {
  const baselineRes = solveStructuralModel(model);
  const stiffModel = createStiffenedModel(model);
  const stiffRes = solveStructuralModel(stiffModel);
  const pinnedModel = createPinnedN5Model(model);
  const pinnedRes = solveStructuralModel(pinnedModel);

  const scenarios = [
    {
      id: 'A',
      label: `A: ${getSection(model.sectionId).name} Rigid (Active)`,
      res: baselineRes,
      colorClass: 'text-light-primary dark:text-dark-primary',
      dashed: false,
    },
    {
      id: 'B',
      label: 'B: IPE 330 Stiffened',
      res: stiffRes,
      colorClass: 'text-light-success dark:text-dark-success',
      dashed: false,
    },
    {
      id: 'C',
      label: `C: ${getSection(model.sectionId).name} Pinned Joint N5`,
      res: pinnedRes,
      colorClass: 'text-light-tertiary dark:text-dark-tertiary',
      dashed: true,
    },
  ];

  const maxDefl = Math.max(
    1,
    ...scenarios.map((s) => s.res.maxDeflectionMm)
  );

  const buildSpanPath = (res: typeof baselineRes) => {
    const beam1 = res.memberResults['B1'];
    const beam2 = res.memberResults['B2'];
    if (!beam1 || !beam2) return '';
    const scaleY = 112 / maxDefl;
    const pts: string[] = [];
    beam1.samples.forEach((sp, idx) => {
      const x = 60 + (idx / (beam1.samples.length - 1)) * 320;
      const y = 30 - sp.uGlobalZ * scaleY;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    });
    beam2.samples.forEach((sp, idx) => {
      if (idx === 0) return;
      const x = 380 + (idx / (beam2.samples.length - 1)) * 320;
      const y = 30 - sp.uGlobalZ * scaleY;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    });
    return pts.join(' ');
  };

  return (
    <main className="flex-1 p-4 lg:p-6 flex flex-col gap-6 max-w-[1440px] w-full mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-headline text-xl font-semibold">
          Parametric Scenario Comparison — {model.code}
        </h1>
        <button
          type="button"
          onClick={() =>
            onOpenAiTutor(
              `Compare Scenario A (${getSection(model.sectionId).name} Rigid: δ=${baselineRes.maxDeflectionMm.toFixed(1)} mm, mass=${Math.round(baselineRes.steelMassKg)} kg, util=${baselineRes.utilizationRatioPct}%), Scenario B (IPE 330 Stiffened: δ=${stiffRes.maxDeflectionMm.toFixed(1)} mm, mass=${Math.round(stiffRes.steelMassKg)} kg, util=${stiffRes.utilizationRatioPct}%), and Scenario C (Pinned N5: δ=${pinnedRes.maxDeflectionMm.toFixed(1)} mm, util=${pinnedRes.utilizationRatioPct}%). Which design balances stiffness and steel economy best?`
            )
          }
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container text-xs font-medium hover:opacity-90 transition-opacity"
        >
          <Sparkles className="w-4 h-4" />
          <span>Ask AI Tutor to Interpret Tradeoffs</span>
        </button>
      </div>

      {/* Overlay Deflection Comparison Chart */}
      <div className="p-5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-headline text-base font-semibold">
            Overlaid Span Deflection δz(x) Comparison
          </h2>
          <div className="flex flex-wrap items-center gap-4 font-mono text-xs">
            <span className="text-light-primary dark:text-dark-primary">
              ― A: {getSection(model.sectionId).name} Rigid
            </span>
            <span className="text-light-success dark:text-dark-success">
              ― B: IPE 330 Stiffened
            </span>
            <span className="text-light-tertiary dark:text-dark-tertiary">
              - - C: Pinned Joint N5
            </span>
          </div>
        </div>

        <svg
          viewBox="0 0 760 175"
          className="w-full h-auto"
          role="img"
          aria-label="Overlaid deflection curves comparing Scenarios A, B, and C across both spans"
        >
          <line x1="60" y1="30" x2="700" y2="30" stroke="currentColor" strokeOpacity="0.25" />
          <line x1="380" y1="22" x2="380" y2="38" stroke="currentColor" strokeOpacity="0.4" />
          {scenarios.map((sc) => (
            <polyline
              key={sc.id}
              points={buildSpanPath(sc.res)}
              fill="none"
              stroke="currentColor"
              strokeWidth={sc.dashed ? 2 : 2.5}
              strokeDasharray={sc.dashed ? '6 4' : undefined}
              className={sc.colorClass}
            />
          ))}
          <text
            x="220"
            y="162"
            textAnchor="middle"
            fontFamily="Space Mono, monospace"
            fontSize="11"
            fill="currentColor"
            className="text-light-tertiary dark:text-dark-tertiary"
          >
            δC = {pinnedRes.maxDeflectionMm.toFixed(1)} mm · δA = {baselineRes.maxDeflectionMm.toFixed(1)} mm · δB = {stiffRes.maxDeflectionMm.toFixed(1)} mm
          </text>
        </svg>
      </div>

      {/* Comparison Table */}
      <div className="w-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
            <tr>
              <th className="px-4 py-2.5 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Scenario
              </th>
              <th className="px-4 py-2.5 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                Steel Mass (kg)
              </th>
              <th className="px-4 py-2.5 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                Max Mz (kN·m)
              </th>
              <th className="px-4 py-2.5 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                Max δz (mm)
              </th>
              <th className="px-4 py-2.5 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                Buckling λcr
              </th>
              <th className="px-4 py-2.5 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                Utilization
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant font-mono text-xs">
            {scenarios.map((sc) => (
              <tr key={sc.id}>
                <td className={`px-4 py-3 font-body text-sm font-semibold ${sc.colorClass}`}>
                  {sc.label}
                </td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {Math.round(sc.res.steelMassKg).toLocaleString()} kg
                </td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {sc.res.maxMomentSignedKNm.toFixed(1)}
                </td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {sc.res.maxDeflectionMm.toFixed(1)}
                </td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {sc.res.bucklingFactor.toFixed(2)}
                </td>
                <td
                  className={`px-4 py-3 text-right tabular-nums font-semibold ${
                    sc.res.utilizationRatioPct > 80
                      ? 'text-light-tertiary dark:text-dark-tertiary'
                      : 'text-light-success dark:text-dark-success'
                  }`}
                >
                  {sc.res.utilizationRatioPct.toFixed(1)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
