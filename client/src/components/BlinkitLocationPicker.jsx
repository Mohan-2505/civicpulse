import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { Crosshair, MapPin, Search } from "lucide-react";
import { useTranslation } from "react-i18next";

const DEFAULT_CENTER = { lat: 12.9716, lng: 77.5946 };
const clientGeoCache = new Map();

export function BlinkitLocationPicker({ initialLocation, onConfirm }) {
  const { t } = useTranslation();
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const debounceRef = useRef(null);
  const abortRef = useRef(null);
  const searchDebounceRef = useRef(null);

  const [center, setCenter] = useState(
    initialLocation?.lat && initialLocation?.lng
      ? { lat: initialLocation.lat, lng: initialLocation.lng }
      : DEFAULT_CENTER
  );
  const [moving, setMoving] = useState(false);
  const [loadingAddr, setLoadingAddr] = useState(true);
  const [resolved, setResolved] = useState(null);
  const [geoError, setGeoError] = useState("");
  const [manualAddress, setManualAddress] = useState("");
  const [notice, setNotice] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  async function reverseGeocode(lat, lng) {
    const key = `${lat.toFixed(5)},${lng.toFixed(5)}`;
    if (clientGeoCache.has(key)) {
      setResolved(clientGeoCache.get(key));
      setLoadingAddr(false);
      setGeoError("");
      return;
    }

    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoadingAddr(true);
    setGeoError("");
    try {
      const res = await fetch(`/api/geocode/reverse?lat=${lat}&lng=${lng}`, {
        signal: controller.signal,
      });
      if (!res.ok) throw new Error("Geocoding failed");
      const data = await res.json();
      clientGeoCache.set(key, data);
      setResolved(data);
    } catch (err) {
      if (err.name === "AbortError") return;
      setResolved(null);
      setGeoError(
        navigator.onLine ? t("report.manualAddressHint") : t("report.noInternet")
      );
    } finally {
      setLoadingAddr(false);
    }
  }

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [center.lat, center.lng],
      zoom: 16,
      zoomControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    map.on("movestart", () => {
      setMoving(true);
      setLoadingAddr(true);
    });

    map.on("moveend", () => {
      setMoving(false);
      const c = map.getCenter();
      const next = { lat: Number(c.lat.toFixed(6)), lng: Number(c.lng.toFixed(6)) };
      setCenter(next);

      // Optional bounds warning outside India rough box
      if (next.lat < 6 || next.lat > 38 || next.lng < 68 || next.lng > 98) {
        setNotice(t("report.outsideArea"));
      } else {
        setNotice("");
      }

      clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        reverseGeocode(next.lat, next.lng);
      }, 600);
    });

    mapRef.current = map;
    reverseGeocode(center.lat, center.lng);

    return () => {
      clearTimeout(debounceRef.current);
      clearTimeout(searchDebounceRef.current);
      if (abortRef.current) abortRef.current.abort();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  function handleSearchChange(val) {
    setSearchQuery(val);
    clearTimeout(searchDebounceRef.current);
    if (val.trim().length < 3) {
      setSearchResults([]);
      return;
    }
    searchDebounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/geocode/search?q=${encodeURIComponent(val.trim())}`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data.results || []);
        }
      } catch {
        setSearchResults([]);
      }
    }, 450);
  }

  function selectSearchResult(item) {
    setSearchResults([]);
    setSearchQuery(item.displayName);
    if (mapRef.current) {
      mapRef.current.flyTo([item.lat, item.lng], 17, { duration: 0.8 });
    }
  }

  function handleUseCurrentLocation() {
    setNotice("");
    if (!navigator.geolocation) {
      setNotice(t("report.locationDenied"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        if (mapRef.current) {
          mapRef.current.flyTo([lat, lng], 17, { duration: 0.8 });
        }
      },
      () => {
        setNotice(t("report.locationDenied"));
        if (mapRef.current) {
          mapRef.current.flyTo([DEFAULT_CENTER.lat, DEFAULT_CENTER.lng], 14);
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  const canConfirm = Boolean(resolved) || manualAddress.trim().length >= 5;

  function handleConfirm() {
    if (!canConfirm) return;
    if (resolved) {
      onConfirm({
        lat: center.lat,
        lng: center.lng,
        area: resolved.area || "",
        pincode: resolved.pincode || "",
        formattedAddress: resolved.formattedAddress,
      });
    } else {
      onConfirm({
        lat: center.lat,
        lng: center.lng,
        area: "",
        pincode: "",
        formattedAddress: manualAddress.trim(),
      });
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Top Search Bar */}
      <div className="relative p-3 border-b border-slate-200 bg-white z-20">
        <div className="flex items-center gap-2 bg-slate-100 rounded-xl px-3 py-2">
          <Search className="w-4 h-4 text-slate-500 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder={t("report.searchPlaceholder")}
            className="w-full bg-transparent text-sm focus:outline-none"
          />
        </div>
        {searchResults.length > 0 && (
          <ul className="absolute left-3 right-3 top-14 bg-white border border-slate-200 rounded-xl shadow-lg z-30 max-h-56 overflow-y-auto divide-y divide-slate-100">
            {searchResults.map((item, idx) => (
              <li key={idx}>
                <button
                  type="button"
                  onClick={() => selectSearchResult(item)}
                  className="w-full text-left px-3 py-2.5 text-xs hover:bg-blue-50 text-slate-700"
                >
                  {item.displayName}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Full-width Map with FIXED Center Pin */}
      <div className="relative w-full h-80 sm:h-96">
        <div ref={mapContainerRef} className="w-full h-full z-0" />

        {/* Fixed Center Pin */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-10">
          <div className="flex flex-col items-center -mt-9">
            <div
              className={`transition-transform duration-200 ${
                moving ? "-translate-y-3 scale-110" : "translate-y-0 scale-100"
              }`}
            >
              <div className="w-10 h-10 rounded-full bg-[#1E40AF] border-4 border-white shadow-lg flex items-center justify-center">
                <MapPin className="w-5 h-5 text-white" />
              </div>
            </div>
            <div
              className={`w-3 h-1.5 rounded-full bg-slate-900/30 mt-1 transition-all duration-200 ${
                moving ? "scale-75 opacity-40" : "scale-100 opacity-80"
              }`}
            />
          </div>
        </div>

        {/* Floating Current Location Button */}
        <button
          type="button"
          onClick={handleUseCurrentLocation}
          className="absolute bottom-4 right-4 z-10 inline-flex items-center gap-1.5 bg-white text-[#1E40AF] border border-slate-200 shadow-md px-3.5 py-2 rounded-full text-xs font-bold hover:bg-blue-50"
        >
          <Crosshair className="w-4 h-4 text-teal-600" />
          {t("report.useCurrentLocation")}
        </button>
      </div>

      {/* Bottom Sheet Address Card */}
      <div className="p-4 bg-white border-t border-slate-200 space-y-3">
        {notice && (
          <div className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            {notice}
          </div>
        )}

        {loadingAddr ? (
          <div className="animate-pulse space-y-2">
            <div className="h-4 bg-slate-200 rounded w-1/3" />
            <div className="h-3 bg-slate-200 rounded w-4/5" />
            <span className="text-xs text-slate-400">{t("report.detectingAddress")}</span>
          </div>
        ) : resolved ? (
          <div className="flex items-start gap-2.5">
            <MapPin className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-slate-900 text-sm">{resolved.area}</p>
              <p className="text-xs text-slate-600 mt-0.5">{resolved.formattedAddress}</p>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-xs font-medium text-amber-700">{geoError}</p>
            <input
              type="text"
              value={manualAddress}
              onChange={(e) => setManualAddress(e.target.value)}
              placeholder={t("report.detectedAddress")}
              className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
            />
          </div>
        )}

        <button
          type="button"
          disabled={!canConfirm || loadingAddr}
          onClick={handleConfirm}
          className="w-full bg-[#1E40AF] disabled:bg-slate-300 text-white font-bold py-3 rounded-xl text-sm hover:bg-blue-900 transition"
        >
          {t("report.confirmLocation")}
        </button>
      </div>
    </div>
  );
}
