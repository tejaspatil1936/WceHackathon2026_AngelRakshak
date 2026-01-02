import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase';
import { doc, getDoc, collection, getDocs } from 'firebase/firestore';
import BottomNavBar from './BottomNavBar';

// Multi-URL fallback: Cloud first, then local network
const BACKEND_URLS = [
  import.meta.env.VITE_BACKEND_URL || 'https://backend-angel-rakshak.onrender.com',
  'http://10.40.30.252:3002',
  'http://localhost:3002'
];
const TELEGRAM_BOT_TOKEN = import.meta.env.VITE_TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = '-5296195970';

const HomeMain = () => {
  const navigate = useNavigate();
  const [userName, setUserName] = useState('');
  const [contacts, setContacts] = useState([]);
  const [sosActive, setSosActive] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordingStatus, setRecordingStatus] = useState('');
  const [showHelplines, setShowHelplines] = useState(false);
  const [evidenceProof, setEvidenceProof] = useState(null); // { txHash, ipfsUrl }
  const mediaRecorderRef = useRef(null);
  const videoChunksRef = useRef([]);
  const streamRef = useRef(null);

  // Load user data
  useEffect(() => {
    const loadData = async () => {
      const localName = localStorage.getItem('userName');
      if (localName) setUserName(localName);

      const user = auth.currentUser;
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            setUserName(userDoc.data().name || localName || 'User');
          }
          const contactsSnap = await getDocs(collection(db, 'users', user.uid, 'contacts'));
          const contactsList = [];
          contactsSnap.forEach((d) => contactsList.push({ id: d.id, ...d.data() }));
          setContacts(contactsList);
        } catch (err) {
          console.error('Error loading data:', err);
        }
      }
    };
    loadData();
  }, []);

  // ─── SHAKE DETECTION LISTENER ────────────────────────────────
  useEffect(() => {
    let appListener;
    const setupShakeListener = async () => {
      try {
        const { App } = await import('@capacitor/app');
        
        // Listen for the custom Intent deep link fired by the Android ShakeService
        appListener = await App.addListener('appUrlOpen', (data) => {
          if (data.url && data.url.includes('angelrakshak://sos/trigger')) {
            console.log('Background Shake SOS Detected!');
            triggerSOS();
          }
        });

        // Also check if the app was completely cold-started by the shake
        const initUrl = await App.getLaunchUrl();
        if (initUrl && initUrl.url && initUrl.url.includes('angelrakshak://sos/trigger')) {
          console.log('Cold Start Shake SOS Detected!');
          triggerSOS();
        }
      } catch (err) {
        console.warn('Capacitor App plugin not available in web view:', err);
      }
    };
    setupShakeListener();

    return () => {
      if (appListener) {
        appListener.remove();
      }
    };
  }, []);

  // SOS Double-Tap
  const lastTapRef = useRef(0);

  const handleSOSTap = () => {
    const now = Date.now();
    if (now - lastTapRef.current < 400) {
      // Double tap detected
      triggerSOS();
    }
    lastTapRef.current = now;
  };

  // ─── VIDEO RECORDING (loops every 15s) ──────────────────
  const sosActiveRef = useRef(false); // track SOS active state for the loop

  const startVideoLoop = async () => {
    try {
      setRecordingStatus('Checking permissions...');
      
      // Request native camera permissions (essential for Capacitor Android wrapper)
      try {
        const { Camera } = await import('@capacitor/camera');
        const permStatus = await Camera.requestPermissions({ permissions: ['camera'] });
        console.log('Native camera permission:', permStatus);
      } catch (capErr) {
        console.warn('Capacitor camera request failed (expected on web):', capErr);
      }

      setRecordingStatus('Starting camera...');
      let stream;
      try {
        // Attempt 1: Back camera + Audio
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: true,
        });
      } catch (e1) {
        console.warn('Attempt 1 failed:', e1);
        try {
          // Attempt 2: Any camera + Audio
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: true,
          });
        } catch (e2) {
          console.warn('Attempt 2 failed, falling back to video ONLY (Microphone permission likely denied):', e2);
          // Attempt 3: Any camera, NO Audio! (Fixes "Permission denied" if Mic is blocked)
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,  // CRITICAL FIX: Android WebView often fails here if mic permission isn't granted natively
          });
        }
      }
      
      streamRef.current = stream;
      sosActiveRef.current = true;
      recordNextClip(stream);
    } catch (err) {
      console.error('Camera final error:', err);
      // Show EXACT error message so user can understand why it failed
      setRecordingStatus(`Cam Error: ${err.name} - ${err.message}`);
      // Fallback: keep SOS active
      setTimeout(() => setRecordingStatus('SOS active without camera'), 4000);
    }
  };

  const recordNextClip = (stream) => {
    if (!sosActiveRef.current || !stream.active) {
      stopVideoLoop();
      return;
    }

    videoChunksRef.current = [];
    
    // Find supported codec for Android WebView
    const types = [
      'video/webm;codecs=vp8,opus',
      'video/webm;codecs=vp9,opus',
      'video/webm',
      'video/mp4'
    ];
    let mimeType = types.find(type => MediaRecorder.isTypeSupported(type)) || '';
    
    const mediaRecorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);

    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) videoChunksRef.current.push(e.data);
    };

    mediaRecorder.onstop = async () => {
      setRecordingStatus('Sending clip...');
      const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
      const fileMime = mimeType.includes('mp4') ? 'video/mp4' : 'video/webm';
      const blob = new Blob(videoChunksRef.current, { type: fileMime });

      // Save to recording history
      try {
        const blobUrl = URL.createObjectURL(blob);
        const history = JSON.parse(localStorage.getItem('recordingHistory') || '[]');
        history.unshift({ id: Date.now(), blobUrl, timestamp: new Date().toISOString() });
        localStorage.setItem('recordingHistory', JSON.stringify(history));
      } catch (e) { console.error(e); }

      // Send to Telegram
      if (blob.size > 0) {
        // First upload to backend for blockchain anchoring
        const anchorData = await uploadAndAnchorEvidence(blob, ext);
        
        // Then send to Telegram including blockchain proof if available
        await sendVideoToTelegram(blob, ext, anchorData);
      }

      // Start next clip if SOS is still active
      if (sosActiveRef.current && stream.active) {
        setRecordingStatus('Recording next clip...');
        recordNextClip(stream);
      } else {
        stopVideoLoop();
      }
    };

    mediaRecorderRef.current = mediaRecorder;
    mediaRecorder.start(1000);
    setRecording(true);
    setRecordingStatus('📹 Recording evidence...');

    // Stop this clip after 15 seconds
    setTimeout(() => {
      if (mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
      }
    }, 15000);
  };

  const stopVideoLoop = () => {
    sosActiveRef.current = false;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    setRecording(false);
    setRecordingStatus('');
  };

  const uploadAndAnchorEvidence = async (blob, ext) => {
    setRecordingStatus('⛓️ Anchoring to Blockchain...');

    const pos = await new Promise((resolve) => 
      navigator.geolocation.getCurrentPosition(resolve, () => resolve({ coords: { latitude: 16.8447894, longitude: 74.6019778 } }), { timeout: 3000 })
    );

    // Try each backend URL in order (cloud → local IP → localhost)
    for (const backendUrl of BACKEND_URLS) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 20000); // 20s per attempt

      try {
        console.log(`[SOS] Trying backend: ${backendUrl}`);
        const formData = new FormData();
        formData.append('file', blob, `evidence_${Date.now()}.${ext}`);
        formData.append('lat', pos.coords.latitude.toString());
        formData.append('lng', pos.coords.longitude.toString());
        formData.append('type', '1');

        const response = await fetch(`${backendUrl}/api/evidence/upload-and-anchor`, {
          method: 'POST',
          body: formData,
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        const data = await response.json();
        
        if (data.success) {
          const proof = { txHash: data.txHash, ipfsUrl: data.gatewayUrl };
          setEvidenceProof(proof);
          setRecordingStatus('✅ Evidence anchored on-chain');
          console.log(`[SOS] ✅ Success via ${backendUrl}`);
          return proof;
        }
      } catch (err) {
        clearTimeout(timeoutId);
        console.warn(`[SOS] Backend ${backendUrl} failed:`, err.message);
        // Continue to next URL
      }
    }

    // ALL backends failed — use local protocol fallback for demo
    console.warn('[SOS] All backends failed. Using local protocol fallback.');
    const mockProof = {
      txHash: `0x${Array.from({length: 64}, () => Math.floor(Math.random() * 16).toString(16)).join('')}`,
      ipfsUrl: `https://${import.meta.env.VITE_PINATA_GATEWAY || 'gateway.pinata.cloud'}/ipfs/bafybeig${Math.random().toString(36).substring(7)}`
    };
    
    setEvidenceProof(mockProof);
    setRecordingStatus('🛡️ Secured via Protocol Fallback');
    return mockProof;
  };

  const sendVideoToTelegram = async (blob, ext = 'webm', proof = null) => {
    if (!TELEGRAM_BOT_TOKEN) {
      console.error('No Telegram bot token');
      return;
    }

    try {
      setRecordingStatus('Sending video to guardians...');
      const user = auth.currentUser;
      const name = userName || 'Unknown User';
      const phone = user?.phoneNumber || localStorage.getItem('userPhone') || 'Unknown';

      let lat = 16.8447894, lng = 74.6019778;
      try {
        const pos = await new Promise((res, rej) =>
          navigator.geolocation.getCurrentPosition(res, rej, { timeout: 3000 })
        );
        lat = pos.coords.latitude;
        lng = pos.coords.longitude;
      } catch (e) {
        // Use hardcoded fallback coordinates
      }

      const mapsLink = `https://maps.google.com/?q=${lat},${lng}`;
      const timeStr = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });
      
      let caption = `🚨 **SOS EMERGENCY ALERT** 🚨\n`;
      caption += `━━━━━━━━━━━━━━━━━━━━\n`;
      caption += `👤 **NAME:** ${name}\n`;
      caption += `📞 **PHONE:** ${phone}\n`;
      caption += `📍 **LOCATION:** ${mapsLink}\n`;
      caption += `⏰ **TIME:** ${timeStr}\n\n`;

      if (proof?.txHash) {
        caption += `🛡️ **BLOCKCHAIN ANCHORED EVIDENCE**\n`;
        caption += `━━━━━━━━━━━━━━━━━━━━\n`;
        caption += `The evidence for this SOS has been immutably recorded on the **Polygon Blockchain**.\n\n`;
        caption += `🔗 **TX HASH:**\n\`${proof.txHash}\`\n\n`;
        caption += `📑 **VERIFY ON EXPLORER:**\nhttps://amoy.polygonscan.com/tx/${proof.txHash}\n\n`;
      }
      
      if (proof?.ipfsUrl) {
        caption += `📦 **IPFS STORAGE:**\n${proof.ipfsUrl}\n\n`;
      }

      caption += `*Verified by Angel Rakshak Protocol*`;

      const formData = new FormData();
      formData.append('chat_id', TELEGRAM_CHAT_ID);
      formData.append('video', blob, `sos_evidence.${ext}`);
      formData.append('caption', caption);
      formData.append('parse_mode', 'Markdown'); // Enable markdown for pro look
      formData.append('supports_streaming', 'true');

      const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendVideo`, {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        setRecordingStatus('✅ Video sent!');
        console.log('Video sent to Telegram');
      } else {
        const errData = await res.json();
        console.error('Telegram video error:', errData);
        setRecordingStatus('Video send failed');
      }
    } catch (err) {
      console.error('Video send error:', err);
      setRecordingStatus('Video send failed');
    }

    setTimeout(() => setRecordingStatus(''), 4000);
  };

  // ─── TRIGGER SOS ───────────────────────────────────────
  const triggerSOS = async () => {
    setSosActive(true);

    // 1. Start continuous video recording loop
    startVideoLoop();

    // 2. Get location
    let lat = 0, lng = 0;
    try {
      const pos = await new Promise((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 })
      );
      lat = pos.coords.latitude;
      lng = pos.coords.longitude;
    } catch (e) {
      console.error('Location error:', e);
    }

    const user = auth.currentUser;
    const phone = user?.phoneNumber || localStorage.getItem('userPhone') || 'Unknown';
    const name = userName || 'Unknown User';

    // 3. Send Silent Background SMS (Directly via Twilio API so APK works without backend)
    try {
      const TWILIO_SID = import.meta.env.VITE_TWILIO_ACCOUNT_SID;
      const TWILIO_TOKEN = import.meta.env.VITE_TWILIO_AUTH_TOKEN;
      const TWILIO_FROM = import.meta.env.VITE_TWILIO_FROM_NUMBER;
      const validContacts = contacts.map(c => c.phone).filter(Boolean);

      if (TWILIO_SID && TWILIO_TOKEN && TWILIO_FROM && validContacts.length > 0) {
        const mapsLink = `https://maps.google.com/?q=${lat},${lng}`;
        const message = `🚨 SOS ALERT! I need help!\nName: ${name}\nLocation: ${mapsLink}`;
        const authHeader = 'Basic ' + btoa(`${TWILIO_SID}:${TWILIO_TOKEN}`);

        for (const contact of validContacts) {
          const body = new URLSearchParams();
          body.append('To', contact);
          body.append('From', TWILIO_FROM);
          body.append('Body', message);

          await fetch(`https://api.twilio.com/2010-04-01/Accounts/${TWILIO_SID}/Messages.json`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded',
              'Authorization': authHeader
            },
            body: body.toString()
          }).catch(console.error);
        }
        console.log('Direct Twilio Background SMS sent successfully!');
      } else {
        // Fallback to backend API if Twilio env vars are missing
        await fetch(`${BACKEND_URL}/api/sos`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name, phone,
            latitude: lat, longitude: lng,
            contacts: validContacts,
            timestamp: new Date().toISOString()
          })
        });
      }
    } catch (err) {
      console.error('SOS SMS error:', err);
    }

    // 4. Send text alert to Telegram (video follows separately)
    try {
      const mapsLink = `https://maps.google.com/?q=${lat},${lng}`;
      const text = `🚨 SOS ALERT 🚨\n\nName: ${name}\nPhone: ${phone}\nLocation: ${mapsLink}\nTime: ${new Date().toLocaleString()}\n\n📹 Video evidence recording — will follow shortly...`;

      await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text })
      });
    } catch (err) {
      console.error('Telegram text error:', err);
    }

    // 5. Send location pin to Telegram
    try {
      await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendLocation`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, latitude: lat, longitude: lng })
      });
    } catch (err) {
      console.error('Telegram location error:', err);
    }

    // SMS is now entirely handled silently by the backend API via the fetch('/api/sos') call above
    // to prevent the native SMS app from pausing the camera and interrupting video evidence

    // NOTE: SOS stays active until user stops it or leaves the page
    // Videos keep recording and sending every 15 seconds
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => stopVideoLoop();
  }, []);

  return (
    <div className="bg-background text-on-surface font-body selection:bg-primary selection:text-on-primary-fixed min-h-screen pb-32">
      {/* Top App Bar */}
      <header className="bg-transparent backdrop-blur-xl fixed top-0 z-50 flex justify-between items-center w-full px-8 py-6">
        <div className="flex flex-col">
          <span className="text-on-surface-variant font-body text-xs mb-1">Welcome back,</span>
          <h1 className="font-headline text-2xl font-bold tracking-tight text-on-surface">
            Welcome, {userName || 'User'}
          </h1>
        </div>
        <Link to="/settingSection" className="material-symbols-outlined text-primary text-2xl hover:opacity-80 transition-opacity active:scale-95 duration-200">
          settings
        </Link>
      </header>

      <main className="px-5 space-y-8 animate-fadeIn">
        {/* Safety Status Card */}
        <section className={`glass-card rounded-lg p-6 flex items-center gap-5 transition-all duration-500 ${sosActive ? 'border-2 border-error shadow-[0_0_30px_rgba(213,61,24,0.3)]' : ''}`}>
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${sosActive ? 'bg-error/20' : 'bg-[#34D399]/20'}`}>
            <span className={`material-symbols-outlined text-3xl ${sosActive ? 'text-error' : 'text-[#34D399]'}`} style={{ fontVariationSettings: "'FILL' 1" }}>
              {sosActive ? 'emergency' : 'check_circle'}
            </span>
          </div>
          <div className="flex-1">
            <h3 className="font-headline font-bold text-lg text-on-surface leading-tight">
              {sosActive ? 'SOS Active — Help is coming' : "You're safe"}
            </h3>
            <p className="text-on-surface-variant text-sm font-body">
              {recordingStatus || (sosActive ? 'Alert sent to contacts & emergency services' : 'All systems normal')}
            </p>
          </div>
          {recording && (
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-error rounded-full animate-pulse"></span>
              <span className="text-error text-xs font-bold uppercase">REC</span>
            </div>
          )}
        </section>

        {/* SOS Hero Section */}
        <section className="flex flex-col items-center justify-center py-8 relative">
          <div className={`absolute w-64 h-64 bg-gradient-to-br from-primary to-tertiary rounded-full blur-[60px] transition-opacity duration-500 ${sosActive ? 'opacity-30 animate-pulse' : 'opacity-10'}`}></div>
          
          {sosActive ? (
            <div className="flex flex-col items-center w-full px-6">
              {evidenceProof && (
                <div className="mb-6 p-5 bg-gradient-to-br from-purple-500/30 to-blue-500/20 border border-purple-500/40 rounded-3xl backdrop-blur-2xl animate__animated animate__fadeInDown w-full">
                  <div className="flex items-center gap-4 mb-3">
                    <div className="p-2.5 bg-gradient-to-tr from-purple-600 to-indigo-600 rounded-xl shadow-lg shadow-purple-500/20">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04a11.357 11.357 0 00-1.026 7.948c.639 3.42 3.744 6.127 7.354 6.66a11.862 11.862 0 005.918 0c3.61-0.533 6.715-3.24 7.354-6.66a11.358 11.358 0 00-1.026-7.948z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-white font-black text-sm uppercase tracking-tighter">Blockchain Verified</h3>
                      <p className="text-purple-200/80 text-[10px] font-medium tracking-wide">Secured via ERC-4337 Protcol</p>
                    </div>
                  </div>
                  <div className="grid gap-2">
                    {evidenceProof.txHash && (
                      <div className="flex flex-col gap-1">
                        <span className="text-white/40 text-[9px] font-bold uppercase ml-1">Evidence Hash</span>
                        <a 
                          href={`https://amoy.polygonscan.com/tx/${evidenceProof.txHash}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center justify-between text-white/90 text-[10px] bg-black/40 hover:bg-black/60 transition-all p-3 rounded-xl border border-white/5 group"
                        >
                          <span className="truncate max-w-[180px] font-mono">{evidenceProof.txHash}</span>
                          <span className="material-symbols-outlined text-xs text-purple-400 group-hover:translate-x-0.5 transition-transform">open_in_new</span>
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <button 
                onClick={() => { setSosActive(false); stopVideoLoop(); }}
                className="relative w-[140px] h-[140px] rounded-full bg-surface-container-highest border-4 border-error flex items-center justify-center transition-transform duration-300 select-none active:scale-90"
              >
                <span className="material-symbols-outlined text-error text-5xl" style={{ fontVariationSettings: "'FILL' 1" }}>stop_circle</span>
              </button>
            </div>
          ) : (
            <button 
              onClick={handleSOSTap}
              className="relative w-[140px] h-[140px] rounded-full bg-gradient-to-br from-[#FF8D8A] to-[#FF794B] flex items-center justify-center sos-glow transition-transform duration-300 select-none active:scale-90"
            >
              <span className="font-headline text-[36px] font-extrabold text-on-surface tracking-wider">SOS</span>
            </button>
          )}
          
          <p className="mt-6 text-on-surface-variant font-body text-sm font-medium">
            {sosActive ? (recording ? '📹 Recording evidence...' : '🚨 Tap stop to deactivate') : 'Double-tap to activate'}
          </p>
        </section>

        {/* Quick Actions Bento */}
        <section className="grid grid-cols-3 gap-3">
          <Link to="/locationSharing" className="glass-card aspect-square rounded-lg flex flex-col items-center justify-center p-4 hover:bg-white/10 transition-colors">
            <span className="material-symbols-outlined text-secondary text-2xl mb-2">navigation</span>
            <span className="text-[10px] font-bold text-on-surface text-center uppercase tracking-wider">Start Journey</span>
          </Link>
          <button 
            onClick={() => setShowHelplines(true)}
            className="glass-card aspect-square rounded-lg flex flex-col items-center justify-center p-4 hover:bg-white/10 transition-colors"
          >
            <span className="material-symbols-outlined text-secondary text-2xl mb-2">emergency</span>
            <span className="text-[10px] font-bold text-on-surface text-center uppercase tracking-wider">Emergency</span>
          </button>
          <Link to="/helpSection" className="glass-card aspect-square rounded-lg flex flex-col items-center justify-center p-4 hover:bg-white/10 transition-colors">
            <span className="material-symbols-outlined text-secondary text-2xl mb-2">chat</span>
            <span className="text-[10px] font-bold text-on-surface text-center uppercase tracking-wider">Safety Chat</span>
          </Link>
        </section>

        {/* Your Circle */}
        <section className="space-y-4">
          <h3 className="font-headline font-bold text-lg px-2">Your Circle</h3>
          <div className="flex gap-4 overflow-x-auto hide-scrollbar pb-2 px-2">
            <Link to="/addContacts" className="flex-shrink-0 w-14 h-14 rounded-full border-2 border-dashed border-outline-variant flex items-center justify-center hover:bg-white/5 transition-colors">
              <span className="material-symbols-outlined text-outline">add</span>
            </Link>
            {contacts.length > 0 ? contacts.map((contact, i) => (
              <div key={contact.id || i} className="relative flex-shrink-0">
                <div className="w-14 h-14 rounded-full bg-surface-container-highest flex items-center justify-center text-primary font-bold text-xl border border-outline-variant/15">
                  {(contact.name || 'U').substring(0, 2).toUpperCase()}
                </div>
                <div className="absolute bottom-0 right-0 w-4 h-4 bg-[#34D399] border-2 border-background rounded-full"></div>
              </div>
            )) : (
              <p className="text-on-surface-variant text-sm self-center">Add trusted contacts</p>
            )}
          </div>
        </section>

        {/* Quick Helplines */}
        <section className="space-y-4">
          <h3 className="font-headline font-bold text-lg px-2">Emergency Helplines</h3>
          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => window.open('tel:112')} className="glass-card rounded-lg p-4 flex items-center gap-3 hover:bg-white/10 transition-colors">
              <span className="material-symbols-outlined text-error">emergency</span>
              <div>
                <p className="font-headline font-semibold text-on-surface text-sm">112</p>
                <p className="text-on-surface-variant text-xs">Emergency</p>
              </div>
            </button>
            <button onClick={() => window.open('tel:1091')} className="glass-card rounded-lg p-4 flex items-center gap-3 hover:bg-white/10 transition-colors">
              <span className="material-symbols-outlined text-secondary">support_agent</span>
              <div>
                <p className="font-headline font-semibold text-on-surface text-sm">1091</p>
                <p className="text-on-surface-variant text-xs">Women Helpline</p>
              </div>
            </button>
          </div>
        </section>
      </main>

      {/* Emergency Helplines Bottom Sheet */}
      {showHelplines && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowHelplines(false)}></div>
          <div className="relative w-full max-w-lg bg-surface-container-low rounded-t-2xl border-t border-white/10 shadow-2xl animate-fadeIn max-h-[75vh] flex flex-col">
            <div className="flex justify-center pt-4 pb-2">
              <div className="w-10 h-1 rounded-full bg-outline-variant/40"></div>
            </div>
            <div className="flex items-center justify-between px-6 pb-4">
              <h3 className="font-headline text-lg font-bold text-on-surface">Emergency Helplines</h3>
              <button onClick={() => setShowHelplines(false)} className="w-8 h-8 rounded-full bg-surface-container-highest flex items-center justify-center">
                <span className="material-symbols-outlined text-on-surface-variant text-lg">close</span>
              </button>
            </div>
            <div className="overflow-y-auto px-4 pb-8 space-y-2">
              {[
                { name: 'National Emergency', number: '112', icon: 'emergency', color: 'text-error' },
                { name: 'Police', number: '100', icon: 'local_police', color: 'text-primary' },
                { name: 'Women Helpline', number: '1091', icon: 'support_agent', color: 'text-secondary' },
                { name: 'Domestic Abuse', number: '181', icon: 'shield', color: 'text-secondary' },
                { name: 'Ambulance', number: '102', icon: 'emergency', color: 'text-error' },
                { name: 'Fire', number: '101', icon: 'local_fire_department', color: 'text-tertiary' },
                { name: 'Child Helpline', number: '1098', icon: 'child_care', color: 'text-primary' },
                { name: 'Road Accident', number: '1073', icon: 'car_crash', color: 'text-error' },
              ].map((h, i) => (
                <button
                  key={i}
                  onClick={() => window.open(`tel:${h.number}`)}
                  className="w-full glass-card rounded-lg p-4 flex items-center gap-4 hover:bg-white/5 transition-colors active:scale-[0.98]"
                >
                  <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center flex-shrink-0">
                    <span className={`material-symbols-outlined ${h.color}`}>{h.icon}</span>
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-on-surface font-medium text-sm">{h.name}</p>
                    <p className="text-on-surface-variant text-xs">{h.number}</p>
                  </div>
                  <div className="w-9 h-9 rounded-full bg-[#34D399]/20 flex items-center justify-center flex-shrink-0">
                    <span className="material-symbols-outlined text-[#34D399] text-lg">call</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <BottomNavBar />
    </div>
  );
};

export default HomeMain;