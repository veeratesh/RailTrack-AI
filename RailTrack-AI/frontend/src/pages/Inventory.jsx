import React, { useEffect, useState, useCallback } from "react";
import { api } from "../api/client.js";
import { useApp } from "../context/AppContext.jsx";
import { fmtDate, statusColor } from "../utils/helpers.js";
import AssetModal from "../components/AssetModal.jsx";
import {
  IconBox, IconCircleCheck, IconClock, IconAlert, IconSearch, IconDownload,
  IconPlus, IconEdit, IconTrash, IconFilter, IconChevronLeft, IconChevronDown,
} from "../components/Icons.jsx";

const PAGE_SIZE = 5;

export default function Inventory() {
  const { toast } = useApp();
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // 'new' | asset | null
  const [confirmDel, setConfirmDel] = useState(null);
  const [counts, setCounts] = useState({ total: 0, inStock: 0, low: 0, critical: 0 });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await api.getAssets({ q, status: statusFilter, page, pageSize: PAGE_SIZE });
      setItems(r.items); setTotal(r.total);
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setLoading(false);
    }
  }, [q, statusFilter, page]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    api.getAssets({ pageSize: 10000 }).then((r) => {
      const all = r.items;
      setCounts({
        total: all.length,
        inStock: all.filter((a) => a.status === "In Stock").length,
        low: all.filter((a) => a.status === "Low Stock").length,
        critical: all.filter((a) => a.status === "Critical" || a.status === "Out of Stock").length,
      });
    }).catch(() => {});
  }, [items]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  function exportCsv() {
    window.open(api.exportCsvUrl(), "_blank");
    toast("Downloading inventory CSV.", "success");
  }

  async function saveAsset(form) {
    try {
      if (modal === "new") {
        await api.createAsset(form);
        toast("Asset added.", "success");
      } else {
        await api.updateAsset(modal.id, form);
        toast("Asset updated.", "success");
      }
      setModal(null);
      load();
    } catch (e) {
      toast(e.message, "error");
    }
  }

  async function doDelete(asset) {
    try {
      await api.deleteAsset(asset.id);
      toast("Asset deleted.", "success");
      setConfirmDel(null);
      load();
    } catch (e) {
      toast(e.message, "error");
    }
  }

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Inventory Management</h1>
        <p className="page-sub">Track and manage rail fittings and supplies</p>
      </div>
      <div className="grid grid-4" style={{ marginBottom: 20 }}>
        <div className="card stat-card"><div className="stat-top"><span className="stat-label">Total Items</span><span className="stat-icon" style={{ background: "#2199e822", color: "#2199e8" }}><IconBox size={17} /></span></div><div className="stat-value">{counts.total}</div></div>
        <div className="card stat-card"><div className="stat-top"><span className="stat-label">In Stock</span><span className="stat-icon" style={{ background: "#22c55e22", color: "#22c55e" }}><IconCircleCheck size={17} /></span></div><div className="stat-value">{counts.inStock}</div></div>
        <div className="card stat-card"><div className="stat-top"><span className="stat-label">Low Stock</span><span className="stat-icon" style={{ background: "#f0a02022", color: "#f0a020" }}><IconClock size={17} /></span></div><div className="stat-value">{counts.low}</div></div>
        <div className="card stat-card"><div className="stat-top"><span className="stat-label">Critical</span><span className="stat-icon" style={{ background: "#ef444422", color: "#ef4444" }}><IconAlert size={17} /></span></div><div className="stat-value">{counts.critical}</div></div>
      </div>
      <div className="card">
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div>
            <h3 className="card-title"><IconBox size={16} /> Inventory Items</h3>
            <p className="card-desc">Manage your rail fittings and supplies</p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <div style={{ position: "relative" }}>
              <span style={{ position: "absolute", left: 11, top: 9, color: "var(--text-dim)" }}><IconSearch size={14} /></span>
              <input className="input" style={{ paddingLeft: 32, width: 200 }} placeholder="Search inventory..." value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
            </div>
            <select className="input" style={{ width: 150 }} value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
              {["All", "In Stock", "Low Stock", "Critical", "Out of Stock"].map((s) => <option key={s}>{s}</option>)}
            </select>
            <button className="btn btn-outline btn-sm" onClick={exportCsv}><IconDownload size={14} /> Export CSV</button>
            <button className="btn btn-primary btn-sm" onClick={() => setModal("new")}><IconPlus size={14} /> Add Item</button>
          </div>
        </div>

        {loading && <div className="empty-state"><IconBox size={24} /><p>Loading inventory…</p></div>}
        {!loading && items.length === 0 && <div className="empty-state"><IconFilter size={26} /><p>No items match your search/filter.</p></div>}
        {!loading && items.map((a) => (
          <div className="inv-item" key={a.id}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
              <span style={{ color: a.status === "In Stock" ? "var(--green)" : a.status === "Low Stock" ? "var(--amber)" : "var(--red)" }}>
                {a.status === "In Stock" ? <IconCircleCheck size={18} /> : a.status === "Low Stock" ? <IconClock size={18} /> : <IconAlert size={18} />}
              </span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 14, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.assetName}</div>
                <div style={{ fontSize: 12, color: "var(--text-dim)" }}>ID: {a.itemNumber} · {a.componentType} · {a.location} · Updated {fmtDate(a.createdAt)}</div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 16, flexShrink: 0 }}>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>Qty: {a.qty}</div>
                <div style={{ fontSize: 11.5, color: "var(--text-dim)" }}>Min: {a.min}</div>
              </div>
              <span className={"badge badge-" + statusColor(a.status)}>{a.status}</span>
              <button className="icon-btn" onClick={() => setModal(a)}><IconEdit size={14} /></button>
              <button className="icon-btn" onClick={() => setConfirmDel(a)}><IconTrash size={14} /></button>
            </div>
          </div>
        ))}

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 14 }}>
          <span style={{ fontSize: 12.5, color: "var(--text-dim)" }}>Page {page} of {totalPages} · {total} items</span>
          <div style={{ display: "flex", gap: 6 }}>
            <button className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}><IconChevronLeft size={14} /></button>
            <button className="btn btn-outline btn-sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}><IconChevronDown size={14} style={{ transform: "rotate(-90deg)" }} /></button>
          </div>
        </div>
      </div>

      {modal && <AssetModal asset={modal === "new" ? null : modal} onClose={() => setModal(null)} onSave={saveAsset} />}

      {confirmDel && (
        <div className="modal-overlay" onClick={() => setConfirmDel(null)}>
          <div className="modal" style={{ maxWidth: 380 }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>Delete asset?</h3>
            <p style={{ color: "var(--text-mid)", fontSize: 13.8 }}>This will permanently remove <b>{confirmDel.assetName}</b> ({confirmDel.itemNumber}) from inventory.</p>
            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
              <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setConfirmDel(null)}>Cancel</button>
              <button className="btn btn-danger" style={{ flex: 1 }} onClick={() => doDelete(confirmDel)}><IconTrash size={14} /> Delete</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
