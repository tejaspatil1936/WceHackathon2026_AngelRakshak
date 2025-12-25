// main code 
import { useState, useEffect, useRef } from "react";
import { MapPin, Phone, Navigation } from "lucide-react";
import Map, { Marker } from "react-map-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { useNavigate } from "react-router-dom";
import SidebarWithNavbar from "./SidebarWithNavbar"
import SahayyaChat from "../components/SahayyaChat";
import { FaBell } from "react-icons/fa"; // Bell icon from react-icons
import buzzer from "../assets/buzzer.mp3"


const MAPBOX_TOKEN =
  "pk.eyJ1IjoidGVqYXMxOTM2IiwiYSI6ImNtNXk1b3p6aTBmN3oycW45anIxeGIyeGYifQ.g8zrtImUGHjJyyp0vn1fmA"; // Replace with your Mapbox token
// Primary Telegram Bot Configuration
const TELEGRAM_BOT_TOKEN_1 =
  "7885100490:AAH_dz4DXJBQhZyQo2VfpoEfhjK5sMwLBEk"; // Primary Telegram bot token
const TELEGRAM_CHAT_ID_1 = "7329742224"; // Primary Telegram chat ID

// Secondary Telegram Bot Configuration
const TELEGRAM_BOT_TOKEN_2 =
  "8511036351:AAGqqTnl_vx91YBQROCE0PnqVrZQ5BES2Ek"; // Secondary Telegram bot token
const TELEGRAM_CHAT_ID_2 = "7337758949"; // Secondary Telegram chat ID (you can change this if different)

