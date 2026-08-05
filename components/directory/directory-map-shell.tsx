"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { MapPin, Loader2 } from "lucide-react";

type MapShop = {
  slug: string;
  name: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  tags: string[];
};

const DirectoryMap = dynamic(
  () => import("@/components/directory/directory-map").then((m) => m.DirectoryMap),
  {
    ssr: false,
    loading: () => (
      <div className="grid h-full min-h-[360px] place-items-center rounded-md border border-dashed border-cream bg-milk text-center text-sm text-muted">
        Loading map…
      </div>
    ),
  }
);

type GeoState = "idle" | "locating" | "granted" | "denied";

export function DirectoryMapShell({ shops }: { shops: MapShop[] }) {
  // Start as "idle" to avoid SSR → client hydration mismatch
  const [geoState, setGeoState] = useState<GeoState>("idle");
  const [userCoords, setUserCoords] = useState<[number, number] | null>(null);

  useEffect(() => {
    // Only attempt in the browser
    if (typeof window === "undefined" || !navigator.geolocation) {
      setGeoState("denied");
      return;
    }

    setGeoState("locating");

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords([pos.coords.latitude, pos.coords.longitude]);
        setGeoState("granted");
      },
      () => {
        // User denied or timed out — fall back to Aluva default silently
        setGeoState("denied");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60_000 }
    );
  }, []);

  return (
    <div className="relative h-full min-h-[360px]">
      {/* Detecting banner — shown only while browser prompt is pending */}
      {geoState === "locating" && (
        <div className="absolute top-2 left-1/2 z-[1000] -translate-x-1/2 flex items-center gap-2 whitespace-nowrap rounded-full border border-cream bg-milk/90 px-3 py-1.5 text-xs font-medium text-muted shadow-md backdrop-blur-sm pointer-events-none">
          <Loader2 className="h-3 w-3 animate-spin text-berry flex-shrink-0" />
          Detecting your location…
        </div>
      )}

      {/* Success pill — shown after location granted */}
      {geoState === "granted" && userCoords && (
        <div className="absolute top-2 left-1/2 z-[1000] -translate-x-1/2 flex items-center gap-1.5 whitespace-nowrap rounded-full border border-berry/30 bg-berry/10 px-3 py-1.5 text-xs font-semibold text-berry shadow-md pointer-events-none">
          <MapPin className="h-3 w-3 flex-shrink-0" />
          Centred on your location
        </div>
      )}

      <DirectoryMap shops={shops} userCoords={userCoords} />
    </div>
  );
}
