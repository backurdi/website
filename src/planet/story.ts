import type { Branch } from './branches';
import {
  HIFZ,
  type Place,
  REFLECTIT,
  STRIDE,
  WEAVLANG,
  versions,
} from './data';
import { clamp, ez, lerp, nth, sat } from './math';
import { type Cam, branches } from './world';

// What the timeline tells at each point: the hour of the day, the words, and where the camera stands.

type Knots = [number, number][];
const follow = (knots: Knots, x: number, from: 0 | 1) => {
  const to = from ? 0 : 1;
  const i = knots.findIndex((knot) => x <= knot[from]);
  if (i < 0) return nth(knots, knots.length - 1)[to];
  const b = nth(knots, i);
  const a = knots[i - 1] ?? b;
  return a === b
    ? b[to]
    : lerp(a[to], b[to], sat(x, a[from], b[from]));
};

// Weavlang starts with three days told hour by hour. The two weeks after that go faster.
const HOURS: Knots = [
  [12, 0],
  [24, 0.1],
  [48, 0.4],
  [62, 0.6],
];
/** Where the hour by hour part ends. */
const HOURLY = 0.6;
const LATER = 0.9;

export const isLive = (p: number) => p >= 0.999;
/** From a place on Weavlang's timeline to hours since 9 December. */
export const hourAt = (p: number) =>
  isLive(p) ? 99 : p > HOURLY ? 62.5 : follow(HOURS, p, 1);
const progressAt = (hour: number) => follow(HOURS, hour, 0);
/** From a branch's own time to a place on its island's timeline. */
export const toProgress = (ci: number, time: number) =>
  ci === WEAVLANG ? progressAt(time) : time;
/** From a place on the timeline to a branch's own time. */
export const toTime = (ci: number, p: number) =>
  ci === WEAVLANG ? hourAt(p) : p;
export const laterAt = (p: number) => sat(p, HOURLY, LATER);

const DATES: Knots = [
  [Date.parse('2026-12-11T14:00'), HOURLY],
  [Date.parse('2026-12-17T12:00'), 0.74],
  [Date.parse('2026-12-25T08:07'), LATER],
];
export const versionAt = (p: number) => {
  const time = follow(DATES, p, 1);
  return p > 0.625 && !isLive(p)
    ? [...versions].reverse().find((v) => v.t <= time)?.name
    : undefined;
};

export const branchesOf = (ci: number) =>
  branches.filter((b) => b.ci === ci);
export const endOf = ({ b, d }: Branch) => d ?? b;

// Seconds per stretch of Weavlang's story: quiet nights go fast, the interesting bits slow down.
const PACE: [seconds: number, untilHour: number][] = [
  [1.3, 13.6],
  [0.7, 20.4],
  [3.4, 23],
  [1.2, 33.8],
  [2.2, 36.9],
  [1.6, 37.8],
  [2, 41.8],
  [2.6, 42.9],
  [1.3, 44.2],
  [1.4, 45.1],
  [1.7, 55.55],
  [3.6, 56.55],
  [2.1, 60.3],
  [2.6, 62],
];
const stretches = [
  ...PACE.map(([seconds, hour]) => ({
    seconds,
    end: progressAt(hour),
  })),
  { seconds: 5, end: LATER },
  { seconds: 1, end: 1 },
].map(({ seconds, end }, i, all) => ({
  end,
  speed: (end - (all[i - 1]?.end ?? 0)) / seconds,
}));

/** The next place on the timeline while the story plays. */
export const playOn = (ci: number, p: number, dt: number) => {
  if (ci === WEAVLANG) {
    const now = stretches.find(({ end }) => p < end - 1e-6);
    return now ? Math.min(1, p + now.speed * dt) : 1;
  }
  const b = branchesOf(ci).find(
    (x) => p >= x.a - 0.004 && p < endOf(x) + 0.03
  );
  const speed = b ? (endOf(b) - b.a + 0.034) / 6 : 0.11;
  return Math.min(1, p + speed * dt);
};

