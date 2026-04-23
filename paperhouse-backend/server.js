require("dotenv").config();
const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;
const DATA_FILE = path.join(__dirname, "data.json");

app.use(cors());
app.use(express.json());

// ─── Helpers ──────────────────────────────────────────────────
const readData = () => JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
const writeData = (data) => fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));

// ─── Auth Middleware ───────────────────────────────────────────
function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Bearer ")) return res.status(401).json({ error: "Unauthorized" });
  try {
    jwt.verify(auth.split(" ")[1], process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}

// ─── Nodemailer Transporter ────────────────────────────────────
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
});

// ══════════════════════════════════════════════════════════════
// PUBLIC ROUTES
// ══════════════════════════════════════════════════════════════

// GET site data (public — used by frontend pages)
const DEFAULT_STATS = [
  { value: 3000, suffix: "+", label: "Design Drawings" },
  { value: 220,  suffix: "+", label: "Projects Completed" },
  { value: 160,  suffix: "+", label: "Happy Clients" },
  { value: 15,   suffix: "+", label: "Projects Running" },
];

app.get("/api/data", (req, res) => {
  try {
    const data = readData();
    const { enquiries, ...publicData } = data;
    // Ensure stats always has content — write defaults back if missing
    if (!publicData.stats || publicData.stats.length === 0) {
      publicData.stats = DEFAULT_STATS;
      data.stats = DEFAULT_STATS;
      writeData(data); // persist defaults so admin can see & edit them
    }
    res.json(publicData);
  } catch {
    res.status(500).json({ error: "Failed to read site data" });
  }
});

// POST enquiry — send email + auto-reply + store enquiry
app.post("/api/enquiry", async (req, res) => {
  const { name, email, phone, message, service } = req.body;
  if (!name || !email || !message) return res.status(400).json({ error: "Name, email, and message are required." });

  const adminMail = {
    from: `"PaperHouse Website" <${process.env.EMAIL_USER}>`,
    to: process.env.EMAIL_USER,
    subject: `📩 New Enquiry from ${name}`,
    html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden"><div style="background:#1a1a2e;padding:24px 32px"><h2 style="color:#c8a96e;margin:0;font-size:20px">NEW ENQUIRY RECEIVED</h2><p style="color:#9ca3af;margin:4px 0 0">PaperHouse Construction</p></div><div style="padding:32px"><table style="width:100%;border-collapse:collapse"><tr><td style="padding:10px 0;color:#6b7280;font-size:13px;width:120px">Name</td><td style="padding:10px 0;color:#111827;font-weight:600">${name}</td></tr><tr style="border-top:1px solid #f3f4f6"><td style="padding:10px 0;color:#6b7280;font-size:13px">Email</td><td style="padding:10px 0"><a href="mailto:${email}" style="color:#c8a96e">${email}</a></td></tr><tr style="border-top:1px solid #f3f4f6"><td style="padding:10px 0;color:#6b7280;font-size:13px">Phone</td><td style="padding:10px 0;color:#111827">${phone || "Not provided"}</td></tr><tr style="border-top:1px solid #f3f4f6"><td style="padding:10px 0;color:#6b7280;font-size:13px">Service</td><td style="padding:10px 0;color:#111827">${service || "Not specified"}</td></tr><tr style="border-top:1px solid #f3f4f6"><td style="padding:10px 0;color:#6b7280;font-size:13px;vertical-align:top">Message</td><td style="padding:10px 0;color:#374151;line-height:1.6">${message}</td></tr></table></div></div>`,
  };

  const clientMail = {
    from: `"PaperHouse Construction & Design Studio" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Thank You for Your Enquiry — PaperHouse Construction",
    html: `<!DOCTYPE html><html><body style="margin:0;padding:0;background:#f4f4f5;font-family:'Segoe UI',Arial,sans-serif"><table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 16px"><tr><td align="center"><table width="100%" style="max-width:600px;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.08)"><tr><td style="background:linear-gradient(135deg,#1a1a2e,#16213e);padding:40px 48px;text-align:center"><h1 style="margin:0;color:#c8a96e;font-size:22px;letter-spacing:3px;text-transform:uppercase;font-weight:700">PaperHouse</h1><p style="margin:6px 0 0;color:#94a3b8;font-size:12px;letter-spacing:2px;text-transform:uppercase">Construction & Design Studio</p></td></tr><tr><td style="background:#c8a96e;padding:14px 48px;text-align:center"><p style="margin:0;color:#1a1a2e;font-size:13px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase">Enquiry Received Successfully</p></td></tr><tr><td style="padding:48px"><p style="margin:0 0 16px;font-size:22px;color:#111827;font-weight:700">Dear ${name},</p><p style="margin:0 0 24px;color:#4b5563;font-size:15px;line-height:1.8">Thank you for reaching out to <strong>PaperHouse Construction & Design Studio</strong>. We have successfully received your enquiry and truly appreciate you considering us.</p><div style="background:#f8f7f4;border-left:4px solid #c8a96e;border-radius:4px;padding:20px 24px;margin:28px 0"><p style="margin:0 0 8px;font-size:13px;color:#6b7280;font-weight:600;text-transform:uppercase;letter-spacing:1px">What Happens Next?</p><ul style="margin:0;padding-left:20px;color:#374151;font-size:14px;line-height:2"><li>Our team reviews your project details</li><li>A consultant contacts you within <strong>24–48 business hours</strong></li><li>We schedule a free initial consultation</li></ul></div><p style="margin:0 0 24px;color:#4b5563;font-size:15px;line-height:1.8">For urgent queries: <a href="mailto:prasathjr1910@gmail.com" style="color:#c8a96e">prasathjr1910@gmail.com</a> | <a href="tel:+916379749371" style="color:#c8a96e">+91 63797 49371</a></p><div style="margin-top:40px;padding-top:28px;border-top:1px solid #e5e7eb"><p style="margin:0;color:#111827;font-weight:700">Warm Regards,</p><p style="margin:6px 0 2px;color:#c8a96e;font-size:16px;font-weight:700">PaperHouse Team</p></div></td></tr><tr><td style="background:#1a1a2e;padding:24px 48px;text-align:center"><p style="margin:0;color:#9ca3af;font-size:12px">© ${new Date().getFullYear()} PaperHouse Construction & Design Studio.</p></td></tr></table></td></tr></table></body></html>`,
  };

  try {
    await transporter.sendMail(adminMail);
    await transporter.sendMail(clientMail);

    // Save enquiry to data.json
    const data = readData();
    data.enquiries = data.enquiries || [];
    data.enquiries.unshift({ name, email, phone, service, message, date: new Date().toISOString() });
    writeData(data);

    res.status(200).json({ success: true });
  } catch (err) {
    console.error("Email error:", err);
    res.status(500).json({ error: "Failed to send email." });
  }
});

