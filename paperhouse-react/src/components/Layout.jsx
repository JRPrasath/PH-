import { Link, useLocation } from "react-router-dom";
import { useEffect, useRef, useState } from "react";

function NavItem({ to, label, onNavigate }) {
  const location = useLocation();
  return (
    <Link
      className={location.pathname === to ? "active" : ""}
      to={to}
      onClick={onNavigate}
    >
      {label}
    </Link>
  );
}

function ProjectsDropdown({ onNavigate }) {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const isActive = location.pathname.startsWith("/projects");

  // Close when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleLink = (cb) => {
    setOpen(false);
    cb();
  };

  return (
    <div ref={ref} className={`nav-dropdown${isActive ? " nav-dropdown--active" : ""}${open ? " nav-dropdown--open" : ""}`}>
      <button
        type="button"
        className="nav-dropdown__trigger"
        onClick={() => setOpen((p) => !p)}
        aria-expanded={open}
      >
        Projects <span className={`nav-dropdown__arrow${open ? " nav-dropdown__arrow--up" : ""}`}>▾</span>
      </button>
      {open && (
        <div className="nav-dropdown__menu nav-dropdown__menu--open">
          <Link
            to="/projects/completed"
            onClick={() => handleLink(onNavigate)}
            className={location.pathname === "/projects/completed" ? "active" : ""}
          >
            ✓ Completed Projects
          </Link>
          <Link
            to="/projects/ongoing"
            onClick={() => handleLink(onNavigate)}
            className={location.pathname === "/projects/ongoing" ? "active" : ""}
          >
            ● Ongoing Projects
          </Link>
        </div>
      )}
    </div>
  );
}

