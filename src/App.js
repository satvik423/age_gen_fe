import { Activity, Camera, Monitor, Plus, Trash2, Upload } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";

// Main App Component
export default function App() {
  const [activeTab, setActiveTab] = useState("camera");
  const videoRef = useRef(null);
  const [latestUrl, setLatestUrl] = useState(null);
  const [faces, setFaces] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    navigator.mediaDevices
      .getUserMedia({ video: true })
      .then((stream) => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      })
      .catch((err) => console.error("getUserMedia error:", err));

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

    pollFrame();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <video
        ref={videoRef}
        style={{ display: "none" }}
        autoPlay
        muted
        playsInline
      />

      {/* Header */}
      <header className="bg-slate-900/50 backdrop-blur-lg border-b border-slate-700/50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">SmartAds</h1>
                <p className="text-sm text-slate-400">
                  AI-Powered Ad Targeting
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <div className="px-3 py-1.5 bg-green-500/20 border border-green-500/50 rounded-full">
                <span className="text-xs text-green-400 font-medium">Live</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-slate-900/30 backdrop-blur-sm border-b border-slate-700/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex space-x-1">
            {[
              { id: "camera", label: "Detection", icon: Camera },
              { id: "upload", label: "Manage Ads", icon: Upload },
              { id: "display", label: "Display", icon: Monitor },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-6 py-4 transition-all duration-200 ${
                  activeTab === tab.id
                    ? "text-blue-400 border-b-2 border-blue-400 bg-slate-800/50"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/30"
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span className="font-medium">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {activeTab === "camera" && (
          <CameraPage
            latestUrl={latestUrl}
            faces={faces}
            isProcessing={isProcessing}
          />
        )}
        {activeTab === "upload" && <UploadAdsPage />}
        {activeTab === "display" && <AdDisplayPage />}
      </main>
    </div>
  );
}

// Camera Page Component
function CameraPage({ latestUrl, faces, isProcessing }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">Face Detection</h2>
          <p className="text-slate-400">Real-time age and gender analysis</p>
        </div>
        <div className="flex items-center space-x-3 px-4 py-2 bg-slate-800/50 rounded-lg border border-slate-700/50">
          <div
            className={`w-2 h-2 rounded-full ${
              isProcessing ? "bg-yellow-400 animate-pulse" : "bg-green-400"
            }`}
          />
          <span className="text-sm text-slate-300">
            {isProcessing ? "Processing..." : "Ready"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Video Feed */}
        <div className="lg:col-span-2">
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700/50 p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Live Feed</h3>
            <div className="bg-slate-900/50 rounded-lg overflow-hidden">
              {latestUrl ? (
                <img
                  src={latestUrl}
                  alt="annotated"
                  className="w-full h-auto"
                />
              ) : (
                <div className="aspect-video flex items-center justify-center">
                  <div className="text-center">
                    <Camera className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                    <p className="text-slate-500">Waiting for detection...</p>
                  </div>
                </div>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-3">
              Updates every 5 seconds
            </p>
          </div>
        </div>

        {/* Detection Results */}
        <div className="space-y-6">
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700/50 p-6">
            <h3 className="text-lg font-semibold text-white mb-4">
              Detected Faces
            </h3>
            <div className="space-y-3">
              {faces.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-slate-700/30 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Activity className="w-8 h-8 text-slate-600" />
                  </div>
                  <p className="text-slate-500 text-sm">No faces detected</p>
                </div>
              ) : (
                faces.map((f, i) => (
                  <div
                    key={i}
                    className="bg-slate-900/50 rounded-lg p-4 border border-slate-700/30 hover:border-slate-600/50 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-semibold text-slate-400">
                        Face #{i + 1}
                      </span>
                      <div className="w-2 h-2 bg-green-400 rounded-full" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Age</p>
                        <p className="text-lg font-bold text-blue-400">
                          {f.age}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Gender</p>
                        <p className="text-lg font-bold text-purple-400 capitalize">
                          {f.gender}
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-slate-700/30">
                      <p className="text-xs text-slate-600">
                        Position: ({f.x}, {f.y}) | Size: {f.w}×{f.h}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Upload Ads Page Component
function UploadAdsPage() {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [ageMin, setAgeMin] = useState(18);
  const [ageMax, setAgeMax] = useState(35);
  const [gender, setGender] = useState("both");
  const [ads, setAds] = useState([]);
  const [preview, setPreview] = useState(null);

  const fetchAds = async () => {
    const res = await fetch("http://localhost:8000/ads");
    const data = await res.json();
    setAds(data);
  };

  useEffect(() => {
    fetchAds();
  }, []);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    if (selectedFile) {
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return alert("Please choose a file");
    const form = new FormData();
    form.append("file", file);
    form.append("title", title);
    form.append("age_min", ageMin);
    form.append("age_max", ageMax);
    form.append("gender_target", gender);

    const res = await fetch("http://localhost:8000/ads/upload", {
      method: "POST",
      body: form,
    });
    if (res.ok) {
      alert("Ad uploaded successfully!");
      setTitle("");
      setFile(null);
      setPreview(null);
      fetchAds();
    } else {
      const txt = await res.text();
      alert("Upload failed: " + txt);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this ad?")) return;
    const res = await fetch(`http://localhost:8000/ads/${id}`, {
      method: "DELETE",
    });
    if (res.ok) fetchAds();
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-white mb-2">Manage Ads</h2>
        <p className="text-slate-400">
          Upload and configure targeted advertisements
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload Form */}
        <div className="lg:col-span-1">
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700/50 p-6">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
              <Plus className="w-5 h-5 mr-2" />
              Upload New Ad
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Ad Title
                </label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-900/50 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter ad title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Upload Image
                </label>
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                    id="file-upload"
                  />
                  <label
                    htmlFor="file-upload"
                    className="flex items-center justify-center w-full px-4 py-3 bg-slate-900/50 border-2 border-dashed border-slate-700 rounded-lg cursor-pointer hover:border-blue-500 transition-colors"
                  >
                    <Upload className="w-5 h-5 text-slate-400 mr-2" />
                    <span className="text-sm text-slate-400">
                      {file ? file.name : "Choose file"}
                    </span>
                  </label>
                </div>
                {preview && (
                  <div className="mt-3 rounded-lg overflow-hidden">
                    <img
                      src={preview}
                      alt="Preview"
                      className="w-full h-auto"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Min Age
                  </label>
                  <input
                    type="number"
                    value={ageMin}
                    onChange={(e) => setAgeMin(Number(e.target.value))}
                    className="w-full px-4 py-2 bg-slate-900/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Max Age
                  </label>
                  <input
                    type="number"
                    value={ageMax}
                    onChange={(e) => setAgeMax(Number(e.target.value))}
                    className="w-full px-4 py-2 bg-slate-900/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Target Gender
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-900/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="both">Both</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>

              <button
                onClick={handleUpload}
                className="w-full px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200"
              >
                Upload Ad
              </button>
            </div>
          </div>
        </div>

        {/* Existing Ads */}
        <div className="lg:col-span-2">
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700/50 p-6">
            <h3 className="text-lg font-semibold text-white mb-4">
              Active Ads ({ads.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ads.map((a) => (
                <div
                  key={a.id}
                  className="bg-slate-900/50 rounded-lg border border-slate-700/30 overflow-hidden hover:border-slate-600/50 transition-all group"
                >
                  <div className="aspect-video bg-slate-800 overflow-hidden">
                    <img
                      src={`http://localhost:8000${a.asset_url}`}
                      alt={a.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4">
                    <h4 className="font-semibold text-white mb-2">{a.title}</h4>
                    <div className="flex items-center space-x-4 text-xs text-slate-400 mb-3">
                      <span className="flex items-center">
                        Age: {a.age_min}-{a.age_max}
                      </span>
                      <span className="flex items-center capitalize">
                        {a.gender_target}
                      </span>
                    </div>
                    <button
                      onClick={() => handleDelete(a.id)}
                      className="w-full flex items-center justify-center space-x-2 px-3 py-2 bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg hover:bg-red-500/20 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Ad Display Page Component
function AdDisplayPage() {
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
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-white mb-2">Live Ad Display</h2>
        <p className="text-slate-400">
          Showing targeted advertisements in real-time
        </p>
      </div>

      <div className="max-w-5xl mx-auto">
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700/50 p-8">
          <div className="aspect-video bg-slate-900/50 rounded-lg overflow-hidden flex items-center justify-center">
            {currentAd ? (
              <div className="w-full h-full flex flex-col items-center justify-center p-8">
                <img
                  src={`http://localhost:8000${currentAd.asset_url}`}
                  alt={currentAd.title}
                  className="max-w-full max-h-full object-contain rounded-lg"
                />
                <div className="mt-6 text-center">
                  <h3 className="text-2xl font-bold text-white">
                    {currentAd.title}
                  </h3>
                </div>
              </div>
            ) : (
              <div className="text-center">
                <Monitor className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                <p className="text-slate-500 text-lg">Waiting for ad...</p>
                <p className="text-slate-600 text-sm mt-2">
                  Ads will appear based on detected audience
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
