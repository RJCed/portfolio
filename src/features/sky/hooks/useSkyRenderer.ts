import { useEffect, useRef, useState } from 'react';
import type { CelestialObject, ObserverLocation } from '../../astronomy/types';
import { AladinSkyRenderer } from '../adapters/aladin/aladin-renderer';
import type { SkyRenderer, SkySupport } from '../types';
import { detectWebglSupport } from '../types';

export type SkyStatus = 'idle' | 'loading' | 'ready' | 'unsupported' | 'error';

export interface UseSkyRendererOptions {
  container: HTMLElement | null;
  observer: ObserverLocation;
  time: Date;
  objects: readonly CelestialObject[];
  onObjectSelected: (id: string) => void;
}

export interface SkyRendererHandle {
  status: SkyStatus;
  error: string | null;
  support: SkySupport;
  focusObject: (id: string) => void;
  clearSelection: () => void;
}

/**
 * Owns exactly one renderer instance. Observer and time changes are pushed into
 * the adapter instead of remounting the engine, which would discard tiles and
 * leak WebGL contexts.
 */
export function useSkyRenderer({
  container,
  observer,
  time,
  objects,
  onObjectSelected,
}: UseSkyRendererOptions): SkyRendererHandle {
  const rendererRef = useRef<SkyRenderer | null>(null);
  const [support] = useState<SkySupport>(() => detectWebglSupport());
  const [renderStatus, setRenderStatus] = useState<SkyStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const onObjectSelectedRef = useRef(onObjectSelected);

  // Keep the latest callback without re-mounting the engine.
  useEffect(() => {
    onObjectSelectedRef.current = onObjectSelected;
  }, [onObjectSelected]);

  useEffect(() => {
    if (!container || !support.supported) return;

    const renderer = new AladinSkyRenderer();
    rendererRef.current = renderer;
    let cancelled = false;

    renderer
      .mount(container, {
        observer,
        time,
        objects,
        onReady: () => {
          if (!cancelled) setRenderStatus('ready');
        },
        onObjectSelected: (id) => onObjectSelectedRef.current(id),
        onError: (message) => {
          if (cancelled) return;
          setError(message);
          setRenderStatus('error');
        },
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setError(cause instanceof Error ? cause.message : String(cause));
        setRenderStatus('error');
      });

    const resizeObserver = new ResizeObserver(() => rendererRef.current?.resize());
    resizeObserver.observe(container);

    return () => {
      cancelled = true;
      resizeObserver.disconnect();
      if (rendererRef.current === renderer) rendererRef.current = null;
      renderer.destroy();
    };
    // Mount/unmount only. Observer and time changes flow through the effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [container, support.supported]);

  // Derived, so no state is written from an effect just to say "loading".
  const status: SkyStatus = !support.supported
    ? 'unsupported'
    : renderStatus === 'idle' && container
      ? 'loading'
      : renderStatus;

  useEffect(() => {
    if (status !== 'ready') return;
    rendererRef.current?.setObserver(observer);
  }, [status, observer]);

  useEffect(() => {
    if (status !== 'ready') return;
    rendererRef.current?.setTime(time);
  }, [status, time]);

  return {
    status,
    error,
    support,
    focusObject: (id) => rendererRef.current?.focusObject(id),
    clearSelection: () => rendererRef.current?.clearSelection(),
  };
}
