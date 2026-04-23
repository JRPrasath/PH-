import { useState } from "react";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import API_BASE_URL from "../config";

const faqs = [
  { q: "How soon can we start a project?", a: "After initial consultation and design approval, site work typically begins within 2–4 weeks depending on permit requirements." },
  { q: "Do you handle both design and construction?", a: "Yes. PaperHouse is a full design-build studio — our architects, engineers, and contractors work as one integrated team." },
  { q: "What areas do you serve?", a: "We operate primarily across Tamil Nadu, including Coimbatore, Chennai, Madurai, Salem, Erode, and Tiruppur." },
  { q: "Can I get a cost estimate before committing?", a: "Absolutely. We offer a free initial consultation and a transparent budget breakdown before any commitment." },
];

export default function ContactPage() {
  useDocumentMeta(
    "Contact | PaperHouse Construction & Design Studio",
    "Contact PaperHouse Construction & Design Studio for quotes, project discussions, and site visits."
  );

  const [form, setForm] = useState({ name: "", email: "", phone: "", service: "", message: "" });
  const [status, setStatus] = useState("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [openFaq, setOpenFaq] = useState(null);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");
    try {
      const res = await fetch(`${API_BASE_URL}/api/enquiry`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setStatus("success");
      setForm({ name: "", email: "", phone: "", service: "", message: "" });
    } catch (err) {
      setStatus("error");
      setErrorMsg(err.message || "Failed to send enquiry. Please try again.");
    }
  };

  return (
    <>
      {/* ── Hero Banner ── */}
      <section className="page-hero">
        <div className="page-hero__overlay" />
        <div className="container page-hero__content">
          <p className="eyebrow">Get In Touch</p>
          <h1 className="page-hero__title">Let's Build Something<br />Exceptional Together</h1>
          <p className="page-hero__lead">
            Reach out for a free consultation. Our team typically responds within 24 hours.
          </p>
        </div>
      </section>

      {/* ── Contact Main ── */}
      <section className="page-section">
        <div className="container contact-pro-layout">

          {/* ── Form ── */}
          <div className="contact-pro-form-wrap card">
            <p className="eyebrow" style={{ marginBottom: "0.4rem" }}>Send Enquiry</p>
            <h2 className="section-title" style={{ marginBottom: "1.6rem" }}>Tell Us About Your Project</h2>

            {status === "success" ? (
              <div className="enquiry-success">
                <div className="enquiry-success__icon">✓</div>
                <h3>Enquiry Sent!</h3>
                <p>
                  A confirmation email has been sent to <strong>{form.email || "your inbox"}</strong>.
                  Our team will contact you within 24–48 business hours.
                </p>
                <button className="btn btn-primary" onClick={() => setStatus("idle")}>
                  Send Another Enquiry
                </button>
              </div>
            ) : (
              <form className="contact-form contact-pro-form" onSubmit={onSubmit}>
                <div className="form-row">
                  <input name="name" placeholder="Full Name" value={form.name} onChange={onChange} required disabled={status === "loading"} />
                  <input name="email" type="email" placeholder="Email Address" value={form.email} onChange={onChange} required disabled={status === "loading"} />
                </div>
                <div className="form-row">
                  <input name="phone" placeholder="Phone Number" value={form.phone} onChange={onChange} disabled={status === "loading"} />
                  <select name="service" value={form.service} onChange={onChange} disabled={status === "loading"}>
                    <option value="">Select Service</option>
                    <option>Residential Construction</option>
                    <option>Architectural Design</option>
                    <option>Commercial Projects</option>
                    <option>Interior Design & Fitout</option>
                    <option>Renovation & Remodeling</option>
                    <option>Project Management</option>
                  </select>
                </div>
                <textarea name="message" placeholder="Tell us about your project — location, size, timeline..." value={form.message} onChange={onChange} required disabled={status === "loading"} style={{ minHeight: "140px" }} />
                {status === "error" && <p className="form-error">⚠ {errorMsg}</p>}
                <button className="btn btn-primary" type="submit" disabled={status === "loading"} style={{ width: "100%", justifyContent: "center" }}>
                  {status === "loading" ? (
                    <span className="btn-loading"><span className="btn-spinner" /> Sending…</span>
                  ) : "Send Enquiry"}
                </button>
                <p className="form-note muted">We'll send an auto-confirmation to your email immediately.</p>
              </form>
            )}
          </div>

          {/* ── Info Panel ── */}
          <div className="contact-pro-info">

            {/* Contact Details */}
            <div className="card contact-info-card">
              <h3 className="contact-info-card__title">Contact Details</h3>
              <ul className="contact-info-list">
                <li>
                  <span className="contact-info-icon">📧</span>
                  <div>
                    <p className="contact-info-label">Email</p>
                    <a href="mailto:prasathjr1910@gmail.com" className="contact-info-value">prasathjr1910@gmail.com</a>
                  </div>
                </li>
                <li>
                  <span className="contact-info-icon">📞</span>
                  <div>
                    <p className="contact-info-label">Phone</p>
                    <a href="tel:+916379749371" className="contact-info-value">+91 63797 49371</a>
                  </div>
                </li>
                <li>
                  <span className="contact-info-icon">📍</span>
                  <div>
                    <p className="contact-info-label">Studio</p>
                    <p className="contact-info-value">Anna Nagar, Coimbatore, Tamil Nadu</p>
                  </div>
                </li>
                <li>
                  <span className="contact-info-icon">🕐</span>
                  <div>
                    <p className="contact-info-label">Working Hours</p>
                    <p className="contact-info-value">Mon – Sat: 9:00 AM – 6:00 PM</p>
                  </div>
                </li>
              </ul>
              <a
                href="https://wa.me/916379749371?text=Hello%20PaperHouse%2C%20I%20want%20a%20quote."
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary"
                style={{ width: "100%", justifyContent: "center", marginTop: "1rem" }}
              >
                💬 Chat on WhatsApp
              </a>
            </div>

            {/* Map */}
            <div className="card" style={{ padding: "0", overflow: "hidden", borderRadius: "var(--radius)" }}>
              <iframe
                title="PaperHouse Studio Location"
                style={{ width: "100%", height: "220px", border: 0, display: "block" }}
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3276.1469322528974!2d76.95833569379168!3d11.238332339561204!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ba8eff8f05e4ec5%3A0xb5da2213d10eefe7!2sAnna%20nagar!5e0!3m2!1sen!2sin!4v1776791310144!5m2!1sen!2sin"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="page-section page-section--alt">
        <div className="container" style={{ maxWidth: "760px" }}>
          <div className="page-section-head">
            <p className="eyebrow">FAQ</p>
            <h2 className="section-title">Common Questions</h2>
          </div>
          <div className="faq-list">
            {faqs.map((faq, i) => (
              <div key={i} className={`faq-item ${openFaq === i ? "faq-item--open" : ""}`}>
                <button className="faq-question" onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                  {faq.q}
                  <span className="faq-icon">{openFaq === i ? "−" : "+"}</span>
                </button>
                {openFaq === i && <p className="faq-answer muted">{faq.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
