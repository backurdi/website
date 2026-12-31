import { createBranches, helper } from './branches';
import * as cities from './cities';
import {
  HIFZ,
  HOME,
  NEXT,
  NUVIO,
  REFLECTIT,
  STRIDE,
  WEAVLANG,
} from './data';
import {
  HALF_VIEW,
  aim,
  camera,
  light,
  paint,
  scene,
} from './drawing';
import { type Island, cloud, crane, flag } from './island';
import {
  type Figure,
  G,
  THREE,
  V,
  box,
  cyl,
  fuse,
  grow,
  mesh,
  onPlanet,
  pose,
  put,
  rnd,
  robot,
  tones,
} from './kit';
import {
  type XZ,
  back,
  ez,
  lerp,
  nth,
  sat,
  smooth,
} from './math';
import { bubbleHouse } from './landmarks';
import { bendPacked, pack, sway } from './packed';
import { home, work } from './places';
import { createSea } from './water';

/** How big the planet is while you see all of it. */
export const RADIUS = 37;
/** ...and while you stand on it: flatter, so there is room to look around. */
const LANDED_RADIUS = 105;

// Where each island sits: [latitude, longitude]. Leave open sea between them, also around their branches. Home faces you when you arrive, with two apps below it.
// Going around: home, Weavlang, Stride, Hifz Coach, Nuvio, next, work, Reflectit.
const SPOTS = [
  [-26, 42],
  [32, 91],
  [-35, 160],
  [45, 180],
  [-26, -42],
  [-5, 218],
  [26, 0],
  [26, -90],
].map(([lat = 0, lon = 0]) => ({
  lat: (lat * Math.PI) / 180,
  lon: (lon * Math.PI) / 180,
}));
/** The direction of each island, seen from the middle of the planet. */
export const directions = SPOTS.map(({ lat, lon }) =>
  V(
    Math.cos(lat) * Math.sin(lon),
    Math.sin(lat),
    Math.cos(lat) * Math.cos(lon)
  )
);
const turns = SPOTS.map(({ lat, lon }) =>
  new THREE.Quaternion()
    .setFromAxisAngle(V(0, 1, 0), lon)
    .multiply(
      new THREE.Quaternion().setFromAxisAngle(
        V(1, 0, 0),
        Math.PI / 2 - lat
      )
    )
);
/** Turns the planet so that this island is on top. */
const turnsBack = turns.map((q) => q.clone().invert());

const planet = new THREE.Group();
scene.add(planet);
const { sea, update: updateSea } = createSea();
planet.add(sea);

const weavlang = cities.weavlang();
const stride = cities.stride();
const next = cities.next();
const me = home();
const islands: Island[] = [
  weavlang.c,
  stride.c,
  cities.hifz(),
  cities.nuvio(),
  cities.reflectit(),
  next.c,
  me.c,
  work(),
];
islands.forEach((island, i) => {
  island.g.quaternion.copy(nth(turns, i));
  planet.add(island.g);
});
weavlang.keys.forEach((key, i) => sway.set(key, 101 + i));

const { branches, byId, move, crews, confetti } =
  createBranches(islands);
export { branches };
const beat = byId('beat').branch;
const coach = byId('coach');

const add = <T extends THREE.Object3D>(ci: number, o: T) => {
  nth(islands, ci).g.add(o);
  return o;
};

// ---------- grass and flowers

