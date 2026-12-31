import { apps } from '@/data/apps';

import type { XZ } from './math';

// Dates, counts and branches were read from each project on 29 December 2026.
// They don't update by themselves: change them here when something new has happened.

/** A place on an island's timeline: 0 is the first day, 1 is Live. */
type Progress = number;
type Day = { t: number; n: number; p: Progress };

const at = (date: string) => Date.parse('2026-' + date);

type Knot = [time: number, p: Progress];

/** Straight lines between points, read in either direction. */
const between = (
  knots: Knot[],
  x: number,
  from: 0 | 1,
  to: 0 | 1
) => {
  let last = knots[0];
  if (!last) return 0;
  for (const knot of knots) {
    if (x <= knot[from]) {
      const span = knot[from] - last[from];
      return span
        ? last[to] +
            ((knot[to] - last[to]) * (x - last[from])) / span
        : knot[to];
    }
    last = knot;
  }
  return last[to];
};

/**
 * `knots` stretch the days where a branch was open, so there is room to watch it.
 * `changes` lists the changes on main: "12-14:1" is one change on 14 December.
 */
const timeline = (
  dates: [string, Progress][],
  changes: string
) => {
  const knots = dates.map(([date, p]): Knot => [at(date), p]);
  const progressAt = (time: number) =>
    between(knots, time, 0, 1);
  const days = changes.split(' ').map((change): Day => {
    const [date = '', n] = change.split(':');
    const t = at(date + 'T12:00');
    return { t, n: Number(n), p: progressAt(t) };
  });
  return {
    days,
    total: days.reduce((sum, day) => sum + day.n, 0),
    progressAt,
    dateAt: (p: Progress) => between(knots, p, 1, 0),
  };
};

export type Place = {
  name: string;
  color: string;
  line: string;
  url?: string;
  /** Where the icon of the app is. */
  icon?: string;
  /** Shown next to the Live sign. */
  status?: string;
  /** What the figures say when you tap them. */
  taps: string[];
  timeline?: ReturnType<typeof timeline>;
  /** Signs on buildings: name, x, z and height. Without a height it stands on the ground. The first ones keep their place when signs make room for each other. */
  signs?: [string, number, number, number][];
};

const app = (name: string) => {
  const {
    url = '',
    description = '',
    icon,
  } = apps.find((item) => item.name === name) ?? {};
  return { name, url, icon, line: description };
};

const strideTimeline = timeline(
  [
    ['12-14T12:00', 0],
    ['12-21T12:00', 0.4],
    ['12-26T13:40', 0.74],
    ['12-26T14:46', 0.94],
  ],
  '12-14:1 12-15:1 12-20:4 12-21:2 12-26:2'
);
const hifzTimeline = timeline(
  [
    ['10-27T12:00', 0],
    ['10-30T15:39', 0.07],
    ['10-31T16:01', 0.2],
    ['11-01T09:25', 0.23],
    ['11-02T17:27', 0.36],
    ['11-27T17:23', 0.47],
    ['11-27T20:20', 0.6],
    ['11-28T09:27', 0.63],
    ['11-28T15:51', 0.76],
    ['12-21T12:00', 0.87],
  ],
  '10-27:2 10-30:2 10-31:11 11-01:11 11-02:1 11-03:1 11-04:2 11-05:1 11-10:1 11-11:2 11-13:1 11-14:14 11-15:4 11-16:1 11-19:1 11-23:1 11-27:5 11-28:12 11-29:6 12-01:1 12-02:2 12-03:4 12-04:4 12-05:2 12-06:2 12-07:5 12-08:4 12-10:4 12-11:1 12-15:1 12-16:2 12-21:6'
);
const nuvioTimeline = timeline(
  [
    ['12-18T12:00', 0],
    ['12-21T12:00', 0.76],
  ],
  '12-18:7 12-21:1'
);
const reflectitTimeline = timeline(
  [
    ['12-14T12:00', 0],
    ['12-22T09:31', 0.24],
    ['12-22T09:37', 0.46],
    ['12-23T07:41', 0.54],
    ['12-23T09:03', 0.78],
  ],
  '12-14:1 12-21:1 12-22:2 12-23:2'
);

