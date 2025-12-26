import React from "react";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";

const NavBar = ({ title }) => {
  const navigate = useNavigate();

  const handleBackClick = () => {
    navigate(-1);
  };

  return (
    <nav className="fixed top-0 left-0 z-50 w-full bg-white border-b border-[#E2E8F0] shadow-sm">
      <div className="flex items-center px-4 py-3">
        <button
          onClick={handleBackClick}
          className="text-[#1E293B] p-2 -ml-2 rounded-lg hover:bg-[#F1F5F9] transition-colors"
          aria-label="Go back"
        >
          <FiArrowLeft size={20} />
        </button>
        {title && (
          <h1 className="ml-2 text-base font-semibold text-[#1E293B]">{title}</h1>
        )}
      </div>
    </nav>
  );
};

export default NavBar;
