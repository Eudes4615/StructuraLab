import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { getMaterial } from '../../lib/structuralSolver';
import type { SolverResult, StructuralModel, StructuralStage } from '../../types';

interface DeflectionStressStageProps {
  model: StructuralModel;
  result: SolverResult;
  onStageChange: (stage: StructuralStage) => void;
}

export function DeflectionStressStage({
  model,
  result,
  onStageChange,
}: DeflectionStressStageProps) {
  const [deformScale, setDeformScale] = useState(15);
  const [showGhost, setShowGhost] = useState(true);

  const material = getMaterial(model.materialId);
  const nodeMap = new Map(model.nodes.map((n) => [n.id, n]));
  const maxX = Math.max(12, ...model.nodes.map((n) => n.x));
  const maxZ = Math.max(4.5, ...model.nodes.map((n) => n.z));
  const slsLimitMm = 24.0;
  const slsPass = result.maxDeflectionMm <= slsLimitMm;

  const iso = (x: number, z: number) => ({
    sx: 110 + (x / maxX) * 460,
    sy: 250 - (z / maxZ) * 140 - Math.sin((x / maxX) * Math.PI) * 32,
  });

  const beams = model.members.filter((m) => m.kind === 'beam');
  const cols = model.members.filter((m) => m.kind === 'column');

  return (
    <main className="flex-1 grid grid-cols-1 xl:grid-cols-12">
      {/* 3D Isometric Stress & Deflection Viewport */}
      <section className="xl:col-span-8 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-b xl:border-b-0 xl:border-r border-light-outline-variant dark:border-dark-outline-variant p-5 lg:p-6 flex flex-col justify-between gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-headline text-xl font-semibold">
            3D Von Mises Stress (σvM) &amp; Deformed Shape ({deformScale}x)
          </h1>
          <span className="font-mono text-xs text-light-primary dark:text-dark-primary tabular-nums">
            Peak σvM = {result.maxVonMisesMPa.toFixed(1)} MPa ({result.utilizationRatioPct.toFixed(1)}% of fy)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <label className="flex items-center gap-2 font-mono">
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Deformation Scale:
            </span>
            <input
              type="range"
              min="5"
              max="30"
              step="1"
              value={deformScale}
              onChange={(e) => setDeformScale(Number(e.target.value))}
              className="w-32 accent-light-primary dark:accent-dark-primary"
            />
            <span className="tabular-nums w-8">{deformScale}x</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <input
              type="checkbox"
              checked={showGhost}
              onChange={(e) => setShowGhost(e.target.checked)}
              className="rounded accent-light-primary dark:accent-dark-primary w-4 h-4"
            />
            <span>Show Undeformed Ghost Wireframe</span>
          </label>
        </div>

        {/* 3D Isometric Stress Contour SVG */}
        <svg
          viewBox="0 0 720 320"
          className="w-full h-auto max-h-[320px]"
          role="img"
          aria-label="3D isometric portal frame showing Von Mises stress contours and deformed deflection curve"
        >
          <defs>
            <linearGradient id="stressGradLive" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="35%" stopColor="#10B981" />
              <stop offset="52%" stopColor="#F97316" />
              <stop offset="70%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
          </defs>

          {showGhost && (
            <g
              stroke="currentColor"
              strokeOpacity="0.22"
              strokeWidth="2"
              strokeDasharray="4 4"
              fill="none"
              className="text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              {model.members.map((m) => {
                const n1 = nodeMap.get(m.startNodeId);
                const n2 = nodeMap.get(m.endNodeId);
                if (!n1 || !n2) return null;
                const p1 = iso(n1.x, n1.z);
                const p2 = iso(n2.x, n2.z);
                return <line key={`g-${m.id}`} x1={p1.sx} y1={p1.sy} x2={p2.sx} y2={p2.sy} />;
              })}
            </g>
          )}

          {/* Deformed Columns */}
          <g stroke="url(#stressGradLive)" strokeWidth="10" strokeLinecap="round" fill="none">
            {cols.map((m) => {
              const mr = result.memberResults[m.id];
              if (!mr) return null;
              const p1 = iso(mr.samples[0].x, mr.samples[0].z);
              const last = mr.samples[mr.samples.length - 1];
              const p2 = iso(last.x, last.z);
              const dx = last.uGlobalX * deformScale * 0.08;
              return <line key={`d-${m.id}`} x1={p1.sx} y1={p1.sy} x2={p2.sx + dx} y2={p2.sy} />;
            })}

            {/* Deformed Beams */}
            {beams.map((m) => {
              const mr = result.memberResults[m.id];
              if (!mr) return null;
              const pts = mr.samples.map((sp) => {
                const p = iso(sp.x, sp.z);
                const dzPx = -sp.uGlobalZ * deformScale * 0.08;
                return `${p.sx.toFixed(1)},${(p.sy + dzPx).toFixed(1)}`;
              });
              return <polyline key={`db-${m.id}`} points={pts.join(' ')} />;
            })}
          </g>

          {/* Hotspot Callout */}
          {(() => {
            const pHot = iso(maxX / 2, maxZ);
            const pDef = iso(maxX * 0.25, maxZ);
            return (
              <>
                <circle
                  cx={pHot.sx}
                  cy={pHot.sy}
                  r="9"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="text-light-tertiary dark:text-dark-tertiary"
                />
                <text
                  x={pHot.sx + 16}
                  y={pHot.sy - 10}
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="11"
                  fill="currentColor"
                  className="text-light-tertiary dark:text-dark-tertiary"
                >
                  σvM,max = {result.maxVonMisesMPa.toFixed(1)} MPa ({result.maxMomentNodeOrMember})
                </text>
                <text
                  x={pDef.sx}
                  y={pDef.sy + 34}
                  textAnchor="middle"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="11"
                  fill="currentColor"
                  className="text-light-success dark:text-dark-success"
                >
                  δmax = {result.maxDeflectionMm.toFixed(1)} mm (L/{result.maxDeflectionSpanRatio})
                </text>
              </>
            );
          })()}

          {/* Legend */}
          <rect x="60" y="276" width="260" height="12" rx="3" fill="url(#stressGradLive)" />
          <g
            fontFamily="JetBrains Mono, monospace"
            fontSize="10"
            fill="currentColor"
            className="text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            <text x="60" y="304">0 MPa</text>
            <text x="165" y="304">{Math.round(material.fy_MPa * 0.4)} MPa</text>
            <text x="275" y="304">{Math.round(material.fy_MPa * 0.8)} MPa</text>
            <text x="348" y="286">Yield Limit fy = {material.fy_MPa} MPa</text>
          </g>
        </svg>
      </section>

      {/* Right Serviceability & Stress Breakdown */}
      <aside className="xl:col-span-4 bg-light-surface-container-low dark:bg-dark-surface-container-low p-5 lg:p-6 flex flex-col gap-5">
        <h2 className="font-headline text-base font-semibold pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
          Serviceability &amp; Stress Checks
        </h2>

        <div
          className={`p-3.5 rounded border flex flex-col gap-1 ${
            slsPass
              ? 'bg-light-surface-container dark:bg-dark-surface-container border-light-success dark:border-dark-success'
              : 'bg-light-error-container dark:bg-dark-error-container border-light-error dark:border-dark-error text-light-on-error-container dark:text-dark-on-error-container'
          }`}
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium">Deflection Limit (SLS L/250)</span>
            <span
              className={`font-mono font-semibold ${
                slsPass ? 'text-light-success dark:text-dark-success' : ''
              }`}
            >
              {slsPass ? 'PASS' : 'EXCEEDED'}
            </span>
          </div>
          <span className="font-mono text-base font-semibold tabular-nums">
            {result.maxDeflectionMm.toFixed(1)} mm {slsPass ? '≤' : '>'} {slsLimitMm.toFixed(1)} mm
          </span>
        </div>

        <div className="flex flex-col gap-1 font-mono text-xs">
          <div className="flex items-center justify-between py-2 border-b border-light-outline-variant dark:border-dark-outline-variant">
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Max Bending Stress (σx)
            </span>
            <span className="tabular-nums">{result.maxBendingStressMPa.toFixed(1)} MPa</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-light-outline-variant dark:border-dark-outline-variant">
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Max Shear Stress (τxz)
            </span>
            <span className="tabular-nums">{result.maxShearStressMPa.toFixed(1)} MPa</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-light-outline-variant dark:border-dark-outline-variant">
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Von Mises Peak (σvM)
            </span>
            <span className="tabular-nums text-light-tertiary dark:text-dark-tertiary font-semibold">
              {result.maxVonMisesMPa.toFixed(1)} MPa
            </span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-light-outline-variant dark:border-dark-outline-variant">
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Utilization Ratio (σvM/fy)
            </span>
            <span
              className={`tabular-nums font-semibold ${
                result.utilizationRatioPct > 90
                  ? 'text-light-error dark:text-dark-error'
                  : 'text-light-success dark:text-dark-success'
              }`}
            >
              {result.utilizationRatioPct.toFixed(1)}%
            </span>
          </div>
        </div>

        {/* Utilization Bar */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Cross-Section Capacity
            </span>
            <span className="tabular-nums">{result.utilizationRatioPct.toFixed(1)}%</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                result.utilizationRatioPct > 90
                  ? 'bg-light-error dark:bg-dark-error'
                  : result.utilizationRatioPct > 70
                  ? 'bg-light-tertiary dark:bg-dark-tertiary'
                  : 'bg-light-success dark:bg-dark-success'
              }`}
              style={{ width: `${Math.min(100, result.utilizationRatioPct)}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => onStageChange('compare')}
          className="mt-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-medium hover:opacity-90 transition-opacity"
        >
          <span>Next: Compare Scenarios</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </aside>
    </main>
  );
}
