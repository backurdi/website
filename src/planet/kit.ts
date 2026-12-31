import * as THREE from 'three';
export { THREE };

import { type XZ, back, clamp, ez, nth, smooth } from './math';

// Small building blocks: shapes, materials, figures, and ground that follows the planet's curve.

export const V = (x: number, y: number, z: number) =>
  new THREE.Vector3(x, y, z);
let sd = 7;
/** The same random numbers every time, so the world always looks the same. */
export const rnd = () => {
  sd = (sd * 16807) % 2147483647;
  return sd / 2147483647;
};
// Three tones of light that melt into each other, so a wall never blinks from one tone to the next while the planet turns.
export const tones = new THREE.DataTexture(
  new Uint8Array(
    Array.from(
      { length: 128 },
      (_, i) =>
        120 +
        70 * smooth(i / 127, 0.24, 0.42) +
        65 * smooth(i / 127, 0.58, 0.76)
    ).flatMap((v) => [v, v, v, 255])
  ),
  128,
  1
);
tones.minFilter = THREE.LinearFilter;
tones.magFilter = THREE.LinearFilter;
tones.needsUpdate = true;
/** What a part does after dark: nothing, light up like a window, or glow in its own colour. */
type Glow = 0 | 1 | 2;
const mats: Record<string, THREE.MeshToonMaterial> = {};
export const glow: THREE.MeshToonMaterial[] = [];
export const mat = (c: string, em: Glow = 0) => {
  const key = `${c}|${em}`;
  const known = mats[key];
  if (known) return known;
  const m = new THREE.MeshToonMaterial({
    color: c,
    gradientMap: tones,
  });
  if (em) {
    m.emissive = new THREE.Color(em === 2 ? c : '#FFC95C');
    m.emissiveIntensity = 0;
    m.userData.k = em;
    glow.push(m);
  }
  mats[key] = m;
  return m;
};
// Three shared materials: plain, warm windows, and parts that glow in their own colour.
const shared = [0, 1, 2].map((e) => {
  const m = new THREE.MeshToonMaterial({
    vertexColors: true,
    gradientMap: tones,
  });
  if (e) {
    m.emissive = new THREE.Color(
      e === 2 ? '#FFFFFF' : '#FFC95C'
    );
    m.emissiveIntensity = 0;
    m.userData.k = e;
    glow.push(m);
    if (e === 2) {
      m.onBeforeCompile = (s) => {
        s.fragmentShader = s.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          'totalEmissiveRadiance*=vColor.rgb;'
        );
      };
      m.customProgramCacheKey = () => 'glow2';
    }
  }
  return m;
});
type ToonMesh = THREE.Mesh<
  THREE.BufferGeometry,
  THREE.MeshToonMaterial | THREE.MeshBasicMaterial
>;
export const isMesh = (o: THREE.Object3D): o is ToonMesh =>
  o instanceof THREE.Mesh;

const join = (lists: ArrayLike<number>[]) => {
  const all = new Float32Array(
    lists.reduce((sum, list) => sum + list.length, 0)
  );
  let i = 0;
  for (const list of lists) {
    all.set(list, i);
    i += list.length;
  }
  return new THREE.BufferAttribute(all, 3);
};
/** Bakes every still part inside a group into as few meshes as possible. */
export function fuse<T extends THREE.Object3D>(o: T): T {
  const bins = new Map<
    ToonMesh['material'],
    [ToonMesh, THREE.Matrix4][]
  >();
  const keep: [ToonMesh, THREE.Matrix4][] = [];
  const walk = (n: THREE.Object3D, parent: THREE.Matrix4) => {
    n.updateMatrix();
    const k = parent.clone().multiply(n.matrix);
    if (isMesh(n)) {
      if (n.material.map) {
        keep.push([n, k]);
      } else {
        const material =
          n.material instanceof THREE.MeshToonMaterial
            ? nth(shared, Number(n.material.userData.k ?? 0))
            : n.material;
        const bin = bins.get(material) ?? [];
        bin.push([n, k]);
        bins.set(material, bin);
      }
    }
    [...n.children].forEach((c) => walk(c, k));
  };
  [...o.children].forEach((c) => walk(c, new THREE.Matrix4()));
  o.clear();
  for (const [material, list] of bins) {
    const positions: ArrayLike<number>[] = [];
    const normals: ArrayLike<number>[] = [];
    const colors: ArrayLike<number>[] = [];
    for (const [n, m] of list) {
      const q = n.geometry.index
        ? n.geometry.toNonIndexed()
        : n.geometry.clone();
      q.applyMatrix4(m);
      const position = q.getAttribute('position');
      positions.push(position.array);
      normals.push(q.getAttribute('normal').array);
      const { r, g, b } = n.material.color;
      const color = new Float32Array(position.count * 3);
      for (let i = 0; i < color.length; i += 3) {
        color.set([r, g, b], i);
      }
      colors.push(color);
    }
    const q = new THREE.BufferGeometry();
    q.setAttribute('position', join(positions));
    q.setAttribute('normal', join(normals));
    q.setAttribute('color', join(colors));
    const x = new THREE.Mesh(q, material);
    x.castShadow = true;
    x.receiveShadow = true;
    o.add(x);
  }
  for (const [n, m] of keep) {
    m.decompose(n.position, n.quaternion, n.scale);
    o.add(n);
  }
  return o;
}
export const mesh = (
  geo: THREE.BufferGeometry,
  c: string,
  em?: Glow
) => {
  const m = new THREE.Mesh(geo, mat(c, em));
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
};
const place = <T extends THREE.Object3D>(
  o: T,
  x: number,
  y: number,
  z: number
) => {
  o.position.set(x, y, z);
  return o;
};
export const box = (
  w: number,
  h: number,
  d: number,
  c: string,
  x = 0,
  y = 0,
  z = 0,
  em?: Glow
) =>
  place(
    mesh(new THREE.BoxGeometry(w, h, d), c, em),
    x,
    y + h / 2,
    z
  );
