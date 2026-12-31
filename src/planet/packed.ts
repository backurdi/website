import type { Island } from './island';
import { THREE, V, isMesh, tones } from './kit';

// Every finished island is packed into one mesh, and the graphics chip bends it around the planet.
// That turns hundreds of small drawing jobs into one, and nothing has to be rebuilt while you fly.

const UP = V(0, 1, 0);
const uniforms = { radius: { value: 37 }, time: { value: 0 } };
export const bendPacked = (radius: number, time: number) => {
  uniforms.radius.value = radius;
  uniforms.time.value = time;
};

/** Small movement that carries on in a packed island: below 100 it floats, above 100 it's pressed like a key. */
export const sway = new Map<THREE.Object3D, number>();

// aA: where the piece stands on the island (x, z), its sway, its glow
const HEAD = `attribute vec4 aA;uniform float bR,bT;
vec3 bN(){float r=length(aA.xy)+1e-5,q=r/bR;return vec3(sin(q)*aA.x/r,cos(q),sin(q)*aA.y/r);}
vec3 bV(vec3 v,vec3 n){vec3 k=vec3(n.z,0.,-n.x);return v*n.y+cross(k,v)+k*dot(k,v)/(1.+n.y);}
vec3 bP(vec3 p){if(aA.z>100.)p.y-=.2*smoothstep(.9,.99,sin(bT*3.1+(aA.z-101.)*2.399));else if(aA.z>0.)p.y+=.13*sin(bT*1.4+aA.z);vec3 n=bN();return bV(p,n)+vec3(n.x*bR,(n.y-1.)*bR,n.z*bR);}
#include <common>`;
const bent = <T extends THREE.Material>(
  m: T,
  glows: boolean
) => {
  m.onBeforeCompile = (s) => {
    s.uniforms.bR = uniforms.radius;
    s.uniforms.bT = uniforms.time;
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        HEAD + (glows ? '\nvarying float vE;' : '')
      )
      .replace(
        '#include <begin_vertex>',
        'vec3 transformed=bP(position);' +
          (glows ? 'vE=aA.w;' : '')
      )
      .replace(
        '#include <beginnormal_vertex>',
        'vec3 objectNormal=bV(normal,bN());'
      );
    if (glows) {
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nvarying float vE;'
        )
        .replace(
          '#include <emissivemap_fragment>',
          'totalEmissiveRadiance=vColor.rgb*vE;'
        );
    }
  };
  m.customProgramCacheKey = () =>
    glows ? 'packed' : 'packed-depth';
  return m;
};
const look = bent(
  new THREE.MeshToonMaterial({
    vertexColors: true,
    gradientMap: tones,
  }),
  true
);
const depth = bent(new THREE.MeshDepthMaterial(), false);

/** Packs an island that is laid out for radius R. What is in `moving` stays as it is. */
export const pack = (
  { g: island }: Island,
  R: number,
  moving: Set<THREE.Object3D>
) => {
  const positions: number[] = [];
  const normals: number[] = [];
  const colors: number[] = [];
  const spots: number[] = [];
  const loose: THREE.Object3D[] = [];
  const toIsland = island.matrixWorld.clone().invert();
  const v = V(0, 0, 0);
  const n = V(0, 0, 0);
  const normalMatrix = new THREE.Matrix3();
  const color = new THREE.Color();

  /** Where a point stands, and how to straighten the ground under it. */
  const footing = (p: THREE.Vector3) => {
    const up = V(p.x, p.y + R, p.z).normalize();
    const flatten = new THREE.Quaternion()
      .setFromUnitVectors(UP, up)
      .invert();
    const arc = Math.acos(Math.min(1, up.y)) * R;
    const s = Math.hypot(up.x, up.z) || 1;
    return {
      x: (up.x / s) * arc,
      z: (up.z / s) * arc,
      ground: up.multiplyScalar(R).sub(V(0, R, 0)),
      flatten,
    };
  };

  const add = (
    o: Parameters<typeof isMesh>[0],
    root: THREE.Object3D | undefined,
    fx: number,
    matrix: THREE.Matrix4,
    tint?: THREE.Color
  ) => {
    if (!isMesh(o)) return;
    const g = o.geometry.index
      ? o.geometry.toNonIndexed()
      : o.geometry;
    const position = g.getAttribute('position');
    const normal = g.getAttribute('normal');
    const own = o.material.vertexColors
      ? g.getAttribute('color')
      : undefined;
    const glows =
      o.material instanceof THREE.MeshBasicMaterial
        ? 0.8
        : o.material.userData.k === 2
        ? 0.25
        : 0;
    normalMatrix.getNormalMatrix(matrix);
    const shared = root && footing(root.position);
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(matrix);
      n.fromBufferAttribute(normal, i)
        .applyMatrix3(normalMatrix)
        .normalize();
      const { x, z, ground, flatten } = shared ?? footing(v);
      v.sub(ground).applyQuaternion(flatten);
      n.applyQuaternion(flatten);
      if (fx > 0 && fx < 100) v.y -= 0.13 * Math.sin(fx);
      if (own) color.fromBufferAttribute(own, i);
      else color.copy(o.material.color);
      if (tint) color.multiply(tint);
      positions.push(v.x, v.y, v.z);
      normals.push(n.x * 127, n.y * 127, n.z * 127);
      colors.push(
        Math.min(1, color.r) * 65535,
        Math.min(1, color.g) * 65535,
        Math.min(1, color.b) * 65535
      );
      spots.push(x, z, fx, glows);
    }
  };

  const visit = (
    o: THREE.Object3D,
    root: THREE.Object3D | undefined,
    fx: number
  ) => {
    if (!o.visible || moving.has(o)) return;
    fx = sway.get(o) ?? fx;
    if (isMesh(o) && !o.material.map) {
      loose.push(o);
      const matrix = toIsland.clone().multiply(o.matrixWorld);
      if (o instanceof THREE.InstancedMesh) {
        for (let i = 0; i < o.count; i++) {
          const one = new THREE.Matrix4();
          const tint = new THREE.Color();
          o.getMatrixAt(i, one);
          o.getColorAt(i, tint);
          add(o, root, fx, one.premultiply(matrix), tint);
        }
      } else {
        add(o, root, fx, matrix);
      }
    }
    o.children.forEach((k) => visit(k, root, fx));
  };
  [...island.children].forEach((o) =>
    visit(o, o.position.lengthSq() < 1e-6 ? undefined : o, 0)
  );

  const g = new THREE.BufferGeometry();
  g.setAttribute(
    'position',
    new THREE.BufferAttribute(new Float32Array(positions), 3)
  );
  g.setAttribute(
    'normal',
    new THREE.BufferAttribute(new Int8Array(normals), 3, true)
  );
  g.setAttribute(
    'color',
    new THREE.BufferAttribute(new Uint16Array(colors), 3, true)
  );
  g.setAttribute(
    'aA',
    new THREE.BufferAttribute(new Float32Array(spots), 4)
  );
  g.boundingSphere = new THREE.Sphere(V(0, 0, 0), 36);
  const packed = new THREE.Mesh(g, look);
  packed.customDepthMaterial = depth;
  packed.castShadow = true;
  packed.receiveShadow = true;
  packed.visible = false;
  island.add(packed);

  /** Switches between the packed island and its loose parts. */
  return (on: boolean) => {
    if (packed.visible === on) return;
    packed.visible = on;
    loose.forEach((o) => o.layers.set(on ? 1 : 0));
  };
};
