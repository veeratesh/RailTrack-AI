import React, { useState } from "react";
import { ROLES } from "../utils/helpers.js";
import { IconX, IconCheck } from "./Icons.jsx";

export default function UserModal({ user, onClose, onSave }) {
  const isNew = !user;
  const [form, setForm] = useState(user || { name: "", email: "", department: "", role: "Viewer", status: "Active", password: "" });
  const [saving, setSaving] = useState(false);
  function set(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  async function submit() {
    if (!form.name.trim() || !form.email.trim()) return;
    setSaving(true);
    try { await onSave(form); } finally { setSaving(false); }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h3 style={{ margin: 0, fontSize: 17 }}>{isNew ? "Add User" : "Edit User"}</h3>
          <button className="icon-btn" onClick={onClose}><IconX size={15} /></button>
        </div>
        <div className="field"><label>Full Name *</label><input className="input" value={form.name} onChange={(e) => set("name", e.target.value)} /></div>
        <div className="field"><label>Email *</label><input className="input" value={form.email} onChange={(e) => set("email", e.target.value)} /></div>
        {isNew && <div className="field"><label>Temporary Password</label><input className="input" placeholder="Default: railtrack123" value={form.password || ""} onChange={(e) => set("password", e.target.value)} /></div>}
        <div className="field"><label>Department</label><input className="input" value={form.department || ""} onChange={(e) => set("department", e.target.value)} /></div>
        <div className="field"><label>Role</label>
          <div className="tag-row">
            {ROLES.map((r) => (
              <span key={r} className={"role-tab" + (form.role === r ? " active" : "")} style={{ cursor: "pointer" }} onClick={() => set("role", r)}>{r}</span>
            ))}
          </div>
        </div>
        <div className="field"><label>Status</label>
          <div className="tag-row">
            {["Active", "Inactive"].map((s) => (
              <span key={s} className={"role-tab" + (form.status === s ? " active" : "")} style={{ cursor: "pointer" }} onClick={() => set("status", s)}>{s}</span>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
          <button className="btn btn-outline" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" style={{ flex: 1 }} onClick={submit} disabled={saving}>
            <IconCheck size={15} /> {saving ? "Saving..." : isNew ? "Add User" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