export const WEAVLANG = 0;
export const STRIDE = 1;
export const HIFZ = 2;
export const NUVIO = 3;
export const REFLECTIT = 4;
export const NEXT = 5;
export const HOME = 6;
export const WORK = 7;

/** One entry per island, in the order of the numbers above. */
export const places: Place[] = [
  {
    ...app('Weavlang'),
    color: '#8273BB',
    status: 'Quiet. Last version 25 Dec.',
    taps: [
      'Swipe left on delete.\nPoof, whole word gone!',
      'All quiet. Come back soon!',
      'Try mixing three languages.',
    ],
  },
  {
    ...app('Stride'),
    color: '#DF9068',
    status: 'One branch is waiting for me.',
    timeline: strideTimeline,
    taps: [
      'Done! Waiting for\nBachir to try it.',
      'I can ask questions now.',
      'Lace up!',
    ],
  },
  {
    ...app('Hifz Coach'),
    color: '#3E8577',
    status: 'Quiet. Last change 21 Dec.',
    timeline: hifzTimeline,
    taps: ['Ready for today’s part?', 'A little every day.'],
  },
  {
    ...app('Nuvio'),
    color: '#E2C472',
    status: 'Quiet. Last change 21 Dec.',
    timeline: nuvioTimeline,
    taps: ['What matters this week?', 'I found you an hour.'],
  },
  {
    ...app('Reflectit'),
    color: '#8DB8D4',
    status: 'Quiet. Last change 23 Dec.',
    timeline: reflectitTimeline,
    taps: [
      'Good morning!\n100 words to go.',
      'What’s on your mind?',
    ],
  },
  {
    name: 'The next one',
    color: '#6E7D92',
    line: 'Nothing here yet. The next idea gets this island.',
    status: 'Making room',
    taps: [],
  },
  {
    name: 'Me',
    color: '#FFFFFF',
    line: 'Padel, climbing, jiu jitsu and coffee. This is where I go when the laptop is closed.',
    taps: [
      'Coffee first.',
      'Up for a game of padel?',
      'Nice to meet you!',
    ],
  },
  {
    name: 'Work',
    color: '#FFFFFF',
    line: 'Every place I’ve worked put up a building here.',
    taps: [],
    signs: [
      ['JP/Politikens Hus', 3.4, 6.2, 0],
      ['Capio & Suplient', -9, -1.4, 10.6],
      ['Maersk', -1.4, -6.6, 8.4],
      ['Consensus', -1, 0.4, 4.7],
      ['Valuer', 9.6, 2, 4.8],
      ['Cobiro', 5.8, -3.4, 5.4],
    ],
  },
];

/** Weavlang's version tags. */
export const versions = [
  ['12-11T12:53', 38],
  ['12-11T15:42', 39],
  ['12-14T10:39', 40],
  ['12-17T19:08', 41],
  ['12-17T19:13', 46],
  ['12-17T21:19', 47],
  ['12-19T12:02', 48],
  ['12-19T13:49', 49],
  ['12-19T14:04', 50],
  ['12-19T15:45', 51],
  ['12-19T16:23', 52],
  ['12-19T16:45', 53],
  ['12-19T21:39', 54],
  ['12-21T12:06', 55],
  ['12-21T18:07', 56],
  ['12-25T08:07', 57],
].map(([date, version]) => ({
  t: at(String(date)),
  name: `v0.1.${String(version)}`,
}));

/**
 * Every branch is an island of its own.
 * a: the island appears, b: it is built, c: it sets off, d: it docks.
 * No c means the branch is still open.
 * Weavlang counts in hours since 9 December, the others in progress.
 */
