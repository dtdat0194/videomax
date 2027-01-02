import * as THREE from 'three';
/** WebGL stage: linear HDR accumulation gives anti-aliasing and motion blur in one pass, over a flat background. */
export function makeStage({ w, h, scale = 1, bg, canvas }) {
  const W = Math.round(w * scale), H = Math.round(h * scale);
  const R = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  R.setSize(W, H, false); R.setClearColor(0x000000, 0); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.info.autoReset = false; R.localClippingEnabled = true;
  const scene = new THREE.Scene();
  const fov = 20, dist = h / 200 / Math.tan(fov * Math.PI / 360);
  const camera = new THREE.PerspectiveCamera(fov, w / h, 1, 400);
  scene.environment = softboxEnv(R); scene.environmentIntensity = 0.75;
  const key = new THREE.DirectionalLight(0xfff4e6, 2.3); key.position.set(-9, 15, 18); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -11, right: 11, top: 13, bottom: -13, near: 1, far: 70 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; key.shadow.radius = 4;
  const rim = new THREE.DirectionalLight(0xbcd4ff, 0.9); rim.position.set(10, 6, -12);
  scene.add(key, rim);

  const opt = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter };
  const rtS = new THREE.WebGLRenderTarget(W, H, { ...opt, depthBuffer: true }), rtA = new THREE.WebGLRenderTarget(W, H, { ...opt, type: THREE.FloatType, depthBuffer: false });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene().add(quad), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false;
  const V = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const acc = new THREE.ShaderMaterial({ uniforms: { m: { value: rtS.texture }, k: { value: 1 } }, vertexShader: V, fragmentShader: 'varying vec2 u;uniform sampler2D m;uniform float k;void main(){gl_FragColor=min(texture2D(m,u),vec4(6.))*k;}', blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false, transparent: true });
  const fin = new THREE.ShaderMaterial({ uniforms: { m: { value: rtA.texture }, bt: { value: null }, hb: { value: 0 }, bg: { value: new THREE.Color().setStyle(bg, THREE.LinearSRGBColorSpace) }, ex: { value: 1.0 }, seed: { value: 0 } }, vertexShader: V, depthTest: false, depthWrite: false, fragmentShader: `varying vec2 u;uniform sampler2D m;uniform sampler2D bt;uniform vec3 bg;uniform float ex,seed,hb;
    vec3 tone(vec3 x){ float p=max(x.r,max(x.g,x.b)); if(p>.76){float n=1.-.0576/(p-.52); x*=n/p; x=mix(x,vec3(n),1.-1./(.15*(p-n)+1.));} return x; }
    vec3 srgb(vec3 c){return mix(1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,c*12.92,vec3(lessThanEqual(c,vec3(.0031308))));}
    void main(){vec4 c=texture2D(m,u);float a=clamp(c.a,0.,1.);vec3 f=srgb(tone(max(c.rgb,0.)/max(a,1e-4)*ex));
      float n=fract(sin(dot(gl_FragCoord.xy+seed,vec2(12.9898,78.233)))*43758.5453)-.5; vec3 b=hb>.5?texture2D(bt,u).rgb:bg;gl_FragColor=vec4(mix(b,f,a)+n*a/255.,1.);}` });
  const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  const cam = { x: 0, y: 0, zoom: 1, rx: 0, ry: 0, roll: 0, tx: 0, ty: 0, tz: 0 };   // orbit round (tx,ty,tz)
  const place = () => {
    const d = dist / cam.zoom, cy = Math.cos(cam.rx), T = new THREE.Vector3(cam.tx, cam.ty, cam.tz);
    camera.position.set(Math.sin(cam.ry) * cy * d, Math.sin(cam.rx) * d, Math.cos(cam.ry) * cy * d).add(T); camera.up.set(0, 1, 0); camera.lookAt(T); camera.rotateZ(cam.roll);
    camera.translateX(cam.x - 0); camera.translateY(cam.y - 0); camera.updateMatrixWorld();
  };
  const resetCam = () => Object.assign(cam, { x: 0, y: 0, zoom: 1, rx: 0, ry: 0, roll: 0, tx: 0, ty: 0, tz: 0 });
  /** render time t with n sub-frames spread over the shutter */
  function render(t, n, shutter, update) {
    R.info.reset(); R.setRenderTarget(rtA); R.clear(); R.autoClear = true; acc.uniforms.k.value = 1 / n;
    for (let i = 0; i < n; i++) {
      update(t + (n > 1 ? ((i + .5) / n - .5) * shutter : 0)); place();
      camera.setViewOffset(W, H, halton(i + 1, 2) - .5, halton(i + 1, 3) - .5, W, H);
      R.setRenderTarget(rtS); R.clear(); R.render(scene, camera);
      quad.material = acc; R.autoClear = false; R.setRenderTarget(rtA); R.render(qs, qc); R.autoClear = true;
    }
    camera.clearViewOffset(); quad.material = fin; fin.uniforms.seed.value = (t * 977) % 61; R.setRenderTarget(null); R.render(qs, qc);
    return { calls: R.info.render.calls, tris: R.info.render.triangles };
  }
  /** a 2D canvas behind everything, instead of the flat colour */
  const setBackdrop = c => { const t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; fin.uniforms.bt.value = t; fin.uniforms.hb.value = 1; return t; };
  return { setBackdrop, THREE, scene, camera, cam, resetCam, render, renderer: R, key, rim, W, H, scale };
}
/** Product-photo studio: big soft key, side strips, dim room. No image files. */
function softboxEnv(R) {
  const s = new THREE.Scene(), box = (c, i, sx, sy, p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sy), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 })); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new THREE.Mesh(new THREE.SphereGeometry(30, 24, 16), new THREE.MeshBasicMaterial({ color: 0x3a3c42, side: THREE.BackSide })));
  box('#fff6ea', 9, 12, 8, [-9, 14, 9]); box('#ffffff', 7, 3, 20, [-17, 1, 5]); box('#dbe8ff', 6, 2.5, 20, [17, 2, 3]); box('#ffffff', 2.2, 16, 4, [0, -3, 20]); box('#9fb6ff', 2, 20, 6, [0, 8, -18]);
  const g = new THREE.PMREMGenerator(R), t = g.fromScene(s, 0.02).texture; g.dispose(); return t;
}
