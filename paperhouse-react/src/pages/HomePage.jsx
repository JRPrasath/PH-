import { Link } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import { galleryItems } from "../data/siteData";
import StatsCounter from "../components/StatsCounter";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import SafeImage from "../components/SafeImage";
import API_BASE_URL from "../config";

const TESTIMONIALS = [
  { name: "Hari M.",        role: "Architect",         stars: 5, text: "Exceptional project management and premium finishing quality. PaperHouse raised the bar beyond our expectations." },
  { name: "Tamilmani S.",   role: "Homeowner",         stars: 5, text: "Clear communication, reliable timelines, and a stunning final result. We couldn't be happier with our new home." },
  { name: "Anand Kumar",    role: "Commercial Client",  stars: 5, text: "On-time delivery, flawless site coordination. Highly recommended for any design-build project." },
];

const PROCESS = [
  { num: "01", icon: "◈", title: "Consult",  desc: "Deep-dive discovery session to align your vision, budget, and timeline with our experts." },
  { num: "02", icon: "◎", title: "Design",   desc: "Architectural drawings, 3D renders, and material boards crafted to perfection." },
  { num: "03", icon: "◆", title: "Build",    desc: "Skilled crews on-site with milestone-based quality audits at every stage." },
  { num: "04", icon: "◉", title: "Handover", desc: "Snagging walkthrough, final polish, and post-completion care included." },
];

function StarRating({ count }) {
  return (
    <div className="hp-stars">
      {Array.from({ length: count }).map((_, i) => <span key={i}>★</span>)}
    </div>
  );
}

