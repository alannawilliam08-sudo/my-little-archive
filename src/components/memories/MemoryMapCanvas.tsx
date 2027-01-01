"use client";

import React, { useEffect, useMemo } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { MapPin } from "lucide-react";
import type { MemoryItem } from "@/types/archive";
import { useLanguage } from "@/context/LanguageContext";

const SAGE_PIN_SVG = `
<svg width="32" height="40" viewBox="0 0 32 40" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M16 1C8.268 1 2 7.268 2 15C2 25.2 16 38.5 16 38.5C16 38.5 30 25.2 30 15C30 7.268 23.732 1 16 1Z" fill="#768772" stroke="#FAF7F2" stroke-width="2.2"/>
  <circle cx="16" cy="14.5" r="5.5" fill="#FAF7F2"/>
  <circle cx="16" cy="14.5" r="2.2" fill="#4A3F35"/>
</svg>
`;

const sagePinIcon = L.divIcon({
  html: SAGE_PIN_SVG,
  className: "archive-map-pin",
  iconSize: [32, 40],
  iconAnchor: [16, 39],
  popupAnchor: [0, -36],
});

function FitBoundsHelper({
  points,
}: {
  points: Array<[number, number]>;
}) {
  const map = useMap();

  useEffect(() => {
    if (points.length === 0) return;
    if (points.length === 1) {
      map.setView(points[0], 11, { animate: false });
      return;
    }
    const bounds = L.latLngBounds(points);
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 12, animate: false });
  }, [map, points]);

  return null;
}

export default function MemoryMapCanvas({
  memories,
  onSelectMemory,
}: {
  memories: MemoryItem[];
  onSelectMemory: (memory: MemoryItem) => void;
}) {
  const { t, formatDate } = useLanguage();

  const mappedMemories = useMemo(
    () =>
      memories.filter(
        (m): m is MemoryItem & { latitude: number; longitude: number } =>
          typeof m.latitude === "number" &&
          typeof m.longitude === "number" &&
          !Number.isNaN(m.latitude) &&
          !Number.isNaN(m.longitude)
      ),
    [memories]
  );

  const points = useMemo<Array<[number, number]>>(
    () => mappedMemories.map((m) => [m.latitude, m.longitude]),
    [mappedMemories]
  );

  if (mappedMemories.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border-warm bg-polaroid/75 p-12 text-center space-y-2">
        <MapPin className="w-7 h-7 text-sage mx-auto" />
        <h2 className="font-serif text-xl font-semibold text-mocha">
          {t.memories.map.emptyTitle}
        </h2>
        <p className="text-sm text-taupe-readable max-w-md mx-auto">
          {t.memories.map.emptyDesc}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-taupe-readable">
          <MapPin className="w-3.5 h-3.5 text-sage" />
          {t.memories.map.subtitle.replace(
            "{count}",
            String(mappedMemories.length)
          )}
        </span>
      </div>

      <div className="archive-leaflet-map relative rounded-2xl overflow-hidden border border-border-warm shadow-paper h-[460px] sm:h-[540px] z-0">
        <MapContainer
          center={[15.8801, 108.338]}
          zoom={6}
          scrollWheelZoom
          className="w-full h-full z-0"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FitBoundsHelper points={points} />

          {mappedMemories.map((memory) => {
            const cover =
              memory.photos[0]?.url || "/demo-memories/dalat-morning.svg";
            return (
              <Marker
                key={memory.id}
                position={[memory.latitude, memory.longitude]}
                icon={sagePinIcon}
              >
                <Popup>
                  <div className="p-2.5 pb-3 bg-polaroid">
                    <div className="aspect-[4/3] w-full overflow-hidden rounded-[3px] bg-desk">
                      <img
                        src={cover}
                        alt={memory.caption}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <p className="font-handwriting text-[18px] text-mocha mt-2 leading-tight">
                      {memory.caption}
                    </p>
                    <p className="text-[11px] text-taupe-readable mt-0.5 truncate">
                      {memory.location_name}
                    </p>
                    <div className="mt-2 pt-2 border-t border-border-warm/80 flex items-center justify-between gap-2">
                      <span className="text-[10px] text-taupe-readable">
                        {formatDate(memory.memory_date, "short")}
                      </span>
                      <button
                        type="button"
                        onClick={() => onSelectMemory(memory)}
                        className="text-[11px] font-semibold text-sage-hover hover:underline cursor-pointer"
                      >
                        {t.memories.map.openStory} →
                      </button>
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
}
