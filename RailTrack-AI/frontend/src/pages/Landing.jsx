import React from "react";
import {
  IconTrain, IconArrowRight, IconChart, IconQr, IconShield, IconClock,
  IconCpu, IconBox, IconActivity, IconRefresh, IconZap, IconStar, IconCamera,
} from "../components/Icons.jsx";

const ADVANTAGES = [
  ["High Precision and Durability", IconStar],
  ["AI-Enabled Quality Control", IconCpu],
  ["Smart Tracking and Asset Management", IconBox],
  ["Increased Operational Efficiency", IconActivity],
  ["Cost-Effective and Eco-Friendly", IconRefresh],
  ["Enhanced Data Analytics and Maintenance Planning", IconChart],
  ["Improved Safety and Traceability", IconShield],
  ["Digital Integration with Railway Systems", IconZap],
];
const APPLICATIONS = [
  "Component Identification and Traceability",
  "Predictive Maintenance and Monitoring",
  "Smart Inventory and Supply Chain Management",
  "Quality Control in Manufacturing",
  "Maintenance Record Digitization",
  "Safety and Accident Investigation",
  "Asset Management and Auditing",
  "Integration with Railway Management Systems",
  "Environmental and Cost Benefits",
  "Automation in Workshops and Depots",
];
const FEATURES = [
  { title: "QR Code Generation", icon: IconQr, tags: ["Instant Generation", "Multiple Formats", "Railway Templates"],
    desc: "Generate professional QR codes for track fittings, components, and maintenance tasks. Streamline operations with instant digital identification and tracking.",
    grad: "linear-gradient(135deg,#0f2340,#123a63)" },
  { title: "AI Component Detection", icon: IconCpu, tags: ["Computer Vision", "Confidence Scoring", "Auto Placement"],
    desc: "AI vision identifies the fitting type in real time and recommends optimal QR placement before laser engraving begins.",
    grad: "linear-gradient(135deg,#1c1440,#3a2270)" },
  { title: "Laser Marking Simulation", icon: IconZap, tags: ["Permanent Marking", "Tamper-Proof", "Verification"],
    desc: "Simulates fiber laser engraving of QR identities directly onto fittings, followed by automated readability verification.",
    grad: "linear-gradient(135deg,#401414,#6b1f1f)" },
  { title: "Inventory & Maintenance", icon: IconBox, tags: ["Live Stock Levels", "Automated Alerts", "Maintenance Scheduling"],
    desc: "Comprehensive inventory management with automated alerts for low stock items. Track maintenance schedules and ensure optimal equipment performance.",
    grad: "linear-gradient(135deg,#123322,#155c37)" },
  { title: "Advanced Analytics", icon: IconChart, tags: ["Real-time Metrics", "Predictive Analytics", "Custom Reports"],
    desc: "Powerful analytics dashboard with interactive charts, performance metrics, and predictive insights to optimize railway operations.",
    grad: "linear-gradient(135deg,#141d40,#1d2f6b)" },
  { title: "QR Scanning & Lookup", icon: IconCamera, tags: ["Instant Lookup", "Inspection Log", "Location History"],
    desc: "Scan any engraved fitting to instantly retrieve its full asset history — inspections, maintenance, and current status.",
    grad: "linear-gradient(135deg,#3a1440,#5c1f6b)" },
];

