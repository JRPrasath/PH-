import { useState, useEffect } from "react";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import SafeImage from "../components/SafeImage";
import { Link, useNavigate } from "react-router-dom";
import API_BASE_URL from "../config";

export default function ProjectsPage({ title }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const isCompleted = title.toLowerCase().includes("completed");
  const navigate = useNavigate();

  useDocumentMeta(
    `${title} | PaperHouse Construction`,
    `${title} portfolio by PaperHouse Construction & Design Studio.`
  );

  useEffect(() => {
    setLoading(true);
    fetch(`${API_BASE_URL}/api/data`)
      .then((res) => res.json())
      .then((data) => {
        setProjects(isCompleted ? data.completedProjects : data.ongoingProjects);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [isCompleted]);

  return (
    <>
      {/* ── Hero Banner ── */}
      <section className="about-hero" style={{ minHeight: "48vh" }}>
        <div className="about-hero__bg">
          <SafeImage
            src={isCompleted ? "/images/hero-1.jpg" : "/images/hero-3.jpg"}
            alt={title}
          />
        </div>
        <div className="about-hero__overlay" />
        <div className="container about-hero__content">
          <p className="eyebrow">Portfolio</p>
          <h1 className="about-hero__title">{title}</h1>
          <p className="about-hero__lead">
            {isCompleted
              ? "A showcase of our successfully delivered architectural and construction projects across Tamil Nadu."
              : "Sneak peek into our currently active construction sites and upcoming structural masterpieces."}
          </p>
          <div className="hero-actions">
            <Link className="btn btn-primary" to="/contact">
              Start Your Project
            </Link>
            <Link className="btn btn-ghost" to="/services">
              Our Services
            </Link>
          </div>
        </div>
      </section>

      {/* ── Tab Switcher ── */}
      <div className="projects-tabs-bar">
        <div className="container">
          <div className="projects-tabs">
            <button
              className={`projects-tab${isCompleted ? " projects-tab--active" : ""}`}
              onClick={() => navigate("/projects/completed")}
            >
              ✓ Completed Projects
            </button>
            <button
              className={`projects-tab${!isCompleted ? " projects-tab--active" : ""}`}
              onClick={() => navigate("/projects/ongoing")}
            >
              ● Ongoing Projects
            </button>
          </div>
        </div>
      </div>

      {/* ── Projects Grid ── */}
      <section className="page-section">
        <div className="container">

          {/* Section Head */}
          <div className="page-section-head">
            <p className="eyebrow">{isCompleted ? "Delivered" : "Active Sites"}</p>
            <h2 className="section-title">
              {isCompleted ? "Projects We've Built" : "Work In Progress"}
            </h2>
            <p className="muted" style={{ maxWidth: 520, margin: "0.6rem auto 0" }}>
              {isCompleted
                ? "Each project reflects our commitment to precision, quality, and timely delivery."
                : "Real-time oversight, structured supervision, and live progress on every site."}
            </p>
          </div>

          {/* Grid */}
          {loading ? (
            <div className="projects-loading">
              {[1, 2, 3].map((n) => (
                <div className="project-card project-card--skeleton" key={n}>
                  <div className="project-card__img-wrap">
                    <div className="project-skeleton__img" />
                  </div>
                  <div className="project-card__body">
                    <div className="project-skeleton__line project-skeleton__line--title" />
                    <div className="project-skeleton__line" />
                  </div>
                </div>
              ))}
            </div>
          ) : projects.length === 0 ? (
            <div className="projects-empty">
              <span className="projects-empty__icon">🏗️</span>
              <h3>No projects found</h3>
              <p className="muted">Check back soon — we're always building something new.</p>
              <Link className="btn btn-primary" to="/contact" style={{ marginTop: "1rem" }}>
                Enquire Now
              </Link>
            </div>
          ) : (
            <div className="projects-grid projects-grid--3col">
              {projects.map((project, i) => (
                <article className="project-card" key={project._id || i}>
                  <div className="project-card__img-wrap">
                    <SafeImage src={project.image} alt={project.name} />
                    <div className="project-card__overlay">
                      <span className="project-card__view-btn">View Details →</span>
                    </div>
                    <span
                      className={`project-card__badge ${
                        isCompleted ? "badge--done" : "badge--live"
                      }`}
                    >
                      {isCompleted ? "✓ Completed" : "● In Progress"}
                    </span>
                  </div>
                  <div className="project-card__body">
                    <h3>{project.name}</h3>
                    <p className="muted">
                      {project.description ||
                        "Design-build execution with structured site supervision and premium finish quality."}
                    </p>
                    {project.location && (
                      <p className="project-card__location">📍 {project.location}</p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Stats Strip ── */}
      {!loading && projects.length > 0 && (
        <div className="projects-stats-strip">
          <div className="container">
            <div className="projects-stats-inner">
              <div className="projects-stat">
                <span className="projects-stat__num">{projects.length}</span>
                <span className="projects-stat__label">
                  {isCompleted ? "Completed Projects" : "Active Sites"}
                </span>
              </div>
              <div className="projects-stat__divider" />
              <div className="projects-stat">
                <span className="projects-stat__num">100%</span>
                <span className="projects-stat__label">Client Satisfaction</span>
              </div>
              <div className="projects-stat__divider" />
              <div className="projects-stat">
                <span className="projects-stat__num">12+</span>
                <span className="projects-stat__label">Years Experience</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── CTA ── */}
      <section className="page-cta">
        <div className="container page-cta__inner">
          <h2 className="page-cta__title">Want a Project Like This?</h2>
          <p className="muted page-cta__sub">
            Talk to our team and get a free quote tailored to your vision.
          </p>
          <div className="hero-actions" style={{ justifyContent: "center" }}>
            <Link className="btn btn-primary" to="/contact">Get Free Quote</Link>
            <Link className="btn btn-ghost" to="/services">Explore Services</Link>
          </div>
        </div>
      </section>
    </>
  );
}