export default function Home() {
  const lastClickTime = useRef(0); // Track the last click time
  const doubleClickThreshold = 300; // Time limit (in milliseconds) for double-click detection
  let shakeThreshold = 20; // Adjust this value based on the intensity of the shake

  const [currentLocation, setCurrentLocation] = useState({
    latitude: 20.5937, // Default to India's center
    longitude: 78.9629,
  });
  const [locationReady, setLocationReady] = useState(false);
  const [mapViewState, setMapViewState] = useState({
    latitude: 20.5937,
    longitude: 78.9629,
    zoom: 13,
  });
  const [isRecording, setIsRecording] = useState(false);

  const navigate = useNavigate();

  let mediaRecorder = null;
  let videoChunks = [];
  let mediaStream = null;

  const handleLocationSharingClick = () => {
    navigate("/locationSharing");
  };

  const handleHelplineButtonClick = () => {
    navigate("/helpline");
  };

  const sendLocationToTelegram = async () => {
    const mapsLink = `https://www.google.com/maps?q=${currentLocation.latitude},${currentLocation.longitude}`;
    const message = `📍 **Emergency Location Alert!**\nLatitude: ${currentLocation.latitude}\nLongitude: ${currentLocation.longitude}\n[View on Maps](${mapsLink})\n\n🚨 This is an automated emergency alert from Sahayya`;

    // Send to Primary Telegram Bot
    const telegramApiUrl1 = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN_1}/sendMessage`;

    // Send to Secondary Telegram Bot
    const telegramApiUrl2 = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN_2}/sendMessage`;

    const sendToBot = async (apiUrl, chatId, botName) => {
      try {
        const response = await fetch(apiUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            chat_id: chatId,
            text: message,
            parse_mode: "Markdown",
          }),
        });

        if (response.ok) {
          console.log(`Location sent to ${botName} successfully!`);
        } else {
          console.error(`Failed to send location to ${botName}`);
        }
      } catch (error) {
        console.error(`Error sending location to ${botName}:`, error);
      }
    };

    // Send to both bots simultaneously for redundancy
    await Promise.all([
      sendToBot(telegramApiUrl1, TELEGRAM_CHAT_ID_1, "Primary Telegram Bot"),
      sendToBot(telegramApiUrl2, TELEGRAM_CHAT_ID_2, "Secondary Telegram Bot")
    ]);
  };

  const sendVideoToTelegram = async (blob) => {
    // Send to Primary Telegram Bot
    const telegramApiUrl1 = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN_1}/sendVideo`;

    // Send to Secondary Telegram Bot
    const telegramApiUrl2 = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN_2}/sendVideo`;

    const sendVideoToBot = async (apiUrl, chatId, botName) => {
      const formData = new FormData();
      formData.append("chat_id", chatId);
      formData.append("video", blob, "emergency_recording.webm");
      formData.append("caption", "🚨 Emergency Video Recording from Sahayya\n📅 " + new Date().toLocaleString());

      try {
        const response = await fetch(apiUrl, {
          method: "POST",
          body: formData,
        });

        if (response.ok) {
          console.log(`Video sent to ${botName} successfully!`);
        } else {
          console.error(`Failed to send video to ${botName}`);
        }
      } catch (error) {
        console.error(`Error sending video to ${botName}:`, error);
      }
    };

    // Send to both bots simultaneously for redundancy
    await Promise.all([
      sendVideoToBot(telegramApiUrl1, TELEGRAM_CHAT_ID_1, "Primary Telegram Bot"),
      sendVideoToBot(telegramApiUrl2, TELEGRAM_CHAT_ID_2, "Secondary Telegram Bot")
    ]);
  };

  const startRecording = async () => {
    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
      mediaRecorder = new MediaRecorder(mediaStream);
      mediaRecorder.ondataavailable = (event) => {
        videoChunks.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(videoChunks, { type: "video/webm" });
        videoChunks = [];
        sendVideoToTelegram(blob); // Send video to Telegram
      };

      mediaRecorder.start();
      setIsRecording(true);

      // Record for 10 seconds and send the video to Telegram
      videoSendInterval = setInterval(() => {
        if (mediaRecorder.state === "recording") {
          mediaRecorder.stop();
          mediaRecorder.start();
        }
      }, 10000); // Stop and start recording every 10 seconds

      // Share location every 10 seconds while recording
      locationInterval = setInterval(() => {
        sendLocationToTelegram();
      }, 10000); // Share location every 10 seconds
    } catch (error) {
      console.error("Error starting recording:", error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state === "recording") {
      clearInterval(recordingInterval); // Stop the recording interval
      clearInterval(locationInterval); // Stop location sharing interval
      clearInterval(videoSendInterval); // Stop video sending interval
      mediaRecorder.stop();
      setIsRecording(false); // Set the button back to SOS
      mediaStream.getTracks().forEach((track) => track.stop()); // Stop the camera stream
    }
  };

  const handleSOSButtonClick = async () => {
    const currentTime = Date.now();
    const timeDifference = currentTime - lastClickTime.current;

    if (timeDifference < doubleClickThreshold) {
      console.log("Button double-clicked!");

      if (isRecording) {
        stopRecording();
      } else {
        startRecording();
        await sendLocationToTelegram();
      }

      setIsRecording(!isRecording);
    }

    lastClickTime.current = currentTime;
  };



  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null); // Reference for the audio instance

  const handleAlert = async () => {
    // Play alert sound
    if (!isPlaying) {
      try {
        audioRef.current = new Audio(buzzer);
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
      console.error('Error triggering alert:', error);
      alert('Failed to trigger alert in the background.');
    }
  };
  // Detect shaking of the device
  useEffect(() => {
    const handleShake = (event) => {
      const acceleration = event.accelerationIncludingGravity;
      const totalAcceleration = Math.sqrt(
        acceleration.x * acceleration.x +
        acceleration.y * acceleration.y +
        acceleration.z * acceleration.z
      );

      if (totalAcceleration > shakeThreshold) {
        handleSOSButtonClick();
      }
    };

    window.addEventListener("devicemotion", handleShake);

    return () => {
      window.removeEventListener("devicemotion", handleShake);
    };
  }, []);

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newLocation = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
          setCurrentLocation(newLocation);
          setMapViewState({
            latitude: newLocation.latitude,
            longitude: newLocation.longitude,
            zoom: 15, // Zoom in closer when we have the actual location
          });
          setLocationReady(true);
        },
        (error) => {
          console.error("Error getting location:", error.message);
          // Keep default location if geolocation fails
          setLocationReady(true);
        }
      );
    } else {
      alert("Geolocation is not supported by this browser.");
      setLocationReady(true);
    }
  };

  const recenterMap = () => {
    getCurrentLocation();
  };

  useEffect(() => {
    getCurrentLocation();
  }, []);

  return (
    <div className="relative min-h-screen bg-[#F8FAFC]">
      <SidebarWithNavbar />
      <div className="pt-16 px-2 sm:px-4 md:px-8 pb-20 sm:pb-24 flex-grow">
        <div className="w-full h-full relative">
          <Map
            {...mapViewState}
            onMove={evt => setMapViewState(evt.viewState)}
            style={{ width: "100%", height: "calc(100vh - 130px)" }}
            mapStyle="mapbox://styles/mapbox/streets-v11"
            mapboxAccessToken={MAPBOX_TOKEN}
          >
            {locationReady && (
              <>
                <Marker
                  latitude={currentLocation.latitude}
                  longitude={currentLocation.longitude}
                  anchor="bottom"
                >
                  <MapPin className="text-red-500 w-6 h-6" />
                </Marker>

              </>
            )}
          </Map>

          {/* Recenter button */}
          <button
            onClick={recenterMap}
            className="absolute top-4 right-4 bg-white hover:bg-[#F8FAFC] text-[#1E293B] p-2.5 rounded-xl shadow-sm border border-[#E2E8F0] transition-colors z-10"
            title="Center on my location"
          >
            <Navigation className="w-5 h-5" />
          </button>
        </div>
        <div className="bg-white border-t border-[#E2E8F0] p-3 fixed bottom-0 left-0 right-0 z-50">
          <div className="flex justify-around items-center max-w-md mx-auto">
            <div className="flex flex-col items-center min-w-0">
              <div
                className="bg-[#6C3CE1] text-white p-2.5 rounded-xl cursor-pointer hover:bg-[#5B31C7] transition-colors"
                onClick={handleLocationSharingClick}
              >
                <MapPin className="w-5 h-5" />
              </div>
              <span className="text-[10px] text-[#64748B] mt-1">Location</span>
            </div>

            <div className="flex flex-col items-center min-w-0">
              <button
                onClick={handleSOSButtonClick}
                className={`text-white p-4 rounded-full font-bold text-sm shadow-lg transition-colors ${isRecording ? "bg-[#991B1B] hover:bg-[#7F1D1D]" : "bg-[#EF4444] hover:bg-[#DC2626] shadow-red-500/30"
                  }`}
              >
                {isRecording ? "Stop" : "SOS"}
              </button>
              <span className="text-[10px] text-[#64748B] mt-1">Emergency</span>
            </div>

            <div className="flex flex-col items-center min-w-0">
              <div
                className="bg-[#6C3CE1] text-white p-2.5 rounded-xl cursor-pointer hover:bg-[#5B31C7] transition-colors"
                onClick={handleHelplineButtonClick}
              >
                <Phone className="w-5 h-5" />
              </div>
              <span className="text-[10px] text-[#64748B] mt-1">Helpline</span>
            </div>

            <div className="flex flex-col items-center min-w-0">
              <button
                onClick={handleAlert}
                className="bg-[#F59E0B] text-white p-2.5 rounded-xl cursor-pointer hover:bg-[#D97706] transition-colors"
              >
                <FaBell className="w-5 h-5" />
              </button>
              <span className="text-[10px] text-[#64748B] mt-1">Alert</span>
            </div>
          </div>
        </div>
      </div>
      <SahayyaChat />
    </div>
  );
}