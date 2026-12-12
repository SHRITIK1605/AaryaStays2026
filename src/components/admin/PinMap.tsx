"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import type { Map as LeafletMap, Marker } from "leaflet";

/** A map with a pin you can drag, or tap anywhere to move it there. */
export function PinMap({ lat, lng, onMove }: { lat: number; lng: number; onMove: (lat: number, lng: number) => void }) {
  const holder = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const marker = useRef<Marker | null>(null);
  const moveRef = useRef(onMove);
  moveRef.current = onMove;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !holder.current || map.current) return;
      const m = L.map(holder.current, { scrollWheelZoom: false }).setView([lat, lng], 16);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(m);
      const icon = L.divIcon({
        className: "",
        html: '<div style="width:30px;height:30px;border-radius:50% 50% 50% 0;background:#A8452B;transform:rotate(-45deg);border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35)"></div>',
        iconSize: [30, 30],
        iconAnchor: [15, 30],
      });
      const pin = L.marker([lat, lng], { draggable: true, icon }).addTo(m);
      pin.on("dragend", () => {
        const at = pin.getLatLng();
        moveRef.current(at.lat, at.lng);
      });
      m.on("click", (event) => {
        pin.setLatLng(event.latlng);
        moveRef.current(event.latlng.lat, event.latlng.lng);
      });
      map.current = m;
      marker.current = pin;
    })();
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
      marker.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!map.current || !marker.current || !Number.isFinite(lat) || !Number.isFinite(lng)) return;
    const current = marker.current.getLatLng();
    if (Math.abs(current.lat - lat) < 1e-7 && Math.abs(current.lng - lng) < 1e-7) return;
    marker.current.setLatLng([lat, lng]);
    map.current.setView([lat, lng], Math.max(map.current.getZoom(), 16));
  }, [lat, lng]);

  return <div ref={holder} className="relative z-0 h-[320px] w-full overflow-hidden rounded-[20px] bg-sand" />;
}
