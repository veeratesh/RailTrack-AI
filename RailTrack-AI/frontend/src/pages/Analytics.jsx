import React, { useEffect, useState } from "react";
import { Bar, Line, Doughnut } from "react-chartjs-2";
import { api } from "../api/client.js";
import { useApp } from "../context/AppContext.jsx";
import { IconChart, IconActivity, IconClock, IconQr, IconDownload, IconUsers, IconCpu } from "../components/Icons.jsx";
import StatCard from "../components/StatCard.jsx";

const CHART_TEXT = "#8a96b3";
const CHART_GRID = "rgba(138,150,179,.12)";
function baseAxis() { return { ticks: { color: CHART_TEXT, font: { size: 11 } }, grid: { color: CHART_GRID, drawTicks: false } }; }

export default function Analytics() {
  const { toast } = useApp();
  const [s, setS] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    api.getAnalyticsSummary().then(setS).catch((e) => setErr(e.message));
  }, []);

  if (err) return <div className="card" style={{ padding: 24 }}><div style={{ color: "#f87171" }}>{err}</div></div>;
  if (!s) return <div className="empty-state"><IconActivity size={26} /><p>Loading analytics…</p></div>;

  const byStatus = Object.fromEntries((s.byStatus || []).map((r) => [r.status, r.n]));
  const inStockPct = s.byStatus?.length ? Math.round(((byStatus["In Stock"] || 0) / s.byStatus.reduce((a, b) => a + b.n, 0)) * 100) : 0;

  const divisionData = {
    labels: (s.byDivision || []).map((r) => (r.division || "Unassigned").replace(" Division", "")),
    datasets: [{ label: "Assets", data: (s.byDivision || []).map((r) => r.n), backgroundColor: "#2199e8", borderRadius: 6, maxBarThickness: 46 }],
  };
  const statusPie = {
    labels: Object.keys(byStatus),
    datasets: [{ data: Object.values(byStatus), backgroundColor: ["#22c55e", "#f0a020", "#ef4444", "#64748b"], borderWidth: 0 }],
  };
  const qrMonths = [...(s.qrPerMonth || [])].reverse();
  const qrTrend = {
    labels: qrMonths.map((r) => r.month),
    datasets: [{ label: "QR Codes Generated", data: qrMonths.map((r) => r.n), borderColor: "#8b5cf6", backgroundColor: "rgba(139,92,246,.15)", tension: 0.4, fill: true, pointRadius: 3 }],
  };
  const maintByStatus = Object.fromEntries((s.maintenanceByStatus || []).map((r) => [r.status, r.n]));
  const maintData = {
    labels: ["Scheduled", "Completed", "Overdue"],
    datasets: [{ label: "Maintenance Records", data: [maintByStatus.Scheduled || 0, maintByStatus.Completed || 0, maintByStatus.Overdue || 0], backgroundColor: ["#2199e8", "#22c55e", "#ef4444"], borderRadius: 6, maxBarThickness: 46 }],
  };
  const inspByResult = Object.fromEntries((s.inspectionsByResult || []).map((r) => [r.result, r.n]));
  const totalInsp = Object.values(inspByResult).reduce((a, b) => a + b, 0);
  const passRate = totalInsp ? Math.round(((inspByResult.Pass || 0) / totalInsp) * 100) : 0;

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Analytics Dashboard</h1>
        <p className="page-sub">Performance insights and operational metrics — computed live from the database</p>
      </div>
      <div className="grid grid-4" style={{ marginBottom: 20 }}>
        <StatCard icon={<IconChart size={17} />} label="In-Stock Coverage" value={inStockPct + "%"} color="#2199e8" />
        <StatCard icon={<IconCpu size={17} />} label="AI Detection Accuracy" value={s.aiDetectionAccuracy != null ? s.aiDetectionAccuracy + "%" : "—"} color="#2199e8" />
        <StatCard icon={<IconClock size={17} />} label="Inspection Pass Rate" value={totalInsp ? passRate + "%" : "—"} color="#2199e8" />
        <StatCard icon={<IconUsers size={17} />} label="Active Users" value={s.activeUsers} color="#2199e8" />
      </div>

      <div className="grid grid-2" style={{ gridTemplateColumns: "1fr 1fr", marginBottom: 20 }}>
        <div className="card">
          <div className="card-head"><h3 className="card-title"><IconChart size={16} /> Asset Distribution by Division</h3><p className="card-desc">Live count of fittings per railway division</p></div>
          <div style={{ height: 220 }}><Bar data={divisionData} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: baseAxis(), y: baseAxis() } }} /></div>
        </div>
        <div className="card">
          <div className="card-head"><h3 className="card-title"><IconClock size={16} /> Stock Status Distribution</h3><p className="card-desc">Live breakdown of inventory health</p></div>
          <div style={{ height: 220 }}><Doughnut data={statusPie} options={{ maintainAspectRatio: false, plugins: { legend: { position: "bottom", labels: { color: CHART_TEXT, font: { size: 11 }, boxWidth: 10, padding: 12 } } } }} /></div>
        </div>
      </div>

      <div className="grid grid-2" style={{ gridTemplateColumns: "1.3fr 1fr", marginBottom: 20 }}>
        <div className="card">
          <div className="card-head"><h3 className="card-title"><IconQr size={16} /> QR Codes Generated per Month</h3><p className="card-desc">From qr_codes.generated_at, grouped by month</p></div>
          {qrMonths.length === 0
            ? <div className="empty-state"><IconQr size={22} /><p>No QR codes generated yet — try the Generate QR page.</p></div>
            : <div style={{ height: 220 }}><Line data={qrTrend} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: baseAxis(), y: baseAxis() } }} /></div>}
        </div>
        <div className="card">
          <div className="card-head"><h3 className="card-title"><IconActivity size={16} /> Maintenance Trends</h3><p className="card-desc">From maintenance_records, grouped by status</p></div>
          <div style={{ height: 220 }}><Bar data={maintData} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: baseAxis(), y: baseAxis() } }} /></div>
        </div>
      </div>

      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 10 }}>
          <div className="card-head" style={{ marginBottom: 0 }}><h3 className="card-title"><IconDownload size={16} /> Monthly Report</h3><p className="card-desc">Export the full inventory as a spreadsheet-ready CSV</p></div>
          <button className="btn btn-outline btn-sm" onClick={() => { window.open(api.exportCsvUrl(), "_blank"); toast("Exporting report.", "success"); }}><IconDownload size={14} /> Export CSV</button>
        </div>
      </div>
    </>
  );
}
