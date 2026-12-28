import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { StudentRecord } from '../../types';

interface StudentsViewProps {
  students: StudentRecord[];
}

export function StudentsView({ students }: StudentsViewProps) {
  const [query, setQuery] = useState('');
  const [cohortFilter, setCohortFilter] = useState('Toutes');
  const [selectedId, setSelectedId] = useState<string>(students[1]?.id ?? students[0]?.id);

  const cohorts = useMemo(
    () => ['Toutes', ...Array.from(new Set(students.map((s) => s.cohort)))],
    [students],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => {
      const matchCohort = cohortFilter === 'Toutes' || s.cohort === cohortFilter;
      const matchQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.alert.toLowerCase().includes(q) ||
        s.cohort.toLowerCase().includes(q);
      return matchCohort && matchQuery;
    });
  }, [students, query, cohortFilter]);

  const selectedStudent =
    students.find((s) => s.id === selectedId) ?? filtered[0] ?? students[0];

  const getMasteryClass = (m: number) => {
    if (m >= 85) return 'text-light-success dark:text-dark-success';
    if (m >= 65) return 'text-light-primary dark:text-dark-primary';
    return 'text-light-error dark:text-dark-error';
  };

  const getAlertClass = (tone: StudentRecord['alertTone']) => {
    if (tone === 'success') return 'text-light-success dark:text-dark-success';
    if (tone === 'error') return 'text-light-error dark:text-dark-error';
    return 'text-light-tertiary dark:text-dark-tertiary';
  };

  return (
    <div className="p-gutter-lg lg:p-gutter-xl grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg">
      <section className="xl:col-span-8 flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search
              className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-dark-on-surface-variant"
              aria-hidden="true"
            />
            <input
              type="text"
              placeholder="Rechercher un étudiant ou une alerte…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-body text-xs text-light-on-surface dark:text-dark-on-surface"
            />
          </div>
          <select
            aria-label="Filtrer par cohorte"
            value={cohortFilter}
            onChange={(e) => setCohortFilter(e.target.value)}
            className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-xs text-light-on-surface dark:text-dark-on-surface"
          >
            {cohorts.map((c) => (
              <option key={c} value={c}>
                Cohorte : {c}
              </option>
            ))}
          </select>
        </div>

        <div className="p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto">
          <h1 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface mb-gutter-md">
            Télémétrie d&apos;apprentissage — {cohortFilter === 'Toutes' ? 'Toutes cohortes' : cohortFilter}
          </h1>
          <table className="w-full text-left border-collapse min-w-[540px]">
            <thead>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <th className="py-2 pr-4 font-medium">Étudiant</th>
                <th className="py-2 pr-4 font-medium">Cohorte</th>
                <th className="py-2 pr-4 font-medium">Maîtrise</th>
                <th className="py-2 pr-4 font-medium">TP validés</th>
                <th className="py-2 pr-4 font-medium">Indices IA</th>
                <th className="py-2 font-medium">Alerte</th>
              </tr>
            </thead>
            <tbody className="font-mono text-xs tabular-nums divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {filtered.map((student) => {
                const isSelected = student.id === selectedStudent?.id;
                return (
                  <tr
                    key={student.id}
                    onClick={() => setSelectedId(student.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high'
                        : 'hover:bg-light-surface-container/60 dark:hover:bg-dark-surface-container/60'
                    }`}
                  >
                    <td className="py-3 pr-4 font-body text-xs md:text-sm font-medium text-light-on-surface dark:text-dark-on-surface">
                      {student.name}
                    </td>
                    <td className="py-3 pr-4 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {student.cohort}
                    </td>
                    <td className={`py-3 pr-4 font-semibold ${getMasteryClass(student.mastery)}`}>
                      {student.mastery} %
                    </td>
                    <td className="py-3 pr-4 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {student.validatedTP} / {student.totalTP}
                    </td>
                    <td className="py-3 pr-4 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {student.aiHints}
                    </td>
                    <td className={`py-3 font-semibold whitespace-nowrap ${getAlertClass(student.alertTone)}`}>
                      {student.alert}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {selectedStudent && (
        <aside className="xl:col-span-4 p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md h-fit">
          <div className="flex items-center justify-between font-mono text-xs">
            <span className="text-light-primary dark:text-dark-primary font-semibold">
              {selectedStudent.cohort}
            </span>
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {selectedStudent.lastActive}
            </span>
          </div>
          <div>
            <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface">
              {selectedStudent.name}
            </h2>
            <p className={`font-mono text-xs mt-1 font-semibold ${getAlertClass(selectedStudent.alertTone)}`}>
              Statut : {selectedStudent.alert}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-gutter-sm font-mono tabular-nums">
            <div className="p-gutter-md rounded bg-light-surface-container dark:bg-dark-surface-container">
              <div className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Maîtrise globale
              </div>
              <div className={`font-headline text-lg font-semibold ${getMasteryClass(selectedStudent.mastery)}`}>
                {selectedStudent.mastery} %
              </div>
            </div>
            <div className="p-gutter-md rounded bg-light-surface-container dark:bg-dark-surface-container">
              <div className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Dernier score
              </div>
              <div className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface">
                {selectedStudent.recentScore}
              </div>
            </div>
          </div>

          <div className="p-gutter-md rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1">
            <span className="font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Point de vigilance détecté
            </span>
            <span className="font-body text-xs md:text-sm text-light-on-surface dark:text-dark-on-surface leading-relaxed">
              {selectedStudent.weakConcept}
            </span>
          </div>
        </aside>
      )}
    </div>
  );
}