// ══════════════════════════════════════════════════════════════
// ADMIN ROUTES
// ══════════════════════════════════════════════════════════════

// POST /api/admin/login
app.post("/api/admin/login", (req, res) => {
  const { password } = req.body;
  if (!password || password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ error: "Invalid password" });
  }
  const token = jwt.sign({ role: "admin" }, process.env.JWT_SECRET, { expiresIn: "7d" });
  res.json({ token });
});

// GET /api/admin/enquiries
app.get("/api/admin/enquiries", authMiddleware, (req, res) => {
  try {
    const data = readData();
    res.json(data.enquiries || []);
  } catch {
    res.status(500).json({ error: "Failed to read enquiries" });
  }
});

// PUT /api/admin/services
app.put("/api/admin/services", authMiddleware, (req, res) => {
  try {
    const data = readData();
    data.services = req.body;
    writeData(data);
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "Failed to save services" });
  }
});

// PUT /api/admin/projects
app.put("/api/admin/projects", authMiddleware, (req, res) => {
  try {
    const data = readData();
    const { completedProjects, ongoingProjects } = req.body;
    if (completedProjects) data.completedProjects = completedProjects;
    if (ongoingProjects) data.ongoingProjects = ongoingProjects;
    writeData(data);
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "Failed to save projects" });
  }
});

// PUT /api/admin/about
app.put("/api/admin/about", authMiddleware, (req, res) => {
  try {
    const data = readData();
    data.about = { ...data.about, ...req.body };
    writeData(data);
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "Failed to save about data" });
  }
});

// PUT /api/admin/hero
app.put("/api/admin/hero", authMiddleware, (req, res) => {
  try {
    const data = readData();
    data.heroSlides = req.body;
    writeData(data);
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "Failed to save hero slides" });
  }
});

// DELETE /api/admin/enquiries/:index
app.delete("/api/admin/enquiries/:index", authMiddleware, (req, res) => {
  try {
    const data = readData();
    data.enquiries.splice(Number(req.params.index), 1);
    writeData(data);
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "Failed to delete enquiry" });
  }
});

// ─── Health ────────────────────────────────────────────────────
app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.listen(PORT, () => console.log(`✅ PaperHouse Backend running on http://localhost:${PORT}`));