export type BranchData = {
  id: string;
  /** The island this branch belongs to. */
  ci: number;
  /** The branch it grew out of, if that wasn't main. */
  of?: string;
  r: number;
  /** How big the things on it are. */
  size?: number;
  seed: number;
  sea?: XZ;
  /** An angle on the shore of main (90 faces you), or a spot next to another branch. */
  dock?: number | XZ;
  a: number;
  b: number;
  c?: number;
  d?: number;
  model?:
    | 'phone'
    | 'feel'
    | 'arabic'
    | 'smallAI'
    | 'typo'
    | 'themes'
    | 'booth'
    | 'wave'
    | 'podium'
    | 'relay'
    | 'voice'
    | 'streak'
    | 'journal';
  /** Built by a small crew, inside a scaffold of this width and height. */
  crew?: { scaffold?: [number, number] };
  name: string;
  line: string;
  when: string;
  /** Number of changes. */
  n: number;
};

const life = (
  { progressAt }: ReturnType<typeof timeline>,
  start: string,
  join: string
) => {
  const a = progressAt(at(start));
  const d = progressAt(at(join));
  return { a, b: a + (d - a) * 0.62, c: a + (d - a) * 0.68, d };
};
const beforeTheStory = { a: -9, b: -8, c: -7, d: -6 };

