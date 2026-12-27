import { CaseExplorer } from "@/components/case-explorer"

export default function Page() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 md:px-8 md:py-10">
      <header className="flex flex-col gap-2 border-b border-border pb-6">
        <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
          StructuraLab · Proposition P2-A3 · prototype isolé
        </p>
        <h1 className="text-2xl font-semibold text-balance md:text-3xl">Composants de visualisation de poutre</h1>
        <p className="max-w-3xl text-sm leading-relaxed text-pretty text-muted-foreground">
          Chaque valeur affichée provient d&apos;un SimulationResult produit par{" "}
          <code className="font-mono text-foreground">scientific_engine.analytical.solve</code>. Le frontend ne calcule
          ni réaction, ni effort, ni flèche : il trace les échantillons reçus et convertit seulement les unités
          d&apos;affichage.
        </p>
      </header>
      <CaseExplorer />
    </main>
  )
}
