import type { ObserverLocation } from '../types';

/**
 * A short list of well-known observing locations. It exists so that a visitor
 * can pick a place without granting geolocation permission. Coordinates are
 * city-centre positions at 4 decimal places (~11 m), which is far more precise
 * than a sky view needs.
 */
export interface KnownLocation extends ObserverLocation {
  id: string;
}

export const DEFAULT_OBSERVER: ObserverLocation = {
  latitude: 51.4779,
  longitude: -0.0015,
  label: 'Greenwich, London',
  timeZone: 'Europe/London',
  source: 'default',
};

export const KNOWN_LOCATIONS: readonly KnownLocation[] = [
  { ...DEFAULT_OBSERVER, id: 'greenwich', source: 'manual' },
  {
    id: 'reykjavik',
    label: 'Reykjavík',
    latitude: 64.1466,
    longitude: -21.9426,
    timeZone: 'Atlantic/Reykjavik',
    source: 'manual',
  },
  {
    id: 'lisbon',
    label: 'Lisbon',
    latitude: 38.7223,
    longitude: -9.1393,
    timeZone: 'Europe/Lisbon',
    source: 'manual',
  },
  {
    id: 'berlin',
    label: 'Berlin',
    latitude: 52.52,
    longitude: 13.405,
    timeZone: 'Europe/Berlin',
    source: 'manual',
  },
  {
    id: 'athens',
    label: 'Athens',
    latitude: 37.9838,
    longitude: 23.7275,
    timeZone: 'Europe/Athens',
    source: 'manual',
  },
  {
    id: 'nairobi',
    label: 'Nairobi',
    latitude: -1.2921,
    longitude: 36.8219,
    timeZone: 'Africa/Nairobi',
    source: 'manual',
  },
  {
    id: 'mumbai',
    label: 'Mumbai',
    latitude: 19.076,
    longitude: 72.8777,
    timeZone: 'Asia/Kolkata',
    source: 'manual',
  },
  {
    id: 'singapore',
    label: 'Singapore',
    latitude: 1.3521,
    longitude: 103.8198,
    timeZone: 'Asia/Singapore',
    source: 'manual',
  },
  {
    id: 'tokyo',
    label: 'Tokyo',
    latitude: 35.6762,
    longitude: 139.6503,
    timeZone: 'Asia/Tokyo',
    source: 'manual',
  },
  {
    id: 'sydney',
    label: 'Sydney',
    latitude: -33.8688,
    longitude: 151.2093,
    timeZone: 'Australia/Sydney',
    source: 'manual',
  },
  {
    id: 'san-francisco',
    label: 'San Francisco',
    latitude: 37.7749,
    longitude: -122.4194,
    timeZone: 'America/Los_Angeles',
    source: 'manual',
  },
  {
    id: 'new-york',
    label: 'New York',
    latitude: 40.7128,
    longitude: -74.006,
    timeZone: 'America/New_York',
    source: 'manual',
  },
  {
    id: 'sao-paulo',
    label: 'São Paulo',
    latitude: -23.5505,
    longitude: -46.6333,
    timeZone: 'America/Sao_Paulo',
    source: 'manual',
  },
];

const GEO_OPTIONS: PositionOptions = {
  enableHighAccuracy: false,
  timeout: 10_000,
  maximumAge: 5 * 60_000,
};

/** Rounds a coordinate and normalises -0 to 0 so displays never show "-0.00". */
function roundToTwoDecimals(value: number): number {
  const rounded = Math.round(value * 100) / 100;
  return rounded === 0 ? 0 : rounded;
}

export type GeolocationOutcome =
  | { status: 'success'; location: ObserverLocation }
  | { status: 'denied' | 'unavailable' | 'timeout' | 'unsupported'; message: string };

/**
 * Wraps the browser geolocation API. It must only be called from a deliberate
 * user action: the caller owns the consent copy, this function never prompts on
 * its own. Coordinates are rounded to two decimals (~1 km) because the sky does
 * not need better, and less precision is less sensitive.
 */
export function requestBrowserLocation(): Promise<GeolocationOutcome> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return Promise.resolve({
      status: 'unsupported',
      message: 'This browser does not expose a location service.',
    });
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const latitude = roundToTwoDecimals(position.coords.latitude);
        const longitude = roundToTwoDecimals(position.coords.longitude);
        resolve({
          status: 'success',
          location: {
            latitude,
            longitude,
            label: 'Your location',
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
            source: 'geolocation',
          },
        });
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          resolve({
            status: 'denied',
            message: 'Location permission was declined. You can pick a place instead.',
          });
        } else if (error.code === error.TIMEOUT) {
          resolve({
            status: 'timeout',
            message: 'The location request timed out. You can pick a place instead.',
          });
        } else {
          resolve({
            status: 'unavailable',
            message: 'Your location is not available right now. You can pick a place instead.',
          });
        }
      },
      GEO_OPTIONS,
    );
  });
}
