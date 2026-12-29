export default function LegalPage({ title, updated, sections }) {
  return (
    <main className="page">
      <header className="page-header">
        <p className="page-brand">App Check-in Diário</p>
        <h1>{title}</h1>
      </header>
      <article className="card legal">
        <p className="hint">Última atualização: {updated}</p>
        {sections.map(({ title, text }) => (
          <section key={title}>
            <h2>{title}</h2>
            <p>{text}</p>
          </section>
        ))}
      </article>
    </main>
  );
}
