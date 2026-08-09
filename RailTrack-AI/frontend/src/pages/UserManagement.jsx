import React, { useEffect, useState, useCallback } from "react";
import { api } from "../api/client.js";
import { useApp } from "../context/AppContext.jsx";
import { timeAgo, ROLES } from "../utils/helpers.js";
import UserModal from "../components/UserModal.jsx";
import StatCard from "../components/StatCard.jsx";
import { IconUsers, IconUser, IconShield, IconSearch, IconPlus, IconEdit, IconTrash } from "../components/Icons.jsx";

const PERMISSIONS = {
  Admin: ["Manage users & roles", "Full inventory access", "Generate & delete QR codes", "View & export analytics", "System settings"],
  Engineer: ["Generate QR codes", "Edit inventory items", "Schedule maintenance", "View analytics"],
  Inspector: ["Scan & verify QR codes", "Log inspections", "View inventory (read-only)", "View analytics"],
  Viewer: ["View dashboard", "View inventory (read-only)", "View analytics (read-only)"],
};

export default function UserManagement() {
  const { toast, session } = useApp();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [roleView, setRoleView] = useState("All");
  const [modal, setModal] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await api.getUsers({ role: roleView, q });
      setUsers(rows);
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setLoading(false);
    }
  }, [roleView, q]);

  useEffect(() => { load(); }, [load]);

  const counts = {
    total: users.length,
    active: users.filter((u) => u.status === "Active").length,
    inactive: users.filter((u) => u.status === "Inactive").length,
    admins: users.filter((u) => u.role === "Admin").length,
  };

  async function saveUser(form) {
    try {
      if (modal === "new") { await api.createUser(form); toast("User added.", "success"); }
      else { await api.updateUser(modal.id, form); toast("User updated.", "success"); }
      setModal(null);
      load();
    } catch (e) {
      toast(e.message, "error");
    }
  }

  async function doDelete(u) {
    try {
      await api.deleteUser(u.id);
      toast("User removed.", "success");
      setConfirmDel(null);
      load();
    } catch (e) {
      toast(e.message, "error");
    }
  }

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">User Management</h1>
        <p className="page-sub">Manage users, roles, and permissions</p>
      </div>
      <div className="grid grid-4" style={{ marginBottom: 20 }}>
        <StatCard icon={<IconUsers size={17} />} label="Total Users" value={counts.total} color="#2199e8" />
        <StatCard icon={<IconUser size={17} />} label="Active Users" value={counts.active} color="#22c55e" />
        <StatCard icon={<IconUser size={17} />} label="Inactive Users" value={counts.inactive} color="#94a3b8" />
        <StatCard icon={<IconShield size={17} />} label="Administrators" value={counts.admins} color="#ef4444" />
      </div>

      <div className="grid grid-2" style={{ gridTemplateColumns: "1.4fr 1fr", alignItems: "start" }}>
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 16 }}>
            <div><h3 className="card-title"><IconUsers size={16} /> System Users</h3><p className="card-desc">Manage user accounts and permissions</p></div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <div style={{ position: "relative" }}>
                <span style={{ position: "absolute", left: 11, top: 9, color: "var(--text-dim)" }}><IconSearch size={14} /></span>
                <input className="input" style={{ paddingLeft: 32, width: 170 }} placeholder="Search users..." value={q} onChange={(e) => setQ(e.target.value)} />
              </div>
              <button className="btn btn-primary btn-sm" onClick={() => setModal("new")}><IconPlus size={14} /> Add User</button>
            </div>
          </div>
          <div className="tag-row" style={{ marginBottom: 14 }}>
            {["All", ...ROLES].map((r) => (
              <span key={r} className={"role-tab" + (roleView === r ? " active" : "")} style={{ cursor: "pointer" }} onClick={() => setRoleView(r)}>{r}</span>
            ))}
          </div>
          {loading && <div className="empty-state"><IconUsers size={22} /><p>Loading users…</p></div>}
          {!loading && users.map((u) => (
            <div className="inv-item" key={u.id}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                <div className="avatar">{u.initials}</div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{u.name}</div>
                  <div style={{ fontSize: 12, color: "var(--text-dim)" }}>{u.email} · {u.department} · Last login {timeAgo(u.lastLogin)}</div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
                <span className={"badge badge-" + (u.role === "Admin" ? "red" : u.role === "Engineer" ? "blue" : u.role === "Inspector" ? "amber" : "gray")}>{u.role}</span>
                <span className={"badge badge-" + (u.status === "Active" ? "green" : "gray")}>{u.status}</span>
                <button className="icon-btn" onClick={() => setModal(u)}><IconEdit size={14} /></button>
                <button className="icon-btn" onClick={() => setConfirmDel(u)}><IconTrash size={14} /></button>
              </div>
            </div>
          ))}
          {!loading && users.length === 0 && <div className="empty-state"><IconUsers size={26} /><p>No users match your search.</p></div>}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="card">
            <div className="card-head"><h3 className="card-title"><IconUser size={16} /> My Profile</h3></div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
              <div className="avatar" style={{ width: 44, height: 44, fontSize: 15 }}>{session ? session.initials : "U"}</div>
              <div><div style={{ fontWeight: 700, fontSize: 14.5 }}>{session ? session.name : "Guest"}</div><div style={{ fontSize: 12.5, color: "var(--text-dim)" }}>{session ? session.email : ""}</div></div>
            </div>
            <span className="badge badge-blue">{session ? session.role : "Viewer"}</span>
          </div>
          <div className="card">
            <div className="card-head"><h3 className="card-title"><IconShield size={16} /> Role Permissions</h3><p className="card-desc">What each role can access</p></div>
            {ROLES.map((r) => (
              <div key={r} style={{ marginBottom: 14 }}>
                <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 6 }}>
                  <span className={"badge badge-" + (r === "Admin" ? "red" : r === "Engineer" ? "blue" : r === "Inspector" ? "amber" : "gray")}>{r}</span>
                </div>
                <ul style={{ margin: 0, paddingLeft: 18, color: "var(--text-mid)", fontSize: 12.6, lineHeight: 1.9 }}>
                  {PERMISSIONS[r].map((p, i) => <li key={i}>{p}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {modal && <UserModal user={modal === "new" ? null : modal} onClose={() => setModal(null)} onSave={saveUser} />}
      {confirmDel && (
        <div className="modal-overlay" onClick={() => setConfirmDel(null)}>
          <div className="modal" style={{ maxWidth: 380 }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>Remove user?</h3>
            <p style={{ color: "var(--text-mid)", fontSize: 13.8 }}>This will remove <b>{confirmDel.name}</b> from the system.</p>
            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
              <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setConfirmDel(null)}>Cancel</button>
              <button className="btn btn-danger" style={{ flex: 1 }} onClick={() => doDelete(confirmDel)}><IconTrash size={14} /> Remove</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
