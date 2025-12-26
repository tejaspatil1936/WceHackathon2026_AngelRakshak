import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { GoogleMap, useJsApiLoader, Marker, DirectionsRenderer } from '@react-google-maps/api';
import { auth, db } from '../firebase';
import { collection, getDocs } from 'firebase/firestore';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3002';
const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
const LIBRARIES = ['places'];

const mapContainerStyle = { width: '100%', height: '100%' };

const darkMapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#1a1a2e' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#1a1a2e' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#8B8B9E' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#2a2a3e' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#1a1a2e' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0e0e1a' }] },
  { featureType: 'poi', elementType: 'geometry', stylers: [{ color: '#1e1e32' }] },
  { featureType: 'transit', elementType: 'geometry', stylers: [{ color: '#1e1e32' }] },
];

const LocationSharing = () => {
  const navigate = useNavigate();
  const [currentPos, setCurrentPos] = useState(null);
  const [destination, setDestination] = useState(null);
  const [destinationName, setDestinationName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showSearch, setShowSearch] = useState(true);
  const [directions, setDirections] = useState(null);
  const [journeyActive, setJourneyActive] = useState(false);
  const [contacts, setContacts] = useState([]);
  const [startTime, setStartTime] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [routeInfo, setRouteInfo] = useState(null);
  const [watchId, setWatchId] = useState(null);
  const mapRef = useRef(null);
  const autocompleteServiceRef = useRef(null);
  const placesServiceRef = useRef(null);
  const searchInputRef = useRef(null);

  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: MAPS_API_KEY,
    libraries: LIBRARIES,
  });

  // Load contacts
  useEffect(() => {
    const loadContacts = async () => {
      const user = auth.currentUser;
      if (user) {
        try {
          const snap = await getDocs(collection(db, 'users', user.uid, 'contacts'));
          const list = [];
          snap.forEach(d => list.push({ id: d.id, ...d.data() }));
          setContacts(list);
        } catch (e) { console.error(e); }
      }
    };
    loadContacts();
  }, []);

  // Get initial position
  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => setCurrentPos({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setCurrentPos({ lat: 19.076, lng: 72.8777 }),
      { enableHighAccuracy: true }
    );
  }, []);

  // Watch position when journey is active
  useEffect(() => {
    if (journeyActive) {
      const id = navigator.geolocation.watchPosition(
        (pos) => setCurrentPos({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => console.error('Watch error:', err),
        { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
      );
      setWatchId(id);
      setStartTime(Date.now());
      return () => navigator.geolocation.clearWatch(id);
    }
  }, [journeyActive]);

  // Elapsed timer
  useEffect(() => {
    if (!journeyActive || !startTime) return;
    const interval = setInterval(() => setElapsed(Math.floor((Date.now() - startTime) / 1000)), 1000);
    return () => clearInterval(interval);
  }, [journeyActive, startTime]);

  const formatTime = (s) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  // ─── SEARCH / AUTOCOMPLETE ─────────────────────────────
  const handleSearchChange = (query) => {
    setSearchQuery(query);
    if (!query.trim() || !autocompleteServiceRef.current) {
      setSearchResults([]);
      return;
    }

    autocompleteServiceRef.current.getPlacePredictions(
      {
        input: query,
        location: currentPos ? new window.google.maps.LatLng(currentPos.lat, currentPos.lng) : undefined,
        radius: 50000,
      },
      (predictions, status) => {
        if (status === window.google.maps.places.PlacesServiceStatus.OK && predictions) {
          setSearchResults(predictions);
        } else {
          setSearchResults([]);
        }
      }
    );
  };

  const handleSelectPlace = (prediction) => {
    if (!placesServiceRef.current) return;

    placesServiceRef.current.getDetails(
      { placeId: prediction.place_id, fields: ['geometry', 'name', 'formatted_address'] },
      (place, status) => {
        if (status === window.google.maps.places.PlacesServiceStatus.OK && place?.geometry?.location) {
          const dest = {
            lat: place.geometry.location.lat(),
            lng: place.geometry.location.lng(),
          };
          setDestination(dest);
          setDestinationName(place.name || prediction.description);
          setSearchQuery(place.name || prediction.description);
          setSearchResults([]);
          setShowSearch(false);

          // Get directions
          fetchDirections(dest);

          // Pan map to show both points
          if (mapRef.current && currentPos) {
            const bounds = new window.google.maps.LatLngBounds();
            bounds.extend(currentPos);
            bounds.extend(dest);
            mapRef.current.fitBounds(bounds, { padding: 100 });
          }
        }
      }
    );
  };

  // ─── PIN ON MAP (click to set destination) ─────────────
  const handleMapClick = (e) => {
    if (journeyActive) return; // Don't change destination during active journey
    const clicked = { lat: e.latLng.lat(), lng: e.latLng.lng() };
    setDestination(clicked);
    setShowSearch(false);

    // Reverse geocode for name
    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ location: clicked }, (results, status) => {
      if (status === 'OK' && results[0]) {
        setDestinationName(results[0].formatted_address);
        setSearchQuery(results[0].formatted_address);
      } else {
        setDestinationName(`${clicked.lat.toFixed(4)}, ${clicked.lng.toFixed(4)}`);
      }
    });

    fetchDirections(clicked);
  };

  // ─── DIRECTIONS ────────────────────────────────────────
  const fetchDirections = (dest) => {
    if (!currentPos || !dest) return;

    const directionsService = new window.google.maps.DirectionsService();
    directionsService.route(
      {
        origin: currentPos,
        destination: dest,
        travelMode: window.google.maps.TravelMode.DRIVING,
      },
      (result, status) => {
        if (status === window.google.maps.DirectionsStatus.OK) {
          setDirections(result);
          const leg = result.routes[0].legs[0];
          setRouteInfo({
            distance: leg.distance.text,
            duration: leg.duration.text,
            endAddress: leg.end_address,
          });
        } else {
          console.error('Directions error:', status);
        }
      }
    );
  };

  // ─── JOURNEY CONTROLS ─────────────────────────────────
  const startJourney = () => {
    if (!destination) return;
    setJourneyActive(true);
    setShowSearch(false);
  };

  const endJourney = () => {
    setJourneyActive(false);
    if (watchId) navigator.geolocation.clearWatch(watchId);
    setWatchId(null);
    setDirections(null);
    setDestination(null);
    setDestinationName('');
    setRouteInfo(null);
    setSearchQuery('');
    setShowSearch(true);
    setElapsed(0);
    navigate('/homeMain');
  };

  const onMapLoad = useCallback((map) => {
    mapRef.current = map;
    // Init Places services
    autocompleteServiceRef.current = new window.google.maps.places.AutocompleteService();
    placesServiceRef.current = new window.google.maps.places.PlacesService(map);
  }, []);

  if (!isLoaded) {
    return (
      <div className="bg-background min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <span className="w-10 h-10 border-3 border-primary/30 border-t-primary rounded-full animate-spin"></span>
          <p className="text-on-surface-variant font-body">Loading map...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface font-body text-on-surface selection:bg-primary/30 min-h-screen relative overflow-hidden">
      {/* Map Canvas */}
      <div className="fixed inset-0 z-0">
        {currentPos && (
          <GoogleMap
            mapContainerStyle={mapContainerStyle}
            center={currentPos}
            zoom={15}
            onLoad={onMapLoad}
            onClick={handleMapClick}
            options={{
              styles: darkMapStyle,
              disableDefaultUI: true,
              zoomControl: false,
              clickableIcons: false,
            }}
          >
            {/* Current position marker */}
            <Marker
              position={currentPos}
              icon={{
                path: window.google?.maps?.SymbolPath?.CIRCLE,
                scale: 10,
                fillColor: '#FF8D8A',
                fillOpacity: 1,
                strokeColor: '#FF794B',
                strokeWeight: 3,
              }}
            />

            {/* Destination marker (if set & no directions yet or as backup) */}
            {destination && !directions && (
              <Marker
                position={destination}
                icon={{
                  path: window.google?.maps?.SymbolPath?.BACKWARD_CLOSED_ARROW,
                  scale: 6,
                  fillColor: '#A88CFB',
                  fillOpacity: 1,
                  strokeColor: '#7C4DFF',
                  strokeWeight: 2,
                }}
              />
            )}

            {/* Directions Route */}
            {directions && (
              <DirectionsRenderer
                directions={directions}
                options={{
                  suppressMarkers: false,
                  polylineOptions: {
                    strokeColor: '#FF8D8A',
                    strokeOpacity: 0.9,
                    strokeWeight: 5,
                  },
                  markerOptions: {
                    origin: {
                      icon: {
                        path: window.google?.maps?.SymbolPath?.CIRCLE,
                        scale: 8,
                        fillColor: '#FF8D8A',
                        fillOpacity: 1,
                        strokeColor: '#fff',
                        strokeWeight: 2,
                      }
                    }
                  }
                }}
              />
            )}
          </GoogleMap>
        )}
        <div className="absolute inset-0 map-gradient-overlay pointer-events-none"></div>
      </div>

      {/* ─── Top Overlay ──────────────────────────────── */}
      <div className="fixed top-0 left-0 right-0 p-4 z-50 space-y-3">
        {/* Nav Bar */}
        <div className="flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="w-12 h-12 rounded-full flex items-center justify-center bg-white/5 backdrop-blur-xl shadow-2xl border border-white/10 active:scale-95 transition-transform">
            <span className="material-symbols-outlined text-on-surface">arrow_back</span>
          </button>

          {journeyActive && (
            <div className="px-5 py-2.5 rounded-full bg-white/5 backdrop-blur-xl border border-white/10 flex items-center gap-2 shadow-2xl">
              <span className="w-2 h-2 bg-error rounded-full animate-pulse"></span>
              <span className="font-headline font-bold text-primary tracking-tight">{formatTime(elapsed)}</span>
            </div>
          )}

          <div className="px-4 py-2 rounded-full bg-white/5 backdrop-blur-xl border border-white/10 flex items-center gap-3 shadow-2xl">
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${journeyActive ? 'bg-tertiary' : 'bg-outline'}`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${journeyActive ? 'bg-tertiary' : 'bg-outline'}`}></span>
            </span>
            <span className="text-xs font-bold tracking-widest text-on-surface/90 uppercase">
              {journeyActive ? 'On Route' : destination ? 'Route Set' : 'Ready'}
            </span>
          </div>
        </div>

        {/* Search Bar */}
        {showSearch && !journeyActive && (
          <div className="relative animate-fadeIn">
            <div className="bg-surface-container-low/80 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl overflow-hidden">
              <div className="flex items-center px-5 py-4 gap-3">
                <span className="material-symbols-outlined text-on-surface-variant text-xl">search</span>
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Search destination..."
                  className="bg-transparent border-none p-0 w-full text-on-surface placeholder:text-outline focus:ring-0 text-base font-medium"
                  autoFocus
                />
                {searchQuery && (
                  <button onClick={() => { setSearchQuery(''); setSearchResults([]); }} className="text-on-surface-variant">
                    <span className="material-symbols-outlined text-lg">close</span>
                  </button>
                )}
              </div>

              {/* Search Results */}
              {searchResults.length > 0 && (
                <div className="border-t border-white/5 max-h-64 overflow-y-auto">
                  {searchResults.map((result) => (
                    <button
                      key={result.place_id}
                      onClick={() => handleSelectPlace(result)}
                      className="w-full px-5 py-3.5 flex items-start gap-4 hover:bg-white/5 transition-colors text-left"
                    >
                      <span className="material-symbols-outlined text-secondary mt-0.5 text-lg">location_on</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-on-surface font-medium text-sm truncate">
                          {result.structured_formatting?.main_text || result.description}
                        </p>
                        <p className="text-on-surface-variant text-xs truncate mt-0.5">
                          {result.structured_formatting?.secondary_text || ''}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Tip */}
            <p className="text-center text-on-surface-variant/60 text-[11px] mt-3 font-medium">
              Or tap anywhere on the map to pin a destination
            </p>
          </div>
        )}

        {/* Destination chip (when search is hidden) */}
        {destination && !showSearch && !journeyActive && (
          <button
            onClick={() => { setShowSearch(true); searchInputRef.current?.focus(); }}
            className="bg-surface-container-low/80 backdrop-blur-xl rounded-full border border-white/10 shadow-2xl px-5 py-3 flex items-center gap-3 w-full animate-fadeIn"
          >
            <span className="material-symbols-outlined text-secondary">location_on</span>
            <span className="text-on-surface font-medium text-sm truncate flex-1 text-left">{destinationName}</span>
            <span className="material-symbols-outlined text-on-surface-variant text-lg">edit</span>
          </button>
        )}
      </div>

      {/* ─── Bottom Panel ─────────────────────────────── */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-surface-container-low/60 backdrop-blur-[40px] rounded-t-xl border-t border-white/10 shadow-[0_-20px_50px_rgba(0,0,0,0.5)] animate-fadeIn" style={{ animationDelay: '0.2s', animationFillMode: 'both' }}>
        <div className="flex justify-center pt-4 pb-2">
          <div className="w-10 h-1 rounded-full bg-outline-variant/40"></div>
        </div>

        <div className="px-8 pb-10 pt-2 max-w-2xl mx-auto">
          {!journeyActive ? (
            /* Pre-Journey State */
            <div className="space-y-5">
              {/* Route Info */}
              {routeInfo && (
                <div className="flex items-center gap-4 p-4 rounded-lg bg-surface-container-highest/40 border border-white/5 animate-fadeIn">
                  <div className="flex-1 flex items-center gap-3">
                    <span className="material-symbols-outlined text-secondary text-xl">route</span>
                    <div>
                      <p className="text-on-surface font-semibold text-sm">{routeInfo.distance}</p>
                      <p className="text-on-surface-variant text-xs">Est. {routeInfo.duration}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-lg">shield_person</span>
                    <span className="text-on-surface-variant text-xs">{contacts.length} guardian(s)</span>
                  </div>
                </div>
              )}

              <div className="text-center">
                <h3 className="font-headline text-xl font-bold text-on-surface mb-1">
                  {destination ? 'Route Ready' : 'Start Safe Journey'}
                </h3>
                <p className="text-on-surface-variant text-sm">
                  {destination ? `To: ${destinationName}` : 'Search or tap the map to set your destination'}
                </p>
              </div>

              <button
                onClick={startJourney}
                disabled={!destination}
                className="w-full h-16 rounded-full bg-gradient-to-br from-primary to-tertiary text-on-primary-fixed font-headline font-extrabold text-lg shadow-[0_10px_30px_rgba(255,141,138,0.3)] transition-all active:scale-[0.98] flex items-center justify-center gap-3 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <span className="material-symbols-outlined">navigation</span>
                Start Journey
              </button>
            </div>
          ) : (
            /* Active Journey State */
            <div className="space-y-5">
              {/* Journey Stats */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-lg bg-surface-container-highest/40 border border-white/5 text-center">
                  <span className="text-[10px] font-bold text-secondary tracking-widest uppercase block mb-1">Distance</span>
                  <p className="text-on-surface font-semibold text-sm">{routeInfo?.distance || '--'}</p>
                </div>
                <div className="p-3 rounded-lg bg-surface-container-highest/40 border border-white/5 text-center">
                  <span className="text-[10px] font-bold text-tertiary tracking-widest uppercase block mb-1">ETA</span>
                  <p className="text-on-surface font-semibold text-sm">{routeInfo?.duration || '--'}</p>
                </div>
                <div className="p-3 rounded-lg bg-surface-container-highest/40 border border-white/5 text-center">
                  <span className="text-[10px] font-bold text-primary tracking-widest uppercase block mb-1">Elapsed</span>
                  <p className="text-on-surface font-semibold text-sm">{formatTime(elapsed)}</p>
                </div>
              </div>

              {/* Destination */}
              <div className="flex items-center gap-3 px-1">
                <span className="material-symbols-outlined text-secondary">location_on</span>
                <p className="text-on-surface text-sm font-medium truncate">{destinationName}</p>
              </div>

              <button
                onClick={endJourney}
                className="w-full h-16 rounded-full bg-gradient-to-br from-primary to-tertiary text-on-primary-fixed font-headline font-extrabold text-lg shadow-[0_10px_30px_rgba(255,141,138,0.3)] transition-transform active:scale-[0.98] flex items-center justify-center gap-3"
              >
                <span className="material-symbols-outlined">check_circle</span>
                I've Arrived
              </button>
            </div>
          )}
        </div>
      </div>

      {/* SOS Floating Button */}
      <button
        onClick={() => navigate('/homeMain')}
        className="fixed right-6 bottom-72 z-50 w-16 h-16 rounded-full bg-error flex items-center justify-center text-on-error shadow-[0_0_40px_rgba(213,61,24,0.4)] group"
      >
        <span className="absolute inset-0 rounded-full bg-error animate-ping opacity-20"></span>
        <span className="material-symbols-outlined text-3xl transition-transform group-active:scale-125" style={{ fontVariationSettings: "'FILL' 1" }}>emergency</span>
      </button>

      {/* Map Controls */}
      <div className="fixed left-6 bottom-72 z-10 flex flex-col gap-3">
        <button
          onClick={() => mapRef.current?.panTo(currentPos)}
          className="w-10 h-10 rounded-full bg-white/5 backdrop-blur-md border border-white/10 flex items-center justify-center text-on-surface-variant"
        >
          <span className="material-symbols-outlined text-xl">my_location</span>
        </button>
        {destination && (
          <button
            onClick={() => {
              setDestination(null);
              setDestinationName('');
              setDirections(null);
              setRouteInfo(null);
              setSearchQuery('');
              setShowSearch(true);
            }}
            className="w-10 h-10 rounded-full bg-white/5 backdrop-blur-md border border-white/10 flex items-center justify-center text-on-surface-variant"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default LocationSharing;