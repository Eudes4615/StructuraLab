import { BeamLaboratory } from '../features/laboratories/BeamLaboratory';
import { OptionalExercise } from '../features/exercises/OptionalExercise';

export function MvpBeamPage() {
  return (
    <div className="legacy-beam-lab">
      <main className="app-shell flex flex-col gap-8">
        <header className="pb-6 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <p className="font-mono text-[12px] tracking-wide text-light-primary dark:text-dark-primary mb-1.5">
            StructuraLab · Contrat analytique v1.0
          </p>
          <h1 className="font-headline text-3xl sm:text-4xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface">
            Laboratoire interactif
          </h1>
          <p className="mt-2.5 max-w-3xl text-[14.5px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Décrivez une poutre (longueur, E, I, appuis, charges en unités SI), lancez la simulation
            via <code className="px-1.5 py-0.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-[12.5px]">POST /simulate</code> (contrat v1.0) et lisez les diagrammes V(x), M(x) et la
            déformée. Aucun résultat n’est affiché sans réponse valide du backend.
          </p>
        </header>

        <BeamLaboratory />

        <OptionalExercise />
      </main>
    </div>
  );
}
