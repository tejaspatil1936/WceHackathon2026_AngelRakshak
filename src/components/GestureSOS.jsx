

import React, { useState, useEffect } from "react";
import { Camera, CameraResultType, CameraSource } from "@capacitor/camera";
import { Geolocation } from "@capacitor/geolocation";
import { Motion } from "@capacitor/motion";
import { database } from "../firebase"; // Import Firebase database
import { ref, push } from "firebase/database";
import NavBar from "./Navbar";

const IGestureSOS = () => {
  const [shakeCount, setShakeCount] = useState(0);
  const [emergencyContacts, setEmergencyContacts] = useState([]);
  const [location, setLocation] = useState(null);
  const [isSOSActive, setIsSOSActive] = useState(false);

  const getEmergencyContacts = () => {
    const contacts = localStorage.getItem("emergencyContacts");
    if (contacts) {
      setEmergencyContacts(JSON.parse(contacts));
    }
  };

  const getCurrentLocation = async () => {
    try {
      const position = await Geolocation.getCurrentPosition();
      setLocation(position.coords);
    } catch (err) {
      console.error("Error getting location:", err);
    }
  };

  const sendLiveLocationAlert = async (photoUri = null) => {
    if (!location) {
      await getCurrentLocation();
    }
    const message = `Emergency Alert! My current location is Latitude: ${location.latitude}, Longitude: ${location.longitude}.`;

    const alertsRef = ref(database, "alerts");
    const alertData = {
      message,
      photoUri,
      contacts: emergencyContacts,
      timestamp: new Date().toISOString(),
    };
    try {
      await push(alertsRef, alertData);
      console.log("Alert sent to Firebase:", alertData);
    } catch (err) {
      console.error("Error saving alert to Firebase:", err);
    }
  };

  const handleSOSButtonClick = async () => {
    setIsSOSActive(true);
    await getCurrentLocation();
    if (location) {
      await activateHiddenCamera();
    }
  };

  useEffect(() => {
    let lastX = 0,
      lastY = 0,
      lastZ = 0,
      shakeCount = 0;
    const threshold = 15;
    const shakeHandler = async () => {
      const listener = await Motion.addListener("accel", (event) => {
        const { x, y, z } = event.acceleration || {};
        const deltaX = Math.abs(x - lastX);
        const deltaY = Math.abs(y - lastY);
        const deltaZ = Math.abs(z - lastZ);

        if (deltaX > threshold || deltaY > threshold || deltaZ > threshold) {
          shakeCount++;
          setShakeCount(shakeCount);
          if (shakeCount >= 4 && !isSOSActive) {
            handleSOSButtonClick();
          }
        }

        lastX = x;
        lastY = y;
        lastZ = z;
      });

      return () => listener.remove();
    };

    shakeHandler();
  }, [shakeCount, isSOSActive]);

  const activateHiddenCamera = async () => {
    try {
      const photo = await Camera.getPhoto({
        quality: 100,
        resultType: CameraResultType.Uri,
        source: CameraSource.Camera,
      });
      console.log("Photo captured:", photo.path);
      await sendLiveLocationAlert(photo.path);
    } catch (err) {
      console.error("Error capturing photo:", err);
    }
  };

  useEffect(() => {
    getEmergencyContacts();
  }, []);

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <NavBar />
      <div className="pt-16 flex flex-col items-center justify-center p-6" style={{ minHeight: 'calc(100vh - 64px)' }}>
        <div className="w-full max-w-md space-y-6">
          <h2 className="text-2xl font-bold text-[#1E293B] text-center mb-8">Emergency Alert System</h2>

          <div className="text-center">
            <button
              onClick={handleSOSButtonClick}
              className="px-12 py-6 rounded-full bg-[#EF4444] hover:bg-[#DC2626] text-white font-bold text-xl shadow-lg shadow-red-500/30 active:scale-95 transition-all"
            >
              SOS
            </button>
            <p className="text-sm text-[#64748B] mt-4">
              Tap SOS or shake your device 4 times to trigger emergency alert
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm">
            <h3 className="font-semibold text-base text-[#1E293B] mb-4">Emergency Contacts:</h3>
            <div className="space-y-2">
              {emergencyContacts.length > 0 ? (
                emergencyContacts.map((contact, index) => (
                  <div key={index} className="p-3 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0]">
                    <span className="text-sm font-medium text-[#1E293B]">{contact}</span>
                  </div>
                ))
              ) : (
                <div className="text-center py-6">
                  <p className="text-sm text-[#64748B] mb-1">No contacts added yet.</p>
                  <p className="text-xs text-[#94A3B8]">Add emergency contacts to receive alerts</p>
                </div>
              )}
            </div>
          </div>

          {shakeCount > 0 && (
            <div className="bg-[#FEF3C7] border border-[#F59E0B]/30 text-[#92400E] px-4 py-3 rounded-xl">
              <p className="text-sm">Shake detected: {shakeCount}/4</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default IGestureSOS;