export const branchData: BranchData[] = [
  {
    id: 'beat',
    ci: WEAVLANG,
    r: 5.8,
    size: 0.86,
    seed: 2,
    sea: [25, 6.5],
    dock: [17.3, 5.2],
    a: 20.95,
    b: 55,
    c: 55.7,
    d: 56.3,
    model: 'phone',
    crew: {},
    name: 'Beat the iPhone keyboard',
    line: 'Every tap, swipe and correction should feel at least as good as Apple’s own keyboard.',
    when: '9 to 11 Dec',
    n: 39,
  },
  {
    id: 'feel',
    ci: WEAVLANG,
    of: 'beat',
    r: 3.4,
    size: 0.86,
    seed: 1,
    sea: [6.5, -13],
    dock: [3.6, -7.3],
    a: 33.8,
    b: 36.9,
    c: 37.05,
    d: 37.6,
    model: 'feel',
    crew: { scaffold: [4.2, 5.6] },
    name: 'Key feel',
    line: 'Faster taps and swipes, and no waiting when you switch to numbers or emoji.',
    when: '10 Dec',
    n: 7,
  },
  {
    id: 'arabic',
    ci: WEAVLANG,
    of: 'beat',
    r: 3.4,
    size: 0.86,
    seed: 3,
    sea: [14.5, -2],
    dock: [8.1, -1.1],
    a: 37.1,
    b: 41.8,
    c: 41.95,
    d: 42.5,
    model: 'arabic',
    crew: { scaffold: [4.3, 4.6] },
    name: 'Arabic',
    line: 'Smart taps and autocorrect for Arabic, with everyday Levantine words.',
    when: '10 Dec',
    n: 4,
  },
  {
    id: 'ai',
    ci: WEAVLANG,
    of: 'beat',
    r: 3.4,
    size: 0.86,
    seed: 5,
    sea: [9.5, 8],
    dock: [6.2, 5.3],
    a: 41.93,
    b: 44.15,
    c: 44.3,
    d: 44.85,
    model: 'smallAI',
    crew: { scaffold: [4.6, 3.6] },
    name: 'Small AI',
    line: 'A tiny language model that runs inside the keyboard, right on the phone.',
    when: '10 Dec',
    n: 6,
  },
  {
    id: 'typo',
    ci: WEAVLANG,
    of: 'beat',
    r: 3.2,
    size: 0.86,
    seed: 4,
    sea: [-3.5, 15],
    dock: [-1.2, 8],
    a: 56.6,
    b: 60.2,
    c: 60.4,
    d: 61,
    model: 'typo',
    crew: { scaffold: [3.4, 4.6] },
    name: 'Typo fix',
    line: 'Fixes typos even when every tap landed neatly on a key.',
    when: '11 Dec',
    n: 1,
  },
  {
    id: 'themes',
    ci: WEAVLANG,
    r: 4,
    seed: 6,
    dock: 87,
    ...beforeTheStory,
    model: 'themes',
    name: 'Themes',
    line: 'Light, dark and eight pairs of colors to pick from.',
    when: '3 Dec',
    n: 1,
  },
  {
    id: 'dictate',
    ci: WEAVLANG,
    r: 4.1,
    seed: 3,
    dock: 124,
    ...beforeTheStory,
    model: 'booth',
    name: 'Dictate anywhere',
    line: 'Talk instead of typing, without leaving the app you’re in.',
    when: '3 Dec',
    n: 2,
  },
  {
    id: 'coach',
    ci: STRIDE,
    r: 5.6,
    seed: 6,
    sea: [25.5, 8],
    a: 0.745,
    b: 0.95,
    name: 'A coach that listens',
    line: 'The coach reacts to your run, asks how it’s going and listens to your answer.',
    when: '26 Dec',
    n: 1,
  },
  {
    id: 'follow',
    ci: HIFZ,
    r: 4.2,
    seed: 1,
    dock: 138,
    ...life(hifzTimeline, '10-30T15:39', '10-31T16:01'),
    model: 'wave',
    crew: { scaffold: [4.6, 4] },
    name: 'Keeps up with you',
    line: 'Follows your voice with less delay, and lets you browse verses by page.',
    when: '30 to 31 Oct',
    n: 2,
  },
  {
    id: 'badges',
    ci: HIFZ,
    r: 4.2,
    seed: 5,
    dock: 103,
    ...life(hifzTimeline, '11-01T09:25', '11-02T17:27'),
    model: 'podium',
    crew: { scaffold: [4, 3.6] },
    name: 'Milestones',
    line: 'Badges for every surah, and listening that plays on without gaps.',
    when: '1 to 2 Nov',
    n: 12,
  },
  {
    id: 'relay',
    ci: HIFZ,
    r: 4.2,
    seed: 3,
    dock: 67,
    ...life(hifzTimeline, '11-27T17:23', '11-27T20:20'),
    model: 'relay',
    crew: { scaffold: [4, 4] },
    name: 'Continue by voice',
    line: 'Your place is saved online, so you can start, pause and continue with a shortcut.',
    when: '27 Nov',
    n: 5,
  },
  {
    id: 'voice',
    ci: HIFZ,
    r: 4.4,
    seed: 2,
    dock: 31,
    ...life(hifzTimeline, '11-28T09:27', '11-28T15:51'),
    model: 'voice',
    crew: { scaffold: [4.8, 5] },
    name: 'Voice coach',
    line: 'Say “hey coach” to pause, ask a question or change your plan.',
    when: '28 Nov',
    n: 12,
  },
  {
    id: 'streak',
    ci: REFLECTIT,
    r: 4.2,
    seed: 2,
    dock: 118,
    ...life(reflectitTimeline, '12-22T09:31', '12-22T09:37'),
    model: 'streak',
    crew: { scaffold: [4.4, 3.6] },
    name: 'Streaks',
    line: 'Check in from your phone each morning and keep your streak going.',
    when: '22 Dec',
    n: 2,
  },
  {
    id: 'journal',
    ci: REFLECTIT,
    r: 4.4,
    seed: 5,
    dock: 58,
    ...life(reflectitTimeline, '12-23T07:41', '12-23T09:03'),
    model: 'journal',
    crew: { scaffold: [4.8, 4] },
    name: 'Your journal',
    line: 'Every saved page in one window with a calendar, locked with Touch ID.',
    when: '23 Dec',
    n: 1,
  },
];
