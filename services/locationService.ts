import * as Location from 'expo-location';

export interface LocationResult {
  latitude: number;
  longitude: number;
  address: string;
}

export interface LocationError {
  type: 'denied' | 'unavailable' | 'error';
  message: string;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('timeout')), ms)),
  ]);
}

async function reverseAddress(lat: number, lng: number): Promise<string> {
  const fallback = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  try {
    const geocode = await withTimeout(Location.reverseGeocodeAsync({ latitude: lat, longitude: lng }), 5000);
    if (geocode.length > 0) {
      const g = geocode[0];
      const parts = [g.street, g.name, g.district, g.city, g.region, g.postalCode].filter(Boolean);
      if (parts.length > 0) return parts.join(', ');
    }
  } catch {}
  return fallback;
}

async function tryGetLocation(accuracy: Location.Accuracy, timeoutMs: number): Promise<Location.LocationObject> {
  return withTimeout(
    Location.getCurrentPositionAsync({ accuracy }),
    timeoutMs,
  );
}

export async function detectLocation(): Promise<{ success: true; data: LocationResult } | { success: false; error: LocationError }> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      return { success: false, error: { type: 'denied', message: 'Location permission denied.' } };
    }

    const servicesEnabled = await Location.hasServicesEnabledAsync();
    if (!servicesEnabled) {
      return { success: false, error: { type: 'unavailable', message: 'Location services are disabled.' } };
    }

    let loc: Location.LocationObject | null = null;

    try {
      loc = await tryGetLocation(Location.Accuracy.Balanced, 10000);
    } catch {
      try {
        loc = await tryGetLocation(Location.Accuracy.Low, 5000);
      } catch {}
    }

    if (!loc) {
      try {
        loc = await withTimeout(Location.getLastKnownPositionAsync({}), 3000);
      } catch {}
    }

    if (!loc) {
      return { success: false, error: { type: 'error', message: 'Could not determine location. Make sure GPS is enabled and you have a clear view of the sky.' } };
    }

    const address = await reverseAddress(loc.coords.latitude, loc.coords.longitude);

    return {
      success: true,
      data: { latitude: loc.coords.latitude, longitude: loc.coords.longitude, address },
    };
  } catch {
    return { success: false, error: { type: 'error', message: 'An unexpected error occurred while detecting location.' } };
  }
}
