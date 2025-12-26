import React from 'react';
import { Link } from 'react-router-dom';

const LandingPage = () => {
  return (
    <div className="flex flex-col min-h-screen relative overflow-hidden bg-background">
      {/* Immersive Background Blobs */}
      <div className="fixed top-[-10%] right-[-10%] w-[300px] h-[300px] rounded-full bg-primary/10 blur-[100px] pointer-events-none"></div>
      <div className="fixed bottom-[-5%] left-[-10%] w-[400px] h-[400px] rounded-full bg-secondary/10 blur-[120px] pointer-events-none"></div>
      
      <main className="flex-grow flex flex-col items-center justify-between px-10 py-16 relative z-10 w-full max-w-sm mx-auto">
        {/* Top Section: Branding */}
        <div className="flex flex-col items-center space-y-6 mt-12 w-full">
          {/* App Logo Component */}
          <div className="relative flex items-center justify-center w-[80px] h-[80px] rounded-full lavender-gradient shadow-[0_0_40px_rgba(168,140,251,0.25)] animate-zoomInOut">
            <span className="material-symbols-outlined text-on-secondary text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>shield</span>
            {/* Heartbeat line visual placeholder */}
            <div className="absolute bottom-4 w-10 h-3 opacity-60">
              <svg fill="none" viewBox="0 0 40 12" xmlns="http://www.w3.org/2000/svg">
                <path d="M0 6H8L12 2L16 10L20 6H40" stroke="white" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
              </svg>
            </div>
          </div>
          <div className="text-center space-y-2">
            <h1 className="font-headline text-4xl font-extrabold tracking-tight text-on-surface">Angel Rakshak</h1>
            <p className="font-body text-on-surface-variant text-base">Your safety, verified</p>
          </div>
        </div>

        {/* Middle Section: Feature Pills (Stacked) */}
        <div className="w-full space-y-4 pt-12 mt-12">
          {/* Feature 1 */}
          <div className="glass-card rounded-lg p-5 flex items-center space-x-4">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-secondary/20">
              <span className="material-symbols-outlined text-secondary">shield</span>
            </div>
            <span className="font-headline font-semibold text-on-surface text-lg">Route Protection</span>
          </div>
          {/* Feature 2 */}
          <div className="glass-card rounded-lg p-5 flex items-center space-x-4">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-secondary/20">
              <span className="material-symbols-outlined text-secondary">video_camera_front</span>
            </div>
            <span className="font-headline font-semibold text-on-surface text-lg">Live Evidence</span>
          </div>
          {/* Feature 3 */}
          <div className="glass-card rounded-lg p-5 flex items-center space-x-4">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-secondary/20">
              <span className="material-symbols-outlined text-secondary">lock</span>
            </div>
            <span className="font-headline font-semibold text-on-surface text-lg">Encrypted Storage</span>
          </div>
        </div>

        {/* Bottom Section: CTAs and Footer */}
        <div className="w-full flex flex-col items-center space-y-8 mt-auto pt-16">
          {/* Get Started Button */}
          <Link to="/signUp" className="w-full flex items-center justify-center py-5 signature-gradient rounded-xl shadow-[0_12px_24px_rgba(255,141,138,0.2)] active:scale-95 hover:opacity-90 transition-all duration-200">
            <span className="font-headline font-bold text-on-primary-fixed text-lg">Get Started</span>
          </Link>
          {/* Footer Text */}
          <p className="font-body text-[10px] tracking-widest uppercase text-outline font-medium">
            Your data stays yours. Always.
          </p>
        </div>
      </main>

      {/* Visual Texture Layer (Optional Noise or Grid) */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03]" style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuCKLzua9rmzg0ojjIlPOxwT33tnbQtxPOROjPopoVkhFf27iESkI2XjEFPD4HH3OjY80zCXx1M7x1VuubK9kviUpolsNUFXY_mEJeKgmZTJQYW6nMD9fgJ8VQna0zQezML7Q1dvY7Ue2urbRx7CnF4k1KEfAsrNHdeCae0Qzfkf2a9VrDHNqDx0s3NGj7D7wj1l3in83czWlPRjRAZcQCj62tAIIvGoRHgrQrN_NGRe9Dq4zD9cLnfx5reIypGOlZDCmSd9DE06hON1')" }}></div>
    </div>
  );
}

export default LandingPage;
