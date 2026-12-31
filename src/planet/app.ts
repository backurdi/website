import type { Branch } from './branches';
import { NEXT, WEAVLANG, places } from './data';
import { HALF_VIEW, canvas } from './drawing';
import { createFingers } from './fingers';
import { clamp, ez, lerp, nth, sat } from './math';
import { THREE } from './kit';
import { createLabels } from './labels';
import { createQuality } from './quality';
import { type Scroll, finder } from './scroll';
import { islandSigns, phases, planetSigns } from './signs';
import { type Flight, createState, straight } from './state';
import {
  branchesOf,
  cameraAt,
  endOf,
  growthAt,
  hourAt,
  isLive,
  laterAt,
  mixCam,
  nightAt,
  playOn,
  toProgress,
  wordsAt,
} from './story';
import { createTimeline, dragTimeline } from './timeline';
import {
  type Cam,
  RADIUS,
  directions,
  distanceFor,
  draw,
  headOnScreen,
  packIslands,
  people,
  toScreen,
} from './world';

/** The order of the arrows: home, the apps around the planet, the next one, work. */
const TOUR = [6, 0, 1, 2, 3, 5, 7, 4];
/** From how high you see the planet, in degrees. */
const ELEVATION = 8;
const ZOOM_OUT = -0.35;
const ZOOM_IN = 1.35;
const PAGE_COLOR = '#1c1917';
const SKY_COLOR = '#BDD9E5';

/** Lets go slowly past the ends, like a rubber band. */
const rubber = (v: number, a: number, b: number, k: number) =>
  v < a
    ? a - (a - v) / (1 + (a - v) * k)
    : v > b
    ? b + (v - b) / (1 + (v - b) * k)
    : v;
const LOOK_PARTS = ['turn', 'tilt', 'zoom', 'x', 'z'] as const;

