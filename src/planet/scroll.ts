import { clamp, lerp } from './math';

// The scrolling page. The planet hangs far away in space, behind the words, and comes straight at you as you scroll.
// It only ever gets closer, and it never turns because you scroll. Turning it is up to your finger.

export type PlanetPose = {
  /** Points on the screen for every step in the world. */
  scale: number;
  /** Where the middle of the planet is on the screen. */
  x: number;
  y: number;
  /** How bright it is. Far away it's faint, so you can read the words in front of it. */
  light: number;
};

/** A picture of the planet for the first screen, shown until the real one is ready. */
export const still = {
  src: '/images/planet/far.webp',
  /** How much wider the picture is than the planet in it. */
  room: 1.6,
};

/** How wide the planet looks, in steps of the world. */
const WIDTH = 74;
/** The planet stands beside the words on a computer and on a phone on its side. planet-home.module.css has the same line. */
const BESIDE =
  '(min-width: 900px) and (min-aspect-ratio: 1/1), (min-width: 560px) and (max-height: 480px)';
/** The widest the column with words gets. */
const COLUMN = 640;
/** How bright the planet is when it's far away. */
const FAINT = 0.5;
/** The last part of the way, where the planet slows down. */
const BRAKE = 0.08;

export const finder =
  (root: HTMLElement) =>
  <T extends HTMLElement = HTMLElement>(id: string) => {
    const element = root.querySelector<T>('#' + id);
    if (!element) throw new Error(`#${id} is missing`);
    return element;
  };

export const createScroll = (root: HTMLElement) => {
  const $ = finder(root);
  const probe = document.createElement('div');
  probe.className = 'probe';
  const picture = document.createElement('img');
  picture.className = 'still';
  picture.alt = '';
  picture.src = still.src;
  root.append(probe);
  root.insertBefore(picture, $('stage'));

  let far: PlanetPose;
  let near: PlanetPose;
  let last = 1;
  const page = { width: 0, height: 0, wide: false };

  const measure = () => {
    const stage = $('stage');
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    // the height that is visible while the browser bar is showing
    const visible = probe.offsetHeight;
    const middle = (id: string) =>
      $(id).getBoundingClientRect().top +
      scrollY +
      $(id).offsetHeight / 2;
    // the bottom of the page while the browser bar is tucked away
    const bottom =
      document.documentElement.scrollHeight -
      Math.max(height, innerHeight);
    last = Math.max(1, bottom - 0.04 * visible);

    const pose = (
      size: number,
      x: number,
      y: number
    ): PlanetPose => ({
      scale: size / WIDTH,
      x,
      y,
      light: 1,
    });

    if (matchMedia(BESIDE).matches) {
      const margin = Math.max(80, (width - COLUMN) / 2);
      far = pose(
        Math.min(0.11 * visible, 0.5 * margin),
        width - margin / 2,
        0.6 * visible
      );
      near = pose(
        Math.min(0.8 * visible, 0.56 * width),
        width * 0.67,
        visible / 2
      );
    } else {
      const unit = Math.min(width, 0.6 * visible);
      const right = width / 2 + Math.min(width, COLUMN) / 2 - 20;
      const small = 0.17 * unit;
      far = pose(
        small,
        right - 0.85 * small,
        Math.min(middle('gap'), visible - 0.8 * small)
      );
      near = pose(
        Math.min(1.04 * unit, $('arrival').offsetHeight / 1.25),
        width / 2,
        middle('arrival') - bottom
      );
    }
    Object.assign(page, {
      width,
      height,
      wide: width / height > 0.95,
    });

    const size = far.scale * WIDTH * still.room;
    Object.assign(picture.style, {
      opacity: FAINT,
      width: `${size}px`,
      left: `${far.x - size / 2}px`,
      top: `${far.y - size / 2}px`,
    });
  };

  /** From a scroll position to 0, far away, up to 1, right in front of you. */
  const placeAt = (y: number) => clamp(y / last, 0, 1);

  /** Flying at a steady speed, things grow slowly at first and fast when you are close. It brakes at the end. */
  const poseAt = (place: number): PlanetPose => {
    const left = 1 - place;
    const distance =
      (left * left * (1 + BRAKE)) / (left + BRAKE);
    const scale =
      1 / lerp(1 / near.scale, 1 / far.scale, distance);
    const u = (scale - far.scale) / (near.scale - far.scale);
    return {
      x: lerp(far.x, near.x, u),
      y: lerp(far.y, near.y, u),
      scale,
      light: lerp(FAINT, 1, Math.min(1, u * 3)),
    };
  };

  return {
    page,
    measure,
    placeAt,
    poseAt,
    stop: () => {
      probe.remove();
      picture.remove();
    },
  };
};
export type Scroll = ReturnType<typeof createScroll>;