export const cyl = (
  a: number,
  b: number,
  h: number,
  c: string,
  x = 0,
  y = 0,
  z = 0,
  n = 14,
  em?: Glow
) =>
  place(
    mesh(new THREE.CylinderGeometry(a, b, h, n), c, em),
    x,
    y + h / 2,
    z
  );
export const ball = (
  r: number,
  c: string,
  x = 0,
  y = 0,
  z = 0,
  d = 1,
  em?: Glow
) => {
  const m = mesh(
    d > 1
      ? new THREE.SphereGeometry(r, 14, 10)
      : new THREE.IcosahedronGeometry(r, 1),
    c,
    em
  );
  return place(m, x, y, z);
};
type Part = THREE.Object3D | undefined;
export const G = (...parts: (Part | Part[])[]) => {
  const o = new THREE.Group();
  parts.flat().forEach((a) => a && o.add(a));
  return o;
};
// keycap: a tapered block with a paler dished top
export const cap = (
  w: number,
  h: number,
  d: number,
  c: string,
  top: string,
  x = 0,
  y = 0,
  z = 0
) => {
  const geo = new THREE.CylinderGeometry(
    0.5 * Math.SQRT1_2 * 1.66,
    0.5 * Math.SQRT2,
    1,
    4,
    1
  );
  geo.rotateY(Math.PI / 4);
  const m = mesh(geo, c);
  m.scale.set(w, h, d);
  const t = box(
    w * 0.7,
    h * 0.1 + 0.04,
    d * 0.7,
    top,
    0,
    h / 2 - 0.02,
    0
  );
  const o = G(m, t);
  o.position.set(x, y + h / 2, z);
  return o;
};
const ARABIC = /[؀-ۿ]/;
/** A letter drawn with the pixel font. */
export const glyph = (s: string, c = '#4B3A8C', size = 1) => {
  const k = document.createElement('canvas');
  k.width = 128;
  k.height = 128;
  const x = k.getContext('2d');
  if (x) {
    x.scale(4, 4);
    x.fillStyle = c;
    x.font = ARABIC.test(s)
      ? "bold 25px 'Geeza Pro',sans-serif"
      : "30px 'Jersey 25'";
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(s, 16, ARABIC.test(s) ? 12 : 17);
  }
  const t = new THREE.CanvasTexture(k);
  t.anisotropy = 4;
  t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.MeshToonMaterial({
      map: t,
      gradientMap: tones,
      transparent: true,
      alphaTest: 0.4,
    })
  );
  m.receiveShadow = true;
  return m;
};
/** Lays a letter flat on top of something, at height y. */
export const lay = (
  o: THREE.Group,
  ...[letter, color, size, y]: [string, string, number, number]
) => {
  const m = glyph(letter, color, size);
  m.rotation.x = -Math.PI / 2;
  m.position.y = y;
  return o.add(m);
};
/** A window. */
export const win = (
  x: number,
  y: number,
  z: number,
  ry = 0,
  w = 0.42,
  h = 0.5
) => {
  const b = box(w, h, 0.08, '#5B4B8A', 0, 0, 0, 1);
  b.position.set(x, y, z);
  b.rotation.y = ry;
  return b;
};
export const house = (
  w: number,
  h: number,
  d: number,
  c: string,
  roof: string,
  top: string
) => {
  const k = G(
    box(w, h, d, c),
    cap(w * 1.12, 0.9, d * 1.12, roof, top, 0, h, 0),
    box(0.55, 0.9, 0.1, '#4A2F3D', -w * 0.2, 0, d / 2)
  );
  for (let f = 0; f < Math.max(1, Math.floor(h / 1.3)); f++) {
    k.add(win(w * 0.22, 0.75 + f * 1.2, d / 2 + 0.02));
    if (f) {
      k.add(win(-w * 0.22, 0.75 + f * 1.2, d / 2 + 0.02));
    }
    k.add(win(w / 2 + 0.02, 0.75 + f * 1.2, 0, Math.PI / 2));
  }
  return k;
};
export const tree = (s = 1, c = '#3FA24B') => {
  const k = G(
    cyl(0.16, 0.22, 0.9, '#7A4B2E', 0, 0, 0, 6),
    ball(0.95, c, 0, 1.6, 0),
    ball(0.65, '#66C355', 0.18, 2.35, 0.1)
  );
  k.scale.setScalar(s);
  return k;
};
export const bush = (c = '#4FB04F') =>
  G(
    ball(0.5, c, 0, 0.25, 0),
    ball(0.38, '#74CC5C', 0.45, 0.2, 0.15)
  );
