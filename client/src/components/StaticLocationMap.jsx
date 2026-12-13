import { useEffect, useRef } from "react";
import L from "leaflet";

export function StaticLocationMap({ lat, lng, label }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || !lat || !lng) return;
    const map = L.map(containerRef.current, {
      center: [lat, lng],
      zoom: 16,
    });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map);

    const icon = L.divIcon({
      className: "",
      html: `<div style="width:24px;height:24px;border-radius:50%;background:#1E40AF;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.35);"></div>`,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });
    const marker = L.marker([lat, lng], { icon }).addTo(map);
    if (label) marker.bindPopup(label).openPopup();

    return () => map.remove();
  }, [lat, lng, label]);

  return <div ref={containerRef} className="w-full h-64 rounded-xl border border-slate-200 z-0" />;
}
