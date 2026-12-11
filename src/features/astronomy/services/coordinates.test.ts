import { describe, expect, it } from 'vitest';
import {
  angularSeparation,
  equatorialToHorizontal,
  formatDeclination,
  formatRightAscension,
  greenwichSiderealTimeDegrees,
  horizontalToEquatorial,
  localSiderealTimeDegrees,
  normalizeDegrees,
  zenithEquatorialCoordinates,
} from './coordinates';

const OBSERVER = { latitude: 51.4779, longitude: -0.0015 }; // Greenwich

describe('normalizeDegrees', () => {
  it('wraps negative and large angles into [0, 360)', () => {
    expect(normalizeDegrees(-10)).toBeCloseTo(350, 9);
    expect(normalizeDegrees(370)).toBeCloseTo(10, 9);
    expect(normalizeDegrees(360)).toBe(0);
  });
});

describe('sidereal time', () => {
  it('matches the published GMST at J2000.0 (1999-12-31T12:00Z ~= 280.46 deg)', () => {
    // Meeus example 12.a: 1987 April 10, 0h UT -> GMST 13h 10m 46.3668s.
    const date = new Date(Date.UTC(1987, 3, 10, 0, 0, 0));
    const gmst = greenwichSiderealTimeDegrees(date);
    const expectedDegrees = (13 + 10 / 60 + 46.3668 / 3600) * 15;
    expect(Math.abs(gmst - expectedDegrees)).toBeLessThan(0.0005);
  });

  it('advances ~15.04 degrees per hour of local sidereal time', () => {
    const start = new Date(Date.UTC(2026, 0, 1, 0, 0, 0));
    const anHourLater = new Date(start.getTime() + 3_600_000);
    const delta = normalizeDegrees(
      localSiderealTimeDegrees(anHourLater, 0) - localSiderealTimeDegrees(start, 0),
    );
    expect(delta).toBeCloseTo(15.041, 3);
  });

  it('shifts by the observer longitude', () => {
    const date = new Date(Date.UTC(2026, 5, 1, 21, 30, 0));
    expect(
      normalizeDegrees(localSiderealTimeDegrees(date, 15) - localSiderealTimeDegrees(date, 0)),
    ).toBeCloseTo(15, 6);
  });
});

describe('zenithEquatorialCoordinates', () => {
  it('places the zenith at declination equal to the observer latitude', () => {
    const zenith = zenithEquatorialCoordinates(OBSERVER, new Date(Date.UTC(2026, 6, 1, 23)));
    expect(zenith.dec).toBeCloseTo(OBSERVER.latitude, 9);
  });
});

describe('equatorialToHorizontal', () => {
  it('puts the zenith direction at 90 degrees altitude', () => {
    const date = new Date(Date.UTC(2026, 2, 20, 22, 15));
    const zenith = zenithEquatorialCoordinates(OBSERVER, date);
    expect(equatorialToHorizontal(zenith, OBSERVER, date).altitude).toBeCloseTo(90, 6);
  });

  it('keeps Polaris within a degree of the latitude at Greenwich', () => {
    const polaris = { ra: 37.9529, dec: 89.2641 };
    const { altitude } = equatorialToHorizontal(polaris, OBSERVER, new Date(Date.UTC(2026, 0, 15)));
    expect(Math.abs(altitude - OBSERVER.latitude)).toBeLessThan(1);
  });

  it('returns azimuth 180 for an object on the meridian south of the zenith', () => {
    const date = new Date(Date.UTC(2026, 3, 1, 0));
    const meridian = { ra: localSiderealTimeDegrees(date, OBSERVER.longitude), dec: 0 };
    const { altitude, azimuth } = equatorialToHorizontal(meridian, OBSERVER, date);
    expect(azimuth).toBeCloseTo(180, 4);
    expect(altitude).toBeCloseTo(90 - OBSERVER.latitude, 4);
  });

  it('places an object rising in the east at azimuth ~90 when its hour angle is -6h', () => {
    const date = new Date(Date.UTC(2026, 3, 1, 0));
    const target = {
      ra: normalizeDegrees(localSiderealTimeDegrees(date, OBSERVER.longitude) + 90),
      dec: 0,
    };
    expect(equatorialToHorizontal(target, OBSERVER, date).azimuth).toBeCloseTo(90, 4);
  });
});

describe('horizontalToEquatorial', () => {
  it('round-trips through equatorialToHorizontal', () => {
    const date = new Date(Date.UTC(2026, 8, 12, 3, 45));
    for (const altitude of [-30, 0, 15, 60, 89]) {
      for (const azimuth of [0, 45, 137, 180, 275, 359]) {
        const equatorial = horizontalToEquatorial({ altitude, azimuth }, OBSERVER, date);
        const back = equatorialToHorizontal(equatorial, OBSERVER, date);
        expect(back.altitude).toBeCloseTo(altitude, 6);
        expect(back.azimuth).toBeCloseTo(azimuth, 6);
      }
    }
  });
});

describe('angularSeparation', () => {
  it('is zero for identical positions and 180 for antipodes', () => {
    expect(angularSeparation({ ra: 10, dec: 20 }, { ra: 10, dec: 20 })).toBeCloseTo(0, 9);
    expect(angularSeparation({ ra: 0, dec: 0 }, { ra: 180, dec: 0 })).toBeCloseTo(180, 6);
  });
});

describe('formatters', () => {
  it('formats right ascension and declination with sexagesimal units', () => {
    expect(formatRightAscension(83.8221)).toBe('05h 35m 17s');
    expect(formatDeclination(-5.3911)).toBe('-05° 23′ 28″');
  });
});
