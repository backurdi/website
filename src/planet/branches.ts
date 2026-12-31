import {
  type BranchData,
  HIFZ,
  REFLECTIT,
  WEAVLANG,
  branchData,
} from './data';
import {
  type Island,
  branchIsland,
  bridge,
  scaffold,
} from './island';
import {
  G,
  type THREE,
  box,
  fuse,
  grow,
  isMesh,
  mat,
  pose,
  put,
  robot,
} from './kit';
import { type XZ, ez, lerp, nth, sat } from './math';
import { landmarks } from './landmarks';

// Every branch is an island that is built at sea, docks, and keeps its shape.

export type Phase =
  | 'hidden'
  | 'building'
  | 'ready'
  | 'joining'
  | 'joined';

export type Branch = Omit<BranchData, 'sea' | 'dock'> & {
  sea: XZ;
  dock: XZ;
  parent?: Branch;
  /** Where it is at this moment. */
  now: { x: number; z: number; phase: Phase; docked: number };
};

export const helper = () =>
  robot('#F08A5D', { hat: true, holds: 'hammer' });

const distance = (a: XZ, b: XZ) =>
  Math.hypot(b[0] - a[0], b[1] - a[1]);

/** The point on the way from a to b that is r away from a. */
const towards = (a: XZ, b: XZ, r: number): XZ => {
  const d = distance(a, b) || 1;
  return [
    a[0] + ((b[0] - a[0]) * r) / d,
    a[1] + ((b[1] - a[1]) * r) / d,
  ];
};

/** Lays the planks of a bridge from a to b, one after another. */
const layBridge = (
  o: THREE.Object3D,
  a: XZ,
  b: XZ,
  R: number,
  p: number
) => {
  const n = o.children.length;
  const ry = -Math.atan2(b[1] - a[1], b[0] - a[0]);
  o.children.forEach((plank, i) => {
    const u = (i + 0.5) / n;
    const on = sat(p * n, i, i + 1);
    plank.visible = on > 0.02;
    put(
      plank,
      lerp(a[0], b[0], u),
      lerp(a[1], b[1], u),
      R,
      -0.2 + 0.35 * Math.sin(u * Math.PI) - (1 - on) * 1.4,
      ry
    );
    plank.scale.x = (distance(a, b) / n / 0.82) * 0.93;
  });
};

/** A short path over a row of cream stones, so you can always see where an island came in. */
const seam = (r: number) => {
  const g = G(box(3.1, 0.1, 1.5, '#F0DDB0'));
  const n = Math.max(5, Math.round(r * 1.25));
  for (let i = 0; i < n; i++) {
    const z = (i - (n - 1) / 2) * 0.98;
    if (Math.abs(z) > 0.95) {
      g.add(box(0.42, 0.2, 0.52, '#FFF3DC', 0, 0, z));
    }
  }
  return fuse(g);
};

const locate = (
  { sea, dock, r }: BranchData,
  main: Island
): { sea: XZ; dock: XZ } => {
  if (typeof dock === 'number') {
    const a = (dock * Math.PI) / 180;
    const d = main.shore(a) + r - 1.5;
    const out = (more: number): XZ => [
      Math.cos(a) * (d + more),
      Math.sin(a) * (d + more),
    ];
    return { sea: sea ?? out(8.5), dock: out(0) };
  }
  const spot = sea ?? dock ?? [0, 0];
  return { sea: spot, dock: dock ?? spot };
};

