import { THREE, V, glow } from './kit';
import { clamp, lerp } from './math';

// The camera, the light, and the last touch on every picture: thin outlines, softer colours and the sky.

// Shadows with a soft edge. Three's own soft shadows turn everything dark in Safari, so this blends nine plain samples.
const hardShadow = THREE.ShaderChunk.shadowmap_pars_fragment;
THREE.ShaderChunk.shadowmap_pars_fragment = hardShadow.replace(
  'shadow = step( shadowCoord.z, depth );',
  'vec2 pt=shadowCoord.xy*shadowMapSize,ci=floor(pt)+.5,fr=fract(pt);shadow=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){float wx=i<0?1.-fr.x:i>0?fr.x:1.,wy=j<0?1.-fr.y:j>0?fr.y:1.;shadow+=wx*wy*step(shadowCoord.z,textureLod(shadowMap,(ci+vec2(float(i),float(j)))/shadowMapSize,0.).r);}shadow*=.25;'
);
if (hardShadow === THREE.ShaderChunk.shadowmap_pars_fragment) {
  console.warn(
    'Soft shadows need a new patch for this version of three.'
  );
}

const NEAR = 8;
const FAR = 3000;
/** Half the height of the view, one step away from the camera. */
export const HALF_VIEW = Math.tan((13 * Math.PI) / 180);

