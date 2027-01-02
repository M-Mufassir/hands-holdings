"use client";

import { OptimizedImage } from "@/components/ui/OptimizedImage";

import React, { useEffect, useRef, useState, useCallback, useMemo } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Map as MapLibreMap, Marker as MapLibreMarker, StyleSpecification } from "maplibre-gl";
import {
  Navigation,
  Copy,
  Check,
  Plus,
  Minus,
  Compass,
  RotateCw,
  Maximize2,
  Minimize2,
  Layers,
  Satellite,
  Moon,
  Map as MapIcon,
  MessageCircle,
  LocateFixed,
  Clock,
  ChevronDown,
  ChevronUp,
  Car,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/utils";

// Verified Google Maps business coordinates for Hands Holding, Deen Junction, Negombo 11500
export const SHOWROOM_COORDS = {
  lat: 7.2171623,
  lng: 79.8534039,
  plusCode: "6V83+V9 Negombo",
  googleMapsPinUrl:
    "https://www.google.com/maps/search/?api=1&query=7.2171623,79.8534039",
  googleMapsDirectionsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=7.2171623,79.8534039&travelmode=driving",
  googleMapsEmbedUrl:
    "https://maps.google.com/maps?q=Hands+Holding,+Deen+junction,+Negombo+11500&ll=7.2171623,79.8534039&z=18&output=embed",
};

type MapMode = "3d-street" | "satellite" | "dark-3d" | "google";

interface ShowroomMap3DProps {
  address: string;
  whatsappNumber: string;
  servicePhone: string;
  hotlinePhone: string;
  openingHours: string;
  coords?: {
    lat: number;
    lng: number;
    plusCode: string;
  };
}

const NEARBY_LANDMARKS = [
  {
    id: "hq",
    label: "Hands Holding Negombo",
    eta: "Deen Junction",
    lng: SHOWROOM_COORDS.lng,
    lat: SHOWROOM_COORDS.lat,
    zoom: 17.6,
    pitch: 58,
    bearing: -24,
  },
  {
    id: "periyamulla",
    label: "Periyamulla",
    eta: "~2 min",
    lng: 79.8475,
    lat: 7.2179,
    zoom: 15.6,
    pitch: 50,
    bearing: -12,
  },
  {
    id: "town",
    label: "Negombo Town",
    eta: "~5 min",
    lng: 79.8398,
    lat: 7.2102,
    zoom: 14.5,
    pitch: 45,
    bearing: -18,
  },
];

// OpenFreeMap 100% Keyless Global CDN Vector Styles (Zero API key, built-in 3D buildings)
const OPENFREEMAP_STREET_STYLE = "https://tiles.openfreemap.org/styles/liberty";
const OPENFREEMAP_DARK_STYLE = "https://tiles.openfreemap.org/styles/fiord";

// Fast Keyless Raster Fallback for 3D Street (Esri World Street Map — Zero API key, fast global CDN)
const STREET_RASTER_FALLBACK_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    "esri-street": {
      type: "raster",
      tiles: [
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
      ],
      tileSize: 256,
      maxzoom: 19,
      attribution: "&copy; Esri, OpenStreetMap contributors",
    },
  },
  layers: [{ id: "esri-street-layer", type: "raster", source: "esri-street" }],
};

// High-Resolution Satellite + Street Labels Hybrid Style (100% Keyless Esri Global CDN)
const SATELLITE_HYBRID_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    "esri-satellite": {
      type: "raster",
      tiles: [
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      ],
      tileSize: 256,
      maxzoom: 19,
      attribution: "Imagery &copy; Esri, Maxar, Earthstar Geographics",
    },
    "esri-roads": {
      type: "raster",
      tiles: [
        "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}",
      ],
      tileSize: 256,
      maxzoom: 19,
    },
    "esri-places": {
      type: "raster",
      tiles: [
        "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
      ],
      tileSize: 256,
      maxzoom: 19,
    },
  },
  layers: [
    { id: "satellite-base", type: "raster", source: "esri-satellite" },
    {
      id: "satellite-roads",
      type: "raster",
      source: "esri-roads",
      paint: { "raster-opacity": 0.9 },
    },
    {
      id: "satellite-places",
      type: "raster",
      source: "esri-places",
      paint: { "raster-opacity": 0.95 },
    },
  ],
};

