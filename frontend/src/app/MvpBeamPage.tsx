import { BeamLaboratory } from '../features/laboratories/BeamLaboratory';
import { OptionalExercise } from '../features/exercises/OptionalExercise';

export function MvpBeamPage() {
  return (
    <div className="legacy-beam-lab">
      <main className="app-shell flex flex-col gap-8">
        <header className="pb-6 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <p className="font-mono text-[12px] tracking-wide text-light-primary dark:text-dark-primary mb-1.5">
            StructuraLab · Exercice guidé de mécanique des structures
          </p>
          <h1 className="font-headline text-3xl sm:text-4xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface">
            La poutre, pas à pas
          </h1>
          <p className="mt-2.5 max-w-3xl text-[14.5px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Décrivez votre poutre — longueur, matériau, appuis et charges — puis lancez le calcul
            pour lire l’effort tranchant, le moment fléchissant et la déformation. Si le calcul ne
            peut pas aboutir, l’exercice vous explique pourquoi plutôt que d’inventer un résultat.
          </p>
        </header>

        <BeamLaboratory />

        <OptionalExercise />
      </main>
    </div>
  );
}
