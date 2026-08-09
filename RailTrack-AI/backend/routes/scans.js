const express = require("express");
const { v4: uuid } = require("uuid");
const db = require("../db");
const { requireAuth } = require("./auth");

const router = express.Router();

// POST /api/scans  { qrValue }  — decode a scanned QR payload and log the scan
router.post("/", requireAuth, (req, res) => {
  const { qrValue } = req.body || {};
  if (!qrValue) return res.status(400).json({ error: "qrValue is required" });

  let parsed = null;
  try { parsed = JSON.parse(qrValue); } catch (e) { /* not JSON */ }

  let asset = null;
  if (parsed && parsed.item) asset = db.prepare("SELECT * FROM assets WHERE item_number = ?").get(parsed.item);
  if (!asset) return res.status(404).json({ error: "No matching asset for this QR code" });

  const qrRow = db.prepare("SELECT * FROM qr_codes WHERE asset_id = ? ORDER BY generated_at DESC LIMIT 1").get(asset.id);
  const id = uuid();
  db.prepare("INSERT INTO scans (id,asset_id,qr_code_id,scanned_by,location) VALUES (?,?,?,?,?)")
    .run(id, asset.id, qrRow ? qrRow.id : null, req.user.id, asset.location);
  db.prepare("INSERT INTO activity_log (id,message,type,actor_id) VALUES (?,?,?,?)")
    .run(uuid(), `Fitting '${asset.item_number}' scanned at ${asset.location}`, "info", req.user.id);

  res.status(201).json({ scanId: id, asset });
});

// GET /api/scans?limit=20  — recent scans, most recent first
router.get("/", requireAuth, (req, res) => {
  const limit = Number(req.query.limit || 20);
  const rows = db.prepare(`
    SELECT scans.*, assets.item_number, assets.asset_name, assets.component_type, assets.status
    FROM scans JOIN assets ON assets.id = scans.asset_id
    ORDER BY scanned_at DESC LIMIT ?
  `).all(limit);
  res.json(rows);
});

module.exports = router;
