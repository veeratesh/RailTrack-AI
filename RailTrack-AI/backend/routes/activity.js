const express = require("express");
const db = require("../db");
const { requireAuth } = require("./auth");

const router = express.Router();

// GET /api/activity?limit=10
router.get("/", requireAuth, (req, res) => {
  const limit = Number(req.query.limit || 10);
  res.json(db.prepare("SELECT * FROM activity_log ORDER BY created_at DESC LIMIT ?").all(limit));
});

module.exports = router;
