import { useCallback, useEffect, useRef, useState } from 'react';
import A from 'aladin-lite';
import {
  equatorialToHorizontal,
  formatDeclination,
  formatRightAscension,
  horizontalToEquatorial,
  zenithEquatorialCoordinates,
} from '../../src/features/astronomy/services/coordinates';

/**
 * Feasibility spike: can Aladin Lite drive a location- and time-aware sky view
 * inside React, with object picking, at desktop and mobile sizes?
 *
 * This file is throwaway evidence. It is not imported by the application.
 */

interface PocObject {
  id: string;
  name: string;
  ra: number;
  dec: number;
}

// Provisional J2000 positions, confirmed against SIMBAD before the catalogue is
// published; see docs/DATA_SOURCES_AND_ATTRIBUTION.md.
const OBJECTS: PocObject[] = [
  { id: 'sirius', name: 'Sirius', ra: 101.2871553, dec: -16.7161159 },
  { id: 'm42', name: 'Orion Nebula', ra: 83.8220833, dec: -5.3911111 },
  { id: 'm31', name: 'Andromeda Galaxy', ra: 10.6847083, dec: 41.26875 },
];

const DEFAULT_OBSERVER = { latitude: 51.4779, longitude: -0.0015, label: 'Greenwich, London' };

function horizonRing(observer: typeof DEFAULT_OBSERVER, date: Date): [number, number][] {
  const points: [number, number][] = [];
  for (let azimuth = 0; azimuth <= 360; azimuth += 3) {
    const point = horizontalToEquatorial({ altitude: 0, azimuth }, observer, date);
    points.push([point.ra, point.dec]);
  }
  return points;
}