// Fast Keyless Dark Raster Fallback (Esri Dark Gray Canvas + Labels — Zero API key)
const DARK_RASTER_FALLBACK_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    "esri-dark-base": {
      type: "raster",
      tiles: [
        "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
      ],
      tileSize: 256,
      maxzoom: 16,
      attribution: "&copy; Esri, OpenStreetMap contributors",
    },
    "esri-dark-ref": {
      type: "raster",
      tiles: [
        "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}",
      ],
      tileSize: 256,
      maxzoom: 16,
    },
  },
  layers: [
    { id: "dark-base", type: "raster", source: "esri-dark-base" },
    { id: "dark-ref", type: "raster", source: "esri-dark-ref" },
  ],
};

// Creates a tilted architectural 3D building footprint right at Hands Holding HQ
function createShowroomBuildingGeoJSON(lat: number, lng: number) {
  // ~18m x 12m building pad aligned roughly with Mirigama Road axis
  const dx = 0.000095;
  const dy = 0.000068;
  return {
    type: "FeatureCollection" as const,
    features: [
      {
        type: "Feature" as const,
        properties: { height: 12, base: 0, name: "Hands Holding Negombo Showroom" },
        geometry: {
          type: "Polygon" as const,
          coordinates: [
            [
              [lng - dx, lat - dy * 0.6],
              [lng + dx * 0.85, lat - dy],
              [lng + dx, lat + dy * 0.65],
              [lng - dx * 0.85, lat + dy],
              [lng - dx, lat - dy * 0.6],
            ],
          ],
        },
      },
    ],
  };
}

function createShowroomHaloGeoJSON(lat: number, lng: number) {
  return {
    type: "FeatureCollection" as const,
    features: [
      {
        type: "Feature" as const,
        properties: {},
        geometry: {
          type: "Point" as const,
          coordinates: [lng, lat],
        },
      },
    ],
  };
}

// Builds the custom 3D floating Hands Holding company logo DOM element for the MapLibre marker
function createBranded3DMarkerElement(onClick: () => void): HTMLDivElement {
  const root = document.createElement("div");
  root.className = "hh-3d-marker-wrap";
  root.setAttribute("role", "button");
  root.setAttribute("tabindex", "0");
  root.setAttribute("aria-label", "Hands Holding Negombo Showroom — Deen Junction, Negombo");

  root.innerHTML = `
    <div style="margin-bottom:8px;display:flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:rgba(11,8,9,0.92);border:1px solid rgba(255,122,130,0.55);box-shadow:0 8px 20px rgba(0,0,0,0.45);backdrop-filter:blur(10px);white-space:nowrap;">
      <span style="width:7px;height:7px;border-radius:999px;background:#22c55e;box-shadow:0 0 8px #22c55e;display:inline-block;"></span>
      <span style="font-family:var(--font-display),sans-serif;font-size:11px;font-weight:800;letter-spacing:0.06em;color:#ffffff;">HANDS HOLDING</span>
      <span style="font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#ff9ca0;padding-left:4px;border-left:1px solid rgba(255,255,255,0.2);">NEGOMBO</span>
    </div>
    <div class="hh-3d-stage">
      <div class="hh-3d-medallion">
        <div class="hh-3d-slab-back"></div>
        <div class="hh-3d-slab-mid"></div>
        <div class="hh-3d-slab-front">
          <div class="hh-3d-specular"></div>
          <OptimizedImage
            src="/images/brand/hands-holding-icon-dark.webp"
            alt="Hands Holding Logo"
            class="hh-3d-logo-img"
            draggable="false"
          />
        </div>
      </div>
    </div>
    <div class="hh-3d-stem"></div>
    <div class="hh-3d-ground">
      <div class="hh-3d-ground-shadow"></div>
      <div class="hh-3d-radar-ring"></div>
      <div class="hh-3d-radar-ring delay"></div>
      <div class="hh-3d-core-dot"></div>
    </div>
  `;

  root.addEventListener("click", (e) => {
    e.stopPropagation();
    onClick();
  });
  root.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick();
    }
  });

  return root;
}

