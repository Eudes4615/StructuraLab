import { useState } from "react";

/**
 * Exercice optionnel à trous (P4-A2).
 *
 * Condition de la mission : uniquement si le responsable humain confirme que le
 * P0 est stable. Le P0 a été corrigé (conditions aux limites des consoles),
 * vérifié (28 tests moteur, balayage d'échelles 448/448) et fusionné (PR #19) ;
 * l'exercice documentaire existe déjà dans `docs/pedagogy/p4-a2-optional-exercise.md`.
 * Ce composant en propose la version interactive à trous.
 *
 * Les attendus sont ceux du document pédagogique (cas de référence SS-01, SS-02,
 * C-01, C-02, conventions.md §6) — aucune valeur n'est inventée. La correction
 * utilise la tolérance relative 1e-6 des conventions. Aucun profil apprenant
 * n'est mis à jour : aucun mécanisme de profil n'existe réellement dans le dépôt,
 * donc le composant s'abstient explicitement de cette fonction.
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
    <label style={{ display: "block", marginBlock: "0.5rem" }}>
      {label}{" "}
      <input type="number" inputMode="decimal" step="any" value={value} onChange={(event) => onChange(event.currentTarget.value)} />
    </label>
  );

  return (
    <section aria-labelledby="exercise-title">
      <h2 id="exercise-title">Exercice optionnel à trous</h2>
      <p>
        Quatre cas de référence (SS-01, SS-02, C-01, C-02). Complétez chaque valeur en unités SI ;
        la correction utilise la tolérance relative 1e-6 des conventions scientifiques.
        Aucun profil apprenant n’est mis à jour : ce mécanisme n’existe pas encore dans le dépôt.
      </p>

      <label>
        Cas{" "}
        <select
          value={caseId}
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

      <p><strong>{current.title}.</strong> {current.statement}</p>
      <p>{current.hint}</p>

      {field(current.reactionLabel, answers.reaction, (value) => setAnswers((a) => ({ ...a, reaction: value })))}
      {needsMomentReaction ? field("Moment de réaction (N·m)", answers.momentReaction, (value) => setAnswers((a) => ({ ...a, momentReaction: value }))) : null}
      {field("Moment maximal |M|max (N·m)", answers.maxMoment, (value) => setAnswers((a) => ({ ...a, maxMoment: value })))}
      {field("Flèche maximale (m)", answers.maxDeflection, (value) => setAnswers((a) => ({ ...a, maxDeflection: value })))}

      <button type="button" onClick={() => setSubmitted(true)}>Vérifier mes réponses</button>

      {allCorrect ? <p role="status">Toutes les valeurs sont correctes pour ce cas. Bravo — pensez à justifier par les conditions aux limites.</p> : null}
      {submitted && results.length > 0 ? (
        <div role="alert">
          <strong>À corriger :</strong>
          <ul>{results.map((line) => <li key={line}>{line}</li>)}</ul>
        </div>
      ) : null}
    </section>
  );
}
