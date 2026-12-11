import { useEffect, useRef, type ReactNode } from 'react';
import type { CelestialObject } from '../../astronomy/types';
import {
  formatDeclination,
  formatDegrees,
  formatRightAscension,
} from '../../astronomy/services/coordinates';

export interface ObjectPosition {
  altitude: number;
  azimuth: number;
}

interface ObjectPanelProps {
  object: CelestialObject;
  position: ObjectPosition | null;
  onClose: () => void;
}

const kindLabel: Record<CelestialObject['kind'], string> = {
  star: 'Star',
  nebula: 'Nebula',
  galaxy: 'Galaxy',
  cluster: 'Star cluster',
  'supernova-remnant': 'Supernova remnant',
  planet: 'Planet',
  other: 'Astronomical object',
};

function Unavailable() {
  return <span className="object-panel__unavailable">Not recorded</span>;
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="object-panel__row">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/**
 * Information panel for a normalised catalogue object. Values that were never
 * sourced render as "Not recorded" instead of being guessed.
 */
export function ObjectPanel({ object, position, onClose }: ObjectPanelProps) {
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    closeRef.current?.focus();
  }, [object.id]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const catalogue = [
    object.catalogueIds.messier ? object.catalogueIds.messier.replace(/\s+/g, ' ') : null,
    object.catalogueIds.ngc,
    object.catalogueIds.hd,
    object.catalogueIds.hip ? `HIP ${object.catalogueIds.hip}` : null,
    object.catalogueIds.bayer,
  ].filter(Boolean) as string[];

  return (
    <aside
      className="object-panel"
      role="dialog"
      aria-modal="false"
      aria-labelledby="object-panel-title"
    >
      <header className="object-panel__header">
        <div>
          <p className="object-panel__eyebrow">
            {kindLabel[object.kind]} · <span className="mono">{object.simbadType}</span>
          </p>
          <h2 id="object-panel-title" className="object-panel__title">
            {object.name}
          </h2>
        </div>
        <button
          ref={closeRef}
          type="button"
          className="icon-button"
          onClick={onClose}
          aria-label={`Close information about ${object.name}`}
        >
          <span aria-hidden="true">×</span>
        </button>
      </header>

      {object.image ? (
        <figure className="object-panel__figure">
          <img src={object.image.url} alt={object.image.title} loading="lazy" decoding="async" />
          <figcaption>
            {object.image.title}. Credit: {object.image.credit}.{' '}
            <a href={object.image.sourcePageUrl} target="_blank" rel="noreferrer noopener">
              Image source
            </a>
            {object.image.rights === 'third_party_named' ? (
              <span className="object-panel__rights">
                {' '}
                This credit names a third party; confirm reuse terms before republishing.
              </span>
            ) : null}
          </figcaption>
        </figure>
      ) : (
        <div className="object-panel__figure object-panel__figure--empty">
          <p>No verified image for this object.</p>
          <p className="object-panel__muted">
            An image is shown only once its credit and rights have been checked.
          </p>
        </div>
      )}

      {object.description ? (
        <p className="object-panel__description">{object.description}</p>
      ) : (
        <p className="object-panel__description object-panel__muted">
          A curated description has not been written for this object yet.
        </p>
      )}

      <dl className="object-panel__facts">
        <Row label="Catalogue">
          {catalogue.length > 0 ? catalogue.join(' · ') : <Unavailable />}
        </Row>
        <Row label="Right ascension">
          {formatRightAscension(object.ra)} <span className="object-panel__muted">J2000</span>
        </Row>
        <Row label="Declination">
          {formatDeclination(object.dec)} <span className="object-panel__muted">J2000</span>
        </Row>
        <Row label="Apparent magnitude">
          {object.magnitude !== null ? object.magnitude.toFixed(2) : <Unavailable />}
        </Row>
        <Row label="Distance">
          {object.distance ? (
            `${object.distance.value.toLocaleString('en-GB')} ${object.distance.unit}`
          ) : (
            <Unavailable />
          )}
        </Row>
        {object.kind === 'star' ? (
          <Row label="Spectral type">{object.spectralType ?? <Unavailable />}</Row>
        ) : (
          <Row label="Angular size">
            {object.angularSize?.majorArcmin ? (
              <>
                {object.angularSize.majorArcmin.toFixed(1)}′
                {object.angularSize.minorArcmin &&
                object.angularSize.minorArcmin !== object.angularSize.majorArcmin
                  ? ` × ${object.angularSize.minorArcmin.toFixed(1)}′`
                  : ''}
              </>
            ) : (
              <Unavailable />
            )}
          </Row>
        )}
        <Row label="Constellation">{object.constellation ?? <Unavailable />}</Row>
        <Row label="Alt / az now">
          {position ? (
            <>
              {formatDegrees(position.altitude)} · {Math.round(position.azimuth)}°
              {position.altitude < 0 ? (
                <span className="object-panel__muted"> below the horizon</span>
              ) : null}
            </>
          ) : (
            'Calculating…'
          )}
        </Row>
      </dl>

      <footer className="object-panel__footer">
        <p>
          Position source: SIMBAD
          {object.provenance.retrieved
            ? `, retrieved ${object.provenance.retrieved.slice(0, 10)}`
            : ''}
          {object.provenance.coordinates ? ` · ${object.provenance.coordinates}` : ''}.{' '}
          <a href="https://simbad.cds.unistra.fr/simbad/" target="_blank" rel="noreferrer noopener">
            SIMBAD
          </a>
        </p>
        <p className="object-panel__muted">
          Distances and sizes are catalogue measurements, not measurements made by this site.
        </p>
      </footer>
    </aside>
  );
}
