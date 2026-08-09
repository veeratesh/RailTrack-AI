import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { api, getToken, setToken } from "../api/client.js";

const AppCtx = createContext(null);
export function useApp() {
  return useContext(AppCtx);
}

export function AppProvider({ children }) {
  const [session, setSession] = useState(null); // { id, name, email, role, ... }
  const [authChecked, setAuthChecked] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Rehydrate session from a stored token on first load
  useEffect(() => {
    const token = getToken();
    if (!token) { setAuthChecked(true); return; }
    api.me()
      .then((user) => setSession(user))
      .catch(() => setToken(null))
      .finally(() => setAuthChecked(true));
  }, []);

  const toast = useCallback((msg, type = "info") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, msg, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const login = useCallback(async (email, password) => {
    const { token, user } = await api.login(email, password);
    setToken(token);
    setSession(user);
    return user;
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setSession(null);
  }, []);

  const value = { session, authChecked, toast, toasts, login, logout };
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}
