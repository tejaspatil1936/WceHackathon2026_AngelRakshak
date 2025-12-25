import { useState, useEffect } from "react";
import { Trash, Download } from "lucide-react";
import "tailwindcss/tailwind.css";
import NavBar from "./Navbar";

export default function RecordingHistory() {
  const [recordings, setRecordings] = useState([]);

  // Fetch recordings from localStorage on component mount
  useEffect(() => {
    try {
      const savedRecordings = JSON.parse(localStorage.getItem("recordingHistory")) || [];
      setRecordings(savedRecordings);
    } catch (error) {
      console.error("Error fetching recordings from localStorage:", error);
    }
  }, []);

  // Handle deleting a recording
  const handleDelete = (index) => {
    const updatedRecordings = recordings.filter((_, i) => i !== index);
    setRecordings(updatedRecordings);
    localStorage.setItem("recordingHistory", JSON.stringify(updatedRecordings));
  };

  // Handle downloading a recording
  const handleDownload = (blobUrl, name) => {
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = name;
    a.click();
  };

  return (
    <div>
      <NavBar />
      <div className="min-h-screen bg-[#F8FAFC] pt-20 p-5">
        <div className="max-w-lg mx-auto">
          <h1 className="text-2xl font-bold text-[#1E293B] mb-6">Recording History</h1>

          {recordings.length > 0 ? (
            <div className="space-y-4">
              {recordings.map((recording, index) => (
                <div
                  key={recording.id || index}
                  className="bg-white rounded-xl border border-[#E2E8F0] p-4 shadow-sm"
                >
                  <video
                    src={recording.blobUrl}
                    controls
                    className="w-full h-48 rounded-lg mb-4 object-cover bg-black"
                    alt={`Recording ${index + 1}`}
                  >
                    Your browser does not support video playback.
                  </video>
                  <div className="flex justify-between items-center">
                    <button
                      onClick={() => handleDownload(recording.blobUrl, `recording-${index + 1}.webm`)}
                      className="text-[#6C3CE1] hover:text-[#5B31C7] flex items-center text-sm font-medium transition-colors"
                      aria-label={`Download Recording ${index + 1}`}
                    >
                      <Download className="w-4 h-4 mr-1" /> Download
                    </button>
                    <button
                      onClick={() => handleDelete(index)}
                      className="text-[#EF4444] hover:text-[#DC2626] flex items-center text-sm font-medium transition-colors"
                      aria-label={`Delete Recording ${index + 1}`}
                    >
                      <Trash className="w-4 h-4 mr-1" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center mt-12">
              <p className="text-[#64748B] text-sm">No recordings found.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