export default function Landing({ goLogin }) {
  return (
    <div className="landing">
      <nav className="landing-nav">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div className="brand-icon"><IconTrain size={20} /></div>
          <div>
            <div className="brand-text-title">RailTrack</div>
            <div className="brand-text-sub" style={{ fontSize: 10.5 }}>Management Dashboard</div>
          </div>
        </div>
        <div className="landing-nav-links">
          <a href="#features">Features</a>
          <a href="#why">Why RailTrack</a>
          <a href="#advantages">Advantages</a>
          <a href="#applications">Applications</a>
        </div>
        <button className="btn btn-primary" onClick={goLogin}>Admin Login <IconArrowRight size={15} /></button>
      </nav>

      <header className="hero">
        <div className="hero-gear" style={{ width: 340, height: 340, top: -120, left: "8%" }} />
        <div className="hero-gear" style={{ width: 220, height: 220, top: 60, right: "6%" }} />
        <span className="eyebrow">AI BASED LASER MARKING · INDIAN RAILWAY</span>
        <h1>RailTrack Management<br />Dashboard</h1>
        <p>The most comprehensive railway asset platform — permanent, AI-verified QR identities laser-engraved onto every track fitting. Monitor assets, manage inventory, generate QR codes, and analyze performance data, all in one dashboard.</p>
        <div className="hero-actions">
          <button className="btn btn-primary" onClick={goLogin}><IconChart size={16} /> View Analytics</button>
          <button className="btn btn-outline" onClick={goLogin}><IconQr size={16} /> Generate QR Code</button>
        </div>
      </header>

      <section className="section" id="why">
        <div className="section-head">
          <h2>Why Choose RailTrack?</h2>
          <p>Built for modern railway operations with security and efficiency in mind</p>
        </div>
        <div className="grid grid-3">
          <div className="why-card card"><div className="why-ic"><IconShield size={24} /></div><h3 style={{ margin: "0 0 8px", fontSize: 17 }}>Enterprise Security</h3><p style={{ color: "var(--text-mid)", fontSize: 13.6, lineHeight: 1.6, margin: 0 }}>Bank-level security with encrypted data transmission and secure user authentication protocols.</p></div>
          <div className="why-card card"><div className="why-ic"><IconClock size={24} /></div><h3 style={{ margin: "0 0 8px", fontSize: 17 }}>Real-Time Monitoring</h3><p style={{ color: "var(--text-mid)", fontSize: 13.6, lineHeight: 1.6, margin: 0 }}>Live tracking and monitoring of all railway assets with instant alerts and notifications.</p></div>
          <div className="why-card card"><div className="why-ic"><IconChart size={24} /></div><h3 style={{ margin: "0 0 8px", fontSize: 17 }}>Advanced Analytics</h3><p style={{ color: "var(--text-mid)", fontSize: 13.6, lineHeight: 1.6, margin: 0 }}>Comprehensive reporting and analytics to optimize performance and predict maintenance needs.</p></div>
        </div>
      </section>

      <section className="section" id="features">
        <div className="section-head">
          <h2>Powerful Features</h2>
          <p>Everything you need to manage AI-based laser marking operations end to end</p>
        </div>
        <div className="grid grid-3">
          {FEATURES.map((f, i) => {
            const FIcon = f.icon;
            return (
              <div className="feature-card" key={i}>
                <div className="feature-media" style={{ background: f.grad }}>
                  <div className="fico"><FIcon size={19} /></div>
                </div>
                <div className="feature-body">
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                  <div>{f.tags.map((t, j) => <span className="pill" key={j}>{t}</span>)}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="section" id="advantages">
        <div className="section-head">
          <h2>Advantages</h2>
          <p>Why AI-based laser marking outperforms traditional asset tagging</p>
        </div>
        <div className="adv-grid">
          {ADVANTAGES.map(([label, AIcon], i) => (
            <div className="adv-item" key={i}><div className="adv-ic"><AIcon size={17} /></div><span>{label}</span></div>
          ))}
        </div>
      </section>

      <section className="section" id="applications">
        <div className="section-head">
          <h2>Applications</h2>
          <p>Where this system creates impact across Indian Railways</p>
        </div>
        <div className="card" style={{ padding: "6px 24px" }}>
          {APPLICATIONS.map((a, i) => (
            <div className="app-row" key={i}>
              <span className="app-num">{String(i + 1).padStart(2, "0")}</span>
              <span style={{ fontSize: 14.5, color: "var(--text-hi)" }}>{a}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="cta-band" style={{ margin: 0 }}>
          <h2>Ready to see RailTrack in action?</h2>
          <p>Sign in to the admin dashboard and walk through QR generation, AI detection, laser marking, scanning, inventory and analytics.</p>
          <button className="btn btn-primary" onClick={goLogin}>Admin Login <IconArrowRight size={16} /></button>
        </div>
      </section>

      <footer className="footer">
        <div className="footer-grid">
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
              <div className="brand-icon"><IconTrain size={18} /></div>
              <div className="brand-text-title">RailTrack</div>
            </div>
            <p style={{ maxWidth: 280 }}>AI-powered laser marking and asset management platform for Indian Railways track fittings — final year project by Team Techtonix, Arunai Engineering College.</p>
          </div>
          <div>
            <h4>Product</h4>
            <a href="#features">Features</a><a href="#advantages">Advantages</a><a href="#applications">Applications</a>
          </div>
          <div>
            <h4>System</h4>
            <a onClick={goLogin}>Admin Login</a><a onClick={goLogin}>Dashboard</a><a onClick={goLogin}>Analytics</a>
          </div>
          <div>
            <h4>Project</h4>
            <p>Dept. of Mechanical Engineering</p>
            <p>Arunai Engineering College, Tiruvannamalai</p>
          </div>
        </div>
        <div className="footer-bottom">© {new Date().getFullYear()} RailTrack · AI Based Laser Marking on Indian Railway · Final Year Project (Tech Mech AEC)</div>
      </footer>
    </div>
  );
}