const pixel = new THREE.BoxGeometry(1, 1, 1);
const paper = new THREE.MeshToonMaterial({ gradientMap: tones });
const gardens = islands.map((island) => {
  const reach = island.radius * 0.9;
  const sets = [70, 26, 26].map((count, i) => {
    const m = new THREE.InstancedMesh(pixel, paper, count);
    m.receiveShadow = true;
    m.castShadow = i > 0;
    m.frustumCulled = false;
    island.g.add(m);
    return m;
  });
  const plants: ((R: number) => void)[] = [];
  const dummy = new THREE.Object3D();
  const plant = (
    set: number,
    i: number,
    [x, z]: XZ,
    y: number,
    ry: number,
    size: [number, number, number],
    color: string
  ) => {
    const m = nth(sets, set);
    m.setColorAt(i, new THREE.Color(color));
    plants.push((R) => {
      put(dummy, x, z, R, y, ry);
      dummy.scale.set(...size);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    });
  };
  const spot = (share: () => number): XZ => {
    const a = rnd() * 6.28;
    const d = share() * reach;
    return [Math.cos(a) * d, Math.sin(a) * d];
  };
  for (let i = 0; i < 70; i++) {
    plant(
      0,
      i,
      spot(() => Math.sqrt(rnd())),
      0.025,
      rnd() * 3,
      [0.5 + rnd() * 1.1, 0.05, 0.35 + rnd() * 0.7],
      i % 3 ? '#6CC24A' : '#9BE065'
    );
  }
  const petals = ['#FFFFFF', '#FFD94D', '#FF9FA8', '#B9A4F2'];
  for (let i = 0; i < 26; i++) {
    const at = spot(() => 0.55 + 0.45 * rnd());
    const ry = rnd() * 3;
    const petal = nth(petals, i % 4);
    plant(1, i, at, 0.17, ry, [0.09, 0.34, 0.09], '#3F8F3A');
    plant(2, i, at, 0.42, ry, [0.3, 0.2, 0.3], petal);
  }
  return (R: number) => {
    plants.forEach((place) => place(R));
    sets.forEach((m) => (m.instanceMatrix.needsUpdate = true));
  };
});

// ---------- clouds and boats

/** Clouds behind the island you're on. */
const clouds = (
  [
    [8, -40, 14, 1.3],
    [34, -34, 13, 1.5],
    [56, -8, 13, 1.4],
    [46, 30, 12, 1.2],
    [12, 48, 14, 1.5],
    [-26, 40, 13, 1.3],
    [-46, 14, 12, 1.4],
    [-38, -26, 14, 1.2],
  ] as const
).map(([x, z, y, size]) => {
  const o = cloud();
  scene.add(o);
  return { o, x, z, y, size };
});
/** Clouds around the whole planet. */
const highClouds = [
  V(0.35, 1.3, 0.6),
  V(-0.75, 1.2, 0.2),
  V(0.1, -1.2, 0.55),
  V(-0.5, -1.3, -0.4),
  V(0.3, 1.25, -0.7),
].map((direction) => {
  const o = cloud();
  planet.add(o);
  return { o, direction: direction.normalize() };
});

const boat = (color: string) => {
  const sail = mesh(
    new THREE.ExtrudeGeometry(
      new THREE.Shape([
        new THREE.Vector2(0, 0),
        new THREE.Vector2(1.7, 0),
        new THREE.Vector2(0, 2.7),
      ]),
      { depth: 0.08, bevelEnabled: false }
    ),
    color
  );
  sail.position.set(0.12, 1.2, 0);
  return fuse(
    G(
      box(2.6, 0.7, 1.2, '#B5713F'),
      box(2.9, 0.2, 1.4, '#F7F2E6', 0, 0.6, 0),
      cyl(0.07, 0.07, 3.4, '#7A4B2E', 0, 0.6, 0, 5),
      sail
    )
  );
};
const boats = (
  [
    [WEAVLANG, -21, 13, '#FFFFFF', 0.4],
    [WEAVLANG, 2, 25, '#FFD94D', -0.3],
    [WEAVLANG, 20, -17, '#FF9FA8', 0.2],
    [STRIDE, -20, 12, '#FFFFFF', 0.3],
    [STRIDE, 6, 24, '#8FE3F2', -0.2],
    [HIFZ, 14, 14, '#FFD94D', 0.4],
    [REFLECTIT, -13, 14, '#FFFFFF', 0],
  ] as const
).map(([ci, x, z, color, ry]) => ({
  o: add(ci, boat(color)),
  x,
  z,
  ry,
}));

