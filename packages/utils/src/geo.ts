export interface LatLng {
  lat: number;
  lng: number;
}

export interface Bounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

const R = 6371000;
const rad = (d: number) => (d * Math.PI) / 180;

export function haversineMeters(a: LatLng, b: LatLng): number {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Converts a visible map viewport into the center + radius used by search_listings. */
export function boundsToSearchArea(b: Bounds, maxRadiusM = 100_000): { center: LatLng; radiusM: number } {
  const center = { lat: (b.north + b.south) / 2, lng: (b.east + b.west) / 2 };
  const corner = { lat: b.north, lng: b.east };
  const radiusM = Math.min(Math.ceil(haversineMeters(center, corner)), maxRadiusM);
  return { center, radiusM: Math.max(radiusM, 100) };
}

export function isValidLatLng(p: Partial<LatLng>): p is LatLng {
  return (
    typeof p.lat === 'number' &&
    typeof p.lng === 'number' &&
    Number.isFinite(p.lat) &&
    Number.isFinite(p.lng) &&
    p.lat >= -90 &&
    p.lat <= 90 &&
    p.lng >= -180 &&
    p.lng <= 180
  );
}
