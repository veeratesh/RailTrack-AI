import React from "react";
import { useApp } from "../context/AppContext.jsx";

export default function Toasts() {
  const { toasts } = useApp();
  return (
    <div className="toast-wrap">
      {toasts.map((t) => (
        <div key={t.id} className={"toast " + (t.type === "error" ? "error" : t.type === "success" ? "success" : "")}>
          {t.msg}
        </div>
      ))}
    </div>
  );
}
