-- RailTrack — AI Based Laser Marking on Indian Railway
-- Database schema (SQLite syntax; portable to Postgres/MySQL/Supabase with minor type changes)

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL CHECK (role IN ('Admin','Engineer','Inspector','Viewer')),
  department    TEXT,
  status        TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active','Inactive')),
  last_login    DATETIME,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS assets (
  id                TEXT PRIMARY KEY,
  item_number       TEXT NOT NULL UNIQUE,
  asset_name        TEXT NOT NULL,
  component_type    TEXT NOT NULL,
  vendor_name       TEXT NOT NULL,
  division          TEXT,
  track_number      TEXT,
  location          TEXT,
  lot_number        TEXT,
  manufacture_date  DATE,
  supply_date       DATE,
  warranty_date     DATE,
  installation_date DATE,
  qty               INTEGER NOT NULL DEFAULT 0,
  min_threshold     INTEGER NOT NULL DEFAULT 5,
  status            TEXT NOT NULL DEFAULT 'In Stock'
                     CHECK (status IN ('In Stock','Low Stock','Critical','Out of Stock')),
  photo_url         TEXT,
  created_by        TEXT REFERENCES users(id),
  created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- One row per laser-engraved QR identity (an asset may be re-tagged over its life)
CREATE TABLE IF NOT EXISTS qr_codes (
  id                  TEXT PRIMARY KEY,
  asset_id            TEXT NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  qr_value            TEXT NOT NULL,           -- encoded JSON payload stored in the QR
  ai_component_label  TEXT,                    -- AI-detected component type
  ai_confidence       REAL,                    -- 0-100
  ai_placement        TEXT,                    -- recommended placement on the fitting
  laser_status        TEXT DEFAULT 'Pending'
                       CHECK (laser_status IN ('Pending','Engraving','Engraved','Verified','Failed')),
  generated_by        TEXT REFERENCES users(id),
  generated_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS scans (
  id          TEXT PRIMARY KEY,
  asset_id    TEXT NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  qr_code_id  TEXT REFERENCES qr_codes(id),
  scanned_by  TEXT REFERENCES users(id),
  location    TEXT,
  scanned_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS inspections (
  id           TEXT PRIMARY KEY,
  asset_id     TEXT NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  inspector_id TEXT REFERENCES users(id),
  result       TEXT NOT NULL CHECK (result IN ('Pass','Fail','Flagged')),
  notes        TEXT,
  inspected_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS maintenance_records (
  id           TEXT PRIMARY KEY,
  asset_id     TEXT NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  performed_by TEXT REFERENCES users(id),
  action       TEXT NOT NULL,
  status       TEXT NOT NULL DEFAULT 'Completed' CHECK (status IN ('Scheduled','Completed','Overdue')),
  scheduled_at DATETIME,
  completed_at DATETIME
);

CREATE TABLE IF NOT EXISTS activity_log (
  id         TEXT PRIMARY KEY,
  message    TEXT NOT NULL,
  type       TEXT NOT NULL DEFAULT 'info' CHECK (type IN ('success','warning','info','error')),
  actor_id   TEXT REFERENCES users(id),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_assets_status ON assets(status);
CREATE INDEX IF NOT EXISTS idx_assets_item_number ON assets(item_number);
CREATE INDEX IF NOT EXISTS idx_scans_asset ON scans(asset_id);
CREATE INDEX IF NOT EXISTS idx_qr_asset ON qr_codes(asset_id);
CREATE INDEX IF NOT EXISTS idx_maintenance_asset ON maintenance_records(asset_id);
