export type XZ = [x: number, z: number];

/** Reads from a list that is known to be long enough. */
export const nth = <T>(list: ArrayLike<T>, index: number): T => {
  const item = list[index];
  if (item === undefined) {
    throw new RangeError(`Nothing at ${index}`);
  }
  return item;
};

export const clamp = (x: number, a = 0, b = 1) =>
  Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) =>
  a + (b - a) * t;
/** Eases in and out. */
export const ez = (x: number) => {
  x = clamp(x);
  return x * x * x * (x * (6 * x - 15) + 10);
};
/** How far x is on its way from a to b, from 0 to 1. */
export const sat = (x: number, a: number, b: number) =>
  clamp((x - a) / (b - a));
/** Eases out with a small overshoot. */
export const back = (x: number) => {
  x = clamp(x);
  const c = 1.9;
  return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2;
};
export const smooth = (x: number, a: number, b: number) => {
  x = sat(x, a, b);
  return x * x * (3 - 2 * x);
};