// ---------- Weavlang

const tallCrane = add(WEAVLANG, crane());
const lead = add(
  WEAVLANG,
  robot('#F08A5D', { holds: 'plan', size: 1.45, hat: true })
);
const guide = add(WEAVLANG, robot('#8E6FE0', { size: 1.75 }));
const resting = [0, 1, 2].map(() =>
  add(WEAVLANG, robot('#F08A5D', { size: 1.35 }))
);
const builders = [0, 1, 2].map(() => add(WEAVLANG, helper()));
const flags = [0, 1].map(() => {
  const o = flag();
  return { o: add(WEAVLANG, o), cloth: nth(o.children, 1) };
});
/** Houses that were built right on main, after the big branch had joined. */
const laterHouses = (
  [
    [-0.7, 10, '#8E6FE0', '#B9A4F2', 'é'],
    [3.4, 9.7, '#FFF3DC', '#FFFFFF', ''],
    [-11.9, -6, '#8E6FE0', '#B9A4F2', ''],
    [11, -5.2, '#FFF3DC', '#FFFFFF', ''],
  ] as const
).map(([x, z, color, top, letter]) => ({
  o: add(WEAVLANG, cities.keycapHouse(color, top, letter)),
  x,
  z,
}));

const LEAD_PATH: XZ[] = [
  [-7, 8.6],
  [-2, 7.2],
  [6, 5.9],
  [13.4, 4.8],
  [18.4, 5.6],
  [24, 9.4],
];
const facing = (a: XZ, b: XZ) =>
  Math.atan2(b[0] - a[0], b[1] - a[1]);

