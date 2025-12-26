import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { auth } from "../firebase";
import { signOut } from "firebase/auth";

const SettingSection = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState(true);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      localStorage.clear();
      navigate('/splash-screen');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const settingItems = [
    {
      icon: 'person',
      title: 'Profile Settings',
      desc: 'Manage your personal profile information',
      action: () => navigate('/profile'),
    },
    {
      icon: 'group',
      title: 'Emergency Contacts',
      desc: 'Manage your trusted safety circle',
      action: () => navigate('/addContacts'),
    },
    {
      icon: 'call',
      title: 'Helplines',
      desc: 'View emergency helpline numbers',
      action: () => navigate('/helpline'),
    },
    {
      icon: 'help',
      title: 'Help & Support',
      desc: 'FAQs and support information',
      action: () => navigate('/helpSection'),
    },
  ];

  return (
    <div className="min-h-screen bg-background text-on-surface font-body">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-white/5 px-6 py-5 flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full bg-surface-container-highest/50 flex items-center justify-center active:scale-95 transition-transform">
          <span className="material-symbols-outlined text-on-surface">arrow_back</span>
        </button>
        <h1 className="font-headline text-2xl font-bold tracking-tight">Settings</h1>
      </header>

      <main className="px-6 py-6 max-w-lg mx-auto space-y-3">
        {/* Setting Items */}
        {settingItems.map((item, i) => (
          <button
            key={i}
            onClick={item.action}
            className="w-full glass-card rounded-lg p-5 flex items-center gap-4 hover:bg-white/5 transition-colors text-left"
          >
            <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center flex-shrink-0">
              <span className="material-symbols-outlined text-secondary">{item.icon}</span>
            </div>
            <div>
              <h3 className="font-headline font-semibold text-on-surface text-sm">{item.title}</h3>
              <p className="text-on-surface-variant text-xs mt-0.5">{item.desc}</p>
            </div>
            <span className="material-symbols-outlined text-outline ml-auto">chevron_right</span>
          </button>
        ))}

        {/* Notifications Toggle */}
        <div className="glass-card rounded-lg p-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center">
              <span className="material-symbols-outlined text-secondary">notifications</span>
            </div>
            <div>
              <h3 className="font-headline font-semibold text-on-surface text-sm">Notifications</h3>
              <p className="text-on-surface-variant text-xs mt-0.5">Enable push notifications</p>
            </div>
          </div>
          <button
            onClick={() => setNotifications(!notifications)}
            className={`relative w-12 h-7 rounded-full transition-colors ${notifications ? 'bg-secondary' : 'bg-surface-container-highest'}`}
          >
            <div className={`absolute top-0.5 w-6 h-6 bg-white rounded-full shadow transition-transform ${notifications ? 'translate-x-5' : 'translate-x-0.5'}`}></div>
          </button>
        </div>

        {/* App Info */}
        <div className="glass-card rounded-lg p-5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center">
            <span className="material-symbols-outlined text-on-surface-variant">info</span>
          </div>
          <div>
            <h3 className="font-headline font-semibold text-on-surface text-sm">Angel Rakshak</h3>
            <p className="text-on-surface-variant text-xs mt-0.5">Version 1.0.0</p>
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="w-full glass-card rounded-lg p-5 flex items-center gap-4 hover:bg-error/5 transition-colors mt-6 border border-error/10"
        >
          <div className="w-10 h-10 rounded-full bg-error/10 flex items-center justify-center">
            <span className="material-symbols-outlined text-error">logout</span>
          </div>
          <span className="font-headline font-semibold text-error text-sm">Sign Out</span>
        </button>
      </main>
    </div>
  );
};

export default SettingSection;
