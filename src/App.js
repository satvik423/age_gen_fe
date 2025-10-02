import React, { useEffect, useRef, useState } from "react";
import { Routes, Route, Link } from "react-router-dom";
import CameraPage from "./pages/CameraPage";
import UploadAdsPage from "./pages/UploadAdsPage";
import AdDisplayPage from "./pages/AdDisplayPage";

export default function App() {
  const videoRef = useRef(null);
  const [latestUrl, setLatestUrl] = useState(null);
  const [faces, setFaces] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    // request webcam globally
    navigator.mediaDevices
      .getUserMedia({ video: true })
      .then((stream) => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      })
      .catch((err) => console.error("getUserMedia error:", err));

    // polling loop
    const pollFrame = async () => {
      const v = videoRef.current;
      if (!v || v.readyState < 2) {
        setTimeout(pollFrame, 5000);
        return;
      }

      const tempCanvas = document.createElement("canvas");
      tempCanvas.width = v.videoWidth || 640;
      tempCanvas.height = v.videoHeight || 480;
      const ctx = tempCanvas.getContext("2d");
      ctx.drawImage(v, 0, 0, tempCanvas.width, tempCanvas.height);

      setIsProcessing(true);

      tempCanvas.toBlob(
        async (blob) => {
          if (!blob) {
            setIsProcessing(false);
            return;
          }

          try {
            const form = new FormData();
            form.append("file", blob, "snap.jpg");
            const res = await fetch("http://localhost:8000/process_frame", {
              method: "POST",
              body: form,
            });
            if (!res.ok) {
              console.error("Polling failed:", await res.text());
              setTimeout(pollFrame, 5000);
              return;
            }

            const data = await res.json();
            setFaces(data.faces || []);
            setLatestUrl(
              data.annotated_image_url
                ? `http://localhost:8000${data.annotated_image_url}`
                : null
            );
          } catch (e) {
            console.error("Polling error:", e);
          } finally {
            setIsProcessing(false);
            setTimeout(pollFrame, 5000);
          }
        },
        "image/jpeg",
        0.7
      );
    };

    pollFrame(); // start loop once

    return () => {
      // cleanup: stop webcam stream
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  return (
    <div>
      {/* Hidden video used for snapshot capture */}
      <video
        ref={videoRef}
        style={{ display: "none" }}
        autoPlay
        muted
        playsInline
      />

      <nav
        style={{
          padding: 12,
          borderBottom: "1px solid #ddd",
          display: "flex",
          gap: 12,
        }}
      >
        <Link to="/">Camera</Link>
        <Link to="/upload">Upload Ads</Link>
        <Link to="/display">Ad Display</Link>
      </nav>

      <div style={{ padding: 16 }}>
        <Routes>
          <Route
            path="/"
            element={
              <CameraPage
                latestUrl={latestUrl}
                faces={faces}
                isProcessing={isProcessing}
              />
            }
          />
          <Route path="/upload" element={<UploadAdsPage />} />
          <Route path="/display" element={<AdDisplayPage />} />
        </Routes>
      </div>
    </div>
  );
}
