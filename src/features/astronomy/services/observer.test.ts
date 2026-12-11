import { afterEach, describe, expect, it, vi } from 'vitest';
import { requestBrowserLocation } from './observer';

type PositionCallback = (position: GeolocationPosition) => void;
type ErrorCallback = (error: GeolocationPositionError) => void;

function stubGeolocation(
  implementation: (success: PositionCallback, failure: ErrorCallback) => void,
) {
  Object.defineProperty(navigator, 'geolocation', {
    configurable: true,
    value: {
      getCurrentPosition: (success: PositionCallback, failure: ErrorCallback) =>
        implementation(success, failure),
    },
  });
}

function stubNoGeolocation() {
  Object.defineProperty(navigator, 'geolocation', { configurable: true, value: undefined });
}

afterEach(() => {
  stubNoGeolocation();
  vi.restoreAllMocks();
});

describe('requestBrowserLocation', () => {
  it('rounds coordinates to two decimals and labels the source', async () => {
    stubGeolocation((success) =>
      success({
        coords: { latitude: 51.477928, longitude: -0.001545 },
      } as GeolocationPosition),
    );

    const outcome = await requestBrowserLocation();

    expect(outcome.status).toBe('success');
    if (outcome.status === 'success') {
      expect(outcome.location.latitude).toBe(51.48);
      expect(outcome.location.longitude).toBe(0);
      expect(outcome.location.source).toBe('geolocation');
      expect(outcome.location.label).toBe('Your location');
    }
  });

  it('maps a permission denial to a recoverable message', async () => {
    stubGeolocation((_success, failure) =>
      failure({ code: 1, PERMISSION_DENIED: 1 } as GeolocationPositionError),
    );

    const outcome = await requestBrowserLocation();

    expect(outcome.status).toBe('denied');
    if (outcome.status === 'denied') {
      expect(outcome.message).toMatch(/pick a place/i);
    }
  });

  it('maps a timeout to its own state', async () => {
    stubGeolocation((_success, failure) =>
      failure({ code: 3, TIMEOUT: 3 } as GeolocationPositionError),
    );

    expect((await requestBrowserLocation()).status).toBe('timeout');
  });

  it('reports unsupported browsers without throwing', async () => {
    stubNoGeolocation();

    expect((await requestBrowserLocation()).status).toBe('unsupported');
  });
});