// Compute live Sri Lanka Time (UTC+5:30) showroom status
function getSriLankaOpenStatus(): { isOpen: boolean; label: string } {
  const now = new Date();
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
  const sl = new Date(utcMs + 5.5 * 3600000);
  const day = sl.getDay(); // 0 = Sun
  const mins = sl.getHours() * 60 + sl.getMinutes();

  if (day === 0) {
    // Sun: 9:30 AM (570) - 4:00 PM (960)
    if (mins >= 570 && mins < 960) {
      return { isOpen: true, label: "Open Now • Closes 4:00 PM" };
    }
    return { isOpen: false, label: "Closed • Opens Mon 8:30 AM" };
  }
  // Mon-Sat: 8:30 AM (510) - 7:30 PM (1170)
  if (mins >= 510 && mins < 1170) {
    return { isOpen: true, label: "Open Now • Closes 7:30 PM" };
  }
  return {
    isOpen: false,
    label: day === 6 && mins >= 1170 ? "Closed • Opens Sun 9:30 AM" : "Closed • Opens 8:30 AM",
  };
}

export function ShowroomMap3D({
  address,
  whatsappNumber,
  servicePhone,
  hotlinePhone,
  openingHours,
  coords,
}: ShowroomMap3DProps) {
  const liveLat =
    coords && Number.isFinite(coords.lat) && coords.lat !== 0
      ? coords.lat
      : SHOWROOM_COORDS.lat;
  const liveLng =
    coords && Number.isFinite(coords.lng) && coords.lng !== 0
      ? coords.lng
      : SHOWROOM_COORDS.lng;
  const livePlusCode = coords?.plusCode || SHOWROOM_COORDS.plusCode;
  const livePinUrl = `https://www.google.com/maps/search/?api=1&query=${liveLat},${liveLng}`;
  const liveDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${liveLat},${liveLng}&travelmode=driving`;
  const liveEmbedUrl = `https://maps.google.com/maps?q=Hands+Holding,+Deen+junction,+Negombo+11500&ll=${liveLat},${liveLng}&z=18&output=embed`;

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markerRef = useRef<MapLibreMarker | null>(null);
  const orbitRafRef = useRef<number | null>(null);
  const styleLoadedRef = useRef(false);
  const usedFallbackRef = useRef(false);
  const lastAppliedModeRef = useRef<MapMode | null>(null);
  const currentModeRef = useRef<MapMode>("3d-street");
  const fallbackTimerRef = useRef<number | null>(null);

  const [mode, setMode] = useState<MapMode>("3d-street");
  const [is3D, setIs3D] = useState(true);
  const [isOrbiting, setIsOrbiting] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [cardExpanded, setCardExpanded] = useState(true);
  const [copiedGps, setCopiedGps] = useState(false);
  const [activeLandmark, setActiveLandmark] = useState("hq");
  const [mapReady, setMapReady] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);
  const [openStatus, setOpenStatus] = useState<{ isOpen: boolean; label: string } | null>(null);

  useEffect(() => {
    setOpenStatus(getSriLankaOpenStatus());
    if (typeof window !== "undefined" && window.innerWidth < 640) {
      setCardExpanded(false);
    }
  }, []);

  // Stop 360 orbit cleanly
  const stopOrbit = useCallback(() => {
    if (orbitRafRef.current !== null) {
      cancelAnimationFrame(orbitRafRef.current);
      orbitRafRef.current = null;
    }
    setIsOrbiting(false);
  }, []);

  // Add custom 3D extruded showroom footprint & crimson ground glow on every style load
  const addCustom3DLayers = useCallback((map: MapLibreMap) => {
    try {
      // Optional smooth atmospheric sky glow in 3D view
      const mapAny = map as unknown as {
        setSky?: (sky: Record<string, unknown>) => void;
      };
      if (typeof mapAny.setSky === "function") {
        mapAny.setSky({
          "sky-color": "#120c0d",
          "horizon-color": "#38141b",
          "fog-color": "#0b0809",
          "sky-horizon-blend": 0.4,
          "horizon-fog-blend": 0.5,
          "fog-ground-blend": 0.85,
        });
      }

      if (!map.getSource("hh-hq-halo")) {
        map.addSource("hh-hq-halo", {
          type: "geojson",
          data: createShowroomHaloGeoJSON(liveLat, liveLng),
        });
      }
      if (!map.getLayer("hh-hq-halo-outer")) {
        map.addLayer({
          id: "hh-hq-halo-outer",
          type: "circle",
          source: "hh-hq-halo",
          paint: {
            "circle-radius": [
              "interpolate",
              ["linear"],
              ["zoom"],
              13,
              14,
              17,
              46,
              19,
              76,
            ],
            "circle-color": "#d4181f",
            "circle-opacity": 0.16,
            "circle-stroke-width": 1.5,
            "circle-stroke-color": "#ff6b72",
            "circle-stroke-opacity": 0.55,
          },
        });
      }

      if (!map.getSource("hh-hq-building")) {
        map.addSource("hh-hq-building", {
          type: "geojson",
          data: createShowroomBuildingGeoJSON(liveLat, liveLng),
        });
      }
      if (!map.getLayer("hh-hq-building-3d")) {
        map.addLayer({
          id: "hh-hq-building-3d",
          type: "fill-extrusion",
          source: "hh-hq-building",
          paint: {
            "fill-extrusion-color": "#d4181f",
            "fill-extrusion-height": ["get", "height"],
            "fill-extrusion-base": ["get", "base"],
            "fill-extrusion-opacity": 0.72,
          },
        });
      }
    } catch {
      // Ignore duplicate source/layer timing races during rapid style switches
    }
  }, [liveLat, liveLng]);

  // Helper to resolve primary keyless style for a given MapLibre mode
  const getPrimaryStyle = useCallback((m: MapMode): string | StyleSpecification => {
    if (m === "satellite") return SATELLITE_HYBRID_STYLE;
    if (m === "dark-3d") return OPENFREEMAP_DARK_STYLE;
    return OPENFREEMAP_STREET_STYLE;
  }, []);

  const getFallbackStyle = useCallback((m: MapMode): StyleSpecification => {
    if (m === "dark-3d") return DARK_RASTER_FALLBACK_STYLE;
    return STREET_RASTER_FALLBACK_STYLE;
  }, []);

  const clearFallbackTimer = useCallback(() => {
    if (fallbackTimerRef.current !== null) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
  }, []);

  const scheduleFallbackIfStalled = useCallback(
    (map: MapLibreMap, m: MapMode) => {
      clearFallbackTimer();
      if (m === "satellite") return; // Esri satellite is already direct fast raster
      fallbackTimerRef.current = window.setTimeout(() => {
        if (!styleLoadedRef.current && !usedFallbackRef.current && mapRef.current === map) {
          usedFallbackRef.current = true;
          map.setStyle(getFallbackStyle(m));
        }
      }, 3600);
    },
    [clearFallbackTimer, getFallbackStyle]
  );

  // Initialize MapLibre WebGL 3D map (Fast direct-zoom render, zero duplicate style fetch!)
  useEffect(() => {
    currentModeRef.current = mode;
    if (mode === "google") return;

    // Detect WebGL capability upfront
    try {
      const testCanvas = document.createElement("canvas");
      const gl =
        testCanvas.getContext("webgl2") ||
        testCanvas.getContext("webgl") ||
        testCanvas.getContext("experimental-webgl");
      if (!gl) {
        setWebglSupported(false);
        setMode("google");
        return;
      }
    } catch {
      setWebglSupported(false);
      setMode("google");
      return;
    }

    if (mapRef.current || !mapContainerRef.current) return;

    let cancelled = false;

    (async () => {
      const maplibregl = await import("maplibre-gl");
      if (cancelled || !mapContainerRef.current) return;

      const bootMode = currentModeRef.current;
      styleLoadedRef.current = false;
      usedFallbackRef.current = false;
      lastAppliedModeRef.current = bootMode;

      // Start directly near target showroom zoom so only 1 small tile batch is fetched (instant render!)
      const map = new maplibregl.Map({
        container: mapContainerRef.current,
        style: getPrimaryStyle(bootMode),
        center: [liveLng, liveLat],
        zoom: 17.1,
        pitch: 52,
        bearing: -20,
        maxPitch: 75,
        fadeDuration: 120,
        maxTileCacheSize: 64,
        refreshExpiredTiles: false,
        attributionControl: { compact: true },
      });

      mapRef.current = map;
      scheduleFallbackIfStalled(map, bootMode);

      // Custom 3D Hands Holding Company Logo Beacon Marker (appears instantly!)
      const markerEl = createBranded3DMarkerElement(() => {
        setCardExpanded((prev) => !prev);
        map.flyTo({
          center: [liveLng, liveLat],
          zoom: 17.8,
          pitch: 60,
          bearing: -24,
          duration: 850,
          essential: true,
        });
        setIs3D(true);
        setActiveLandmark("hq");
      });

      const marker = new maplibregl.Marker({
        element: markerEl,
        anchor: "bottom",
        pitchAlignment: "viewport",
        rotationAlignment: "viewport",
      })
        .setLngLat([liveLng, liveLat])
        .addTo(map);

      markerRef.current = marker;

      map.on("style.load", () => {
        styleLoadedRef.current = true;
        clearFallbackTimer();
        addCustom3DLayers(map);
        setMapReady(true);
      });

      // Only fall back to keyless Esri raster if primary vector style JSON fails (never on cancelled requests!)
      map.on("error", (ev: { error?: { message?: string; name?: string; status?: number } }) => {
        const errName = ev?.error?.name || "";
        const errMsg = (ev?.error?.message || "").toLowerCase();
        if (errName === "AbortError" || errMsg.includes("abort")) return;
        const activeM = currentModeRef.current;
        if (activeM === "satellite") return;
        if (!styleLoadedRef.current && !usedFallbackRef.current) {
          usedFallbackRef.current = true;
          clearFallbackTimer();
          map.setStyle(getFallbackStyle(activeM));
        }
      });

      // Subtle fast settle glide over already-fetched tiles
      map.once("style.load", () => {
        if (cancelled) return;
        map.easeTo({
          center: [liveLng, liveLat],
          zoom: 17.6,
          pitch: 58,
          bearing: -24,
          duration: 650,
          essential: true,
        });
      });

      // Stop auto-orbit immediately when user manually drags/zooms
      map.on("dragstart", () => stopOrbit());
      map.on("wheel", () => stopOrbit());
      map.on("touchstart", () => stopOrbit());
      map.on("pitchend", () => {
        setIs3D(map.getPitch() > 15);
      });
    })();

    return () => {
      cancelled = true;
      clearFallbackTimer();
      stopOrbit();
      lastAppliedModeRef.current = null;
      if (markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
      }
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      setMapReady(false);
    };
    // We only mount/unmount the MapLibre instance when toggling in/out of Google iframe mode
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode === "google", liveLat, liveLng]);

  // Smoothly switch MapLibre style ONLY when user actually switches mode (no duplicate initial setStyle!)
  useEffect(() => {
    currentModeRef.current = mode;
    const map = mapRef.current;
    if (!map || mode === "google") return;
    if (lastAppliedModeRef.current === mode) return;

    lastAppliedModeRef.current = mode;
    styleLoadedRef.current = false;
    usedFallbackRef.current = false;
    map.setStyle(getPrimaryStyle(mode));
    scheduleFallbackIfStalled(map, mode);
  }, [mode, getPrimaryStyle, scheduleFallbackIfStalled]);

  // 360° Smooth 3D Camera Orbit loop
  useEffect(() => {
    if (!isOrbiting || !mapRef.current || mode === "google") return;
    let lastTime = performance.now();

    const step = (now: number) => {
      const map = mapRef.current;
      if (!map) return;
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      const nextBearing = (map.getBearing() + dt * 14) % 360;
      map.setBearing(nextBearing);
      orbitRafRef.current = requestAnimationFrame(step);
    };

    orbitRafRef.current = requestAnimationFrame(step);
    return () => {
      if (orbitRafRef.current !== null) {
        cancelAnimationFrame(orbitRafRef.current);
        orbitRafRef.current = null;
      }
    };
  }, [isOrbiting, mode]);

  // Sync fullscreen state on ESC key exit
  useEffect(() => {
    const onFsChange = () => {
      const active = Boolean(document.fullscreenElement);
      setIsFullscreen(active);
      setTimeout(() => mapRef.current?.resize(), 120);
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const handleToggle3D = () => {
    const map = mapRef.current;
    if (!map) return;
    const next3D = !is3D;
    setIs3D(next3D);
    map.easeTo({
      pitch: next3D ? 58 : 0,
      bearing: next3D ? -24 : 0,
      duration: 750,
    });
  };

  const handleRecenter = () => {
    stopOrbit();
    setActiveLandmark("hq");
    const map = mapRef.current;
    if (!map) return;
    map.flyTo({
      center: [liveLng, liveLat],
      zoom: 17.6,
      pitch: is3D ? 58 : 0,
      bearing: is3D ? -24 : 0,
      duration: 1100,
    });
  };

  const handleFlyLandmark = (lm: (typeof NEARBY_LANDMARKS)[number]) => {
    stopOrbit();
    setActiveLandmark(lm.id);
    if (mode === "google") setMode("3d-street");
    const map = mapRef.current;
    if (!map) return;
    const targetLng = lm.id === "hq" ? liveLng : lm.lng;
    const targetLat = lm.id === "hq" ? liveLat : lm.lat;
    map.flyTo({
      center: [targetLng, targetLat],
      zoom: lm.zoom,
      pitch: is3D ? lm.pitch : 0,
      bearing: is3D ? lm.bearing : 0,
      duration: 1200,
    });
  };

  const handleToggleOrbit = () => {
    const map = mapRef.current;
    if (!map) return;
    if (!isOrbiting) {
      if (map.getPitch() < 35) {
        setIs3D(true);
        map.easeTo({
          center: [liveLng, liveLat],
          zoom: 17.6,
          pitch: 58,
          duration: 650,
        });
      }
      setIsOrbiting(true);
    } else {
      stopOrbit();
    }
  };

  const handleToggleFullscreen = async () => {
    if (!wrapperRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await wrapperRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore if fullscreen is restricted
    }
  };

  const handleCopyGps = async () => {
    const coordsStr = `${liveLat.toFixed(6)}, ${liveLng.toFixed(6)}`;
    try {
      await navigator.clipboard.writeText(coordsStr);
      setCopiedGps(true);
      setTimeout(() => setCopiedGps(false), 2200);
    } catch {
      // Fallback ignored
    }
  };

  const styleOptions = useMemo(
    () => [
      { id: "3d-street" as const, label: "3D Street", icon: Layers },
      { id: "satellite" as const, label: "Satellite 3D", icon: Satellite },
      { id: "dark-3d" as const, label: "Dark 3D", icon: Moon },
      { id: "google" as const, label: "Google Maps", icon: MapIcon },
    ],
    []
  );

  return (
    <div
      ref={wrapperRef}
      className={`relative overflow-hidden rounded-3xl border border-slate-300/90 bg-[#0b0809] shadow-[0_24px_60px_-18px_rgba(18,12,13,0.35)] ${
        isFullscreen ? "h-screen w-screen rounded-none" : "h-[500px] sm:h-[560px] lg:h-[620px]"
      }`}
    >
      {/* Interactive 3D MapLibre Canvas OR Live Google Maps Embed */}
      {mode === "google" ? (
        <div className="relative h-full w-full">
          <iframe
            title="Hands Holding Negombo Showroom — Verified Google Maps Location"
            src={liveEmbedUrl}
            className="h-full w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      ) : (
        <>
          <div ref={mapContainerRef} className="h-full w-full" />

          {/* Subtle cinematic vignette framing for depth */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#0b0809]/45 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0b0809]/55 to-transparent" />

          {/* Non-blocking compact loading indicator so the 3D beacon & progressive tiles show immediately */}
          {!mapReady && (
            <div className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 z-10 inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0b0809]/88 px-3.5 py-1.5 text-white shadow-xl backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-[#d4181f] animate-ping" />
              <span className="text-[11px] font-bold tracking-wide text-slate-200">
                Loading 3D Map…
              </span>
            </div>
          )}
        </>
      )}

      {/* === TOP-LEFT FLOATING GOOGLE-MAPS-STYLE PLACE CARD === */}
      <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-20 w-[calc(100%-5rem)] sm:w-[360px] max-w-[360px]">
        <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#0b0809]/90 text-white shadow-2xl backdrop-blur-xl">
          {/* Card Header Bar (Always Visible, Clickable to Collapse on Mobile) */}
          <div className="flex items-center justify-between gap-2.5 px-3.5 py-3 border-b border-white/10">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#230e13] via-[#120c0d] to-[#0b0809] border border-[#ff7a82]/45 shadow-md">
                <OptimizedImage
                  src="/images/brand/hands-holding-icon-dark.webp"
                  alt="Hands Holding"
                  className="h-6.5 w-6.5 object-contain"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="font-display text-sm font-extrabold tracking-tight text-white truncate">
                    Hands Holding
                  </h3>
                  <span className="shrink-0 rounded-md bg-[#d4181f]/25 border border-[#ff7a82]/40 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-[#ffb4b8]">
                    Negombo
                  </span>
                </div>
                {openStatus ? (
                  <div className="mt-0.5 flex items-center gap-1.5 text-[11px]">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        openStatus.isOpen
                          ? "bg-emerald-400 shadow-[0_0_8px_#34d399]"
                          : "bg-amber-400"
                      }`}
                    />
                    <span
                      className={
                        openStatus.isOpen
                          ? "font-semibold text-emerald-300 truncate"
                          : "font-medium text-amber-200 truncate"
                      }
                    >
                      {openStatus.label}
                    </span>
                  </div>
                ) : (
                  <div className="mt-0.5 text-[11px] text-slate-400 truncate">
                    Deen Junction • Negombo
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCardExpanded((v) => !v)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/8 hover:bg-white/15 text-slate-300 hover:text-white transition cursor-pointer"
              aria-label={cardExpanded ? "Minimize location card" : "Expand location card"}
            >
              {cardExpanded ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>
          </div>

          {/* Expandable Details & Quick Actions */}
          {cardExpanded && (
            <div className="p-3.5 space-y-3">
              <div className="text-xs text-slate-300 leading-relaxed">{address}</div>

              {/* Exact Verified GPS & Plus Code Strip */}
              <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-2">
                <div className="min-w-0">
                  <div className="text-[9px] font-bold uppercase tracking-widest text-[#ff9ca0]">
                    Verified GPS • {livePlusCode}
                  </div>
                  <div className="font-mono text-[11px] font-bold text-white truncate">
                    {liveLat.toFixed(6)}° N, {liveLng.toFixed(6)}° E
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyGps}
                  className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-white/10 hover:bg-white/20 px-2 py-1.5 text-[10px] font-bold text-white transition cursor-pointer"
                  title="Copy GPS Coordinates"
                >
                  {copiedGps ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-400" />
                      <span className="text-emerald-300">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3 text-slate-300" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              {/* Compact Hours + Service/Hotline Mini-Row */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3 text-[#ff7a82]" />
                  <span>30-min Express Pickup</span>
                </span>
                <span className="font-mono text-slate-300">
                  Contact: <strong className="text-white">{hotlinePhone}</strong>
                </span>
              </div>

              {/* Primary Google-Maps-Style Action Buttons */}
              <div className="grid grid-cols-2 gap-2 pt-0.5">
                <a
                  href={liveDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#d4181f] to-[#b11218] hover:from-[#e6232a] hover:to-[#c8151c] px-3 py-2.5 text-xs font-extrabold text-white shadow-lg shadow-red-950/40 transition"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  <span>Directions</span>
                </a>
                <a
                  href={buildWhatsAppUrl(
                    whatsappNumber,
                    `Hello Hands Holding! I'm heading to your Deen Junction, Negombo showroom (${livePlusCode}) and would like quick directions / stock confirmation.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/18 hover:bg-emerald-500/30 px-3 py-2.5 text-xs font-bold text-emerald-200 hover:text-white transition"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-emerald-400" />
                  <span>WhatsApp</span>
                </a>
              </div>

              <div className="flex items-center justify-between pt-0.5 border-t border-white/10 text-[10px] text-slate-400">
                <span>Hotline: {servicePhone}</span>
                <a
                  href={livePinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-[#ff9ca0] hover:text-white transition"
                >
                  <span>Open Google Maps</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <span className="sr-only">{openingHours}</span>
            </div>
          )}
        </div>
      </div>

      {/* === TOP-RIGHT GOOGLE-MAPS-STYLE 3D CAMERA CONTROL STACK === */}
      <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 flex flex-col gap-2">
        {mode !== "google" && webglSupported && (
          <>
            {/* Zoom Stack */}
            <div className="flex flex-col overflow-hidden rounded-xl border border-white/15 bg-[#0b0809]/88 shadow-xl backdrop-blur-xl">
              <button
                type="button"
                onClick={() => mapRef.current?.zoomIn({ duration: 300 })}
                className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center text-slate-200 hover:bg-white/12 hover:text-white transition cursor-pointer border-b border-white/10"
                title="Zoom In"
                aria-label="Zoom In"
              >
                <Plus className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => mapRef.current?.zoomOut({ duration: 300 })}
                className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center text-slate-200 hover:bg-white/12 hover:text-white transition cursor-pointer"
                title="Zoom Out"
                aria-label="Zoom Out"
              >
                <Minus className="h-4 w-4" />
              </button>
            </div>

            {/* 3D Camera Controls */}
            <div className="flex flex-col overflow-hidden rounded-xl border border-white/15 bg-[#0b0809]/88 shadow-xl backdrop-blur-xl">
              <button
                type="button"
                onClick={handleToggle3D}
                className={`flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center text-[11px] font-extrabold tracking-tight transition cursor-pointer border-b border-white/10 ${
                  is3D
                    ? "bg-[#d4181f] text-white"
                    : "text-slate-200 hover:bg-white/12 hover:text-white"
                }`}
                title={is3D ? "Switch to Flat 2D View" : "Switch to 3D Tilted View"}
              >
                {is3D ? "3D" : "2D"}
              </button>

              <button
                type="button"
                onClick={handleToggleOrbit}
                className={`flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center transition cursor-pointer border-b border-white/10 ${
                  isOrbiting
                    ? "bg-[#ff6b72]/25 text-[#ff8b92]"
                    : "text-slate-200 hover:bg-white/12 hover:text-white"
                }`}
                title={isOrbiting ? "Pause 360° 3D Orbit" : "Start 360° 3D Orbit"}
                aria-label="Toggle 360 degree orbit"
              >
                <RotateCw className={`h-4 w-4 ${isOrbiting ? "animate-spin" : ""}`} />
              </button>

              <button
                type="button"
                onClick={handleRecenter}
                className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center text-slate-200 hover:bg-white/12 hover:text-[#ff9ca0] transition cursor-pointer border-b border-white/10"
                title="Fly Back to Hands Holding Negombo"
                aria-label="Recenter map on Hands Holding Negombo"
              >
                <LocateFixed className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() =>
                  mapRef.current?.easeTo({ bearing: 0, duration: 500 })
                }
                className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center text-slate-200 hover:bg-white/12 hover:text-white transition cursor-pointer"
                title="Reset North Compass"
                aria-label="Reset map north orientation"
              >
                <Compass className="h-4 w-4" />
              </button>
            </div>
          </>
        )}

        {/* Fullscreen Button */}
        <button
          type="button"
          onClick={handleToggleFullscreen}
          className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-white/15 bg-[#0b0809]/88 text-slate-200 hover:bg-white/15 hover:text-white shadow-xl backdrop-blur-xl transition cursor-pointer"
          title={isFullscreen ? "Exit Fullscreen" : "Fullscreen Map"}
          aria-label="Toggle Fullscreen Map"
        >
          {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </button>
      </div>

      {/* === BOTTOM-LEFT GOOGLE-MAPS-STYLE LAYER SWITCHER DOCK === */}
      <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 z-20 max-w-[calc(100%-1.5rem)] overflow-x-auto no-scrollbar">
        <div className="inline-flex items-center gap-1 rounded-2xl border border-white/15 bg-[#0b0809]/90 p-1.5 shadow-2xl backdrop-blur-xl">
          {styleOptions.map((opt) => {
            const Icon = opt.icon;
            const active = mode === opt.id;
            const disabled = !webglSupported && opt.id !== "google";
            if (disabled) return null;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  stopOrbit();
                  setMode(opt.id);
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 sm:px-3 py-1.5 text-[11px] font-bold whitespace-nowrap transition cursor-pointer ${
                  active
                    ? "bg-gradient-to-r from-[#d4181f] to-[#b11218] text-white shadow-md shadow-red-950/50"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* === BOTTOM-RIGHT NEARBY LANDMARK JUMP PILLS (Desktop/Tablet) === */}
      {mode !== "google" && (
        <div className="hidden lg:flex absolute bottom-9 right-4 z-20 items-center gap-1.5">
          {NEARBY_LANDMARKS.map((lm) => {
            const active = activeLandmark === lm.id;
            return (
              <button
                key={lm.id}
                type="button"
                onClick={() => handleFlyLandmark(lm)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold backdrop-blur-xl shadow-lg transition cursor-pointer ${
                  active
                    ? "border-[#ff7a82]/70 bg-[#1c0c12]/90 text-white"
                    : "border-white/15 bg-[#0b0809]/82 text-slate-300 hover:border-white/30 hover:text-white"
                }`}
              >
                {lm.id === "hq" ? (
                  <Sparkles className="h-3 w-3 text-[#ff7a82]" />
                ) : (
                  <Car className="h-3 w-3 text-slate-400" />
                )}
                <span>{lm.label}</span>
                <span className="text-[10px] font-medium text-[#ff9ca0]">{lm.eta}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
