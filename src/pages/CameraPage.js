import React from "react";

export default function CameraPage({ latestUrl, faces, isProcessing }) {
  return (
    <div>
      <h2>Camera (polling every 5s)</h2>

      <div style={{ display: "flex", gap: 20 }}>
        <div>
          <div style={{ marginTop: 8 }}>
            <strong>Status:</strong> {isProcessing ? "Processing..." : "Idle"}
          </div>
        </div>

        <div style={{ minWidth: 320 }}>
          <div>
            <strong>Latest annotated image:</strong>
            <div style={{ marginTop: 8 }}>
              {latestUrl ? (
                <img
                  src={latestUrl}
                  alt="annotated"
                  style={{
                    maxWidth: 480,
                    maxHeight: 360,
                    border: "1px solid #ccc",
                  }}
                />
              ) : (
                <div
                  style={{
                    width: 480,
                    height: 360,
                    border: "1px dashed #ccc",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  No annotated image yet
                </div>
              )}
            </div>
          </div>

          <div style={{ marginTop: 12 }}>
            <strong>Detected faces (latest poll):</strong>
            <div>
              {faces.length === 0 ? (
                <div>No faces detected</div>
              ) : (
                <ul>
                  {faces.map((f, i) => (
                    <li key={i}>
                      Age: {f.age} — Gender: {f.gender} — Box: ({f.x},{f.y},
                      {f.w},{f.h})
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
