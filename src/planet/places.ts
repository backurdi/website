import { Island, crane, rows } from './island';
import {
  G,
  THREE,
  ball,
  box,
  cyl,
  figure,
  fuse,
  house,
  mesh,
  win,
} from './kit';

// The two islands that aren't apps: home and work.

const W = '#FFF9F0';
const DK = '#2B3050';
const Y = '#FFD94D';
// a small person: dark hair, beard, grey polo
const person = (size: number) => {
  const SK = '#EDB891';
  const HR = '#4A3438';
  const PO = '#AEB8C6';
  const body = G(
    box(0.98, 0.95, 0.62, PO, 0, 0.62, 0),
    box(0.3, 0.2, 0.1, '#5B6680', 0, 1.36, 0.3)
  );
  const head = G(
    box(1.1, 1.05, 0.9, SK),
    box(1.18, 0.3, 0.98, HR, 0, 0.92, 0),
    box(1.18, 0.62, 0.3, HR, 0, 0.42, -0.36),
    box(0.5, 0.14, 0.5, HR, 0.1, 1.2, 0.1),
    box(1.14, 0.2, 0.94, HR, 0, -0.02, 0.02),
    box(0.12, 0.4, 0.8, HR, -0.54, 0.12, -0.02),
    box(0.12, 0.4, 0.8, HR, 0.54, 0.12, -0.02),
    box(0.46, 0.13, 0.06, W, 0, 0.22, 0.46),
    box(0.1, 0.1, 0.06, W, -0.28, 0.32, 0.46),
    box(0.1, 0.1, 0.06, W, 0.28, 0.32, 0.46),
    box(0.14, 0.2, 0.06, HR, -0.25, 0.56, 0.46),
    box(0.14, 0.2, 0.06, HR, 0.25, 0.56, 0.46)
  );
  head.position.y = 1.6;
  const arm = (q: number) => {
    const a = G(
      box(0.26, 0.36, 0.28, PO, 0, -0.34, 0),
      box(0.22, 0.5, 0.24, SK, 0, -0.8, 0)
    );
    a.position.set(q * 0.62, 1.55, 0);
    return a;
  };
  return figure(
    body,
    {
      head: fuse(head),
      leftArm: fuse(arm(-1)),
      rightArm: fuse(arm(1)),
      leftLeg: box(0.36, 0.66, 0.38, DK, -0.24, 0, 0),
      rightLeg: box(0.36, 0.66, 0.38, DK, 0.24, 0, 0),
    },
    size
  );
};
export const home = () => {
  const c = new Island(13, 1.7);
  // padel court
  const p = G(
    box(8.4, 0.3, 5.2, '#3D6FA8'),
    box(7.8, 0.08, 4.6, '#5B96CF', 0, 0.3, 0),
    box(0.12, 0.05, 4.6, W, -2.6, 0.37, 0),
    box(0.12, 0.05, 4.6, W, 2.6, 0.37, 0),
    box(5.2, 0.05, 0.12, W, 0, 0.37, 0),
    box(0.1, 0.95, 4.6, '#E9EEF6', 0, 0.35, 0),
    box(0.2, 1.15, 0.2, DK, 0, 0.35, 2.35),
    box(0.2, 1.15, 0.2, DK, 0, 0.35, -2.35)
  );
  for (const s of [-1, 1]) {
    p.add(
      box(0.14, 2.6, 5, '#CDE9F1', s * 4.05, 0.3, 0),
      box(2.4, 2.6, 0.14, '#CDE9F1', s * 2.9, 0.3, -2.5)
    );
    for (const z of [-2.5, 0, 2.5]) {
      p.add(box(0.22, 2.8, 0.22, DK, s * 4.05, 0.3, z));
    }
    p.add(
      box(0.22, 0.2, 5.1, DK, s * 4.05, 2.95, 0),
      box(2.5, 0.2, 0.22, DK, s * 2.9, 2.95, -2.5)
    );
  }
  p.add(ball(0.24, '#E4F06A', 1.4, 1.9, 0.8, 2));
  c.add(p, -4.6, -4.6, 0.18);

  // climbing wall
  const w = G(box(4.2, 0.45, 2.6, '#6E7D92', 0, 0, 1.3));

  const face = G(
    box(4.2, 5.6, 1, '#D8B48E'),
    box(1.6, 1.6, 0.9, '#C49A72', -1.1, 3.4, 0.4)
  );
  rows(
    ['#E5677A', -1.3, 0.9],
    ['#5AAEEA', 0.6, 1.5],
    ['#F2C230', -0.5, 2.3],
    ['#4DB66A', 1.4, 2.7],
    ['#8E6FE0', 0.4, 3.6],
    ['#E5677A', 1.5, 4.4],
    ['#F2C230', -0.2, 4.8],
    ['#5AAEEA', -1.5, 2.6]
  ).forEach(([k, x, y]) => face.add(ball(0.32, k, x, y, 0.55)));
  face.rotation.x = 0.16;
  face.position.y = 0.1;
  w.add(face);
  c.add(w, 6, -5.4, -0.3);
  // jiu jitsu mat with a gi on a stand
  const m = G(
    box(5, 0.35, 5, '#C9545B'),
    box(4.2, 0.1, 4.2, '#F1E5C8', 0, 0.35, 0),
    box(0.1, 2.6, 0.1, '#7A4B2E', 0, 0.4, -0.9),
    box(1.7, 1.7, 0.6, '#FFFFFF', 0, 1.5, -0.9),
    box(2.9, 0.55, 0.5, '#FFFFFF', 0, 2.65, -0.9),
    box(1.74, 0.28, 0.66, DK, 0, 1.6, -0.9),
    box(0.22, 0.75, 0.1, DK, 0.2, 1, -0.55),
    box(0.16, 1.1, 0.1, '#D9DFE8', -0.16, 2.15, -0.56)
  );
  m.scale.setScalar(0.92);
  c.add(m, 8.2, 2.6, -0.35);
  // a very large cup of coffee
  const q = G(
    cyl(2.3, 1.9, 0.3, W, 0, 0, 0, 18),
    cyl(1.65, 1.15, 2.1, W, 0, 0.3, 0, 18),
    cyl(1.42, 1.42, 0.1, '#7B4A33', 0, 2.34, 0, 18),
    cyl(1.58, 1.52, 0.3, '#DF9068', 0, 1.3, 0, 18),
    mesh(new THREE.TorusGeometry(0.62, 0.17, 6, 16), W)
      .translateX(1.75)
      .translateY(1.4)
  );
  rows(
    [0, 3.3, 0.36],
    [0.35, 4.1, 0.28],
    [0.05, 4.8, 0.2]
  ).forEach(([x, y, r]) => q.add(ball(r, '#FFFFFF', x, y, 0)));
  c.add(q, -8.2, 3.2, 0.2);
  c.add(
    house(3.1, 2.7, 2.9, '#FFF3DC', '#DF9068', '#FFC4A6'),
    1.2,
    -7.6,
    0
  );
  c.road(
    [
      [-7, 6],
      [-2.6, 5.6],
      [1.5, 5.2],
      [5, 5.8],
    ],
    1.5
  );
  const me = person(2.1);
  c.g.add(me);
  c.trees([
    [-11, -1.6],
    [-9.4, -7.6, 0.9],
    [11, -1.4, 0.9],
    [1.6, 1, 0.5],
    [-10.4, 7, 0.5],
    [3.4, 9.4, 0.8],
    [-3.6, 9.6, 0.5],
    [2.6, -10.2, 1],
  ]);
  return { c, me };
};
export const work = () => {
  const c = new Island(14, 3.4);
  const fold = (side: number) =>
    box(
      1.75,
      0.2,
      0.1,
      '#DF9068',
      side * 0.62,
      1.25,
      0.17
    ).rotateZ(side * 0.62);
  const envelope = G(box(3, 2, 0.3, W), fold(-1), fold(1));
  envelope.position.set(0, 7.7, 0.2);
  envelope.scale.setScalar(1.05);
  // office with mail on the roof
  const o = G(
    box(3.8, 7.2, 3.4, '#E8DCC8'),
    box(4.2, 0.4, 3.8, '#8273BB', 0, 7.2, 0)
  );
  for (let r = 0; r < 4; r++) {
    for (let i = 0; i < 3; i++) {
      o.add(
        win(-1.2 + i * 1.2, 1.4 + r * 1.6, 1.72, 0, 0.7, 0.9)
      );
    }
  }
  o.add(envelope);
  c.add(o, -9, -1.4, 0.12);
  // harbour
  const H = G(box(7, 0.4, 4.6, '#9AA3B5'));
  rows(
    ['#5B96CF', 0, 0],
    ['#C9545B', 1, 0],
    ['#E2C472', 0, 1],
    ['#5B96CF', 2, 0],
    ['#4E9384', 1, 1],
    ['#E9EEF6', 0, 2]
  ).forEach(([k, i, j]) => {
    const x = -2 + i * 2.1;
    H.add(box(1.95, 1.15, 2.8, k, x, 0.4 + j * 1.18, 0.4));
    for (let n = 0; n < 4; n++) {
      H.add(
        box(
          0.08,
          0.9,
          0.06,
          DK,
          x - 0.7 + n * 0.46,
          0.52 + j * 1.18,
          1.82
        )
      );
    }
  });
  const cr = crane();
  cr.scale.setScalar(0.82);
  cr.position.set(2.7, 0.3, -1.2);
  H.add(cr);
  c.add(H, -2.4, -6.4, 0.04);
  // stage with a big screen
  const s = G(
    box(5, 0.6, 3, '#6A5C93'),
    box(4.2, 2.8, 0.3, DK, 0, 0.9, -1),
    box(3.7, 2.3, 0.1, '#BFE6F2', 0, 1.15, -0.82),
    box(1.1, 1.2, 0.05, '#E2C472', -0.9, 1.4, -0.75),
    box(1.1, 1.7, 0.05, '#8273BB', 0.4, 1.4, -0.75)
  );
  for (let r = 0; r < 2; r++) {
    for (let i = 0; i < 4; i++) {
      s.add(
        box(
          0.6,
          0.55,
          0.6,
          '#DF9068',
          -1.7 + i * 1.12,
          0,
          2.2 + r * 1
        )
      );
    }
  }
  c.add(s, -1, 0.6, 0.05);
  // shop with a bank card
  const k = G(
    box(3.4, 2.4, 2.8, W),
    box(3.8, 0.35, 3.4, '#4E9384', 0, 2.4, 0),
    box(0.7, 1.4, 0.1, DK, -0.8, 0, 1.42),
    win(0.7, 1.2, 1.43, 0, 1.1, 0.9),
    box(3.2, 2, 0.24, '#4E9384', 0, 2.9, 0.3),
    box(3.2, 0.42, 0.05, DK, 0, 4.1, 0.44),
    box(0.6, 0.45, 0.05, Y, -1, 3.35, 0.44)
  );
  c.add(k, 5.8, -3.4, -0.12);
  // a form being filled in
  const f = G(
    box(3, 4, 0.4, '#B5713F'),
    box(2.6, 3.5, 0.1, W, 0, 0.2, 0.22),
    box(1, 0.4, 0.3, '#9AA3B5', 0, 3.7, 0.1)
  );
  for (let i = 0; i < 3; i++) {
    f.add(
      box(
        0.45,
        0.45,
        0.06,
        i < 2 ? '#4DB66A' : '#D9DFE8',
        -0.8,
        2.7 - i * 0.95,
        0.3
      ),
      box(1.2, 0.16, 0.06, '#B8C7DA', 0.3, 2.85 - i * 0.95, 0.3)
    );
  }
  c.add(f, 9.6, 2, -0.25);
  // a newspaper house with today's paper on the front
  const n = G(
    box(4, 4.4, 3, '#3F4A6B'),
    box(4.4, 0.4, 3.4, W, 0, 4.4, 0),
    box(3.1, 3.3, 0.24, W, 0, 0.7, 1.52),
    box(2.6, 0.5, 0.08, DK, 0, 3.25, 1.66),
    box(1.2, 1.05, 0.08, '#8DB8D4', -0.7, 1.9, 1.66)
  );
  for (let i = 0; i < 3; i++) {
    n.add(
      box(1.15, 0.16, 0.08, '#B8C7DA', 0.7, 2.7 - i * 0.36, 1.66)
    );
  }
  for (let i = 0; i < 2; i++) {
    n.add(
      box(2.6, 0.16, 0.08, '#B8C7DA', 0, 1.42 - i * 0.36, 1.66)
    );
  }
  c.add(n, 3.4, 3.6, -0.05);
  c.road(
    [
      [-9.4, 3.4],
      [-5, 6],
      [0, 6.8],
      [5, 5.6],
      [8.6, 4.2],
    ],
    1.6
  );
  c.trees([
    [-9.4, -6.4, 1],
    [-5.4, -1.6, 0.8],
    [3.4, -9.4, 1],
    [9.6, -6.6, 0.9],
    [-10, 6.6, 0.8],
    [-4.4, 9.8, 0.9],
    [1.4, 9.8, 0.5],
    [8.4, 7.6, 0.9],
  ]);
  return c;
};
