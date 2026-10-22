export default function Home() {
  return (
    <main className="page">
      <div className="container">
        <header className="brandbar">
          <div className="brand">First<span>Cert</span></div>
          <span className="status">In development</span>
        </header>

        <section className="hero" aria-labelledby="hero-heading">
          <p className="eyebrow">Designed for clarity. Built for compliance.</p>
          <h1 id="hero-heading">Training should be straightforward.</h1>
          <p className="lead">
            We’re laying the groundwork for a modern online training platform,
            beginning with a proposed Tennessee alcohol server training program.
          </p>
          <p className="note">
            Regulatory review is pending. No training, enrollment, certificate,
            or payment service is currently available.
          </p>
          <p className="next-step">
            Own or manage a Tennessee restaurant?{" "}
            <a href="/employers/">Explore the employer research preview →</a>
          </p>
        </section>

        <section className="features" aria-label="Design principles">
          <article>
            <span className="feature-number">01</span>
            <h2>Clear lessons</h2>
            <p>Accessible, understandable instruction, once the curriculum is approved.</p>
          </article>
          <article>
            <span className="feature-number">02</span>
            <h2>Transparent status</h2>
            <p>No misleading claims about instant certification or processing times.</p>
          </article>
          <article>
            <span className="feature-number">03</span>
            <h2>Compliance by design</h2>
            <p>Requirements verified before any credential or payment workflow launches.</p>
          </article>
        </section>

        <footer>
          © {new Date().getFullYear()} FirstCert · Pre-launch information only · Not an
          approved training provider or certification service.
        </footer>
      </div>
    </main>
  );
}
