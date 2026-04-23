import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../../config";

const API = API_BASE_URL;

function authHeaders() {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("ph_admin_token")}`,
  };
}

// ── Reusable Save Button ─────────────────────────────────────
function SaveBtn({ onClick, saving, saved }) {
  return (
    <button className="admin-save-btn" onClick={onClick} disabled={saving}>
      {saving ? <span className="btn-loading"><span className="btn-spinner" />Saving…</span> : saved ? "✓ Saved!" : "Save Changes"}
    </button>
  );
}

// ══════════════════════════════════════════════════════════════
// PROJECT LIST — defined at TOP LEVEL to prevent focus loss
// ══════════════════════════════════════════════════════════════
function ProjectList({ items, label, onUpdate, onRemove, onAdd }) {
  return (
    <div className="admin-projects-section">
      <h2 className="admin-section-title">{label}</h2>
      <div className="admin-list">
        {items.map((p, i) => (
          <div key={i} className="admin-card admin-card--sm">
            <button className="admin-remove-btn" onClick={() => onRemove(i)}>✕</button>
            <div className="admin-field-row">
              <div className="admin-field">
                <label className="admin-label">Project Name</label>
                <input
                  className="admin-input"
                  value={p.name}
                  onChange={e => onUpdate(i, "name", e.target.value)}
                />
              </div>
              <div className="admin-field">
                <label className="admin-label">Image Path</label>
                <input
                  className="admin-input"
                  value={p.image}
                  onChange={e => onUpdate(i, "image", e.target.value)}
                  placeholder="/images/..."
                />
              </div>
            </div>
            <div className="admin-field">
              <label className="admin-label">Description (optional)</label>
              <input
                className="admin-input"
                value={p.description || ""}
                onChange={e => onUpdate(i, "description", e.target.value)}
                placeholder="Short description of this project…"
              />
            </div>
            <div className="admin-field">
              <label className="admin-label">Location (optional)</label>
              <input
                className="admin-input"
                value={p.location || ""}
                onChange={e => onUpdate(i, "location", e.target.value)}
                placeholder="e.g. Coimbatore"
              />
            </div>
          </div>
        ))}
      </div>
      <button className="admin-add-btn" onClick={onAdd}>+ Add Project</button>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
export default function AdminDashboard() {
  const [tab, setTab] = useState("services");
  const [siteData, setSiteData] = useState(null);
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const logout = () => { localStorage.removeItem("ph_admin_token"); navigate("/admin/login"); };

  const fetchAll = useCallback(async () => {
    const token = localStorage.getItem("ph_admin_token");
    if (!token) { navigate("/admin/login"); return; }
    try {
      const [dataRes, enqRes] = await Promise.all([
        fetch(`${API}/api/data`),
        fetch(`${API}/api/admin/enquiries`, { headers: authHeaders() }),
      ]);
      if (enqRes.status === 401) { logout(); return; }
      setSiteData(await dataRes.json());
      setEnquiries(await enqRes.json());
    } catch {
      alert("Could not reach backend. Make sure the server is running.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  if (loading) return <div className="admin-loading"><span className="btn-spinner" /> Loading…</div>;
  if (!siteData) return null;

  const tabs = [
    { key: "services",  label: "🔧 Services" },
    { key: "projects",  label: "🏗 Projects" },
    { key: "stats",     label: "📊 Stats" },
    { key: "about",     label: "📄 About" },
    { key: "enquiries", label: `📩 Enquiries (${enquiries.length})` },
  ];

  return (
    <div className="admin-root">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">
          <span>PaperHouse</span>
          <span className="admin-sidebar-sub">Admin</span>
        </div>
        <nav className="admin-nav">
          {tabs.map(t => (
            <button key={t.key} className={`admin-nav-item ${tab === t.key ? "active" : ""}`} onClick={() => setTab(t.key)}>
              {t.label}
            </button>
          ))}
        </nav>
        <button className="admin-logout" onClick={logout}>← Logout</button>
        <a className="admin-view-site" href="/" target="_blank" rel="noreferrer">↗ View Site</a>
      </aside>

      {/* Main */}
      <main className="admin-main">
        {tab === "services"  && <ServicesEditor  data={siteData.services} onSaved={fetchAll} />}
        {tab === "projects"  && <ProjectsEditor  completed={siteData.completedProjects} ongoing={siteData.ongoingProjects} onSaved={fetchAll} />}
        {tab === "stats"     && <StatsEditor     data={siteData.stats || []} onSaved={fetchAll} />}
        {tab === "about"     && <AboutEditor     data={siteData.about} onSaved={fetchAll} />}
        {tab === "enquiries" && <EnquiriesPanel  enquiries={enquiries} onDeleted={fetchAll} />}
      </main>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// SERVICES EDITOR
// ══════════════════════════════════════════════════════════════
function ServicesEditor({ data, onSaved }) {
  const [services, setServices] = useState(data);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const update = (i, field, val) => setServices(prev => prev.map((s, idx) => idx === i ? { ...s, [field]: val } : s));
  const addService = () => setServices(prev => [...prev, { title: "New Service", text: "Description here.", image: "/images/service-residential.jpg" }]);
  const remove = (i) => setServices(prev => prev.filter((_, idx) => idx !== i));

  const save = async () => {
    setSaving(true); setSaved(false);
    await fetch(`${API}/api/admin/services`, { method: "PUT", headers: authHeaders(), body: JSON.stringify(services) });
    setSaving(false); setSaved(true);
    onSaved();
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="admin-panel">
      <div className="admin-panel-head">
        <div><h1 className="admin-panel-title">Services</h1><p className="admin-panel-sub">Edit the services shown on the public Services page.</p></div>
        <SaveBtn onClick={save} saving={saving} saved={saved} />
      </div>
      <div className="admin-list">
        {services.map((s, i) => (
          <div key={i} className="admin-card">
            <div className="admin-card-row">
              <span className="admin-card-num">0{i + 1}</span>
              <button className="admin-remove-btn" onClick={() => remove(i)} title="Remove">✕</button>
            </div>
            <div className="admin-field-row">
              <div className="admin-field">
                <label className="admin-label">Title</label>
                <input className="admin-input" value={s.title} onChange={e => update(i, "title", e.target.value)} />
              </div>
              <div className="admin-field">
                <label className="admin-label">Image Path</label>
                <input className="admin-input" value={s.image} onChange={e => update(i, "image", e.target.value)} placeholder="/images/..." />
              </div>
            </div>
            <div className="admin-field">
              <label className="admin-label">Description</label>
              <textarea className="admin-input admin-textarea" value={s.text} onChange={e => update(i, "text", e.target.value)} />
            </div>
          </div>
        ))}
      </div>
      <button className="admin-add-btn" onClick={addService}>+ Add Service</button>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// PROJECTS EDITOR
// ══════════════════════════════════════════════════════════════
function ProjectsEditor({ completed, ongoing, onSaved }) {
  const [comp, setComp] = useState(completed);
  const [ong, setOng] = useState(ongoing);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const updateComp = (i, field, val) => setComp(prev => prev.map((p, idx) => idx === i ? { ...p, [field]: val } : p));
  const updateOng  = (i, field, val) => setOng(prev  => prev.map((p, idx) => idx === i ? { ...p, [field]: val } : p));
  const addComp    = () => setComp(prev => [...prev, { name: "New Project - Location", image: "/images/service-residential.jpg" }]);
  const addOng     = () => setOng(prev  => [...prev, { name: "New Project - Location", image: "/images/service-residential.jpg" }]);
  const removeComp = (i) => setComp(prev => prev.filter((_, idx) => idx !== i));
  const removeOng  = (i) => setOng(prev  => prev.filter((_, idx) => idx !== i));

  const save = async () => {
    setSaving(true); setSaved(false);
    await fetch(`${API}/api/admin/projects`, { method: "PUT", headers: authHeaders(), body: JSON.stringify({ completedProjects: comp, ongoingProjects: ong }) });
    setSaving(false); setSaved(true);
    onSaved();
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="admin-panel">
      <div className="admin-panel-head">
        <div><h1 className="admin-panel-title">Projects</h1><p className="admin-panel-sub">Manage your completed and ongoing project portfolio.</p></div>
        <SaveBtn onClick={save} saving={saving} saved={saved} />
      </div>
      <ProjectList label="✅ Completed Projects" items={comp} onUpdate={updateComp} onRemove={removeComp} onAdd={addComp} />
      <ProjectList label="🔄 Ongoing Projects"   items={ong}  onUpdate={updateOng}  onRemove={removeOng}  onAdd={addOng}  />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// STATS EDITOR
// ══════════════════════════════════════════════════════════════
function StatsEditor({ data, onSaved }) {
  const [stats, setStats] = useState(data);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const update = (i, field, val) => setStats(prev => prev.map((s, idx) => idx === i ? { ...s, [field]: val } : s));
  const addStat = () => setStats(prev => [...prev, { value: 0, suffix: "+", label: "New Stat" }]);
  const remove  = (i) => setStats(prev => prev.filter((_, idx) => idx !== i));

  const save = async () => {
    setSaving(true); setSaved(false);
    const payload = stats.map(s => ({ ...s, value: Number(s.value) }));
    await fetch(`${API}/api/admin/stats`, { method: "PUT", headers: authHeaders(), body: JSON.stringify(payload) });
    setSaving(false); setSaved(true);
    onSaved();
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="admin-panel">
      <div className="admin-panel-head">
        <div>
          <h1 className="admin-panel-title">Stats</h1>
          <p className="admin-panel-sub">Edit the numbers shown on the Home and About pages (e.g. 3000+ Design Drawings).</p>
        </div>
        <SaveBtn onClick={save} saving={saving} saved={saved} />
      </div>
      <div className="admin-list">
        {stats.map((s, i) => (
          <div key={i} className="admin-card admin-card--sm">
            <button className="admin-remove-btn" onClick={() => remove(i)} title="Remove">✕</button>
            <div className="admin-field-row" style={{ gridTemplateColumns: "1fr 100px 100px" }}>
              <div className="admin-field">
                <label className="admin-label">Label</label>
                <input
                  className="admin-input"
                  value={s.label}
                  onChange={e => update(i, "label", e.target.value)}
                  placeholder="e.g. Projects Completed"
                />
              </div>
              <div className="admin-field">
                <label className="admin-label">Number</label>
                <input
                  className="admin-input"
                  type="number"
                  value={s.value}
                  onChange={e => update(i, "value", e.target.value)}
                  placeholder="220"
                />
              </div>
              <div className="admin-field">
                <label className="admin-label">Suffix</label>
                <input
                  className="admin-input"
                  value={s.suffix}
                  onChange={e => update(i, "suffix", e.target.value)}
                  placeholder="+"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
      <button className="admin-add-btn" onClick={addStat}>+ Add Stat</button>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// ABOUT EDITOR
// ══════════════════════════════════════════════════════════════
function AboutEditor({ data, onSaved }) {
  const [about, setAbout] = useState(data);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const update = (field, val) => setAbout(prev => ({ ...prev, [field]: val }));

  const save = async () => {
    setSaving(true); setSaved(false);
    await fetch(`${API}/api/admin/about`, { method: "PUT", headers: authHeaders(), body: JSON.stringify(about) });
    setSaving(false); setSaved(true);
    onSaved();
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="admin-panel">
      <div className="admin-panel-head">
        <div><h1 className="admin-panel-title">About Page</h1><p className="admin-panel-sub">Edit the mission text and details shown on the About page.</p></div>
        <SaveBtn onClick={save} saving={saving} saved={saved} />
      </div>
      <div className="admin-card">
        <div className="admin-field">
          <label className="admin-label">Years of Excellence (Badge)</label>
          <input className="admin-input" style={{ maxWidth: "200px" }} value={about.yearsOfExcellence || ""} onChange={e => update("yearsOfExcellence", e.target.value)} placeholder="e.g. 12+" />
        </div>
        <div className="admin-field">
          <label className="admin-label">Mission Statement (Paragraph 1)</label>
          <textarea className="admin-input admin-textarea" rows={4} value={about.mission || ""} onChange={e => update("mission", e.target.value)} />
        </div>
        <div className="admin-field">
          <label className="admin-label">Mission Statement (Paragraph 2)</label>
          <textarea className="admin-input admin-textarea" rows={4} value={about.missionExtra || ""} onChange={e => update("missionExtra", e.target.value)} />
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// ENQUIRIES PANEL
// ══════════════════════════════════════════════════════════════
function EnquiriesPanel({ enquiries, onDeleted }) {
  const [deleting, setDeleting] = useState(null);

  const deleteEnquiry = async (i) => {
    if (!window.confirm("Delete this enquiry?")) return;
    setDeleting(i);
    await fetch(`${API}/api/admin/enquiries/${i}`, { method: "DELETE", headers: authHeaders() });
    setDeleting(null);
    onDeleted();
  };

  return (
    <div className="admin-panel">
      <div className="admin-panel-head">
        <div>
          <h1 className="admin-panel-title">Enquiries</h1>
          <p className="admin-panel-sub">{enquiries.length} total enquiries received from the contact form.</p>
        </div>
      </div>
      {enquiries.length === 0 ? (
        <div className="admin-empty">No enquiries yet. They will appear here when clients submit the contact form.</div>
      ) : (
        <div className="admin-enquiries-list">
          {enquiries.map((enq, i) => (
            <div key={i} className="admin-enq-card">
              <div className="admin-enq-header">
                <div>
                  <span className="admin-enq-name">{enq.name}</span>
                  <span className="admin-enq-service">{enq.service ? `· ${enq.service}` : ""}</span>
                </div>
                <div className="admin-enq-meta">
                  <span className="admin-enq-date">{new Date(enq.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                  <button className="admin-remove-btn" disabled={deleting === i} onClick={() => deleteEnquiry(i)}>✕</button>
                </div>
              </div>
              <div className="admin-enq-contacts">
                <a href={`mailto:${enq.email}`} className="admin-enq-link">✉ {enq.email}</a>
                {enq.phone && <a href={`tel:${enq.phone}`} className="admin-enq-link">📞 {enq.phone}</a>}
              </div>
              <p className="admin-enq-message">{enq.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
