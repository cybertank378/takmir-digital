"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import type { PublicMapPointDTO } from "@/modules/portal/domain/types/PortalTypes";

interface PublicLeafletMapProps {
  points: readonly PublicMapPointDTO[];
}

const DEFAULT_CENTER: [number, number] = [-6.1783, 106.6319];
const DEFAULT_ZOOM = 12;

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function createMarkerIcon(type: "MASJID" | "MUSHOLLA"): L.DivIcon {
  const isMasjid = type === "MASJID";
  const bg = isMasjid ? "#064d36" : "#0b8c87";
  const label = isMasjid ? "M" : "S";

  return L.divIcon({
    className: "takmir-custom-marker",
    html: `<div style="width:28px;height:28px;border-radius:9999px;background:${bg};color:#ffffff;border:2px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;">${label}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });
}

export function PublicLeafletMap({ points }: PublicLeafletMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const map = L.map(container, {
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      scrollWheelZoom: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    let bounds: L.LatLngBounds | null = null;

    if (points.length > 0) {
      bounds = L.latLngBounds([]);

      for (const point of points) {
        const latLng: [number, number] = [point.latitude, point.longitude];
        bounds.extend(latLng);

        const badgeBg = point.type === "MASJID" ? "#eaf5ef" : "#e0f2fe";
        const badgeColor = point.type === "MASJID" ? "#064d36" : "#0369a1";

        const popupHtml = `
          <div style="min-width:200px;font-family:system-ui,sans-serif;">
            <span style="display:inline-block;padding:2px 8px;border-radius:9999px;font-size:11px;font-weight:600;background:${badgeBg};color:${badgeColor};margin-bottom:6px;">
              ${escapeHtml(point.type)} · ${escapeHtml(point.ltmnuCode)}
            </span>
            <div style="font-weight:700;font-size:14px;color:#172b24;margin-bottom:4px;">
              ${escapeHtml(point.name)}
            </div>
            <div style="font-size:12px;color:#64748b;margin-bottom:4px;">
              Kec. ${escapeHtml(point.districtName)}, Kel. ${escapeHtml(point.subDistrictName)}
            </div>
            <div style="font-size:12px;color:#172b24;">
              ${escapeHtml(point.fullAddress)}
            </div>
          </div>
        `;

        L.marker(latLng, { icon: createMarkerIcon(point.type) })
          .bindPopup(popupHtml)
          .addTo(map);
      }

      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
      }
    }

    let hasFittedOnVisible = container.clientWidth > 0 && container.clientHeight > 0;
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) {
        map.invalidateSize();
        if (!hasFittedOnVisible && bounds && bounds.isValid()) {
          map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
          hasFittedOnVisible = true;
        }
      }
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      map.remove();
    };
  }, [points]);

  return (
    <section
      ref={containerRef}
      className="h-[calc(100dvh-250px)] min-h-[380px] w-full rounded-xl border border-[#e2e8f0] bg-[#f4f7f5] md:h-[420px]"
      aria-label="Peta Sebaran Masjid dan Musholla LTMNU Kota Tangerang"
    />
  );
}
