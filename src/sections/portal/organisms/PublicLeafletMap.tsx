"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useRef, useState } from "react";
import type { PublicMapPointDTO } from "@/modules/portal/domain/types/PortalTypes";

interface PublicLeafletMapProps {
  points: readonly PublicMapPointDTO[];
}

type FilterType = "ALL" | "MASJID" | "MUSHOLLA";

const DEFAULT_CENTER: [number, number] = [-6.1783, 106.6319];
const DEFAULT_ZOOM = 12;

function createMarkerIcon(
  type: "MASJID" | "MUSHOLLA",
  isSelected: boolean
): L.DivIcon {
  const isMasjid = type === "MASJID";
  const bg = isMasjid ? "#064d36" : "#0b8c87";
  const size = isSelected ? 42 : 34;
  const iconSize = isSelected ? 20 : 16;

  const svgIcon = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${iconSize}" height="${iconSize}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 3c-1.8 2-4.5 3.5-4.5 6.5V11h9V9.5C16.5 6.5 13.8 5 12 3z" fill="currentColor"/>
      <path d="M5 11v9h14v-9H5z"/>
      <path d="M10 20v-4a2 2 0 0 1 4 0v4"/>
    </svg>
  `;

  return L.divIcon({
    className: "takmir-custom-marker",
    html: `
      <div class="takmir-marker-pin" style="
        width:${size}px;
        height:${size}px;
        border-radius:9999px;
        background:${bg};
        color:#ffffff;
        border:${isSelected ? "3px solid #fbbf24" : "2.5px solid #ffffff"};
        box-shadow:${isSelected
        ? "0 0 0 6px rgba(6, 77, 54, 0.25), 0 6px 14px rgba(0,0,0,0.35)"
        : "0 3px 8px rgba(0,0,0,0.28)"
      };
        display:flex;
        align-items:center;
        justify-content:center;
        transition:all 0.2s ease;
      ">
        ${svgIcon}
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function createUserLocationIcon(): L.DivIcon {
  return L.divIcon({
    className: "takmir-custom-marker",
    html: `
      <div style="position:relative;width:20px;height:20px;display:flex;align-items:center;justify-content:center;">
        <span class="takmir-user-pulse" style="
          position:absolute;
          width:36px;
          height:36px;
          border-radius:9999px;
          background:rgba(37, 99, 235, 0.28);
        "></span>
        <span style="
          position:relative;
          width:16px;
          height:16px;
          border-radius:9999px;
          background:#2563eb;
          border:3px solid #ffffff;
          box-shadow:0 2px 6px rgba(0,0,0,0.35);
        "></span>
      </div>
    `,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
}

export function PublicLeafletMap({ points }: PublicLeafletMapProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const userLocationLayerRef = useRef<L.LayerGroup | null>(null);

  const [filter, setFilter] = useState<FilterType>("ALL");
  const [selectedPoint, setSelectedPoint] = useState<PublicMapPointDTO | null>(
    null
  );
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  // Saring hanya titik dengan koordinat valid
  const validPoints = useMemo(() => {
    return points.filter((p) => {
      const lat = Number(p.latitude);
      const lng = Number(p.longitude);
      return (
        Number.isFinite(lat) &&
        Number.isFinite(lng) &&
        lat !== 0 &&
        lng !== 0
      );
    });
  }, [points]);

  const counts = useMemo(() => {
    let masjid = 0;
    let musholla = 0;
    for (const p of validPoints) {
      if (p.type === "MASJID") masjid++;
      else musholla++;
    }
    return { all: validPoints.length, masjid, musholla };
  }, [validPoints]);

  const filteredPoints = useMemo(() => {
    if (filter === "ALL") return validPoints;
    return validPoints.filter((p) => p.type === filter);
  }, [validPoints, filter]);

  // 1. Inisialisasi Peta + ResizeObserver
  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) return;

    const map = L.map(container, {
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      scrollWheelZoom: false,
      zoomControl: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    L.control.zoom({ position: "bottomright" }).addTo(map);

    map.on("click", () => {
      setSelectedPoint(null);
    });

    const layerGroup = L.layerGroup().addTo(map);
    const userLayerGroup = L.layerGroup().addTo(map);

    mapRef.current = map;
    markersLayerRef.current = layerGroup;
    userLocationLayerRef.current = userLayerGroup;

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      userLocationLayerRef.current = null;
    };
  }, []);

  // 2. Sinkronisasi state Fullscreen
  useEffect(() => {
    const handleFullscreenChange = () => {
      const active = document.fullscreenElement === wrapperRef.current;
      setIsFullscreen(active);
      setTimeout(() => {
        mapRef.current?.invalidateSize();
      }, 150);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  const toggleFullscreen = async () => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    try {
      if (!document.fullscreenElement) {
        await wrapper.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (err) {
      console.error("Gagal mengubah mode fullscreen:", err);
    }
  };

  // 3. Fungsi Geolocation (Lokasi Saya)
  const handleLocateUser = () => {
    const map = mapRef.current;
    const userLayer = userLocationLayerRef.current;
    if (!map || !userLayer) return;

    if (!navigator.geolocation) {
      setLocationError("Browser Anda tidak mendukung fitur lokasi (GPS).");
      return;
    }

    setIsLocating(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        const userLatLng: [number, number] = [latitude, longitude];

        userLayer.clearLayers();

        L.circle(userLatLng, {
          radius: Math.min(accuracy, 300),
          color: "#2563eb",
          fillColor: "#3b82f6",
          fillOpacity: 0.12,
          weight: 1,
        }).addTo(userLayer);

        L.marker(userLatLng, {
          icon: createUserLocationIcon(),
          zIndexOffset: 1200,
        })
          .bindTooltip("Lokasi Anda", {
            direction: "top",
            offset: [0, -12],
          })
          .addTo(userLayer);

        map.flyTo(userLatLng, 15, { duration: 0.8 });
        setIsLocating(false);
      },
      (error) => {
        setIsLocating(false);
        if (error.code === error.PERMISSION_DENIED) {
          setLocationError("Izin akses lokasi ditolak. Aktifkan GPS di browser.");
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          setLocationError("Informasi lokasi tidak tersedia saat ini.");
        } else {
          setLocationError("Gagal mendapatkan lokasi. Silakan coba lagi.");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  useEffect(() => {
    if (!locationError) return;
    const timer = setTimeout(() => setLocationError(null), 4000);
    return () => clearTimeout(timer);
  }, [locationError]);

  // 4. Render Marker Masjid/Musholla
  useEffect(() => {
    const map = mapRef.current;
    const layerGroup = markersLayerRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();

    for (const point of filteredPoints) {
      const lat = Number(point.latitude);
      const lng = Number(point.longitude);
      const isSelected = selectedPoint?.ltmnuCode === point.ltmnuCode;

      const marker = L.marker([lat, lng], {
        icon: createMarkerIcon(point.type, isSelected),
        zIndexOffset: isSelected ? 1000 : 0,
      });

      marker.on("click", (e) => {
        L.DomEvent.stopPropagation(e);
        setSelectedPoint(point);
        map.flyTo([lat, lng], 15, {
          duration: 0.7,
        });
      });

      marker.addTo(layerGroup);
    }
  }, [filteredPoints, selectedPoint]);

  // 5. Auto-fit bounds
  const fitAllPoints = () => {
    const map = mapRef.current;
    if (!map || filteredPoints.length === 0) return;

    const bounds = L.latLngBounds(
      filteredPoints.map(
        (p) => [Number(p.latitude), Number(p.longitude)] as [number, number]
      )
    );

    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
    }
  };

  useEffect(() => {
    fitAllPoints();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredPoints]);

  return (
    <div
      ref={wrapperRef}
      style={{ height: isFullscreen ? "100vh" : "500px", width: "100%" }}
      className={`relative overflow-hidden border border-slate-200 bg-slate-100 shadow-sm ${isFullscreen ? "rounded-none" : "rounded-2xl"
        }`}
    >
      {/* Container Peta */}
      <div
        ref={containerRef}
        style={{ height: "100%", width: "100%" }}
        className="z-0"
        aria-label="Peta Sebaran Masjid dan Musholla LTMNU Kota Tangerang"
      />

      {/* Floating Filter Bar (Kiri Atas) */}
      <div className="absolute left-3 top-3 z-[400] flex flex-wrap items-center gap-1.5 rounded-full border border-white/60 bg-white/90 p-1.5 shadow-md backdrop-blur-md">
        {(
          [
            { key: "ALL", label: "Semua", count: counts.all },
            { key: "MASJID", label: "Masjid", count: counts.masjid },
            { key: "MUSHOLLA", label: "Musholla", count: counts.musholla },
          ] as const
        ).map((item) => {
          const active = filter === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setFilter(item.key);
                setSelectedPoint(null);
              }}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${active
                ? "bg-[#064d36] text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
                }`}
            >
              <span>{item.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${active
                  ? "bg-white/20 text-white"
                  : "bg-slate-200/80 text-slate-700"
                  }`}
              >
                {item.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tombol Aksi Kanan Atas: Lokasi Saya, Reset, & Fullscreen */}
      <div className="absolute right-3 top-3 z-[400] flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleLocateUser}
          disabled={isLocating}
          title="Tampilkan lokasi saya"
          aria-label="Tampilkan lokasi saya"
          className="flex items-center gap-1.5 rounded-full border border-white/60 bg-white/90 px-3 py-2 text-xs font-semibold text-slate-700 shadow-md backdrop-blur-md transition hover:bg-white disabled:cursor-wait disabled:opacity-70"
        >
          {isLocating ? (
            <svg
              className="h-3.5 w-3.5 animate-spin text-[#064d36]"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="3"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z"
              />
            </svg>
          ) : (
            <svg
              className="h-3.5 w-3.5 text-blue-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <circle cx="12" cy="12" r="3" />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 2v3m0 14v3M2 12h3m14 0h3"
              />
            </svg>
          )}
          <span className="hidden sm:inline">
            {isLocating ? "Mencari..." : "Lokasi Saya"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setSelectedPoint(null);
            fitAllPoints();
          }}
          title="Reset tampilan peta"
          className="flex items-center gap-1.5 rounded-full border border-white/60 bg-white/90 px-3 py-2 text-xs font-semibold text-slate-700 shadow-md backdrop-blur-md transition hover:bg-white"
        >
          <svg
            className="h-3.5 w-3.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          <span className="hidden sm:inline">Reset</span>
        </button>

        <button
          type="button"
          onClick={toggleFullscreen}
          title={isFullscreen ? "Keluar layar penuh" : "Layar penuh"}
          aria-label={isFullscreen ? "Keluar layar penuh" : "Layar penuh"}
          className="flex items-center justify-center rounded-full border border-white/60 bg-white/90 p-2 text-slate-700 shadow-md backdrop-blur-md transition hover:bg-white"
        >
          {isFullscreen ? (
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 9L4 4m0 0v4m0-4h4m7 5l5-5m0 0v4m0-4h-4M9 15l-5 5m0 0v-4m0 4h4m7-5l5 5m0 0v-4m0 4h-4"
              />
            </svg>
          ) : (
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"
              />
            </svg>
          )}
        </button>
      </div>

      {/* Notifikasi Error Geolocation */}
      {locationError && (
        <div className="absolute right-3 top-14 z-[400] max-w-xs rounded-xl border border-red-200 bg-red-50/95 px-3 py-2 text-xs font-medium text-red-700 shadow-md backdrop-blur-md">
          {locationError}
        </div>
      )}

      {/* Floating Detail Card */}
      {selectedPoint && (
        <div className="absolute bottom-4 left-4 right-14 z-[400] max-w-sm rounded-2xl border border-slate-200/80 bg-white/95 p-4 shadow-xl backdrop-blur-md transition-all">
          <div className="flex items-start justify-between gap-2">
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${selectedPoint.type === "MASJID"
                ? "bg-[#eaf5ef] text-[#064d36]"
                : "bg-[#e0f2fe] text-[#0369a1]"
                }`}
            >
              {selectedPoint.type} · {selectedPoint.ltmnuCode}
            </span>

            <button
              type="button"
              onClick={() => setSelectedPoint(null)}
              aria-label="Tutup detail"
              className="rounded-full p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <h3 className="mt-2 text-base font-bold text-slate-900">
            {selectedPoint.name}
          </h3>

          <p className="mt-0.5 text-xs font-medium text-slate-500">
            Kec. {selectedPoint.districtName}, Kel.{" "}
            {selectedPoint.subDistrictName}
          </p>

          <p className="mt-2 text-xs leading-relaxed text-slate-700">
            {selectedPoint.fullAddress}
          </p>

          <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-2">
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${selectedPoint.latitude},${selectedPoint.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#064d36] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#053b29]"
            >
              Buka di Google Maps
            </a>
          </div>
        </div>
      )}
    </div>
  );
}