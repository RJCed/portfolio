import { FEATURED_OBJECTS } from '../../astronomy/data/catalogue';
import type { CelestialObject } from '../../astronomy/types';

interface FeaturedObjectListProps {
  objects: readonly CelestialObject[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

const kindLabel: Record<CelestialObject['kind'], string> = {
  star: 'Star',
  nebula: 'Nebula',
  galaxy: 'Galaxy',
  cluster: 'Cluster',
  'supernova-remnant': 'Supernova remnant',
  planet: 'Planet',
  other: 'Object',
};

/**
 * The non-canvas alternative: a plain list of buttons that opens the same
 * information panel as clicking the sky. This is the primary path for keyboard
 * and screen-reader visitors, not a fallback.
 */
export function FeaturedObjectList({ objects, selectedId, onSelect }: FeaturedObjectListProps) {
  return (
    <section className="featured" aria-labelledby="featured-heading">
      <h2 id="featured-heading" className="featured__heading">
        Featured objects
      </h2>
      <p className="featured__hint">
        Ten objects worth finding. Select one to read its catalogue record.
      </p>
      <ul className="featured__list">
        {objects.map((object) => (
          <li key={object.id}>
            <button
              type="button"
              className="featured__button"
              aria-pressed={selectedId === object.id}
              onClick={() => onSelect(object.id)}
            >
              <span className="featured__name">{object.name}</span>
              <span className="featured__kind">{kindLabel[object.kind]}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="featured__note">
        Catalogue data from SIMBAD; imagery from NASA. Known gaps:{' '}
        {FEATURED_OBJECTS.filter((object) => !object.image).length} objects without a verified
        image.
      </p>
    </section>
  );
}
