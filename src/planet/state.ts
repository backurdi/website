import type { Branch } from './branches';
import { HOME, places } from './data';
import { type Figure, THREE } from './kit';
import type { Cam } from './world';

/** How you've moved the view of an island: turned, tilted, zoomed and moved it. */
export type Look = Record<
  'turn' | 'tilt' | 'zoom' | 'x' | 'z',
  number
>;
export const straight = (): Look => ({
  turn: 0,
  tilt: 0,
  zoom: 0,
  x: 0,
  z: 0,
});

/** The planet as you first see it, tipped a little towards you. */
export const facing = new THREE.Quaternion().setFromEuler(
  new THREE.Euler((-27 * Math.PI) / 180, 0, 0)
);

/** Everything that changes while you look around. */
export const createState = () => ({
  /** "page" is the page with the planet under it, "island" is after you land. */
  mode: 'page' as 'page' | 'island',
  /** How far down the page you are, from 0 to 1. */
  place: 0,
  /** At the very bottom of the page, the planet is yours to turn. */
  free: false,
  ci: HOME,
  /** The island that faces you. */
  front: HOME,
  fly: undefined as Flight | undefined,

  /** How the planet is turned. There is no up or down in space, so your finger can take it any way round. */
  spin: facing.clone(),
  /** How fast it still turns after you let go. */
  spinSpeed: { x: 0, y: 0 },
  /** What is drawn, a hair behind your finger. That takes the small steps out of slow movements. */
  drawnSpin: facing.clone(),
  look: straight(),
  lookSpeed: { turn: 0, tilt: 0 },
  drawnLook: straight(),
  /** Glides the view of an island to here. */
  glide: undefined as Partial<Look> | undefined,

  /** Every island's place on its timeline, and where it is heading. */
  progress: places.map(() => 1),
  goal: places.map(() => 1),
  playing: false,
  /** Goes back to this point before it starts to play. */
  rewind: undefined as number | undefined,
  watching: undefined as
    | { branch: Branch; until: number }
    | undefined,
  selected: undefined as Branch | undefined,
  /** Someone you tapped. */
  jump: undefined as
    | { o: Figure; seconds: number; count: number; text: string }
    | undefined,

  cam: undefined as Cam | undefined,
  /** What the camera shows now, with the way you've turned it. */
  view: { near: 0, distance: 1, turn: 0 },
  /** Seconds since you landed. */
  since: 0,
  touched: false,
  /** Makes room for the card of a branch. */
  lift: 0,
});
export type State = ReturnType<typeof createState>;

export type Flight = { u: number; seconds: number } & (
  | { kind: 'land' }
  | { kind: 'leave'; start: Cam }
  | { kind: 'hop'; start: Cam; from: number }
);
