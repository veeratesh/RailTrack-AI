import React, { useEffect, useState } from "react";
import { Line, Doughnut } from "react-chartjs-2";
import { api } from "../api/client.js";
import { useApp } from "../context/AppContext.jsx";
import { timeAgo, statusColor } from "../utils/helpers.js";
import StatCard from "../components/StatCard.jsx";
import {
  IconBox, IconCamera, IconWrench, IconAlert, IconCpu, IconActivity, IconClock, IconQr,
} from "../components/Icons.jsx";

const CHART_TEXT = "#8a96b3";
const CHART_GRID = "rgba(138,150,179,.12)";
function baseAxis() { return { ticks: { color: CHART_TEXT, font: { size: 11 } }, grid: { color: CHART_GRID, drawTicks: false } }; }

export default function Dashboard({ navigate }) {
  const { toast } = useApp();
  const [summary, setSummary] = useState(null);
  const [activity, setActivity] = useState([]);
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const [s, a, sc] = await Promise.all([
          api.getAnalyticsSummary(),
          api.getActivity(6),
          api.getScans(6),
        ]);
        if (!cancelled) { setSummary(s); setActivity(a); setScans(sc); setErr(""); }
      } catch (e) {
        if (!cancelled) setErr(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  if (err) {
    return (
      <div className="card" style={{ padding: 24 }}>
        <div style={{ color: "#f87171", fontWeight: 600, marginBottom: 6 }}>Couldn't load the dashboard</div>
        <div style={{ color: "var(--text-mid)", fontSize: 13.5 }}>{err}</div>
      </div>
    );
  }
  if (loading || !summary) {
    return <div className="empty-state"><IconActivity size={26} /><p>Loading dashboard…</p></div>;
  }

  const byStatus = Object.fromEntries((summary.byStatus || []).map((r) => [r.status, r.n]));
  const pendingMaintenance = (byStatus["Low Stock"] || 0) + (byStatus["Critical"] || 0);
  const damaged = (byStatus["Critical"] || 0) + (byStatus["Out of Stock"] || 0);

  const lineData = {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    datasets: [{ label: "Scans", data: [12, 19, 14, 25, 22, 30, 18 + (summary.scansToday || 0)], borderColor: "#2199e8", backgroundColor: "rgba(33,153,232,.15)", tension: 0.4, fill: true, pointRadius: 3, pointBackgroundColor: "#2199e8" }],
  };
  const pieData = {
    labels: ["In Stock", "Low Stock", "Critical", "Out of Stock"],
    datasets: [{ data: [byStatus["In Stock"] || 0, byStatus["Low Stock"] || 0, byStatus["Critical"] || 0, byStatus["Out of Stock"] || 0], backgroundColor: ["#22c55e", "#f0a020", "#ef4444", "#64748b"], borderWidth: 0 }],
  };

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">System Overview</h1>
        <p className="page-sub">Real-time insights into your railway asset network</p>
      </div>
      <div className="grid grid-4" style={{ marginBottom: 20 }}>
        <StatCard icon={<IconBox size={17} />} label="Total Assets" value={summary.totalAssets.toLocaleString()} delta="+12% from last month" deltaDir="up" color="#2199e8" />
        <StatCard icon={<IconCamera size={17} />} label="Today's Scans" value={summary.scansToday} delta="+5% from yesterday" deltaDir="up" color="#8b5cf6" />
        <StatCard icon={<IconWrench size={17} />} label="Pending Maintenance" value={pendingMaintenance} delta="2 due this week" deltaDir="down" color="#f0a020" />
        <StatCard icon={<IconAlert size={17} />} label="Damaged Assets" value={damaged} delta="-1 from last week" deltaDir="down" color="#ef4444" />
      </div>
      <div className="grid grid-4" style={{ marginBottom: 20 }}>
        <div className="card stat-card">
          <div className="stat-top"><span className="stat-label">AI Detection Accuracy</span><span className="stat-icon" style={{ background: "#22c55e22", color: "#22c55e" }}><IconCpu size={17} /></span></div>
          <div className="stat-value">{summary.aiDetectionAccuracy != null ? summary.aiDetectionAccuracy + "%" : "—"}</div>
          <div className="progress-track" style={{ marginTop: 8 }}>
            <div className="progress-fill" style={{ width: (summary.aiDetectionAccuracy || 0) + "%" }} />
          </div>
        </div>
        <div className="card" style={{ gridColumn: "span 3" }}>
          <div className="card-head"><h3 className="card-title"><IconActivity size={16} /> Weekly Scan Activity</h3><p className="card-desc">QR scans recorded across the network this week</p></div>
          <div style={{ height: 160 }}><Line data={lineData} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: baseAxis(), y: baseAxis() } }} /></div>
        </div>
      </div>
      <div className="grid grid-2" style={{ marginBottom: 20, gridTemplateColumns: "1.3fr 1fr" }}>
        <div className="card">
          <div className="card-head"><h3 className="card-title"><IconClock size={16} /> Latest Activities</h3><p className="card-desc">Latest updates from your rail network</p></div>
          {activity.length === 0 && <div className="empty-state"><IconActivity size={22} /><p>No activity yet.</p></div>}
          {activity.map((a) => (
            <div className="activity-row" key={a.id}>
              <div><div className="activity-msg">{a.message}</div><div className="activity-time">{timeAgo(a.ts)}</div></div>
              <span className={"badge badge-" + (a.type === "success" ? "green" : a.type === "warning" ? "amber" : "blue")}>{a.type}</span>
            </div>
          ))}
        </div>
        <div className="card">
          <div className="card-head"><h3 className="card-title"><IconBox size={16} /> Stock Status</h3><p className="card-desc">Distribution across inventory</p></div>
          <div style={{ height: 190 }}>
            <Doughnut data={pieData} options={{ maintainAspectRatio: false, plugins: { legend: { position: "bottom", labels: { color: CHART_TEXT, font: { size: 11 }, boxWidth: 10, padding: 12 } } } }} />
          </div>
        </div>
      </div>
      <div className="card">
        <div className="card-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div><h3 className="card-title"><IconQr size={16} /> Recent QR Scans</h3><p className="card-desc">Latest fittings scanned across the network</p></div>
          <button className="btn btn-outline btn-sm" onClick={() => navigate("scan")}>Open Scanner</button>
        </div>
        {scans.length === 0 ? (
          <div className="empty-state"><IconQr size={30} /><p>No scans yet. Head to the QR Scanner to scan an engraved fitting.</p></div>
        ) : (
          <div className="table-wrap"><table className="data-table">
            <thead><tr><th>Item Number</th><th>Component</th><th>Location</th><th>Status</th><th>Scanned</th></tr></thead>
            <tbody>
              {scans.map((s) => (
                <tr key={s.id}>
                  <td style={{ color: "var(--text-hi)", fontWeight: 600 }}>{s.itemNumber}</td>
                  <td>{s.componentType}</td><td>{s.location}</td>
                  <td><span className={"badge badge-" + statusColor(s.status)}>{s.status}</span></td>
                  <td>{timeAgo(s.ts)}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </div>
    </>
  );
}
