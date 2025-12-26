import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase';
import { doc, setDoc } from 'firebase/firestore';

const UserInfoPage = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [pin, setPin] = useState(['', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePinChange = (value, index) => {
    if (!/^\d*$/.test(value)) return;
    const newPin = [...pin];
    newPin[index] = value;
    setPin(newPin);
    
    // Auto-focus next
    if (value && index < 3) {
      document.getElementById(`pin-${index + 1}`)?.focus();
    }
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError('Please enter your name');
      return;
    }
    
    const pinCode = pin.join('');
    if (pinCode.length !== 4) {
      setError('Please enter a 4-digit PIN');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const user = auth.currentUser;
      if (user) {
        // Save to Firestore
        await setDoc(doc(db, 'users', user.uid), {
          name: name.trim(),
          phone: user.phoneNumber,
          safetyPin: pinCode,
          createdAt: new Date().toISOString(),
          contacts: []
        });
        
        // Also save locally for quick access
        localStorage.setItem('userName', name.trim());
        localStorage.setItem('userPhone', user.phoneNumber);
      } else {
        // Fallback: save to localStorage only
        localStorage.setItem('userName', name.trim());
      }
      
      navigate('/homeMain');
    } catch (err) {
      console.error('Profile save error:', err);
      setError('Failed to save profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-background text-on-surface font-body selection:bg-primary selection:text-on-primary-fixed min-h-screen flex flex-col justify-between overflow-hidden relative">
      <div className="pulse-bg"></div>
      
      {/* Main Content Canvas */}
      <main className="flex-grow flex flex-col px-8 pt-16 pb-8 max-w-lg mx-auto w-full z-10">
        
        {/* Header Section */}
        <header className="mb-10 animate-fadeIn">
          <h1 className="font-headline text-5xl font-extrabold tracking-tight text-on-surface mb-3 leading-tight">
            Almost there
          </h1>
          <p className="text-on-surface-variant text-lg leading-relaxed max-w-[280px]">
            Tell us your name — this is what your contacts will see
          </p>
        </header>

        {/* Profile Picture Section */}
        <section className="flex flex-col items-center mb-10 animate-fadeIn" style={{ animationDelay: '0.1s', animationFillMode: 'both' }}>
          <div className="relative group">
            <div className="w-24 h-24 rounded-full flex items-center justify-center bg-secondary/10 border border-secondary/20 transition-all group-hover:bg-secondary/20 cursor-pointer">
              <span className="material-symbols-outlined text-secondary text-4xl">person_add</span>
            </div>
            <div className="absolute bottom-0 right-0 w-8 h-8 signature-gradient rounded-full flex items-center justify-center shadow-lg border-4 border-background">
              <span className="material-symbols-outlined text-on-primary-fixed text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>edit</span>
            </div>
          </div>
        </section>

        {/* Form Section */}
        <section className="space-y-8 flex-grow animate-fadeIn" style={{ animationDelay: '0.2s', animationFillMode: 'both' }}>
          {/* Name Input */}
          <div className="space-y-2">
            <div className="glass-card rounded-lg px-6 py-5 flex items-center transition-all focus-within:ring-2 focus-within:ring-secondary/40">
              <input 
                className="bg-transparent border-none p-0 w-full text-on-surface placeholder:text-on-surface-variant/40 focus:ring-0 text-lg font-medium" 
                placeholder="Your name" 
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          </div>

          {/* Stealth PIN Setup */}
          <div className="space-y-6 pt-4">
            <div className="space-y-1">
              <h3 className="font-headline text-xl font-bold text-on-surface">Set a safety PIN</h3>
              <p className="text-sm text-on-surface-variant leading-relaxed">Used to exit stealth mode during emergencies</p>
            </div>
            
            <div className="flex justify-between items-center max-w-[240px]">
              {pin.map((digit, index) => (
                <input 
                  key={index}
                  id={`pin-${index}`}
                  type="password"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handlePinChange(e.target.value, index)}
                  className="w-12 h-14 glass-card rounded-lg text-center bg-transparent border-secondary/10 focus:ring-2 focus:ring-secondary/40 text-2xl border-none"
                />
              ))}
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="bg-error-container/20 border border-error/30 text-error px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}
        </section>

        {/* Action Section */}
        <footer className="mt-auto space-y-8 pt-6 animate-fadeIn" style={{ animationDelay: '0.3s', animationFillMode: 'both' }}>
          <button 
            onClick={handleSubmit}
            disabled={loading}
            className="w-full flex justify-center signature-gradient py-5 rounded-full text-on-primary-fixed font-headline font-extrabold text-lg shadow-[0_10px_30px_rgba(255,141,138,0.2)] active:scale-95 transition-transform disabled:opacity-50"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                Saving...
              </span>
            ) : "Let's go"}
          </button>
          
          {/* Progress Indicator */}
          <div className="flex justify-center items-center space-x-3">
            <div className="w-2 h-2 rounded-full bg-on-surface-variant/20"></div>
            <div className="w-2 h-2 rounded-full bg-on-surface-variant/20"></div>
            <div className="w-2 h-2 rounded-full bg-on-surface-variant/20"></div>
            <div className="w-3 h-3 rounded-full bg-secondary shadow-[0_0_12px_rgba(168,140,251,0.4)]"></div>
          </div>
        </footer>

      </main>

      {/* Implicit background decorative elements */}
      <div className="fixed bottom-[-10%] left-[-10%] w-[60%] h-[40%] bg-secondary/5 blur-[100px] rounded-full -z-10"></div>
    </div>
  );
};

export default UserInfoPage;