const DARKNESS: Knots = [
  [0, 1],
  [5.5, 1],
  [8, 0],
  [16.6, 0],
  [18.6, 0.6],
  [21, 1],
  [24, 1],
];
export const nightAt = (p: number) =>
  p < HOURLY ? follow(DARKNESS, hourAt(p) % 24, 0) : 0;

/** How much of an app is built, by counting the changes on main. */
export const growthAt = ({ timeline }: Place, p: number) => {
  if (!timeline) return 1;
  const n = timeline.days.reduce(
    (sum, day) =>
      sum + day.n * sat(p, day.p - 0.02, day.p + 0.015),
    0
  );
  return 0.13 + (0.87 * n) / timeline.total;
};

// ---------- where the camera stands

export const mixCam = (a: Cam, b: Cam, u: number): Cam => [
  lerp(a[0], b[0], u),
  lerp(a[1], b[1], u),
  lerp(a[2], b[2], u),
  lerp(a[3], b[3], u),
  lerp(a[4], b[4], u),
];
type Path = [hour: number, cam: Cam][];
const WIDE_PATH: Path = [
  [13, [1, 2, 74, 30, -14]],
  [20.4, [1, 2, 74, 30, -14]],
  [22.6, [14, 3, 84, 33, -13]],
  [33.8, [15, 3, 86, 34, -12]],
  [36, [20, 3, 90, 35, -9]],
  [41.5, [21, 4, 92, 35, -7]],
  [45, [20, 5, 90, 35, -7]],
  [55.4, [14, 4, 80, 33, -6]],
  [56, [12, 4, 66, 30, -2]],
  [56.7, [13, 4, 68, 30, -2]],
  [59.6, [15, 4, 80, 33, -6]],
  [60.7, [14, 4, 72, 31, -4]],
  [62, [8, 3, 78, 32, -10]],
];
const TALL_PATH: Path = [
  [13, [0, 1, 168, 36, -12]],
  [20.4, [0, 1, 168, 36, -12]],
  [22.6, [13, 4, 196, 38, 38]],
  [33.8, [14, 4, 200, 39, 42]],
  [36, [17, 1, 212, 40, 40]],
  [41.5, [20, 4, 222, 40, 46]],
  [45, [19, 6, 216, 40, 44]],
  [55.4, [13, 4, 190, 38, 36]],
  [56, [9, 4, 186, 36, 30]],
  [56.7, [9, 4, 190, 36, 28]],
  [59.6, [14, 5, 190, 38, 36]],
  [60.7, [12, 4, 178, 37, 28]],
  [62, [5.5, 3, 196, 37, 12]],
];
const along = (path: Path, hour: number) => {
  const i = path.findIndex(([h]) => hour <= h);
  if (i < 0) return nth(path, path.length - 1)[1];
  const b = nth(path, i);
  const a = path[i - 1] ?? b;
  return mixCam(a[1], b[1], ez(sat(hour, a[0], b[0])));
};
/** For every island: on a wide screen, and on a phone. */
const HOMES: [wide: Cam, tall: Cam][] = [
  [
    [6, 5, 88, 34, -12],
    [6.5, 5.5, 232, 41, 20],
  ],
  [
    [13.5, 3, 86, 32, -10],
    [10, 5.5, 216, 38, 32],
  ],
  [
    [1, 3.5, 88, 34, -10],
    [0.5, 4.5, 206, 40, -8],
  ],
  [
    [0, 1, 74, 32, -12],
    [0, 1, 160, 36, -14],
  ],
  [
    [0, 3, 82, 34, -12],
    [0, 4, 186, 39, -10],
  ],
  [
    [0, 1, 72, 32, -12],
    [0, 1, 156, 36, -14],
  ],
  [
    [0, 1, 72, 30, -10],
    [0, 0.5, 150, 34, -10],
  ],
  [
    [0, 0, 80, 30, -10],
    [0, -0.5, 172, 34, -10],
  ],
];
const BEFORE_STRIDE: [wide: Cam, tall: Cam] = [
  [0, 1, 74, 32, -12],
  [0, 1, 160, 36, -14],
];

