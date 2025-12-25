import React from "react";
import { useNavigate } from "react-router-dom";

const NavBar = () => {
  const navigate = useNavigate();

  const handleBackClick = () => {
    navigate(-1); // Navigate to the previous page
  };

  return (
    <nav className="fixed top-0 left-0 z-50 w-full bg-white border-b border-[#E2E8F0] p-4 shadow-sm">
      <div className="flex items-center">
        {/* Back Button */}
        <button
          onClick={handleBackClick}
          className="text-[#1E293B] text-base font-medium hover:bg-[#F1F5F9] p-2 rounded-lg flex items-center gap-1 focus:outline-none transition-colors"
        >
          ← Back
        </button>
      </div>
    </nav>
  );
};

export default NavBar;