/** A figure whose head, arms and legs can move. */
export type Figure = THREE.Group & {
  limbs: Record<
    'head' | 'leftArm' | 'rightArm' | 'leftLeg' | 'rightLeg',
    THREE.Object3D
  >;
};
export const isFigure = (o: THREE.Object3D): o is Figure =>
  'limbs' in o;

/** Shares one mesh between the still parts of each limb, and puts the figure together. */
export const figure = (
  body: THREE.Object3D,
  limbs: Figure['limbs'],
  size: number,
  extra?: THREE.Object3D
): Figure => {
  const o = G(body, ...Object.values(limbs), extra);
  o.scale.setScalar(size);
  return Object.assign(o, { limbs });
};

type RobotOptions = {
  size?: number;
  hat?: boolean;
  holds?: 'hammer' | 'plan' | 'phone';
};
export const robot = (
  c: string,
  { size = 1, hat, holds }: RobotOptions = {}
) => {
  const eyes = [-0.24, 0.24].map((x) =>
    place(
      new THREE.Mesh(
        new THREE.BoxGeometry(0.17, 0.27, 0.06),
        new THREE.MeshBasicMaterial({ color: '#7FF3FF' })
      ),
      x,
      0.505,
      0.52
    )
  );
  const head = G(
    box(1.3, 1, 0.95, c),
    box(1.04, 0.68, 0.08, '#1D2140', 0, 0.16, 0.47),
    eyes,
    box(0.16, 0.36, 0.36, '#F4EBDD', -0.7, 0.3, 0),
    box(0.16, 0.36, 0.36, '#F4EBDD', 0.7, 0.3, 0)
  );
  head.position.y = 1.3;
  if (hat) {
    head.add(
      cyl(0.5, 0.72, 0.36, '#FFC83D', 0, 0.98, 0, 10),
      cyl(0.86, 0.86, 0.09, '#FFC83D', 0, 0.96, 0.06, 10)
    );
  } else {
    head.add(
      cyl(0.04, 0.04, 0.4, '#8C8FA8', 0, 1, 0, 5),
      ball(0.14, '#FF7A59', 0, 1.48, 0, 2)
    );
  }
  const arm = (side: number) =>
    place(
      G(
        box(0.24, 0.72, 0.26, c, 0, -0.66, 0),
        box(0.3, 0.26, 0.32, '#F4EBDD', 0, -0.82, 0)
      ),
      side * 0.6,
      1.22,
      0
    );
  const leftArm = arm(-1);
  const rightArm = arm(1);
  let plan: THREE.Group | undefined;
  if (holds === 'hammer') {
    const hammer = G(
      cyl(0.06, 0.06, 0.95, '#8A5A3A', 0, 0, 0, 6),
      box(0.6, 0.34, 0.34, '#A9B0C4', 0, 0.85, 0)
    );
    hammer.rotation.x = Math.PI / 2;
    hammer.position.set(0, -0.7, 0.05);
    rightArm.add(hammer);
  }
  if (holds === 'plan') {
    const paper = box(
      1.15,
      0.72,
      0.05,
      '#3E7BE0',
      0,
      0.74,
      0.62
    );
    const line = box(0.7, 0.05, 0.06, '#DDEBFF', 0, 1.02, 0.66);
    paper.rotation.x = -0.45;
    line.rotation.x = -0.45;
    plan = fuse(G(paper, line));
  }
  if (holds === 'phone') {
    rightArm.add(
      box(0.34, 0.55, 0.08, '#22264A', 0, -1.12, 0.12),
      box(0.26, 0.42, 0.03, '#9CF0FF', 0, -1.06, 0.18)
    );
  }
  return figure(
    box(0.92, 0.85, 0.66, c, 0, 0.42, 0),
    {
      head: fuse(head),
      leftArm: fuse(leftArm),
      rightArm: fuse(rightArm),
      leftLeg: box(0.3, 0.44, 0.34, '#4C5173', -0.23, 0, 0),
      rightLeg: box(0.3, 0.44, 0.34, '#4C5173', 0.23, 0, 0),
    },
    size,
    plan
  );
};

