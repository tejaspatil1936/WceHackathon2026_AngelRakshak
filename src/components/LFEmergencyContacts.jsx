import { useNavigate } from "react-router-dom";
import EmergencyHelpline from "../assets/EmergencyHelpline.png";

function EmergencyContacts() {
  const navigate = useNavigate();

  const handleSkip = () => {
    navigate("/accountPage");
  };

  const handleNext = () => {
    navigate("/hidden-camera");
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] flex flex-col items-center justify-center text-center p-6 relative">
      {/* Image */}
      <img
        src={EmergencyHelpline}
        alt="Emergency Contacts"
        className="w-56 h-56 mb-8 rounded-2xl object-contain"
      />

      {/* Title */}
      <h2 className="text-2xl font-bold text-[#1E293B] mb-3">
        Emergency Contacts
      </h2>

      {/* Description */}
      <p className="text-sm text-[#64748B] mb-8 px-4 leading-relaxed">
        Access important emergency contacts and helpline numbers at your fingertips.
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

export default EmergencyContacts;
