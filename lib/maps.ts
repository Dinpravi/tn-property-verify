import { AmenityType } from '../types';

const GOOGLE_MAPS_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY!;

export interface NearbyPlace {
  place_id: string;
  name: string;
  distance_km: number;
  rating?: number;
  vicinity?: string;
  lat: number;
  lng: number;
}

// Map our AmenityType to Google Places API types
const AMENITY_TO_PLACE_TYPE: Record<AmenityType, string> = {
  school: 'school',
  hospital: 'hospital',
  railway_station: 'train_station',
  bus_stand: 'bus_station',
  airport: 'airport',
  highway: 'route',
  metro: 'subway_station',
  mall: 'shopping_mall',
  bank: 'bank',
};

// Haversine formula — distance in km between two lat/lng points
export function haversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export async function fetchNearbyPlaces(
  latitude: number,
  longitude: number,
  type: AmenityType,
  radiusMeters = 5000
): Promise<NearbyPlace[]> {
  const placeType = AMENITY_TO_PLACE_TYPE[type];
  const url =
    `https://maps.googleapis.com/maps/api/place/nearbysearch/json` +
    `?location=${latitude},${longitude}` +
    `&radius=${radiusMeters}` +
    `&type=${placeType}` +
    `&key=${GOOGLE_MAPS_KEY}`;

  const res = await fetch(url);
  const data = await res.json();

  if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
    throw new Error(`Google Places API error: ${data.status}`);
  }

  return (data.results ?? []).slice(0, 5).map((place: any) => ({
    place_id: place.place_id,
    name: place.name,
    rating: place.rating,
    vicinity: place.vicinity,
    lat: place.geometry.location.lat,
    lng: place.geometry.location.lng,
    distance_km: haversineDistance(
      latitude,
      longitude,
      place.geometry.location.lat,
      place.geometry.location.lng
    ),
  }));
}

// Reverse geocode lat/lng to a human-readable address
export async function reverseGeocode(
  latitude: number,
  longitude: number
): Promise<string> {
  const url =
    `https://maps.googleapis.com/maps/api/geocode/json` +
    `?latlng=${latitude},${longitude}` +
    `&key=${GOOGLE_MAPS_KEY}`;
  const res = await fetch(url);
  const data = await res.json();
  return data.results?.[0]?.formatted_address ?? `${latitude}, ${longitude}`;
}
