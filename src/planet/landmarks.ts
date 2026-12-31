import type { BranchData } from './data';
import { rows } from './island';
import {
  G,
  THREE,
  ball,
  box,
  cap,
  cyl,
  glyph,
  lay,
  mesh,
  win,
} from './kit';

// One small landmark per branch. Each part pops in on its own while the branch is being built.

const P = '#8E6FE0';
const PL = '#B9A4F2';
const CR = '#FFF3DC';
const CD = '#EAD9B8';
const O = '#F0702E';

const T = '#1FA58C';
const TL = '#6FD8C2';
const W = '#FFF9F0';
const DK = '#2B3050';
const Y = '#FFD94D';

export const bubbleHouse = () => {
  const d = (x: number) =>
    ball(0.36, '#F0702E', x, 3.9, 1.12, 2, 2);
  const tail = mesh(
    new THREE.ConeGeometry(0.8, 1.3, 4),
    '#FFF6E8'
  );
  tail.rotation.x = Math.PI;
  tail.position.set(-1, 1.75, 0);
  return G(
    cyl(1.5, 1.8, 0.9, '#F0702E', 0, 0, 0, 14),
    box(0.6, 1.3, 0.6, '#FFC09A', 0.6, 0.9, 0),
    tail,
    box(4.6, 3, 2, '#FFF6E8', 0, 2.4, 0),
    d(-1.2),
    d(0),
    d(1.2),
    box(5, 0.4, 2.3, '#F0702E', 0, 5.4, 0)
  );
};
const feel = () => {
  const s = (i: number) => {
    const m = mesh(
      new THREE.TorusGeometry(0.62, 0.13, 6, 14),
      '#B9BFD4'
    );
    m.rotation.x = Math.PI / 2;
    m.position.y = i;
    return m;
  };
  return G(
    cap(3.4, 1.4, 3.4, P, PL),
    s(1.7),
    s(2.05),
    s(2.4),
    cap(3, 1.2, 3, CR, '#FFFFFF', 0, 2.55, 0),
    s(4),
    s(4.35),
    lay(cap(2.5, 1.1, 2.5, P, PL, 0, 4.5, 0), 'A', CR, 1.9, 0.68)
  );
};
const arabic = () => {
  const f = glyph('ع', CR, 2.3);
  f.position.set(0, 1.75, 1.63);
  const k = box(3.2, 3.2, 3.2, '#6A4FC0', 0, 0.4, 0);
  return G(
    box(3.7, 0.4, 3.7, CD),
    k,
    f,
    cap(3.5, 0.9, 3.5, CR, '#FFFFFF', 0, 3.6, 0),
    ball(0.75, '#FFD94D', 0, 4.8, 0, 2),
    cyl(0.05, 0.05, 0.8, '#FFD94D', 0, 5.4, 0, 5)
  );
};
const smallAI = () =>
  G(
    cyl(1.9, 2.1, 1.1, CR, 0, 0, 0, 14),
    cyl(1.95, 1.95, 0.25, P, 0, 1.1, 0, 14),
    ball(1.7, '#8FE3F2', 0, 1.4, 0, 2, 2),
    box(0.9, 0.9, 0.12, '#4A2F3D', 0, 0, 2),
    cyl(0.09, 0.09, 1.6, '#7F86A6', 0, 3, 0, 6),
    ball(0.45, '#FF8A5B', 0, 4.8, 0, 2, 2),
    win(1.2, 0.55, 1.6, 0.6),
    win(-1.2, 0.55, 1.6, -0.6)
  );
const typo = () =>
  G(
    cap(2.8, 1.2, 2.8, CR, '#FFFFFF'),
    box(1.6, 2.6, 1.6, '#CDBDF6', 0, 1.1, 0),
    win(0, 2.3, 0.82),
    lay(
      cap(2.4, 1, 2.4, '#4DB66A', '#8FE0A2', 0, 3.6, 0),
      '✓',
      '#FFFFFF',
      1.8,
      0.62
    )
  );
