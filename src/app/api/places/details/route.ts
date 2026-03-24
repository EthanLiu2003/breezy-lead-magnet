import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const placeId = request.nextUrl.searchParams.get("place_id");
  if (!placeId) {
    return NextResponse.json({ error: "place_id required" }, { status: 400 });
  }

  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "API key not configured" }, { status: 500 });
  }

  const res = await fetch(
    `https://places.googleapis.com/v1/places/${placeId}`,
    {
      headers: {
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask":
          "id,displayName,rating,userRatingCount,formattedAddress,types,reviews,websiteUri,addressComponents",
      },
    }
  );

  if (!res.ok) {
    const text = await res.text();
    console.error("Google Places details error:", text);
    return NextResponse.json({ error: "Details fetch failed" }, { status: 502 });
  }

  const place = await res.json();

  // Extract city from address components
  const addressComponents = place.addressComponents || [];
  const cityComponent = addressComponents.find(
    (c: { types: string[] }) =>
      c.types?.includes("locality") || c.types?.includes("sublocality")
  );
  const stateComponent = addressComponents.find(
    (c: { types: string[] }) => c.types?.includes("administrative_area_level_1")
  );
  const city = cityComponent
    ? `${cityComponent.longText}${stateComponent ? `, ${stateComponent.shortText}` : ""}`
    : "";

  const reviews = (place.reviews || []).map(
    (r: {
      authorAttribution?: { displayName?: string };
      rating?: number;
      text?: { text?: string };
      relativePublishTimeDescription?: string;
    }) => ({
      authorName: r.authorAttribution?.displayName || "A customer",
      rating: r.rating || 5,
      text: r.text?.text || "",
      relativeTime: r.relativePublishTimeDescription || "",
    })
  );

  return NextResponse.json({
    placeId: place.id,
    rating: place.rating || null,
    reviewCount: place.userRatingCount || null,
    formattedAddress: place.formattedAddress || "",
    city,
    googleCategory: (place.types || [])[0] || null,
    websiteUrl: place.websiteUri || null,
    types: place.types || [],
    reviews,
  });
}
