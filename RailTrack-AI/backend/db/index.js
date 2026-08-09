// Database connection — SQLite via better-sqlite3.
// Swap this file for a Supabase/Postgres client (e.g. `pg` or `@supabase/supabase-js`)
// to move to a hosted database in production; every route in ../routes only calls
// the methods exported here, so that's the only file that needs to change.
const path = require("path");
const fs = require("fs");
const Database = require("better-sqlite3");

const DB_PATH = process.env.DB_PATH || path.join(__dirname, "railtrack.db");
const SCHEMA_PATH = path.join(__dirname, "..", "database", "schema.sql");

const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");

function ensureSchema() {
  const schema = fs.readFileSync(SCHEMA_PATH, "utf8");
  db.exec(schema);
}
ensureSchema();

module.exports = db;
