export const DIVISIONS = ["Chennai Division", "Trichy Division", "Madurai Division", "Salem Division"];
export const COMPONENT_TYPES = ["Rail Clip", "Fish Plate", "Sleeper", "Fastener Bolt", "Rail Pad", "Elastic Rail Clip", "Bearing Plate", "Chair Insert"];
export const VENDORS = ["ICF Chennai", "ABB Railway", "Texmaco Rail", "Penner Industries", "RDSO Certified Co."];
export const ROLES = ["Admin", "Engineer", "Inspector", "Viewer"];

export function uid(prefix) {
  return prefix + "-" + Math.random().toString(36).slice(2, 8).toUpperCase();
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

// SQLite CURRENT_TIMESTAMP comes back as "YYYY-MM-DD HH:MM:SS" (UTC, no offset).
// Normalize that (and plain epoch numbers) into a real Date object.
export function toDate(ts) {
  if (ts === null || ts === undefined) return new Date(NaN);
  if (typeof ts === "number") return new Date(ts);
  if (typeof ts === "string" && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(ts)) {
    return new Date(ts.replace(" ", "T") + "Z");
  }
  return new Date(ts);
}

export function fmtDate(ts) {
  if (!ts) return "-";
  const d = toDate(ts);
  if (isNaN(d.getTime())) return String(ts);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export function timeAgo(ts) {
  const d = toDate(ts);
  if (isNaN(d.getTime())) return "-";
  const s = Math.floor((Date.now() - d.getTime()) / 1000);
  if (s < 5) return "just now";
  if (s < 60) return s + "s ago";
  const m = Math.floor(s / 60);
  if (m < 60) return m + " min" + (m > 1 ? "s" : "") + " ago";
  const h = Math.floor(m / 60);
  if (h < 24) return h + " hour" + (h > 1 ? "s" : "") + " ago";
  const days = Math.floor(h / 24);
  return days + " day" + (days > 1 ? "s" : "") + " ago";
}

// ---- API row -> UI object normalization (backend returns snake_case columns) ----
export function normalizeAsset(a) {
  if (!a) return a;
  return {
    id: a.id,
    itemNumber: a.item_number,
    assetName: a.asset_name,
    componentType: a.component_type,
    vendorName: a.vendor_name,
    division: a.division,
    trackNumber: a.track_number,
    location: a.location,
    lotNumber: a.lot_number,
    manufactureDate: a.manufacture_date,
    supplyDate: a.supply_date,
    warrantyDate: a.warranty_date,
    installationDate: a.installation_date,
    qty: a.qty,
    min: a.min_threshold,
    status: a.status,
    createdAt: a.created_at,
    qrCodes: a.qrCodes,
    maintenance: a.maintenance,
    inspections: a.inspections,
  };
}

export function normalizeUser(u) {
  if (!u) return u;
  const initials = u.name ? u.name.split(" ").map((x) => x[0]).join("").slice(0, 2).toUpperCase() : "U";
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    department: u.department,
    role: u.role,
    status: u.status,
    lastLogin: u.last_login,
    initials,
  };
}

export function statusColor(status) {
  if (status === "In Stock") return "green";
  if (status === "Low Stock") return "amber";
  if (status === "Critical") return "red";
  return "gray";
}
