import type { Phase } from './branches';
import { STRIDE, WEAVLANG, places } from './data';
import { type XZ, clamp, ez, lerp, nth, sat } from './math';
import type { Label } from './labels';
import type { PlanetPose } from './scroll';
import type { State } from './state';
import {
  branchesOf,
  hourAt,
  isLive,
  toTime,
  versionAt,
} from './story';
import { headOnScreen, lowShore, toScreen } from './world';

const GOLD = '#F0D281';
const GREEN = '#9BD67C';
export const phases: Record<
  Phase,
  { name: string; color: string }
> = {
  hidden: { name: 'Joined main', color: GREEN },
  building: { name: 'Being built', color: GOLD },
  ready: { name: 'Ready to try', color: '#FFFFFF' },
  joining: { name: 'Joining main', color: GREEN },
  joined: { name: 'Joined main', color: GREEN },
};
/** How high the roofs are, for signs that stand on top. */
const ROOFS: Record<string, number> = {
  beat: 7,
  feel: 5.3,
  arabic: 5.1,
  ai: 4.6,
  typo: 4.4,
};

type Screen = { width: number; height: number };

/** The names around the planet. */
export const planetSigns = (
  { front }: State,
  { width, height }: Screen,
  pose: PlanetPose
): Label[] =>
  places.flatMap(({ name, color, icon }, i) => {
    const { u, v, faces } = lowShore(i, 12.5);
    if (faces <= 0.16) return [];
    // names sit on the near shore and lean away from the middle, so the buildings stay free
    const push = 1.19;
    const center = pose.x / width;
    const middle = pose.y / height;
    const labels: Label[] = [
      {
        key: `island-${i}`,
        text: name,
        x: (center + (u - center) * push) * width,
        y: (middle + (v - middle) * push) * height + 26,
        dot: color,
        icon,
        front: i === front,
        land: i,
      },
    ];
    if (i === STRIDE && front === STRIDE && faces > 0.5) {
      const at = toScreen(STRIDE, 25.5, 8, 7);
      labels.push({
        key: 'open',
        text: '1 branch open',
        x: at.u * width,
        y: at.v * height,
        kind: 'small',
      });
    }
    return labels;
  });

/** The signs and speech bubbles on the island you're on. */
export const islandSigns = (
  state: State,
  { width, height }: Screen
): Label[] => {
  const { ci, selected, jump } = state;
  const p = nth(state.progress, ci);
  const live = isLive(p);
  const place = nth(places, ci);
  const labels: Label[] = [];
  const tag = (
    key: string,
    text: string,
    [x, z]: XZ,
    y: number,
    more: Partial<Label> = {}
  ) => {
    const { u, v, faces } = toScreen(ci, x, z, y);
    labels.push({
      key,
      text,
      x: u * width,
      y: v * height,
      faces,
      ...more,
    });
  };
  const say = (key: string, text: string, at: XZ, y: number) => {
    if (!jump)
      tag(key, text, at, y, { kind: 'say', tail: true });
  };
  const version = (name: string, at: XZ) =>
    tag('version', name, at, 5.6, {
      kind: 'small',
      tail: true,
    });

  if (place.url) {
    const at: XZ =
      ci === WEAVLANG
        ? [-2.6, 9.6]
        : ci === STRIDE
        ? [-6, 12.6]
        : [3.4, 8.6];
    tag('main', 'main', at, 0, { kind: 'main' });
  }

  const time = toTime(ci, p);
  const turn = (state.view.turn * Math.PI) / 180;
  for (const b of branchesOf(ci)) {
    const { x, z, phase } = b.now;
    if (phase === 'hidden' || time < b.a + (ci ? 0.01 : 0.5)) {
      continue;
    }
    const fresh =
      b.d !== undefined && time < b.d + (ci ? 0.04 : 1);
    const close =
      state.look.zoom > 0.28 ||
      (!!selected &&
        (selected.of === b.of || selected.id === b.of));
    if (b.of && phase === 'joined' && !fresh && !close) continue;
    // parts of a branch have their sign on the roof, the others on the shore that faces you
    const roof = !!b.of || (close && b.id === 'beat');
    const at: XZ = b.of
      ? [x, z - 0.3]
      : roof
      ? [x + 0.95, z - 1.9]
      : [
          x + Math.sin(turn) * b.r * 0.72,
          z + Math.cos(turn) * b.r * 0.72,
        ];
    tag(
      `branch-${b.id}`,
      b.name.length > 17
        ? b.name.replace(/^(\S+ \S+) /, '$1\n')
        : b.name,
      at,
      roof ? ROOFS[b.id] ?? 5 : 0.2,
      {
        kind: 'sign',
        below: !roof,
        tail: roof,
        dot: phases[phase].color,
        rank:
          selected === b
            ? 0
            : phase !== 'joined'
            ? 1
            : b.of
            ? 3
            : 2,
      }
    );
  }
  place.signs?.forEach(([name, x, z, y], i) =>
    tag(`sign-${i}`, name, [x, z], y, {
      kind: 'sign',
      tail: y > 0,
      below: y === 0,
      rank: i,
    })
  );
  if (jump && jump.seconds < 2.6) {
    const { u, v } = headOnScreen(jump.o);
    labels.push({
      key: `jump-${jump.count}`,
      text: jump.text,
      x: u * width,
      y: v * height - 26,
      kind: 'say',
      tail: true,
    });
  }

  if (ci === STRIDE && p > 0.96 && !selected) {
    say('waiting', nth(place.taps, 0), [28.4, 9.6], 5);
  }
  if (ci !== WEAVLANG) return labels;

  const later = versionAt(p);
  const hour = hourAt(p);
  if (live && state.since < 5 && !selected) {
    say('tip', nth(place.taps, 0), [-9.6, 7], 5.4);
  }
  if (later) version(later, [8.3, 7.6]);
  if (hour > 12.4 && hour < 16) {
    say(
      'idea',
      'Could a small AI live\nin the keyboard?',
      [-4.6, 10.4],
      3.6
    );
  }
  if (hour > 20.45 && hour < 21.5) {
    const u = (ez(sat(hour, 20.4, 22.7)) * 5) / 3.2;
    say(
      'on-it',
      'On it!',
      [
        lerp(-7, 13, clamp(u, 0, 2)),
        lerp(8.6, 5, clamp(u, 0, 2)),
      ],
      4.6
    );
  }
  if (hour > 55.6 && hour < 56.2) {
    const u = ez(sat(hour, 55.7, 56.25));
    say(
      'dock',
      'It all fits. Let’s dock!',
      [lerp(24.8, 17.1, u), lerp(7.7, 6.4, u)],
      5.6
    );
  }
  if (hour > 56.4 && hour < 58.4) version('v0.1.37', [15, 5]);
  return labels;
};
