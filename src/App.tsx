export function App() {
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container">
          <span className="brand-label">filesure.in</span>
          <h1 className="site-title">CIN &amp; LLPIN Checker</h1>
          <p className="site-subtitle">
            Check format and decode Indian company and LLP identifiers in your browser.
          </p>
        </div>
      </header>

      <main className="main-content">
        <div className="container">
          <section className="notice-card" aria-label="Format check disclaimer">
            <p>
              <strong>Format check only.</strong> &ldquo;Valid&rdquo; means the format is correct,
              not that the company exists in MCA records. Foreign IDs (FCRN / FLLPIN) are not
              supported. Everything runs in your browser &mdash; nothing is sent to a server.
            </p>
          </section>
        </div>
      </main>

      <footer className="site-footer">
        <div className="container">
          <p>filesure.in &middot; Client-side format checker</p>
        </div>
      </footer>
    </div>
  );
}
