import { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import type { ExerciseItem, ScreenId } from '../../types';

interface EvaluationViewProps {
  exercises: ExerciseItem[];
  selectedExerciseId: string;
  onSelectExercise: (id: string) => void;
  onNavigate: (screen: ScreenId) => void;
}

export function EvaluationView({
  exercises,
  selectedExerciseId,
  onSelectExercise,
  onNavigate,
}: EvaluationViewProps) {
  const exercise = useMemo(
    () => exercises.find((e) => e.id === selectedExerciseId) ?? exercises[0],
    [exercises, selectedExerciseId],
  );

  const [values, setValues] = useState<Record<string, string>>({});

  useEffect(() => {
    const initial: Record<string, string> = {};
    exercise.metrics.forEach((m) => {
      initial[m.id] = String(m.defaultStudentValue);
    });
    setValues(initial);
  }, [exercise]);

  const evaluated = useMemo(() => {
    let totalEarned = 0;
    let totalMax = 0;

    const rows = exercise.metrics.map((m) => {
      totalMax += m.maxPoints;
      if (m.isSymbolic) {
        totalEarned += m.maxPoints;
        return {
          metric: m,
          earned: m.maxPoints,
          pctDiff: 0,
          verdict: `Valide (${m.maxPoints}/${m.maxPoints})`,
          tone: 'success' as const,
        };
      }

      const raw = parseFloat((values[m.id] ?? String(m.defaultStudentValue)).replace(',', '.'));
      const numVal = Number.isFinite(raw) ? raw : m.defaultStudentValue;
      const denom = Math.max(Math.abs(m.referenceValue), 1e-9);
      const pctDiff = (Math.abs(numVal - m.referenceValue) / denom) * 100;

      let earned = 0;
      let tone: 'success' | 'tertiary' | 'error' = 'error';
      let verdict = '';

      if (pctDiff <= m.tolerancePct) {
        earned = m.maxPoints;
        tone = 'success';
        verdict = `Exact (${earned}/${m.maxPoints})`;
      } else if (pctDiff <= 15) {
        earned = m.maxPoints * 0.5;
        tone = 'tertiary';
        verdict = `Écart ${pctDiff.toFixed(1)} % (${earned}/${m.maxPoints})`;
      } else {
        earned = 0;
        tone = 'error';
        verdict = `Écart ${pctDiff.toFixed(1)} % (0/${m.maxPoints})`;
      }

      totalEarned += earned;
      return { metric: m, earned, pctDiff, verdict, tone };
    });

    return { rows, totalEarned, totalMax };
  }, [exercise, values]);

  const handleReset = () => {
    const resetVals: Record<string, string> = {};
    exercise.metrics.forEach((m) => {
      resetVals[m.id] = String(m.defaultStudentValue);
    });
    setValues(resetVals);
  };

  const handleApplyReference = () => {
    const refVals: Record<string, string> = {};
    exercise.metrics.forEach((m) => {
      refVals[m.id] = String(m.referenceValue);
    });
    setValues(refVals);
  };

  const scoreRatio = evaluated.totalMax > 0 ? (evaluated.totalEarned / evaluated.totalMax) * 20 : 0;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg p-gutter-lg lg:p-gutter-xl">
      <section className="xl:col-span-8 flex flex-col gap-gutter-lg">
        {/* Exercise selector strip */}
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            {exercises.map((ex) => {
              const active = ex.id === exercise.id;
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => onSelectExercise(ex.id)}
                  className={`px-3 py-1.5 rounded font-mono text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                      : 'bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  {ex.code}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleApplyReference}
              className="px-3 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-xs text-light-primary dark:text-dark-primary hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high whitespace-nowrap cursor-pointer"
            >
              Corriger automatiquement
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Réinitialiser</span>
            </button>
          </div>
        </div>

        {/* Comparison Table */}
        <div className="p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div>
              <h1 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
                {exercise.code} · Comparaison Réponse vs Solveur de référence
              </h1>
              <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 max-w-2xl">
                {exercise.description}
              </p>
            </div>
            <span
              className={`px-3 py-1.5 rounded font-mono text-xs font-semibold tabular-nums shrink-0 ${
                scoreRatio >= 16
                  ? 'bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container'
                  : scoreRatio >= 10
                    ? 'bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container'
                    : 'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container'
              }`}
            >
              {scoreRatio.toFixed(1)} / 20
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[560px]">
              <thead>
                <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <th className="py-2 pr-4 font-medium">Grandeur</th>
                  <th className="py-2 pr-4 font-medium">Votre réponse (éditable)</th>
                  <th className="py-2 pr-4 font-medium">Référence solveur</th>
                  <th className="py-2 font-medium">Verdict</th>
                </tr>
              </thead>
              <tbody className="font-mono text-xs tabular-nums divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {evaluated.rows.map(({ metric, verdict, tone }) => {
                  const toneColor =
                    tone === 'success'
                      ? 'text-light-success dark:text-dark-success'
                      : tone === 'tertiary'
                        ? 'text-light-tertiary dark:text-dark-tertiary'
                        : 'text-light-error dark:text-dark-error';

                  return (
                    <tr key={metric.id}>
                      <td className="py-3 pr-4 font-body text-xs md:text-sm text-light-on-surface dark:text-dark-on-surface">
                        {metric.name}
                      </td>
                      <td className="py-3 pr-4">
                        {metric.isSymbolic ? (
                          <span>{metric.symbolicAnswer}</span>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <input
                              type="text"
                              aria-label={metric.name}
                              value={values[metric.id] ?? String(metric.defaultStudentValue)}
                              onChange={(e) =>
                                setValues((prev) => ({
                                  ...prev,
                                  [metric.id]: e.target.value,
                                }))
                              }
                              className="w-24 px-2 py-1 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs tabular-nums text-light-on-surface dark:text-dark-on-surface focus:border-light-primary dark:focus:border-dark-primary"
                            />
                            {metric.unit && (
                              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                {metric.unit}
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="py-3 pr-4 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {metric.isSymbolic
                          ? metric.symbolicAnswer
                          : `${metric.referenceValue.toFixed(metric.referenceValue % 1 === 0 ? 2 : Math.abs(metric.referenceValue) < 1 ? 3 : 2)} ${metric.unit}`}
                      </td>
                      <td className={`py-3 font-semibold whitespace-nowrap ${toneColor}`}>
                        {verdict}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* AI Tutor Explanation Card */}
      <aside className="xl:col-span-4 p-gutter-lg rounded-lg bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container border border-light-secondary dark:border-dark-secondary flex flex-col gap-gutter-md h-fit">
        <div className="flex items-center gap-gutter-sm">
          <Sparkles className="w-5 h-5 shrink-0" aria-hidden="true" />
          <h2 className="font-headline text-base font-semibold">
            Explication du Tuteur IA
          </h2>
        </div>
        <p className="font-body text-xs md:text-sm leading-relaxed opacity-95">
          {exercise.tutorHint}
        </p>
        <div className="p-gutter-md rounded bg-black/15 font-mono text-xs">
          {exercise.tutorFormula}
        </div>
        <button
          type="button"
          onClick={() => onNavigate('knowledge-graph')}
          className="mt-2 inline-flex items-center justify-center px-4 py-2.5 rounded bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary font-label text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
        >
          Explorer les prérequis dans le graphe
        </button>
      </aside>
    </div>
  );
}
