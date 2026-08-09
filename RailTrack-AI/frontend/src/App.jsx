import React, { useState } from "react";
import { AppProvider, useApp } from "./context/AppContext.jsx";
import Toasts from "./components/Toasts.jsx";
import AppShell from "./components/AppShell.jsx";
import Landing from "./pages/Landing.jsx";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import GenerateQR from "./pages/GenerateQR.jsx";
import Scanner from "./pages/Scanner.jsx";
import Inventory from "./pages/Inventory.jsx";
import Analytics from "./pages/Analytics.jsx";
import UserManagement from "./pages/UserManagement.jsx";
import { IconTrain } from "./components/Icons.jsx";

function Shell() {
  const { session, authChecked } = useApp();
  const [route, setRoute] = useState("landing");

  function navigate(page) {
    setRoute(page);
    window.scrollTo(0, 0);
  }

  // Once login succeeds while the login screen is showing, move on to the dashboard.
  React.useEffect(() => {
    if (session && route === "login") navigate("dashboard");
  }, [session, route]);

  if (!authChecked) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg-app)", color: "var(--text-mid)" }}>
        <div style={{ textAlign: "center" }}>
          <div className="brand-icon" style={{ margin: "0 auto 14px" }}><IconTrain size={22} /></div>
          Loading RailTrack…
        </div>
      </div>
    );
  }

  let body;
  if (route === "landing") {
    body = <Landing goLogin={() => navigate(session ? "dashboard" : "login")} />;
  } else if (route === "login" || !session) {
    body = <Login goLanding={() => navigate("landing")} />;
  } else {
    let inner;
    if (route === "generate") inner = <GenerateQR />;
    else if (route === "scan") inner = <Scanner />;
    else if (route === "inventory") inner = <Inventory />;
    else if (route === "analytics") inner = <Analytics />;
    else if (route === "users") inner = <UserManagement />;
    else inner = <Dashboard navigate={navigate} />;
    body = <AppShell page={route === "dashboard" ? "dashboard" : route} navigate={navigate}>{inner}</AppShell>;
  }

  return (
    <>
      {body}
      <Toasts />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
