import React, { useState } from "react";
import Sidebar from "./Sidebar.jsx";
import Topbar from "./Topbar.jsx";

const TITLE_MAP = {
  dashboard: "Overview",
  generate: "Generate QR",
  scan: "QR Code Tap to Scan",
  inventory: "Inventory",
  analytics: "Analytics",
  users: "User Management",
};

export default function AppShell({ page, navigate, children }) {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="app-shell">
      <Sidebar page={page} navigate={navigate} collapsed={collapsed} setCollapsed={setCollapsed} />
      <div className="main-area">
        <Topbar title={TITLE_MAP[page] || ""} />
        <div className="page-body fade-in">{children}</div>
      </div>
    </div>
  );
}