export const cameraAt = (
  ci: number,
  p: number,
  {
    width,
    height,
    wide,
  }: { width: number; height: number; wide: boolean }
): Cam => {
  const shape = wide ? 0 : 1;
  let cam = nth(HOMES, ci)[shape];
  if (ci === WEAVLANG) {
    const path = along(
      wide ? WIDE_PATH : TALL_PATH,
      Math.min(62, hourAt(p))
    );
    cam = mixCam(path, cam, ez(laterAt(p)));
  }
  if (ci === STRIDE) {
    cam = mixCam(
      BEFORE_STRIDE[shape],
      cam,
      ez(sat(p, 0.7, 0.8))
    );
  }
  let [x, z, distance] = cam;
  if (!wide)
    distance *= Math.max(0.72, (0.462 * height) / width);
  // lean towards a branch while it is being built
  if (ci === HIFZ || ci === REFLECTIT) {
    for (const b of branchesOf(ci)) {
      const end = endOf(b);
      const w =
        ez(sat(p, b.a - 0.03, b.a + 0.02)) *
        (1 - ez(sat(p, end, end + 0.03)));
      x += w * b.sea[0] * 0.42;
      z += w * b.sea[1] * 0.22;
    }
  }
  return [x, z, distance, cam[3], cam[4]];
};

// ---------- the words

export const shortDate = (t: number) =>
  new Date(t).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
  });

const clock = (hour: number) => {
  const minutes = Math.floor(hour * 12) * 5;
  const day = ['Wed 9 Dec', 'Thu 10 Dec', 'Fri 11 Dec'][
    clamp(Math.floor(hour / 24), 0, 2)
  ];
  const two = (n: number) => String(n).padStart(2, '0');
  return `${day ?? ''}, ${two(
    Math.floor(minutes / 60) % 24
  )}:${two(minutes % 60)}`;
};

const weavlangWords = (p: number) => {
  if (p >= HOURLY) {
    return {
      state: shortDate(follow(DATES, p, 1)),
      text:
        p < 0.625
          ? 'One more small branch, and it joins too.'
          : 'Small things are built right on main, without an island. 15 more versions in two weeks.',
    };
  }
  const hour = hourAt(p);
  return {
    state: clock(hour),
    text:
      hour < 20.4
        ? 'An idea comes in from my phone.'
        : hour < 33.8
        ? 'A new branch gets its own island, so the city on main stays as it is.'
        : hour < 55.55
        ? 'Helpers build each part on an island of its own. When a part is done, it joins the branch.'
        : hour < 56.6
        ? 'The whole branch joins main. Now it’s part of the city.'
        : 'One more small branch, and it joins too.',
  };
};

/** The words above an island, at any place on its timeline. */
export const wordsAt = (
  ci: number,
  { status = '', line, timeline }: Place,
  p: number
) => {
  if (isLive(p)) return { state: status, text: line };
  if (ci === WEAVLANG) return weavlangWords(p);
  if (!timeline) return { state: '', text: line };
  const time = timeline.dateAt(p);
  const changes = timeline.days.reduce(
    (sum, day) => sum + (day.p <= p + 0.004 ? day.n : 0),
    0
  );
  const b = branchesOf(ci).find(
    (x) => p >= x.a && p < (x.d ?? 1) + 0.025
  );
  const state =
    shortDate(time) +
    (b && p <= endOf(b)
      ? ', ' + new Date(time).toTimeString().slice(0, 5)
      : '');
  if (b) {
    const text =
      b.now.phase === 'joined'
        ? `“${b.name}” is now part of main.`
        : b.now.phase === 'joining'
        ? 'It’s done, so the branch joins main.'
        : `A new branch gets its own island: “${b.name}”.`;
    return { state, text };
  }
  return {
    state,
    text:
      changes === 1
        ? 'The first change lands on main.'
        : `${changes} changes so far.`,
  };
};
