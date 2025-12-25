import React, { useState, useRef } from 'react';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { getFirestore, doc, onSnapshot } from 'firebase/firestore';
import alarmSound from '../assets/alarm-sound.mp3';

const AlertBell = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null); // Reference for the audio instance
  const db = getFirestore();
  const functions = getFunctions();

  const handleAlert = async () => {
    // Play alert sound
    if (!isPlaying) {
      try {
        audioRef.current = new Audio(alarmSound);
        await audioRef.current.play();
        setIsPlaying(true);

        // Reset when audio ends
        audioRef.current.onended = () => setIsPlaying(false);
      } catch (error) {
        console.error('Error playing audio:', error);
        setIsPlaying(false);
      }
    } else {
      // Stop the alert sound if it's already playing
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
    }

    // Trigger the Firebase Cloud Function
    try {
      const triggerAlert = httpsCallable(functions, 'triggerAlert');
      await triggerAlert({ userId: 'exampleUserId123' });
      console.log('Alert triggered successfully in the background.');
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-5">
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 max-w-sm w-full mx-auto shadow-sm">
        <h2 className="text-xl font-bold text-[#1E293B] mb-4 text-center">Alert Bell</h2>
        <button
          onClick={handleAlert}
          className={`w-full py-3.5 rounded-xl font-medium text-white transition-colors ${isPlaying
              ? 'bg-[#EF4444] hover:bg-[#DC2626]'
              : 'bg-[#F59E0B] hover:bg-[#D97706]'
            }`}
        >
          {isPlaying ? 'Stop Alert Bell' : 'Activate Alert Bell'}
        </button>
      </div>
    </div>
  );
};

export default AlertBell;