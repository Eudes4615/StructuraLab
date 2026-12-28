import { useState } from 'react';
import { Lock, Plus, Unlock, X } from 'lucide-react';
import type { CourseModule, ScreenId } from '../../types';

interface CoursesViewProps {
  modules: CourseModule[];
  onAddModule: (mod: CourseModule) => void;
  onToggleLock: (id: string) => void;
  onNavigate: (screen: ScreenId) => void;
}

export function CoursesView({
  modules,
  onAddModule,
  onToggleLock,
  onNavigate,
}: CoursesViewProps) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [tag, setTag] = useState(`SÉANCE ${modules.length + 1} · SIMULATION`);
  const [desc, setDesc] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const mod: CourseModule = {
      id: `mod-${Date.now()}`,
      tag: tag.trim().toUpperCase(),
      title: title.trim(),
      statusLabel: 'Brouillon',
      statusTone: 'muted',
      completedCount: 0,
      totalCount: 42,
      locked: false,
      targetScreen: 'lab-math',
      description: desc.trim() || 'Module scientifique ajouté à la séquence UE-GC302.',
    };
    onAddModule(mod);
    setTitle('');
    setDesc('');
    setTag(`SÉANCE ${modules.length + 2} · SIMULATION`);
    setShowForm(false);
  };

  const getTagTone = (tone: CourseModule['statusTone']) => {
    if (tone === 'secondary') return 'text-light-secondary dark:text-dark-secondary';
    if (tone === 'tertiary') return 'text-light-tertiary dark:text-dark-tertiary';
    if (tone === 'success') return 'text-light-success dark:text-dark-success';
    return 'text-light-primary dark:text-dark-primary';
  };

  return (
    <div className="p-gutter-lg lg:p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
      <section className="lg:col-span-8 p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
            Séquence du cours : UE-GC302 Mécanique des Structures
          </h1>
          <span className="font-mono text-xs text-light-success dark:text-dark-success font-semibold">
            Publié
          </span>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          {modules.map((mod) => (
            <div
              key={mod.id}
              className="p-gutter-md rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
            >
              <div className="flex flex-col gap-1 min-w-0">
                <span className={`font-mono text-[11px] font-semibold ${getTagTone(mod.statusTone)}`}>
                  {mod.tag}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate(mod.targetScreen)}
                  className="font-title text-sm font-semibold text-left text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary transition-colors cursor-pointer"
                >
                  {mod.title}
                </button>
                <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {mod.description}
                </p>
              </div>
              <div className="flex items-center gap-gutter-sm shrink-0">
                <span className="font-mono text-xs tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                  {mod.locked ? 'Verrouillé' : `${mod.completedCount}/${mod.totalCount}`}
                </span>
                <button
                  type="button"
                  onClick={() => onToggleLock(mod.id)}
                  aria-label={mod.locked ? 'Déverrouiller la séance' : 'Verrouiller la séance'}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary font-label text-xs text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                >
                  {mod.locked ? (
                    <>
                      <Unlock className="w-3.5 h-3.5 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                      <span>Ouvrir</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true" />
                      <span>Verrouiller</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="p-gutter-md rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-primary dark:border-dark-primary flex flex-col gap-gutter-sm mt-2"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              <label className="flex flex-col gap-1">
                <span className="font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Étiquette séance
                </span>
                <input
                  type="text"
                  value={tag}
                  onChange={(e) => setTag(e.target.value)}
                  className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs text-light-on-surface dark:text-dark-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Titre du module
                </span>
                <input
                  type="text"
                  required
                  placeholder="ex: Analyse modale & fréquences propres"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-body text-xs text-light-on-surface dark:text-dark-on-surface"
                />
              </label>
            </div>
            <label className="flex flex-col gap-1">
              <span className="font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Description courte
              </span>
              <input
                type="text"
                placeholder="Objectifs pédagogiques et simulateur associé"
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-body text-xs text-light-on-surface dark:text-dark-on-surface"
              />
            </label>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-xs cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-xs font-semibold cursor-pointer"
              >
                Ajouter la séance
              </button>
            </div>
          </form>
        )}
      </section>

      <aside className="lg:col-span-4 p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md h-fit">
        <h2 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
          Ressources liées
        </h2>
        <p className="font-body text-xs md:text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
          Modèles de référence verrouillés pour les étudiants (Eurocode 3, profilés IPE/HEA).
        </p>
        <div className="flex flex-col gap-2 font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <div className="p-2.5 rounded bg-light-surface-container dark:bg-dark-surface-container flex justify-between">
            <span>IPE 200 · I_y / I_z</span>
            <span>1943 / 142 cm⁴</span>
          </div>
          <div className="p-2.5 rounded bg-light-surface-container dark:bg-dark-surface-container flex justify-between">
            <span>Acier S235 · E</span>
            <span>210 GPa</span>
          </div>
          <div className="p-2.5 rounded bg-light-surface-container dark:bg-dark-surface-container flex justify-between">
            <span>Flèche limite</span>
            <span>L / 300</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
        >
          {showForm ? (
            <>
              <X className="w-4 h-4" aria-hidden="true" />
              <span>Fermer l&apos;ajout</span>
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Ajouter un module</span>
            </>
          )}
        </button>
      </aside>
    </div>
  );
}