const phone = () => {
  const k = G();
  for (let r = 0; r < 3; r++) {
    for (let i = 0; i < 5; i++) {
      k.add(
        box(
          0.44,
          0.4,
          0.16,
          r === 2 && (i === 0 || i === 4) ? P : CR,
          -1.1 + i * 0.55,
          2.25 - r * 0.52,
          0.42
        )
      );
    }
  }
  return G(
    G(
      cyl(2.3, 2.6, 0.45, CD, 0, 0, 0, 16),
      cyl(1.9, 2.1, 0.25, CR, 0, 0.45, 0, 16)
    ),
    G(
      box(3.5, 6.2, 0.7, DK, 0, 0.6, 0),
      box(3, 5.4, 0.1, '#BFE6F2', 0, 1, 0.33)
    ),
    k,
    G(
      box(1.7, 0.62, 0.14, P, -0.5, 4.9, 0.4),
      box(1.5, 0.62, 0.14, '#FFFFFF', 0.6, 4, 0.4),
      box(1.1, 0.62, 0.14, P, -0.8, 3.1, 0.4)
    ),
    G(cap(1.5, 0.8, 1.5, Y, '#FFF0A8', 0, 6.8, 0))
  );
};
const themes = () =>
  G(
    ...rows(
      ['#8E6FE0', '#B9A4F2', -1.1, -1, 3],
      ['#F08A5D', '#FFC09A', 1.1, -1, 2],
      ['#4DB6A0', '#9BE3D2', -1.1, 1.1, 1],
      ['#F2C230', '#FFE59A', 1.1, 1.1, 1],
      ['#FF9FA8', '#FFD2D6', 1.1, -1, 3],
      ['#5AAEEA', '#A9D7F7', -1.1, -1, 2]
    ).map(([a, b, x, z, n]) =>
      cap(1.9, 1.25, 1.9, a, b, x, (n - 1) * 1.25, z)
    )
  );
const booth = () =>
  G(
    G(cyl(2.1, 2.3, 0.4, CD, 0, 0, 0, 14)),
    G(
      cyl(0.16, 0.16, 2.4, '#9AA0BC', 0, 0.4, 0, 6),
      cyl(0.75, 0.55, 1.2, P, 0, 2.5, 0, 12),
      cyl(0.8, 0.8, 0.2, Y, 0, 3.7, 0, 12),
      ball(0.85, '#CDD2E2', 0, 4.4, 0, 2)
    ),
    ...[1, 2].map((i) =>
      G(
        ...[-1, 1].map((s) => {
          const m = mesh(
            new THREE.TorusGeometry(
              0.75 + i * 0.62,
              0.13,
              6,
              12,
              1.5
            ),
            i === 1 ? PL : P
          );
          m.rotation.z = s > 0 ? -0.75 : Math.PI - 0.75;
          m.position.set(0, 3.9, 0);
          return m;
        })
      )
    )
  );
const wave = () =>
  G(
    G(box(5.4, 0.45, 2.2, W)),
    ...[1.3, 2.5, 3.9, 4.8, 3.3, 2.3, 1.2].map((h, i) =>
      G(
        box(
          0.5,
          h,
          1.1,
          i === 3 ? Y : i % 2 ? T : TL,
          -2.1 + i * 0.7,
          0.45,
          0
        )
      )
    )
  );
const podium = () =>
  G(
    G(box(1.6, 1.5, 1.9, TL, -1.65, 0, 0)),
    G(box(1.7, 2.4, 2.1, T)),
    G(box(1.6, 1, 1.9, TL, 1.65, 0, 0)),
    G(
      cyl(0.5, 0.8, 0.5, '#C9930E', 0, 2.4, 0, 8),
      cyl(0.85, 0.45, 1.1, Y, 0, 2.9, 0, 10),
      box(0.16, 0.7, 0.4, Y, -0.95, 3.1, 0),
      box(0.16, 0.7, 0.4, Y, 0.95, 3.1, 0)
    ),
    G(
      ball(0.42, Y, -1.65, 1.9, 0, 2),
      ball(0.42, '#FFFFFF', 1.65, 1.4, 0, 2)
    )
  );
