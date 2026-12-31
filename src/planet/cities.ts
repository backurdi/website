import { Island, crane, rows } from './island';
import {
  G,
  THREE,
  ball,
  box,
  cap,
  cyl,
  fuse,
  house,
  lay,
  mesh,
  robot,
  win,
} from './kit';
import { nth } from './math';

// The islands of the five apps, and the one that is still waiting for an idea.

const P = '#8E6FE0';
const PD = '#6A4FC0';
const PL = '#B9A4F2';
const CR = '#FFF3DC';
const NOTES = ['#FFE59A', '#FF9E6B', '#8FD6C0', '#9DC8F5'];

export const keycapHouse = (
  color: string,
  top: string,
  letter = ''
) => {
  const purple = color === P;
  const low = cap(3.2, 1.7, 3.2, color, top);
  const middle = cap(
    2.6,
    1.5,
    2.6,
    purple ? CR : P,
    purple ? '#FFFFFF' : PL,
    0,
    1.6,
    0
  );
  const high = cap(1.9, 1.2, 1.9, color, top, 0, 3, 0);
  low.add(
    box(0.6, 0.9, 0.1, '#4A2F3D', 0, -0.85, 1.42),
    win(0.85, -0.1, 1.36),
    win(-0.85, -0.1, 1.36)
  );
  middle.add(
    win(0.45, 0, 1.12),
    win(-0.45, 0, 1.12),
    win(1.12, 0, 0, Math.PI / 2)
  );
  if (letter) lay(high, letter, CR, 1.3, 0.72);
  return G(fuse(low), fuse(middle), fuse(high));
};
export const weavlang = () => {
  const c = new Island(14.5, 1.2);
  c.road(
    [
      [-12, 5.5],
      [-6, 6.6],
      [1, 6.2],
      [8, 5.2],
      [14.2, 4.4],
    ],
    2.3
  );
  c.road(
    [
      [1, 6.2],
      [1.5, 3],
      [4.5, 1],
      [7.5, -1],
    ],
    1.7
  );
  // the giant keyboard
  const kb = G(
    box(13.6, 1.1, 6.6, PD),
    box(13, 0.25, 6, P, 0, 1.05, 0)
  );
  const keys: THREE.Group[] = [];
  for (let r = 0; r < 4; r++) {
    for (let i = 0; i < 11; i++) {
      if (r === 3 && i > 3 && i < 8) continue;
      const wide = r === 3 && i === 3;
      const pc = i === 0 || i === 10 || (r === 3 && !wide);
      const w = wide ? 5.4 : 0.98;
      const k = cap(
        w,
        0.62,
        1.12,
        pc ? P : CR,
        pc ? PL : '#FFFFFF',
        wide ? 0 : -5.7 + i * 1.14,
        1.25,
        -2.1 + r * 1.4
      );
      keys.push(fuse(k));
      kb.add(k);
    }
  }
  kb.rotation.x = 0.12;
  kb.position.y = 0.15;
  c.addLoose(G(kb), -3.2, 0.4);
  // microphone tower
  const mic = G(
    cyl(2, 2.4, 0.8, PD, 0, 0, 0, 16),
    cyl(1.5, 1.9, 0.5, PL, 0, 0.8, 0, 16),
    cyl(0.32, 0.32, 4, '#9AA0BC', 0, 1.3, 0, 8),
    cyl(1.45, 1.1, 2.6, P, 0, 5.2, 0, 16),
    cyl(1.52, 1.52, 0.35, '#FFD94D', 0, 7.7, 0, 16, 2),
    cyl(1.62, 1.55, 2.2, '#B9BFD4', 0, 8.05, 0, 16),
    ball(1.62, '#CDD2E2', 0, 10.25, 0, 2)
  );
  for (let i = 0; i < 4; i++) {
    mic.add(
      cyl(1.68, 1.68, 0.1, '#7F86A6', 0, 8.4 + i * 0.5, 0, 16)
    );
  }
  const arc = mesh(
    new THREE.TorusGeometry(2.5, 0.17, 6, 18, Math.PI),
    PD
  );
  arc.rotation.z = Math.PI;
  arc.position.y = 6.8;
  mic.add(arc, ball(0.35, '#FFD94D', 0, 6.4, 1.32, 2, 1));
  c.add(mic, 7.6, -3.4);
  rows(
    ['#8E6FE0', -10.5, -3.2, 0.5, 3.2],
    [CR, -7.4, -6.3, 0.2, 4.4],
    [P, -3.4, -7.6, 0, 3],
    [CR, 0.4, -7.9, 0, 3.7],
    [P, 3.6, -7, -0.1, 2.4],
    [CR, -11.6, 1.4, 0.7, 2.2],
    [P, 11.4, -0.6, -0.5, 2.6]
  ).forEach(([k, x, z, r, h]) =>
    c.add(
      house(
        2.6,
        h,
        2.4,
        k === CR ? CR : '#CDBDF6',
        k === CR ? P : '#FFF3DC',
        k === CR ? PL : '#FFFFFF'
      ),
      x,
      z,
      r
    )
  );
  const mb = G(
    cyl(0.13, 0.13, 1.5, '#8A5A3A', 0, 0, 0, 6),
    box(1, 0.75, 0.7, '#E5484D', 0, 1.4, 0),
    box(0.1, 0.6, 0.16, '#FFD94D', 0.56, 1.9, 0)
  );
  mb.scale.setScalar(1.35);
  c.add(mb, -4.6, 10.4, 0.2);
  c.trees([
    [-13, -2],
    [-12.4, 4.2, 0.8],
    [-10.6, 8.2, 0.9],
    [-7.8, 10.6, 0.8],
    [8.2, 9.4, 0.9],
    [10.4, 7.6, 0.5],
    [12.2, 1.8, 0.8],
    [10.6, -6.4, 1.1],
    [7.2, -9.2, 0.9],
    [-9.6, -8, 1],
    [-13.4, 1.6, 0.5],
    [5.4, 3.4, 0.5],
  ]);
  return { c, keys };
};
export const stride = () => {
  const O = '#F0702E';
  const OD = '#C44E1B';
  const W = '#FFF6E8';
  const c = new Island(14.5, 3.1);
  c.road(
    [
      [-12, 6.4],
      [-4, 7.6],
      [4, 7.4],
      [14.2, 4.6],
    ],
    2.2
  );
  const oval = (a: number, b: number) => {
    const s = new THREE.Shape();
    s.absellipse(0, 0, a, b, 0, Math.PI * 2);
    return s;
  };
  const ring = (
    a: number,
    b: number,
    a2: number,
    b2: number,
    h: number,
    col: string,
    y: number
  ) => {
    const s = oval(a, b);
    s.holes.push(
      new THREE.Path().absellipse(0, 0, a2, b2, 0, Math.PI * 2)
    );
    const m = mesh(
      new THREE.ExtrudeGeometry(s, {
        depth: h,
        bevelEnabled: false,
        curveSegments: 22,
      }),
      col
    );
    m.rotation.x = -Math.PI / 2;
    m.position.y = y;
    return m;
  };
  const st = G(
    ring(8, 5.8, 7.2, 5, 2.5, O, 0),
    ring(8.3, 6.1, 7.1, 4.9, 0.35, W, 2.5),
    ring(7.2, 5, 6.6, 4.45, 1.3, OD, 0),
    ring(6.6, 4.45, 4.7, 2.7, 0.2, '#D9583B', 0),
    ring(5.7, 3.62, 5.6, 3.52, 0.24, W, 0)
  );
  const f = mesh(
    new THREE.CylinderGeometry(1, 1, 0.2, 28),
    '#74CC5C'
  );
  f.scale.set(4.7, 1, 2.7);
  f.position.y = 0.1;
  st.add(f);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    st.add(
      win(
        Math.cos(a) * 8.02,
        1.3,
        Math.sin(a) * 5.82,
        -a + Math.PI / 2,
        0.7,
        0.9
      )
    );
  }
  c.add(st, -2.5, 0.2);
  const runners = ['#F0702E', '#5AAEEA', '#FFD94D'].map((k) =>
    robot(k, { size: 0.72 })
  );
  c.g.add(...runners);
  const ct = G(
    box(2.6, 8, 2.6, O),
    box(3, 0.5, 3, W, 0, 8, 0),
    box(2.4, 1.8, 2.4, W, 0, 8.5, 0),
    cap(3, 1.6, 3, OD, '#FFB08A', 0, 10.3, 0)
  );
  const cl = cyl(0.8, 0.8, 0.12, W, 0, 0, 0, 18);
  cl.rotation.x = Math.PI / 2;
  cl.position.set(0, 6.7, 1.34);
  ct.add(
    cl,
    box(0.12, 0.6, 0.06, '#1D2140', 0, 6.65, 1.42),
    box(0.45, 0.12, 0.06, '#1D2140', 0.18, 6.62, 1.42)
  );
  for (let i = 0; i < 3; i++) {
    ct.add(win(0, 1.6 + i * 1.4, 1.32));
  }
  c.add(ct, -1, -8.4);
  const sh = G(
    box(4.6, 0.5, 1.7, W),
    box(4.4, 0.8, 1.6, '#E5484D', 0, 0.5, 0),
    box(2.2, 1.2, 1.6, '#E5484D', -1.1, 1.3, 0),
    box(1.3, 0.35, 1.7, W, 0.5, 1.2, 0),
    box(0.4, 1.1, 1.7, W, -1.9, 0.8, 0)
  );
  c.add(sh, 8.8, -3.6, -0.4);
  rows(
    [O, -10.6, -5, 0.5, 3],
    [W, -7, -7.6, 0.3, 3.6],
    [W, 3.4, -8, -0.1, 3],
    [O, 6.4, -7.4, -0.2, 2.4],
    [W, -12.4, 0.2, 0.8, 2.4],
    [O, 10.6, 1, -0.5, 2.6]
  ).forEach(([k, x, z, r, h]) =>
    c.add(
      house(
        2.5,
        h,
        2.3,
        k === W ? W : '#FFC09A',
        k === W ? O : W,
        k === W ? '#FF9E6B' : '#FFFFFF'
      ),
      x,
      z,
      r
    )
  );
  c.trees([
    [-13, 3.6, 0.8],
    [-9, 9.4, 0.9],
    [-2, 10.8, 0.5],
    [2.6, 10.4, 0.9],
    [8.4, 8.6, 1],
    [11.8, -1.8, 0.5],
    [11.4, -5.8, 1],
    [-13, -3, 0.5],
  ]);
  return { c, runners };
};
export const hifz = () => {
  const T = '#1FA58C';
  const TD = '#12705F';
  const W = '#F6FFF9';
  const c = new Island(13, 0.4);
  const m = G(
    box(7, 3.6, 6, W),
    box(7.5, 0.4, 6.5, T, 0, 3.6, 0),
    cyl(2.6, 2.8, 1, W, 0, 4, 0, 16),
    ball(2.75, T, 0, 5.2, 0, 2),
    cyl(0.07, 0.1, 1.6, '#FFD94D', 0, 7.7, 0, 6),
    ball(0.28, '#FFD94D', 0, 9.3, 0, 2),
    box(1.5, 2.4, 0.2, TD, 0, 0, 3)
  );
  [-2.4, 2.4].forEach((x) =>
    m.add(win(x, 1.8, 3.02, 0, 0.8, 1.3))
  );
  c.add(m, 0, -2.4);
  rows([-5.6, 1.4], [5.6, 1.4]).forEach(([x, z]) =>
    c.add(
      G(
        cyl(0.75, 0.95, 7.5, W, 0, 0, 0, 10),
        cyl(1.15, 1.15, 0.35, T, 0, 5.4, 0, 10),
        cyl(0.6, 0.7, 1.4, W, 0, 7.5, 0, 10),
        mesh(new THREE.ConeGeometry(0.9, 1.7, 10), T).translateY(
          9.7
        )
      ),
      x,
      z
    )
  );
  rows(
    [-9.6, -3, 0.4, 2.6],
    [9.4, -3.6, -0.4, 3],
    [-8, 4.6, 0.4, 2.2],
    [8.6, 5, -0.4, 2]
  ).forEach(([x, z, r, h]) =>
    c.add(house(2.4, h, 2.2, W, T, '#6FD8C2'), x, z, r)
  );
  c.trees([
    [-11, 1],
    [11, 0.6],
    [-3.4, 7.4, 0.8],
    [3.6, 7.8, 0.9],
    [-6, -8, 1],
    [6, -8.2, 1],
    [0, -9.4, 0.9],
  ]);
  return c;
};
export const nuvio = () => {
  const Y = '#F2C230';
  const YD = '#C9930E';
  const W = '#FFFBEA';
  const c = new Island(13, 2.2);
  [-4.4, 3.6].forEach((x, n) => {
    const b = G(
      box(6.4, 6.6, 1.2, W),
      box(6.4, 1.5, 1.3, Y, 0, 6.4, 0)
    );
    [-1.8, 1.8].forEach((q) =>
      b.add(cyl(0.2, 0.2, 1.1, '#5B4B2A', q, 7.5, 0.2, 8))
    );
    for (let r = 0; r < 4; r++) {
      for (let i = 0; i < 5; i++) {
        b.add(
          box(
            0.9,
            0.95,
            0.15,
            nth(NOTES, (r * 3 + i * 2 + n) % 4),
            -2.4 + i * 1.2,
            0.6 + r * 1.35,
            0.62
          )
        );
      }
    }
    c.add(b, x, -3 + n * 0.6, n ? -0.22 : 0.2);
  });
  rows(
    [-10, 0.6, 0.5, 2.6],
    [9.8, -0.6, -0.5, 3],
    [-7, 5, 0.3, 2],
    [7.6, 5, -0.4, 2.4],
    [-9, -6, 0.4, 3.2]
  ).forEach(([x, z, r, h]) =>
    c.add(house(2.4, h, 2.2, W, Y, '#FFE07A'), x, z, r)
  );
  c.add(
    G(
      cyl(1.1, 1.4, 2.6, YD, 0, 0, 0, 12),
      ball(1.7, '#FFD94D', 0, 3.6, 0, 2)
    ),
    0,
    4.4
  );
  c.trees([
    [-11, 4],
    [11, 3, 0.9],
    [2.6, 8.2, 0.8],
    [-3, 8, 0.5],
    [5, -8.6, 1],
    [-3.6, -9, 0.9],
  ]);
  return c;
};
export const reflectit = () => {
  const B = '#5AAEEA';
  const BD = '#2F78B7';
  const W = '#FFF9F0';
  const K = '#FF9FA8';
  const c = new Island(13, 4);
  const bk = G();
  [-1, 1].forEach((s) => {
    const p = G(
      box(5.6, 0.5, 6.4, BD),
      box(5.2, 0.6, 6, W, 0, 0.4, 0)
    );
    for (let i = 0; i < 5; i++) {
      p.add(box(3.6, 0.06, 0.22, '#B8C7DA', 0, 1, -2 + i * 1));
    }
    p.position.x = s * 2.8;
    p.rotation.z = s * 0.24;
    bk.add(p);
  });
  bk.position.y = 0.2;
  bk.rotation.x = 0.3;
  c.add(G(bk), -0.5, -1.4, 0, 1);
  c.add(
    G(
      cyl(1.1, 1.6, 7, W, 0, 0, 0, 12),
      cyl(1.42, 1.52, 1.1, K, 0, 1.4, 0, 12),
      cyl(1.24, 1.33, 1.1, K, 0, 4, 0, 12),
      cyl(1.5, 1.5, 0.3, BD, 0, 7, 0, 12),
      cyl(0.8, 0.8, 1.3, '#FFE59A', 0, 7.3, 0, 10, 1),
      mesh(new THREE.ConeGeometry(1.4, 1.3, 12), K).translateY(
        9.2
      )
    ),
    8,
    -4.4
  );
  rows(
    [-9.6, -3, 0.4, 2.6],
    [-7.4, 4.8, 0.3, 2],
    [4.4, -8, -0.1, 2.8],
    [9.4, 3, -0.5, 2.2]
  ).forEach(([x, z, r, h]) =>
    c.add(house(2.4, h, 2.2, W, B, '#A9D7F7'), x, z, r)
  );
  c.trees([
    [-11, 1],
    [4, 7, 0.9],
    [-2, 8, 0.5],
    [-5.6, -8],
    [0, -9.2, 0.9],
    [11, -0.6, 0.8],
  ]);
  return c;
};
export const next = () => {
  const c = new Island(12, 5.5);
  for (const [x, z, w, h] of rows(
    [-3, -3, 4.5, 5],
    [3.6, -2.4, 4, 3.6]
  )) {
    const k = G();
    for (let y = 0; y <= h; y += 1.7) {
      rows([-1, -1], [1, -1], [1, 1], [-1, 1]).forEach(
        ([a, b]) =>
          k.add(
            box(
              0.28,
              1.7,
              0.28,
              '#7D8FA6',
              (a * w) / 2,
              y,
              (b * w) / 2
            )
          )
      );
      k.add(
        box(
          w + 0.4,
          0.22,
          w + 0.4,
          y > 1 ? '#9FB0C6' : '#D8C39A',
          0,
          y,
          0
        )
      );
    }
    c.add(k, x, z, 0.15);
  }
  const tall = crane();
  tall.scale.setScalar(1.25);
  c.addLoose(tall, 7.6, -5.6, 2.6);
  c.add(
    house(2.4, 2, 2.2, '#FFFFFF', '#7D8FA6', '#C9D5E4'),
    -8.6,
    2,
    0.4
  );
  c.addLoose(
    robot('#7D8FA6', { hat: true, holds: 'hammer', size: 1.3 }),
    1,
    5,
    0.2
  );
  c.trees([
    [-9.6, -4],
    [9.4, 2.4, 0.9],
    [5, 7, 0.5],
  ]);
  return { c, crane: tall };
};