/** hour: hours since 9 December. later: the weeks after that, from 0 to 1. */
const moveWeavlang = (
  { hour, later, live, t }: View,
  R: number,
  packed: boolean
) => {
  move(WEAVLANG, hour, R, t);
  const { x, z, docked } = beat.now;
  const bob =
    0.13 * Math.sin(t * 1.4 + beat.seed) * (1 - docked);

  tallCrane.visible = hour >= beat.a && docked < 0.4;
  if (tallCrane.visible) {
    const rise = ez(sat(hour, 21, 21.9));
    const y = bob - 3.6 * (1 - rise);
    put(tallCrane, x - 3.6, z - 3.2, R, y, 0.4);
    tallCrane.arm.rotation.y = 0.7 * Math.sin(t * 0.7);
    tallCrane.scale.setScalar(
      0.62 * (1 - sat(docked, 0.1, 0.4)) * rise + 0.001
    );
  }

  // the lead walks from the post box over the bridge to the new island
  lead.visible = hour > 19.5 && later < 0.02 && !live;
  const cheers = (hour > 55.7 && hour < 56.9) || hour > 60.9;
  let spot: XZ = [x - 1, z + 2.9];
  let y = bob;
  let ry = 0.2;
  let walks = false;
  if (hour < 22.9) {
    const u = ez(sat(hour, 20.4, 22.7)) * 5;
    const i = Math.min(4, Math.floor(u));
    const a = nth(LEAD_PATH, i);
    const b = nth(LEAD_PATH, i + 1);
    spot = [lerp(a[0], b[0], u - i), lerp(a[1], b[1], u - i)];
    walks = u > 0 && u < 5;
    if (walks) ry = facing(a, b);
    y = (walks && i === 3 ? 0.35 : 0) + (hour > 22.7 ? bob : 0);
  }
  if (cheers) y += 0.6 * Math.abs(Math.sin(t * 7));
  put(lead, ...spot, R, y, ry);
  pose(lead, cheers ? 'cheer' : walks ? 'walk' : 'plan', t);

  put(guide, -9.6, 7, R, 0, 0.45);
  pose(guide, hour < 13.6 || live ? 'wave' : 'stand', t);

  const joined = beat.d ?? 0;
  const raised = [
    sat(hour, joined, joined + 0.2),
    sat(later, 0.05, 0.12),
  ];
  const flagSpots: XZ[] = [
    [x - 3.6, z - 0.6],
    [8.3, 7.6],
  ];
  flags.forEach(({ o, cloth }, i) => {
    const p = nth(raised, i);
    o.visible = p > 0.01;
    put(o, ...nth(flagSpots, i), R, (1 - back(p)) * 3, -0.35);
    cloth.rotation.y = 0.18 * Math.sin(t * 4 + i);
    o.scale.setScalar(Math.max(0.01, p) * 1.05);
  });

  laterHouses.forEach((house, i) => {
    const p = sat(later, i * 0.22 + 0.04, i * 0.22 + 0.3);
    house.o.visible = p > 0.01;
    if (!house.o.visible) return;
    grow(house.o, p);
    put(house.o, house.x, house.z, R, 0, 0.15 - i * 0.1);
    house.o.scale.setScalar(0.86);
  });
  const site = nth(
    laterHouses,
    Math.min(3, Math.floor(later / 0.22))
  );
  const around: XZ[] = [
    [-2.3, 1.2],
    [2.3, 1.2],
    [0.6, 2.6],
  ];
  builders.forEach((o, i) => {
    const a = nth(around, i);
    o.visible = later > 0.01 && later < 0.985 && !live;
    put(
      o,
      site.x + a[0],
      site.z + a[1],
      R,
      0,
      facing(a, [0, 0])
    );
    pose(o, 'hammer', t + i * 0.31);
    o.scale.setScalar(1.3);
  });

  const seats: [number, number, number, number][] = [
    [x - 1.4, z + 2.7, -0.05, 0.1],
    [x + 2.2, z + 2.3, -0.05, -0.25],
    [-3.6, 7.6, 0, 0.2],
  ];
  resting.forEach((o, i) => {
    const [sx, sz, sy, turn] = nth(seats, i);
    o.visible = live;
    put(o, sx, sz, R, sy, turn);
    pose(o, i < 2 ? 'stand' : 'wave', t + i);
  });
  if (!packed) {
    weavlang.keys.forEach((key, i) => {
      const press = Math.sin(t * 3.1 + i * 2.399);
      key.position.y = 1.56 - 0.2 * smooth(press, 0.9, 0.99);
    });
  }
};

// ---------- Stride: one branch is open, so its gate stays shut until it has been tried

const bubble = add(STRIDE, fuse(bubbleHouse()));
const caller = add(
  STRIDE,
  robot('#F08A5D', { holds: 'phone', size: 1.5, hat: true })
);
const helpers = [0, 1].map(() =>
  add(STRIDE, robot('#F08A5D', { size: 1.25 }))
);
sway.set(bubble, coach.branch.seed);
sway.set(coach.o, coach.branch.seed);
const gate = add(
  STRIDE,
  G(
    box(0.4, 1.7, 0.4, '#F7F2E6', 0, 0, -1.1),
    box(0.3, 0.32, 3.2, '#FFFFFF', 0, 1.2, 0.4),
    box(0.33, 0.34, 0.6, '#E5484D', 0, 1.19, -0.3),
    box(0.33, 0.34, 0.6, '#E5484D', 0, 1.19, 0.9)
  )
);
const strideFlag = add(STRIDE, flag());

