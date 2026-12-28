import { useMemo, useState } from 'react';
import { Play } from 'lucide-react';

export function ScientificComputingLabView() {
  const [algorithm, setAlgorithm] = useState<'GMRES(30)' | 'BiCGSTAB' | 'CG'>('GMRES(30)');
  const [precond, setPrecond] = useState<'BoomerAMG' | 'ILU(k)' | 'Jacobi'>('BoomerAMG');
  const [rtol, setRtol] = useState('1.0e-9');
  const [reordering, setReordering] = useState<'RCM' | 'Natural'>('RCM');
  const [benchmarkCount, setBenchmarkCount] = useState(0);

  const solverData = useMemo(() => {
    const algoFactor =
      algorithm === 'GMRES(30)' ? 1.0 : algorithm === 'BiCGSTAB' ? 1.18 : 1.05;
    const preFactor =
      precond === 'BoomerAMG' ? 1.0 : precond === 'ILU(k)' ? 2.1 : 3.4;

    const tolParsed = parseFloat(rtol);
    const tolExp = Number.isFinite(tolParsed) && tolParsed > 0 ? Math.max(4, Math.min(12, -Math.log10(tolParsed))) : 9;

    const iterations = Math.round(28 * algoFactor * preFactor * (tolExp / 9) + (benchmarkCount % 3));
    const wallTime = (1.42 * algoFactor * (preFactor * 0.68 + 0.32) * (tolExp / 9)).toFixed(2);
    const bandwidth = reordering === 'RCM' ? 312 : 1480;

    // Build residual convergence polyline
    const mainPoints: string[] = [];
    const baselinePoints: string[] = [];
    const steps = 10;
    for (let i = 0; i <= steps; i++) {
      const frac = i / steps;
      const x = 40 + frac * 245;
      const yMain = 42 + Math.pow(frac, 0.85) * (154 - (preFactor - 1) * 26);
      const yBase = 42 + frac * 62;
      mainPoints.push(`${x.toFixed(1)},${Math.min(198, yMain).toFixed(1)}`);
      baselinePoints.push(`${x.toFixed(1)},${yBase.toFixed(1)}`);
    }

    return {
      iterations,
      wallTime,
      bandwidth,
      mainPoints: mainPoints.join(' '),
      baselinePoints: baselinePoints.join(' '),
      efficiency: Math.max(54, Math.round(94 - preFactor * 4.2)),
    };
  }, [algorithm, precond, rtol, reordering, benchmarkCount]);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg p-gutter-lg lg:p-gutter-xl">
      <section className="xl:col-span-8 flex flex-col gap-gutter-lg">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
          {/* Sparse Matrix Spy Plot */}
          <div className="p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
                Profil creux (Matrice K, CSR)
              </h1>
              <span className="font-mono text-xs tabular-nums text-light-primary dark:text-dark-primary">
                N = 148 200 · nnz = 4.2M
              </span>
            </div>
            <svg
              viewBox="0 0 240 240"
              className="w-full h-56 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant"
              role="img"
              aria-label="Profil creux d'une matrice bande CSR"
            >
              <rect
                x="20"
                y="20"
                width="200"
                height="200"
                fill="none"
                className="stroke-light-outline-variant dark:stroke-dark-outline-variant"
              />
              <line
                x1="22"
                y1="22"
                x2="218"
                y2="218"
                className="stroke-light-primary dark:stroke-dark-primary"
                strokeWidth="6"
              />
              {reordering === 'RCM' ? (
                <>
                  <line
                    x1="34"
                    y1="22"
                    x2="218"
                    y2="206"
                    className="stroke-light-primary dark:stroke-dark-primary"
                    strokeWidth="1.5"
                    opacity="0.55"
                  />
                  <line
                    x1="22"
                    y1="34"
                    x2="206"
                    y2="218"
                    className="stroke-light-primary dark:stroke-dark-primary"
                    strokeWidth="1.5"
                    opacity="0.55"
                  />
                  <line
                    x1="56"
                    y1="22"
                    x2="218"
                    y2="184"
                    className="stroke-light-tertiary dark:stroke-dark-tertiary"
                    strokeWidth="1"
                    strokeDasharray="3,4"
                  />
                  <line
                    x1="22"
                    y1="56"
                    x2="184"
                    y2="218"
                    className="stroke-light-tertiary dark:stroke-dark-tertiary"
                    strokeWidth="1"
                    strokeDasharray="3,4"
                  />
                </>
              ) : (
                <>
                  <line x1="22" y1="88" x2="152" y2="218" className="stroke-light-tertiary dark:stroke-dark-tertiary" strokeWidth="1.25" strokeDasharray="3,3" />
                  <line x1="88" y1="22" x2="218" y2="152" className="stroke-light-tertiary dark:stroke-dark-tertiary" strokeWidth="1.25" strokeDasharray="3,3" />
                  <line x1="22" y1="145" x2="95" y2="218" className="stroke-light-error dark:stroke-dark-error" strokeWidth="1.25" strokeDasharray="2,3" />
                  <line x1="145" y1="22" x2="218" y2="95" className="stroke-light-error dark:stroke-dark-error" strokeWidth="1.25" strokeDasharray="2,3" />
                </>
              )}
              <text
                x="22"
                y="234"
                className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono"
                fontSize="10"
              >
                {reordering === 'RCM' ? 'Réordonnancement RCM' : 'Numérotation naturelle'} · Bande = {solverData.bandwidth}
              </text>
            </svg>
          </div>

          {/* Krylov Convergence Plot */}
          <div className="p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
                Résidu {algorithm} + {precond}
              </h2>
              <span className="font-mono text-xs tabular-nums text-light-success dark:text-dark-success">
                {solverData.iterations} itér · {solverData.wallTime} s
              </span>
            </div>
            <svg
              viewBox="0 0 320 240"
              className="w-full h-56 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant"
              role="img"
              aria-label="Courbe de convergence Krylov"
            >
              <g className="stroke-light-outline-variant dark:stroke-dark-outline-variant" strokeWidth="1">
                <line x1="36" y1="25" x2="36" y2="205" />
                <line x1="36" y1="205" x2="300" y2="205" />
                <line x1="36" y1="175" x2="300" y2="175" strokeDasharray="4,4" />
              </g>
              <polyline
                points={solverData.mainPoints}
                fill="none"
                className="stroke-light-success dark:stroke-dark-success"
                strokeWidth="2.5"
              />
              <polyline
                points={solverData.baselinePoints}
                fill="none"
                className="stroke-light-tertiary dark:stroke-dark-tertiary"
                strokeWidth="1.75"
                strokeDasharray="4,3"
              />
              <text
                x="185"
                y="168"
                className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono"
                fontSize="10"
              >
                ‖r‖₂/‖b‖₂ &lt; {rtol}
              </text>
              <text
                x="44"
                y="222"
                className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono"
                fontSize="10"
              >
                0 → {solverData.iterations} itérations
              </text>
            </svg>
          </div>
        </div>

        {/* HPC Benchmarks Table */}
        <div className="p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md">
          <h2 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
            Passage à l&apos;échelle &amp; Benchmarks solveurs
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[540px]">
              <thead>
                <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <th className="py-2 pr-4 font-medium">Solveur / Précond.</th>
                  <th className="py-2 pr-4 font-medium">Rangs MPI</th>
                  <th className="py-2 pr-4 font-medium">Temps mur</th>
                  <th className="py-2 pr-4 font-medium">Mémoire</th>
                  <th className="py-2 font-medium">Efficacité</th>
                </tr>
              </thead>
              <tbody className="font-mono text-xs tabular-nums divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                <tr className="bg-light-surface-container/60 dark:bg-dark-surface-container/60">
                  <td className="py-3 pr-4 font-semibold text-light-primary dark:text-dark-primary">
                    {algorithm} + {precond} (actif)
                  </td>
                  <td className="py-3 pr-4">16</td>
                  <td className="py-3 pr-4">{solverData.wallTime} s</td>
                  <td className="py-3 pr-4">
                    {precond === 'BoomerAMG' ? '1.84 Go' : precond === 'ILU(k)' ? '1.12 Go' : '0.88 Go'}
                  </td>
                  <td className="py-3 text-light-success dark:text-dark-success font-semibold">
                    {solverData.efficiency}.4 %
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pr-4">CG + ILU(0)</td>
                  <td className="py-3 pr-4">16</td>
                  <td className="py-3 pr-4">3.18 s</td>
                  <td className="py-3 pr-4">1.12 Go</td>
                  <td className="py-3">78.2 %</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4">MUMPS (Direct LU)</td>
                  <td className="py-3 pr-4">16</td>
                  <td className="py-3 pr-4">6.74 s</td>
                  <td className="py-3 pr-4">11.60 Go</td>
                  <td className="py-3 text-light-tertiary dark:text-dark-tertiary">
                    Fill-in élevé
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Solver Configuration */}
      <aside className="xl:col-span-4 p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md h-fit">
        <h2 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
          Configuration du solveur
        </h2>
        <div className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-1">
            <span className="font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Algorithme Krylov
            </span>
            <select
              value={algorithm}
              onChange={(e) => setAlgorithm(e.target.value as 'GMRES(30)' | 'BiCGSTAB' | 'CG')}
              className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs text-light-on-surface dark:text-dark-on-surface"
            >
              <option value="GMRES(30)">GMRES(30)</option>
              <option value="BiCGSTAB">BiCGSTAB</option>
              <option value="CG">Conjugate Gradient (SPD)</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Préconditionneur
            </span>
            <select
              value={precond}
              onChange={(e) => setPrecond(e.target.value as 'BoomerAMG' | 'ILU(k)' | 'Jacobi')}
              className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs text-light-on-surface dark:text-dark-on-surface"
            >
              <option value="BoomerAMG">BoomerAMG (Multigrille)</option>
              <option value="ILU(k)">ILU(k)</option>
              <option value="Jacobi">Jacobi diagonal</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Réordonnancement matriciel
            </span>
            <select
              value={reordering}
              onChange={(e) => setReordering(e.target.value as 'RCM' | 'Natural')}
              className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs text-light-on-surface dark:text-dark-on-surface"
            >
              <option value="RCM">Reverse Cuthill-McKee (RCM)</option>
              <option value="Natural">Numérotation naturelle</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Tolérance relative rtol
            </span>
            <input
              type="text"
              value={rtol}
              onChange={(e) => setRtol(e.target.value)}
              className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs tabular-nums text-light-on-surface dark:text-dark-on-surface"
            />
          </label>
        </div>

        <button
          type="button"
          onClick={() => setBenchmarkCount((c) => c + 1)}
          className="mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
        >
          <Play className="w-4 h-4" aria-hidden="true" />
          <span>Lancer le benchmark</span>
        </button>
      </aside>
    </div>
  );
}
