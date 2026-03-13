// src/services/locationService.ts
import * as Location from 'expo-location';

export interface LocationData {
  latitude: number;
  longitude: number;
  speed: number;       // km/h, always >= 0
  speedKmh: string;   // formatted display string e.g. "4.3" or "0"
  address: string;
  accuracy: number | null;
}

export async function requestLocationPermission(): Promise<boolean> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  return status === 'granted';
}

export async function getCurrentLocation(): Promise<LocationData | null> {
  try {
    const granted = await requestLocationPermission();
    if (!granted) return null;

    const loc = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.BestForNavigation,
    });

    const address = await reverseGeocode(loc.coords.latitude, loc.coords.longitude);
    const speedKmh = toKmh(loc.coords.speed);

    return {
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
      speed: speedKmh,
      speedKmh: formatSpeed(speedKmh),
      address,
      accuracy: loc.coords.accuracy,
    };
  } catch {
    return null;
  }
}

/**
 * Watch position with high accuracy — good enough for walking (4–6 km/h) & running (10–15 km/h)
 * Uses BestForNavigation + 1s interval + 2m min distance for responsive updates
 */
export async function watchLocation(
  callback: (data: LocationData) => void
): Promise<Location.LocationSubscription | null> {
  const granted = await requestLocationPermission();
  if (!granted) return null;

  return Location.watchPositionAsync(
    {
      accuracy: Location.Accuracy.BestForNavigation,
      timeInterval: 1000,      // update every 1 second
      distanceInterval: 1,     // update every 1 metre moved
    },
    async (loc) => {
      const speedKmh = toKmh(loc.coords.speed);
      const address = await reverseGeocode(loc.coords.latitude, loc.coords.longitude);

      callback({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
        speed: speedKmh,
        speedKmh: formatSpeed(speedKmh),
        address,
        accuracy: loc.coords.accuracy,
      });
    }
  );
}

// ─── Helpers ────────────────────────────────────────────────────────────────

/** Convert m/s → km/h, clamp to 0 */
function toKmh(mps: number | null): number {
  if (mps === null || mps < 0) return 0;
  return mps * 3.6;
}

/** Format speed for display: show 1 decimal below 30 km/h, whole number above */
function formatSpeed(kmh: number): string {
  if (kmh < 0.5) return '0';          // treat very slow / stationary as 0
  if (kmh < 30) return kmh.toFixed(1); // walking / jogging: show decimal
  return Math.round(kmh).toString();   // driving: whole number
}

async function reverseGeocode(lat: number, lon: number): Promise<string> {
  try {
    const [geo] = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lon });
    if (!geo) return 'Location detected';
    const parts = [geo.street, geo.city || geo.region].filter(Boolean);
    return parts.join(', ') || 'Location detected';
  } catch {
    return 'Location detected';
  }
}
