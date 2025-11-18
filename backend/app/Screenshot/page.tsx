// app/components/MapScreenshot.tsx
"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Button from "../components/ui/button";
import RouteInfo from "./components/routeInfo";
import ActivityLogs from "./components/activityLogs";

declare global {
  interface Window {
    google: typeof google;
    initMap: () => void;
  }
}

export default function MapScreenshot() {
  const searchInputRef = useRef<HTMLInputElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markerLibRef = useRef<{
    AdvancedMarkerElement: typeof google.maps.marker.AdvancedMarkerElement;
    PinElement: typeof google.maps.marker.PinElement;
  } | null>(null);
  const directionsServiceRef = useRef<google.maps.DirectionsService | null>(null);
  const directionsRendererRef = useRef<google.maps.DirectionsRenderer | null>(null);
  
  // Refs for mode tracking
  const placingModeRef = useRef(false);
  const roadSelectionModeRef = useRef(false);
  const pointsRef = useRef<google.maps.LatLng[]>([]);

  const [mapLoaded, setMapLoaded] = useState(false);
  const [placingMode, setPlacingMode] = useState(false);
  const [roadSelectionMode, setRoadSelectionMode] = useState(false);
  const [points, setPoints] = useState<google.maps.LatLng[]>([]);
  const [polygon, setPolygon] = useState<google.maps.Polygon | null>(null);
  const [markers, setMarkers] = useState<google.maps.marker.AdvancedMarkerElement[]>([]);
  const [roadMarkers, setRoadMarkers] = useState<google.maps.marker.AdvancedMarkerElement[]>([]);
  const [roadConnectionLines, setRoadConnectionLines] = useState<google.maps.Polyline[]>([]);
  const [clickLog, setClickLog] = useState<string[]>([]);
  const [isCapturingScreenshot, setIsCapturingScreenshot] = useState(false);
  const [routeInfo, setRouteInfo] = useState<{
    roadName: string | null;
    distance: string | null;
    duration: string | null;
  }>({
    roadName: null,
    distance: null,
    duration: null,
  });

  // Keep refs in sync with state
  useEffect(() => {
    placingModeRef.current = placingMode;
    roadSelectionModeRef.current = roadSelectionMode;
    pointsRef.current = points;
  }, [placingMode, roadSelectionMode, points]);

  const addLog = useCallback((msg: string) => {
    console.log(msg);
    setClickLog((prev) => [...prev.slice(-9), `${new Date().toLocaleTimeString()}: ${msg}`]);
  }, []);

  // Initialize Map directly
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const initMap = async () => {
      try {
        console.log("Starting map initialization...");

        // Load Google Maps if not already loaded
        if (!window.google) {
          console.log("Loading Google Maps script...");
          await new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://maps.googleapis.com/maps/api/js?key=AIzaSyDhuSM_eAYWGqXIr18A7V_iXI4xbv6UXx8&libraries=places,marker,geometry';
            script.async = true;
            script.defer = true;
            script.onload = () => {
              console.log("Google Maps script loaded successfully");
              resolve(true);
            };
            script.onerror = () => {
              console.error("Failed to load Google Maps script");
              reject(new Error("Google Maps script failed to load"));
            };
            document.head.appendChild(script);
          });
        }

        console.log("Creating map instance...");

        // Create map
        const map = new google.maps.Map(mapRef.current!, {
          center: { lat: -1.286389, lng: 36.817223 },
          zoom: 12,
          mapTypeId: google.maps.MapTypeId.HYBRID,
          mapId: "11f6ab79c11dff2e96b88c05",
        });

        mapInstanceRef.current = map;

        // Add click listener
        map.addListener("click", (e: google.maps.MapMouseEvent) => {
          if (e.latLng) {
            console.log("Map clicked at:", e.latLng.toString());
            handleMapClick(e.latLng);
          }
        });

        // Load libraries
        markerLibRef.current = (await google.maps.importLibrary("marker")) as google.maps.MarkerLibrary;

        // Directions setup
        directionsServiceRef.current = new google.maps.DirectionsService();
        directionsRendererRef.current = new google.maps.DirectionsRenderer({
          map,
          suppressMarkers: true,
          polylineOptions: {
            strokeColor: "#00FF00",
            strokeOpacity: 1.0,
            strokeWeight: 4,
          },
        });

        setMapLoaded(true);
        addLog("✅ Map & libraries loaded");

        console.log("✅ Map fully initialized");

      } catch (error) {
        console.error("Failed to initialize map:", error);
        addLog("❌ Failed to load map");
      }
    };

    initMap();
  }, [addLog]);

  // Unified map click handler
  const handleMapClick = useCallback(async (latLng: google.maps.LatLng) => {
    if (placingModeRef.current) {
      addPoint(latLng);
    } else if (roadSelectionModeRef.current) {
      await markRoadAndConnectToPlot(latLng);
    }
  }, []);

  // ──────────────────────────────────────
  // Point & Polygon Functions
  // ──────────────────────────────────────
  const addPoint = useCallback((latLng: google.maps.LatLng) => {
    if (!mapInstanceRef.current || !markerLibRef.current) return;

    const { AdvancedMarkerElement, PinElement } = markerLibRef.current;
    const index = pointsRef.current.length + 1;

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
  }, [addLog]);

  const capturePolygon = useCallback(() => {
    if (!mapInstanceRef.current || pointsRef.current.length < 3) {
      addLog("⚠️ Need at least 3 points");
      return;
    }

    if (polygon) polygon.setMap(null);

    const newPoly = new google.maps.Polygon({
      paths: pointsRef.current,
      strokeColor: "#FF0000",
      strokeOpacity: 1,
      strokeWeight: 3,
      fillOpacity: 0,
    });

    newPoly.setMap(mapInstanceRef.current);
    setPolygon(newPoly);
    
    // Stop plotting mode after capturing polygon
    setPlacingMode(false);
    addLog("🟩 Polygon captured - Plotting mode disabled");
  }, [polygon, addLog]);

  // ──────────────────────────────────────
  // Road Marking & Connection (Simplified)
  // ──────────────────────────────────────
  const markRoadAndConnectToPlot = useCallback(async (roadLatLng: google.maps.LatLng) => {
    if (!mapInstanceRef.current || !markerLibRef.current || pointsRef.current.length === 0) {
      addLog("⚠️ No property points to connect");
      return;
    }

    try {
      const { AdvancedMarkerElement, PinElement } = markerLibRef.current;

      // Road marker
      const roadPin = new PinElement({
        background: "#FF6B00",
        borderColor: "#FFFFFF",
        glyph: "📍",
        scale: 1.2,
      });
      const roadMarker = new AdvancedMarkerElement({
        map: mapInstanceRef.current,
        position: roadLatLng,
        content: roadPin.element,
        title: "Access Point",
      });

      // Road label
      const label = new AdvancedMarkerElement({
        map: mapInstanceRef.current,
        position: roadLatLng,
        content: createRoadLabelElement("Access Point"),
        zIndex: 1000,
      });

      // Nearest plot point
      const nearest = findNearestPoint(roadLatLng, pointsRef.current);

      // Connection line with arrow
      const line = new google.maps.Polyline({
        path: [roadLatLng, nearest],
        strokeColor: "#FF6B00",
        strokeWeight: 4,
        strokeOpacity: 1,
        icons: [{
          icon: {
            path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
            scale: 4,
            fillColor: "#FF6B00",
            fillOpacity: 1,
            strokeWeight: 2
          },
          offset: '100%'
        }]
      });
      line.setMap(mapInstanceRef.current);

      setRoadMarkers((p) => [...p, roadMarker, label]);
      setRoadConnectionLines((p) => [...p, line]);
      
      // Calculate distance for route info
      const distance = google.maps.geometry.spherical.computeDistanceBetween(roadLatLng, nearest);
      const distanceText = (distance / 1000).toFixed(2) + ' km';

      setRouteInfo({
        roadName: "Access Point",
        distance: distanceText,
        duration: null,
      });

      addLog(`📍 Marked access point - ${distanceText} to property`);

    } catch (err) {
      console.error(err);
      addLog("❌ Failed to mark access point");
    }
  }, [addLog]);

  const findNearestPoint = useCallback((road: google.maps.LatLng, plotPoints: google.maps.LatLng[]) => {
    let nearest = plotPoints[0];
    let minDist = Number.MAX_VALUE;

    plotPoints.forEach((p) => {
      const d = google.maps.geometry.spherical.computeDistanceBetween(road, p);
      if (d < minDist) {
        minDist = d;
        nearest = p;
      }
    });
    return nearest;
  }, []);

  const createRoadLabelElement = useCallback((name: string) => {
    const div = document.createElement("div");
    div.innerHTML = `
      <div style="
        background: rgba(255,107,0,0.9);
        color: white;
        padding: 6px 10px;
        border-radius: 6px;
        font-weight: bold;
        font-size: 13px;
        border: 2px solid white;
        box-shadow: 0 2px 6px rgba(0,0,0,0.4);
        white-space: nowrap;
      ">📍 ${name}</div>
    `;
    return div;
  }, []);

  // ──────────────────────────────────────
  // Routing to Access Point
  // ──────────────────────────────────────
  const getCentroid = useCallback((pts: google.maps.LatLng[]) => {
    const lat = pts.reduce((s, p) => s + p.lat(), 0) / pts.length;
    const lng = pts.reduce((s, p) => s + p.lng(), 0) / pts.length;
    return new google.maps.LatLng(lat, lng);
  }, []);

  const drawRouteToAccessPoint = useCallback(async () => {
    if (!directionsRendererRef.current || pointsRef.current.length < 3 || roadMarkers.length === 0) {
      addLog("⚠️ Need property points and an access point");
      return;
    }

    // Get the first access point marker
    const accessPoint = roadMarkers[0].position as google.maps.LatLng;
    const origin = getCentroid(pointsRef.current);

    directionsRendererRef.current.setDirections({ routes: [] } as any);

    const request: google.maps.DirectionsRequest = {
      origin: accessPoint,
      destination: origin,
      travelMode: google.maps.TravelMode.DRIVING,
    };

    directionsServiceRef.current!.route(request, (result, status) => {
      if (status === "OK" && result) {
        directionsRendererRef.current!.setDirections(result);

        const leg = result.routes[0].legs[0];
        
        setRouteInfo({
          roadName: "Access Point",
          distance: leg.distance?.text || null,
          duration: leg.duration?.text || null,
        });

        addLog(`🟢 Route shown: ${leg.distance?.text}`);
      } else {
        addLog("❌ Could not calculate route");
      }
    });
  }, [getCentroid, addLog, roadMarkers]);

  // ──────────────────────────────────────
  // Screenshot Capture with Zoom Feature
  // ──────────────────────────────────────
  const hideElementsForScreenshot = useCallback(() => {
    // Hide all markers but keep the polygon
    markers.forEach((m) => (m.map = null));
    roadMarkers.forEach((m) => (m.map = null));
    roadConnectionLines.forEach((l) => l.setMap(null));
    directionsRendererRef.current?.setMap(null);
  }, [markers, roadMarkers, roadConnectionLines]);

  const showElementsAfterScreenshot = useCallback(() => {
    const map = mapInstanceRef.current;
    // Show all elements again
    markers.forEach((m) => (m.map = map));
    roadMarkers.forEach((m) => (m.map = map));
    roadConnectionLines.forEach((l) => l.setMap(map));
    directionsRendererRef.current?.setMap(map);
  }, [markers, roadMarkers, roadConnectionLines]);

  const zoomToBounds = useCallback(() => {
    if (!mapInstanceRef.current || pointsRef.current.length < 3) return;

    const bounds = new google.maps.LatLngBounds();
    pointsRef.current.forEach(point => bounds.extend(point));
    
    // Also include road markers if any
    roadMarkers.forEach(marker => {
      if (marker.position) bounds.extend(marker.position as google.maps.LatLng);
    });

    mapInstanceRef.current.fitBounds(bounds);
    
    // Add some padding
    const padding = 50; // pixels
    mapInstanceRef.current.panToBounds(bounds, padding);
    
    addLog("🔍 Zoomed to property bounds");
  }, [addLog, roadMarkers]);

  const captureScreenshot = useCallback(async (includeRoute: boolean = false) => {
    if (pointsRef.current.length < 3) {
      addLog("⚠️ Need at least 3 points");
      return;
    }

    setIsCapturingScreenshot(true);
    addLog(`📸 Capturing screenshot${includeRoute ? " + route" : ""}...`);

    try {
      // Zoom to bounds first
      zoomToBounds();
      
      // Wait for zoom to complete
      await new Promise((r) => setTimeout(r, 1000));

      // Hide markers but keep polygon visible
      hideElementsForScreenshot();

      if (includeRoute && roadMarkers.length > 0) {
        await drawRouteToAccessPoint();
      }

      await new Promise((r) => setTimeout(r, 600));

      const html2canvas = (await import("html2canvas")).default;
      const mapContainer = document.querySelector("#map-container") as HTMLElement;
      if (!mapContainer) throw new Error("Map container not found");

      const canvas = await html2canvas(mapContainer, { 
        scale: 2, 
        useCORS: true, 
        backgroundColor: null,
        logging: false 
      });

      const finalCanvas = document.createElement("canvas");
      finalCanvas.width = canvas.width;
      finalCanvas.height = canvas.height + (includeRoute ? 100 : 70);
      const ctx = finalCanvas.getContext("2d")!;

      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, finalCanvas.width, finalCanvas.height);
      ctx.drawImage(canvas, 0, 0);

      ctx.fillStyle = "black";
      ctx.font = "bold 28px Arial";
      ctx.textAlign = "center";
      ctx.fillText("Property Boundary Map", finalCanvas.width / 2, canvas.height + 35);

      if (includeRoute && routeInfo.distance) {
        ctx.font = "20px Arial";
        ctx.fillText(`Access Point Distance: ${routeInfo.distance}`, finalCanvas.width / 2, canvas.height + 65);
        if (routeInfo.duration)
          ctx.fillText(`Estimated Time: ${routeInfo.duration}`, finalCanvas.width / 2, canvas.height + 90);
      }

      const link = document.createElement("a");
      link.download = `property-boundary-${includeRoute ? 'with-route-' : ''}${new Date().getTime()}.png`;
      link.href = finalCanvas.toDataURL("image/png");
      link.click();

      addLog("✅ Screenshot downloaded");
    } catch (err) {
      console.error(err);
      addLog("❌ Screenshot failed");
    } finally {
      showElementsAfterScreenshot();
      setIsCapturingScreenshot(false);
    }
  }, [hideElementsForScreenshot, showElementsAfterScreenshot, drawRouteToAccessPoint, routeInfo, addLog, zoomToBounds, roadMarkers]);

  // ──────────────────────────────────────
  // Clear Functions
  // ──────────────────────────────────────
  const clearAll = useCallback(() => {
    markers.forEach((m) => (m.map = null));
    roadMarkers.forEach((m) => (m.map = null));
    roadConnectionLines.forEach((l) => l.setMap(null));
    polygon?.setMap(null);
    directionsRendererRef.current?.setDirections({ routes: [] } as any);

    setMarkers([]);
    setRoadMarkers([]);
    setRoadConnectionLines([]);
    setPoints([]);
    setPolygon(null);
    setPlacingMode(false);
    setRoadSelectionMode(false);
    setRouteInfo({ roadName: null, distance: null, duration: null });
    addLog("🗑️ Everything cleared");
  }, [markers, roadMarkers, roadConnectionLines, polygon, addLog]);

  const clearRoads = useCallback(() => {
    roadMarkers.forEach((m) => (m.map = null));
    roadConnectionLines.forEach((l) => l.setMap(null));
    setRoadMarkers([]);
    setRoadConnectionLines([]);
    setRouteInfo({ roadName: null, distance: null, duration: null });
    addLog("🗑️ Access points cleared");
  }, [roadMarkers, roadConnectionLines, addLog]);

  const goToMyLocation = useCallback(() => {
    if (!navigator.geolocation) {
      addLog("❌ Geolocation not supported");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc = new google.maps.LatLng(pos.coords.latitude, pos.coords.longitude);
        mapInstanceRef.current?.panTo(loc);
        mapInstanceRef.current?.setZoom(18);
        addLog("📍 Centered on your location");
      },
      () => addLog("❌ Location access denied")
    );
  }, [addLog]);

  const togglePlacingMode = useCallback(() => {
    const newMode = !placingMode;
    setPlacingMode(newMode);
    setRoadSelectionMode(false);
    addLog(newMode ? "🟢 Plotting mode ON - Click to add property corners" : "🛑 Plotting mode OFF");
  }, [placingMode, addLog]);

  const toggleRoadSelectionMode = useCallback(() => {
    const newMode = !roadSelectionMode;
    setRoadSelectionMode(newMode);
    setPlacingMode(false);
    addLog(newMode ? "📍 Access point mode ON - Click to mark access points" : "🛑 Access point mode OFF");
  }, [roadSelectionMode, addLog]);

  return (
    <div className="flex flex-col items-center w-full max-w-6xl mx-auto p-6 space-y-6 bg-gray-50 rounded-lg shadow-inner">
      {/* Controls */}
      <div className="flex flex-wrap justify-between items-center w-full gap-4">
        <input
          ref={searchInputRef}
          type="text"
          placeholder="🔍 Search location..."
          className="flex-1 min-w-[200px] px-4 py-3 rounded-lg border border-gray-300 shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />

        <div className="flex flex-wrap gap-3">
          <Button
            onClick={togglePlacingMode}
            variant={placingMode ? "clear" : "plot"}
            icon={placingMode ? "mdi:stop" : "mdi:map-marker"}
          >
            {placingMode ? "Stop Plotting" : "Start Plot"}
          </Button>

          <Button
            onClick={toggleRoadSelectionMode}
            variant={roadSelectionMode ? "clear" : "route"}
            icon="mdi:road"
          >
            {roadSelectionMode ? "Stop Access Point" : "Mark Access Point"}
          </Button>

          <Button onClick={capturePolygon} variant="capture" icon="mdi:vector-polygon" disabled={points.length < 3}>
            Capture Polygon
          </Button>

          <Button
            onClick={() => captureScreenshot(false)}
            variant="screenshot"
            icon="mdi:camera"
            disabled={points.length < 3 || isCapturingScreenshot}
          >
            {isCapturingScreenshot ? "Capturing..." : "Screenshot"}
          </Button>

          <Button
            onClick={() => captureScreenshot(true)}
            variant="route"
            icon="mdi:road-variant"
            disabled={points.length < 3 || isCapturingScreenshot}
          >
            {isCapturingScreenshot ? "Capturing..." : "Screenshot + Route"}
          </Button>

          <Button onClick={zoomToBounds} variant="location" icon="mdi:magnify" disabled={points.length < 3}>
            Zoom to Property
          </Button>

          <Button onClick={goToMyLocation} variant="location" icon="mdi:crosshairs-gps">
            My Location
          </Button>

          <Button onClick={clearRoads} variant="clear" icon="mdi:road" disabled={roadMarkers.length === 0}>
            Clear Access Points
          </Button>

          <Button onClick={clearAll} variant="clear" icon="mdi:trash-can">
            Clear All
          </Button>
        </div>
      </div>

      {/* Map Container - Direct Map Integration */}
      <div id="map-container" className="relative w-full h-[70vh] border border-gray-300 rounded-xl overflow-hidden shadow-lg">
        <div ref={mapRef} className="w-full h-full" />
        
        {/* Loading State */}
        {!mapLoaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
            <div className="text-center">
              <div className="animate-spin h-10 w-10 border-4 border-blue-500 border-b-transparent rounded-full mx-auto mb-2"></div>
              <p className="text-gray-600">Loading map...</p>
            </div>
          </div>
        )}
      </div>

      <RouteInfo routeInfo={routeInfo} />

      <div className="text-center text-gray-700 space-y-2">
        <p className="font-medium">
          {placingMode
            ? "🟢 Click map to add property corners"
            : roadSelectionMode
            ? "📍 Click to mark access points"
            : "Press 'Start Plot' to begin"}
        </p>
        <p className="font-semibold">Points: {points.length} | Access Points: {roadMarkers.length / 2}</p>
        {points.length >= 3 && <p className="text-green-600 font-bold">✓ Ready for screenshot!</p>}
      </div>

      <div className="w-full bg-blue-50 p-5 rounded-lg border border-blue-200">
        <h3 className="font-bold text-blue-900 mb-3">How to use:</h3>
        <ol className="list-decimal list-inside text-sm text-blue-800 space-y-1">
          <li>Click <strong>Start Plot</strong> → click map for property corners</li>
          <li>Click <strong>Capture Polygon</strong> when you have ≥3 points (auto-stops plotting)</li>
          <li>Optionally click <strong>Mark Access Point</strong> → click to mark access locations</li>
          <li>Use <strong>Zoom to Property</strong> to frame the screenshot perfectly</li>
          <li>Take <strong>Screenshot</strong> (boundary only) or <strong>Screenshot + Route</strong></li>
        </ol>
      </div>

      <ActivityLogs logs={clickLog} onClearLogs={() => setClickLog([])} />
    </div>
  );
}