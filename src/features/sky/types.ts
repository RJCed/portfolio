import type { CelestialObject, ObserverLocation } from '../astronomy/types';

/**
 * The renderer boundary. The portfolio only ever talks to a SkyRenderer; every
 * Aladin-specific type stays inside its adapter. Swapping engines means writing
 * one new adapter, not touching the UI.
 */

export interface SkyRendererCapabilities {
  /** Clicking a rendered object surfaces an identifier the app can resolve. */
  objectSelection: boolean;
  /** Photographic survey imagery behind the stars. */
  deepSkyImagery: boolean;
  constellationLines: boolean;
  planets: 'native' | 'catalogue' | 'none';
  /** Can draw the observer's horizon as an overlay on the current view. */
  horizonOverlay: boolean;
  /** Has a true horizontal (alt-az) camera rather than an equatorial one. */
  horizontalProjection: boolean;
}

export interface SkyRendererOptions {
  observer: ObserverLocation;
  time: Date;
  objects: readonly CelestialObject[];
  onReady: () => void;
  onObjectSelected: (id: string) => void;
  onError: (message: string) => void;
}

export interface SkyRenderer {
  readonly id: string;
  readonly capabilities: SkyRendererCapabilities;
  mount(container: HTMLElement, options: SkyRendererOptions): Promise<void>;
  setObserver: (observer: ObserverLocation) => void;
  setTime: (time: Date) => void;
  /** Pans to an object, selects it and reports it through onObjectSelected. */
  focusObject: (id: string) => void;
  clearSelection: () => void;
  resize: () => void;
  destroy: () => void;
}

export type SkySupport =
  { supported: true } | { supported: false; reason: 'no-webgl' | 'no-webgl2' };

/** Feature detection used before a renderer is created. */
export function detectWebglSupport(canvasFactory?: () => HTMLCanvasElement): SkySupport {
  const createCanvas =
    canvasFactory ??
    (() => {
      const canvas = document.createElement('canvas');
      return canvas;
    });

  try {
    const canvas = createCanvas();
    if (!canvas.getContext('webgl2')) {
      return canvas.getContext('webgl')
        ? { supported: false, reason: 'no-webgl2' }
        : { supported: false, reason: 'no-webgl' };
    }
    return { supported: true };
  } catch {
    return { supported: false, reason: 'no-webgl' };
  }
}