export default function Layout({ children }) {
  const [menuOpen, setMenuOpen]     = useState(false);
  const [lightTheme, setLightTheme] = useState(localStorage.getItem("paperhouse-theme") === "light");
  const [pageKey, setPageKey]       = useState(0);
  const location                    = useLocation();
  const cursorDotRef                = useRef(null);
  const cursorRingRef               = useRef(null);

  // Theme toggle
  useEffect(() => {
    document.body.classList.toggle("light-theme", lightTheme);
    localStorage.setItem("paperhouse-theme", lightTheme ? "light" : "dark");
  }, [lightTheme]);

  // Page transition — increment key on route change
  useEffect(() => {
    setPageKey((k) => k + 1);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location.pathname]);

  // ── Butter-smooth cursor ──────────────────────────────────────
  useEffect(() => {
    const isCoarse = window.matchMedia?.("(pointer: coarse)")?.matches;
    if (isCoarse) return;

    document.body.classList.add("has-custom-cursor");

    // Mouse target
    let mouseX = window.innerWidth  / 2;
    let mouseY = window.innerHeight / 2;

    // Ring current position (lerped)
    let ringX = mouseX;
    let ringY = mouseY;

    // Dot current position (lerped — faster)
    let dotX = mouseX;
    let dotY = mouseY;

    let rafId = null;

    const onMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    const loop = () => {
      // Dot: very fast lerp (feels instant but still smooth)
      dotX += (mouseX - dotX) * 0.6;
      dotY += (mouseY - dotY) * 0.6;

      // Ring: slow lerp for that trailing "butter" feel
      ringX += (mouseX - ringX) * 0.1;
      ringY += (mouseY - ringY) * 0.1;

      if (cursorDotRef.current) {
        cursorDotRef.current.style.transform = `translate3d(${dotX}px, ${dotY}px, 0)`;
      }
      if (cursorRingRef.current) {
        cursorRingRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }

      rafId = requestAnimationFrame(loop);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    rafId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(rafId);
      document.body.classList.remove("has-custom-cursor");
    };
  }, []);

  return (
    <>
      <div className="animated-bg" aria-hidden="true" />

      {/* Cursor — 2 elements, GPU-composited */}
      <div ref={cursorRingRef} className="cursor-ring" aria-hidden="true" />
      <div ref={cursorDotRef}  className="cursor-dot"  aria-hidden="true" />

      {/* Fewer particles — no JS parallax, pure CSS animation */}
      <div className="particles" aria-hidden="true">
        {Array.from({ length: 10 }).map((_, i) => (
          <span
            key={i}
            className="particle"
            style={{
              left:              `${(i * 11 + 3) % 97}%`,
              animationDelay:    `${i * 1.1}s`,
              animationDuration: `${10 + i * 1.3}s`,
              width:             `${3 + (i % 3)}px`,
              height:            `${3 + (i % 3)}px`,
              "--drift":         `${14 + i * 9}px`,
            }}
          />
        ))}
      </div>

      <header>
        <div className="container navbar">
          <Link className="brand" to="/">PaperHouse Construction &amp; Design Studio</Link>
          <ul className={`nav-links ${menuOpen ? "open" : ""}`}>
            <li><NavItem to="/"                   label="Home"    onNavigate={() => setMenuOpen(false)} /></li>
            <li><NavItem to="/about"              label="About"   onNavigate={() => setMenuOpen(false)} /></li>
            <li><NavItem to="/services"           label="Services" onNavigate={() => setMenuOpen(false)} /></li>
            <li><ProjectsDropdown onNavigate={() => setMenuOpen(false)} /></li>
            <li><NavItem to="/contact"            label="Contact" onNavigate={() => setMenuOpen(false)} /></li>
          </ul>
          <div className="nav-actions">
            <button className="theme-toggle" type="button" onClick={() => setLightTheme((p) => !p)}>
              {lightTheme ? "☀" : "☾"}
            </button>
            <button className="menu-toggle" type="button" onClick={() => setMenuOpen((p) => !p)}>
              <span /><span /><span />
            </button>
          </div>
        </div>
      </header>

      {/* Page transition wrapper — key changes on route, triggers CSS fade */}
      <main key={pageKey} className="page-transition">
        {children}
      </main>

      <footer>
        <div className="container footer-wrap">
          <div>
            <h3>PaperHouse Construction &amp; Design Studio</h3>
            <p className="muted">Architecture, Construction, Interiors, and Project Management.</p>
          </div>
          <p className="muted">© 2026 PaperHouse. All rights reserved.</p>
        </div>
      </footer>

      <a
        className="whatsapp-fab"
        href="https://wa.me/916379749371?text=Hello%20PaperHouse%2C%20I%20want%20a%20quote."
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        title="Chat on WhatsApp"
      >
        <svg viewBox="0 0 32 32" aria-hidden="true" className="whatsapp-icon">
          <path
            fill="currentColor"
            d="M16 3C9.383 3 4 8.304 4 14.828c0 2.287.708 4.52 2.054 6.437L5 29l7.979-1.996a12.26 12.26 0 0 0 3.021.38C22.617 27.384 28 22.08 28 15.556 28 9.032 22.617 3 16 3zm0 22.266c-1.015 0-2.014-.155-2.973-.46l-.676-.216-4.736 1.185 1.256-4.502-.44-.73a10.16 10.16 0 0 1-1.55-5.715c0-5.347 4.404-9.703 9.818-9.703 5.414 0 9.818 4.356 9.818 9.703 0 5.347-4.404 9.703-9.818 9.703zm5.67-7.08c-.309-.154-1.824-.893-2.107-.994-.283-.103-.49-.154-.698.154-.206.306-.8.994-.983 1.2-.18.205-.36.23-.669.077-.309-.154-1.304-.475-2.482-1.52-.916-.81-1.535-1.81-1.716-2.116-.18-.307-.019-.472.136-.625.14-.139.309-.36.463-.539.154-.179.206-.308.309-.513.103-.205.051-.385-.026-.539-.077-.154-.698-1.654-.956-2.264-.251-.6-.506-.51-.698-.51-.18 0-.386-.025-.592-.025-.206 0-.54.077-.823.385-.283.308-1.08 1.046-1.08 2.55 0 1.5 1.106 2.952 1.26 3.157.154.205 2.178 3.463 5.33 4.72.75.295 1.336.47 1.792.603.753.235 1.44.202 1.981.123.605-.09 1.824-.73 2.082-1.433.257-.703.257-1.303.18-1.433-.077-.128-.283-.205-.592-.359z"
          />
        </svg>
      </a>
    </>
  );
}
