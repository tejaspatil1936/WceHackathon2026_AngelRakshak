import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAuth, signOut } from 'firebase/auth';
import { FaUser, FaPhoneAlt, FaHistory, FaShieldAlt, FaLifeRing, FaCog, FaSignOutAlt, FaBars } from 'react-icons/fa';

const SidebarWithNavbar = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const auth = getAuth();

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/accountPage');
    } catch (error) {
      console.error('Error logging out: ', error);
    }
  };

  const handleNavigate = (route) => {
    navigate(route);
    setIsSidebarOpen(false);
  };

  return (
    <div className="relative">
      {/* Navbar */}
      <div className="bg-white border-b border-[#E2E8F0] p-4 flex justify-between items-center fixed top-0 left-0 w-full z-50">
        <div className="text-xl font-bold text-[#1E293B]">
          Angel Rakshak
        </div>

        <div
          className="text-2xl cursor-pointer text-[#1E293B] p-2 rounded-lg hover:bg-[#F1F5F9] transition-colors"
          onClick={toggleSidebar}
        >
          <FaBars />
        </div>
      </div>

      {/* Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-40"
          onClick={toggleSidebar}
        ></div>
      )}

      {/* Sidebar */}
      <div
        className={`fixed top-0 right-0 w-72 h-full bg-[#1E293B] text-white transform ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'
          } transition-transform duration-300 ease-out z-50 shadow-2xl`}
      >
        <div className="flex justify-end p-4">
          <button onClick={toggleSidebar} className="text-white/70 hover:text-white text-2xl">
            &times;
          </button>
        </div>
        <ul className="space-y-1 px-4 mt-4">
          <li
            className="flex items-center space-x-3 cursor-pointer hover:bg-white/10 p-3.5 rounded-xl transition-colors"
            onClick={() => handleNavigate('/profile')}
          >
            <FaUser className="text-white/60" />
            <span className="text-white/90 font-normal text-sm">Profile</span>
          </li>
          <li
            className="flex items-center space-x-3 cursor-pointer hover:bg-white/10 p-3.5 rounded-xl transition-colors"
            onClick={() => handleNavigate('/addContacts')}
          >
            <FaPhoneAlt className="text-white/60" />
            <span className="text-white/90 font-normal text-sm">My Trusted Contacts</span>
          </li>
          <li
            className="flex items-center space-x-3 cursor-pointer hover:bg-white/10 p-3.5 rounded-xl transition-colors"
            onClick={() => handleNavigate('/recording-history')}
          >
            <FaHistory className="text-white/60" />
            <span className="text-white/90 font-normal text-sm">Recording History</span>
          </li>
          <li
            className="flex items-center space-x-3 cursor-pointer hover:bg-white/10 p-3.5 rounded-xl transition-colors"
            onClick={() => handleNavigate('/safety-tips')}
          >
            <FaShieldAlt className="text-white/60" />
            <span className="text-white/90 font-normal text-sm">Safety Tips</span>
          </li>
          <li
            className="flex items-center space-x-3 cursor-pointer hover:bg-white/10 p-3.5 rounded-xl transition-colors"
            onClick={() => handleNavigate('/helpSection')}
          >
            <FaLifeRing className="text-white/60" />
            <span className="text-white/90 font-normal text-sm">Help</span>
          </li>
          <li
            className="flex items-center space-x-3 cursor-pointer hover:bg-white/10 p-3.5 rounded-xl transition-colors"
            onClick={() => handleNavigate('/settingSection')}
          >
            <FaCog className="text-white/60" />
            <span className="text-white/90 font-normal text-sm">Settings</span>
          </li>
        </ul>
        <div className="absolute bottom-0 w-full p-6 mt-4 border-t border-white/10 pt-4">
          <button
            onClick={handleLogout}
            className="w-full px-4 py-3.5 bg-[#EF4444] hover:bg-[#DC2626] text-white rounded-xl focus:outline-none transition-colors font-medium text-sm"
          >
            <FaSignOutAlt className="inline-block mr-2" />
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default SidebarWithNavbar;
