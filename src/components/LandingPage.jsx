import { useNavigate } from "react-router-dom";
import logo from "../assets/logo.png"

function LandingPage() {
  const navigate = useNavigate();

  const handleNext = () => {
    navigate("/gesture-sos"); // Navigate to the next page (GestureSOS)
  };

  return (
    <div className="flex flex-col h-screen items-center justify-center bg-[#F8FAFC] text-gray-900 relative overflow-hidden">
      {/* Content Container */}
      <div className="relative z-10 flex flex-col items-center justify-center px-6">
        {/* Logo Section */}
        <div className="flex items-center justify-center mb-8">
          <img
            src={logo}
            alt="Sahayya Logo"
            className="h-36 md:h-44"
          />
        </div>

        {/* Title and Subtitle */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-[#1E293B] tracking-tight mb-4">
            Sahayya
          </h1>
          <p className="text-base text-[#64748B] mt-2">
            Your Safety, Our Priority
          </p>
          <div className="bg-[#6C3CE1] w-12 h-1 rounded-full mx-auto mt-4"></div>
        </div>

        {/* Features Preview */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          <div className="bg-white border border-[#E2E8F0] shadow-sm px-4 py-2 rounded-full text-sm font-medium text-[#1E293B]">
            🚨 Emergency SOS
          </div>
          <div className="bg-white border border-[#E2E8F0] shadow-sm px-4 py-2 rounded-full text-sm font-medium text-[#1E293B]">
            📍 Live Location
          </div>
          <div className="bg-white border border-[#E2E8F0] shadow-sm px-4 py-2 rounded-full text-sm font-medium text-[#1E293B]">
            👥 Trusted Contacts
          </div>
        </div>

        {/* Get Started Button */}
        <div>
          <button
            onClick={handleNext}
            className="bg-[#6C3CE1] hover:bg-[#5B31C7] text-white rounded-xl px-10 py-3.5 text-base font-medium shadow-sm active:scale-95 transition-all duration-200"
          >
            Get Started
          </button>
        </div>

        {/* Subtle Footer */}
        <p className="mt-12 text-xs text-[#94A3B8]">
          Empowering women with technology
        </p>
      </div>
    </div>
  );
}

export default LandingPage;
