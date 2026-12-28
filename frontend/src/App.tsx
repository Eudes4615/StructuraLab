export function App() {
  return (
    <main className="app-shell">
      <header className="app-header">
        <p className="app-brand">StructuraLab</p>
        <h1>Laboratoire interactif</h1>
      </header>

      <section className="setup-notice" aria-labelledby="setup-title">
        <h2 id="setup-title">Scaffold P2-A1 prêt</h2>
        <p>
          L’éditeur de poutres sera ajouté dans cette application. Aucun résultat
          de simulation n’est affiché tant que le parcours API et le producteur
          ne sont pas intégrés.
        </p>
      </section>
    </main>
  );
}