export const createBranches = (islands: Island[]) => {
  const add = <T extends THREE.Object3D>(ci: number, o: T) => {
    nth(islands, ci).g.add(o);
    return o;
  };
  const branches: Branch[] = [];
  const parts = new Map<Branch, ReturnType<typeof build>>();
  const build = (b: Branch) => {
    const landmark = b.model && landmarks[b.model]();
    if (landmark) {
      landmark.children.forEach((o) => isMesh(o) || fuse(o));
      landmark.scale.setScalar(0.94 * (b.size ?? 1));
      add(b.ci, landmark);
    }
    const frame = b.crew?.scaffold;
    const { o, top, posts } = branchIsland(b.r, b.seed);
    return {
      o: add(b.ci, o),
      top,
      posts,
      bridge: add(b.ci, bridge(b.parent ? 9 : 14)),
      seam: add(b.ci, seam(b.r)),
      landmark,
      scaffold: frame && add(b.ci, scaffold(...frame)),
    };
  };
  for (const data of branchData) {
    const b: Branch = {
      ...data,
      ...locate(data, nth(islands, data.ci)),
      parent: branches.find((x) => x.id === data.of),
      now: { x: 0, z: 0, phase: 'hidden', docked: 0 },
    };
    branches.push(b);
    parts.set(b, build(b));
  }

  const busy = [WEAVLANG, HIFZ, REFLECTIT];
  const crews = new Map(
    busy.map((ci) => [
      ci,
      [0, 1, 2, 3].map(() => add(ci, helper())),
    ])
  );
  const confetti = new Map(
    busy.map((ci) => [
      ci,
      Array.from({ length: 44 }, (_, i) => {
        const colors = [
          '#FFD94D',
          '#FF8A5B',
          '#8FE3F2',
          '#FFFFFF',
          '#B9A4F2',
        ];
        const o = box(0.3, 0.3, 0.3, nth(colors, i % 5));
        o.castShadow = false;
        o.visible = false;
        return add(ci, o);
      }),
    ])
  );

  /** Puts the branches of an island where they are at time T, on a planet with radius R. */
  const move = (ci: number, T: number, R: number, t: number) => {
    const main = nth(islands, ci);
    const crew = crews.get(ci) ?? [];
    crew.forEach((o) => (o.visible = false));
    let nextHelper = 0;
    let party: { x: number; z: number; u: number } | undefined;

    for (const b of branches) {
      const part = parts.get(b);
      if (b.ci !== ci || !part) continue;
      const { c, d, parent, size = 1 } = b;
      const open = c === undefined || d === undefined;
      const from: XZ = parent
        ? [parent.now.x, parent.now.z]
        : [0, 0];
      // Weavlang counts in hours, the others in a share of the timeline
      const span = (d ?? b.b) - b.a;
      const k = ci ? span : 1;
      const visible = T >= b.a;
      const up = ez(sat(T, b.a, b.a + (ci ? 0.12 * span : 0.7)));
      const docked = open ? 0 : ez(sat(T, c, d));
      const built = sat(
        T,
        b.a + (ci ? 0.1 * span : b.id === 'beat' ? 12.8 : 0.35),
        b.b
      );
      const x = from[0] + lerp(b.sea[0], b.dock[0], docked);
      const z = from[1] + lerp(b.sea[1], b.dock[1], docked);
      const bump = open ? 0 : sat(T, d - 0.03 * k, d + 0.12 * k);
      const thud = -0.35 * Math.sin(bump * Math.PI);
      b.now = {
        x,
        z,
        docked,
        phase: !visible
          ? 'hidden'
          : docked >= 1
          ? 'joined'
          : docked > 0
          ? 'joining'
          : built >= 1
          ? 'ready'
          : 'building',
      };
      const { landmark } = part;
      part.o.visible = visible;
      part.bridge.visible = visible;
      part.seam.visible = visible;
      if (landmark) landmark.visible = visible && built > 0.01;
      if (part.scaffold) part.scaffold.visible = false;
      if (!visible) continue;

      const y =
        -3.8 * (1 - up) +
        0.13 * Math.sin(t * 1.4 + b.seed) * (1 - docked) * up +
        thud -
        0.03 * docked -
        (parent ? 0.02 : 0);
      put(part.o, x, z, R, y);
      part.top.material = mat(
        docked > 0.97 ? '#86D35E' : '#F1D793'
      );
      part.posts.visible = docked < 0.6;

      // the bridge reaches back to where the branch started
      const shore = parent
        ? parent.r * 0.96
        : main.shore(Math.atan2(z, x)) * 0.98;
      const reach = sat(up, 0.3, 1) * (1 - sat(docked, 0, 0.35));
      part.bridge.visible = reach > 0.01;
      if (part.bridge.visible) {
        layBridge(
          part.bridge,
          towards(from, [x, z], shore),
          towards([x, z], from, b.r * 0.95),
          R,
          reach
        );
      }
      const joined = sat(docked, 0.96, 1);
      part.seam.visible = joined > 0;
      if (joined > 0) {
        const [sx, sz] = towards(
          from,
          [x, z],
          shore - 0.55 + (parent ? 0.1 : 0)
        );
        const ry = -Math.atan2(z - from[1], x - from[0]);
        put(part.seam, sx, sz, R, 0.03 + thud, ry);
        part.seam.scale.setScalar(joined);
      }
      if (landmark && built > 0.01) {
        const [dx, dz] =
          b.id === 'beat' ? [0.95, -1.9] : [0, -0.35];
        grow(landmark, built);
        put(landmark, x + dx, z + dz, R, y + 0.02, 0.12);
      }
      if (part.scaffold) {
        const s =
          sat(built, 0, 0.12) * (1 - sat(built, 0.88, 0.98));
        part.scaffold.visible = s > 0.02;
        if (s > 0.02) {
          put(part.scaffold, x, z - 0.35, R, y);
          part.scaffold.scale.set(size, s * size, size);
        }
      }
      if (open) continue;

      // two helpers build it, and cheer when it docks
      const crewSize =
        sat(up, 0.6, 1) * (1 - sat(T, d, d + 0.3 * k));
      if (b.crew && crewSize > 0.02) {
        const working = built < 1;
        const spots: [number, number, number][] = [
          [-b.r * 0.62, 1.7, Math.PI / 2 + 0.35],
          [b.r * 0.6, 1.5, -Math.PI / 2 - 0.1],
        ];
        for (const [dx, dz, ry] of spots) {
          const o = crew[nextHelper++];
          if (!o) continue;
          const hop = working
            ? 0
            : 0.5 * Math.abs(Math.sin(t * 7 + dz));
          o.visible = true;
          put(o, x + dx, z + dz, R, y + hop, ry);
          o.scale.setScalar(1.3 * crewSize);
          pose(o, working ? 'hammer' : 'cheer', t + dz);
        }
      }
      const u = (T - d + 0.05 * k) / (ci ? 0.45 * span : 0.75);
      if (b.a > 0 && u > 0 && u < 1) party = { x, z, u };
    }

    confetti.get(ci)?.forEach((o, i) => {
      o.visible = !!party;
      if (!party) return;
      const { x, z, u } = party;
      const a = i * 2.4;
      const v = 1.6 + ((i * 37) % 10) * 0.6;
      put(
        o,
        x + Math.cos(a) * v * u * 1.6,
        z + Math.sin(a) * v * u * 1.3,
        R,
        3 + 16 * u * (0.7 + ((i * 13) % 7) * 0.07) - 18 * u * u,
        a + t * 5
      );
    });
  };

  const byId = (id: string) => {
    const b = branches.find((x) => x.id === id);
    const o = b && parts.get(b)?.o;
    if (!b || !o) throw new Error(`No branch called ${id}`);
    return { branch: b, o };
  };

  return {
    branches,
    byId,
    move,
    crews: [...crews].flatMap(([ci, list]) =>
      list.map((o) => ({ o, ci }))
    ),
    confetti: [...confetti.values()].flat(),
  };
};
