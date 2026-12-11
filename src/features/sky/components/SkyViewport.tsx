import type { SkyStatus } from '../hooks/useSkyRenderer';
import type { SkySupport } from '../types';
import { SkyFallback } from './SkyFallback';

interface SkyViewportProps {
  containerRef: (element: HTMLDivElement | null) => void;
  status: SkyStatus;
  support: SkySupport | null;
  error: string | null;
}

/**
 * Presentational shell for the renderer surface. It is hidden from the
 * accessibility tree: the featured-object list is the accessible equivalent of
 * clicking the sky.
 */
export function SkyViewport({ containerRef, status, support, error }: SkyViewportProps) {
  const showFallback =
    status === 'unsupported' || status === 'error' || support?.supported === false;

  return (
    <div className="sky">
      <div
        ref={containerRef}
        className="sky__canvas"
        aria-hidden="true"
        data-status={status}
        data-testid="sky-canvas"
      />
      {showFallback ? <SkyFallback reason={status === 'error' ? error : null} /> : null}
      <p className={`sky-status sky-status--${status}`} aria-live="polite">
        {status === 'ready'
          ? 'Live sky · DSS2 survey imagery'
          : status === 'loading'
            ? 'Loading sky renderer…'
            : status === 'unsupported'
              ? 'Static sky drawing'
              : status === 'error'
                ? 'Sky unavailable'
                : 'Preparing sky…'}
      </p>
    </div>
  );
}
