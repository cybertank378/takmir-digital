"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import type { AdminMosqueSummaryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";

interface ReportsDistrictMapProps {
  readonly mosques: readonly AdminMosqueSummaryDTO[];
}

const DEFAULT_CENTER: [number, number] = [-6.1783, 106.6319];
const DEFAULT_ZOOM = 12;

const DISTRICT_CENTERS: Readonly<Record<string, readonly [number, number]>> = {
  tangerang: [-6.1783, 106.6319],
  jatiuwung: [-6.2016, 106.5825],
  batuceper: [-6.1566, 106.6634],
  benda: [-6.1225, 106.6791],
  cipondoh: [-6.1856, 106.6789],
  ciledug: [-6.2314, 106.7094],
  karawaci: [-6.1912, 106.6122],
  periuk: [-6.1572, 106.5978],
  cibodas: [-6.2091, 106.6054],
  neglasari: [-6.1408, 106.6317],
  pinang: [-6.2156, 106.6697],
  "karang tengah": [-6.2233, 106.7164],
  larangan: [-6.2389, 106.7267],
};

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
    className: "takmir-report-marker",
    html: `<div style="width:26px;height:26px;border-radius:9999px;background:${bg};color:#ffffff;border:2px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.28);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:11px;">${label}</div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    popupAnchor: [0, -13],
  });
}

function resolveCoordinates(
  mosque: AdminMosqueSummaryDTO,
  districtSequence: number,
): { readonly coords: [number, number]; readonly isApproximate: boolean } {
  if (
    typeof mosque.latitude === "number" &&
    Number.isFinite(mosque.latitude) &&
    typeof mosque.longitude === "number" &&
    Number.isFinite(mosque.longitude)
  ) {
    return {
      coords: [mosque.latitude, mosque.longitude],
      isApproximate: false,
    };
  }

  const key = mosque.districtName.trim().toLowerCase();
  const base = DISTRICT_CENTERS[key] ?? DEFAULT_CENTER;
  // Deterministic spiral offset so markers in the same kecamatan do not overlap
  const angle = districtSequence * 1.1;
  const radius = 0.0022 * Math.sqrt(districtSequence + 1);
  return {
    coords: [base[0] + Math.sin(angle) * radius, base[1] + Math.cos(angle) * radius],
    isApproximate: true,
  };
}

export function ReportsDistrictMap({ mosques }: ReportsDistrictMapProps) {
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

    if (mosques.length > 0) {
      const bounds = L.latLngBounds([]);
      const districtCounters = new Map<string, number>();

      for (const mosque of mosques) {
        const districtKey = mosque.districtName.trim().toLowerCase();
        const seq = districtCounters.get(districtKey) ?? 0;
        districtCounters.set(districtKey, seq + 1);

        const { coords, isApproximate } = resolveCoordinates(mosque, seq);
        bounds.extend(coords);

        const markerType = mosque.type === "MUSHOLLA" ? "MUSHOLLA" : "MASJID";
        const badgeBg = markerType === "MASJID" ? "#eaf5ef" : "#e0f2fe";
        const badgeColor = markerType === "MASJID" ? "#064d36" : "#0369a1";

        const popupHtml = `
          <div style="min-width:190px;font-family:system-ui,sans-serif;">
            <span style="display:inline-block;padding:2px 8px;border-radius:9999px;font-size:10px;font-weight:600;background:${badgeBg};color:${badgeColor};margin-bottom:5px;">
              ${escapeHtml(markerType)} · ${escapeHtml(mosque.ltmnuCode ?? "Menunggu Verifikasi")}
            </span>
            <div style="font-weight:700;font-size:13px;color:#172b24;margin-bottom:3px;">
              ${escapeHtml(mosque.name)}
            </div>
            <div style="font-size:11px;color:#64748b;margin-bottom:3px;">
              Kec. ${escapeHtml(mosque.districtName)}, Kel. ${escapeHtml(mosque.subDistrictName)}
            </div>
            ${
              isApproximate
                ? `<div style="font-size:10px;color:#94a3b8;font-style:italic;">(Perkiraan lokasi kecamatan)</div>`
                : ""
            }
          </div>
        `;

        L.marker(coords, { icon: createMarkerIcon(markerType) })
          .bindPopup(popupHtml)
          .addTo(map);
      }

      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [32, 32], maxZoom: 15 });
      }
    }

    return () => {
      map.remove();
    };
  }, [mosques]);

  return (
    <section
      ref={containerRef}
      className="z-0 h-[260px] w-full rounded-xl border border-[#e2e8f0] bg-[#f4f7f5]"
      aria-label="Peta Sebaran Masjid dan Musholla per Kecamatan"
    />
  );
}
