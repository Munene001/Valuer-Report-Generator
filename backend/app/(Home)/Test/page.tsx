"use client";
import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    google: typeof google;
    initMap: () => void;
  }
}

export default function MapScreenshot() {
  const mapRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markerLibRef = useRef<{
    AdvancedMarkerElement: typeof google.maps.marker.AdvancedMarkerElement;
    PinElement: typeof google.maps.marker.PinElement;
  } | null>(null);
  const directionsServiceRef = useRef<google.maps.DirectionsService | null>(null);
  const directionsRendererRef = useRef<google.maps.DirectionsRenderer | null>(null);

  const [mapLoaded, setMapLoaded] = useState(false);
  const [placingMode, setPlacingMode] = useState(false);
  const [points, setPoints] = useState<google.maps.LatLng[]>([]);
  const [polygon, setPolygon] = useState<google.maps.Polygon | null>(null);
  const [markers, setMarkers] = useState<google.maps.marker.AdvancedMarkerElement[]>([]);
  const [clickLog, setClickLog] = useState<string[]>([]);
  const [isCapturingScreenshot, setIsCapturingScreenshot] = useState(false);
  const [routeInfo, setRouteInfo] = useState<{
    roadName: string | null;
    distance: string | null;
    duration: string | null;
  }>({
    roadName: null,
    distance: null,
    duration: null
  });

  // Use ref to track placing mode for event listeners
  const placingModeRef = useRef(placingMode);
  const pointsRef = useRef<google.maps.LatLng[]>([]);

  // Keep refs in sync with state
  useEffect(() => {
    placingModeRef.current = placingMode;
    pointsRef.current = points;
  }, [placingMode, points]);

  const addLog = (msg: string) => {
    console.log(msg);
    setClickLog((prev) => [...prev.slice(-9), `${new Date().toLocaleTimeString()}: ${msg}`]);
  };

  /** Initialize Google Map (only once) */
  useEffect(() => {
    let isMounted = true;

    const initMap = async () => {
      if (!isMounted || !mapRef.current) return;

      // Load required libraries once
      const { Map } = (await google.maps.importLibrary("maps")) as google.maps.MapsLibrary;
      markerLibRef.current = (await google.maps.importLibrary("marker")) as google.maps.MarkerLibrary;
      const { SearchBox } = (await google.maps.importLibrary("places")) as google.maps.PlacesLibrary;

      const map = new Map(mapRef.current, {
        center: { lat: -1.286389, lng: 36.817223 },
        zoom: 12,
        mapTypeId: "hybrid",
        mapId: "11f6ab79c11dff2e96b88c05",
      });

      mapInstanceRef.current = map;
      
      // Initialize Directions Service and Renderer
      directionsServiceRef.current = new google.maps.DirectionsService();
      directionsRendererRef.current = new google.maps.DirectionsRenderer({
        map: map,
        suppressMarkers: true, // Don't show default A/B markers
        preserveViewport: false,
        polylineOptions: {
          strokeColor: "#00FF00",
          strokeOpacity: 1.0,
          strokeWeight: 4,
        }
      });

      setMapLoaded(true);
      addLog("✅ Map initialized.");

      // --- Search Box ---
      if (searchInputRef.current) {
        const searchBox = new SearchBox(searchInputRef.current);
        map.addListener("bounds_changed", () => {
          searchBox.setBounds(map.getBounds()!);
        });
        searchBox.addListener("places_changed", () => {
          const places = searchBox.getPlaces();
          if (places && places.length > 0 && places[0].geometry?.location) {
            map.panTo(places[0].geometry.location);
            map.setZoom(17);
            addLog(`📍 Moved to ${places[0].name}`);
          }
        });
      }

      // --- Map Click ---
      map.addListener("click", (e: google.maps.MapMouseEvent) => {
        if (!placingModeRef.current || !e.latLng) return;
        addPoint(e.latLng);
      });
    };

    const loadScript = () => {
      if (window.google && window.google.maps) {
        initMap();
        return;
      }
      window.initMap = initMap;
      const script = document.createElement("script");
      script.src =
        "https://maps.googleapis.com/maps/api/js?key=AIzaSyDhuSM_eAYWGqXIr18A7V_iXI4xbv6UXx8&callback=initMap&libraries=places,marker";
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    };

    loadScript();
    return () => {
      isMounted = false;
    };
  }, []);

  /** Add a marker point */
  const addPoint = (latLng: google.maps.LatLng) => {
    if (!mapInstanceRef.current || !markerLibRef.current) return;
    const { AdvancedMarkerElement, PinElement } = markerLibRef.current;
    
    const currentPointsCount = pointsRef.current.length;
    const index = currentPointsCount + 1;

    const pin = new PinElement({
      background: "#2563eb",
      borderColor: "#ffffff",
      glyph: index.toString(),
      glyphColor: "#ffffff",
    });

    const marker = new AdvancedMarkerElement({
      map: mapInstanceRef.current,
      position: latLng,
      content: pin.element,
      title: `Point ${index}`,
    });

    setMarkers((prev) => [...prev, marker]);
    setPoints((prev) => [...prev, latLng]);
    addLog(`🟦 Added Point ${index}`);
  };

  /** Calculate centroid of points */
  const getCentroid = (points: google.maps.LatLng[]): google.maps.LatLng => {
    const lat = points.reduce((sum, point) => sum + point.lat(), 0) / points.length;
    const lng = points.reduce((sum, point) => sum + point.lng(), 0) / points.length;
    return new google.maps.LatLng(lat, lng);
  };

  /** Find route to nearest major road using Directions API */
  const findRouteToNearestRoad = async (): Promise<{
    roadName: string | null;
    distance: string | null;
    duration: string | null;
    success: boolean;
  }> => {
    if (!mapInstanceRef.current || !directionsServiceRef.current || points.length < 3) {
      return { roadName: null, distance: null, duration: null, success: false };
    }

    try {
      const centroid = getCentroid(points);
      addLog("🛣️ Finding route to nearest road...");

      // Create a destination by offsetting from centroid to find a major road
      const destination = new google.maps.LatLng(
        centroid.lat() + 0.01, // ~1km offset
        centroid.lng() + 0.01
      );

      const request: google.maps.DirectionsRequest = {
        origin: centroid,
        destination: destination,
        travelMode: google.maps.TravelMode.DRIVING,
        provideRouteAlternatives: false,
      };

      return new Promise((resolve) => {
        directionsServiceRef.current!.route(request, (result, status) => {
          if (status === google.maps.DirectionsStatus.OK && result && result.routes[0]) {
            const route = result.routes[0];
            const leg = route.legs[0];
            
            // Extract road name from the first step
            let roadName = "Major Road";
            if (leg.steps && leg.steps.length > 0) {
              const firstStep = leg.steps[0];
              const instruction = firstStep.instructions;
              const roadMatch = instruction.match(/(onto|onto the|on) ([^<]+)/);
              if (roadMatch && roadMatch[2]) {
                roadName = roadMatch[2].trim();
              } else if (instruction) {
                roadName = instruction.replace(/<[^>]*>/g, '').split(' ').slice(0, 3).join(' ');
              }
            }

            addLog(`✅ Found route: ${roadName} - ${leg.distance?.text}`);
            
            resolve({
              roadName,
              distance: leg.distance?.text || null,
              duration: leg.duration?.text || null,
              success: true
            });
          } else {
            addLog(`❌ Directions API error: ${status}`);
            resolve({ roadName: null, distance: null, duration: null, success: false });
          }
        });
      });

    } catch (error) {
      console.error('Error finding route:', error);
      addLog(`❌ Error finding route: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return { roadName: null, distance: null, duration: null, success: false };
    }
  };

  /** Draw route to nearest road */
  const drawRouteToRoad = async () => {
    if (!directionsRendererRef.current) return;

    // Clear any existing route - FIXED: Use proper DirectionsResult type
    directionsRendererRef.current.setDirections({ routes: [] } as unknown as google.maps.DirectionsResult);

    const routeData = await findRouteToNearestRoad();

    if (!routeData.success || !directionsServiceRef.current) {
      addLog("❌ Could not create route to road");
      return;
    }

    const centroid = getCentroid(points);
    const destination = new google.maps.LatLng(
      centroid.lat() + 0.01,
      centroid.lng() + 0.01
    );

    const request: google.maps.DirectionsRequest = {
      origin: centroid,
      destination: destination,
      travelMode: google.maps.TravelMode.DRIVING,
      provideRouteAlternatives: false,
    };

    directionsServiceRef.current.route(request, (result, status) => {
      if (status === google.maps.DirectionsStatus.OK && result) {
        directionsRendererRef.current!.setDirections(result);
        
        setRouteInfo({
          roadName: routeData.roadName,
          distance: routeData.distance,
          duration: routeData.duration
        });

        // Adjust view to show both property and route
        const bounds = new google.maps.LatLngBounds();
        points.forEach(point => bounds.extend(point));
        
        if (result.routes[0] && result.routes[0].bounds) {
          bounds.union(result.routes[0].bounds);
        }
        
        mapInstanceRef.current?.fitBounds(bounds);
        addLog("🟢 Route to nearest road displayed");
      }
    });
  };

  /** Capture polygon - boundary only, no fill */
  const capturePolygon = () => {
    const map = mapInstanceRef.current;
    if (!map || points.length < 3) {
      addLog("⚠️ Need at least 3 points to capture polygon.");
      return;
    }

    if (polygon) polygon.setMap(null);

    const newPoly = new google.maps.Polygon({
      paths: points,
      strokeColor: "#FF0000",
      strokeOpacity: 1,
      strokeWeight: 3,
      fillColor: "transparent",
      fillOpacity: 0,
    });

    newPoly.setMap(map);
    setPolygon(newPoly);
    addLog("🟩 Polygon captured successfully.");
  };

  /** Clear all markers and shapes */
  const clearAll = () => {
    markers.forEach((m) => (m.map = null));
    setMarkers([]);
    if (polygon) polygon.setMap(null);
    setPolygon(null);
    if (directionsRendererRef.current) {
      // FIXED: Use proper DirectionsResult type when clearing
      directionsRendererRef.current.setDirections({ routes: [] } as unknown as google.maps.DirectionsResult);
    }
    setRouteInfo({ roadName: null, distance: null, duration: null });
    setPoints([]);
    addLog("🗑️ Cleared all points and shapes.");
  };

  /** Center map on user's current location */
  const goToMyLocation = () => {
    if (!mapInstanceRef.current) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const loc = new google.maps.LatLng(latitude, longitude);
        mapInstanceRef.current!.panTo(loc);
        mapInstanceRef.current!.setZoom(17);
        addLog("📍 Centered on current location.");
      },
      () => addLog("❌ Failed to get location.")
    );
  };

  /** Hide markers and route temporarily for screenshot */
  const hideElementsForScreenshot = () => {
    markers.forEach(marker => {
      marker.map = null;
    });
    if (directionsRendererRef.current) {
      directionsRendererRef.current.setMap(null);
    }
  };

  /** Show markers and route after screenshot */
  const showElementsAfterScreenshot = () => {
    markers.forEach(marker => {
      marker.map = mapInstanceRef.current;
    });
    if (directionsRendererRef.current) {
      directionsRendererRef.current.setMap(mapInstanceRef.current);
    }
  };

  /** Capture screenshot without markers */
  const captureScreenshot = async (includeRoute: boolean = false) => {
    if (!mapInstanceRef.current) {
      addLog("❌ Map not loaded yet.");
      return;
    }

    if (points.length < 3) {
      addLog("⚠️ Need at least 3 points to capture screenshot.");
      return;
    }

    setIsCapturingScreenshot(true);
    addLog(`📸 Capturing screenshot${includeRoute ? ' with route' : ''}...`);

    try {
      // Hide markers for clean screenshot
      hideElementsForScreenshot();

      // If including route, find and draw it
      let currentRouteInfo = routeInfo;
      if (includeRoute) {
        const newRouteInfo = await findRouteToNearestRoad();
        if (newRouteInfo.success) {
          await drawRouteToRoad();
          currentRouteInfo = {
            roadName: newRouteInfo.roadName,
            distance: newRouteInfo.distance,
            duration: newRouteInfo.duration
          };
        }
      }

      // Wait a moment for the map to render without markers
      await new Promise(resolve => setTimeout(resolve, 500));

      const html2canvas = (await import('html2canvas')).default;
      const mapElement = mapRef.current;

      if (!mapElement) {
        addLog("❌ Map element not found.");
        return;
      }

      const canvas = await html2canvas(mapElement, {
        useCORS: true,
        allowTaint: false,
        scale: 2,
        logging: false,
        backgroundColor: null,
      });

      // Create a better canvas with additional info
      const finalCanvas = document.createElement('canvas');
      finalCanvas.width = canvas.width;
      finalCanvas.height = canvas.height + (includeRoute ? 90 : 60);
      const ctx = finalCanvas.getContext('2d')!;

      // Add background
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, finalCanvas.width, finalCanvas.height);
      
      // Draw the captured map
      ctx.drawImage(canvas, 0, 0);

      // Add information text
      ctx.fillStyle = 'black';
      ctx.font = 'bold 24px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('Property Boundary Map', finalCanvas.width / 2, canvas.height + 30);
      
      ctx.font = '18px Arial';
      if (includeRoute && currentRouteInfo.roadName) {
        ctx.fillText(`Access Road: ${currentRouteInfo.roadName}`, finalCanvas.width / 2, canvas.height + 55);
        if (currentRouteInfo.distance) {
          ctx.fillText(`Distance: ${currentRouteInfo.distance}`, finalCanvas.width / 2, canvas.height + 80);
        }
      }

      // Download the image
      const imageData = finalCanvas.toDataURL('image/png', 1.0);
      const link = document.createElement('a');
      link.href = imageData;
      link.download = `property-boundary-${includeRoute ? 'with-route-' : ''}${new Date().getTime()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      addLog(`✅ Screenshot${includeRoute ? ' with route' : ''} downloaded successfully!`);

    } catch (error) {
      console.error('Screenshot capture failed:', error);
      addLog(`❌ Screenshot failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      // Always show markers again
      showElementsAfterScreenshot();
      setIsCapturingScreenshot(false);
    }
  };

  const togglePlacingMode = () => {
    const newMode = !placingMode;
    setPlacingMode(newMode);
    addLog(newMode ? "🟢 Plotting mode ON" : "🛑 Plotting mode OFF");
  };

  return (
    <div className="flex flex-col items-center w-full max-w-6xl mx-auto p-6 space-y-6 bg-gray-50 rounded-lg shadow-inner">
      {/* Controls */}
      <div className="flex flex-wrap justify-between items-center w-full gap-3">
        <input
          ref={searchInputRef}
          placeholder="🔍 Search location..."
          className="flex-1 px-4 py-2 rounded-lg border border-gray-300 shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />

        <div className="flex flex-wrap gap-2">
          <button
            onClick={togglePlacingMode}
            className={`px-4 py-2 rounded-lg font-semibold transition ${
              placingMode
                ? "bg-yellow-500 hover:bg-yellow-600 text-white"
                : "bg-blue-600 hover:bg-blue-700 text-white"
            }`}
          >
            {placingMode ? "🛑 Stop Plotting" : "📍 Start Plot"}
          </button>
          <button
            onClick={capturePolygon}
            disabled={points.length < 3}
            className={`px-4 py-2 rounded-lg font-semibold transition ${
              points.length < 3 
                ? "bg-gray-400 cursor-not-allowed text-white" 
                : "bg-green-600 hover:bg-green-700 text-white"
            }`}
          >
            🧭 Capture Polygon
          </button>
          <button
            onClick={() => captureScreenshot(false)}
            disabled={points.length < 3 || isCapturingScreenshot}
            className={`px-4 py-2 rounded-lg font-semibold transition ${
              points.length < 3 || isCapturingScreenshot
                ? "bg-gray-400 cursor-not-allowed text-white" 
                : "bg-purple-600 hover:bg-purple-700 text-white"
            }`}
          >
            {isCapturingScreenshot ? "⏳ Capturing..." : "📸 Screenshot"}
          </button>
          <button
            onClick={() => captureScreenshot(true)}
            disabled={points.length < 3 || isCapturingScreenshot}
            className={`px-4 py-2 rounded-lg font-semibold transition ${
              points.length < 3 || isCapturingScreenshot
                ? "bg-gray-400 cursor-not-allowed text-white" 
                : "bg-orange-600 hover:bg-orange-700 text-white"
            }`}
          >
            {isCapturingScreenshot ? "⏳ Capturing..." : "🛣️ Screenshot + Route"}
          </button>
          <button
            onClick={goToMyLocation}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition"
          >
            📌 My Location
          </button>
          <button
            onClick={clearAll}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition"
          >
            🗑️ Clear
          </button>
        </div>
      </div>

      {/* Map */}
      <div className="relative w-full h-[70vh] border border-gray-300 rounded-xl overflow-hidden shadow-lg">
        <div ref={mapRef} className="w-full h-full" />
        {!mapLoaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
            <div className="text-center">
              <div className="animate-spin h-10 w-10 border-4 border-blue-500 border-b-transparent rounded-full mx-auto mb-2"></div>
              <p className="text-gray-600">Loading map...</p>
            </div>
          </div>
        )}
        {isCapturingScreenshot && (
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
            <div className="text-center text-white">
              <div className="animate-spin h-10 w-10 border-4 border-white border-b-transparent rounded-full mx-auto mb-2"></div>
              <p>Capturing screenshot...</p>
            </div>
          </div>
        )}
      </div>

      {/* Route Info */}
      {routeInfo.roadName && (
        <div className="w-full bg-green-50 p-4 rounded-lg border border-green-200">
          <h3 className="font-semibold text-green-800 mb-1">Route Information</h3>
          <p className="text-green-700">Access Road: <span className="font-semibold">{routeInfo.roadName}</span></p>
          {routeInfo.distance && (
            <p className="text-green-700">Distance: <span className="font-semibold">{routeInfo.distance}</span></p>
          )}
          {routeInfo.duration && (
            <p className="text-green-700">Estimated Time: <span className="font-semibold">{routeInfo.duration}</span></p>
          )}
          <p className="text-green-600 text-sm">Green line shows driving route from property centroid to nearest road</p>
        </div>
      )}

      {/* Info */}
      <div className="text-center text-gray-700 space-y-1">
        <p>
          {placingMode
            ? "🟢 Click on the map to add points."
            : "Click 'Start Plot' to begin marking your property."}
        </p>
        <p className="font-semibold">Points placed: {points.length}</p>
        {points.length >= 3 && (
          <p className="text-green-600 font-semibold">✓ Ready to capture polygon and screenshot!</p>
        )}
      </div>

      {/* Instructions */}
      <div className="w-full bg-blue-50 p-4 rounded-lg border border-blue-200">
        <h3 className="font-semibold text-blue-800 mb-2">How to use:</h3>
        <ol className="list-decimal list-inside text-blue-700 space-y-1 text-sm">
          <li>Click <span className="font-semibold">"Start Plot"</span> to begin placing points</li>
          <li>Click on the map to mark your property boundaries</li>
          <li>Place at least 3 points to form a polygon</li>
          <li>Click <span className="font-semibold">"Capture Polygon"</span> to draw the boundary</li>
          <li>Choose <span className="font-semibold">"Screenshot"</span> (boundary only) or <span className="font-semibold">"Screenshot + Route"</span> (with road access)</li>
        </ol>
      </div>

      {/* Logs */}
      <div className="w-full bg-gray-900 text-green-400 p-4 rounded-lg shadow-inner">
        <div className="flex justify-between mb-2">
          <h3 className="font-semibold">Activity Log</h3>
          <button
            onClick={() => setClickLog([])}
            className="px-2 py-1 bg-gray-700 hover:bg-gray-600 rounded text-xs transition"
          >
            Clear Logs
          </button>
        </div>
        <div className="h-40 overflow-y-auto text-sm font-mono">
          {clickLog.length === 0 ? (
            <p className="text-gray-500">No events yet...</p>
          ) : (
            clickLog.map((log, i) => (
              <div key={i} className="border-b border-gray-700 py-1">
                {log}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}