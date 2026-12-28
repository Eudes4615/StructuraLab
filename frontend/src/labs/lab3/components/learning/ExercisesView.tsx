import { useMemo, useState } from 'react';
import { ArrowRight, Plus, X } from 'lucide-react';
import type { ExerciseItem } from '../../types';

interface ExercisesViewProps {
  exercises: ExerciseItem[];
  onOpenExercise: (exerciseId: string) => void;
  onAddExercise: (exercise: ExerciseItem) => void;
}

const LAB_OPTIONS = [
  'Tous les laboratoires',
  'Mécanique Structurale',
  'Géotechnique',
  'Hydraulique',
  'Matériaux',
  'Mathématiques',
];

const LEVEL_OPTIONS = [
  'Niveau : Tous',
  'L3 / Licence',
  'M1 / Ingénieur',
  'M2 / Recherche',
];

export function ExercisesView({
  exercises,
  onOpenExercise,
  onAddExercise,
}: ExercisesViewProps) {
  const [labFilter, setLabFilter] = useState('Tous les laboratoires');
  const [levelFilter, setLevelFilter] = useState('Niveau : Tous');
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [newCode, setNewCode] = useState('EX-MATH-12');
  const [newTitle, setNewTitle] = useState('');
  const [newLab, setNewLab] = useState('Mathématiques');
  const [newLevel, setNewLevel] = useState<ExerciseItem['level']>('M1 / Ingénieur');
  const [newValidation, setNewValidation] = useState('Runge-Kutta');

  const filtered = useMemo(() => {
    return exercises.filter((ex) => {
      const matchLab = labFilter === 'Tous les laboratoires' || ex.lab === labFilter;
      const matchLevel = levelFilter === 'Niveau : Tous' || ex.level === levelFilter;
      return matchLab && matchLevel;
    });
  }, [exercises, labFilter, levelFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newCode.trim()) return;
    const labShortMap: Record<string, string> = {
      'Mécanique Structurale': '01 · RDM',
      Géotechnique: '02 · Géotech',
      Hydraulique: '03 · Hydraulique',
      Matériaux: '04 · Matériaux',
      Mathématiques: '05 · Math',
    };

    const created: ExerciseItem = {
      id: `ex-${Date.now()}`,
      code: newCode.trim().toUpperCase(),
      title: newTitle.trim(),
      lab: newLab,
      labShort: labShortMap[newLab] ?? '05 · Labo',
      level: newLevel,
      validation: newValidation,
      validationTone: newValidation === 'Analytique' ? 'success' : 'primary',
      conceptNodeId: 'edp',
      description: `Exercice paramétré généré pour ${newLab} (${newLevel}). Vérification automatique par ${newValidation}.`,
      tutorHint:
        'Vérifiez d’abord les conditions aux limites et l’homogénéité dimensionnelle SI avant de comparer avec la solution de référence.',
      tutorFormula: '‖u_num − u_ref‖ / ‖u_ref‖ < tol',
      metrics: [
        {
          id: 'm1',
          name: 'Valeur principale',
          unit: 'SI',
          referenceValue: 12.5,
          defaultStudentValue: 12.5,
          maxPoints: 10,
          tolerancePct: 2,
        },
        {
          id: 'm2',
          name: 'Résidu numérique',
          unit: '',
          referenceValue: 0.01,
          defaultStudentValue: 0.012,
          maxPoints: 5,
          tolerancePct: 5,
        },
        {
          id: 'si',
          name: 'Homogénéité SI',
          unit: '',
          referenceValue: 1,
          defaultStudentValue: 1,
          maxPoints: 5,
          tolerancePct: 0,
          isSymbolic: true,
          symbolicAnswer: '[SI] Valide',
        },
      ],
    };

    onAddExercise(created);
    setNewTitle('');
    setNewCode(`EX-LAB-${exercises.length + 13}`);
    setShowCreateForm(false);
  };

  const getToneClass = (tone: ExerciseItem['validationTone']) => {
    if (tone === 'success') return 'text-light-success dark:text-dark-success';
    if (tone === 'tertiary') return 'text-light-tertiary dark:text-dark-tertiary';
    return 'text-light-primary dark:text-dark-primary';
  };

  return (
    <div className="p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <select
            aria-label="Filtrer par laboratoire"
            value={labFilter}
            onChange={(e) => setLabFilter(e.target.value)}
            className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-xs text-light-on-surface dark:text-dark-on-surface"
          >
            {LAB_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          <select
            aria-label="Filtrer par niveau"
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-xs text-light-on-surface dark:text-dark-on-surface"
          >
            {LEVEL_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          <span className="font-mono text-xs tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant px-2">
            {filtered.length} résultat{filtered.length > 1 ? 's' : ''}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateForm((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-xs font-semibold whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity cursor-pointer"
        >
          {showCreateForm ? (
            <>
              <X className="w-4 h-4" aria-hidden="true" />
              <span>Fermer le formulaire</span>
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Nouvel exercice paramétré</span>
            </>
          )}
        </button>
      </div>

      {/* Create Exercise Panel */}
      {showCreateForm && (
        <form
          onSubmit={handleSubmit}
          className="p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-primary dark:border-dark-primary grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-end"
        >
          <label className="md:col-span-2 flex flex-col gap-1">
            <span className="font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Code
            </span>
            <input
              type="text"
              required
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
              className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs text-light-on-surface dark:text-dark-on-surface"
            />
          </label>
          <label className="md:col-span-4 flex flex-col gap-1">
            <span className="font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Titre de l&apos;exercice
            </span>
            <input
              type="text"
              required
              placeholder="ex: Oscillateur harmonique amorti sous excitation"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-body text-xs text-light-on-surface dark:text-dark-on-surface"
            />
          </label>
          <label className="md:col-span-2 flex flex-col gap-1">
            <span className="font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Laboratoire
            </span>
            <select
              value={newLab}
              onChange={(e) => setNewLab(e.target.value)}
              className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-xs text-light-on-surface dark:text-dark-on-surface"
            >
              {LAB_OPTIONS.slice(1).map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
          <label className="md:col-span-2 flex flex-col gap-1">
            <span className="font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Validation
            </span>
            <select
              value={newValidation}
              onChange={(e) => setNewValidation(e.target.value)}
              className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-xs text-light-on-surface dark:text-dark-on-surface"
            >
              <option value="Solveur EF">Solveur EF</option>
              <option value="Analytique">Analytique</option>
              <option value="Runge-Kutta">Runge-Kutta</option>
              <option value="Return Mapping">Return Mapping</option>
            </select>
          </label>
          <label className="md:col-span-2 flex flex-col gap-1">
            <span className="font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Niveau
            </span>
            <select
              value={newLevel}
              onChange={(e) => setNewLevel(e.target.value as ExerciseItem['level'])}
              className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-xs text-light-on-surface dark:text-dark-on-surface"
            >
              <option value="L3 / Licence">L3 / Licence</option>
              <option value="M1 / Ingénieur">M1 / Ingénieur</option>
              <option value="M2 / Recherche">M2 / Recherche</option>
            </select>
          </label>
          <div className="md:col-span-12 flex justify-end gap-gutter-sm pt-2">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="px-4 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-xs text-light-on-surface dark:text-dark-on-surface cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-xs font-semibold cursor-pointer"
            >
              Ajouter à la banque
            </button>
          </div>
        </form>
      )}

      {/* Exercises Table */}
      <div className="p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <th className="py-2 pr-4 font-medium">Code</th>
              <th className="py-2 pr-4 font-medium">Titre de l&apos;exercice</th>
              <th className="py-2 pr-4 font-medium">Laboratoire</th>
              <th className="py-2 pr-4 font-medium">Niveau</th>
              <th className="py-2 pr-4 font-medium">Validation</th>
              <th className="py-2 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody className="font-body text-xs md:text-sm divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="py-8 text-center text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  Aucun exercice ne correspond à ces filtres.
                </td>
              </tr>
            ) : (
              filtered.map((ex) => (
                <tr
                  key={ex.id}
                  className="hover:bg-light-surface-container/60 dark:hover:bg-dark-surface-container/60 transition-colors"
                >
                  <td className="py-3 pr-4 font-mono text-xs tabular-nums text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                    {ex.code}
                  </td>
                  <td className="py-3 pr-4 font-medium text-light-on-surface dark:text-dark-on-surface">
                    {ex.title}
                  </td>
                  <td className="py-3 pr-4 font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                    {ex.labShort}
                  </td>
                  <td className="py-3 pr-4 font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                    {ex.level}
                  </td>
                  <td className={`py-3 pr-4 font-mono text-xs font-medium whitespace-nowrap ${getToneClass(ex.validationTone)}`}>
                    {ex.validation}
                  </td>
                  <td className="py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onOpenExercise(ex.id)}
                      className="inline-flex items-center gap-1 text-light-primary dark:text-dark-primary font-label text-xs font-semibold hover:underline cursor-pointer"
                    >
                      <span>Ouvrir</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