export default function HomePage() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const heroRef = useRef(null);
  const [scrolled, setScrolled] = useState(false);

  useDocumentMeta(
    "PaperHouse Construction & Design Studio | Home",
    "Award-winning design-build company delivering luxury homes and commercial spaces across Tamil Nadu."
  );

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/data`);
        const json = await res.json();
        setData(json);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const goTo = (index) => {
    const slides = data?.heroSlides || [];
    if (!slides.length) return;
    setActiveSlide(((index % slides.length) + slides.length) % slides.length);
  };

  useEffect(() => {
    if (!data?.heroSlides?.length) return;
    const t = setInterval(() => setActiveSlide(p => (p + 1) % data.heroSlides.length), 5000);
    return () => clearInterval(t);
  }, [data]);

  if (loading) return (
    <div className="hp-loader">
      <div className="hp-loader__ring" />
      <p>Loading PaperHouse…</p>
    </div>
  );

  const slides       = data?.heroSlides || [];
  const homeServices = data?.services?.slice(0, 6) || [];
  const currentSlide = slides[activeSlide] || {};
  const stats        = data?.stats || [];

  return (
    <>
      {/* ══════════════════════════════════════════════════════
          1 · HERO — full-bleed slideshow
      ══════════════════════════════════════════════════════ */}
      <section ref={heroRef} className="hero hero-fullbg">
        {slides.map((slide, i) => (
          <div
            key={slide.image + i}
            className={`hero-bg-slide ${i === activeSlide ? "hero-bg-slide--active" : ""}`}
            style={{ backgroundImage: `url(${slide.image})` }}
          />
        ))}
        <div className="hero-overlay" />

        {/* Arrows */}
        <button type="button" className="hero-arrow left"  aria-label="Previous" onClick={() => goTo(activeSlide - 1)}>‹</button>
        <button type="button" className="hero-arrow right" aria-label="Next"     onClick={() => goTo(activeSlide + 1)}>›</button>

        {/* Content */}
        <div className="container hero-content">
          {/* Announcement chip */}
          <div className="hp-chip">
            <span className="hp-chip__dot" />
            Tamil Nadu's Premier Design-Build Studio
          </div>

          <h1 key={activeSlide} className="hero-title">{currentSlide.title}</h1>
          <p className="lead hero-lead">{currentSlide.text}</p>

          <div className="hero-actions">
            <Link className="btn btn-primary" to="/contact">Get Free Quote</Link>
            <Link className="btn btn-ghost"   to="/projects/completed">View Our Work</Link>
          </div>

          {/* Slide dots */}
          <div className="slide-dots">
            {slides.map((_, i) => (
              <button key={i} className={i === activeSlide ? "dot active" : "dot"} onClick={() => setActiveSlide(i)} />
            ))}
          </div>
        </div>

        {/* Scroll cue */}
        <div className={`hp-scroll-cue ${scrolled ? "hp-scroll-cue--hidden" : ""}`}>
          <span className="hp-scroll-cue__line" />
          <span className="hp-scroll-cue__text">Scroll</span>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          2 · FLOATING STATS STRIP
      ══════════════════════════════════════════════════════ */}
      <div className="hp-stats-strip">
        <div className="container hp-stats-strip__inner">
          <StatsCounter stats={stats} />
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════
          3 · SERVICES — full 6-card grid
      ══════════════════════════════════════════════════════ */}
      <section className="hp-section">
        <div className="container">
          <div className="hp-section-head">
            <p className="eyebrow">What We Do</p>
            <h2 className="section-title">End-to-End Construction<br />&amp; Design Services</h2>
            <p className="muted hp-section-head__sub">
              From concept sketches to final handover — every service under one expert roof.
            </p>
          </div>

          <div className="hp-services-grid">
            {homeServices.map((item, i) => (
              <article className="hp-service-card" key={item.title}>
                <div className="hp-service-card__img-wrap">
                  <SafeImage src={item.image} alt={item.title} />
                  <div className="hp-service-card__overlay" />
                </div>
                <div className="hp-service-card__body">
                  <span className="hp-service-card__num">0{i + 1}</span>
                  <h3>{item.title}</h3>
                  <p className="muted">{item.text}</p>
                  <Link className="hp-service-card__link" to="/services">
                    Learn more <span>→</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div style={{ textAlign: "center", marginTop: "2.4rem" }}>
            <Link className="btn btn-ghost" to="/services">View All Services →</Link>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          4 · WHY CHOOSE US — split layout
      ══════════════════════════════════════════════════════ */}
      <section className="hp-section hp-section--alt">
        <div className="container hp-why__inner">
          {/* Left image column */}
          <div className="hp-why__visual">
            <div className="hp-why__img-main">
              <SafeImage src="/images/service-architecture.jpg" alt="PaperHouse team at work" />
            </div>
            <div className="hp-why__img-accent">
              <SafeImage src="/images/service-interior.jpg" alt="Premium interior" />
            </div>
            <div className="hp-why__badge">
              <span className="hp-why__badge-num">12+</span>
              <span className="hp-why__badge-label">Years of Excellence</span>
            </div>
          </div>

          {/* Right text column */}
          <div className="hp-why__content">
            <p className="eyebrow">Our Advantage</p>
            <h2 className="section-title">Why Clients Choose<br />PaperHouse</h2>
            <p className="muted" style={{ lineHeight: 1.8, marginBottom: "1.8rem" }}>
              We don't just construct — we architect possibilities. Every project is backed by
              in-house expertise, transparent communication, and an unwavering commitment to quality.
            </p>
            <ul className="hp-why__list">
              {[
                ["🏛", "Integrated Design + Build", "One team from concept to completion — no coordination gaps."],
                ["📋", "Transparent Budgets",        "Detailed cost breakdowns with no hidden surprises."],
                ["⏱", "On-Time Delivery",            "Milestone-tracked execution with real-time progress reports."],
                ["💎", "Premium Craftsmanship",       "Skilled artisans, certified materials, rigorous QC."],
              ].map(([icon, title, desc]) => (
                <li key={title} className="hp-why__point">
                  <span className="hp-why__point-icon">{icon}</span>
                  <div>
                    <strong>{title}</strong>
                    <p className="muted" style={{ margin: "0.2rem 0 0", fontSize: "0.88rem" }}>{desc}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="hero-actions" style={{ marginTop: "2rem" }}>
              <Link className="btn btn-primary" to="/about">Our Story</Link>
              <Link className="btn btn-ghost"   to="/contact">Let's Talk</Link>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          5 · PROCESS — numbered horizontal steps
      ══════════════════════════════════════════════════════ */}
      <section className="hp-section">
        <div className="container">
          <div className="hp-section-head">
            <p className="eyebrow">How It Works</p>
            <h2 className="section-title">Our 4-Step Build Process</h2>
          </div>
          <div className="hp-process-grid">
            {PROCESS.map((step, i) => (
              <div className="hp-process-card" key={step.num}>
                <div className="hp-process-card__num">{step.num}</div>
                <span className="hp-process-card__icon">{step.icon}</span>
                <h3>{step.title}</h3>
                <p className="muted">{step.desc}</p>
                {i < PROCESS.length - 1 && <div className="hp-process-card__arrow">→</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          6 · FEATURED PROJECTS GALLERY
      ══════════════════════════════════════════════════════ */}
      <section className="hp-section hp-section--alt">
        <div className="container">
          <div className="hp-section-head">
            <p className="eyebrow">Portfolio</p>
            <h2 className="section-title">A Glimpse of Our Work</h2>
            <p className="muted hp-section-head__sub">
              Residential, commercial, and interior projects delivered with precision.
            </p>
          </div>
          <div className="hp-gallery-grid">
            {galleryItems.slice(0, 6).map((src, i) => (
              <div className="hp-gallery-item" key={i}>
                <SafeImage src={src} alt={`Project ${i + 1}`} />
                <div className="hp-gallery-item__overlay">
                  <Link to="/projects/completed" className="hp-gallery-item__btn">View Projects →</Link>
                </div>
              </div>
            ))}
          </div>
          <div style={{ textAlign: "center", marginTop: "2.4rem" }}>
            <Link className="btn btn-primary" to="/projects/completed">Explore Full Portfolio</Link>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          7 · TESTIMONIALS
      ══════════════════════════════════════════════════════ */}
      <section className="hp-section">
        <div className="container">
          <div className="hp-section-head">
            <p className="eyebrow">Client Reviews</p>
            <h2 className="section-title">What Our Clients Say</h2>
          </div>
          <div className="hp-testimonials-grid">
            {TESTIMONIALS.map((t) => (
              <article className="hp-testimonial-card" key={t.name}>
                <StarRating count={t.stars} />
                <p className="hp-testimonial-card__text">"{t.text}"</p>
                <div className="hp-testimonial-card__author">
                  <div className="hp-testimonial-card__avatar">{t.name[0]}</div>
                  <div>
                    <strong>{t.name}</strong>
                    <p className="muted" style={{ margin: 0, fontSize: "0.82rem" }}>{t.role}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          8 · FULL-WIDTH CTA
      ══════════════════════════════════════════════════════ */}
      <section className="hp-cta">
        <div className="hp-cta__bg" />
        <div className="container hp-cta__inner">
          <p className="eyebrow" style={{ color: "rgba(255,255,255,0.65)" }}>Start Today</p>
          <h2 className="hp-cta__title">Ready to Build<br />Your Dream Space?</h2>
          <p className="hp-cta__sub">
            Schedule a free consultation with our architects and get a detailed project proposal within 48 hours.
          </p>
          <div className="hero-actions" style={{ justifyContent: "center" }}>
            <Link className="btn btn-primary" to="/contact">Get Free Quote</Link>
            <Link className="btn hp-cta__ghost" to="/projects/completed">View Portfolio</Link>
          </div>
          <div className="hp-cta__trust">
            <span>✓ No commitment required</span>
            <span>✓ Response within 24 hrs</span>
            <span>✓ Free site visit</span>
          </div>
        </div>
      </section>
    </>
  );
}