export type Move =
  | 'stand'
  | 'hammer'
  | 'plan'
  | 'walk'
  | 'wave'
  | 'cheer'
  | 'phone';
/** Puts a figure in the pose for this moment (t is in seconds). */
export const pose = (o: Figure, move: Move, t: number) => {
  const { head, leftArm, rightArm, leftLeg, rightLeg } = o.limbs;
  head.rotation.set(0, 0, 0);
  head.position.y =
    Number((head.userData.y ??= head.position.y)) +
    0.04 * Math.sin(t * 5);
  leftLeg.rotation.x = 0;
  rightLeg.rotation.x = 0;
  leftArm.rotation.set(0, 0, 0);
  rightArm.rotation.set(0, 0, 0);
  switch (move) {
    case 'hammer': {
      const s = (t * 2.1) % 1;
      const q = s < 0.6 ? ez(s / 0.6) : 1 - ez((s - 0.6) / 0.2);
      rightArm.rotation.x = -0.5 - 1.9 * q;
      leftArm.rotation.x = -0.5;
      head.rotation.x = 0.12 * (1 - q);
      break;
    }
    case 'plan':
      leftArm.rotation.x = -1;
      rightArm.rotation.x = -1;
      head.rotation.x = 0.16;
      head.rotation.y = 0.25 * Math.sin(t * 1.3);
      break;
    case 'walk': {
      const a = Math.sin(t * 11) * 0.7;
      leftLeg.rotation.x = a;
      rightLeg.rotation.x = -a;
      leftArm.rotation.x = -a;
      rightArm.rotation.x = a;
      break;
    }
    case 'wave':
      rightArm.rotation.z = 2.5 + 0.35 * Math.sin(t * 9);
      head.rotation.z = 0.08 * Math.sin(t * 4);
      break;
    case 'cheer':
      rightArm.rotation.z = 2.7 + 0.2 * Math.sin(t * 12);
      leftArm.rotation.z = -2.7 - 0.2 * Math.sin(t * 12);
      break;
    case 'phone':
      rightArm.rotation.x = -1.9;
      head.rotation.y = -0.2;
      leftArm.rotation.z = -2.6 - 0.3 * Math.sin(t * 7);
      break;
  }
};

/** The outline of an island: how far the shore is in every direction. */
export type Shore = (angle: number) => number;
export const blob =
  (r: number, seed = 1, w = 0.08): Shore =>
  (a) =>
    r *
    (1 +
      w * Math.sin(a * 3 + seed) +
      w * 0.7 * Math.sin(a * 5 + seed * 2.3));

const RINGS = 12;
const STEPS = 48;
/** How far out (a share of the shore, plus some), and how high. */
type Ring = [share: number, plus: number, height: number];
export type LandColors = [
  top: string,
  edge: string,
  side: string
];
const positions = (o: THREE.Mesh, count: number) => {
  const p = new THREE.BufferAttribute(
    new Float32Array(count * 3),
    3
  );
  o.geometry.setAttribute('position', p);
  return p;
};
const refresh = (o: THREE.Mesh, p: THREE.BufferAttribute) => {
  p.needsUpdate = true;
  o.geometry.computeVertexNormals();
  o.geometry.computeBoundingSphere();
};

/** A piece of ground that follows the curve of the planet. */
export class Land {
  g = new THREE.Group();
  private parts: {
    mesh: THREE.Mesh;
    p: THREE.BufferAttribute;
    rings: Ring[];
  }[];
  readonly top: THREE.Mesh;

