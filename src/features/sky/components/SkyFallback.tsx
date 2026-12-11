import { useEffect, useRef } from 'react';

interface SkyFallbackProps {
  reason: string | null;
}

/** Deterministic pseudo-random so the fallback sky is stable between renders. */
function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1_664_525 + 1_013_904_223) % 4_294_967_296;
    return state / 4_294_967_296;
  };
}

/**
 * Static sky shown when WebGL is unavailable or the renderer fails. It is a
 * drawing, not a sky: the label says so, and the featured list stays the source
 * of real data. No animation, so it also respects reduced motion by default.
 */
export function SkyFallback({ reason }: SkyFallbackProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    const draw = () => {
      const { width, height } = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));

      const gradient = context.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, '#080d18');
      gradient.addColorStop(0.6, '#0a1120');
      gradient.addColorStop(1, '#05070d');
      context.fillStyle = gradient;
      context.fillRect(0, 0, canvas.width, canvas.height);

      const random = seeded(42);
      context.fillStyle = '#dfe8ff';
      for (let index = 0; index < 900; index += 1) {
        const x = random() * canvas.width;
        const y = random() * canvas.height;
        const radius = random() ** 3 * 1.6 * ratio + 0.25 * ratio;
        context.globalAlpha = 0.25 + random() * 0.65;
        context.beginPath();
        context.arc(x, y, radius, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
    };

    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="sky-fallback">
      <canvas ref={canvasRef} className="sky-fallback__canvas" aria-hidden="true" />
      <p className="sky-fallback__note">
        {reason ?? 'This browser cannot render the interactive sky.'} The featured objects below
        still work.
      </p>
    </div>
  );
}
