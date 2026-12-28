import { ArrowRight } from 'lucide-react';
import type { LabProgressRow, ScreenId } from '../../types';

interface ProgressViewProps {
  labRows: LabProgressRow[];
  globalMastery: number;
  onNavigate: (screen: ScreenId) => void;
}

export function ProgressView({
  labRows,
  globalMastery,
  onNavigate,
}: ProgressViewProps) {
  const toneClass = (tone: LabProgressRow['tone']) => {
    if (tone === 'success') return 'text-light-success dark:text-dark-success';
    if (tone === 'tertiary') return 'text-light-tertiary dark:text-dark-tertiary';
    return 'text-light-primary dark:text-dark-primary';
  };

  return (
    <div className="p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md font-mono tabular-nums">
        <div className="p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Simulations validées
          </div>
          <div className="font-headline text-xl font-semibold text-light-primary dark:text-dark-primary mt-1">
            34 / 40
          </div>
        </div>
        <div className="p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Compétences maîtrisées
          </div>
          <div className="font-headline text-xl font-semibold text-light-success dark:text-dark-success mt-1">
            22 / 28
          </div>
        </div>
        <div className="p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Temps labo (30 j)
          </div>
          <div className="font-headline text-xl font-semibold text-light-on-surface dark:text-dark-on-surface mt-1">
            42.5 h
          </div>
        </div>
        <div className="p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Maîtrise moyenne
          </div>
          <div className="font-headline text-xl font-semibold text-light-success dark:text-dark-success mt-1">
            {globalMastery} %
          </div>
        </div>
      </div>

      {/* Mastery Matrix */}
      <div className="p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto">
        <h1 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface mb-gutter-md">
          Matrice de progression par laboratoire
        </h1>
        <table className="w-full text-left border-collapse min-w-[540px]">
          <thead>
            <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <th className="py-2 pr-4 font-medium">Laboratoire</th>
              <th className="py-2 pr-4 font-medium">TP terminés</th>
              <th className="py-2 pr-4 font-medium">Maîtrise</th>
              <th className="py-2 pr-4 font-medium">Dernière session</th>
              <th className="py-2 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody className="font-mono text-xs tabular-nums divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {labRows.map((row) => (
              <tr
                key={row.id}
                className="hover:bg-light-surface-container/50 dark:hover:bg-dark-surface-container/50 transition-colors"
              >
                <td className="py-3 pr-4 text-light-on-surface dark:text-dark-on-surface font-medium">
                  {row.labLabel}
                </td>
                <td className="py-3 pr-4 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {row.completedTP} / {row.totalTP}
                </td>
                <td className={`py-3 pr-4 font-semibold ${toneClass(row.tone)}`}>
                  {row.mastery} %
                </td>
                <td className="py-3 pr-4 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {row.lastSession}
                </td>
                <td className="py-3 text-right">
                  <button
                    type="button"
                    onClick={() => onNavigate(row.targetScreen)}
                    className="inline-flex items-center gap-1 font-label text-xs text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap cursor-pointer"
                  >
                    <span>Reprendre</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
