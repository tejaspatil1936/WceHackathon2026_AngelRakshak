import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import BottomNavBar from "./BottomNavBar";

export default function RecordingHistory() {
  const navigate = useNavigate();
  const [recordings, setRecordings] = useState([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("recordingHistory")) || [];
      setRecordings(saved);
    } catch (error) {
      console.error("Error fetching recordings:", error);
    }
  }, []);

  const handleDelete = (index) => {
    const updated = recordings.filter((_, i) => i !== index);
    setRecordings(updated);
    localStorage.setItem("recordingHistory", JSON.stringify(updated));
  };

  const handleDownload = (blobUrl, name) => {
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = name;
    a.click();
  };

  return (
    <div className="min-h-screen bg-background text-on-surface font-body pb-32">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-white/5 px-6 py-5 flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full bg-surface-container-highest/50 flex items-center justify-center active:scale-95 transition-transform">
          <span className="material-symbols-outlined text-on-surface">arrow_back</span>
        </button>
        <h1 className="font-headline text-2xl font-bold tracking-tight">Recording History</h1>
      </header>

      <main className="px-6 pt-6 max-w-lg mx-auto">
        {recordings.length > 0 ? (
          <div className="space-y-4">
            {recordings.map((recording, index) => (
              <div key={recording.id || index} className="glass-card rounded-lg overflow-hidden">
                <video
                  src={recording.blobUrl}
                  controls
                  className="w-full h-48 object-cover bg-surface-container-highest"
                >
                  Your browser does not support video playback.
                </video>
                <div className="p-4 flex justify-between items-center">
                  <button
                    onClick={() => handleDownload(recording.blobUrl, `recording-${index + 1}.webm`)}
                    className="flex items-center gap-2 text-secondary text-sm font-semibold hover:underline"
                  >
                    <span className="material-symbols-outlined text-lg">download</span>
                    Download
                  </button>
                  <button
                    onClick={() => handleDelete(index)}
                    className="flex items-center gap-2 text-error text-sm font-semibold hover:underline"
                  >
                    <span className="material-symbols-outlined text-lg">delete</span>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center pt-20 space-y-4">
            <div className="w-20 h-20 rounded-full bg-surface-container-highest flex items-center justify-center">
              <span className="material-symbols-outlined text-on-surface-variant text-3xl">videocam_off</span>
            </div>
            <p className="text-on-surface-variant text-sm">No recordings found</p>
          </div>
        )}
      </main>

      <BottomNavBar />
    </div>
  );
}
