import React from "react";
import { IconBell, IconSettings } from "./Icons.jsx";

export default function Topbar({ title }) {
  return (
    <div className="topbar">
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ fontSize: 13.5, color: "var(--text-mid)" }}>{title}</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <button className="icon-btn"><IconBell size={16} /></button>
        <button className="icon-btn"><IconSettings size={16} /></button>
      </div>
    </div>
  );
}
