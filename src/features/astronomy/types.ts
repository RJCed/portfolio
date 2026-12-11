/** Shared astronomical types. Renderer-specific shapes stay inside features/sky/adapters. */

export type CelestialKind =
  'star' | 'nebula' | 'galaxy' | 'cluster' | 'supernova-remnant' | 'planet' | 'other';

export interface CatalogueIdentifiers {
  messier: string | null;
  ngc: string | null;
  hd: string | null;
  hip: string | null;
  bayer: string | null;
}

export interface DistanceMeasure {
  value: number;
  unit: string;
  bibcode: string | null;
  method: string | null;
  provenance?: string | null;
}

export interface AngularSize {
  majorArcmin: number | null;
  minorArcmin: number | null;
  paDeg: number | null;
}

export interface ObjectImage {
  url: string;
  title: string;
  credit: string;
  /** How the rights were classified when the image was sourced. */
  rights: string;
  sourcePageUrl: string;
}

/** Normalised catalogue record. Every field is either sourced or explicitly null. */
export interface CelestialObject {
  id: string;
  name: string;
  kind: CelestialKind;
  /** SIMBAD object type, shown verbatim in the information panel. */
  simbadType: string;
  primaryId: string;
  catalogueIds: CatalogueIdentifiers;
  /** Right ascension in degrees, J2000. */
  ra: number;
  /** Declination in degrees, J2000. */
  dec: number;
  magnitude: number | null;
  spectralType: string | null;
  constellation: string | null;
  distance: DistanceMeasure | null;
  angularSize: AngularSize | null;
  image: ObjectImage | null;
  description: string | null;
  provenance: {
    coordinates: string | null;
    retrieved: string | null;
    endpoint: string | null;
  };
}

export type ObserverSource = 'default' | 'geolocation' | 'manual';

export interface ObserverLocation {
  latitude: number;
  longitude: number;
  /** Human readable place name, never a raw coordinate string. */
  label: string;
  /** IANA time zone of the observing location, e.g. Europe/London. */
  timeZone: string;
  source: ObserverSource;
}
