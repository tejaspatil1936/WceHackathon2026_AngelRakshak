import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const LoginPage = () => {
  const navigate = useNavigate();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [timer, setTimer] = useState(28);
  const inputRefs = [useRef(null), useRef(null), useRef(null), useRef(null), useRef(null), useRef(null)];
  const phone = localStorage.getItem('authPhone') || '+91 98765 43210';

  // Timer countdown
  React.useEffect(() => {
    if (timer <= 0) return;
    const interval = setInterval(() => setTimer(t => t - 1), 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const handleChange = (value, index) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      inputRefs[index + 1].current.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs[index - 1].current.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const newOtp = [...otp];
    for (let i = 0; i < pasteData.length; i++) {
      newOtp[i] = pasteData[i];
    }
    setOtp(newOtp);
    const nextEmpty = pasteData.length < 6 ? pasteData.length : 5;
    inputRefs[nextEmpty]?.current?.focus();
  };

  const handleVerify = async () => {
    const code = otp.join('');
    if (code.length !== 6) {
      setError('Please enter the complete 6-digit code');
      return;
    }

    setLoading(true);
    setError('');

    try {
      if (window.confirmationResult) {
        await window.confirmationResult.confirm(code);
        navigate('/userInfoPage');
      } else {
        // Fallback: if no confirmationResult (dev mode), just navigate
        setError('Auth session expired. Please go back and resend OTP.');
      }
    } catch (err) {
      console.error('OTP verification error:', err);
      setError('Invalid OTP. Please try again.');
      setOtp(['', '', '', '', '', '']);
      inputRefs[0].current?.focus();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-background text-on-surface font-body selection:bg-primary selection:text-on-primary-fixed min-h-screen flex flex-col overflow-x-hidden relative">
      {/* Background Organic Blob */}
      <div className="fixed -top-24 -right-24 w-96 h-96 bg-primary/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="fixed top-1/2 -left-48 w-80 h-80 bg-secondary/5 rounded-full blur-[80px] pointer-events-none"></div>
      
      {/* Main Canvas */}
      <main className="relative z-10 flex-1 flex flex-col max-w-md mx-auto w-full px-8 pt-12 pb-10">
        {/* Header Section */}
        <header className="mb-12">
          <button 
            onClick={() => navigate(-1)}
            className="w-12 h-12 flex items-center justify-center rounded-full bg-surface-container-highest/50 backdrop-blur-md transition-all active:scale-95 mb-10"
          >
            <span className="material-symbols-outlined text-on-surface">arrow_back</span>
          </button>
          
          <h1 className="font-headline text-4xl font-extrabold tracking-tight text-on-surface mb-3 animate-fadeIn">
            Enter the code
          </h1>
          <p className="font-body text-on-surface-variant text-lg leading-relaxed animate-fadeIn" style={{ animationDelay: '0.1s', animationFillMode: 'both' }}>
            Sent to <span className="text-on-surface font-medium">{phone}</span>
          </p>
        </header>

        {/* OTP Input Section */}
        <section className="mb-8 animate-fadeIn" style={{ animationDelay: '0.2s', animationFillMode: 'both' }}>
          <div className="flex justify-between gap-3" onPaste={handlePaste}>
            {otp.map((digit, index) => (
              <input 
                key={index}
                ref={inputRefs[index]}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(e.target.value, index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                className={`w-[48px] h-[56px] bg-transparent glass-card rounded-lg text-center text-2xl font-bold font-headline text-on-surface transition-all 
                  ${digit ? 'border-secondary active-glow ring-2 ring-secondary/20' : 'border border-outline-variant/15'}
                  focus:border-secondary focus:active-glow focus:ring-2 focus:ring-secondary/20`}
                autoFocus={index === 0}
              />
            ))}
          </div>

          {/* Error */}
          {error && (
            <div className="mt-4 bg-error-container/20 border border-error/30 text-error px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}
        </section>

        {/* Timer & Resend */}
        <section className="flex flex-col items-center mb-auto animate-fadeIn" style={{ animationDelay: '0.3s', animationFillMode: 'both' }}>
          {timer > 0 ? (
            <p className="font-body text-outline text-sm tracking-wide">
              Resend code in <span className="text-secondary font-semibold">0:{timer.toString().padStart(2, '0')}</span>
            </p>
          ) : (
            <button 
              onClick={() => { navigate('/signUp'); }}
              className="text-secondary font-semibold text-sm hover:underline"
            >
              Resend Code
            </button>
          )}
        </section>

        {/* Action Footer */}
        <footer className="mt-10 animate-fadeIn" style={{ animationDelay: '0.4s', animationFillMode: 'both' }}>
          {/* Pulsating Glow behind button */}
          <div className="relative group">
            <div className="absolute -inset-1 signature-gradient rounded-full blur-xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
            <button 
              onClick={handleVerify}
              disabled={loading}
              className="relative w-full py-5 signature-gradient rounded-full shadow-2xl transition-all active:scale-[0.98] duration-200 editorial-shadow flex items-center justify-center disabled:opacity-50"
            >
              <span className="font-headline font-bold text-on-primary-fixed tracking-tight text-lg">
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    Verifying...
                  </span>
                ) : 'Verify'}
              </span>
            </button>
          </div>
          
          {/* Safe State Text Texture */}
          <div className="mt-8 flex items-center justify-center gap-2 opacity-60">
            <span className="material-symbols-outlined text-secondary text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>verified_user</span>
            <span className="text-[10px] font-label uppercase tracking-[0.15em] text-on-surface-variant font-semibold">Secure Encryption Active</span>
          </div>
        </footer>
      </main>

      {/* Content for visually impaired/accessibility */}
      <div className="sr-only">
        OTP Verification screen. Enter the 6-digit code sent to your mobile device to continue your onboarding journey.
      </div>
    </div>
  );
};

export default LoginPage;