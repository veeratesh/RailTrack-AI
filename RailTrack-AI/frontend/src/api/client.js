import { normalizeAsset, normalizeUser } from "../utils/helpers.js";

const BASE = import.meta.env.VITE_API_URL || "http://localhost:4000/api";
const TOKEN_KEY = "railtrack_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(BASE + path, { ...options, headers });
  } catch (networkErr) {
    throw new Error(
      "Could not reach the RailTrack API at " + BASE + ". Is the backend running? (cd backend && npm start)"
    );
  }
  if (res.status === 204) return null;
  let body = null;
  try { body = await res.json(); } catch (e) { /* empty body */ }
  if (!res.ok) throw new Error((body && body.error) || `Request failed (${res.status})`);
  return body;
}

export const api = {
  async login(email, password) {
    const r = await request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
    return { token: r.token, user: normalizeUser(r.user) };
  },
  async me() {
    const r = await request("/auth/me");
    return normalizeUser(r.user);
  },

  async getAssets(params = {}) {
    const qs = new URLSearchParams(params).toString();
    const r = await request("/assets" + (qs ? "?" + qs : ""));
    return { ...r, items: r.items.map(normalizeAsset) };
  },
  async getAsset(id) {
    const r = await request(`/assets/${id}`);
    return normalizeAsset(r);
  },
  async createAsset(data) {
    const r = await request("/assets", { method: "POST", body: JSON.stringify(data) });
    return normalizeAsset(r);
  },
  async updateAsset(id, data) {
    const r = await request(`/assets/${id}`, { method: "PUT", body: JSON.stringify(data) });
    return normalizeAsset(r);
  },
  deleteAsset(id) {
    return request(`/assets/${id}`, { method: "DELETE" });
  },
  exportCsvUrl() {
    return BASE + "/assets/export/csv";
  },

  generateQr(assetId) {
    return request("/qr/generate", { method: "POST", body: JSON.stringify({ assetId }) });
  },

  async scanQr(qrValue) {
    const r = await request("/scans", { method: "POST", body: JSON.stringify({ qrValue }) });
    return { scanId: r.scanId, asset: normalizeAsset(r.asset) };
  },
  async getScans(limit = 20) {
    const rows = await request(`/scans?limit=${limit}`);
    return rows.map((r) => ({
      id: r.id,
      itemNumber: r.item_number,
      assetName: r.asset_name,
      componentType: r.component_type,
      status: r.status,
      location: r.location,
      ts: r.scanned_at,
    }));
  },

  async getUsers(params = {}) {
    const qs = new URLSearchParams(params).toString();
    const rows = await request("/users" + (qs ? "?" + qs : ""));
    return rows.map(normalizeUser);
  },
  async createUser(data) {
    const r = await request("/users", { method: "POST", body: JSON.stringify(data) });
    return normalizeUser(r);
  },
  async updateUser(id, data) {
    const r = await request(`/users/${id}`, { method: "PUT", body: JSON.stringify(data) });
    return normalizeUser(r);
  },
  deleteUser(id) {
    return request(`/users/${id}`, { method: "DELETE" });
  },

  getAnalyticsSummary() {
    return request("/analytics/summary");
  },

  async getActivity(limit = 10) {
    const rows = await request(`/activity?limit=${limit}`);
    return rows.map((r) => ({ id: r.id, message: r.message, type: r.type, ts: r.created_at }));
  },
};