  constructor(
    private shore: Shore,
    [top, edge, side]: LandColors,
    depth = 2.4,
    height = 0
  ) {
    const part = (color: string, rings: Ring[]) => {
      const o = mesh(new THREE.BufferGeometry(), color);
      const index: number[] = [];
      for (let i = 0; i < rings.length - 1; i++) {
        for (let j = 0; j < STEPS; j++) {
          const a = i * (STEPS + 1) + j;
          const b = a + STEPS + 1;
          index.push(a, b + 1, b, a, a + 1, b + 1);
        }
      }
      o.geometry.setIndex(index);
      this.g.add(o);
      return {
        mesh: o,
        p: positions(o, rings.length * (STEPS + 1)),
        rings,
      };
    };
    const ground = part(
      top,
      Array.from({ length: RINGS + 1 }, (_, i) => [
        i / RINGS,
        0,
        height,
      ])
    );
    this.top = ground.mesh;
    this.top.castShadow = false;
    this.parts = [
      ground,
      part(side, [
        [1, 0.04, -0.5],
        [1, -0.15, -1.2],
        [0.97, -0.4, -depth],
      ]),
      part(edge, [
        [1, 0, height],
        [1, 0.05, -0.55],
      ]),
    ];
  }

  bend(R: number) {
    for (const { mesh: o, p, rings } of this.parts) {
      let k = 0;
      for (const [share, plus, height] of rings) {
        for (let j = 0; j <= STEPS; j++) {
          const a = (j / STEPS) * Math.PI * 2;
          const q = (this.shore(a) * share + plus) / R;
          const h = R + height;
          p.setXYZ(
            k++,
            Math.sin(q) * Math.cos(a) * h,
            Math.cos(q) * h - R,
            Math.sin(q) * Math.sin(a) * h
          );
        }
      }
      refresh(o, p);
    }
  }
}

/** A road through a few points on an island. */
export class Road {
  g: THREE.Mesh;
  private curve: THREE.CatmullRomCurve3;
  private p: THREE.BufferAttribute;

  constructor(
    points: XZ[],
    private width: number,
    color: string,
    private height = 0.06,
    private steps = 40
  ) {
    this.curve = new THREE.CatmullRomCurve3(
      points.map(([x, z]) => V(x, 0, z))
    );
    this.g = mesh(new THREE.BufferGeometry(), color);
    this.g.castShadow = false;
    const index: number[] = [];
    for (let i = 0; i < steps; i++) {
      const a = i * 2;
      index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    this.g.geometry.setIndex(index);
    this.p = positions(this.g, (steps + 1) * 2);
  }

  bend(R: number) {
    for (let i = 0; i <= this.steps; i++) {
      const q = this.curve.getPoint(i / this.steps);
      const t = this.curve.getTangent(i / this.steps);
      [-0.5, 0.5].forEach((side, k) => {
        const v = onPlanet(
          q.x - t.z * side * this.width,
          q.z + t.x * side * this.width,
          this.height,
          R
        );
        this.p.setXYZ(i * 2 + k, v.x, v.y, v.z);
      });
    }
    refresh(this.g, this.p);
  }
}

/** Where a spot on an island is, on a planet with radius R. */
export const onPlanet = (
  x: number,
  z: number,
  y: number,
  R: number
) => {
  const r = Math.hypot(x, z) || 1e-6;
  const q = r / R;
  const h = R + y;
  return V(
    ((Math.sin(q) * x) / r) * h,
    Math.cos(q) * h - R,
    ((Math.sin(q) * z) / r) * h
  );
};

const UP = V(0, 1, 0);
const tilt = new THREE.Quaternion();
const spin = new THREE.Quaternion();
/** Stands something on an island, at height y and turned by ry. */
export const put = (
  o: THREE.Object3D,
  x: number,
  z: number,
  R: number,
  y = 0,
  ry = 0
) => {
  const v = onPlanet(x, z, y, R);
  o.position.copy(v);
  tilt.setFromUnitVectors(
    UP,
    v.clone().add(V(0, R, 0)).normalize()
  );
  spin.setFromAxisAngle(UP, ry);
  o.quaternion.copy(tilt).multiply(spin);
};

const start = new WeakMap<
  THREE.Object3D,
  { y: number; scale: THREE.Vector3 }
>();
/** Pops the parts of a building in, one after another. */
export const grow = (o: THREE.Object3D, p: number) => {
  o.children.forEach((c, i) => {
    const from = start.get(c) ?? {
      y: c.position.y,
      scale: c.scale.clone(),
    };
    start.set(c, from);
    const q = clamp(p * (o.children.length + 1) - i);
    c.visible = q > 0.01;
    c.scale
      .copy(from.scale)
      .multiplyScalar(clamp(back(q), 0.01, 1.12));
    c.position.y = from.y + (1 - ez(q)) * 2.6;
  });
};
