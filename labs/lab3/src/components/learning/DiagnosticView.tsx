import { useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, RotateCcw } from 'lucide-react';
import { DIAGNOSTIC_QUESTIONS } from '../../data/mockData';
import type { CognitiveDomain } from '../../types';

interface DiagnosticViewProps {
  domains: CognitiveDomain[];
  onAnswerDomain: (domainId: string, correct: boolean) => void;
  onResetDiagnostic: () => void;
}

export function DiagnosticView({
  domains,
  onAnswerDomain,
  onResetDiagnostic,
}: DiagnosticViewProps) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string>(
    DIAGNOSTIC_QUESTIONS[0].options[1].id,
  );
  const [submittedState, setSubmittedState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [correctCount, setCorrectCount] = useState(0);

  const currentQuestion = DIAGNOSTIC_QUESTIONS[questionIndex];
  const confidence = Math.min(99, 88 + correctCount * 3);

  const handleValidate = () => {
    const isCorrect = selectedOption === currentQuestion.correctOptionId;
    setSubmittedState(isCorrect ? 'correct' : 'wrong');
    if (isCorrect) {
      setCorrectCount((c) => c + 1);
    }
    onAnswerDomain(currentQuestion.domainId, isCorrect);
  };

  const handleNext = () => {
    const nextIdx = (questionIndex + 1) % DIAGNOSTIC_QUESTIONS.length;
    setQuestionIndex(nextIdx);
    setSelectedOption(DIAGNOSTIC_QUESTIONS[nextIdx].options[0].id);
    setSubmittedState('idle');
  };

  const handleReset = () => {
    setQuestionIndex(0);
    setSelectedOption(DIAGNOSTIC_QUESTIONS[0].options[1].id);
    setSubmittedState('idle');
    setCorrectCount(0);
    onResetDiagnostic();
  };

  const getBarClass = (status: CognitiveDomain['status']) => {
    if (status === 'success') return 'bg-light-success dark:bg-dark-success';
    if (status === 'error') return 'bg-light-error dark:bg-dark-error';
    if (status === 'tertiary') return 'bg-light-tertiary dark:bg-dark-tertiary';
    return 'bg-light-primary dark:bg-dark-primary';
  };

  const getTextClass = (status: CognitiveDomain['status']) => {
    if (status === 'success') return 'text-light-success dark:text-dark-success';
    if (status === 'error') return 'text-light-error dark:text-dark-error';
    if (status === 'tertiary') return 'text-light-tertiary dark:text-dark-tertiary';
    return 'text-light-primary dark:text-dark-primary';
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg p-gutter-lg lg:p-gutter-xl">
      <section className="xl:col-span-7 flex flex-col gap-gutter-lg">
        {/* Cognitive profile bars */}
        <div className="p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
              Profil cognitif par domaine scientifique (démonstration)
            </h1>
            <p className="font-body text-xs leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Prototype pédagogique : les valeurs θ, la « confiance » et la progression
              (+8 % / −4 %) sont des heuristiques d&apos;interface sur données d&apos;exemple.
              Aucun modèle psychométrique (ex. TRI/IRT) ni persistance centrale n&apos;est
              implémenté ; ne pas interpréter comme un diagnostic certifié.
            </p>
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs tabular-nums text-light-primary dark:text-dark-primary">
                Confiance : {confidence} %
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary cursor-pointer"
                title="Réinitialiser le diagnostic"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Réinitialiser</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-md font-mono text-xs tabular-nums">
            {domains.map((domain) => (
              <div key={domain.id}>
                <div className="flex justify-between mb-1.5 gap-2">
                  <span className="font-body text-xs md:text-sm text-light-on-surface dark:text-dark-on-surface">
                    {domain.label}
                  </span>
                  <span className={`${getTextClass(domain.status)} font-semibold shrink-0`}>
                    {domain.mastery} %
                  </span>
                </div>
                <div className="h-2 rounded bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
                  <div
                    className={`h-2 rounded transition-all duration-300 ${getBarClass(domain.status)}`}
                    style={{ width: `${domain.mastery}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Conceptual gaps */}
        <div className="p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md">
          <h2 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
            Lacunes conceptuelles &amp; Erreurs récurrentes détectées
          </h2>
          <div className="flex flex-col gap-gutter-sm">
            <div className="p-gutter-md rounded bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container flex items-start gap-gutter-sm">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="font-body text-xs md:text-sm leading-relaxed">
                <strong>Confusion I_min vs I_max :</strong> Dans 3 calculs sur 4, l&apos;inertie de flexion forte I_y a été utilisée au lieu de l&apos;inertie faible I_z pour le flambement libre.
              </div>
            </div>
            <div className="p-gutter-md rounded bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container flex items-start gap-gutter-sm">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="font-body text-xs md:text-sm leading-relaxed">
                <strong>Signe de la pression interstitielle :</strong> Oubli ponctuel de soustraire u_w dans la contrainte effective σ&apos; = σ − u_w.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive IRT Item */}
      <aside className="xl:col-span-5 p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md h-fit">
        <div className="flex items-center justify-between font-mono text-xs tabular-nums">
          <span className="text-light-secondary dark:text-dark-secondary font-semibold">
            ITEM ADAPTATIF {currentQuestion.itemNumber}/12
          </span>
          <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
            θ = {currentQuestion.theta}
          </span>
        </div>

        <h2 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
          {currentQuestion.title}
        </h2>
        <p className="font-body text-xs md:text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
          {currentQuestion.prompt}
        </p>

        <div className="flex flex-col gap-gutter-sm">
          {currentQuestion.options.map((option) => {
            const isSelected = selectedOption === option.id;
            const isCorrectOpt = option.id === currentQuestion.correctOptionId;
            let borderClass =
              'border-light-outline-variant dark:border-dark-outline-variant';

            if (submittedState !== 'idle') {
              if (isCorrectOpt) {
                borderClass = 'border-light-success dark:border-dark-success bg-light-success-container/30 dark:bg-dark-success-container/30';
              } else if (isSelected && !isCorrectOpt) {
                borderClass = 'border-light-error dark:border-dark-error bg-light-error-container/30 dark:bg-dark-error-container/30';
              }
            } else if (isSelected) {
              borderClass = 'border-light-primary dark:border-dark-primary';
            }

            return (
              <label
                key={option.id}
                className={`p-gutter-md rounded bg-light-surface-container dark:bg-dark-surface-container border ${borderClass} flex items-center gap-gutter-sm cursor-pointer transition-colors`}
              >
                <input
                  type="radio"
                  name="diag-option"
                  checked={isSelected}
                  disabled={submittedState !== 'idle'}
                  onChange={() => setSelectedOption(option.id)}
                  className="accent-light-primary dark:accent-dark-primary"
                />
                <span className="font-mono text-xs text-light-on-surface dark:text-dark-on-surface">
                  {option.label}
                </span>
              </label>
            );
          })}
        </div>

        {submittedState !== 'idle' && (
          <div
            className={`p-gutter-md rounded flex items-start gap-2 font-body text-xs leading-relaxed ${
              submittedState === 'correct'
                ? 'bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container'
                : 'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container'
            }`}
          >
            {submittedState === 'correct' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <div>
              <div className="font-semibold mb-1">
                {submittedState === 'correct'
                  ? 'Réponse exacte · Maîtrise mise à jour (+8 %, heuristique de démo)'
                  : 'Écart détecté · Révision recommandée'}
              </div>
              <p>{currentQuestion.explanation}</p>
            </div>
          </div>
        )}

        <div className="flex items-center gap-gutter-sm mt-2">
          {submittedState === 'idle' ? (
            <button
              type="button"
              onClick={handleValidate}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              Valider la réponse
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNext}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              Question suivante ({questionIndex + 1}/{DIAGNOSTIC_QUESTIONS.length})
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
