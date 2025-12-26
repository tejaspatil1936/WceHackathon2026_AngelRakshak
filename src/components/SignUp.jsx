import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth, RecaptchaVerifier, signInWithPhoneNumber } from '../firebase';

const SignUp = () => {
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const recaptchaRef = useRef(null);

  const setupRecaptcha = () => {
    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        size: 'invisible',
        callback: () => {},
        'expired-callback': () => {
          window.recaptchaVerifier = null;
        }
      });
    }
  };

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setError('');
    
    const fullPhone = `+91${phone.replace(/\s/g, '')}`;
    if (phone.replace(/\s/g, '').length < 10) {
      setError('Please enter a valid 10-digit phone number');
      return;
    }

    setLoading(true);
    try {
      setupRecaptcha();
      const appVerifier = window.recaptchaVerifier;
      const confirmation = await signInWithPhoneNumber(auth, fullPhone, appVerifier);
      
      // Store confirmation result for OTP page
      window.confirmationResult = confirmation;
      localStorage.setItem('authPhone', fullPhone);
      navigate('/loginPage');
    } catch (err) {
      console.error('OTP Error:', err);
      setError(err.message || 'Failed to send OTP. Please try again.');
      // Reset recaptcha on error
      window.recaptchaVerifier = null;
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-background text-on-surface font-body selection:bg-primary selection:text-on-primary-fixed min-h-screen flex flex-col overflow-x-hidden relative">
      {/* Ambient Background Blobs */}
      <div className="fixed -top-24 -left-24 w-96 h-96 bg-primary/10 rounded-full blur-[100px] -z-10 animate-pulse"></div>
      <div className="fixed top-1/2 -right-24 w-80 h-80 bg-secondary/5 rounded-full blur-[80px] -z-10 animate-pulse"></div>
      
      {/* Recaptcha container (invisible) */}
      <div id="recaptcha-container" ref={recaptchaRef}></div>

      {/* Main Canvas */}
      <main className="flex-1 flex flex-col px-8 pt-12 max-w-lg mx-auto w-full z-10">
        {/* Back Action */}
        <nav className="mb-12">
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center justify-center w-12 h-12 rounded-full bg-surface-container-highest text-on-surface-variant hover:text-on-surface transition-colors active:scale-95"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
        </nav>

        {/* Editorial Header */}
        <section className="mb-14">
          <h1 className="font-headline text-4xl font-extrabold tracking-tight text-on-surface mb-4 leading-tight animate-fadeIn">
            What's your number?
          </h1>
          <p className="text-on-surface-variant text-lg leading-relaxed max-w-[80%] animate-fadeIn" style={{ animationDelay: '0.1s', animationFillMode: 'both' }}>
            We'll send you a verification code to secure your account.
          </p>
        </section>

        {/* Input Section */}
        <form onSubmit={handleSendOTP} className="space-y-6 flex-1 animate-fadeIn" style={{ animationDelay: '0.2s', animationFillMode: 'both' }}>
          <div className="flex gap-4">
            {/* Country Picker */}
            <button type="button" className="glass-card h-[72px] w-[92px] flex items-center justify-center gap-2 rounded-lg border border-outline-variant/15 hover:border-outline-variant/40 transition-all active:scale-95">
              <span className="text-xl">🇮🇳</span>
              <span className="font-headline font-bold text-on-surface">+91</span>
            </button>
            
            {/* Phone Input Field */}
            <div className="flex-1 relative group">
              <input 
                className="w-full h-[72px] bg-surface-container-lowest glass-card border border-outline-variant/15 rounded-lg px-6 font-headline text-lg font-medium text-on-surface placeholder:text-outline focus:outline-none focus:ring-0 focus:border-secondary/60 transition-all editorial-shadow" 
                placeholder="Phone number" 
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                maxLength={10}
                autoFocus
              />
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-error-container/20 border border-error/30 text-error px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Primary Action */}
          <div className="pt-4 mt-8">
            <button 
              type="submit"
              disabled={loading}
              className="signature-gradient w-full h-[64px] rounded-full flex items-center justify-center gap-3 text-on-primary-fixed font-headline font-extrabold text-lg shadow-[0_8px_30px_rgba(255,141,138,0.3)] active:scale-[0.98] transition-all hover:opacity-90 hover:shadow-[0_12px_40px_rgba(255,141,138,0.4)] disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  Sending...
                </span>
              ) : (
                <>
                  Send OTP
                  <span className="material-symbols-outlined text-xl">arrow_forward</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Dev Bypass */}
        <div className="text-center mt-4 animate-fadeIn" style={{ animationDelay: '0.25s', animationFillMode: 'both' }}>
          <button
            onClick={() => {
              localStorage.setItem('userName', 'Dev User');
              localStorage.setItem('userPhone', '+919999999999');
              navigate('/homeMain');
            }}
            className="text-on-surface-variant/50 text-xs underline hover:text-secondary transition-colors"
          >
            Skip to Home (Dev Mode)
          </button>
        </div>

        {/* Footer Legal */}
        <footer className="py-10 animate-fadeIn" style={{ animationDelay: '0.3s', animationFillMode: 'both' }}>
          <p className="text-[12px] text-center text-on-surface-variant/60 leading-relaxed font-medium">
            By continuing, you agree to our{' '}
            <a className="text-secondary hover:underline transition-all" href="#">Terms</a>{' '}
            and{' '}
            <a className="text-secondary hover:underline transition-all" href="#">Privacy Policy</a>.
          </p>
        </footer>
      </main>
      
      {/* Contextual Pulse Element */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full h-1/4 bg-gradient-to-t from-primary/5 to-transparent pointer-events-none -z-10"></div>
    </div>
  );
};

export default SignUp;
