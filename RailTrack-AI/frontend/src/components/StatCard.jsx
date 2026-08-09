import React from "react";

export default function StatCard({ icon, label, value, delta, deltaDir, color }) {
  return (
    <div className="card stat-card">
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        <span className="stat-icon" style={{ background: color + "22", color }}>{icon}</span>
      </div>
      <div className="stat-value">{value}</div>
      {delta && (
        <div className={"stat-delta " + (deltaDir === "down" ? "down" : "up")}>{delta}</div>
      )}
    </div>
  );
}
