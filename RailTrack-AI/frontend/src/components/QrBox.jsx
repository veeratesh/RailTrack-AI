import React, { useEffect, useState } from "react";
import QRCode from "qrcode";

export default function QrBox({ value, size = 176 }) {
  const [dataUrl, setDataUrl] = useState(null);

  useEffect(() => {
    let cancelled = false;
    if (!value) { setDataUrl(null); return; }
    QRCode.toDataURL(value, { width: size, margin: 1, errorCorrectionLevel: "H", color: { dark: "#0d1526", light: "#ffffff" } })
      .then((url) => { if (!cancelled) setDataUrl(url); })
      .catch((e) => console.error("QR generation failed", e));
    return () => { cancelled = true; };
  }, [value, size]);

  if (!dataUrl) return null;
  return (
    <div style={{ display: "inline-block", padding: 10, background: "#fff", borderRadius: 10 }}>
      <img id="railtrack-qr-image" src={dataUrl} width={size} height={size} alt="Generated QR code" />
    </div>
  );
}
