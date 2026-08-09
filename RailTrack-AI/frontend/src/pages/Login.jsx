import React, { useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import { IconTrain, IconMail, IconLock, IconEye, IconEyeOff, IconArrowRight, IconLoader } from "../components/Icons.jsx";

const DEMO_ACCOUNTS = [
  { email: "admin@railtrack.com", role: "Admin", name: "John Smith" },
  { email: "engineer@railtrack.com", role: "Engineer", name: "Sarah Johnson" },
  { email: "inspector@railtrack.com", role: "Inspector", name: "Emily Chen" },
  { email: "viewer@railtrack.com", role: "Viewer", name: "Lisa Thompson" },
];

export default function Login({ goLanding }) {
  const { login, toast } = useApp();
  const [email, setEmail] = useState("admin@railtrack.com");
  const [pw, setPw] = useState("railtrack123");
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setErr("");
    if (!email || !pw) { setErr("Please enter both email and password."); return; }
    setLoading(true);
    try {
      const user = await login(email, pw);
      toast(`Welcome back, ${user.name.split(" ")[0]}!`, "success");
    } catch (e2) {
      setErr(e2.message || "Invalid credentials.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-wrap">
      <div className="login-card fade-in">
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 24 }}>
          <div className="brand-icon" style={{ width: 48, height: 48, marginBottom: 12 }}><IconTrain size={24} /></div>
          <div style={{ fontSize: 19, fontWeight: 800 }}>RailTrack Admin</div>
          <div style={{ fontSize: 13, color: "var(--text-mid)" }}>Sign in to manage railway assets</div>
        </div>
        <form onSubmit={submit}>
          <div className="field">
            <label>Email</label>
            <div style={{ position: "relative" }}>
              <span style={{ position: "absolute", left: 12, top: 11, color: "var(--text-dim)" }}><IconMail size={15} /></span>
              <input className="input" style={{ paddingLeft: 36 }} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@railtrack.com" />
            </div>
          </div>
          <div className="field">
            <label>Password</label>
            <div style={{ position: "relative" }}>
              <span style={{ position: "absolute", left: 12, top: 11, color: "var(--text-dim)" }}><IconLock size={15} /></span>
              <input className="input" style={{ paddingLeft: 36, paddingRight: 36 }} type={showPw ? "text" : "password"} value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Enter password" />
              <span style={{ position: "absolute", right: 12, top: 11, color: "var(--text-dim)", cursor: "pointer" }} onClick={() => setShowPw(!showPw)}>
                {showPw ? <IconEyeOff size={15} /> : <IconEye size={15} />}
              </span>
            </div>
          </div>
          {err && <div style={{ background: "rgba(239,68,68,.1)", border: "1px solid rgba(239,68,68,.3)", color: "#f87171", fontSize: 12.8, borderRadius: 9, padding: "9px 12px", marginBottom: 14 }}>{err}</div>}
          <button className="btn btn-primary btn-block" disabled={loading} type="submit">
            {loading ? <><IconLoader size={15} className="spin" /> Signing in...</> : <>Sign In <IconArrowRight size={15} /></>}
          </button>
        </form>
        <div className="divider" />
        <div style={{ fontSize: 11.5, color: "var(--text-dim)", marginBottom: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".04em" }}>
          Demo Accounts (password: railtrack123)
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {DEMO_ACCOUNTS.map((a) => (
            <button type="button" key={a.email} className="btn btn-ghost" style={{ justifyContent: "space-between" }} onClick={() => { setEmail(a.email); setPw("railtrack123"); }}>
              <span>{a.name}</span><span className="badge badge-blue">{a.role}</span>
            </button>
          ))}
        </div>
        <div style={{ textAlign: "center", marginTop: 18 }}>
          <a onClick={goLanding} style={{ fontSize: 12.8, color: "var(--text-dim)", cursor: "pointer" }}>← Back to homepage</a>
        </div>
      </div>
    </div>
  );
}
