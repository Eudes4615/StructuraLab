import { useState } from 'react';
import { ArrowRight, Play } from 'lucide-react';
import type { SolverResult, StructuralModel, StructuralStage } from '../../types';

interface SolverDiagnosticsStageProps {
  model: StructuralModel;
  result: SolverResult;
  onRerunSolver: () => void;
  onStageChange: (stage: StructuralStage) => void;
}

export function SolverDiagnosticsStage({
  model,
  result,
  onRerunSolver,
  onStageChange,
}: SolverDiagnosticsStageProps) {
  const [running, setRunning] = useState(false);

  const handleRerun = () => {
    setRunning(true);
    setTimeout(() => {
      onRerunSolver();
      setRunning(false);
    }, 220);
  };

  const isUnstable = result.status === 'unstable';
  const hasWarning = result.status === 'warning';
  const logMin = -12;
  const logMax = 1;
  const pts = result.convergenceCurve.map((val, i) => {
    const x = 60 + (i / Math.max(1, result.convergenceCurve.length - 1)) * 490;
    const lg = Math.max(logMin, Math.min(logMax, Math.log10(Math.max(1e-12, val))));
    const y = 24 + ((logMax - lg) / (logMax - logMin)) * 124;
    return { x, y, val };
  });
  const polylinePoints = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const tolY = 24 + ((logMax - -8) / (logMax - logMin)) * 124;

  return (
    <main className="flex-1 p-4 lg:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 max-w-[1440px] w-full mx-auto">
      {/* Left: Solver Pipeline & Convergence Plot */}
      <section className="xl:col-span-7 flex flex-col gap-6">
        <div className="p-5 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-headline text-xl font-semibold">
              Numerical Solver Execution Pipeline
            </h1>
            <button
              type="button"
              onClick={handleRerun}
              disabled={running}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs font-medium hover:opacity-90 disabled:opacity-60"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{running ? 'Solving...' : 'Re-Run Solver'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
            <div className="p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-success dark:border-dark-success flex items-center justify-between">
              <span>1. Topology &amp; DOF Check</span>
              <span className="text-light-success dark:text-dark-success">
                PASS ({result.dofTotal} DOF)
              </span>
            </div>
            <div
              className={`p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border flex items-center justify-between ${
                isUnstable
                  ? 'border-light-error dark:border-dark-error'
                  : 'border-light-success dark:border-dark-success'
              }`}
            >
              <span>2. Stiffness Matrix [K]</span>
              <span
                className={
                  isUnstable
                    ? 'text-light-error dark:text-dark-error'
                    : 'text-light-success dark:text-dark-success'
                }
              >
                {isUnstable
                  ? 'SINGULAR'
                  : `PASS (cond=${result.conditionEstimate.toExponential(1)})`}
              </span>
            </div>
            <div
              className={`p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border flex items-center justify-between ${
                isUnstable
                  ? 'border-light-error dark:border-dark-error'
                  : 'border-light-success dark:border-dark-success'
              }`}
            >
              <span>3. Direct Elimination</span>
              <span
                className={
                  isUnstable
                    ? 'text-light-error dark:text-dark-error'
                    : 'text-light-success dark:text-dark-success'
                }
              >
                {isUnstable ? 'ABORTED' : `${result.runtimeMs.toFixed(1)} ms`}
              </span>
            </div>
            <div
              className={`p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border flex items-center justify-between ${
                isUnstable
                  ? 'border-light-error dark:border-dark-error'
                  : 'border-light-success dark:border-dark-success'
              }`}
            >
              <span>4. Equilibrium Residual</span>
              <span
                className={
                  isUnstable
                    ? 'text-light-error dark:text-dark-error'
                    : 'text-light-success dark:text-dark-success'
                }
              >
                {isUnstable ? 'UNRESOLVED' : `${result.equilibriumResidualKN.toExponential(1)} kN`}
              </span>
            </div>
          </div>
        </div>

        {/* Convergence Residual Plot */}
        <div className="p-5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-headline text-base font-semibold">
              Force Residual Norm ||R|| vs. Iteration (illustrative — direct solver)
            </h2>
            <span className="font-mono text-xs text-light-success dark:text-dark-success">
              Tolerance: 1.0e-8
            </span>
          </div>
          <svg
            viewBox="0 0 600 185"
            className="w-full h-auto"
            role="img"
            aria-label="Logarithmic residual convergence curve"
          >
            <line x1="50" y1="20" x2="50" y2="152" stroke="currentColor" strokeOpacity="0.3" />
            <line x1="50" y1="152" x2="570" y2="152" stroke="currentColor" strokeOpacity="0.3" />
            {/* Tolerance Line */}
            <line
              x1="50"
              y1={tolY}
              x2="570"
              y2={tolY}
              stroke="currentColor"
              strokeDasharray="4 4"
              className="text-light-success dark:text-dark-success"
            />
            <text
              x="490"
              y={tolY - 6}
              fontFamily="JetBrains Mono, monospace"
              fontSize="10"
              fill="currentColor"
              className="text-light-success dark:text-dark-success"
            >
              tol = 1e-8
            </text>
            {/* Residual Curve */}
            <polyline
              points={polylinePoints}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              className={
                isUnstable
                  ? 'text-light-error dark:text-dark-error'
                  : 'text-light-primary dark:text-dark-primary'
              }
            />
            {pts.map((p, i) => (
              <circle
                key={i}
                cx={p.x}
                cy={p.y}
                r={i === pts.length - 1 ? 4.5 : 3}
                fill="currentColor"
                className={
                  isUnstable
                    ? 'text-light-error dark:text-dark-error'
                    : i === pts.length - 1
                    ? 'text-light-success dark:text-dark-success'
                    : 'text-light-primary dark:text-dark-primary'
                }
              />
            ))}
            <text x="50" y="170" fontFamily="JetBrains Mono, monospace" fontSize="10" fill="currentColor" className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Iter 1
            </text>
            <text x="526" y="170" fontFamily="JetBrains Mono, monospace" fontSize="10" fill="currentColor" className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Iter {pts.length}
            </text>
            <text x="14" y="30" fontFamily="JetBrains Mono, monospace" fontSize="9" fill="currentColor" className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              10⁰
            </text>
            <text x="10" y={tolY + 3} fontFamily="JetBrains Mono, monospace" fontSize="9" fill="currentColor" className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              10⁻⁸
            </text>
          </svg>
        </div>
      </section>

      {/* Right: Validation Diagnostics State Matrix */}
      <aside className="xl:col-span-5 flex flex-col gap-5">
        <div className="p-5 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
          <h2 className="font-headline text-base font-semibold">
            Model Validation &amp; Integrity States
          </h2>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
            Every structural model is pre-checked for kinematic stability, boundary sufficiency, and numerical conditioning before displaying outputs.
          </p>

          <div className="flex flex-col gap-2.5">
            <div
              className={`p-3 rounded flex items-center justify-between text-xs ${
                result.status === 'converged'
                  ? 'bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant'
              }`}
            >
              <span className="font-medium">Completed / Converged</span>
              <span className="font-mono">
                {result.status === 'converged' ? `ACTIVE (${model.code})` : 'Inactive'}
              </span>
            </div>

            <div className="p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between text-xs">
              <span className="font-medium text-light-primary dark:text-dark-primary">
                Ready / Running
              </span>
              <span className="font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {running ? 'Executing...' : 'Idle'}
              </span>
            </div>

            <div
              className={`p-3 rounded flex items-center justify-between text-xs border ${
                hasWarning
                  ? 'bg-light-tertiary-container dark:bg-dark-tertiary-container text-white border-light-tertiary dark:border-dark-tertiary'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-tertiary dark:border-dark-tertiary'
              }`}
            >
              <span className="font-medium">Warning (SLS / Utilization)</span>
              <span className="font-mono tabular-nums">
                {hasWarning
                  ? `${result.warnings.length} Active`
                  : `δ = L/${result.maxDeflectionSpanRatio} OK`}
              </span>
            </div>

            <div
              className={`p-3 rounded flex items-center justify-between text-xs border ${
                isUnstable
                  ? 'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container border-light-error dark:border-dark-error'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-error dark:border-dark-error'
              }`}
            >
              <span className="font-medium">Unstable / Insufficient Supports</span>
              <span className="font-mono">
                {isUnstable ? '1 Mechanism' : '0 Mechanisms'}
              </span>
            </div>
          </div>

          {result.warnings.length > 0 && (
            <div className="p-3 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1 text-xs">
              {result.warnings.map((w, i) => (
                <p key={i} className="text-light-tertiary dark:text-dark-tertiary">
                  • {w}
                </p>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => onStageChange(isUnstable ? 'model' : 'viewport')}
            className="mt-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-medium hover:opacity-90 transition-opacity"
          >
            <span>{isUnstable ? 'Fix Supports in Stage 1' : 'Inspect N/V/M & Reactions'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </aside>
    </main>
  );
}