const moveStride = (
  p: number,
  growth: number,
  R: number,
  t: number
) => {
  move(STRIDE, p, R, t);
  const { a, b, seed, now } = coach.branch;
  const { x, z } = now;
  const up = ez(sat(p, a, 0.8));
  const y =
    0.13 * Math.sin(t * 1.4 + seed) * up - 3.8 * (1 - up);
  const done = p > b;
  const built = sat(p, 0.8, 0.94);
  bubble.visible = built > 0.01;
  bubble.scale.y = Math.max(0.01, back(built));
  put(bubble, x - 1.5, z - 1.6, R, y, -0.05);
  caller.visible = up > 0.01;
  put(caller, x + 2.9, z + 1.6, R, y, -0.15);
  pose(caller, done ? 'phone' : 'plan', t);
  helpers.forEach((o, i) => {
    o.visible = up > 0.01;
    if (i) put(o, x + 0.3, z + 3.5, R, y, 0);
    else put(o, x - 2.4, z + 2.7, R, y, 0.25);
    pose(o, done ? 'stand' : 'hammer', t + i);
  });
  gate.visible = done;
  strideFlag.visible = done;
  put(gate, 14.6, 4.9, R, 0.05, 0.1);
  put(strideFlag, 11.6, 7, R, 0, -0.3);
  nth(strideFlag.children, 1).rotation.y =
    0.18 * Math.sin(t * 4);
  stride.runners.forEach((o, i) => {
    const q = -(t * 0.55 + i * 0.8);
    const rx = 5.2 + i * 0.4;
    const rz = 3.15 + i * 0.4;
    o.visible = growth > 0.16;
    put(
      o,
      -2.5 + Math.cos(q) * rx,
      0.2 + Math.sin(q) * rz,
      R,
      0.2,
      Math.atan2(Math.sin(q) * rx, -Math.cos(q) * rz)
    );
    pose(o, 'walk', t + i * 0.2);
  });
};

// ---------- everyone else

const guides = (
  [
    [HIFZ, '#3FB79F', -3.6, 7],
    [NUVIO, '#F2C230', -4.4, 7.2],
    [REFLECTIT, '#5AAEEA', -4.6, 7],
  ] as const
).map(([ci, color, x, z]) => ({
  o: add(ci, robot(color, { size: 1.7 })),
  ci,
  x,
  z,
}));

/** Everyone you can tap. */
export const people: {
  o: Figure;
  ci: number;
  phone?: boolean;
}[] = [
  { o: guide, ci: WEAVLANG },
  { o: lead, ci: WEAVLANG },
  ...resting.map((o) => ({ o, ci: WEAVLANG })),
  { o: caller, ci: STRIDE, phone: true },
  ...helpers.map((o) => ({ o, ci: STRIDE })),
  ...crews,
  ...guides.map(({ o, ci }) => ({ o, ci })),
  { o: me.me, ci: HOME },
];

// these move by themselves, so they stay out of the packed islands
const moving = new Set<THREE.Object3D>([
  ...people.map(({ o }) => o),
  ...boats.map(({ o }) => o),
  ...stride.runners,
  ...builders,
  ...flags.map(({ o }) => o),
  strideFlag,
  tallCrane,
  next.crane,
  ...confetti,
]);

const lamps = (
  [
    [1, 8, 4],
    [24, 9, 5],
    [36, 6, 5],
  ] as const
).map(([x, z, y]) => {
  const o = new THREE.PointLight('#FFB45C', 0, 22, 1.6);
  scene.add(o);
  return { o, x, z, y };
});

// ---------- layout

const fitted = islands.map(() => 0);
const fitIsland = (i: number, R: number) => {
  if (Math.abs(R - nth(fitted, i)) <= 0.001) return;
  fitted[i] = R;
  nth(islands, i).bend(R);
  nth(gardens, i)(R);
};

const grown = islands.map(() => ({ growth: -1, R: 0 }));
/** The apps grow with the real number of changes on main. */
const growIsland = (i: number, growth: number, R: number) => {
  const last = nth(grown, i);
  if (last.growth === growth && last.R === R) return;
  grown[i] = { growth, R };
  const items = nth(islands, i).items.filter((x) => !x.isTree);
  items.forEach(({ o, x, z, y, ry }, k) => {
    const p = sat(
      growth * items.length,
      k * 0.94,
      k * 0.94 + 0.9
    );
    o.visible = p > 0.01;
    o.scale.setScalar(Math.max(0.01, back(p)));
    put(o, x, z, R, y + (1 - ez(p)) * 3, ry);
  });
};

