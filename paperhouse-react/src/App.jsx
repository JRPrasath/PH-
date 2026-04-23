import { Route, Routes } from "react-router-dom";
import { lazy, Suspense } from "react";
import Layout from "./components/Layout";
import { completedProjects, ongoingProjects } from "./data/siteData";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";

const HomePage = lazy(() => import("./pages/HomePage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const ServicesPage = lazy(() => import("./pages/ServicesPage"));
const ProjectsPage = lazy(() => import("./pages/ProjectsPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));

export default function App() {
  return (
    <Routes>
      {/* ── Admin routes (no Layout wrapper) ── */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<AdminDashboard />} />

      {/* ── Public routes ── */}
      <Route path="/*" element={
        <Layout>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/projects/completed" element={<ProjectsPage title="Completed Projects" projects={completedProjects} />} />
              <Route path="/projects/ongoing" element={<ProjectsPage title="Ongoing Projects" projects={ongoingProjects} />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </Layout>
      } />
    </Routes>
  );
}

function PageLoader() {
  return (
    <div className="container" style={{ padding: "2rem 0" }}>
      <div className="card"><p className="muted">Loading…</p></div>
    </div>
  );
}

function NotFound() {
  return (
    <section className="hero">
      <div className="container">
        <h1>Page not found</h1>
        <p className="lead">The page you are looking for doesn't exist.</p>
        <a className="btn btn-primary" href="/">Go to Home</a>
      </div>
    </section>
  );
}
