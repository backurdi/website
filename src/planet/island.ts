import {
  G,
  Land,
  type LandColors,
  Road,
  type Shore,
  THREE,
  ball,
  blob,
  box,
  bush,
  cyl,
  fuse,
  put,
  rnd,
  tree,
} from './kit';
import { type XZ } from './math';

const GRASS: LandColors = ['#79CF55', '#A6E56B', '#B98553'];
const SAND: LandColors = ['#F3DDA2', '#FFEFC4', '#C99C62'];
const FOAM: LandColors = ['#BFEFFF', '#8FDCF7', '#5FBDE8'];
const BUILDING_SITE: LandColors = [
  '#F1D793',
  '#FFEDB8',
  '#B98553',
];

/** Lists rows of the same shape, like name, x and z. */
export const rows = <T extends [unknown, ...unknown[]]>(
  ...list: T[]
) => list;

export type Item = {
  o: THREE.Object3D;
  x: number;
  z: number;
  ry: number;
  y: number;
  isTree?: boolean;
};

/** One of the eight islands, with everything that stands on it. */
export class Island {
  readonly g = new THREE.Group();
  readonly items: Item[] = [];
  readonly shore: Shore;
  private readonly grounds: (Land | Road)[] = [];

  constructor(readonly radius: number, seed: number) {
    const shore = blob(radius, seed);
    this.shore = shore;
    this.land((a) => shore(a) + 1.3, FOAM, 1.4, -1.05);
    this.land((a) => shore(a) + 0.7, SAND, undefined, -0.55);
    this.land(shore, GRASS);
  }

  private land(...shape: ConstructorParameters<typeof Land>) {
    this.ground(new Land(...shape));
  }

  road(points: XZ[], width: number) {
    this.ground(new Road(points, width, '#EAD9B8'));
  }

  private ground(o: Land | Road) {
    this.g.add(o.g);
    this.grounds.push(o);
  }

  /** Adds something whose parts still move on their own. */
  addLoose(
    o: THREE.Object3D,
    x: number,
    z: number,
    ry = 0,
    y = 0
  ) {
    const item: Item = { o, x, z, ry, y };
    this.g.add(o);
    this.items.push(item);
    return item;
  }

  add(
    o: THREE.Object3D,
    ...spot: [number, number, ...number[]]
  ) {
    return this.addLoose(fuse(o), ...spot);
  }

  /** Small ones become bushes. */
  trees(list: [x: number, z: number, size?: number][]) {
    list.forEach(([x, z, size = 1]) => {
      const o = size < 0.6 ? bush() : tree(size);
      this.add(o, x, z, rnd() * 6).isTree = true;
    });
  }

  /** Fits the island to a planet with radius R. */
  bend(R: number) {
    this.grounds.forEach((o) => o.bend(R));
    this.items.forEach((i) => put(i.o, i.x, i.z, R, i.y, i.ry));
  }
}

export const flag = () =>
  G(
    cyl(0.09, 0.11, 4.2, '#F7F2E6', 0, 0, 0, 6),
    box(1.7, 1, 0.08, '#FFD94D', 0.9, 3.05, 0),
    ball(0.18, '#FF8A5B', 0, 4.3, 0, 2)
  );

export const crane = () => {
  const yellow = '#FFC83D';
  const arm = fuse(
    G(
      box(8.5, 0.45, 0.45, yellow, 2.6, 0, 0),
      box(1.1, 1, 0.9, '#6B7391', -1.4, -0.5, 0),
      cyl(0.05, 0.05, 2.6, '#3A3F5C', 5.8, -2.6, 0, 4),
      box(0.9, 0.8, 0.9, '#FFF3DC', 5.8, -3.4, 0)
    )
  );
  arm.position.y = 8;
  const tower = fuse(
    G(
      box(1.7, 0.6, 1.7, '#6B7391'),
      box(0.7, 8, 0.7, yellow, 0, 0.4, 0),
      box(1.1, 1.1, 1.1, '#FFFFFF', 0, 7.2, 0)
    )
  );
  return Object.assign(G(tower, arm), { arm });
};

export const cloud = () =>
  fuse(
    G(
      rows(
        [0, 0, 0, 1.6],
        [1.7, -0.2, 0.3, 1.2],
        [-1.7, -0.3, 0, 1.15],
        [0.6, 0.7, -0.2, 1.1],
        [3, -0.5, 0, 0.7]
      ).map(([x, y, z, r]) => {
        const m = ball(r, '#FFFFFF', x, y, z);
        m.scale.y = 0.75;
        return m;
      })
    )
  );

/** The shore of an island where a branch is built. */
export const branchShore = (r: number, seed: number) =>
  blob(r, seed, 0.05);

export const branchIsland = (r: number, seed: number) => {
  const shore = branchShore(r, seed);
  const foam = new Land((a) => shore(a) + 0.9, FOAM, 1.4, -1.05);
  const ground = new Land(shore, BUILDING_SITE);
  foam.bend(900);
  ground.bend(900);
  const count = Math.round(r * 3.2);
  const posts = fuse(
    G(
      Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2;
        const d = shore(a) - 0.35;
        return box(
          0.26,
          0.6,
          0.26,
          i % 2 ? '#FFFFFF' : '#FF8A5B',
          Math.cos(a) * d,
          0,
          Math.sin(a) * d
        );
      })
    )
  );
  return {
    o: G(foam.g, ground.g, posts),
    top: ground.top,
    posts,
  };
};

export const bridge = (planks: number) =>
  G(
    Array.from({ length: planks }, (_, i) =>
      box(0.82, 0.18, 1.7, i % 2 ? '#B97F4B' : '#CC935B')
    )
  );

export const scaffold = (w: number, h: number) => {
  const k = G(
    rows([-1, -1], [1, -1], [1, 1], [-1, 1]).map(([a, b]) =>
      box(0.16, h, 0.16, '#E8A33D', (a * w) / 2, 0, (b * w) / 2)
    )
  );
  for (let y = 1.4; y < h; y += 1.7) {
    k.add(
      box(w + 0.3, 0.13, 0.4, '#D9B77E', 0, y, w / 2),
      box(0.4, 0.13, w + 0.3, '#D9B77E', w / 2, y, 0)
    );
  }
  return fuse(k);
};
