const express = require("express");

const router = express.Router();
const reverseCache = new Map();
const searchCache = new Map();

const NOMINATIM_HEADERS = {
  "User-Agent": "CivicPulse/1.0 (Smart Community Complaint Management)",
  Referer: "https://civicpulse.local/",
  Accept: "application/json",
};

router.get("/reverse", async (req, res) => {
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  if (Number.isNaN(lat) || Number.isNaN(lng)) {
    return res.status(400).json({ error: "Valid lat and lng are required." });
  }

  const key = `${lat.toFixed(5)},${lng.toFixed(5)}`;
  if (reverseCache.has(key)) {
    return res.json(reverseCache.get(key));
  }

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&addressdetails=1`;
    const response = await fetch(url, { headers: NOMINATIM_HEADERS });
    if (!response.ok) {
      return res.status(502).json({ error: "Geocoding provider error." });
    }
    const data = await response.json();
    const addr = data.address || {};
    const area =
      addr.suburb ||
      addr.neighbourhood ||
      addr.village ||
      addr.town ||
      addr.city_district ||
      addr.city ||
      "Selected Area";
    const pincode = addr.postcode || "";
    const payload = {
      lat,
      lng,
      area,
      pincode,
      formattedAddress: data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
    };
    reverseCache.set(key, payload);
    return res.json(payload);
  } catch {
    return res.status(503).json({ error: "Unable to reach Nominatim geocoding service." });
  }
});

router.get("/search", async (req, res) => {
  const q = String(req.query.q || "").trim();
  if (q.length < 3) return res.json({ results: [] });

  const key = q.toLowerCase();
  if (searchCache.has(key)) {
    return res.json({ results: searchCache.get(key) });
  }

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
      q
    )}&limit=5&addressdetails=1`;
    const response = await fetch(url, { headers: NOMINATIM_HEADERS });
    if (!response.ok) return res.status(502).json({ error: "Search failed." });
    const list = await response.json();
    const results = (list || []).slice(0, 5).map((item) => ({
      displayName: item.display_name,
      lat: Number(item.lat),
      lng: Number(item.lon),
    }));
    searchCache.set(key, results);
    return res.json({ results });
  } catch {
    return res.status(503).json({ error: "Unable to reach Nominatim search service." });
  }
});

module.exports = router;