const relay = () =>
  G(
    G(
      box(2.2, 3.2, 1.8, W, -1, 0, 0),
      ...[0, 1, 2].flatMap((i) => [
        box(1.8, 0.62, 0.1, TL, -1, 0.4 + i * 0.92, 0.9),
        box(0.22, 0.22, 0.12, Y, -0.35, 0.6 + i * 0.92, 0.96, 2),
      ])
    ),
    G(
      box(1.3, 2.3, 0.4, DK, 1.5, 0.2, 0.4),
      box(1.05, 1.8, 0.1, '#BFE6F2', 1.5, 0.45, 0.58),
      box(0.42, 0.42, 0.1, T, 1.5, 1.1, 0.66)
    ),
    G(
      ball(0.85, '#FFFFFF', -1.5, 4.4, 0),
      ball(1.05, '#FFFFFF', -0.5, 4.7, 0),
      ball(0.75, '#FFFFFF', 0.5, 4.4, 0)
    )
  );
const voice = () => {
  const tail = mesh(new THREE.ConeGeometry(0.8, 1.3, 4), W);
  tail.rotation.x = Math.PI;
  tail.position.set(-1, 1.6, 0);
  return G(
    G(
      cyl(1.6, 1.9, 0.8, T, 0, 0, 0, 14),
      box(0.6, 1.3, 0.6, TL, 0.6, 0.8, 0),
      tail
    ),
    G(
      box(4.4, 2.7, 1.9, W, 0, 2.2, 0),
      box(4.8, 0.4, 2.2, T, 0, 4.9, 0)
    ),
    ...[0.7, 1.5, 2, 1.2, 0.8].map((h, i) =>
      G(
        box(
          0.36,
          h,
          0.14,
          i === 2 ? Y : T,
          -1.4 + i * 0.7,
          3.55 - h / 2,
          0.98
        )
      )
    )
  );
};
const streak = () =>
  G(
    ...[0.8, 1.4, 2, 2.6].map((h, i) =>
      G(
        box(
          1.05,
          h,
          1.7,
          i % 2 ? '#5AAEEA' : '#A9D7F7',
          -1.75 + i * 1.15,
          0,
          0
        )
      )
    ),
    G(
      ball(0.8, O, 1.7, 3.3, 0, 2),
      mesh(new THREE.ConeGeometry(0.72, 1.7, 8), O)
        .translateX(1.7)
        .translateY(4.3),
      ball(0.45, Y, 1.7, 3.2, 0.5, 2, 2)
    )
  );
const journal = () =>
  G(
    G(
      box(4.7, 4, 0.5, '#2F78B7', 0, 0.3, -0.2),
      box(4.2, 3, 0.12, W, 0, 0.5, 0.08),
      box(4.2, 0.42, 0.14, '#A9D7F7', 0, 3.55, 0.08)
    ),
    G(
      ...[0, 1, 2, 3].map((i) =>
        box(1.7, 0.12, 0.06, '#B8C7DA', -1, 1 + i * 0.6, 0.17)
      ),
      ...[0, 1, 2].flatMap((r) =>
        [0, 1, 2].map((i) =>
          box(
            0.4,
            0.4,
            0.06,
            (r * 3 + i) % 4 === 1 ? '#FF9FA8' : '#CFE3F2',
            0.65 + i * 0.55,
            1 + r * 0.65,
            0.17
          )
        )
      )
    ),
    G(
      box(1.3, 1, 0.6, Y, 1.7, 0, 1.1),
      (() => {
        const m = mesh(
          new THREE.TorusGeometry(0.38, 0.12, 6, 12, Math.PI),
          '#9AA0BC'
        );
        m.position.set(1.7, 1, 1.1);
        return m;
      })()
    )
  );

export const landmarks: Record<
  NonNullable<BranchData['model']>,
  () => THREE.Group
> = {
  feel,
  arabic,
  smallAI,
  typo,
  phone,
  themes,
  booth,
  wave,
  podium,
  relay,
  voice,
  streak,
  journal,
};
