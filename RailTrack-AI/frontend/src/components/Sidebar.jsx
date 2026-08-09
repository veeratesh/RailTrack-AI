import React from "react";
import { useApp } from "../context/AppContext.jsx";
import {
  IconGrid, IconQr, IconCamera, IconBox, IconChart, IconUsers,
  IconMenu, IconPanelLeft, IconLogout, IconTrain,
} from "./Icons.jsx";

const NAV_ITEMS = [
  { key: "dashboard", label: "Overview", icon: IconGrid },
  { key: "generate", label: "Generate QR", icon: IconQr },
  { key: "scan", label: "QR Code Tap to Scan", icon: IconCamera },
  { key: "inventory", label: "Inventory", icon: IconBox },
  { key: "analytics", label: "Analytics", icon: IconChart },
  { key: "users", label: "User", icon: IconUsers },
];

export default function Sidebar({ page, navigate, collapsed, setCollapsed }) {
  const { session, logout } = useApp();
  return (
    <div className={"sidebar" + (collapsed ? " collapsed" : "")}>
      <div className="sidebar-brand">
        <div className="brand-icon"><IconTrain size={20} /></div>
        {!collapsed && (
          <div>
            <div className="brand-text-title">RailTrack</div>
            <div className="brand-text-sub">Management Dashboard</div>
          </div>
        )}
      </div>
      {!collapsed && <div className="sidebar-section-label">Navigation</div>}
      <div className="nav-list">
        {NAV_ITEMS.map((it) => {
          const Icon = it.icon;
          return (
            <div
              key={it.key}
              className={"nav-item" + (page === it.key ? " active" : "")}
              onClick={() => navigate(it.key)}
              title={it.label}
            >
              <Icon size={17} />
              {!collapsed && <span>{it.label}</span>}
            </div>
          );
        })}
      </div>
      <button className="sidebar-toggle" onClick={() => setCollapsed(!collapsed)} title="Toggle sidebar">
        {collapsed ? <IconMenu size={16} /> : <IconPanelLeft size={16} />}
      </button>
      <div className="sidebar-foot">
        <div className="user-chip">
          <div className="avatar">{(session && session.initials) || "U"}</div>
          {!collapsed && (
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {session ? session.name : "Guest"}
              </div>
              <div style={{ fontSize: 11.5, color: "var(--text-dim)" }}>{session ? session.role : ""}</div>
            </div>
          )}
          {!collapsed && (
            <button className="icon-btn" onClick={logout} title="Log out">
              <IconLogout size={15} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
