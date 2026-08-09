const express = require("express");
const { v4: uuid } = require("uuid");
const db = require("../db");
const { requireAuth } = require("./auth");

const router = express.Router();

// Deterministic mock AI detection — swap the body of this function for a real
// OpenCV / YOLO / TensorFlow inference call when hardware is available.
function simulateAiDetection(componentType) {
  const confidence = +(92 + Math.random() * 7.5).toFixed(1);
  return {
    component: componentType,
    confidence,
    placement: "Top-center face, 12mm from edge",
    status: confidence > 95 ? "Optimal" : "Acceptable",
  };
}

// POST /api/qr/generate  { assetId }
// Runs AI detection, "engraves" (simulated), and stores the QR record.
router.post("/generate", requireAuth, (req, res) => {
  const { assetId } = req.body || {};
  const asset = db.prepare("SELECT * FROM assets WHERE id = ?").get(assetId);
  if (!asset) return res.status(404).json({ error: "Asset not found" });

  const ai = simulateAiDetection(asset.component_type);
  const qrValue = JSON.stringify({ id: uuid(), item: asset.item_number, name: asset.asset_name, vendor: asset.vendor_name });
  const id = uuid();

  db.prepare(`
    INSERT INTO qr_codes (id,asset_id,qr_value,ai_component_label,ai_confidence,ai_placement,laser_status,generated_by)
    VALUES (?,?,?,?,?,?,?,?)
  `).run(id, asset.id, qrValue, ai.component, ai.confidence, ai.placement, "Engraved", req.user.id);

  db.prepare("INSERT INTO activity_log (id,message,type,actor_id) VALUES (?,?,?,?)")
    .run(uuid(), `QR engraved & saved for '${asset.asset_name}'`, "success", req.user.id);

  res.status(201).json({ qrCodeId: id, qrValue, ai, laserStatus: "Engraved" });
});

// GET /api/qr/:assetId  — list QR codes generated for an asset
router.get("/:assetId", requireAuth, (req, res) => {
  const rows = db.prepare("SELECT * FROM qr_codes WHERE asset_id = ? ORDER BY generated_at DESC").all(req.params.assetId);
  res.json(rows);
});

module.exports = router;
