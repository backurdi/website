import type { Branch } from './branches';
import { type Place, WEAVLANG } from './data';
import { clamp } from './math';
import {
  branchesOf,
  endOf,
  shortDate,
  toProgress,
} from './story';

type Mark = {
  element: HTMLElement;
  start: number;
  end: number;
  branch?: Branch;
};

const WEAVLANG_DATES: [string, number][] = [
  ['9 Dec', 0],
  ['11 Dec', 0.4],
  ['17 Dec', 0.74],
  ['10 Dec', 0.1],
  ['25 Dec', 0.9],
];

const datesOf = (
  ci: number,
  { timeline }: Place
): [string, number][] => {
  if (ci === WEAVLANG) return WEAVLANG_DATES;
  const days = timeline?.days ?? [];
  const middle = Math.round((days.length - 2) / 2) + 1;
  return [0, days.length - 1, middle].flatMap((i) => {
    const day = days[i];
    return day ? [[shortDate(day.t), day.p]] : [];
  });
};

/** The bars and dates on an island's timeline. */
export const createTimeline = (
  track: HTMLElement,
  host: HTMLElement
) => {
  let marks: Mark[] = [];

  const build = (ci: number, place: Place) => {
    host.replaceChildren();
    marks = [];
    const width = track.clientWidth || 280;
    const bar = (
      start: number,
      end: number,
      top: number,
      height: number,
      branch?: Branch
    ) => {
      const element = document.createElement('i');
      Object.assign(element.style, {
        left: `${start * width}px`,
        width: `${Math.max(3, (end - start) * width - 2)}px`,
        top: `${top}px`,
        height: `${height}px`,
      });
      host.append(element);
      marks.push({ element, start, end, branch });
    };
    for (const b of branchesOf(ci)) {
      if (b.a <= 0) continue;
      bar(
        toProgress(ci, b.a),
        toProgress(ci, endOf(b)),
        b.of ? 28 : ci ? 10 : 14,
        8,
        b
      );
    }
    const days = place.timeline?.days ?? [];
    const most = Math.max(...days.map(({ n }) => n));
    const thin = clamp(width / 70, 3, 8);
    for (const { n, p } of days) {
      const height =
        5 + Math.round((18 * Math.sqrt(n / most)) / 3) * 3;
      bar(p, p + (thin + 2) / width, 48 - height, height);
    }

    // dates only where there is room for them
    const taken: [number, number][] = [];
    for (const [text, p] of datesOf(ci, place)) {
      const element = document.createElement('span');
      element.textContent = text;
      host.append(element);
      const w = element.offsetWidth;
      const x = Math.min(p * width, width - 40 - w);
      if (
        x < p * width - 34 ||
        taken.some(([a, b]) => x < b + 8 && x + w > a - 8)
      ) {
        element.remove();
        continue;
      }
      element.style.left = `${x}px`;
      taken.push([x, x + w]);
    }
  };

  const update = (p: number, selected?: Branch) => {
    for (const { element, start, end, branch } of marks) {
      const open = branch && branch.d === undefined;
      const state =
        p < start + 0.001
          ? ''
          : !branch
          ? 'past'
          : p <= end || open
          ? 'now'
          : 'in';
      element.className =
        branch && branch === selected ? `${state} sel` : state;
    }
  };

  return { build, update };
};

/** Lets you drag along the timeline, or move with the arrow keys. */
export const dragTimeline = (
  track: HTMLElement,
  signal: AbortSignal,
  {
    canMove,
    move,
    nudge,
  }: {
    canMove: () => boolean;
    move: (p: number) => void;
    nudge: (by: number) => void;
  }
) => {
  let dragging = false;
  const follow = (e: PointerEvent) => {
    const { left, width } = track.getBoundingClientRect();
    const p = (e.clientX - left) / width;
    // easy to reach the end with a thumb
    move(p > 0.965 ? 1 : clamp(p));
  };
  const on = <K extends keyof HTMLElementEventMap>(
    name: K,
    f: (e: HTMLElementEventMap[K]) => void
  ) => track.addEventListener(name, f, { signal });
  on('pointerdown', (e) => {
    if (!canMove()) return;
    track.setPointerCapture(e.pointerId);
    dragging = true;
    follow(e);
  });
  on('pointermove', (e) => dragging && follow(e));
  const stop = () => (dragging = false);
  on('pointerup', stop);
  on('pointercancel', stop);
  const steps: Partial<Record<string, number>> = {
    ArrowLeft: -0.02,
    ArrowDown: -0.02,
    ArrowRight: 0.02,
    ArrowUp: 0.02,
    Home: -2,
    End: 2,
  };
  on('keydown', (e) => {
    const by = steps[e.key];
    if (!by) return;
    e.preventDefault();
    nudge(by);
  });
  return { isDragging: () => dragging };
};