let usePacked: ReturnType<typeof pack>[] = [];
let radius = RADIUS;
/** Packs every island, once all of them have been drawn in full. */
export const packIslands = () => {
  if (usePacked.length) return;
  scene.updateMatrixWorld();
  usePacked = islands.map((o) => pack(o, radius, moving));
};

// ---------- drawing

/** What the camera looks at (x, z), then distance, height angle and turn. */
export type Cam = [
  x: number,
  z: number,
  distance: number,
  elevation: number,
  turn: number
];
export type View = {
  /** 0 shows the whole planet, 1 is down on an island. */
  near: number;
  from: number;
  to: number;
  /** How far the flight between two islands has come. */
  between: number;
  cam: Cam;
  /** How the planet is turned while you see all of it. */
  spin: THREE.Quaternion;
  /** The day in Weavlang's story, in hours. */
  hour: number;
  later: number;
  live: boolean;
  night: number;
  t: number;
  /** Moves the picture, as a share of the screen. */
  shift: XZ;
  cloudLift: number;
  highClouds: number;
  progress: number[];
  growth: number[];
  jump?: { o: Figure; y: number };
};

const middle = V(0, 0, 0);
const toCamera = V(0, 0, 0);

export const draw = (view: View) => {
  const { near, t, progress, growth, jump, live } = view;
  const landed = ez(near);
  const R = 1 / lerp(1 / RADIUS, 1 / LANDED_RADIUS, landed);
  radius = R;
  bendPacked(R, t);
  updateSea(R - 1.15, t);
  planet.position.set(0, -R, 0);
  middle.set(0, -R * (1 - landed), 0);
  planet.quaternion
    .copy(view.spin)
    .slerp(
      nth(turnsBack, view.from)
        .clone()
        .slerp(nth(turnsBack, view.to), view.between),
      ez(near * 1.15)
    );

  const packed = islands.map((island, i) => {
    const here = i === view.from || i === view.to;
    // islands on the far side are not drawn
    const faces =
      nth(directions, i)
        .clone()
        .applyQuaternion(planet.quaternion)
        .dot(toCamera) > -0.62;
    island.g.visible =
      near > 0.93 ? here : (here && near > 0) || faces;
    island.g.position.copy(nth(directions, i)).multiplyScalar(R);
    const finished =
      nth(progress, i) >= 0.9995 &&
      nth(growth, i) >= 0.9995 &&
      (i !== WEAVLANG || live);
    const use = usePacked[i];
    use?.(finished);
    const isPacked = !!use && finished;
    if (!isPacked) fitIsland(i, R);
    return isPacked;
  });

  boats.forEach(({ o, x, z, ry }, i) => {
    const y = -1.25 + 0.1 * Math.sin(t * 1.7 + i);
    put(o, x + 1.6 * Math.sin(t * 0.22 + i), z, R, y, ry);
    o.rotateZ(0.06 * Math.sin(t * 1.5 + i));
  });
  moveWeavlang(view, R, nth(packed, WEAVLANG));
  moveStride(nth(progress, STRIDE), nth(growth, STRIDE), R, t);
  move(HIFZ, nth(progress, HIFZ), R, t);
  move(REFLECTIT, nth(progress, REFLECTIT), R, t);
  for (const i of [STRIDE, HIFZ, NUVIO, REFLECTIT]) {
    if (!packed[i]) growIsland(i, nth(growth, i), R);
  }
  nth(islands, NEXT).items.forEach(({ o, x, z, ry }) => {
    if (o === next.crane) put(o, x, z, R, 0, ry);
  });
  next.crane.arm.rotation.y = 0.6 * Math.sin(t * 0.6);

  guides.forEach(({ o, ci, x, z }) => {
    put(o, x, z, R, 0, 0.3);
    pose(o, jump?.o === o ? 'cheer' : 'wave', t + ci);
  });
  put(me.me, -0.4, 4.4, R, 0, 0.12);
  pose(me.me, jump?.o === me.me ? 'cheer' : 'wave', t);
  if (jump) {
    const { position } = jump.o;
    const up = position.clone().add(V(0, R, 0)).normalize();
    position.addScaledVector(up, jump.y);
  }

  const [x, z, distance, elevation, turn] = view.cam;
  const a = (turn * Math.PI) / 180;
  clouds.forEach((c) => {
    const drift = 3 * Math.sin(t * 0.05 + c.z);
    put(c.o, c.x + drift, c.z, R, c.y + view.cloudLift);
    // none of them come between you and the island
    const front =
      (c.x * Math.sin(a) + c.z * Math.cos(a)) /
      Math.hypot(c.x, c.z);
    const size =
      c.size *
      sat(near, 0.55, 1) *
      (1 - sat(front, -0.25, 0.05));
    c.o.scale.setScalar(Math.max(0.001, size));
    c.o.visible = size > 0.02;
  });
  highClouds.forEach(({ o, direction }) => {
    const size =
      0.95 * view.highClouds * (1 - sat(near, 0.35, 0.8));
    o.position
      .copy(direction)
      .applyAxisAngle(V(0, 1, 0), t * 0.03);
    o.quaternion.setFromUnitVectors(V(0, 1, 0), o.position);
    o.position.multiplyScalar(R + 9);
    o.scale.setScalar(Math.max(0.001, size));
    o.visible = size > 0.02;
  });
  lamps.forEach(({ o, x, z, y }, i) => {
    const lit = i === 0 || view.hour > 21.5;
    o.position.copy(onPlanet(x, z, y, R));
    o.intensity = view.night * landed * (lit ? 48 : 0);
  });

  const target = onPlanet(x, z, 2.5, R)
    .multiplyScalar(landed)
    .add(middle);
  aim(target, distance, elevation, turn, ...view.shift);
  toCamera.copy(camera.position).sub(middle).normalize();
  light(target, landed, view.night);
  const [sx, sy] = view.shift;
  paint(R, near, landed, view.night, t, {
    x: 0.5 + sx,
    y: 0.5 + sy,
  });
};

