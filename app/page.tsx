import { StatusPill } from "@/components/status-pill";

const plans = [
  { heading: "Straightforward learning", text: "Mobile-first lessons and clear progress tracking are planned." },
  { heading: "Accessible experience", text: "Readable content, keyboard navigation and simple language come first." },
  { heading: "Responsible compliance", text: "Regulatory requirements are confirmed before any official functionality goes live." },
];

export default function Home() {
  return (
    <main className="shell">
      <header className="topbar">
        <a className="wordmark" href="/" aria-label="FirstCert home">FirstCert<span>.</span></a>
        <StatusPill>In development</StatusPill>
      </header>
      <section className="hero" aria-labelledby="hero-title">
        <p className="eyebrow">TENNESSEE TRAINING PLATFORM • PLANNING PHASE</p>
        <h1 id="hero-title">Certification training, made clearer.</h1>
        <p className="lead">We are developing a streamlined alcohol-server training experience built for busy hospitality professionals.</p>
        <p className="notice"><strong>Not accepting enrollments.</strong> FirstCert is not yet an approved certification provider and cannot issue a Tennessee server permit.</p>
      </section>
      <section className="features" aria-label="Our product priorities">
        {plans.map((plan) => (
          <article className="feature" key={plan.heading}>
            <h2>{plan.heading}</h2>
            <p>{plan.text}</p>
          </article>
        ))}
      </section>
      <footer className="footer">FirstCert • Product under development • No certification services offered</footer>
    </main>
  );
}

