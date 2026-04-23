import { useState, useEffect } from "react";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import SafeImage from "../components/SafeImage";
import { Link } from "react-router-dom";
import API_BASE_URL from "../config";

const processSteps = [
  { num: "01", title: "Consultation", text: "We begin by understanding your vision, site constraints, and budget to define a clear project brief." },
  { num: "02", title: "Design & Planning", text: "Our team produces architectural drawings, 3D renders, and a detailed material & cost plan for approval." },
  { num: "03", title: "Execution", text: "Skilled site teams execute with milestone-based quality audits, keeping you updated at every stage." },
  { num: "04", title: "Handover", text: "Final snagging, walkthrough, and post-completion support — we don't leave until you're satisfied." },
];

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useDocumentMeta(
    "Services | PaperHouse Construction & Design Studio",
    "Explore full-service architecture, construction, interiors, and project management across Tamil Nadu."
  );

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/data`)
      .then(res => res.json())
      .then(data => {
        setServices(data.services || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-section container"><p className="muted">Loading services...</p></div>;

  return (
    <>
      {/* ── Hero Banner ── */}
      <section className="about-hero" style={{ minHeight: "40vh" }}>
        <div className="about-hero__bg">
          <SafeImage src="/images/service-architecture.jpg" alt="Our expertise" />
        </div>
        <div className="about-hero__overlay" />
        <div className="container about-hero__content">
          <p className="eyebrow">Expertise</p>
          <h1 className="about-hero__title">Our Services</h1>
          <p className="about-hero__lead">
            From conceptual blueprints to the final brick, we offer end-to-end solutions 
            crafted for quality and durability.
          </p>
        </div>
      </section>

      {/* ── Services Grid ── */}
      <section className="page-section">
        <div className="container overflow-hidden">
          <div className="grid grid-3">
            {services.map((item, index) => (
              <article className="card service-card" key={item.title}>
                <SafeImage src={item.image} alt={item.title} />
                <p className="num">0{index + 1}</p>
                <h3>{item.title}</h3>
                <p className="muted">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── Process ── */}
      <section className="page-section--alt">
        <div className="container">
          <div className="section-head" style={{ textAlign: "center", marginBottom: "4rem" }}>
            <p className="eyebrow">How we deliver</p>
            <h2 className="section-title">The PaperHouse Process</h2>
          </div>
          <div className="process-grid grid grid-4">
            {processSteps.map((step) => (
              <div key={step.num} className="process-item">
                <span className="process-num">{step.num}</span>
                <h3 style={{ marginBottom: "0.8rem" }}>{step.title}</h3>
                <p className="muted" style={{ fontSize: "0.9rem" }}>{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="page-section">
        <div className="container card" style={{ textAlign: "center", padding: "4rem 2rem" }}>
          <h2 className="section-title">Ready to Design Your Dream Space?</h2>
          <p className="muted" style={{ marginBottom: "2rem" }}>Contact our architects for a free design consultation call.</p>
          <div className="hero-actions" style={{ justifyContent: "center" }}>
            <Link className="btn btn-primary" to="/contact">Get Free Quote</Link>
            <Link className="btn btn-ghost" to="/projects/completed">View Our Work</Link>
          </div>
        </div>
      </section>
    </>
  );
}
