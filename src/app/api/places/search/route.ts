import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("query");
  if (!query || query.trim().length < 2) {
    return NextResponse.json({ results: [] });
  }

  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "API key not configured" }, { status: 500 });
  }

  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.rating,places.userRatingCount,places.types",
    },
    body: JSON.stringify({
      textQuery: query,
      maxResultCount: 5,
      ...((() => {
        const lat = request.headers.get("x-vercel-ip-latitude");
        const lng = request.headers.get("x-vercel-ip-longitude");
        if (lat && lng) {
          return {
            locationBias: {
              circle: {
                center: { latitude: parseFloat(lat), longitude: parseFloat(lng) },
                radius: 50000,
              },
            },
          };
        }
        return {};
      })()),
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    console.error("Google Places search error:", text);
    return NextResponse.json({ error: "Search failed" }, { status: 502 });
  }

  const data = await res.json();
  const results = (data.places || []).map((place: Record<string, unknown>) => ({
    placeId: place.id,
    name: (place.displayName as Record<string, string>)?.text || "",
    address: place.formattedAddress || "",
    rating: place.rating || null,
    reviewCount: place.userRatingCount || null,
    types: place.types || [],
  }));

  return NextResponse.json({ results });
}
