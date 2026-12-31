import { clamp, lerp } from './math';

/** A name, a sign or a speech bubble that hangs in the world. */
export type Label = {
  key: string;
  text: string;
  x: number;
  y: number;
  kind?: 'sign' | 'main' | 'say' | 'small';
  /** Lower goes first when there isn't room for all of them. */
  rank?: number;
  /** How much its place faces you. It hides when it turns away. */
  faces?: number;
  icon?: string;
  /** The colour of the small dot on a sign. */
  dot?: string;
  /** Points down at its place. */
  tail?: boolean;
  /** Hangs under its place instead of over it. */
  below?: boolean;
  front?: boolean;
  /** The island you land on. */
  land?: number;
};
type Box = { x: number; y: number; w: number; h: number };
type Tag = Box & {
  element: HTMLElement;
  look: string;
  /** How far it has moved to make room for another one. */
  push?: number;
  gone: number;
};
/** The part of the screen that labels can use. */
export type Room = {
  width: number;
  wide: boolean;
  island?: {
    /** Where the words above the island end. */
    top: number;
    /** Where the buttons, or the card of a branch, begin. */
    bottom: number;
    hasCard: boolean;
    /** How far signs may move to make room. */
    spread: number;
  };
};

const overlaps = (a: Box, b: Box) =>
  a.x < b.x + b.w + 8 &&
  a.x + a.w + 8 > b.x &&
  a.y < b.y + b.h + 9 &&
  a.y + a.h + 9 > b.y;

export const createLabels = (
  host: HTMLElement,
  land: (ci: number) => void
) => {
  const tags = new Map<string, Tag>();
  const boxes = new Map<string, Box>();

  const create = ({ land: ci, text }: Label): Tag => {
    const element = document.createElement(
      ci === undefined ? 'div' : 'button'
    );
    if (ci === undefined) {
      element.setAttribute('aria-hidden', 'true');
    } else {
      element.setAttribute('aria-label', `Land on ${text}`);
      // this is for the keyboard, a tap is handled together with the other fingers
      element.onclick = (e: MouseEvent) => {
        if (!e.detail) land(ci);
      };
    }
    element.style.opacity = '0';
    host.append(element);
    return {
      element,
      look: '',
      x: 0,
      y: 0,
      w: 0,
      h: 0,
      gone: 0,
    };
  };

  const dress = (tag: Tag, label: Label) => {
    const { text, kind = '', tail, icon, dot } = label;
    const look = [text, kind, tail, icon, !dot].join('|');
    if (tag.look === look) return;
    tag.look = look;
    const { element } = tag;
    element.textContent = text;
    element.className = [
      'tag',
      kind,
      tail ? 'tail' : '',
      kind === 'sign' && !dot ? 'plain' : '',
    ].join(' ');
    if (icon) {
      element.style.setProperty('--icon', `url(${icon})`);
      element.classList.add('icon');
    }
    tag.w = element.offsetWidth;
    tag.h = element.offsetHeight;
  };

  /** Puts every label in its place. Says if any of them reaches down to the buttons. */
  const show = (
    labels: Label[],
    { width, wide, island }: Room
  ) => {
    const taken: Box[] = [];
    let crowded = false;
    const sorted = [...labels].sort(
      (a, b) => (a.rank ?? 9) - (b.rank ?? 9)
    );
    for (const label of sorted) {
      const { key, kind, tail, faces = 1 } = label;
      const tag = tags.get(key) ?? create(label);
      tags.set(key, tag);
      dress(tag, label);
      const { w, h, element } = tag;
      const y =
        label.y - (label.below ? -6 : h + (tail ? 16 : 6));
      const low = island && y + h > island.bottom - 6;
      const margin = low && !wide ? 72 : 12;
      const box = {
        x: clamp(
          label.x - w / 2,
          margin,
          Math.max(margin, width - w - margin)
        ),
        y,
        w,
        h,
      };
      let hidden =
        faces < 0.02 ||
        label.x < -30 ||
        label.x > width + 30 ||
        (!!island &&
          y + h > island.bottom + (island.hasCard ? -4 : 58));
      const makesRoom = kind === 'sign' || kind === 'main';
      if (island && makesRoom) {
        for (let n = 0; n < 4; n++) {
          const other = taken.find((o) => overlaps(box, o));
          if (!other) break;
          box.y = tail
            ? other.y - h - 22
            : other.y + other.h + 10;
          if (Math.abs(box.y - y) > island.spread) hidden = true;
        }
      }
      // the words above the island stay readable
      const inWords =
        !!island &&
        box.y < island.top &&
        box.x < width * (wide ? 0.42 : 1);
      if (inWords && (wide || kind !== 'say')) hidden = true;
      if (makesRoom && !hidden) taken.push(box);
      if (island && !hidden && box.y + h > island.bottom - 6) {
        crowded = true;
      }
      // when signs make room for each other they glide instead of jumping
      const push = box.y - y;
      tag.push =
        tag.gone || tag.push === undefined || !boxes.has(key)
          ? push
          : lerp(tag.push, push, 0.18);
      tag.gone = 0;
      const { style } = element;
      if (label.dot) style.setProperty('--dot', label.dot);
      if (tail) {
        const dx = clamp(
          label.x - box.x - w / 2,
          -w / 2 + 16,
          w / 2 - 16
        );
        style.setProperty('--dx', `${dx.toFixed(1)}px`);
      }
      style.transform = `translate3d(${box.x.toFixed(2)}px,${(
        y + tag.push
      ).toFixed(2)}px,0)`;
      style.opacity = hidden ? '0' : '1';
      style.zIndex = kind === 'say' || label.front ? '2' : '1';
      if (label.land !== undefined) {
        element.tabIndex = hidden ? -1 : 0;
      }
      if (hidden) boxes.delete(key);
      else boxes.set(key, box);
    }
    const shown = new Set(labels.map(({ key }) => key));
    for (const [key, tag] of tags) {
      if (shown.has(key)) continue;
      tag.element.style.opacity = '0';
      boxes.delete(key);
      if (++tag.gone > 16) {
        tag.element.remove();
        tags.delete(key);
      }
    }
    return crowded;
  };

  return {
    show,
    /** Is this point on the label, or right next to it? */
    hit: (key: string, x: number, y: number) => {
      const b = boxes.get(key);
      return (
        !!b &&
        x > b.x - 8 &&
        x < b.x + b.w + 8 &&
        y > b.y - 9 &&
        y < b.y + b.h + 9
      );
    },
    clear: () => {
      tags.forEach(({ element }) => element.remove());
      tags.clear();
      boxes.clear();
    },
  };
};
