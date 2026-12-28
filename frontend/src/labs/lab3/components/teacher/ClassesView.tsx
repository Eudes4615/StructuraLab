import { useState } from 'react';
import { UserPlus, X } from 'lucide-react';
import type { ClassCohort } from '../../types';

interface ClassesViewProps {
  classes: ClassCohort[];
  onAddClass: (cohort: ClassCohort) => void;
}

export function ClassesView({ classes, onAddClass }: ClassesViewProps) {
  const [showForm, setShowForm] = useState(false);
  const [code, setCode] = useState('M2-ROB');
  const [title, setTitle] = useState('');
  const [count, setCount] = useState('24');
  const [labs, setLabs] = useState('06 Phys · 07 Robotique');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !title.trim()) return;
    const cohort: ClassCohort = {
      id: `cls-${Date.now()}`,
      code: code.trim().toUpperCase(),
      title: title.trim(),
      count: Math.max(1, parseInt(count, 10) || 20),
      labs: labs.trim() || '01 RDM · 05 Math',
      avgMastery: 74,
      tone: 'primary',
    };
    onAddClass(cohort);
    setTitle('');
    setCode(`COH-${classes.length + 1}`);
    setShowForm(false);
  };

  const getToneClass = (tone: ClassCohort['tone']) => {
    if (tone === 'success') return 'text-light-success dark:text-dark-success';
    if (tone === 'tertiary') return 'text-light-tertiary dark:text-dark-tertiary';
    return 'text-light-primary dark:text-dark-primary';
  };

  return (
    <div className="p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <h1 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
          Cohortes actives ({classes.length})
        </h1>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-xs font-semibold whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity cursor-pointer"
        >
          {showForm ? (
            <>
              <X className="w-4 h-4" aria-hidden="true" />
              <span>Fermer</span>
            </>
          ) : (
            <>
              <UserPlus className="w-4 h-4" aria-hidden="true" />
              <span>Créer une classe</span>
            </>
          )}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-primary dark:border-dark-primary grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-end"
        >
          <label className="md:col-span-2 flex flex-col gap-1">
            <span className="font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Code cohorte
            </span>
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs text-light-on-surface dark:text-dark-on-surface"
            />
          </label>
          <label className="md:col-span-4 flex flex-col gap-1">
            <span className="font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Intitulé
            </span>
            <input
              type="text"
              required
              placeholder="ex: Master Robotique & Automatique"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-body text-xs text-light-on-surface dark:text-dark-on-surface"
            />
          </label>
          <label className="md:col-span-2 flex flex-col gap-1">
            <span className="font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Effectif
            </span>
            <input
              type="number"
              min="1"
              max="300"
              value={count}
              onChange={(e) => setCount(e.target.value)}
              className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs tabular-nums text-light-on-surface dark:text-dark-on-surface"
            />
          </label>
          <label className="md:col-span-4 flex flex-col gap-1">
            <span className="font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Laboratoires autorisés
            </span>
            <input
              type="text"
              value={labs}
              onChange={(e) => setLabs(e.target.value)}
              className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs text-light-on-surface dark:text-dark-on-surface"
            />
          </label>
          <div className="md:col-span-12 flex justify-end gap-gutter-sm">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-xs cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-xs font-semibold cursor-pointer"
            >
              Enregistrer la cohorte
            </button>
          </div>
        </form>
      )}

      <div className="p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[600px]">
          <thead>
            <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <th className="py-2 pr-4 font-medium">Code</th>
              <th className="py-2 pr-4 font-medium">Intitulé</th>
              <th className="py-2 pr-4 font-medium">Effectif</th>
              <th className="py-2 pr-4 font-medium">Laboratoires autorisés</th>
              <th className="py-2 font-medium text-right">Maîtrise moy.</th>
            </tr>
          </thead>
          <tbody className="font-mono text-xs tabular-nums divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {classes.map((cohort) => (
              <tr
                key={cohort.id}
                className="hover:bg-light-surface-container/60 dark:hover:bg-dark-surface-container/60 transition-colors"
              >
                <td className="py-3 pr-4 font-semibold text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                  {cohort.code}
                </td>
                <td className="py-3 pr-4 font-body text-xs md:text-sm text-light-on-surface dark:text-dark-on-surface">
                  {cohort.title}
                </td>
                <td className="py-3 pr-4 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {cohort.count}
                </td>
                <td className="py-3 pr-4 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {cohort.labs}
                </td>
                <td className={`py-3 font-semibold text-right ${getToneClass(cohort.tone)}`}>
                  {cohort.avgMastery} %
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
