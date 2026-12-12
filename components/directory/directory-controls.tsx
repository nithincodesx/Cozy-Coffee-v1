"use client";

import { useState, useTransition, useEffect } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { LocateFixed, Search, SlidersHorizontal, Wifi, VolumeX, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

export function DirectoryControls() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  // Local state initialized from URL search params
  const [query, setQuery] = useState(searchParams.get("query") || "");
  const [radiusKm, setRadiusKm] = useState(Number(searchParams.get("radiusKm")) || 10);
  const [wifi, setWifi] = useState(searchParams.get("wifi") === "true");
  const [quiet, setQuiet] = useState(searchParams.get("quiet") === "true");
  const [lat, setLat] = useState(searchParams.get("latitude") || "");
  const [lng, setLng] = useState(searchParams.get("longitude") || "");

  const [expanded, setExpanded] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locatingError, setLocatingError] = useState("");

  // Sync state if URL changes externally
  useEffect(() => {
    setQuery(searchParams.get("query") || "");
    setRadiusKm(Number(searchParams.get("radiusKm")) || 10);
    setWifi(searchParams.get("wifi") === "true");
    setQuiet(searchParams.get("quiet") === "true");
    setLat(searchParams.get("latitude") || "");
    setLng(searchParams.get("longitude") || "");
  }, [searchParams]);

  // Push updated filter state to the URL search params
  function applyFilters({
    q = query,
    rad = radiusKm,
    w = wifi,
    qt = quiet,
    latitude = lat,
    longitude = lng,
    clearCoords = false
  }: {
    q?: string;
    rad?: number;
    w?: boolean;
    qt?: boolean;
    latitude?: string;
    longitude?: string;
    clearCoords?: boolean;
  }) {
    const params = new URLSearchParams();
    
    if (q.trim()) params.set("query", q.trim());
    params.set("radiusKm", rad.toString());
    if (w) params.set("wifi", "true");
    if (qt) params.set("quiet", "true");
    
    if (!clearCoords && latitude && longitude) {
      params.set("latitude", latitude);
      params.set("longitude", longitude);
    }

    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  }

  // Handle geolocation search
  function handleUseLocation() {
    setLocating(true);
    setLocatingError("");

    if (!navigator.geolocation) {
      setLocatingError("Geolocation is not supported by your browser.");
      setLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const latitude = position.coords.latitude.toString();
        const longitude = position.coords.longitude.toString();
        setLat(latitude);
        setLng(longitude);
        setLocating(false);
        applyFilters({ latitude, longitude });
      },
      (error) => {
        console.error("Geolocation error:", error);
        setLocatingError("Unable to retrieve location. Please permit location access.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 5000 }
    );
  }

  // Clear current search terms and coordinates
  function handleClearAll() {
    setQuery("");
    setRadiusKm(10);
    setWifi(false);
    setQuiet(false);
    setLat("");
    setLng("");
    setLocatingError("");
    
    startTransition(() => {
      router.push(pathname);
    });
  }

  return (
    <div className="w-full">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          applyFilters({});
        }}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <div className="relative flex-1">
          <InputSearch
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by shop name, city, or brew style..."
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                applyFilters({ q: "" });
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-cream/50 hover:text-cream"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="submit" variant="primary" className="h-11">
            <Search className="h-4 w-4" />
            Search
          </Button>

          <Button
            type="button"
            variant={lat && lng ? "primary" : "secondary"}
            onClick={handleUseLocation}
            className={`h-11 ${lat && lng ? "!bg-berry hover:!bg-[#802c38] !text-white !border-berry" : ""}`}
            disabled={locating}
          >
            {locating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LocateFixed className="h-4 w-4" />
            )}
            {lat && lng ? "Near me active" : "Use my location"}
          </Button>

          <Button
            type="button"
            variant="secondary"
            onClick={() => setExpanded(!expanded)}
            className={`h-11 ${expanded ? "!bg-white/20 !border-white/30" : ""}`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {(wifi || quiet || radiusKm !== 10) && (
              <span className="ml-1 rounded-full bg-berry px-1.5 py-0.5 text-xs text-white">
                {[wifi, quiet, radiusKm !== 10].filter(Boolean).length}
              </span>
            )}
          </Button>
        </div>
      </form>

      {/* Geolocation Error Alert */}
      {locatingError && (
        <p className="mt-2 text-xs font-semibold text-[#f4a4ae]">{locatingError}</p>
      )}

      {/* Geolocation feedback */}
      {lat && lng && !locatingError && (
        <div className="mt-2 flex items-center justify-between text-xs font-medium text-cream/70">
          <span>
            Search centre: {Number(lat).toFixed(4)}°, {Number(lng).toFixed(4)}°
          </span>
          <button
            onClick={() => {
              setLat("");
              setLng("");
              applyFilters({ latitude: "", longitude: "", clearCoords: true });
            }}
            className="flex items-center gap-0.5 text-[#d8a15d] hover:underline"
          >
            Clear location
          </button>
        </div>
      )}

      {/* Collapsible filters panel using Framer Motion */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mt-4 rounded-xl border border-white/10 bg-black/25 p-4 backdrop-blur-md">
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <div className="flex justify-between text-sm font-semibold text-cream">
                    <span>Search radius</span>
                    <span className="text-[#d8a15d]">{radiusKm} km</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="100"
                    value={radiusKm}
                    onChange={(e) => setRadiusKm(Number(e.target.value))}
                    className="mt-3 w-full accent-berry"
                  />
                  <div className="mt-1 flex justify-between text-xs text-cream/50">
                    <span>1 km</span>
                    <span>50 km</span>
                    <span>100 km</span>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <span className="text-sm font-semibold text-cream">Amenities &amp; Atmosphere</span>
                  <div className="flex flex-wrap gap-2 select-none">
                    <button
                      type="button"
                      onClick={() => {
                        const newWifi = !wifi;
                        setWifi(newWifi);
                        applyFilters({ w: newWifi });
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold tracking-wide transition-colors ${
                        wifi
                          ? "border-berry bg-berry/30 text-cream"
                          : "border-white/20 bg-white/5 text-cream/70 hover:bg-white/[0.15] hover:text-cream"
                      }`}
                    >
                      <Wifi className="h-3.5 w-3.5" />
                      Fast WiFi (4.0+)
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const newQuiet = !quiet;
                        setQuiet(newQuiet);
                        applyFilters({ qt: newQuiet });
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold tracking-wide transition-colors ${
                        quiet
                          ? "border-berry bg-berry/30 text-cream"
                          : "border-white/20 bg-white/5 text-cream/70 hover:bg-white/[0.15] hover:text-cream"
                      }`}
                    >
                      <VolumeX className="h-3.5 w-3.5" />
                      Quiet Atmosphere
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleClearAll}
                  className="h-9 px-3 text-xs"
                >
                  Reset filters
                </Button>
                
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => applyFilters({})}
                  className="h-9 px-4 text-xs"
                >
                  Apply Filters
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function InputSearch(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      type="text"
      className="w-full h-11 px-4 rounded-md border border-white/20 bg-white/10 text-cream placeholder:text-cream/40 focus:outline-none focus:ring-2 focus:ring-[#d8a15d]/40 focus:border-[#d8a15d]/60 text-sm backdrop-blur-sm transition-colors duration-200"
      {...props}
    />
  );
}
