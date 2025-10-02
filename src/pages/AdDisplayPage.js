import React, { useEffect, useState } from "react";

export default function AdDisplayPage() {
  const [currentAd, setCurrentAd] = useState(null);

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8000/ws/video");
    ws.onopen = () => {
      ws.send(JSON.stringify({ type: "display" }));
    };
    ws.onmessage = (ev) => {
      try {
        const data = JSON.parse(ev.data);
        if (data.type === "ad" && data.ad) {
          setCurrentAd(data.ad);
        }
      } catch (e) {
        console.error("WS parse error", e);
      }
    };
    ws.onclose = () => console.log("WS closed");
    return () => ws.close();
  }, []);

  return (
    <div style={{ textAlign: "center", paddingTop: 30 }}>
      <h2>Ad Display</h2>
      <div
        style={{
          width: 800,
          height: 450,
          margin: "0 auto",
          border: "1px solid #ccc",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {currentAd ? (
          <div>
            <img
              src={`http://localhost:8000${currentAd.asset_url}`}
              alt={currentAd.title}
              style={{ maxWidth: "100%", maxHeight: "100%" }}
            />
            <div style={{ marginTop: 8 }}>{currentAd.title}</div>
          </div>
        ) : (
          <div>No ad yet</div>
        )}
      </div>
    </div>
  );
}
