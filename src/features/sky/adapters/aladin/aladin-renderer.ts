import type { CelestialObject, ObserverLocation } from '../../../astronomy/types';
import {
  horizontalToEquatorial,
  zenithEquatorialCoordinates,
} from '../../../astronomy/services/coordinates';
import type { SkyRenderer, SkyRendererCapabilities, SkyRendererOptions } from '../../types';

/* eslint-disable @typescript-eslint/no-explicit-any */

const SURVEY = 'P/DSS2/color';
const HORIZON_COLOR = 'rgba(142, 180, 255, 0.55)';
const SELECTION_COLOR = '#ffcf8a';

/**
 * Aladin Lite adapter.
 *
 * Verified behaviour (see docs/ENGINE_EVALUATION.md): the engine renders real
 * survey imagery, reports clicks on catalogue sources, and accepts a field of
 * view and a target. It has no horizontal frame, so "the sky from here" is
 * expressed as an equatorial view centred on the observer's zenith plus a
 * computed horizon ring.
 */
export class AladinSkyRenderer implements SkyRenderer {
  readonly id = 'aladin-lite';

  readonly capabilities: SkyRendererCapabilities = {
    objectSelection: true,
    deepSkyImagery: true,
    constellationLines: false,
    planets: 'none',
    horizonOverlay: true,
    horizontalProjection: false,
  };

  private A: any = null;
  private aladin: any = null;
  private overlay: any = null;
  private sources = new Map<string, any>();
  private objects: readonly CelestialObject[] = [];
  private observer: ObserverLocation | null = null;
  private time = new Date();
  private onObjectSelected: (id: string) => void = () => {};

  async mount(container: HTMLElement, options: SkyRendererOptions): Promise<void> {
    this.objects = options.objects;
    this.observer = options.observer;
    this.time = options.time;
    this.onObjectSelected = options.onObjectSelected;

    // 2.8 MB of engine code only enters the bundle graph when the sky mounts.
    const module = await import('aladin-lite');
    const A = module.default;
    await A.init;
    this.A = A;

    const zenith = zenithEquatorialCoordinates(options.observer, options.time);
    this.aladin = A.aladin(container, {
      survey: SURVEY,
      fov: 70,
      target: [zenith.ra, zenith.dec],
      backgroundColor: '#05070d',
      showReticle: false,
      showZoomControl: false,
      showLayersControl: false,
      showGotoControl: false,
      showShareControl: false,
      showSettingsControl: false,
      showSimbadPointerControl: false,
      showCooGridControl: false,
      showFullscreenControl: false,
      showStatusBar: false,
      showFrame: false,
      // The Aladin logo/link must stay visible: see docs/LICENSES.md.
    });

    const catalogue = A.catalog({
      name: 'Featured objects',
      color: SELECTION_COLOR,
      sourceSize: 12,
      onClick: (source: any) => {
        const id = source?.data?.id;
        if (typeof id === 'string') this.onObjectSelected(id);
      },
    });
    catalogue.addSources(
      this.objects.map((object: CelestialObject) => {
        const source = A.source(object.ra, object.dec, {
          name: object.name,
          id: object.id,
        });
        this.sources.set(object.id, source);
        return source;
      }),
    );
    this.aladin.addCatalog(catalogue);

    this.overlay = A.graphicOverlay({ name: 'Horizon', color: HORIZON_COLOR, lineWidth: 1.5 });
    this.aladin.addOverlay(this.overlay);
    this.drawHorizon();

    options.onReady();
  }

  setObserver(observer: ObserverLocation): void {
    this.observer = observer;
    this.recenter();
    this.drawHorizon();
  }

  setTime(time: Date): void {
    this.time = time;
    if (this.observer) this.drawHorizon();
  }

  focusObject(id: string): void {
    const object = this.objects.find((candidate) => candidate.id === id);
    const source = this.sources.get(id);
    if (!object || !this.aladin) return;
    this.aladin.gotoRaDec(object.ra, object.dec);
    this.aladin.setFoV(Math.max(1.2, (object.angularSize?.majorArcmin ?? 20) / 60));
    this.aladin.selectObjects(source ? [source] : null);
    this.onObjectSelected(id);
  }

  clearSelection(): void {
    this.aladin?.selectObjects(null);
  }

  resize(): void {
    // Aladin Lite positions its canvas from the window size and exposes no
    // public resize hook; re-emitting the event is the documented workaround.
    window.dispatchEvent(new Event('resize'));
  }

  destroy(): void {
    const aladin = this.aladin;
    this.aladin = null;
    this.overlay = null;
    this.sources.clear();
    this.A = null;
    if (aladin && typeof aladin.destroy === 'function') aladin.destroy();
  }

  private recenter(): void {
    if (!this.aladin || !this.observer) return;
    const zenith = zenithEquatorialCoordinates(this.observer, this.time);
    this.aladin.gotoRaDec(zenith.ra, zenith.dec);
  }

  /** Equatorial polyline for altitude 0, sampled every 3 degrees of azimuth. */
  private drawHorizon(): void {
    if (!this.overlay || !this.observer || !this.A) return;
    const points: [number, number][] = [];
    for (let azimuth = 0; azimuth <= 360; azimuth += 3) {
      const point = horizontalToEquatorial({ altitude: 0, azimuth }, this.observer, this.time);
      points.push([point.ra, point.dec]);
    }
    this.overlay.removeAll();
    this.overlay.add(
      this.A.polyline(points, {
        color: HORIZON_COLOR,
        lineWidth: 1.5,
        lineDash: [4, 6],
      }),
      false,
    );
  }
}
