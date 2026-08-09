const express = require("express");
const { v4: uuid } = require("uuid");
const db = require("../db");
const { requireAuth, requireRole } = require("./auth");

const router = express.Router();

function computeStatus(qty, min) {
  if (qty === 0) return "Out of Stock";
  if (qty < min) return qty <= min / 2 ? "Critical" : "Low Stock";
  return "In Stock";
}

// GET /api/assets?q=&status=&division=&page=&pageSize=   (search + filter + pagination)
router.get("/", requireAuth, (req, res) => {
  const { q = "", status = "All", division = "All", page = 1, pageSize = 20 } = req.query;
  let sql = "SELECT * FROM assets WHERE 1=1";
  const params = [];
  if (q) {
    sql += " AND (asset_name LIKE ? OR item_number LIKE ? OR vendor_name LIKE ?)";
    params.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }
  if (status !== "All") { sql += " AND status = ?"; params.push(status); }
  if (division !== "All") { sql += " AND division = ?"; params.push(division); }

  const all = db.prepare(sql).all(...params);
  const start = (Number(page) - 1) * Number(pageSize);
  const pageItems = all.slice(start, start + Number(pageSize));
  res.json({ total: all.length, page: Number(page), pageSize: Number(pageSize), items: pageItems });
});

// GET /api/assets/:id
router.get("/:id", requireAuth, (req, res) => {
  const asset = db.prepare("SELECT * FROM assets WHERE id = ?").get(req.params.id);
  if (!asset) return res.status(404).json({ error: "Asset not found" });
  const qrCodes = db.prepare("SELECT * FROM qr_codes WHERE asset_id = ? ORDER BY generated_at DESC").all(asset.id);
  const maintenance = db.prepare("SELECT * FROM maintenance_records WHERE asset_id = ? ORDER BY scheduled_at DESC").all(asset.id);
  const inspections = db.prepare("SELECT * FROM inspections WHERE asset_id = ? ORDER BY inspected_at DESC").all(asset.id);
  res.json({ ...asset, qrCodes, maintenance, inspections });
});

// POST /api/assets  (Add New Asset)
router.post("/", requireAuth, requireRole("Admin", "Engineer"), (req, res) => {
  const b = req.body || {};
  if (!b.itemNumber || !b.assetName) return res.status(400).json({ error: "itemNumber and assetName are required" });
  const id = uuid();
  const qty = Number(b.qty || 0);
  const min = Number(b.min || 5);
  db.prepare(`
    INSERT INTO assets (id,item_number,asset_name,component_type,vendor_name,division,
      track_number,location,lot_number,manufacture_date,supply_date,warranty_date,
      installation_date,qty,min_threshold,status,created_by)
    VALUES (@id,@item_number,@asset_name,@component_type,@vendor_name,@division,
      @track_number,@location,@lot_number,@manufacture_date,@supply_date,@warranty_date,
      @installation_date,@qty,@min_threshold,@status,@created_by)
  `).run({
    id, item_number: b.itemNumber, asset_name: b.assetName, component_type: b.componentType || "Rail Clip",
    vendor_name: b.vendorName || "", division: b.division || null, track_number: b.trackNumber || null,
    location: b.location || null, lot_number: b.lotNumber || null,
    manufacture_date: b.manufactureDate || null, supply_date: b.supplyDate || null,
    warranty_date: b.warrantyDate || null, installation_date: b.installationDate || null,
    qty, min_threshold: min, status: computeStatus(qty, min), created_by: req.user.id,
  });
  db.prepare("INSERT INTO activity_log (id,message,type,actor_id) VALUES (?,?,?,?)")
    .run(uuid(), `New asset '${b.assetName}' added to inventory`, "success", req.user.id);
  res.status(201).json(db.prepare("SELECT * FROM assets WHERE id = ?").get(id));
});

// PUT /api/assets/:id  (Edit)
router.put("/:id", requireAuth, requireRole("Admin", "Engineer"), (req, res) => {
  const existing = db.prepare("SELECT * FROM assets WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Asset not found" });
  const b = req.body || {};
  const qty = b.qty !== undefined ? Number(b.qty) : existing.qty;
  const min = b.min !== undefined ? Number(b.min) : existing.min_threshold;
  db.prepare(`
    UPDATE assets SET asset_name=?, component_type=?, vendor_name=?, division=?, location=?,
      qty=?, min_threshold=?, status=?, updated_at=CURRENT_TIMESTAMP WHERE id=?
  `).run(
    b.assetName || existing.asset_name, b.componentType || existing.component_type,
    b.vendorName || existing.vendor_name, b.division || existing.division, b.location || existing.location,
    qty, min, computeStatus(qty, min), req.params.id
  );
  db.prepare("INSERT INTO activity_log (id,message,type,actor_id) VALUES (?,?,?,?)")
    .run(uuid(), `Asset '${b.assetName || existing.asset_name}' updated`, "info", req.user.id);
  res.json(db.prepare("SELECT * FROM assets WHERE id = ?").get(req.params.id));
});

// DELETE /api/assets/:id
router.delete("/:id", requireAuth, requireRole("Admin"), (req, res) => {
  const existing = db.prepare("SELECT * FROM assets WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Asset not found" });
  db.prepare("DELETE FROM assets WHERE id = ?").run(req.params.id);
  db.prepare("INSERT INTO activity_log (id,message,type,actor_id) VALUES (?,?,?,?)")
    .run(uuid(), `Asset '${existing.asset_name}' deleted`, "warning", req.user.id);
  res.status(204).end();
});

// GET /api/assets/export/csv
router.get("/export/csv", requireAuth, (req, res) => {
  const rows = db.prepare("SELECT item_number,asset_name,component_type,vendor_name,division,location,qty,min_threshold,status FROM assets").all();
  const headers = ["Item Number","Asset Name","Component Type","Vendor","Division","Location","Qty","Min","Status"];
  const csv = [headers.join(",")].concat(
    rows.map(r => Object.values(r).map(v => `"${String(v ?? "").replace(/"/g,'""')}"`).join(","))
  ).join("\n");
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=railtrack-inventory.csv");
  res.send(csv);
});

module.exports = router;