export function PocApp() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const aladinRef = useRef<any>(null);
  const sourcesRef = useRef<Map<string, any>>(new Map());
  const horizonRef = useRef<any>(null);
  const [observer, setObserver] = useState(DEFAULT_OBSERVER);
  const [fixedDate, setFixedDate] = useState<number | null>(null);
  const [tick, setTick] = useState(() => new Date());
  const [status, setStatus] = useState({ ready: false, error: null as string | null });
  const [selected, setSelected] = useState<PocObject | null>(null);

  const now = fixedDate === null ? tick : new Date(fixedDate);
  const zenith = zenithEquatorialCoordinates(observer, now);

  // Live astronomical clock; paused when the spike pins a time.
  useEffect(() => {
    if (fixedDate !== null) return;
    const id = window.setInterval(() => setTick(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, [fixedDate]);

  const readState = useCallback(() => {
    const aladin = aladinRef.current;
    if (!aladin) return null;
    return {
      center: aladin.getRaDec(),
      fov: aladin.getFoV(),
      size: aladin.getSize(),
      survey: aladin.getBaseImageLayer?.()?.name ?? null,
    };
  }, []);

  const selectObject = useCallback((object: PocObject | null) => {
    setSelected(object);
    const source = object ? sourcesRef.current.get(object.id) : null;
    if (source) {
      source.select();
      aladinRef.current?.selectObjects([source]);
    } else {
      aladinRef.current?.selectObjects(null);
    }
  }, []);

  useEffect(() => {
    let disposed = false;
    const host = hostRef.current;
    if (!host) return;

    A.init
      .then(() => {
        if (disposed || aladinRef.current) return;
        const aladin = A.aladin(host, {
          survey: 'P/DSS2/color',
          fov: 60,
          target: [zenith.ra, zenith.dec],
          showReticle: true,
          showZoomControl: false,
          showLayersControl: false,
          showGotoControl: false,
          showShareControl: false,
          showSettingsControl: false,
          showSimbadPointerControl: false,
          showCooGridControl: false,
          showFullscreenControl: true,
          showStatusBar: false,
          showFrame: false,
          backgroundColor: '#05070d',
        });
        aladinRef.current = aladin;

        const catalog = A.catalog({
          name: 'Featured objects (spike)',
          color: '#ffcf8a',
          sourceSize: 14,
          onClick: (source: any) => {
            const match = OBJECTS.find((object) => object.id === source.data?.id);
            if (match) selectObject(match);
          },
        });
        catalog.addSources(
          OBJECTS.map((object) => {
            const source = A.source(object.ra, object.dec, {
              name: object.name,
              id: object.id,
            });
            sourcesRef.current.set(object.id, source);
            return source;
          }),
        );
        aladin.addCatalog(catalog);

        // Automation hook used by the feasibility test harness.
        (window as unknown as Record<string, unknown>).__skyPoc = {
          getState: () => readState(),
          select: (id: string) => {
            const object = OBJECTS.find((candidate) => candidate.id === id);
            if (object) selectObject(object);
            return Boolean(object);
          },
          pixelsFor: (id: string) => {
            const object = OBJECTS.find((candidate) => candidate.id === id);
            return object ? aladin.world2pix(object.ra, object.dec) : null;
          },
          horizonOf: (id: string) => {
            const object = OBJECTS.find((candidate) => candidate.id === id);
            return object ? equatorialToHorizontal(object, observer, new Date()) : null;
          },
          goto: (ra: number, dec: number, fov?: number) => {
            aladin.gotoRaDec(ra, dec);
            if (fov) aladin.setFoV(fov);
          },
          setSurvey: (id: string) => {
            try {
              aladin.setImageSurvey(id);
              return true;
            } catch (error) {
              return String(error);
            }
          },
        };

        setStatus({ ready: true, error: null });
      })
      .catch((error: unknown) => {
        setStatus({ ready: false, error: error instanceof Error ? error.message : String(error) });
      });

    return () => {
      disposed = true;
      const aladin = aladinRef.current;
      aladinRef.current = null;
      sourcesRef.current.clear();
      if (aladin && typeof aladin.destroy === 'function') aladin.destroy();
    };
    // Mount once; observer/time changes move the camera in a separate effect.
  }, []);

  // The horizon ring is an equatorial polyline: proof that the view is anchored
  // to the observer's alt-az frame even though the renderer is equatorial only.
  useEffect(() => {
    const aladin = aladinRef.current;
    if (!aladin || !status.ready) return;
    // Shapes can only be added once the overlay is attached to the view.
    if (!horizonRef.current) {
      const overlay = A.graphicOverlay({ name: 'Horizon', color: '#6fa8ff', lineWidth: 2 });
      aladin.addOverlay(overlay);
      horizonRef.current = overlay;
    }
    const overlay = horizonRef.current;
    overlay.removeAll();
    overlay.add(A.polyline(horizonRing(observer, now), { color: '#6fa8ff', lineWidth: 2 }), false);
    overlay.reportChange?.();
  }, [observer.latitude, observer.longitude, now.getTime(), status.ready]);

  // Observer or explicit time change re-points the camera at that zenith.
  useEffect(() => {
    const aladin = aladinRef.current;
    if (!aladin || !status.ready) return;
    aladin.gotoRaDec(zenith.ra, zenith.dec);
  }, [observer.latitude, observer.longitude, fixedDate, status.ready]);

  const cell: React.CSSProperties = { marginBottom: 10 };
  const button: React.CSSProperties = { marginRight: 4, marginBottom: 4 };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 340px', height: '100%' }}>
      <div style={{ position: 'relative', minWidth: 0 }}>
        <div
          ref={hostRef}
          role="application"
          tabIndex={0}
          aria-label="Interactive sky map"
          style={{ position: 'absolute', inset: 0 }}
        />
        <div
          style={{
            position: 'absolute',
            top: 12,
            left: 12,
            padding: '8px 12px',
            background: 'rgba(6,9,16,.78)',
            border: '1px solid rgba(255,255,255,.12)',
            borderRadius: 8,
            fontSize: 12,
            lineHeight: 1.5,
          }}
        >
          <strong>Sky spike</strong>
          <div>
            {status.ready ? 'engine ready' : 'starting…'} · survey {readState()?.survey ?? '–'}
          </div>
          <div>
            zenith {formatRightAscension(zenith.ra)} {formatDeclination(zenith.dec)}
          </div>
          <div>
            lst {formatRightAscension(zenith.ra)} · {now.toISOString()}
          </div>
          {status.error ? <div style={{ color: '#ff9d9d' }}>error: {status.error}</div> : null}
        </div>
      </div>

      <aside
        style={{
          borderLeft: '1px solid rgba(255,255,255,.12)',
          padding: 16,
          fontSize: 13,
          overflowY: 'auto',
        }}
      >
        <h1 style={{ fontSize: 16, margin: '0 0 12px' }}>Renderer feasibility test</h1>

        <fieldset style={{ border: '1px solid rgba(255,255,255,.16)', padding: 10, ...cell }}>
          <legend>Observer</legend>
          <label style={{ display: 'block' }}>
            Latitude
            <input
              type="number"
              step="0.0001"
              value={observer.latitude}
              onChange={(event) =>
                setObserver((previous) => ({ ...previous, latitude: Number(event.target.value) }))
              }
              style={{ width: '100%' }}
            />
          </label>
          <label style={{ display: 'block' }}>
            Longitude
            <input
              type="number"
              step="0.0001"
              value={observer.longitude}
              onChange={(event) =>
                setObserver((previous) => ({ ...previous, longitude: Number(event.target.value) }))
              }
              style={{ width: '100%' }}
            />
          </label>
          <p style={{ margin: '8px 0 0', opacity: 0.7 }}>{observer.label}</p>
          <button
            type="button"
            style={button}
            onClick={() => setObserver({ latitude: 35.6762, longitude: 139.6503, label: 'Tokyo' })}
          >
            Tokyo
          </button>
          <button type="button" style={button} onClick={() => setObserver(DEFAULT_OBSERVER)}>
            Greenwich
          </button>
        </fieldset>

        <fieldset style={{ border: '1px solid rgba(255,255,255,.16)', padding: 10, ...cell }}>
          <legend>Time</legend>
          <p style={{ margin: '0 0 8px' }}>{now.toISOString()}</p>
          <button type="button" style={button} onClick={() => setFixedDate(null)}>
            Live
          </button>
          <button
            type="button"
            style={button}
            onClick={() => setFixedDate((fixedDate ?? Date.now()) + 3_600_000)}
          >
            +1 h
          </button>
          <button
            type="button"
            style={button}
            onClick={() => setFixedDate((fixedDate ?? Date.now()) - 3_600_000)}
          >
            −1 h
          </button>
        </fieldset>

        <fieldset style={{ border: '1px solid rgba(255,255,255,.16)', padding: 10, ...cell }}>
          <legend>View</legend>
          <button type="button" style={button} onClick={() => aladinRef.current?.setFoV(5)}>
            zoom 5°
          </button>
          <button type="button" style={button} onClick={() => aladinRef.current?.setFoV(60)}>
            zoom 60°
          </button>
          <button
            type="button"
            style={button}
            onClick={() => aladinRef.current?.gotoRaDec(83.82, -5.39)}
          >
            pan to M42
          </button>
          <button
            type="button"
            style={button}
            onClick={() => aladinRef.current?.setImageSurvey('P/Mellinger/color')}
          >
            Mellinger
          </button>
          <button
            type="button"
            style={button}
            onClick={() => aladinRef.current?.setImageSurvey('P/DSS2/color')}
          >
            DSS2
          </button>
        </fieldset>

        <fieldset style={{ border: '1px solid rgba(255,255,255,.16)', padding: 10 }}>
          <legend>Objects</legend>
          {OBJECTS.map((object) => (
            <button
              key={object.id}
              type="button"
              onClick={() => selectObject(object)}
              style={{ display: 'block', width: '100%', marginBottom: 4 }}
            >
              {object.name}
            </button>
          ))}
        </fieldset>

        <section aria-live="polite" style={{ marginTop: 12 }}>
          {selected ? (
            <div>
              <h2 style={{ fontSize: 14, margin: '0 0 4px' }}>{selected.name}</h2>
              <p style={{ margin: 0 }}>
                RA {formatRightAscension(selected.ra)} · Dec {formatDeclination(selected.dec)}
              </p>
              <p style={{ margin: 0 }}>
                alt {equatorialToHorizontal(selected, observer, now).altitude.toFixed(1)}° · az{' '}
                {equatorialToHorizontal(selected, observer, now).azimuth.toFixed(1)}°
              </p>
            </div>
          ) : (
            <p style={{ opacity: 0.7 }}>No object selected.</p>
          )}
        </section>
      </aside>
    </div>
  );
}
