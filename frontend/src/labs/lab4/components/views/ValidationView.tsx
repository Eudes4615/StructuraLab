import React, { useState, useEffect } from 'react';
import { Download, Play, Calculator, X } from 'lucide-react';
import { UserProfile, ValidationCase } from '../../types/structuralab';
import {
  buildValidationCertificate,
  formatMetricValue,
  solveBelangerJump,
  solveEulerBernoulliCantilever,
  triggerFileDownload,
} from '../../utils/scientific';
import { ConvergenceChart } from '../ConvergenceChart';

interface ValidationViewProps {
  cases: ValidationCase[];
  profile: UserProfile;
  initialSelectedId?: string | null;
  onRunSuite: () => void;
  onNotify: (message: string, tone?: 'success' | 'warning' | 'info') => void;
}

export const ValidationView: React.FC<ValidationViewProps> = ({
  cases,
  profile,
  initialSelectedId,
  onRunSuite,
  onNotify,
}) => {
  const [domainFilter, setDomainFilter] = useState<'all' | ValidationCase['domain']>('all');
  const [selectedId, setSelectedId] = useState<string | null>(initialSelectedId ?? cases[0]?.id ?? null);

  // Interactive Bélanger analytical verifier
  const [y1, setY1] = useState(0.45);
  const [vel, setVel] = useState(6.72);
  // Interactive Euler-Bernoulli cantilever verifier
  const [loadKn, setLoadKn] = useState(12.5);
  const [lengthM, setLengthM] = useState(2.4);

  useEffect(() => {
    if (initialSelectedId) setSelectedId(initialSelectedId);
  }, [initialSelectedId]);

  const filtered = cases.filter((c) => (domainFilter === 'all' ? true : c.domain === domainFilter));
  const selected = cases.find((c) => c.id === selectedId) ?? null;

  const belanger = solveBelangerJump(y1, vel);
  const cantilever = solveEulerBernoulliCantilever(loadKn * 1000, lengthM, 210, 8.33e-6);

  const handleExportCertificate = () => {
    const text = buildValidationCertificate(cases, profile.unitSystem);
    triggerFileDownload(
      `structuralab_vv_certificat_${new Date().toISOString().slice(0, 10)}.txt`,
      text,
      'text/plain;charset=utf-8'
    );
    onNotify('Certificat V&V téléchargé (.txt).', 'success');
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto">
          {(['all', 'Structures', 'Géotechnique', 'Hydraulique', 'Calcul'] as const).map((dom) => (
            <button
              key={dom}
              type="button"
              onClick={() => setDomainFilter(dom)}
              className={`px-3 py-1.5 rounded text-[12px] font-label font-medium whitespace-nowrap transition-colors cursor-pointer ${
                domainFilter === dom
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              {dom === 'all' ? 'Tous domaines' : dom}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportCertificate}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high font-label text-[12.5px] font-medium whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Certificat V&amp;V</span>
          </button>
          <button
            type="button"
            onClick={onRunSuite}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[12.5px] font-medium hover:opacity-90 whitespace-nowrap cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Voir la suite (non exécutée ici)</span>
          </button>
        </div>
      </div>

      {/* Main Stitch Reference Table + Convergence Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div
          className={`${
            selected ? 'xl:col-span-7' : 'xl:col-span-12'
          } p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto`}
        >
          <h1 className="font-headline text-[16px] font-semibold mb-3">
            Cas tests de référence NAFEMS &amp; Analytiques
          </h1>
          <table className="w-full text-left border-collapse min-w-[500px]">
            <thead>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant font-label text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <th className="py-2 pr-4 font-medium">Cas test</th>
                <th className="py-2 pr-4 font-medium text-right">Référence</th>
                <th className="py-2 pr-4 font-medium text-right">Solveur</th>
                <th className="py-2 font-medium text-right">Écart relatif</th>
              </tr>
            </thead>
            <tbody className="font-mono text-[12px] tabular-nums divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {filtered.map((c) => {
                const isSelected = selected?.id === c.id;
                return (
                  <tr
                    key={c.id}
                    onClick={() => setSelectedId(c.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high'
                        : 'hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
                    }`}
                  >
                    <td className="py-3 pr-4">
                      <div className="font-body text-[13px] font-medium text-light-on-surface dark:text-dark-on-surface">
                        {c.title}
                      </div>
                      <div className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {c.domain} · tolérance ≤ {c.tolerancePct.toFixed(2)} %
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-right whitespace-nowrap">
                      {c.unitKind === 'ratio' || c.unitKind === 'length'
                        ? `${c.referenceLabel} = `
                        : ''}
                      {formatMetricValue(
                        c.referenceValue,
                        c.unitKind,
                        profile.unitSystem,
                        profile.significantDigits
                      )}
                    </td>
                    <td className="py-3 pr-4 text-right whitespace-nowrap">
                      {c.unitKind === 'ratio' || c.unitKind === 'length'
                        ? `${c.referenceLabel} = `
                        : ''}
                      {formatMetricValue(
                        c.solverValue,
                        c.unitKind,
                        profile.unitSystem,
                        profile.significantDigits
                      )}
                    </td>
                    <td
                      className={`py-3 text-right whitespace-nowrap font-semibold ${
                        c.status === 'PASS'
                          ? 'text-light-success dark:text-dark-success'
                          : c.status === 'WARN'
                          ? 'text-light-tertiary dark:text-dark-tertiary'
                          : 'text-light-error dark:text-dark-error'
                      }`}
                    >
                      {c.relativeErrorPct.toFixed(2)} % ({c.status})
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Benchmark Convergence Detail Panel */}
        {selected && (
          <aside className="xl:col-span-5 p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
              <div>
                <div className="font-mono text-[11px] text-light-primary dark:text-dark-primary">
                  {selected.code} · {selected.domain}
                </div>
                <h2 className="mt-1 font-headline text-[16px] font-semibold">
                  {selected.title}
                </h2>
                <p className="text-[11.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                  {selected.standard}
                </p>
              </div>
              <button
                type="button"
                aria-label="Fermer le détail"
                onClick={() => setSelectedId(null)}
                className="p-1 rounded hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[13px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {selected.description}
            </p>

            <div className="p-3 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12px] overflow-x-auto">
              {selected.equation}
            </div>

            <ConvergenceChart
              series={selected.meshConvergence.map((pt) => ({ x: pt.dofs, y: pt.errorPct }))}
              xLabel="DDL / Discrétisation"
              yLabel="Écart %"
              height={175}
              primaryLabel="Erreur relative (%)"
            />

            <div className="flex items-center justify-between text-[11.5px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant pt-1 border-t border-light-outline-variant dark:border-dark-outline-variant">
              <span>Dernière vérification : {selected.lastRunAt}</span>
              <span
                className={
                  selected.status === 'PASS'
                    ? 'text-light-success dark:text-dark-success font-semibold'
                    : 'text-light-tertiary dark:text-dark-tertiary font-semibold'
                }
              >
                {selected.status}
              </span>
            </div>
          </aside>
        )}
      </div>

      {/* Live Analytical Verification Calculators */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Bélanger Hydraulic Jump Calculator */}
        <div className="p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Calculator className="w-4 h-4 text-light-primary dark:text-dark-primary" />
            <h2 className="font-headline text-[15px] font-semibold">
              Vérificateur analytique — Ressaut de Bélanger
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[11.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Tirant amont y₁ (m)
              </span>
              <input
                type="number"
                step="0.05"
                min="0.1"
                max="5"
                value={y1}
                onChange={(e) => setY1(Number(e.target.value))}
                className="px-3 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12.5px] tabular-nums"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[11.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Vitesse amont v₁ (m/s)
              </span>
              <input
                type="number"
                step="0.1"
                min="0.5"
                max="20"
                value={vel}
                onChange={(e) => setVel(Number(e.target.value))}
                className="px-3 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12.5px] tabular-nums"
              />
            </label>
          </div>
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12px] tabular-nums">
            <div>
              <span className="block text-[10.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Froude Fr₁
              </span>
              <span className={belanger.isValidJump ? 'font-semibold text-light-success dark:text-dark-success' : 'font-semibold text-light-tertiary dark:text-dark-tertiary'}>
                {belanger.froude1.toFixed(2)}
              </span>
            </div>
            <div>
              <span className="block text-[10.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Conjuguée y₂
              </span>
              <span className="font-semibold text-light-primary dark:text-dark-primary">
                {formatMetricValue(belanger.y2, 'length', profile.unitSystem, profile.significantDigits)}
              </span>
            </div>
            <div>
              <span className="block text-[10.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Perte ΔH
              </span>
              <span className="font-semibold">
                {formatMetricValue(belanger.headLoss, 'length', profile.unitSystem, profile.significantDigits)}
              </span>
            </div>
          </div>
        </div>

        {/* Euler-Bernoulli Beam Calculator */}
        <div className="p-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Calculator className="w-4 h-4 text-light-primary dark:text-dark-primary" />
            <h2 className="font-headline text-[15px] font-semibold">
              Vérificateur analytique — Console Euler-Bernoulli
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[11.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Charge P (kN)
              </span>
              <input
                type="number"
                step="0.5"
                min="0.5"
                max="200"
                value={loadKn}
                onChange={(e) => setLoadKn(Number(e.target.value))}
                className="px-3 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12.5px] tabular-nums"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[11.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Portée L (m)
              </span>
              <input
                type="number"
                step="0.1"
                min="0.5"
                max="12"
                value={lengthM}
                onChange={(e) => setLengthM(Number(e.target.value))}
                className="px-3 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12.5px] tabular-nums"
              />
            </label>
          </div>
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12px] tabular-nums">
            <div>
              <span className="block text-[10.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                E / I (acier)
              </span>
              <span className="font-semibold">210 GPa</span>
            </div>
            <div>
              <span className="block text-[10.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Flèche w_max
              </span>
              <span className="font-semibold text-light-primary dark:text-dark-primary">
                {formatMetricValue(cantilever.deflectionM, 'length', profile.unitSystem, profile.significantDigits)}
              </span>
            </div>
            <div>
              <span className="block text-[10.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Moment M_max
              </span>
              <span className="font-semibold">
                {(cantilever.maxMomentNm / 1000).toFixed(2)} kN·m
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
