import { useState, useEffect, useCallback } from "react";
import Map, { Marker, NavigationControl, Source, Layer } from "react-map-gl";
import { Geolocation } from "@capacitor/geolocation";
import { Toast } from "@capacitor/toast";
import "mapbox-gl/dist/mapbox-gl.css";
import { FaMapMarkerAlt, FaShareAlt } from "react-icons/fa";
import NavBar from "../components/Navbar";
// Replace with your Mapbox token
const MAPBOX_TOKEN = "pk.eyJ1IjoidGVqYXMxOTM2IiwiYSI6ImNtNXk1b3p6aTBmN3oycW45anIxeGIyeGYifQ.g8zrtImUGHjJyyp0vn1fmA";

export default function LocationSharing() {
  const [currentLocation, setCurrentLocation] = useState(null);
  const [destination, setDestination] = useState(null);
  const [route, setRoute] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [contacts] = useState([]);

  // Fetch user location on initial render
  useEffect(() => {
    const fetchLocation = async () => {
      try {
        const position = await Geolocation.getCurrentPosition();
        setCurrentLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      } catch (error) {
        console.error("Error fetching location:", error);
        alert("Failed to fetch location. Please ensure location permissions are enabled.");
      } finally {
        setLoading(false);
      }
    };

    fetchLocation();
  }, []);

  // Fetch route whenever currentLocation or destination is updated
  const fetchRoute = useCallback(async () => {
    if (!currentLocation || !destination) return;

    const routeUrl = `https://api.mapbox.com/directions/v5/mapbox/driving/${currentLocation.longitude},${currentLocation.latitude};${destination.longitude},${destination.latitude}?access_token=${MAPBOX_TOKEN}&alternatives=false&geometries=geojson`;

    try {
      const response = await fetch(routeUrl);
      const data = await response.json();

      if (data.routes && data.routes.length > 0) {
        setRoute(data.routes[0]); // Set the route details
      } else {
        alert("No route found");
      }
    } catch (error) {
      console.error("Error fetching route:", error);
      alert("Failed to fetch route.");
    }
  }, [currentLocation, destination]);

  useEffect(() => {
    fetchRoute();
  }, [currentLocation, destination, fetchRoute]);

  const handleSendToWhatsApp = async () => {
    const token = "EAAIPvHcyUqEBOwK2TuPDP1haCwTJZAabAhuW4Irdedr8x9PAZAZCtT891INY8fWsXzWpUQWGjSeFIphok08qL45L09StecdU9ZARnluyTZCKH3J2KcbXHc7y5u8eZAcNl2N7iPUqeiZAgc5hHoWUu320ZCizvxL1tkioiQeu6TOWlNhNL3AUwbt9IhRWstzmegklNakU5fHnIqemZAcjTplWlK2PAw6ZB4jAiiE7sZD";
    const phoneNumberId = "63101734927848";
    const recipient = '+15551538197'; // Replace with the recipient's phone number

    const data = {
      messaging_product: "whatsapp",
      to: recipient,
      type: "text",  // Change this to "video" if sending video
      text: {
        body: "Emergency! My location: https://maps.google.com/?q=LAT,LONG"
      },
    };

    try {
      await axios.post(
        `https://graph.facebook.com/v16.0/${phoneNumberId}/messages`,
        data,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      alert("Message sent successfully!");
    } catch (error) {
      console.error("Error sending message:", error);
      alert("Failed to send message.");
    }
  };

  // Handle location selection from the map
  const handleLocationSelection = (e) => {
    const { lngLat } = e;
    setSelectedLocation({
      latitude: lngLat.lat,
      longitude: lngLat.lng,
    });

    // Set the destination as the selected location
    setDestination({
      latitude: lngLat.lat,
      longitude: lngLat.lng,
    });
  };

  // Send live location to Discord
  const sendLocationToDiscord = () => {
    if (!currentLocation || !route) {
      alert("Location or route not available");
      return;
    }

    const routeInstructions = route.legs[0].steps.map((step) => step.maneuver.instruction).join("\n");

    const discordWebhookUrl = "https://discord.com/api/webhooks/1329138480764424294/ApXOIfyGBzZHmTwWjMJ5AVXh6C-VCOO6B51wenQq42J-S-mjjMMC8YhMnB0lpBE-U5WB";

    fetch(discordWebhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        content: `
          Emergency: User's current location: https://www.google.com/maps?q=${currentLocation.latitude},${currentLocation.longitude}
          Directions: 
          ${routeInstructions}
          Route Path: https://www.google.com/maps/dir/?api=1&origin=${currentLocation.latitude},${currentLocation.longitude}&destination=${destination.latitude},${destination.longitude}
        `,
      }),
    })
      .then(() => {
        Toast.show({
          text: "Location shared to Discord!",
        });
      })
      .catch((error) => {
        console.error("Error sharing location:", error);
        alert("Failed to share location.");
      });
  };

  // Send live location to Telegram (Both Bots)
  const sendLocationToTelegram = async () => {
    if (!currentLocation || !route) {
      alert("Location or route not available");
      return;
    }

    // Primary Telegram Bot Configuration
    const telegramBotToken1 = "7885100490:AAH_dz4DXJBQhZyQo2VfpoEfhjK5sMwLBEk";
    const telegramChatId1 = "7329742224";

    // Secondary Telegram Bot Configuration
    const telegramBotToken2 = "7493494950:AAFJYlKs4yw--Pv_gC-CJXVYR7FfprWKbsA";
    const telegramChatId2 = "7329742224";

    const routeInstructions = route.legs[0].steps.map((step) => step.maneuver.instruction).join("\n");

    const message = `🚨 **Emergency Location Share from Sahayya**
    
📍 Current Location: https://www.google.com/maps?q=${currentLocation.latitude},${currentLocation.longitude}

🗺️ Route Directions:
${routeInstructions}

🔗 Full Route: https://www.google.com/maps/dir/?api=1&origin=${currentLocation.latitude},${currentLocation.longitude}&destination=${destination.latitude},${destination.longitude}

⏰ Timestamp: ${new Date().toLocaleString()}`;

    const sendToBot = async (botToken, chatId, botName) => {
      const telegramApiUrl = `https://api.telegram.org/bot${botToken}/sendMessage`;

      try {
        const response = await fetch(telegramApiUrl, {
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
          console.log(`Location shared to ${botName} successfully!`);
        } else {
          console.error(`Failed to share location to ${botName}`);
        }
      } catch (error) {
        console.error(`Error sharing location to ${botName}:`, error);
      }
    };

    try {
      // Send to both bots simultaneously
      await Promise.all([
        sendToBot(telegramBotToken1, telegramChatId1, "Primary Telegram Bot"),
        sendToBot(telegramBotToken2, telegramChatId2, "Secondary Telegram Bot")
      ]);

      Toast.show({
        text: "Location shared to both Telegram bots!",
      });
    } catch (error) {
      console.error("Error sharing location to Telegram:", error);
      alert("Failed to share location to Telegram.");
    }
  };

  // Prepare the path as a GeoJSON object
  const geojsonPath = route
    ? {
      type: "FeatureCollection",
      features: [
        {
          type: "Feature",
          geometry: {
            type: "LineString",
            coordinates: route.geometry.coordinates, // Use the coordinates from the route API
          },
        },
      ],
    }
    : null;

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <NavBar />
      <div className="pt-20 pb-8 px-4 flex flex-col items-center">
        <h1 className="text-2xl font-bold text-[#1E293B] mb-6 text-center">Live Location Sharing</h1>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="loader"></div>
            <span className="ml-3 text-sm text-[#64748B]">Fetching location...</span>
          </div>
        ) : currentLocation ? (
          <div className="w-full max-w-4xl mb-6 rounded-xl overflow-hidden border border-[#E2E8F0]" style={{ height: 'calc(100vh - 300px)', minHeight: '400px' }}>
            <Map
              initialViewState={{
                latitude: currentLocation.latitude,
                longitude: currentLocation.longitude,
                zoom: 13,
              }}
              style={{ width: "100%", height: "100%" }}
              mapStyle="mapbox://styles/mapbox/streets-v11"
              mapboxAccessToken={MAPBOX_TOKEN}
              onClick={handleLocationSelection}
            >
              <Marker latitude={currentLocation.latitude} longitude={currentLocation.longitude}>
                <FaMapMarkerAlt className="text-[#EF4444] text-xl" />
              </Marker>

              {selectedLocation && (
                <Marker
                  latitude={selectedLocation.latitude}
                  longitude={selectedLocation.longitude}
                >
                  <FaMapMarkerAlt className="text-[#6C3CE1] text-xl" />
                </Marker>
              )}

              {route && geojsonPath && (
                <Source id="route" type="geojson" data={geojsonPath}>
                  <Layer
                    id="route-line"
                    type="line"
                    source="route"
                    paint={{
                      "line-color": "#6C3CE1",
                      "line-width": 4,
                    }}
                  />
                </Source>
              )}

              <NavigationControl position="top-left" />
            </Map>
          </div>
        ) : (
          <div className="flex items-center justify-center h-64 text-[#64748B]">
            <p className="text-sm">Location unavailable. Please enable location permissions.</p>
          </div>
        )}

        {route && (
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 shadow-sm mb-4 w-full max-w-md">
            <h3 className="font-semibold text-base text-[#1E293B] mb-2">Route Information</h3>
            <p className="text-sm text-[#64748B]">Distance: {(route.distance / 1000).toFixed(2)} km</p>
            <p className="text-sm text-[#64748B]">Duration: {Math.round(route.duration / 60)} min</p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 w-full max-w-md">
          <button
            onClick={sendLocationToDiscord}
            className="bg-[#6C3CE1] hover:bg-[#5B31C7] text-white py-3 px-6 rounded-xl flex items-center justify-center transition-colors text-sm font-medium"
          >
            <FaShareAlt className="mr-2" />
            Share to Discord
          </button>

          <button
            onClick={sendLocationToTelegram}
            className="bg-[#6C3CE1] hover:bg-[#5B31C7] text-white py-3 px-6 rounded-xl flex items-center justify-center transition-colors text-sm font-medium"
          >
            <FaShareAlt className="mr-2" />
            Share to Telegram
          </button>
        </div>
      </div>
    </div>
  );
}