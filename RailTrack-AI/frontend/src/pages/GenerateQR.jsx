import React, { useState, useRef } from "react";
import { api } from "../api/client.js";
import { useApp } from "../context/AppContext.jsx";
import { COMPONENT_TYPES, DIVISIONS } from "../utils/helpers.js";
import QrBox from "../components/QrBox.jsx";
import {
  IconBox, IconZap, IconCpu, IconQr, IconUpload, IconDownload, IconCheck,
  IconCircleCheck, IconLoader,
} from "../components/Icons.jsx";

const blank = {
  assetName: "", itemNumber: "", vendorName: "", componentType: COMPONENT_TYPES[0],
  trackNumber: "", location: "", division: DIVISIONS[0], installationDate: "",
  manufactureDate: "", supplyDate: "", warrantyDate: "", lotNumber: "",
};

export default function GenerateQR() {
  const { toast } = useApp();
  const [form, setForm] = useState(blank);
  const [photo, setPhoto] = useState(null);
  const [busy, setBusy] = useState(false);
  const [aiStage, setAiStage] = useState("idle"); // idle | detecting | detected
  const [aiResult, setAiResult] = useState(null);
  const [laserStage, setLaserStage] = useState("idle"); // idle | engraving | done
  const [qrValue, setQrValue] = useState(null);
  const [saved, setSaved] = useState(false);
  const fileRef = useRef(null);

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  function onPhoto(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhoto(reader.result);
    reader.readAsDataURL(file);
  }

  function validate() {
    return form.itemNumber.trim() && form.vendorName.trim() && form.assetName.trim();
  }

  function reset() {
    setForm(blank); setPhoto(null); setAiStage("idle"); setAiResult(null);
    setLaserStage("idle"); setQrValue(null); setSaved(false);
  }

  async function generate() {
    if (!validate()) { toast("Please fill Asset Name, Item Number and Vendor Name.", "error"); return; }
    setQrValue(null); setSaved(false); setAiResult(null); setLaserStage("idle");
    setBusy(true);
    try {
      // 1) Create the asset record for real in the database.
      const asset = await api.createAsset({ ...form, qty: 1, min: 1 });

      // 2) Ask the backend to run (simulated) AI detection + (simulated) laser
      //    engraving and persist the resulting QR record. This is the single
      //    source of truth — the staged UI below only reveals what the API
      //    already returned and already saved.
      setAiStage("detecting");
      const result = await api.generateQr(asset.id);

      // Stagger the reveal purely for the on-screen AI → laser demo sequence.
      setTimeout(() => {
        setAiResult(result.ai);
        setAiStage("detected");
        setLaserStage("engraving");
        setTimeout(() => {
          setLaserStage("done");
          setQrValue(result.qrValue);
          setSaved(true); // already persisted by the backend call above
        }, 2200);
      }, 1600);
    } catch (e) {
      toast(e.message || "Could not generate QR code.", "error");
      setAiStage("idle");
    } finally {
      setBusy(false);
    }
  }

  function downloadQr() {
    const img = document.getElementById("railtrack-qr-image");
    if (!img) { toast("Generate a QR code first.", "error"); return; }
    const a = document.createElement("a");
    a.href = img.src;
    a.download = (form.itemNumber || "railtrack-qr") + ".png";
    a.click();
    toast("QR code downloaded.", "success");
  }

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Product QR Code Generator</h1>
        <p className="page-sub">Generate QR codes for track fitting identification and lifecycle tracking</p>
      </div>
      <div className="grid grid-2" style={{ gridTemplateColumns: "1fr 1fr", alignItems: "start" }}>
        <div className="card">
          <div className="card-head"><h3 className="card-title"><IconBox size={16} /> Product Information</h3><p className="card-desc">Enter fitting details for QR code generation</p></div>
          <div className="grid grid-2">
            <div className="field"><label>Asset Name *</label><input className="input" placeholder="e.g. Elastic Rail Clip" value={form.assetName} onChange={(e) => set("assetName", e.target.value)} /></div>
            <div className="field"><label>Item Number *</label><input className="input" placeholder="Enter item/part number" value={form.itemNumber} onChange={(e) => set("itemNumber", e.target.value)} /></div>
            <div className="field"><label>Vendor Name *</label><input className="input" placeholder="Enter vendor/supplier name" value={form.vendorName} onChange={(e) => set("vendorName", e.target.value)} /></div>
            <div className="field"><label>Component Type</label>
              <select className="input" value={form.componentType} onChange={(e) => set("componentType", e.target.value)}>
                {COMPONENT_TYPES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="field"><label>Track Number</label><input className="input" placeholder="e.g. TRK-104" value={form.trackNumber} onChange={(e) => set("trackNumber", e.target.value)} /></div>
            <div className="field"><label>Location</label><input className="input" placeholder="e.g. Warehouse A" value={form.location} onChange={(e) => set("location", e.target.value)} /></div>
            <div className="field"><label>Division</label>
              <select className="input" value={form.division} onChange={(e) => set("division", e.target.value)}>
                {DIVISIONS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="field"><label>Lot Number</label><input className="input" placeholder="Enter lot/batch number" value={form.lotNumber} onChange={(e) => set("lotNumber", e.target.value)} /></div>
            <div className="field"><label>Manufacture Date</label><input type="date" className="input" value={form.manufactureDate} onChange={(e) => set("manufactureDate", e.target.value)} /></div>
            <div className="field"><label>Supply Date</label><input type="date" className="input" value={form.supplyDate} onChange={(e) => set("supplyDate", e.target.value)} /></div>
            <div className="field"><label>Warranty Date</label><input type="date" className="input" value={form.warrantyDate} onChange={(e) => set("warrantyDate", e.target.value)} /></div>
            <div className="field"><label>Installation Date</label><input type="date" className="input" value={form.installationDate} onChange={(e) => set("installationDate", e.target.value)} /></div>
          </div>
          <div className="field">
            <label>Item Photo (Optional)</label>
            <div className="card" style={{ textAlign: "center", padding: 22, borderStyle: "dashed", cursor: "pointer" }} onClick={() => fileRef.current.click()}>
              {photo ? <img src={photo} style={{ maxHeight: 100, borderRadius: 8 }} alt="Item" /> : (
                <>
                  <IconUpload size={22} style={{ color: "var(--text-dim)", marginBottom: 8 }} />
                  <div style={{ fontSize: 13 }}>Click to upload item photo</div>
                  <div style={{ fontSize: 11.5, color: "var(--text-dim)", marginTop: 4 }}>Max 5MB · JPG, PNG, WEBP</div>
                </>
              )}
              <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={onPhoto} />
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn btn-primary" style={{ flex: 1 }} onClick={generate} disabled={busy || aiStage === "detecting" || laserStage === "engraving"}>
              {busy ? <><IconLoader size={15} className="spin" /> Working...</> : <><IconZap size={15} /> Generate QR Code</>}
            </button>
            <button className="btn btn-outline" onClick={reset}>Clear</button>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="card">
            <div className="card-head"><h3 className="card-title"><IconCpu size={16} /> AI Component Detection</h3><p className="card-desc">Computer-vision identification &amp; placement recommendation</p></div>
            {aiStage === "idle" && <div className="empty-state"><IconCpu size={28} /><p>Fill the form and generate to run AI detection.</p></div>}
            {aiStage === "detecting" && (
              <div style={{ textAlign: "center", padding: "18px 0" }}>
                <IconLoader size={30} className="spin" style={{ color: "var(--accent-hi)" }} />
                <p className="pulse" style={{ marginTop: 10, fontSize: 13.5 }}>AI Detecting Component...</p>
              </div>
            )}
            {aiStage === "detected" && aiResult && (
              <div className="fade-in">
                <div style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: "1px solid var(--border-soft)" }}><span style={{ color: "var(--text-mid)", fontSize: 13 }}>Detected Component</span><b style={{ fontSize: 13.5 }}>{aiResult.component}</b></div>
                <div style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: "1px solid var(--border-soft)" }}><span style={{ color: "var(--text-mid)", fontSize: 13 }}>Confidence Score</span><b style={{ fontSize: 13.5, color: "var(--green)" }}>{aiResult.confidence}%</b></div>
                <div style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: "1px solid var(--border-soft)" }}><span style={{ color: "var(--text-mid)", fontSize: 13 }}>Recommended QR Placement</span><b style={{ fontSize: 13.5, textAlign: "right" }}>{aiResult.placement}</b></div>
                <div style={{ display: "flex", justifyContent: "space-between", padding: "9px 0" }}><span style={{ color: "var(--text-mid)", fontSize: 13 }}>Status</span><span className="badge badge-green">{aiResult.status}</span></div>
              </div>
            )}
          </div>

          <div className="card">
            <div className="card-head"><h3 className="card-title"><IconZap size={16} /> Laser Marking</h3><p className="card-desc">Simulated fiber-laser engraving (hardware not connected)</p></div>
            {laserStage === "idle" && <div className="empty-state"><IconZap size={28} /><p>Laser engraving starts after AI detection completes.</p></div>}
            {laserStage === "engraving" && (
              <div>
                <div style={{ position: "relative", height: 90, background: "#05070d", borderRadius: 10, overflow: "hidden", border: "1px solid var(--border)" }}>
                  <div className="laser-beam" />
                </div>
                <p className="pulse" style={{ marginTop: 10, fontSize: 13.5, textAlign: "center" }}>Laser Engraving...</p>
              </div>
            )}
            {laserStage === "done" && (
              <div className="fade-in" style={{ textAlign: "center", padding: "6px 0" }}>
                <div style={{ width: 44, height: 44, borderRadius: "50%", background: "rgba(34,197,94,.15)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 10px", color: "var(--green)" }}><IconCircleCheck size={22} /></div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>QR Engraved Successfully</div>
                <div style={{ fontSize: 12.5, color: "var(--green)", marginTop: 4 }}><IconCheck size={12} /> Verification Completed</div>
              </div>
            )}
          </div>

          <div className="card">
            <div className="card-head"><h3 className="card-title"><IconQr size={16} /> Generated Product QR Code</h3><p className="card-desc">Your product QR code will appear here</p></div>
            <div style={{ textAlign: "center", padding: qrValue ? "6px 0" : "26px 0" }}>
              {qrValue ? <QrBox value={qrValue} /> : (
                <>
                  <IconQr size={40} style={{ color: "var(--text-dim)" }} />
                  <p style={{ color: "var(--text-dim)", fontSize: 13, marginTop: 8 }}>Fill in product information and generate a QR code</p>
                </>
              )}
            </div>
            {qrValue && (
              <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
                <button className="btn btn-outline" style={{ flex: 1 }} onClick={downloadQr}><IconDownload size={15} /> Download QR</button>
                <button className="btn btn-primary" style={{ flex: 1 }} disabled={saved} onClick={() => toast("Already saved to the database.", "success")}>
                  {saved ? <><IconCheck size={15} /> Saved to Database</> : <><IconUpload size={15} /> Save to Database</>}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
