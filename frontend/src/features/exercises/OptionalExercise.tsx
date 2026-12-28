import { useState } from "react";
import { CheckCircle2, AlertTriangle } from "lucide-react";

/**
 * Exercice optionnel à trous (P4-A2).
 */

export interface ExerciseCase {
  id: string;
  title: string;
  statement: string;
  /** Valeurs attendues en unités SI. */
  expected: { reaction: number; momentReaction?: number; maxMoment: number; maxDeflection: number };
  reactionLabel: string;
  hint: string;
}

export const EXERCISE_CASES: readonly ExerciseCase[] = [
  {
    id: "SS-01",
    title: "SS-01 — Appui simple, force au milieu",
    statement: "L = 6 m, P = 12 000 N au milieu. E = 200 GPa, I = 8×10⁻⁵ m⁴.",
    expected: { reaction: 6000, maxMoment: 18000, maxDeflection: 0.003375 },
    reactionLabel: "Chaque réaction (N)",
    hint: "Symétrie : RA = RB = P/2 ; Mmax = PL/4 ; vmax = PL³/(48EI).",
  },
  {
    id: "SS-02",
    title: "SS-02 — Appui simple, charge répartie pleine portée",
    statement: "L = 6 m, w = 4 000 N/m sur toute la portée. E = 200 GPa, I = 8×10⁻⁵ m⁴.",
    expected: { reaction: 12000, maxMoment: 18000, maxDeflection: 0.00421875 },
    reactionLabel: "Chaque réaction (N)",
    hint: "RA = RB = wL/2 ; Mmax = wL²/8 ; vmax = 5wL⁴/(384EI).",
  },
  {
    id: "C-01",
    title: "C-01 — Console, force à l’extrémité libre",
    statement: "L = 3 m, encastrement en x = 0, P = 5 000 N en x = 3 m. E = 200 GPa, I = 8×10⁻⁵ m⁴.",
    expected: { reaction: 5000, momentReaction: 15000, maxMoment: 15000, maxDeflection: 0.0028125 },
    reactionLabel: "Réaction verticale d’encastrement (N)",
    hint: "MA = PL ; Mmax = PL à l’encastrement ; vmax = PL³/(3EI) en x = L (non nulle !).",
  },
  {
    id: "C-02",
    title: "C-02 — Console, charge répartie pleine portée",
    statement: "L = 3 m, encastrement en x = 0, w = 4 000 N/m sur [0, 3]. E = 200 GPa, I = 8×10⁻⁵ m⁴.",
    expected: { reaction: 12000, momentReaction: 18000, maxMoment: 18000, maxDeflection: 0.00253125 },
    reactionLabel: "Réaction verticale d’encastrement (N)",
    hint: "RA = wL ; MA = wL²/2 ; vmax = wL⁴/(8EI) en x = L.",
  },
];

const RELATIVE_TOLERANCE = 1e-6;

function isCorrect(given: number, expected: number): boolean {
  if (!Number.isFinite(given)) return false;
  if (expected === 0) return given === 0;
  return Math.abs(given - expected) <= RELATIVE_TOLERANCE * Math.abs(expected);
}

function diagnostic(given: number, expected: number, label: string): string {
  if (isCorrect(given, expected)) return "";
  if (Number.isFinite(given) && isCorrect(Math.abs(given), Math.abs(expected)) && Math.sign(given) !== Math.sign(expected)) {
    return `${label} : bonne magnitude, signe opposé (D04). Revenir à la convention : réactions ascendantes positives, charges descendantes positives.`;
  }
  if (label.startsWith("Flèche") && given === 0 && expected !== 0) {
    return `${label} : flèche nulle annoncée alors qu’elle est maximale (D05). En console, l’extrémité libre fléchit le plus ; seul l’encastrement impose v = 0.`;
  }
  return `${label} : valeur incorrecte (D01). Reprendre le diagramme de corps libre ; vérifier ΣF = 0 et ΣM = 0.`;
}

interface Answers {
  reaction: string;
  momentReaction: string;
  maxMoment: string;
  maxDeflection: string;
}

