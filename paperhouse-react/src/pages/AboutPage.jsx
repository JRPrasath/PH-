import { useState, useEffect } from "react";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import SafeImage from "../components/SafeImage";
import { Link } from "react-router-dom";
import StatsCounter from "../components/StatsCounter";
import API_BASE_URL from "../config";

const values = [
  {
    icon: "◈",
    title: "Design Integrity",
    text: "Every project begins with thoughtful design — balancing aesthetics, function, and structural precision.",
  },
  {
    icon: "◎",
    title: "Transparent Process",
    text: "Clear milestones, honest budgets, and proactive communication at every stage of your project.",
  },
  {
    icon: "◆",
    title: "Quality Execution",
    text: "Premium materials, skilled craftsmen, and rigorous quality checks from foundation to finishing.",
  },
  {
    icon: "◉",
    title: "On-Time Delivery",
    text: "Disciplined project management ensures your space is handed over on schedule, every time.",
  },
];

const milestones = [
  { year: "2012", event: "Founded in Coimbatore as a boutique architectural studio." },
  { year: "2015", event: "Expanded into full-service construction and project management." },
  { year: "2018", event: "Completed 100+ residential projects across Tamil Nadu." },
  { year: "2021", event: "Launched interior design and commercial fitout division." },
  { year: "2024", event: "220+ projects delivered. Growing across South India." },
];

export default function AboutPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useDocumentMeta("About | PaperHouse Construction & Design Studio", "Learn about our 12-year journey and design-build philosophy.");

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/data`)
      .then(res => res.json())
      .then(json => {
        setData(json);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-section container"><p className="muted">Loading...</p></div>;
  if (!data) return null;

  return (
    <>
      {/* ── Hero Banner ── */}
      <section className="about-hero">
        <div className="about-hero__bg">
          <SafeImage src="/images/about-approach.jpg" alt="PaperHouse construction site" />
        </div>
        <div className="about-hero__overlay" />
        <div className="container about-hero__content">
          <p className="eyebrow">Who We Are</p>
          <h1 className="about-hero__title">Building Spaces.<br />Crafting Legacies.</h1>
          <p className="about-hero__lead">
            PaperHouse Construction & Design Studio is a design-led construction firm delivering architecture,
            interiors, and full-scale construction across Tamil Nadu since 2012.
          </p>
          <Link className="btn btn-primary" to="/contact">Start Your Project</Link>
        </div>
      </section>

      {/* ── Mission ── */}
      <section className="about-mission">
        <div className="container about-mission__inner">
          <div className="about-mission__text">
            <p className="eyebrow">Our Mission</p>
            <h2 className="section-title">Excellence in Every<br />Square Foot</h2>
            <p className="muted about-p">{data.about.mission}</p>
            <p className="muted about-p">{data.about.missionExtra}</p>
          </div>
          <div className="about-mission__image">
            <SafeImage src="/images/service-architecture.jpg" alt="Architectural design at PaperHouse" />
            <div className="about-mission__badge">
              <span className="about-badge-num">{data.about.yearsOfExcellence}</span>
              <span className="about-badge-label">Years of Excellence</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Core Values ── */}
      <section className="about-values">
        <div className="container">
          <div className="about-section-head">
            <p className="eyebrow">What Drives Us</p>
            <h2 className="section-title">Our Core Values</h2>
          </div>
          <div className="about-values__grid">
            {values.map((v) => (
              <article key={v.title} className="about-value-card">
                <span className="about-value-icon">{v.icon}</span>
                <h3>{v.title}</h3>
                <p className="muted">{v.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="about-stats-section">
        <div className="container">
          <div className="about-section-head">
            <p className="eyebrow">By The Numbers</p>
            <h2 className="section-title">Our Track Record</h2>
          </div>
          <StatsCounter stats={data.stats || []} />
        </div>
      </section>

      {/* ── Journey / Timeline ── */}
      <section className="about-timeline-section">
        <div className="container">
          <div className="about-section-head">
            <p className="eyebrow">Our Journey</p>
            <h2 className="section-title">A Decade of Building Trust</h2>
          </div>
          <div className="about-timeline">
            {milestones.map((m, i) => (
              <div key={m.year} className={`about-timeline__item ${i % 2 === 0 ? "left" : "right"}`}>
                <div className="about-timeline__card card">
                  <span className="about-timeline__year">{m.year}</span>
                  <p className="muted">{m.event}</p>
                </div>
                <div className="about-timeline__dot" />
              </div>
            ))}
            <div className="about-timeline__line" />
          </div>
        </div>
      </section>

      {/* ── Approach ── */}
      <section className="about-approach-section">
        <div className="container about-approach__inner">
          <div className="about-approach__image">
            <SafeImage src="/images/service-residential.jpg" alt="PaperHouse residential project" />
          </div>
          <div className="about-approach__text">
            <p className="eyebrow">How We Work</p>
            <h2 className="section-title">Our 5-Stage Approach</h2>
            <ol className="about-steps">
              <li><strong>Discover</strong> — Deep consultation to understand your vision, budget, and timeline.</li>
              <li><strong>Design</strong> — Architectural drawings, 3D renders, and material planning.</li>
              <li><strong>Plan</strong> — Detailed execution schedule with cost breakdowns and approvals.</li>
              <li><strong>Execute</strong> — Skilled teams on site with milestone-based quality audits.</li>
              <li><strong>Handover</strong> — Snagging, final walkthrough, and post-completion support.</li>
            </ol>
            <Link className="btn btn-primary" to="/services" style={{ marginTop: "1.4rem", display: "inline-flex" }}>
              Explore All Services
            </Link>
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="about-cta">
        <div className="container about-cta__inner">
          <h2 className="about-cta__title">Ready to Build Something Exceptional?</h2>
          <p className="muted about-cta__sub">
            Let's discuss your project. Our consultants are available for a free initial call.
          </p>
          <div className="hero-actions" style={{ justifyContent: "center" }}>
            <Link className="btn btn-primary" to="/contact">Get Free Quote</Link>
            <Link className="btn btn-ghost" to="/projects/completed">View Our Work</Link>
          </div>
        </div>
      </section>
    </>
  );
}
