import { describe, expect, it } from 'vitest';
import { detectWebglSupport } from './types';

function canvasWith(webgl2: unknown, webgl: unknown) {
  return () =>
    ({
      getContext: (type: string) => {
        if (type === 'webgl2') return webgl2;
        if (type === 'webgl') return webgl;
        return null;
      },
    }) as unknown as HTMLCanvasElement;
}

describe('detectWebglSupport', () => {
  it('reports support when a WebGL2 context is available', () => {
    expect(detectWebglSupport(canvasWith({}, {}))).toEqual({ supported: true });
  });

  it('distinguishes WebGL1-only browsers from no WebGL at all', () => {
    expect(detectWebglSupport(canvasWith(null, {}))).toEqual({
      supported: false,
      reason: 'no-webgl2',
    });
    expect(detectWebglSupport(canvasWith(null, null))).toEqual({
      supported: false,
      reason: 'no-webgl',
    });
  });

  it('treats a throwing canvas as unsupported', () => {
    const throwing = () => {
      throw new Error('blocked by fingerprinting protection');
    };
    expect(detectWebglSupport(throwing as unknown as () => HTMLCanvasElement).supported).toBe(
      false,
    );
  });
});