export function OptionalExercise() {
  const [caseId, setCaseId] = useState<string>(EXERCISE_CASES[0].id);
  const [answers, setAnswers] = useState<Answers>({ reaction: "", momentReaction: "", maxMoment: "", maxDeflection: "" });
  const [submitted, setSubmitted] = useState(false);

  const current = EXERCISE_CASES.find((item) => item.id === caseId) ?? EXERCISE_CASES[0];
  const needsMomentReaction = current.expected.momentReaction !== undefined;

  const reaction = Number(answers.reaction);
  const momentReaction = Number(answers.momentReaction);
  const maxMoment = Number(answers.maxMoment);
  const maxDeflection = Number(answers.maxDeflection);

  const results = submitted
    ? [
        diagnostic(reaction, current.expected.reaction, current.reactionLabel),
        ...(needsMomentReaction ? [diagnostic(momentReaction, current.expected.momentReaction ?? 0, "Moment de réaction (N·m)")] : []),
        diagnostic(maxMoment, current.expected.maxMoment, "Moment maximal |M|max (N·m)"),
        diagnostic(maxDeflection, current.expected.maxDeflection, "Flèche maximale (m)"),
      ].filter(Boolean)
    : [];

  const allCorrect = submitted && results.length === 0 &&
    isCorrect(reaction, current.expected.reaction) &&
    (!needsMomentReaction || isCorrect(momentReaction, current.expected.momentReaction ?? 0)) &&
    isCorrect(maxMoment, current.expected.maxMoment) &&
    isCorrect(maxDeflection, current.expected.maxDeflection);

  const field = (label: string, value: string, onChange: (value: string) => void) => (
    <label className="flex flex-col gap-1.5">
      <span className="font-label text-[12.5px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {label}
      </span>
      <input
        type="number"
        inputMode="decimal"
        step="any"
        value={value}
        className="mvp-input"
        onChange={(event) => onChange(event.currentTarget.value)}
      />
    </label>
  );

  return (
    <section aria-labelledby="exercise-title" className="mvp-surface p-6 flex flex-col gap-5">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div>
          <h2 id="exercise-title" className="font-headline text-xl font-bold text-light-on-surface dark:text-dark-on-surface">
            Exercice optionnel à trous
          </h2>
          <p className="mt-1 max-w-3xl text-[13px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Quatre cas de référence (SS-01, SS-02, C-01, C-02). Complétez chaque valeur en unités SI ;
            la correction utilise la tolérance relative 1e-6 des conventions scientifiques.
            Aucun profil apprenant n’est mis à jour : ce mécanisme n’existe pas encore dans le dépôt.
          </p>
        </div>

        <label className="flex flex-col gap-1.5 min-w-[260px] shrink-0">
          <span className="font-label text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Cas
          </span>
          <select
            value={caseId}
            className="px-3 py-2 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-[13px] font-medium text-light-on-surface dark:text-dark-on-surface"
            onChange={(event) => {
              setCaseId(event.currentTarget.value);
              setSubmitted(false);
              setAnswers({ reaction: "", momentReaction: "", maxMoment: "", maxDeflection: "" });
            }}
          >
            {EXERCISE_CASES.map((item) => (
              <option key={item.id} value={item.id}>{item.title}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="mvp-card p-4 flex flex-col gap-1.5">
        <p className="text-[14px] text-light-on-surface dark:text-dark-on-surface">
          <strong className="font-title font-semibold">{current.title}.</strong>{" "}
          <span className="font-mono text-[13px]">{current.statement}</span>
        </p>
        <p className="font-mono text-[12.5px] text-light-primary dark:text-dark-primary">
          {current.hint}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {field(current.reactionLabel, answers.reaction, (value) => setAnswers((a) => ({ ...a, reaction: value })))}
        {needsMomentReaction ? field("Moment de réaction (N·m)", answers.momentReaction, (value) => setAnswers((a) => ({ ...a, momentReaction: value }))) : null}
        {field("Moment maximal |M|max (N·m)", answers.maxMoment, (value) => setAnswers((a) => ({ ...a, maxMoment: value })))}
        {field("Flèche maximale (m)", answers.maxDeflection, (value) => setAnswers((a) => ({ ...a, maxDeflection: value })))}
      </div>

      <div className="flex items-center">
        <button
          type="button"
          onClick={() => setSubmitted(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-semibold hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
        >
          Vérifier mes réponses
        </button>
      </div>

      {allCorrect ? (
        <p
          role="status"
          className="flex items-center gap-2.5 p-3.5 rounded-md bg-light-success-container/70 dark:bg-dark-success-container/40 border border-light-success/40 dark:border-dark-success/40 text-light-on-success-container dark:text-dark-success text-[13.5px] font-medium"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Toutes les valeurs sont correctes pour ce cas. Bravo — pensez à justifier par les conditions aux limites.</span>
        </p>
      ) : null}

      {submitted && results.length > 0 ? (
        <div
          role="alert"
          className="p-4 rounded-md bg-light-error-container/70 dark:bg-dark-error-container/40 border border-light-error/40 dark:border-dark-error/40 text-light-on-error-container dark:text-dark-on-error-container text-[13px]"
        >
          <div className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <strong>À corriger :</strong>
          </div>
          <ul className="mt-1.5 list-disc list-inside space-y-1">
            {results.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