/** Brings the planet to life. Returns how to stop it again. */
export const startPlanet = (
  root: HTMLElement,
  scroll: Scroll,
  signal: AbortSignal,
  onArrive: (arrived: boolean) => void
) => {
  const $ = finder(root);
  const { page } = scroll;
  const ui = {
    page: $('page'),
    grab: $('grab'),
    title: $('title'),
    status: $('status'),
    pill: $('pill'),
    state: $('state'),
    text: $('text'),
    visit: $<HTMLAnchorElement>('visit'),
    planet: $('planet'),
    nav: $('nav'),
    hint: $('hint'),
    card: $('card'),
    watch: $('watch'),
    panel: $('panel'),
    play: $('play'),
    track: $('track'),
    done: $('done'),
    thumb: $('thumb'),
    live: $('live'),
    haze: $('haze'),
  };
  const calm = matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;
  const touch = matchMedia('(hover: none)').matches;
  const s = createState();
  const quality = createQuality();
  const timeline = createTimeline(ui.track, $('marks'));
  let pose = scroll.poseAt(0);

  /** When something last happened, to rest when nothing does. */
  let busy = 0;
  const wake = () => {
    busy = performance.now();
  };
  const islandCam = () =>
    cameraAt(s.ci, nth(s.progress, s.ci), page);
  const pageCam = (): Cam => [
    0,
    0,
    distanceFor(pose.scale, page.height),
    ELEVATION,
    0,
  ];
  const radius = () => RADIUS * pose.scale;

  const setText = (element: HTMLElement, text: string) => {
    if (element.textContent !== text) element.textContent = text;
  };

  // ---------- flying

  const resetLook = () => {
    s.look = straight();
    s.drawnLook = straight();
    s.lookSpeed = { turn: 0, tilt: 0 };
  };
  const withLook = (cam: Cam): Cam => {
    const { x, z, zoom, tilt, turn } = s.drawnLook;
    return [
      cam[0] + x,
      cam[1] + z,
      cam[2] * Math.exp(-zoom),
      clamp(cam[3] + tilt, 9, 80),
      cam[4] + turn,
    ];
  };
  const takeOff = (flight: Flight) => {
    s.fly = flight;
    s.playing = false;
    s.watching = undefined;
    s.rewind = undefined;
    s.glide = undefined;
    s.spinSpeed = { x: 0, y: 0 };
    s.goal[s.ci] = 1;
  };
  const land = (ci: number) => {
    if (s.fly || (s.mode === 'island' && ci === s.ci)) return;
    select();
    const start = withLook(islandCam());
    const from = s.ci;
    s.goal[from] = 1;
    s.ci = ci;
    s.progress[ci] = 1;
    s.since = 0;
    takeOff(
      s.mode === 'island'
        ? {
            kind: 'hop',
            start,
            from,
            u: 0,
            seconds: calm ? 0.4 : 2.7,
          }
        : { kind: 'land', u: 0, seconds: calm ? 0.4 : 2.7 }
    );
    resetLook();
    s.mode = 'island';
    learned.add('land');
    showIsland();
    ui.title.focus({ preventScroll: true });
  };
  const leave = () => {
    if (s.fly || s.mode === 'page') return;
    select();
    takeOff({
      kind: 'leave',
      start: withLook(islandCam()),
      u: 0,
      seconds: calm ? 0.4 : 2.2,
    });
    // the island you leave faces you
    const { x, y, z } = nth(directions, s.ci);
    s.place = 1;
    s.spin.setFromEuler(
      new THREE.Euler(
        Math.asin(y) * 0.86 + 0.02,
        -Math.atan2(x, z),
        0
      )
    );
    s.mode = 'page';
    showIsland();
  };
  const hop = (by: number) =>
    land(
      nth(
        TOUR,
        (TOUR.indexOf(s.ci) + by + TOUR.length) % TOUR.length
      )
    );

  // ---------- hints: each one goes as soon as you've done the thing

  const learned = new Set<string>();
  const nextHint = () => {
    if (s.fly || s.mode === 'page') return '';
    if (s.selected || s.watching) return '';
    if (!learned.has('look')) {
      return touch
        ? 'Drag to look around, pinch to zoom'
        : 'Drag to look around, scroll to zoom';
    }
    if (!learned.has('tap') && branchesOf(s.ci).length) {
      return `${
        touch ? 'Tap' : 'Click'
      } an island to see what it added`;
    }
    return !learned.has('time') && s.ci < NEXT
      ? 'Drag the timeline back to see it being built'
      : '';
  };

  // ---------- the card of a branch

  const select = (b?: Branch) => {
    s.selected = b;
    if (b) learned.add('tap');
    wake();
    ui.card.hidden = !b;
    root.classList.toggle('carded', !!b);
    ui.nav.classList.toggle('off', !!b);
    showWords();
    if (!b) return;
    const { phase, x, z } = b.now;
    const joined = phase === 'joined';
    const name =
      b.of && joined ? 'Joined the branch' : phases[phase].name;
    const comma = joined || b.d === undefined ? ',' : '';
    setText($('cardstate'), `${name}${comma} ${b.when}`);
    ui.card.style.setProperty('--dot', phases[phase].color);
    setText($('cardname'), b.name);
    setText($('cardtext'), b.line);
    setText(
      $('cardcount'),
      b.n === 1 ? '1 change' : `${b.n} changes`
    );
    ui.watch.hidden = b.a <= 0;
    setText(
      ui.watch,
      b.d === undefined
        ? 'Watch it being built'
        : 'Watch it join'
    );
    const cam = islandCam();
    s.playing = false;
    s.glide = {
      zoom: page.wide ? 0.42 : b.r > 5 ? 0.5 : 0.78,
      x: x - cam[0],
      z: z - cam[1] + (page.wide ? 0 : 1.5),
    };
  };
  const deselect = () => {
    if (!s.selected) return;
    select();
    s.glide = { zoom: 0, x: 0, z: 0 };
  };
  const watch = () => {
    const b = s.selected;
    if (!b) return;
    select();
    const { ci } = s;
    const start = toProgress(ci, b.a);
    s.rewind = Math.max(0, start - 0.012);
    s.goal[ci] = s.rewind;
    s.playing = true;
    s.watching = {
      branch: b,
      until: ci
        ? endOf(b) + 0.035
        : toProgress(ci, endOf(b) + 0.9),
    };
    const cam = cameraAt(ci, start, page);
    s.glide = {
      turn: 0,
      tilt: 0,
      zoom: ci ? 0.3 : 0,
      x: ci ? (b.now.x - cam[0]) * 0.55 : 0,
      z: ci ? (b.now.z - cam[1]) * 0.55 : 0,
    };
    showWords();
  };

  // ---------- fingers

  let rawZoom = 0;
  const axis = new THREE.Vector3();
  const step = new THREE.Quaternion();
  /** Rolls the planet under your finger, in any direction and as far as you like. */
  const turnPlanet = (x: number, y: number) => {
    const angle = Math.hypot(x, y);
    if (!angle) return;
    axis.set(y / angle, x / angle, 0);
    s.spin
      .premultiply(step.setFromAxisAngle(axis, angle))
      .normalize();
  };
  const labels = createLabels($('labels'), (ci) => {
    if (s.free) land(ci);
  });

  const tapPlanet = (x: number, y: number) => {
    const named = places.findIndex((_, i) =>
      labels.hit(`island-${i}`, x, y)
    );
    if (named >= 0) {
      land(named);
      return;
    }
    const [near] = places
      .map((_, i) => {
        const { u, v, faces } = toScreen(i, 0, 0, 4);
        const d = Math.hypot(
          u * page.width - x,
          v * page.height - y
        );
        return { i, d: faces < 0.12 ? Infinity : d };
      })
      .sort((a, b) => a.d - b.d);
    if (near && near.d < 115) land(near.i);
  };
  const branchUnder = (x: number, y: number) => {
    const here = branchesOf(s.ci).filter(
      ({ now }) => now.phase !== 'hidden'
    );
    const named = here.find((b) =>
      labels.hit(`branch-${b.id}`, x, y)
    );
    if (named) return named;
    const scale =
      page.height / (2 * HALF_VIEW * s.view.distance);
    const [near] = here
      .map((b) => {
        const { u, v } = toScreen(s.ci, b.now.x, b.now.z, 1);
        const d =
          Math.hypot(
            u * page.width - x,
            (v * page.height - y) * 1.25
          ) /
          (b.r * scale);
        return { b, d };
      })
      .sort((a, b) => a.d - b.d);
    return near && near.d < 1 ? near.b : undefined;
  };
  const tapIsland = (x: number, y: number) => {
    const b = branchUnder(x, y);
    if (b) {
      select(b);
      return;
    }
    if (s.selected) {
      deselect();
      return;
    }
    const [near] = people
      .filter(({ ci, o }) => ci === s.ci && o.visible)
      .map(({ o, phone }) => {
        const { u, v } = headOnScreen(o);
        const d = Math.hypot(
          u * page.width - x,
          v * page.height - y
        );
        return { o, phone, d };
      })
      .sort((a, b) => a.d - b.d);
    if (!near || near.d > 46) return;
    const { taps } = nth(places, s.ci);
    const count = s.jump ? s.jump.count + 1 : 0;
    const line = near.phone ? 0 : (1 + count) % taps.length;
    s.jump = {
      o: near.o,
      seconds: 0,
      count,
      text: taps[line] ?? 'Hello!',
    };
  };

  const fingers = createFingers(
    [$('stage'), ui.grab, $('labels')],
    signal,
    {
      canMove: () => !s.fly,
      // at the end of the page the planet belongs to your finger, but the sky around it still scrolls
      holds: (count) =>
        s.mode === 'island' || !!s.fly || (s.free && count > 1),
      start: () => {
        s.spinSpeed = { x: 0, y: 0 };
        s.lookSpeed = { turn: 0, tilt: 0 };
        s.touched = true;
        rawZoom = s.look.zoom;
        wake();
      },
      drag: (dx, dy, speed) => {
        wake();
        if (s.mode === 'page') {
          const k = 1 / radius();
          turnPlanet(dx * k, dy * k);
          s.spinSpeed = { x: speed.x * k, y: speed.y * k };
          learned.add('spin');
          return;
        }
        const turn = page.wide ? -0.2 : -0.42;
        const tilt = -turn * 0.62;
        s.look.turn += dx * turn;
        s.look.tilt += dy * tilt;
        s.lookSpeed = {
          turn: speed.x * turn,
          tilt: speed.y * tilt,
        };
        learned.add('look');
      },
      pinch: (apart, turned, dx, dy) => {
        wake();
        rawZoom += apart;
        s.look.zoom = rubber(rawZoom, ZOOM_OUT, ZOOM_IN, 2.5);
        if (s.mode === 'page') return;
        s.look.turn += ((turned * 180) / Math.PI) * 0.9;
        const [, , distance, tilt, turn] = islandCam();
        const step =
          (distance * Math.exp(-s.look.zoom) * 2 * HALF_VIEW) /
          page.height;
        const a = ((turn + s.look.turn) * Math.PI) / 180;
        const e = ((tilt + s.look.tilt) * Math.PI) / 180;
        const right = -dx * step;
        const down = (-dy * step) / Math.max(0.35, Math.sin(e));
        s.look.x = clamp(
          s.look.x + Math.cos(a) * right + Math.sin(a) * down,
          -26,
          34
        );
        s.look.z = clamp(
          s.look.z - Math.sin(a) * right + Math.cos(a) * down,
          -24,
          24
        );
        learned.add('look');
      },
      end: (coasts) => {
        if (!coasts) {
          s.spinSpeed = { x: 0, y: 0 };
          s.lookSpeed = { turn: 0, tilt: 0 };
        }
        if (s.fly) return false;
        if (s.mode === 'page' && s.look.zoom > 0.16) {
          land(s.front);
          return true;
        }
        if (
          s.mode === 'island' &&
          s.look.zoom < ZOOM_OUT - 0.07
        ) {
          leave();
          return true;
        }
        return false;
      },
      tap: (x, y) =>
        s.mode === 'page' ? tapPlanet(x, y) : tapIsland(x, y),
      doubleTap: () => {
        if (s.mode === 'page') return;
        s.glide =
          s.look.zoom > 0.3 || Math.abs(s.look.turn) > 25
            ? straight()
            : { zoom: 0.75 };
      },
    }
  );
  for (const host of [$('stage'), ui.grab, $('labels')]) {
    host.addEventListener(
      'wheel',
      (e) => {
        // on the page a mouse wheel scrolls, and a pinch on a trackpad (that's ctrlKey) zooms
        if (s.mode === 'page' && !s.fly && !e.ctrlKey) return;
        e.preventDefault();
        if (s.fly) return;
        wake();
        s.look.zoom = clamp(
          s.look.zoom - e.deltaY * (e.ctrlKey ? 0.012 : 0.0016),
          ZOOM_OUT - 0.2,
          ZOOM_IN
        );
        if (s.mode === 'page' && s.look.zoom > 0.3) {
          land(s.front);
        } else if (
          s.mode === 'island' &&
          s.look.zoom < ZOOM_OUT - 0.15
        ) {
          leave();
        }
      },
      { signal, passive: false }
    );
  }
  // links that are still behind the planet can't be clicked through it
  ui.page.addEventListener(
    'click',
    (e) => {
      const d = Math.hypot(
        e.clientX - pose.x,
        e.clientY - pose.y
      );
      if (e.detail && d < radius()) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    { signal, capture: true }
  );

  // ---------- the timeline and the buttons

  const goTo = (p: number) => {
    s.goal[s.ci] = clamp(p);
    s.playing = false;
    s.watching = undefined;
    s.rewind = undefined;
    deselect();
    learned.add('time');
    wake();
  };
  const drag = dragTimeline(ui.track, signal, {
    canMove: () => !s.fly,
    move: goTo,
    nudge: (by) => goTo(nth(s.goal, s.ci) + by),
  });
  const play = () => {
    if (s.fly) return;
    s.watching = undefined;
    deselect();
    s.playing = !s.playing;
    if (s.playing && isLive(nth(s.goal, s.ci))) {
      s.goal[s.ci] = 0;
      s.rewind = 0;
    }
    learned.add('time');
    wake();
    showWords();
  };
  const click = (element: HTMLElement, f: () => void) =>
    element.addEventListener('click', f, { signal });
  click(ui.play, play);
  click(ui.watch, watch);
  click($('close'), deselect);
  click(ui.planet, leave);
  click($('prev'), () => hop(-1));
  click($('next'), () => hop(1));
  addEventListener(
    'keydown',
    (e) => {
      if (e.target === ui.track || s.mode === 'page' || s.fly) {
        return;
      }
      if (e.key === 'Escape') {
        if (s.selected) deselect();
        else leave();
      }
      if (e.key === 'ArrowLeft') hop(-1);
      if (e.key === 'ArrowRight') hop(1);
    },
    { signal }
  );

  // ---------- the words

  const showIsland = () => {
    const landed = s.mode === 'island';
    const place = nth(places, s.ci);
    root.classList.toggle('city', landed);
    document.documentElement.style.overflow = landed
      ? 'hidden'
      : '';
    // looked up every time, because Next puts in a new tag once the page has loaded
    const themeColor = document.querySelector<HTMLMetaElement>(
      'meta[name=theme-color]'
    );
    if (themeColor) {
      themeColor.content = landed ? SKY_COLOR : PAGE_COLOR;
    }
    ui.page.inert = landed;
    ui.planet.hidden = !landed;
    ui.nav.className = '';
    ui.panel.hidden = !landed || s.ci >= NEXT;
    ui.status.hidden = !landed || !place.status;
    setText(ui.title, landed ? place.name : '');
    ui.title.className =
      landed && place.name.length > 10 ? 'long' : '';
    if (landed) timeline.build(s.ci, place);
    showWords();
  };
  const showWords = () => {
    if (s.mode === 'page') {
      setText(ui.text, '');
      ui.visit.hidden = true;
      return;
    }
    const place = nth(places, s.ci);
    const p = nth(s.progress, s.ci);
    const live = isLive(p);
    const { state, text } = wordsAt(s.ci, place, p);
    setText(ui.state, state);
    setText(ui.text, text);
    setText(ui.pill, s.ci === NEXT ? 'Soon' : 'Live');
    ui.pill.hidden = !live;
    ui.visit.hidden = !live || !place.url;
    if (place.url) ui.visit.href = place.url;

    ui.done.style.width = `${p * 100}%`;
    ui.thumb.style.left = `${p * 100}%`;
    ui.thumb.hidden = live;
    ui.live.classList.toggle('on', live);
    ui.play.classList.toggle('on', s.playing);
    ui.play.setAttribute(
      'aria-label',
      s.playing ? 'Pause' : 'Play the story'
    );
    ui.track.setAttribute(
      'aria-valuenow',
      String(Math.round(p * 100))
    );
    ui.track.setAttribute(
      'aria-valuetext',
      live ? 'Live' : state
    );
    timeline.update(p, s.selected);
  };

  // ---------- every frame

  /** Where the page is, the planet is. Any softness here feels like the page lags behind your finger. */
  const followPage = () => {
    let to =
      s.mode === 'page' && !s.fly ? scroll.placeAt(scrollY) : 1;
    if (calm) to = to > 0.9 ? 1 : 0;
    if (to !== s.place) scrolledAt = time;
    s.place = to;
    pose = scroll.poseAt(to);
    canvas.style.opacity = pose.light.toFixed(3);
    const free = s.mode === 'page' && !s.fly && s.place > 0.98;
    if (free !== s.free) {
      s.free = free;
      root.classList.toggle('world', free);
      onArrive(free || s.mode === 'island' || !!s.fly);
      if (!free) s.spinSpeed = { x: 0, y: 0 };
    }
  };

  /** Carries on after you let go, and glides to where a button sends you. */
  const coast = (dt: number, ease: (k: number) => number) => {
    if (fingers.areDown()) {
      s.glide = undefined;
    } else if (s.mode === 'page' && !s.fly) {
      const slower = Math.exp(-dt * 3.2);
      turnPlanet(s.spinSpeed.x * dt, s.spinSpeed.y * dt);
      s.spinSpeed.x *= slower;
      s.spinSpeed.y *= slower;
      s.look.zoom *= 1 - ease(8);
    } else if (!s.fly) {
      const { look, lookSpeed } = s;
      const slower = Math.exp(-dt * 3.2);
      look.turn += lookSpeed.turn * dt;
      look.tilt += lookSpeed.tilt * dt;
      lookSpeed.turn *= slower;
      lookSpeed.tilt *= slower;
      look.zoom +=
        (clamp(look.zoom, ZOOM_OUT, ZOOM_IN) - look.zoom) *
        ease(9);
    }
    if (s.glide) {
      let left = 0;
      for (const part of LOOK_PARTS) {
        const to = s.glide[part];
        if (to === undefined) continue;
        const d = to - s.look[part];
        s.look[part] += d * ease(9);
        left = Math.max(
          left,
          Math.abs(d) / (part === 'zoom' ? 1 : 40)
        );
      }
      if (left < 0.004) s.glide = undefined;
    }
    if (s.mode === 'island') {
      const elevation = islandCam()[3];
      s.look.tilt = clamp(
        s.look.tilt,
        12 - elevation,
        76 - elevation
      );
    }

    // what is drawn follows a hair later
    s.drawnSpin.slerp(s.spin, calm || s.fly ? 1 : ease(26));
    const g = calm ? 1 : ease(26);
    for (const part of LOOK_PARTS) {
      s.drawnLook[part] +=
        (s.look[part] - s.drawnLook[part]) * g;
    }
  };
  /** Far away there are no clouds around the planet yet. */
  const cloudiness = () =>
    s.mode === 'page' && !s.fly ? ez((s.place - 0.7) / 0.3) : 1;

  const moveTimeline = (
    dt: number,
    ease: (k: number) => number
  ) => {
    const { ci, watching } = s;
    if (!s.fly) {
      s.progress = s.progress.map((p, i) =>
        i === ci ? p : nth(s.goal, i)
      );
    }
    if (s.playing && !s.fly) {
      if (s.rewind !== undefined) {
        const left = nth(s.progress, ci) - s.rewind;
        if (Math.abs(left) < 0.004) s.rewind = undefined;
      } else {
        const p = playOn(ci, nth(s.goal, ci), dt);
        s.goal[ci] = p;
        s.progress[ci] = p;
        if (p >= 1) s.playing = false;
        if (watching && p >= watching.until) {
          s.playing = false;
          s.watching = undefined;
          select(watching.branch);
        }
      }
    }
    const p = nth(s.progress, ci);
    const goal = nth(s.goal, ci);
    const k = s.rewind === undefined ? 15 : 5;
    s.progress[ci] =
      Math.abs(goal - p) < 0.0006
        ? goal
        : p + (goal - p) * ease(k);
  };

  /** Where the camera is now. `near` is 0 for the whole planet and 1 on an island. */
  const moveCamera = (
    dt: number,
    ease: (k: number) => number
  ) => {
    const { fly, ci } = s;
    const far = pageCam();
    if (s.mode === 'page') {
      far[2] *= Math.exp(-s.drawnLook.zoom * 0.8);
    }
    const here = { from: ci, to: ci, between: 0 };
    if (!fly) {
      const near = s.mode === 'island' ? 1 : 0;
      if (!near) {
        s.cam = far;
        return { ...here, near, cam: far };
      }
      const cam = islandCam();
      s.cam = s.cam
        ? mixCam(s.cam, cam, ease(drag.isDragging() ? 9 : 14))
        : cam;
      return { ...here, near, cam: withLook(s.cam) };
    }
    fly.u = Math.min(1, fly.u + dt / fly.seconds);
    const u = ez(fly.u);
    /** Zooms evenly, so the planet doesn't rush at you at the end. */
    const between = (a: Cam, b: Cam): Cam => {
      const [x, z, , elevation, turn] = mixCam(a, b, u);
      const distance = a[2] * (b[2] / a[2]) ** u;
      return [x, z, distance, elevation, turn];
    };
    let flight = here;
    let near = u;
    let cam: Cam;
    if (fly.kind === 'land') {
      cam = between(far, islandCam());
    } else if (fly.kind === 'leave') {
      near = 1 - u;
      cam = between(fly.start, far);
    } else {
      const high = Math.sin(fly.u * Math.PI) ** 2;
      flight = { from: fly.from, to: ci, between: u };
      near = 1 - 0.62 * high;
      cam = mixCam(fly.start, islandCam(), u);
      cam[2] *= 1 + high * (page.wide ? 1.25 : 0.95);
    }
    s.cam = cam;
    if (fly.u >= 1) {
      s.fly = undefined;
      if (fly.kind === 'leave') resetLook();
      wake();
      showWords();
    }
    return { ...flight, near, cam };
  };

  /** The island that faces you, with a small lead for the one that already does. */
  const findFront = () => {
    const scores = directions.map((direction, i) => {
      const { y, z } = axis
        .copy(direction)
        .applyQuaternion(s.drawnSpin);
      return z * 0.97 + y * 0.24 + (i === s.front ? 0.03 : 0);
    });
    s.front = scores.indexOf(Math.max(...scores));
  };

  let grabbed = '';
  /** The round area your finger can take hold of lies exactly over the planet. */
  const placeGrab = () => {
    if (!s.free) return;
    const r = radius() * 1.13 * Math.exp(s.drawnLook.zoom * 0.8);
    const spot = `${r.toFixed()} ${pose.x.toFixed()} ${pose.y.toFixed()}`;
    if (spot === grabbed) return;
    grabbed = spot;
    Object.assign(ui.grab.style, {
      width: `${2 * r}px`,
      height: `${2 * r}px`,
      left: `${pose.x - r}px`,
      top: `${pose.y - r}px`,
    });
  };

  const showSigns = () => {
    const { selected } = s;
    const landed = s.mode === 'island';
    if (!landed) {
      labels.show(
        s.free && !s.fly ? planetSigns(s, page, pose) : [],
        page
      );
      return;
    }
    const words = selected
      ? ui.status
      : ui.visit.hidden
      ? ui.text
      : ui.visit;
    // on a phone on its side there is no room for the arrows
    const lowest = [ui.card, ui.nav, ui.panel].find(
      (element) => element.offsetHeight
    );
    const bottom = lowest?.offsetTop ?? page.height;
    const crowded = labels.show(
      s.fly ? [] : islandSigns(s, page),
      {
        ...page,
        island: {
          top: words.offsetTop + words.offsetHeight,
          bottom,
          hasCard: !!selected,
          spread: nth(places, s.ci).signs ? 110 : 46,
        },
      }
    );
    ui.hint.style.opacity = crowded ? '0' : '1';
  };

  /** Drawing in 3D is most of the work. So while you scroll, the last picture of the planet just grows,
      and a new one is only made before you can see that it isn't sharp. */
  let picture = { scale: 0, x: 0, y: 0, time: 0 };
  const growPicture = () => {
    if (s.free || s.fly || s.mode === 'island') return false;
    const k = pose.scale / picture.scale;
    const { scale, x } = picture;
    const whole =
      RADIUS * scale * 1.35 < Math.min(x, page.width - x);
    if (k > 1.08 || k < (whole ? 0.85 : 1)) return false;
    // when you stop, it moves again. The smaller it is, the less you can see of that
    const pause =
      0.1 * (1 - sat(pose.scale, 0, scroll.poseAt(1).scale));
    const scrolling = time - scrolledAt < 0.15;
    if (!scrolling && time - picture.time > pause) return false;
    canvas.style.transform = `translate(${
      pose.x - picture.x * k
    }px,${pose.y - picture.y * k}px) scale(${k})`;
    return true;
  };

  let time = 0;
  let scrolledAt = -1;
  let drew = false;
  let shown = '';
  let dark = false;
  const frame = (dt: number) => {
    const ease = (k: number) => 1 - Math.exp(-dt * k);
    time += dt;
    followPage();
    coast(dt, ease);
    moveTimeline(dt, ease);
    const { near, cam, ...flight } = moveCamera(dt, ease);
    if (s.mode === 'page' && !s.fly) findFront();
    s.view = { near, distance: cam[2], turn: cam[4] };
    s.since += s.fly ? 0 : dt;
    if (s.jump) {
      s.jump.seconds += dt;
      if (s.jump.seconds > 2.7) s.jump = undefined;
    }
    root.classList.toggle('air', !!s.fly && near < 0.72);

    const { height, wide } = page;
    const low = height < 560;
    const landedX = wide ? (low ? 0.14 : 0.07) : 0;
    const landedY =
      (wide
        ? low
          ? -0.1
          : -0.012
        : height < 620
        ? 0.05
        : 0.02) -
      (height - innerHeight) / 2 / height;
    const lift = s.selected
      ? ((wide ? 20 : 120) + ui.card.offsetTop) / 2 / height -
        0.47 -
        landedY
      : 0;
    s.lift = lerp(s.lift, lift, ease(8));

    const p = nth(s.progress, WEAVLANG);
    // it's always a bit dark in space
    const night = Math.max(
      0.3 * (1 - sat(near, 0.1, 0.6)),
      s.ci === WEAVLANG && near > 0.5 ? nightAt(p) : 0
    );
    const drifts = !calm && !(s.touched && s.mode === 'island');
    const turn = drifts ? 2.5 * Math.sin(time * 0.33) * near : 0;
    const { jump } = s;
    const hop =
      jump && jump.seconds < 0.7
        ? 2.2 *
          Math.abs(Math.sin((jump.seconds / 0.35) * Math.PI)) *
          (1 - jump.seconds / 0.9)
        : 0;
    drew = !growPicture();
    if (drew) {
      picture = {
        scale: pose.scale,
        x: pose.x,
        y: pose.y,
        time,
      };
      canvas.style.transform = '';
      draw({
        ...flight,
        near,
        cam: [cam[0], cam[1], cam[2], cam[3], cam[4] + turn],
        spin: s.drawnSpin,
        hour: hourAt(p),
        later: laterAt(p),
        live: isLive(p),
        night,
        t: time,
        shift: [
          lerp(pose.x / page.width - 0.5, landedX, ez(near)),
          lerp(pose.y / height - 0.5, landedY, ez(near)) +
            s.lift,
        ],
        cloudLift: wide ? 0 : -10,
        highClouds: cloudiness(),
        progress: s.progress,
        growth: places.map((place, i) =>
          growthAt(place, nth(s.progress, i))
        ),
        jump: jump && { o: jump.o, y: hop },
      });
    }

    if (night > 0.58 !== dark) {
      dark = !dark;
      root.classList.toggle('night', dark);
    }
    // sky behind the words, once you zoom in and buildings get behind them
    const haze =
      near < 1
        ? 0
        : sat(
            s.look.zoom + Math.max(0, s.look.tilt) / 40,
            0.12,
            0.5
          );
    ui.haze.style.opacity = haze.toFixed(2);
    placeGrab();
    const now = `${nth(s.progress, s.ci)} ${String(s.playing)}`;
    if (now !== shown) {
      shown = now;
      showWords();
    }
    showSigns();
    setText(ui.hint, nextHint());
  };

  let request = 0;
  let before = 0;
  let skip = false;
  const tick = (now: number) => {
    request = requestAnimationFrame(tick);
    if (document.hidden) return;
    // every frame while anything is going on. Only after ten quiet seconds does it slow down, to save battery
    const active = !!s.fly || s.playing || now - busy < 10000;
    skip = !active && !skip;
    if (skip) return;
    const gap = now - before;
    before = now;
    // the gap says how long the last picture took, if there was one
    if (active && drew && quality.watch(gap)) picture.scale = 0;
    frame(Math.min(0.05, gap / 1000));
  };

  let fitted = '';
  const fit = () => {
    scroll.measure();
    const size = `${page.width} ${page.height}`;
    if (size === fitted) return;
    fitted = size;
    quality.fit(page.width, page.height);
    picture.scale = 0;
    s.cam = undefined;
    if (s.mode === 'island') {
      timeline.build(s.ci, nth(places, s.ci));
      showWords();
    }
    wake();
  };

  $('stage').append(canvas);
  fit();
  s.place = scroll.placeAt(scrollY);
  showIsland();
  frame(0.001);
  setTimeout(() => {
    if (!signal.aborted) packIslands();
  }, 60);
  addEventListener('resize', fit, { signal });
  addEventListener('orientationchange', fit, { signal });
  addEventListener('scroll', wake, { signal, passive: true });
  void document.fonts.ready.then(() => {
    if (!signal.aborted) scroll.measure();
  });
  request = requestAnimationFrame(tick);

  signal.addEventListener('abort', () => {
    cancelAnimationFrame(request);
    labels.clear();
    canvas.remove();
    document.documentElement.style.overflow = '';
    ui.page.inert = false;
    root.classList.remove(
      'world',
      'city',
      'air',
      'carded',
      'night'
    );
  });
};
