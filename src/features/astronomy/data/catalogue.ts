import featured from '../../../data/celestial-objects/featured.json';
import type { CelestialObject } from '../types';

interface FeaturedFile {
  meta: { generated: string; licence: string; caveats: string[] };
  objects: CelestialObject[];
}

const data = featured as unknown as FeaturedFile;

/** The curated catalogue. Deliberately small; see docs/IMPLEMENTATION_ROADMAP.md. */
export const FEATURED_OBJECTS: readonly CelestialObject[] = data.objects;

export const FEATURED_OBJECTS_META = data.meta;

const byId = new Map(FEATURED_OBJECTS.map((object) => [object.id, object]));

export function getCelestialObject(id: string | null): CelestialObject | null {
  return id ? (byId.get(id) ?? null) : null;
}

export const FEATURED_KINDS: ReadonlyArray<CelestialObject['kind']> = [
  ...new Set(FEATURED_OBJECTS.map((object) => object.kind)),
];
