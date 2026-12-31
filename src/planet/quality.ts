import { resize, setShadowSize } from './drawing';
import { lerp, nth } from './math';

/** Pixels per point on the screen: as sharp as the eye can tell, and a bit less on phones that can't keep up. */
const RATIOS = [2.25, 1.8, 1.4];
const MOST_PIXELS = 4.2e6;

export const createQuality = () => {
  let level = 0;
  let size = { width: 1, height: 1 };
  /** The average time between two pictures, in milliseconds. */
  let average = 0;
  // the first moments of loading don't count
  let frames = -90;
  let before = 0;
  let settled = false;

  const apply = () =>
    resize(
      size.width,
      size.height,
      Math.min(
        Math.max(1.5, devicePixelRatio || 1),
        nth(RATIOS, level),
        Math.sqrt(MOST_PIXELS / (size.width * size.height))
      )
    );
  const setLevel = (next: number) => {
    level = next;
    frames = 0;
    setShadowSize(level > 1 ? 1024 : 2048);
    apply();
  };
  setShadowSize(2048);

  return {
    fit: (width: number, height: number) => {
      size = { width, height };
      apply();
    },
    /** Too slow? Draw a little less sharp. If that doesn't help (battery saving holds every page at 30), go back and leave it.
     Says if the size changed, because that wipes the picture. */
    watch: (gap: number) => {
      if (settled || gap > 200) return false;
      average = frames ? lerp(average, gap, 0.05) : gap;
      if (++frames <= 60) return false;
      if (before && average > before * 0.88) {
        setLevel(level - 1);
        settled = true;
        return true;
      }
      if (average > 21 && level < RATIOS.length - 1) {
        before = average;
        setLevel(level + 1);
        return true;
      }
      before = 0;
      return false;
    },
  };
};
