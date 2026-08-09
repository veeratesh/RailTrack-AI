const express = require("express");
const bcrypt = require("bcryptjs");
const { v4: uuid } = require("uuid");
const db = require("../db");
const { requireAuth, requireRole } = require("./auth");

const router = express.Router();
const strip = (u) => { const { password_hash, ...rest } = u; return rest; };

// GET /api/users?role=&q=
router.get("/", requireAuth, (req, res) => {
  const { role = "All", q = "" } = req.query;
  let sql = "SELECT * FROM users WHERE 1=1";
  const params = [];
  if (role !== "All") { sql += " AND role = ?"; params.push(role); }
  if (q) { sql += " AND (name LIKE ? OR email LIKE ?)"; params.push(`%${q}%`, `%${q}%`); }
  res.json(db.prepare(sql).all(...params).map(strip));
});

// POST /api/users  (Admin only — Add User)
router.post("/", requireAuth, requireRole("Admin"), (req, res) => {
  const b = req.body || {};
  if (!b.name || !b.email) return res.status(400).json({ error: "name and email are required" });
  const id = uuid();
  const password_hash = bcrypt.hashSync(b.password || "railtrack123", 8);
  db.prepare(`
    INSERT INTO users (id,name,email,password_hash,role,department,status)
    VALUES (?,?,?,?,?,?,?)
  `).run(id, b.name, b.email, password_hash, b.role || "Viewer", b.department || null, b.status || "Active");
  db.prepare("INSERT INTO activity_log (id,message,type,actor_id) VALUES (?,?,?,?)")
    .run(uuid(), `New user '${b.name}' registered`, "info", req.user.id);
  res.status(201).json(strip(db.prepare("SELECT * FROM users WHERE id = ?").get(id)));
});

// PUT /api/users/:id  (Admin only)
router.put("/:id", requireAuth, requireRole("Admin"), (req, res) => {
  const existing = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "User not found" });
  const b = req.body || {};
  db.prepare("UPDATE users SET name=?, department=?, role=?, status=? WHERE id=?").run(
    b.name || existing.name, b.department ?? existing.department, b.role || existing.role,
    b.status || existing.status, req.params.id
  );
  res.json(strip(db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id)));
});

// DELETE /api/users/:id  (Admin only)
router.delete("/:id", requireAuth, requireRole("Admin"), (req, res) => {
  const existing = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "User not found" });
  db.prepare("DELETE FROM users WHERE id = ?").run(req.params.id);
  db.prepare("INSERT INTO activity_log (id,message,type,actor_id) VALUES (?,?,?,?)")
    .run(uuid(), `User '${existing.name}' removed`, "warning", req.user.id);
  res.status(204).end();
});

module.exports = router;
