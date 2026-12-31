import { nth } from './math';

// The stars behind everything. They drift towards you, and a bit faster while you travel down the page.

const COUNT = 2000;
/** How far the light reaches: the same view as the stars on the other pages. */
const FOCUS = 356;
const DRIFT = 30;
/** Far ones are thin and dim, near ones thick and bright. */
const LAYERS = [
  { width: 0.7, opacity: 0.4 },
  { width: 1, opacity: 0.65 },
  { width: 1.4, opacity: 0.95 },
];

export const startStars = (
  canvas: HTMLCanvasElement,
  signal: AbortSignal,
  /** True when nobody can see them. */
  covered: () => boolean
) => {
  const context = canvas.getContext('2d');
  if (!context) return;
  const calm = matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;
  const stars = Array.from({ length: COUNT }, () => ({
    x: Math.random() * 2 - 1,
    y: Math.random() * 2 - 1,
    z: Math.random(),
  }));
  let width = 0;
  let height = 0;

  const paint = (step: number) => {
    const depth = (width + height) / 2;
    const paths = LAYERS.map(() => new Path2D());
    for (const star of stars) {
      star.z -= step / depth;
      if (star.z <= 0.02) star.z += 0.98;
      const k = FOCUS / (star.z * depth);
      const x = width / 2 + star.x * width * k;
      const y = height / 2 + star.y * height * k;
      if (x < 0 || x > width || y < 0 || y > height) continue;
      // a short trail, away from the middle
      const trail = Math.min(
        0.05,
        (0.4 + step) / (star.z * depth)
      );
      const path = nth(
        paths,
        star.z > 0.7 ? 0 : star.z > 0.35 ? 1 : 2
      );
      path.moveTo(
        x - (x - width / 2) * trail,
        y - (y - height / 2) * trail
      );
      path.lineTo(x + 0.3, y + 0.3);
    }
    context.clearRect(0, 0, width, height);
    context.lineCap = 'round';
    context.strokeStyle = '#fff';
    paths.forEach((path, i) => {
      const layer = nth(LAYERS, i);
      context.lineWidth = layer.width;
      context.globalAlpha = layer.opacity;
      context.stroke(path);
    });
  };

  const fit = () => {
    if (
      canvas.clientWidth === width &&
      canvas.clientHeight === height
    ) {
      return;
    }
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    paint(0);
  };
  fit();
  addEventListener('resize', fit, { signal });
  if (calm) return;

  let request = 0;
  let before = 0;
  let scrolled = scrollY;
  let travel = 0;
  const tick = (now: number) => {
    request = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - before) / 1000);
    before = now;
    const moved = Math.min(40, Math.abs(scrollY - scrolled));
    scrolled = scrollY;
    travel += (moved / 6 - travel) * (1 - Math.exp(-dt * 5));
    if (document.hidden || covered()) return;
    paint(DRIFT * dt + travel);
  };
  request = requestAnimationFrame(tick);
  signal.addEventListener('abort', () =>
    cancelAnimationFrame(request)
  );
};
