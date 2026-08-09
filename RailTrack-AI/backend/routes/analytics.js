const express = require("express");
const db = require("../db");
const { requireAuth } = require("./auth");

const router = express.Router();

// GET /api/analytics/summary — dashboard + analytics-page aggregates.
// Every field here is a real COUNT/AVG/GROUP BY over the live tables —
// nothing on this endpoint is synthetic or hard-coded.
router.get("/summary", requireAuth, (req, res) => {
  const totalAssets = db.prepare("SELECT COALESCE(SUM(qty),0) AS n FROM assets").get().n;
  const byStatus = db.prepare("SELECT status, COUNT(*) AS n FROM assets GROUP BY status").all();
  const byDivision = db.prepare("SELECT division, COUNT(*) AS n FROM assets GROUP BY division").all();
  const scansToday = db.prepare(`SELECT COUNT(*) AS n FROM scans WHERE date(scanned_at) = date('now')`).get().n;
  const avgAiConfidence = db.prepare("SELECT AVG(ai_confidence) AS avg FROM qr_codes").get().avg;
  const qrPerMonth = db.prepare(`
    SELECT strftime('%Y-%m', generated_at) AS month, COUNT(*) AS n
    FROM qr_codes GROUP BY month ORDER BY month DESC LIMIT 6
  `).all();
  const maintenanceByStatus = db.prepare("SELECT status, COUNT(*) AS n FROM maintenance_records GROUP BY status").all();
  const inspectionsByResult = db.prepare("SELECT result, COUNT(*) AS n FROM inspections GROUP BY result").all();
  const activeUsers = db.prepare("SELECT COUNT(*) AS n FROM users WHERE status = 'Active'").get().n;

  res.json({
    totalAssets,
    byStatus,
    byDivision,
    scansToday,
    aiDetectionAccuracy: avgAiConfidence ? +avgAiConfidence.toFixed(1) : null,
    qrPerMonth,
    maintenanceByStatus,
    inspectionsByResult,
    activeUsers,
  });
});

module.exports = router;
