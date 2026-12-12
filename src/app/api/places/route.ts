import { isWebcheckinAdmin } from "@/lib/webcheckin/auth";

export const runtime = "nodejs";

import type { PlaceSuggestion } from "@/lib/places";

// Results lean towards Thane, where the stays are.
const BIAS = { lat: 19.2183, lng: 72.9781 };

type PhotonFeature = {
  geometry: { coordinates: [number, number] };
  properties: {
    osm_id?: number;
    osm_type?: string;
    name?: string;
    housenumber?: string;
    street?: string;
    district?: string;
    locality?: string;
    city?: string;
    county?: string;
    state?: string;
    postcode?: string;
    country?: string;
  };
};

function photonToSuggestion(feature: PhotonFeature): PlaceSuggestion {
  const p = feature.properties;
  const street = [p.housenumber, p.street].filter(Boolean).join(" ");
  const name = p.name || street || p.locality || p.district || p.city || "Unnamed place";
  const detail = [...new Set([p.name ? street : "", p.locality, p.district, p.city, p.state, p.postcode].filter(Boolean))]
    .filter((part) => part !== name)
    .join(", ");
  const [lng, lat] = feature.geometry.coordinates;
  return { id: `${p.osm_type || "x"}${p.osm_id || `${lat},${lng}`}`, name, detail, lat, lng };
}

async function fromGoogle(query: string, key: string): Promise<PlaceSuggestion[]> {
  const response = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": key,
      "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.location",
    },
    body: JSON.stringify({
      textQuery: query,
      pageSize: 6,
      locationBias: { circle: { center: { latitude: BIAS.lat, longitude: BIAS.lng }, radius: 50000 } },
    }),
  });
  if (!response.ok) throw new Error(`Google ${response.status}`);
  const payload = (await response.json()) as {
    places?: { id: string; displayName?: { text: string }; formattedAddress?: string; location: { latitude: number; longitude: number } }[];
  };
  return (payload.places || []).map((place) => ({
    id: place.id,
    name: place.displayName?.text || place.formattedAddress || "Place",
    detail: place.formattedAddress || "",
    lat: place.location.latitude,
    lng: place.location.longitude,
  }));
}

async function fromPhoton(query: string): Promise<PlaceSuggestion[]> {
  const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=6&lat=${BIAS.lat}&lon=${BIAS.lng}&lang=en`;
  const response = await fetch(url, { headers: { Accept: "application/json", "User-Agent": "AaryaStays/1.0 (admin)" } });
  if (!response.ok) throw new Error(`Photon ${response.status}`);
  const payload = (await response.json()) as { features?: PhotonFeature[] };
  return (payload.features || []).map(photonToSuggestion);
}

async function fromNominatim(query: string): Promise<PlaceSuggestion[]> {
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&countrycodes=in&q=${encodeURIComponent(query)}`;
  const response = await fetch(url, { headers: { Accept: "application/json", "User-Agent": "AaryaStays/1.0 (admin)" } });
  if (!response.ok) throw new Error(`Nominatim ${response.status}`);
  const rows = (await response.json()) as { place_id: number; lat: string; lon: string; name?: string; display_name: string }[];
  return rows.map((row) => {
    const [first, ...rest] = row.display_name.split(", ");
    return { id: String(row.place_id), name: row.name || first, detail: rest.join(", "), lat: Number(row.lat), lng: Number(row.lon) };
  });
}

/** Place suggestions for the admin's map search, as the user types. */
export async function GET(request: Request) {
  if (!(await isWebcheckinAdmin())) {
    return Response.json({ error: "Please log in to the admin first." }, { status: 401 });
  }
  const query = new URL(request.url).searchParams.get("q")?.trim() || "";
  if (query.length < 3) return Response.json({ suggestions: [] });

  const key = process.env.GOOGLE_MAPS_API_KEY;
  const sources = [
    ...(key ? [() => fromGoogle(query, key)] : []),
    () => fromPhoton(query),
    () => fromNominatim(query),
  ];
  for (const source of sources) {
    try {
      const suggestions = await source();
      if (suggestions.length) return Response.json({ suggestions });
    } catch {
      // try the next source
    }
  }
  return Response.json({ suggestions: [] });
}
