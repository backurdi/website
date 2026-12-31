import { lerp } from './math';

type Handlers = {
  /** False while the camera is flying. */
  canMove: () => boolean;
  /** True when the page may not scroll or zoom by itself. */
  holds: (fingers: number) => boolean;
  start: () => void;
  /** One finger. The speed is in points per second. */
  drag: (
    dx: number,
    dy: number,
    speed: { x: number; y: number }
  ) => void;
  /** Two fingers: how much they moved apart (as a logarithm), turned and slid. */
  pinch: (
    apart: number,
    turned: number,
    dx: number,
    dy: number
  ) => void;
  /** Coasts when the finger was still moving. Returns true if that was all there is to do. */
  end: (coasts: boolean) => boolean;
  tap: (x: number, y: number) => void;
  doubleTap: () => void;
};

/** Less than this many points is a tap. */
const TAP = 7;

/** Turns fingers and the mouse into drags, pinches and taps. */
export const createFingers = (
  hosts: HTMLElement[],
  signal: AbortSignal,
  handlers: Handlers
) => {
  const fingers = new Map<number, { x: number; y: number }>();
  let last = { x: 0, y: 0, apart: 0, angle: 0, time: 0 };
  let moved = 0;
  let downAt = 0;
  let speed = { x: 0, y: 0 };
  let lastTap = { x: 0, y: 0, time: -1000 };

  const middle = (time: number) => {
    const [a = { x: 0, y: 0 }, b = a] = fingers.values();
    return {
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
      apart: Math.hypot(a.x - b.x, a.y - b.y),
      angle: Math.atan2(b.y - a.y, b.x - a.x),
      time,
    };
  };
  const on = <K extends keyof HTMLElementEventMap>(
    name: K,
    f: (e: HTMLElementEventMap[K]) => void
  ) =>
    hosts.forEach((host) =>
      host.addEventListener(name, f, { signal, passive: false })
    );

  on('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button) return;
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    last = middle(e.timeStamp);
    speed = { x: 0, y: 0 };
    if (fingers.size === 1) {
      moved = 0;
      downAt = e.timeStamp;
    } else {
      moved = Infinity;
    }
    handlers.start();
  });

  on('pointermove', (e) => {
    if (!fingers.has(e.pointerId)) return;
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const now = middle(e.timeStamp);
    const { x, y, apart, angle, time } = last;
    last = now;
    if (!handlers.canMove()) return;
    const dx = now.x - x;
    const dy = now.y - y;
    moved += Math.hypot(dx, dy);
    if (fingers.size > 1) {
      if (!apart || !now.apart) return;
      // fingers have no order, so half a turn counts as nothing
      const turned = now.angle - angle;
      handlers.pinch(
        Math.log(now.apart / apart),
        turned - Math.round(turned / Math.PI) * Math.PI,
        dx,
        dy
      );
      return;
    }
    if (moved < TAP) return;
    const seconds = Math.max(1, now.time - time) / 1000;
    speed = {
      x: lerp(speed.x, dx / seconds, 0.35),
      y: lerp(speed.y, dy / seconds, 0.35),
    };
    handlers.drag(dx, dy, speed);
  });

  const up = (e: PointerEvent) => {
    const finger = fingers.get(e.pointerId);
    if (!finger) return;
    fingers.delete(e.pointerId);
    if (fingers.size) {
      last = middle(e.timeStamp);
      return;
    }
    if (e.type === 'pointercancel') moved = Infinity;
    if (handlers.end(e.timeStamp - last.time <= 90)) return;
    if (
      moved >= TAP ||
      e.timeStamp - downAt > 450 ||
      !handlers.canMove()
    ) {
      return;
    }
    const { x, y } = finger;
    const again =
      e.timeStamp - lastTap.time < 320 &&
      Math.hypot(x - lastTap.x, y - lastTap.y) < 40;
    lastTap = { x, y, time: again ? -1000 : e.timeStamp };
    if (again) handlers.doubleTap();
    else handlers.tap(x, y);
  };
  on('pointerup', up);
  on('pointercancel', up);

  for (const name of ['touchstart', 'touchmove'] as const) {
    on(name, (e) => {
      if (handlers.holds(e.touches.length)) e.preventDefault();
    });
  }
  // Safari's own pinch
  for (const name of ['gesturestart', 'gesturechange']) {
    document.addEventListener(
      name,
      (e) => handlers.holds(2) && e.preventDefault(),
      { signal, passive: false }
    );
  }
  return { areDown: () => fingers.size > 0 };
};