/** Where a point on an island is on the screen (0 to 1), and how much it faces you. */
export const toScreen = (
  ci: number,
  x: number,
  z: number,
  y: number
) => {
  const v = onPlanet(x, z, y, radius).applyMatrix4(
    nth(islands, ci).g.matrixWorld
  );
  const faces = v
    .clone()
    .sub(V(0, -radius, 0))
    .normalize()
    .dot(camera.position.clone().sub(v).normalize());
  v.project(camera);
  return { u: (v.x + 1) / 2, v: (1 - v.y) / 2, faces };
};
/** Where the name of an island goes: on the shore that is lowest on the screen, however the planet is turned. */
export const lowShore = (ci: number, distance: number) => {
  const down = V(0, -1, 0.15).applyQuaternion(
    planet.quaternion.clone().multiply(nth(turns, ci)).invert()
  );
  const k =
    distance / Math.max(0.35, Math.hypot(down.x, down.z));
  return toScreen(ci, down.x * k, down.z * k, 0);
};
/** Where someone's head is on the screen. */
export const headOnScreen = (o: THREE.Object3D) => {
  const v = V(0, 1.6, 0)
    .applyMatrix4(o.matrixWorld)
    .project(camera);
  return { u: (v.x + 1) / 2, v: (1 - v.y) / 2 };
};
/** The camera distance that shows `scale` points on the screen for every step in the world. */
export const distanceFor = (scale: number, height: number) =>
  height / (2 * HALF_VIEW * scale);
