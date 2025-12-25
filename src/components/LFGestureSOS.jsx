import { useNavigate } from "react-router-dom";
import SOS from "../assets/SOS.png"

function LFGestureSOS() {
  const navigate = useNavigate();

  const handleSkip = () => {
    navigate("/accountPage");
  };

  const handleNext = () => {
    navigate("/live-location");
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] flex flex-col items-center justify-center text-center p-6 relative overflow-hidden">
      {/* Image */}
      <img
        src={SOS}
        alt="Gesture SOS"
        className="w-56 h-56 mb-8 rounded-2xl object-contain"
      />

      {/* Title */}
      <h2 className="text-2xl font-bold text-[#1E293B] mb-3">
        Gesture-Based SOS Activation
      </h2>

      {/* Description */}
      <p className="text-sm text-[#64748B] mb-8 px-4 leading-relaxed">
        Activate emergency alerts quickly using simple hand gestures, ensuring immediate assistance when you need it most.
      </p>

      {/* Buttons */}
      <div className="w-full px-6 flex justify-between fixed bottom-8 left-0 right-0 max-w-md mx-auto">
        <button
          onClick={handleSkip}
          className="text-[#64748B] font-medium text-sm py-2.5 px-6"
        >
          Skip
        </button>
        <button
          onClick={handleNext}
          className="bg-[#6C3CE1] text-white py-2.5 px-8 rounded-xl font-medium text-sm shadow-sm"
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default LFGestureSOS;
