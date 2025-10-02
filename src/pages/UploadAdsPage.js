import React, { useEffect, useState } from "react";

export default function UploadAdsPage() {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [ageMin, setAgeMin] = useState(18);
  const [ageMax, setAgeMax] = useState(35);
  const [gender, setGender] = useState("both");
  const [ads, setAds] = useState([]);

  const fetchAds = async () => {
    const res = await fetch("http://localhost:8000/ads");
    const data = await res.json();
    setAds(data);
  };

  useEffect(() => {
    fetchAds();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return alert("choose file");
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
      alert("Uploaded");
      setTitle("");
      setFile(null);
      fetchAds();
    } else {
      const txt = await res.text();
      alert("Upload failed: " + txt);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete ad?")) return;
    const res = await fetch(`http://localhost:8000/ads/${id}`, {
      method: "DELETE",
    });
    if (res.ok) fetchAds();
  };

  return (
    <div>
      <h2>Upload Ad</h2>
      <form onSubmit={handleUpload}>
        <div>
          <label>Title</label>
          <br />
          <input value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <label>File</label>
          <br />
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files[0])}
          />
        </div>
        <div>
          <label>Age min</label>
          <br />
          <input
            type="number"
            value={ageMin}
            onChange={(e) => setAgeMin(Number(e.target.value))}
          />
        </div>
        <div>
          <label>Age max</label>
          <br />
          <input
            type="number"
            value={ageMax}
            onChange={(e) => setAgeMax(Number(e.target.value))}
          />
        </div>
        <div>
          <label>Gender target</label>
          <br />
          <select value={gender} onChange={(e) => setGender(e.target.value)}>
            <option value="both">Both</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </div>
        <div style={{ marginTop: 8 }}>
          <button type="submit">Upload</button>
        </div>
      </form>

      <h3 style={{ marginTop: 24 }}>Existing Ads</h3>
      <div>
        {ads.map((a) => (
          <div
            key={a.id}
            style={{
              display: "flex",
              gap: 12,
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <img
              src={`http://localhost:8000${a.asset_url}`}
              alt={a.title}
              style={{ width: 120 }}
            />
            <div>
              <div>
                <strong>{a.title}</strong>
              </div>
              <div>
                {a.age_min} - {a.age_max} | {a.gender_target}
              </div>
              <div>
                <button onClick={() => handleDelete(a.id)}>Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
