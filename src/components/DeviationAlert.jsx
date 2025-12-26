import React from 'react';
import { useNavigate } from 'react-router-dom';

const DeviationAlert = () => {
  const navigate = useNavigate();

  return (
    <main className="bg-surface text-on-surface font-body antialiased relative min-h-screen w-full flex items-center justify-center p-6 overflow-hidden">
      {/* Background Organic Shape */}
      <div className="absolute -top-20 -right-20 w-96 h-96 bg-tertiary/10 rounded-full blur-[120px]"></div>
      <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-primary/10 rounded-full blur-[120px]"></div>
      
      {/* Full Screen Overlay Foundation */}
      <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-0"></div>

      {/* Content Container */}
      <div className="relative z-10 w-full max-w-md flex flex-col items-center text-center space-y-10 animate-zoomInOut">
        
        {/* Warning Header Cluster */}
        <div className="flex flex-col items-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-tertiary/20 flex items-center justify-center glow-warning border border-tertiary/30">
            <span className="material-symbols-outlined text-tertiary text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>warning</span>
          </div>
          <div className="space-y-3">
            <h1 className="font-headline text-3xl font-extrabold tracking-tight text-on-surface">
              You've left your route
            </h1>
            <p className="font-body text-on-surface-variant text-base">
              You're 150m away from your expected path
            </p>
          </div>
        </div>

        {/* Countdown Ring */}
        <div className="relative w-40 h-40 flex items-center justify-center">
          <svg className="countdown-ring w-32 h-32">
            <circle className="text-surface-container-highest" cx="64" cy="64" fill="transparent" r="58" stroke="currentColor" strokeWidth="8"></circle>
            <circle cx="64" cy="64" fill="transparent" r="58" stroke="url(#gradient)" strokeDasharray="364.4" strokeDashoffset="91" strokeLinecap="round" strokeWidth="8"></circle>
            <defs>
              <linearGradient id="gradient" x1="0%" x2="100%" y1="0%" y2="100%">
                <stop offset="0%" style={{ stopColor: "var(--tw-tertiary-container)" }}></stop>
                <stop offset="100%" style={{ stopColor: "var(--tw-primary)" }}></stop>
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-headline text-4xl font-black text-on-surface">0:27</span>
            <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-on-surface-variant opacity-60">Seconds</span>
          </div>
        </div>

        {/* Action Cluster */}
        <div className="w-full flex flex-col space-y-4 px-4">
          <button className="w-full py-5 px-8 rounded-full bg-gradient-to-br from-primary to-tertiary flex items-center justify-center space-x-3 shadow-2xl shadow-primary/20 hover:opacity-90 active:scale-95 transition-transform duration-200">
            <span className="material-symbols-outlined text-black font-bold" style={{ fontVariationSettings: "'FILL' 1" }}>emergency_home</span>
            <span className="text-black font-headline font-bold text-lg">I need help</span>
          </button>
          
          <button 
            onClick={() => navigate('/locationSharing')}
            className="w-full py-5 px-8 rounded-full border-2 border-primary/20 bg-surface-container/40 backdrop-blur-sm flex items-center justify-center space-x-3 hover:bg-surface-container/60 active:scale-95 transition-all duration-200"
          >
            <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 0" }}>edit_road</span>
            <span className="text-primary font-headline font-bold text-lg">I changed my route</span>
          </button>
        </div>

        {/* Subtle Status Bar */}
        <div className="pt-8 opacity-40">
          <div className="flex items-center space-x-2 text-xs font-medium text-on-surface-variant">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
            <span>AI Monitoring Active • Live Location Sharing</span>
          </div>
        </div>
      </div>

      {/* High-End Editorial Map Preview */}
      <div className="absolute inset-0 z-[-1] opacity-20 scale-110 grayscale brightness-50">
        <img 
          alt="Abstract dark city map with navigation path" 
          className="w-full h-full object-cover" 
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuB9Zjnu-MeRVI4fkpJp3p0--xwZf6qXYabcDAd0I71OO4b9AuPHEFumCHNUuYG0RH8bpHfYdVXFTeP1FIfGxv9-_XQiENuZgJg7kBjMf16RYvtr3x6L8W7e2Mj_DLvfxtQ96USIIT4yvdQABpp-i-YGaopVwIAUllBQrpBWgOBmnCmrrtoYoNwv066Wr4Xe_m5OZcJii4kl9gaDPa5m1LEoGwlzqofg1nhGHdWqNWdXIP4YKfOvH1tWfz7l4SFvPNR2AkBunDxYmnIq"
        />
      </div>
      
      {/* Modal Background Blur Fallback for Edge Cases */}
      <div className="fixed inset-0 pointer-events-none border-[1.5rem] border-black/10 z-50 rounded-xl"></div>
    </main>
  );
};

export default DeviationAlert;
