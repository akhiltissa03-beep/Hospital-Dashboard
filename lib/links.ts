/**
 * Every address of an outside service this website uses (maps, address search, map tiles, store and social pages)
 * comes from .env, never from the code. See .env.example. An address that is not set simply switches that feature off.
 * (Each variable is read by its full name because Next.js only puts NEXT_PUBLIC_ values into the page that way.)
 */

const clean = (v: string | undefined) => (v ?? "").trim().replace(/\/+$/, "");

const MAPS_URL = clean(process.env.NEXT_PUBLIC_MAPS_URL);

/** Address search service (OpenStreetMap Nominatim compatible). Empty = the address search box is off. */
export const GEOCODE_URL = clean(process.env.NEXT_PUBLIC_GEOCODE_URL);
/** Map tile address, for example https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png. Empty = no map background. */
export const MAP_TILE_URL = (process.env.NEXT_PUBLIC_MAP_TILE_URL ?? "").trim();
/** Page the map credit links to. */
export const MAP_ATTRIBUTION_URL = (process.env.NEXT_PUBLIC_MAP_ATTRIBUTION_URL ?? "").trim();

/** Opens a place on the map. "#" when no maps address is set. */
export function mapsSearchUrl(query: string | { lat: number; lng: number }): string {
  if (!MAPS_URL) return "#";
  const q = typeof query === "string" ? encodeURIComponent(query) : `${query.lat},${query.lng}`;
  return `${MAPS_URL}/search/?api=1&query=${q}`;
}

/** Driving directions to a place, from the visitor's position when it is known. "#" when no maps address is set. */
export function mapsDirectionsUrl(o: { destination: string | { lat: number; lng: number }; origin?: { lat: number; lng: number } | null; driving?: boolean }): string {
  if (!MAPS_URL) return "#";
  const dest = typeof o.destination === "string" ? encodeURIComponent(o.destination) : `${o.destination.lat},${o.destination.lng}`;
  return (
    `${MAPS_URL}/dir/?api=1` +
    (o.origin ? `&origin=${o.origin.lat},${o.origin.lng}` : "") +
    `&destination=${dest}` +
    (o.driving ? "&travelmode=driving" : "")
  );
}

/** A link from .env; "" hides the link. */
export const WEBSITE_URL = (process.env.NEXT_PUBLIC_COMPANY_WEBSITE ?? "").trim();
export const APP_STORE_URL = (process.env.NEXT_PUBLIC_APPSTORE_URL ?? "").trim();
export const PLAY_STORE_URL = (process.env.NEXT_PUBLIC_PLAYSTORE_URL ?? "").trim();
export const FACEBOOK_URL = (process.env.NEXT_PUBLIC_FACEBOOK_URL ?? "").trim();
export const INSTAGRAM_URL = (process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "").trim();
export const YOUTUBE_URL = (process.env.NEXT_PUBLIC_YOUTUBE_URL ?? "").trim();
