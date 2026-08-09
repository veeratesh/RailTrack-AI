import React, { useState } from "react";
import { COMPONENT_TYPES, DIVISIONS, todayISO } from "../utils/helpers.js";
import { IconX, IconCheck } from "./Icons.jsx";

export default function AssetModal({ asset, onClose, onSave }) {
  const isNew = !asset;
  const [form, setForm] = useState(
    asset || {
      itemNumber: "", assetName: "", componentType: COMPONENT_TYPES[0], vendorName: "",
      division: DIVISIONS[0], trackNumber: "", location: "", qty: 0, min: 5,
      lotNumber: "", manufactureDate: todayISO(), supplyDate: todayISO(),
      warrantyDate: todayISO(), installationDate: todayISO(),
    }
  );
  const [saving, setSaving] = useState(false);
  function set(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  async function submit() {
    if (!form.itemNumber.trim() || !form.assetName.trim()) return;
    setSaving(true);
    try { await onSave(form); } finally { setSaving(false); }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h3 style={{ margin: 0, fontSize: 17 }}>{isNew ? "Add New Asset" : "Edit Asset"}</h3>
          <button className="icon-btn" onClick={onClose}><IconX size={15} /></button>
        </div>
        <div className="field"><label>Asset Name *</label><input className="input" value={form.assetName} onChange={(e) => set("assetName", e.target.value)} /></div>
        <div className="field"><label>Item Number *</label><input className="input" value={form.itemNumber} onChange={(e) => set("itemNumber", e.target.value)} /></div>
        <div className="grid grid-2">
          <div className="field"><label>Component Type</label>
            <select className="input" value={form.componentType} onChange={(e) => set("componentType", e.target.value)}>
              {COMPONENT_TYPES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="field"><label>Vendor</label><input className="input" value={form.vendorName} onChange={(e) => set("vendorName", e.target.value)} /></div>
          <div className="field"><label>Location</label><input className="input" value={form.location} onChange={(e) => set("location", e.target.value)} /></div>
          <div className="field"><label>Division</label>
            <select className="input" value={form.division} onChange={(e) => set("division", e.target.value)}>
              {DIVISIONS.map((d) => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div className="field"><label>Quantity</label><input type="number" className="input" value={form.qty} onChange={(e) => set("qty", e.target.value)} /></div>
          <div className="field"><label>Min Threshold</label><input type="number" className="input" value={form.min} onChange={(e) => set("min", e.target.value)} /></div>
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
          <button className="btn btn-outline" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" style={{ flex: 1 }} onClick={submit} disabled={saving}>
            <IconCheck size={15} /> {saving ? "Saving..." : isNew ? "Add Asset" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
