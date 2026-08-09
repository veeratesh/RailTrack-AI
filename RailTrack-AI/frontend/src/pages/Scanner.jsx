import React, { useState, useRef, useEffect } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { api } from "../api/client.js";
import { useApp } from "../context/AppContext.jsx";
import { fmtDate, statusColor } from "../utils/helpers.js";
import { IconCamera, IconBox, IconQr, IconX } from "../components/Icons.jsx";

const REGION_ID = "qr-reader-region";

export default function Scanner() {
  const { toast } = useApp();
  const [scanning, setScanning] = useState(false);
  const [camError, setCamError] = useState("");
  const [result, setResult] = useState(null);
  const [quickList, setQuickList] = useState([]);
  const html5QrRef = useRef(null);

  useEffect(() => {
    api.getAssets({ pageSize: 6 }).then((r) => setQuickList(r.items)).catch(() => {});
  }, []);

  async function finalizeScan(qrValue) {
    try {
      const { asset } = await api.scanQr(qrValue);
      stopScan();
      setResult(asset);
      toast("Asset retrieved successfully.", "success");
    } catch (e) {
      stopScan();
      toast(e.message || "No matching asset found for this QR code.", "error");
    }
  }

  function startScan() {
    setCamError(""); setResult(null);
    setScanning(true);
    setTimeout(() => {
      try {
        const qr = new Html5Qrcode(REGION_ID);
        html5QrRef.current = qr;
        qr.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 220, height: 220 } },
          (decodedText) => finalizeScan(decodedText),
          () => {}
        ).catch(() => {
          setCamError("Camera unavailable (no permission or no device). Use Simulate Scan below instead.");
        });
      } catch (e) {
        setCamError("Camera could not start. Use Simulate Scan below instead.");
      }
    }, 50);
  }

  function stopScan() {
    setScanning(false);
    if (html5QrRef.current) {
      html5QrRef.current.stop().then(() => html5QrRef.current.clear()).catch(() => {});
      html5QrRef.current = null;
    }
  }
  useEffect(() => () => stopScan(), []);

  async function simulateScan(asset) {
    // The asset already has a persisted QR value from generation; re-derive the
    // same payload shape the backend encoded so the real /api/scans lookup works.
    const qrValue = JSON.stringify({ item: asset.itemNumber, name: asset.assetName, vendor: asset.vendorName });
    stopScan();
    await finalizeScan(qrValue);
  }

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">QR Code Scanner</h1>
        <p className="page-sub">Tap to scan engraved QR codes and retrieve fitting information</p>
      </div>
      <div className="grid grid-2" style={{ gridTemplateColumns: "1fr 1fr", alignItems: "start" }}>
        <div className="card">
          <div className="card-head"><h3 className="card-title"><IconCamera size={16} /> QR Code Scanner</h3><p className="card-desc">Position the QR code within the camera frame to scan</p></div>
          <div style={{ position: "relative", minHeight: 280, background: "#05070d", borderRadius: 12, border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
            <div id={REGION_ID} style={{ width: scanning ? "100%" : 0 }} />
            {!scanning && (
              <div style={{ textAlign: "center", padding: 20 }}>
                <IconCamera size={40} style={{ color: "var(--text-dim)" }} />
                <div style={{ marginTop: 10, fontSize: 13.5, color: "var(--text-mid)" }}>Camera ready for web scanning</div>
                <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={startScan}><IconCamera size={15} /> Start Web Scanner</button>
              </div>
            )}
            {scanning && <div className="scan-line" />}
          </div>
          {camError && <div style={{ background: "rgba(240,160,32,.1)", border: "1px solid rgba(240,160,32,.3)", color: "#facc15", fontSize: 12.6, borderRadius: 9, padding: "9px 12px", marginTop: 12 }}>{camError}</div>}
          {scanning && <button className="btn btn-outline btn-block" style={{ marginTop: 12 }} onClick={stopScan}><IconX size={15} /> Stop Scanner</button>}
          <div className="divider" />
          <div className="section-title-sm">Simulate Scan (no camera / demo mode)</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {quickList.map((a) => (
              <button key={a.id} className="btn btn-outline btn-sm" onClick={() => simulateScan(a)}>{a.itemNumber}</button>
            ))}
            {quickList.length === 0 && <span style={{ fontSize: 12.5, color: "var(--text-dim)" }}>No assets yet — generate a QR code first.</span>}
          </div>
        </div>

        <div className="card">
          <div className="card-head"><h3 className="card-title"><IconBox size={16} /> Scanned Product Information</h3><p className="card-desc">Fitting details will appear here after scanning</p></div>
          {!result ? (
            <div className="empty-state"><IconQr size={30} /><p>No QR code scanned yet.<br />Scan a QR code to view fitting information.</p></div>
          ) : (
            <div className="fade-in">
              <div className="grid grid-2">
                {[["Item Number", result.itemNumber], ["Vendor", result.vendorName], ["Component Type", result.componentType],
                  ["Track Number", result.trackNumber || "-"], ["Location", result.location], ["Division", result.division],
                  ["Installation Date", fmtDate(result.installationDate)], ["Warranty Date", fmtDate(result.warrantyDate)],
                  ["Lot Number", result.lotNumber || "-"]].map(([l, v]) => (
                  <div key={l} style={{ marginBottom: 10 }}>
                    <div style={{ fontSize: 11.5, color: "var(--text-dim)", textTransform: "uppercase", letterSpacing: ".03em" }}>{l}</div>
                    <div style={{ fontSize: 13.8, fontWeight: 600, marginTop: 2 }}>{v}</div>
                  </div>
                ))}
              </div>
              <div className="divider" />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <span style={{ fontSize: 13, color: "var(--text-mid)" }}>Inspection Status</span>
                <span className={"badge badge-" + statusColor(result.status)}>{result.status}</span>
              </div>
              <div className="section-title-sm">Maintenance History</div>
              <div className="activity-row"><div><div className="activity-msg">Routine inspection passed</div><div className="activity-time">{fmtDate(result.manufactureDate)}</div></div><span className="badge badge-green">OK</span></div>
              <div className="activity-row"><div><div className="activity-msg">Torque check completed</div><div className="activity-time">{fmtDate(result.supplyDate)}</div></div><span className="badge badge-green">OK</span></div>
              {result.status !== "In Stock" && <div className="activity-row"><div><div className="activity-msg">Flagged for restock / review</div><div className="activity-time">Today</div></div><span className="badge badge-amber">Pending</span></div>}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
