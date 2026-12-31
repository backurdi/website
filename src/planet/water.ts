import { THREE } from './kit';

/** The sea: soft patches of blue, with small bright waves that drift. */
export const createSea = () => {
  const uniforms = { uT: { value: 0 }, uR: { value: 100 } };
  const material = new THREE.MeshLambertMaterial({
    color: '#3FA7E4',
  });
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vP;'
      )
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvP=position;'
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vP;uniform float uT,uR;
float hs(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
vec3 q=vP*uR;float n=ns(q*vec3(.34,1.25,.34)+vec3(uT*.12,0.,uT*.08));float m=ns(q*.055+3.);float wm=fwidth(m)+.012,wn=fwidth(n)*1.2+.01;diffuseColor.rgb*=.88+.12*smoothstep(.4-wm,.4+wm,m)+.1*smoothstep(.56-wm,.56+wm,m);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.87,.98),.6*smoothstep(.83-wn,.83+wn,n));`
      );
  };
  const sea = new THREE.Mesh(
    new THREE.SphereGeometry(1, 192, 128),
    material
  );
  sea.receiveShadow = true;
  return {
    sea,
    update: (radius: number, time: number) => {
      sea.scale.setScalar(radius);
      uniforms.uR.value = radius;
      uniforms.uT.value = time;
    },
  };
};
