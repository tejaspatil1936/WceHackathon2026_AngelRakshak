import React, { useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';

const BottomNavBar = () => {
  const location = useLocation();
  const currentPath = location.pathname;
  const audioRef = useRef(null);

  const handleAlertClick = (e) => {
    e.preventDefault();
    if (!audioRef.current) {
      audioRef.current = new Audio('/alert.mpeg');
    }
    // Rewind and play
    audioRef.current.currentTime = 0;
    audioRef.current.play().catch(err => console.error("Audio play failed:", err));
  };

  const navItems = [
    {
      name: 'Home',
      path: '/homeMain',
      icon: 'shield',
      iconFilled: true,
    },
    {
      name: 'Contacts',
      path: '/addContacts',
      icon: 'group',
      iconFilled: false,
    },
    {
      name: 'Alert',
      path: '#', // No navigation, just action
      icon: 'notifications_active',
      iconFilled: true,
      isAction: true,
    },
    {
      name: 'Journey',
      path: '/locationSharing',
      icon: 'navigation',
      iconFilled: false,
    },
    {
      name: 'History',
      path: '/recording-history',
      icon: 'history',
      iconFilled: false,
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-6 pb-6 pt-2 bg-[#0E0E13]/80 backdrop-blur-2xl h-[88px] rounded-t-[3rem] shadow-[0_-8px_40px_rgba(255,141,138,0.06)] border-t border-white/5">
      {navItems.map((item) => {
        const isActive = currentPath === item.path && !item.isAction;
        
        if (item.isAction) {
          // Special styling for the Alert Action Button
          return (
            <button 
              key={item.name}
              onClick={handleAlertClick}
              className="flex flex-col items-center justify-center text-[#ff4b4b] hover:text-[#ff0000] transition-all active:scale-90 duration-300 relative group"
            >
              {/* Pulsing background effect for alert button */}
              <div className="absolute inset-0 bg-red-500/20 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <span className="material-symbols-outlined text-[28px] mb-0.5 drop-shadow-[0_0_8px_rgba(255,75,75,0.5)]" style={{ fontVariationSettings: "'FILL' 1" }}>
                {item.icon}
              </span>
              <span className="font-headline text-[10px] font-bold tracking-wide uppercase drop-shadow-[0_0_5px_rgba(255,75,75,0.5)]">{item.name}</span>
            </button>
          );
        }

        if (isActive) {
          return (
            <Link 
              key={item.name}
              to={item.path} 
              className="flex flex-col items-center justify-center text-[#F9F5FD] bg-gradient-to-br from-[#FF8D8A] to-[#FF794B] rounded-full px-6 py-2 shadow-[0_0_20px_rgba(255,141,138,0.3)] translate-y-[-2px] transition-transform duration-300"
            >
              <span 
                className="material-symbols-outlined text-xl mb-0.5" 
                style={{ fontVariationSettings: item.iconFilled ? "'FILL' 1" : "'FILL' 0" }}
              >
                {item.icon}
              </span>
              <span className="font-headline text-[10px] font-semibold tracking-wide uppercase">{item.name}</span>
            </Link>
          );
        }

        return (
          <Link 
            key={item.name}
            to={item.path} 
            className="flex flex-col items-center justify-center text-[#ACAAB1] opacity-50 hover:text-[#F9F5FD] hover:opacity-100 transition-all active:scale-95 duration-300"
          >
            <span className="material-symbols-outlined text-2xl mb-0.5">{item.icon}</span>
            <span className="font-headline text-[10px] font-semibold tracking-wide uppercase">{item.name}</span>
          </Link>
        );
      })}
    </nav>
  );
};

export default BottomNavBar;
