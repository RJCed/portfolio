/**
 * Time and coordinate conversions used by the sky feature.
 *
 * Formulas follow Meeus, *Astronomical Algorithms* (2nd ed.), ch. 12 (sidereal
 * time) and ch. 13 (horizontal coordinates). Accuracy is ~0.1 arcmin for the
 * sidereal time, which is far beyond what a visual sky map needs. Nothing here
 * accounts for refraction, nutation or precession beyond J2000 — document any
 * change that does, because the renderer assumes J2000 input.
 */

export interface EquatorialCoordinates {
  /** Right ascension in degrees, J2000. */
  ra: number;
  /** Declination in degrees, J2000. */
  dec: number;
}

export interface HorizontalCoordinates {
  /** Altitude in degrees, positive above the horizon. */
  altitude: number;
  /** Azimuth in degrees, measured from north through east (0 = N, 90 = E). */
  azimuth: number;
}

export interface GeoCoordinates {
  latitude: number;
  longitude: number;
}

const MS_PER_DAY = 86_400_000;
const J2000_JULIAN_DAY = 2_451_545.0;
const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;

/** Normalises any angle into [0, 360). */
export function normalizeDegrees(degrees: number): number {
  const wrapped = degrees % 360;
  return wrapped < 0 ? wrapped + 360 : wrapped;
}

/** Converts a Date to a Julian Day (UTC based). */
export function julianDay(date: Date): number {
  return date.getTime() / MS_PER_DAY + 2440587.5;
}

/** Julian centuries since J2000.0. */
export function julianCenturies(date: Date): number {
  return (julianDay(date) - J2000_JULIAN_DAY) / 36_525;
}

/** Greenwich mean sidereal time in degrees for the given instant. */
export function greenwichSiderealTimeDegrees(date: Date): number {
  const jd = julianDay(date);
  const t = julianCenturies(date);
  const gmst =
    280.46061837 +
    360.98564736629 * (jd - J2000_JULIAN_DAY) +
    0.000387933 * t * t -
    (t * t * t) / 38_710_000;
  return normalizeDegrees(gmst);
}

/** Local mean sidereal time in degrees (east longitude positive). */
export function localSiderealTimeDegrees(date: Date, longitude: number): number {
  return normalizeDegrees(greenwichSiderealTimeDegrees(date) + longitude);
}

/**
 * The equatorial coordinates currently at the observer's zenith. Pointing a
 * renderer here shows the part of the sky directly overhead, which is what
 * "the sky from your location right now" means for an equatorial atlas.
 */
export function zenithEquatorialCoordinates(
  observer: GeoCoordinates,
  date: Date,
): EquatorialCoordinates {
  return { ra: localSiderealTimeDegrees(date, observer.longitude), dec: observer.latitude };
}

/** Converts J2000 equatorial coordinates to the observer's horizontal frame. */
export function equatorialToHorizontal(
  target: EquatorialCoordinates,
  observer: GeoCoordinates,
  date: Date,
): HorizontalCoordinates {
  const hourAngle = normalizeDegrees(
    localSiderealTimeDegrees(date, observer.longitude) - target.ra,
  );
  const h = hourAngle * DEG;
  const dec = target.dec * DEG;
  const lat = observer.latitude * DEG;

  const sinAltitude = Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(h);
  const altitude = Math.asin(Math.min(1, Math.max(-1, sinAltitude))) * RAD;

  // Meeus measures azimuth westward from south; shift to north-through-east.
  const azimuthSouth = Math.atan2(
    Math.sin(h),
    Math.cos(h) * Math.sin(lat) - Math.tan(dec) * Math.cos(lat),
  );
  const azimuth = normalizeDegrees(azimuthSouth * RAD + 180);

  return { altitude, azimuth };
}

/**
 * Converts the observer's horizontal frame back to J2000 equatorial coordinates.
 * Used to draw the horizon ring on an equatorial renderer.
 */
export function horizontalToEquatorial(
  target: HorizontalCoordinates,
  observer: GeoCoordinates,
  date: Date,
): EquatorialCoordinates {
  const altitude = target.altitude * DEG;
  const azimuth = target.azimuth * DEG;
  const lat = observer.latitude * DEG;

  const sinDec =
    Math.sin(altitude) * Math.sin(lat) + Math.cos(altitude) * Math.cos(lat) * Math.cos(azimuth);
  const dec = Math.asin(Math.min(1, Math.max(-1, sinDec)));

  const hourAngle = Math.atan2(
    -Math.sin(azimuth) * Math.cos(altitude),
    Math.sin(altitude) * Math.cos(lat) - Math.cos(altitude) * Math.sin(lat) * Math.cos(azimuth),
  );

  return {
    ra: normalizeDegrees(localSiderealTimeDegrees(date, observer.longitude) - hourAngle * RAD),
    dec: dec * RAD,
  };
}

/** Angular separation between two equatorial positions, in degrees. */
export function angularSeparation(a: EquatorialCoordinates, b: EquatorialCoordinates): number {
  const dec1 = a.dec * DEG;
  const dec2 = b.dec * DEG;
  const deltaRa = (a.ra - b.ra) * DEG;
  const cosSeparation =
    Math.sin(dec1) * Math.sin(dec2) + Math.cos(dec1) * Math.cos(dec2) * Math.cos(deltaRa);
  return Math.acos(Math.min(1, Math.max(-1, cosSeparation))) * RAD;
}

/** Formats right ascension as `05h 34m 32s`. */
export function formatRightAscension(ra: number): string {
  const totalSeconds = Math.round((normalizeDegrees(ra) / 15) * 3600);
  const hours = Math.floor(totalSeconds / 3600) % 24;
  const minutes = Math.floor(totalSeconds / 60) % 60;
  const seconds = totalSeconds % 60;
  return `${hours.toString().padStart(2, '0')}h ${minutes
    .toString()
    .padStart(2, '0')}m ${seconds.toString().padStart(2, '0')}s`;
}

/** Formats declination as `-08° 12′ 06″`. */
export function formatDeclination(dec: number): string {
  const sign = dec < 0 ? '-' : '+';
  const totalArcSeconds = Math.round(Math.abs(dec) * 3600);
  const degrees = Math.floor(totalArcSeconds / 3600);
  const minutes = Math.floor(totalArcSeconds / 60) % 60;
  const seconds = totalArcSeconds % 60;
  return `${sign}${degrees.toString().padStart(2, '0')}° ${minutes
    .toString()
    .padStart(2, '0')}′ ${seconds.toString().padStart(2, '0')}″`;
}

/** Formats an altitude or azimuth as `+42.7°`. */
export function formatDegrees(value: number, fractionDigits = 1): string {
  const sign = value < 0 ? '-' : '+';
  return `${sign}${Math.abs(value).toFixed(fractionDigits)}°`;
}