const renderer = new THREE.WebGLRenderer({
  antialias: false,
  alpha: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.BasicShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.setClearColor(0, 0);
export const canvas = renderer.domElement;

export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(
  26,
  1,
  NEAR,
  FAR
);
const sun = new THREE.DirectionalLight('#FFF1D6', 2.6);
const sky = new THREE.HemisphereLight('#DDEFFF', '#B79A7A', 1.5);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.1;
scene.add(sun, sun.target, sky);

const picture = new THREE.WebGLRenderTarget(1, 1, {
  samples: 4,
  colorSpace: THREE.SRGBColorSpace,
  minFilter: THREE.LinearFilter,
  magFilter: THREE.LinearFilter,
  depthTexture: new THREE.DepthTexture(1, 1, THREE.FloatType),
});
const uniforms = {
  c: { value: picture.texture },
  d: { value: picture.depthTexture },
  inv: { value: new THREE.Matrix4() },
  cp: { value: V(0, 0, 0) },
  ct: { value: V(0, 0, 0) },
  R: { value: 1 },
  top: { value: new THREE.Color() },
  hor: { value: new THREE.Color() },
  Hh: { value: 70 },
  st: { value: 0 },
  px: { value: new THREE.Vector2(1, 1) },
  ln: { value: 0.7 },
  t: { value: 0 },
  g: { value: 0.85 },
  sa: { value: 0 },
  /** The planet on the screen: its middle and radius in points, and how much it hangs in space. */
  pl: { value: new THREE.Vector4(0, 0, 1, 0) },
  /** Outlines get lighter far away, or they are all you see. */
  lk: { value: 1 },
};
// float(...) because the build turns 48000.0 into 48000, which the graphics card doesn't accept as a float
const depthAt = `return float(${2 * NEAR * FAR})/(float(${
  FAR + NEAR
})-z*float(${FAR - NEAR}));`;
const finish = new THREE.Mesh(
  new THREE.PlaneGeometry(2, 2),
  new THREE.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    blending: THREE.NoBlending,
    vertexShader:
      'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 v;uniform sampler2D c;uniform highp sampler2D d;uniform mat4 inv;uniform vec3 cp,ct,top,hor;uniform float R,Hh,st,t,g,sa,ln;uniform vec2 px;uniform vec4 pl;uniform float lk;
float ld(vec2 u){float z=texture2D(d,u).x*2.-1.;${depthAt}}
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*97.);}
float hw(float h,float c,float w){float d=abs(mod(h-c+540.,360.)-180.);return exp(-d*d/(2.*w*w));}
vec3 soft(vec3 c){vec3 m=pow(max(vec3(dot(c,vec3(.4122215,.5363325,.0514460)),dot(c,vec3(.2119035,.6806995,.1073970)),dot(c,vec3(.0883025,.2817188,.6299787))),0.),vec3(1./3.));
float L=dot(m,vec3(.2104543,.7936178,-.0040720)),a=dot(m,vec3(1.9779985,-2.4285922,.4505937)),b=dot(m,vec3(.0259040,.7827718,-.8086758)),C=length(vec2(a,b)),h=degrees(atan(b,a+1e-6));
float gr=hw(h,140.,24.),bl=hw(h,238.,26.);C*=1.-g*(.27+.20*gr+.13*bl);h+=g*(-5.*gr-6.*bl);L=mix(L,L*.965+.012,g);L-=g*.03*gr*smoothstep(.6,.85,L);a=C*cos(radians(h));b=C*sin(radians(h))+g*.006*smoothstep(.5,1.,L);
m=vec3(L+.3963378*a+.2158038*b,L-.1055613*a-.0638542*b,L-.0894842*a-1.2914855*b);m=m*m*m;return vec3(dot(m,vec3(4.0767417,-3.3077116,.2309699)),dot(m,vec3(-1.2684380,2.6097574,-.3413194)),dot(m,vec3(-.0041961,-.7034186,1.7076147)));}
void main(){vec4 s=texture2D(c,v);vec3 sky=vec3(0.);
if(s.a<1.&&sa>0.){vec4 a=inv*vec4(v*2.-1.,1.,1.);vec3 rd=normalize(a.xyz/a.w-cp);float b=length(cross(ct-cp,rd));if(dot(ct-cp,rd)<0.)b=1e4;float f=clamp(1.-(b-R)/Hh,0.,1.);sky=mix(top,hor,f*mix(1.,.5,st));
vec2 ip=v/px/3.;float q=h2(floor(ip));if(q>.997&&f<.05)sky+=smoothstep(.5,.1,length(fract(ip)-.5))*st*vec3(.75,.8,1.)*(.55+.45*sin(t*2.+q*9000.));}
float al=s.a+(1.-s.a)*sa;vec3 k=(s.rgb+(1.-s.a)*sa*sky)/max(al,.001);
// lines: how sharply the depth bends here. Zero on anything flat, small on a corner, large where one thing ends in front of another.
float me=ld(v),w=me*.4618*px.y*ln,line=0.,edge=0.,best=me;vec2 at=v;
for(int i=0;i<4;i++){vec2 o=(i==0?vec2(1.,0.):i==1?vec2(0.,1.):i==2?vec2(.7071,.7071):vec2(.7071,-.7071))*px*ln;float a=ld(v+o),b=ld(v-o),x=(a+b-2.*me)/w;line+=smoothstep(6.,13.,abs(x));edge+=smoothstep(.5,1.5,x)*(1.-smoothstep(4.,8.,x));if(a<best){best=a;at=v+o;}if(b<best){best=b;at=v-o;}}
line=lk*smoothstep(0.,2.6,line);edge=smoothstep(0.,2.6,edge);k=mix(k,k*1.22+.02,.6*edge*s.a);
if(line>0.){vec4 n=texture2D(c,at);k=mix(k,n.rgb/max(n.a,.05)*vec3(.3,.27,.42),line);al=max(al,line*min(1.,n.a*1.5));}
k=clamp(soft(clamp(k,0.,1.)),0.,1.);k=mix(k*12.92,1.055*pow(k,vec3(1./2.4))-.055,step(.0031308,k))+(h2(gl_FragCoord.xy)-.5)/255.;
// in space the sun comes from one side, and a thin layer of air glows around the planet
vec2 q=(v/px-pl.xy)/pl.z;float qr=length(q),day=smoothstep(-.35,.7,dot(vec3(q,sqrt(max(0.,1.-qr*qr))),vec3(-.55,.6,.58)));
k*=mix(vec3(1.),vec3(.97,.98,1.)*(.42+.64*day)+vec3(0.,.005,.03),pl.w);
float air=pl.w*.16*pow(1.-smoothstep(.96,1.36,qr),1.6);gl_FragColor=vec4(k*al+vec3(.5,.75,.95)*air*(1.-al),al+air*(1.-al));}`,
  })
);
const finishScene = new THREE.Scene();
finishScene.add(finish);
const finishCamera = new THREE.OrthographicCamera(
  -1,
  1,
  1,
  -1,
  0,
  1
);

let width = 1;
let height = 1;
/** `ratio` is how many real pixels are drawn for each point on the screen. */
export const resize = (w: number, h: number, ratio: number) => {
  width = Math.round(w * ratio);
  height = Math.round(h * ratio);
  renderer.setSize(width, height, false);
  picture.setSize(width, height);
  uniforms.px.value.set(1 / w, 1 / h);
  uniforms.ln.value = Math.max(0.7, w / 1700, 1.05 / ratio);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
};
export const setShadowSize = (size: number) => {
  sun.shadow.mapSize.set(size, size);
  sun.shadow.map?.dispose();
  sun.shadow.map = null;
};

/** Points the camera at a spot. sx and sy move the picture, as a share of the screen. */
export const aim = (
  target: THREE.Vector3,
  distance: number,
  elevation: number,
  turn: number,
  sx: number,
  sy: number
) => {
  const e = (elevation * Math.PI) / 180;
  const a = (turn * Math.PI) / 180;
  camera.position.set(
    target.x + Math.sin(a) * Math.cos(e) * distance,
    target.y + Math.sin(e) * distance,
    target.z + Math.cos(a) * Math.cos(e) * distance
  );
  camera.lookAt(target);
  camera.setViewOffset(
    width,
    height,
    -sx * width,
    -sy * height,
    width,
    height
  );
  camera.updateMatrixWorld();
};

const mixColor = (a: string, b: string, u: number) =>
  new THREE.Color(a).lerp(new THREE.Color(b), u);

/** `landed` goes from 0 far away to 1 on an island, `night` from 0 to 1. */
export const light = (
  target: THREE.Vector3,
  landed: number,
  night: number
) => {
  sun.color
    .copy(mixColor('#FFE7C4', '#FFF0D2', landed))
    .lerp(new THREE.Color('#8FA8FF'), night);
  sun.intensity = lerp(2.7, 1, night);
  sky.intensity = lerp(1.45, 0.75, night);
  sky.color.copy(mixColor('#DDEFFF', '#7F8DE0', night));
  const o =
    lerp(54, 46, landed) + 22 * Math.sin(Math.PI * landed);
  Object.assign(sun.shadow.camera, {
    left: -o,
    right: o,
    top: o,
    bottom: -o,
    near: 10,
    far: 260,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.target.position.copy(target);
  sun.position
    .copy(target)
    .add(V(-50, lerp(50, 82, landed), lerp(80, 46, landed)));
  glow.forEach((m) => {
    m.emissiveIntensity =
      m.userData.k === 2 ? lerp(0.25, 0.8, night) : night * 1.15;
  });
};

/** The page shows through the sky until you land. */
export const paint = (
  R: number,
  near: number,
  landed: number,
  night: number,
  time: number,
  /** Where the middle of the planet is, as a share of the screen from the top left. */
  middle: { x: number; y: number }
) => {
  uniforms.inv.value.multiplyMatrices(
    camera.matrixWorld,
    camera.projectionMatrixInverse
  );
  uniforms.cp.value.copy(camera.position);
  uniforms.ct.value.set(0, -R, 0);
  uniforms.R.value = R;
  uniforms.t.value = time;
  uniforms.top.value.copy(mixColor('#4AA8EC', '#1B2458', night));
  uniforms.hor.value.copy(mixColor('#D6F0FB', '#5B6BB8', night));
  uniforms.st.value = night * 0.6 * landed;
  uniforms.sa.value = clamp((near - 0.12) / 0.63);
  const { x: right, y: down } = uniforms.px.value;
  const distance = camera.position.distanceTo(uniforms.ct.value);
  /** Points on the screen for every step in the world, one step away from the camera. */
  const scale = 1 / (2 * HALF_VIEW * down);
  uniforms.pl.value.set(
    middle.x / right,
    (1 - middle.y) / down,
    (scale * R) / Math.sqrt(Math.max(1, distance ** 2 - R ** 2)),
    1 - clamp(near / 0.45)
  );
  uniforms.lk.value = lerp(
    0.4,
    1,
    clamp((scale / distance - 1.4) / 3)
  );
  scene.updateMatrixWorld();
  renderer.shadowMap.needsUpdate = true;
  renderer.setRenderTarget(picture);
  renderer.render(scene, camera);
  renderer.setRenderTarget(null);
  renderer.render(finishScene, finishCamera);
};
