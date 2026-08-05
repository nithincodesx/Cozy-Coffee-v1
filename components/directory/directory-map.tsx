"use client";

import { useEffect, useRef } from "react";
import { divIcon } from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { useSearchParams } from "next/navigation";

type MapShop = {
  slug: string;
  name: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  tags: string[];
};

const shopMarkerIcon = divIcon({
  className: "",
  html: '<span class="block h-4 w-4 rounded-full border-2 border-milk bg-[#b87d4b] shadow-md"></span>',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

const searchCenterIcon = divIcon({
  className: "",
  html: '<span class="relative flex h-5 w-5"><span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-berry opacity-75"></span><span class="relative inline-flex rounded-full h-5 w-5 border-2 border-milk bg-berry shadow-md"></span></span>',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

const userLocationIcon = divIcon({
  className: "",
  html: '<span class="relative flex h-5 w-5"><span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-500 opacity-60"></span><span class="relative inline-flex rounded-full h-5 w-5 border-2 border-white bg-blue-500 shadow-md"></span></span>',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

// Smoothly pan/fly map to new coords whenever they change.
// Uses flyTo to avoid the hard-reset blurriness from setView.
function ChangeMapView({
  coords,
  zoom,
}: {
  coords: [number, number];
  zoom: number;
}) {
  const map = useMap();
  const prevCoords = useRef<[number, number] | null>(null);

  useEffect(() => {
    const [lat, lng] = coords;
    const prev = prevCoords.current;

    // Skip if coords haven't actually changed (avoids unnecessary re-renders)
    if (prev && prev[0] === lat && prev[1] === lng) return;

    prevCoords.current = [lat, lng];
    map.flyTo([lat, lng], zoom, { animate: true, duration: 0.8 });
  }, [coords, zoom, map]);

  return null;
}

const ALUVA_CENTER: [number, number] = [10.1004, 76.357]; // Aluva, Kerala, India
const DEFAULT_ZOOM = 12;
const SPECIFIC_ZOOM = 13;

export function DirectoryMap({
  shops,
  userCoords,
}: {
  shops: MapShop[];
  userCoords?: [number, number] | null;
}) {
  const searchParams = useSearchParams();
  const searchLat = searchParams.get("latitude");
  const searchLng = searchParams.get("longitude");

  // Priority: URL search coords → user GPS → first shop → Aluva default
  let center: [number, number] = ALUVA_CENTER;
  let zoom = DEFAULT_ZOOM;

  if (searchLat && searchLng) {
    center = [Number(searchLat), Number(searchLng)];
    zoom = SPECIFIC_ZOOM;
  } else if (userCoords) {
    center = userCoords;
    zoom = SPECIFIC_ZOOM;
  } else if (shops[0]?.latitude != null && shops[0]?.longitude != null) {
    center = [shops[0].latitude, shops[0].longitude];
    zoom = SPECIFIC_ZOOM;
  }

  return (
    <MapContainer
      center={ALUVA_CENTER}   // MapContainer only reads this once on mount — ChangeMapView handles all subsequent moves
      zoom={DEFAULT_ZOOM}
      minZoom={2}
      maxZoom={18}
      scrollWheelZoom={false}
      className="h-full min-h-[360px] rounded-md"
      attributionControl
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* Smooth pan/zoom whenever center changes */}
      <ChangeMapView coords={center} zoom={zoom} />

      {/* Search location marker */}
      {searchLat && searchLng && (
        <Marker
          position={[Number(searchLat), Number(searchLng)]}
          icon={searchCenterIcon}
        >
          <Popup>
            <div className="text-center font-semibold text-espresso">
              Search Centre
            </div>
          </Popup>
        </Marker>
      )}

      {/* User GPS location marker (only when no search coords override) */}
      {!searchLat && !searchLng && userCoords && (
        <Marker position={userCoords} icon={userLocationIcon}>
          <Popup>
            <div className="text-center font-semibold text-espresso">
              Your location
            </div>
          </Popup>
        </Marker>
      )}

      {/* Coffee shop markers */}
      {shops.map((shop) => {
        if (shop.latitude == null || shop.longitude == null) return null;

        return (
          <Marker
            key={shop.slug}
            position={[shop.latitude, shop.longitude]}
            icon={shopMarkerIcon}
          >
            <Popup>
              <div className="font-semibold text-espresso">{shop.name}</div>
              <div className="text-xs text-muted mt-0.5">
                {shop.city}, {shop.country}
              </div>
              <div className="flex flex-wrap gap-1 mt-1 text-[10px]">
                {shop.tags.slice(0, 2).map((tag) => (
                  <span
                    key={tag}
                    className="border border-cream rounded-full px-1.5 py-0.5 text-roast bg-milk font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
