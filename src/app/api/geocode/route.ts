export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.trim();
  if (!query) return Response.json({ error: "Enter an address." }, { status: 400 });

  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (key) {
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(query)}&key=${key}`;
    const response = await fetch(url);
    const payload = await response.json();
    const hit = payload.results?.[0];
    if (!hit) return Response.json({ error: "No match for that address." }, { status: 404 });
    return Response.json({
      lat: hit.geometry.location.lat,
      lng: hit.geometry.location.lng,
      label: hit.formatted_address,
    });
  }

  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(query)}`;
  const response = await fetch(url, {
    headers: { "User-Agent": "AaryaStays/1.0 (property dashboard)", Accept: "application/json" },
  });
  if (!response.ok) {
    return Response.json({ error: "Location lookup failed." }, { status: 502 });
  }
  const results = (await response.json()) as { lat: string; lon: string; display_name: string }[];
  if (!results.length) return Response.json({ error: "No match for that address." }, { status: 404 });
  return Response.json({
    lat: Number(results[0].lat),
    lng: Number(results[0].lon),
    label: results[0].display_name,
  });
}
