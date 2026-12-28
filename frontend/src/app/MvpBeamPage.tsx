import { BeamLaboratory } from '../features/laboratories/BeamLaboratory';
import { OptionalExercise } from '../features/exercises/OptionalExercise';

export function MvpBeamPage() {
  return (
    <div className="legacy-beam-lab">
      <main className="app-shell">
        <header className="app-header">
          <p className="app-brand">StructuraLab</p>
          <h1>Laboratoire interactif</h1>
          <p>
            Décrivez une poutre (longueur, E, I, appuis, charges en unités SI), lancez la simulation
            et lisez les diagrammes V(x), M(x) et la déformée. Aucun résultat n’est affiché tant que
            le backend n’a pas répondu : l’endpoint <code>/simulate</code> reste implémenté par le
            responsable principal des endpoints.
          </p>
        </header>

        <BeamLaboratory />

        <OptionalExercise />
      </main>
    </div>
  );
}
