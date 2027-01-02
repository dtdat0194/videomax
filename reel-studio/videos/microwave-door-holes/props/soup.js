/** Bowl of orange soup on a glass turntable. ORIGIN = bottom of the hub, centre. Disc r 1.6 (y .13-.25), bowl y .25-1.35, r 1.2 at the rim, soup edge at y 1.2.
 *  set({spin, heat, steam, t, still})  pure. spin in radians; t = seconds, drives steam and bubbles only; still 1 = steam keeps one fixed shape.
 *  The reel camera looks almost level into the oven, so leaves and bubbles stand a little above the rim: that is what shows the turning. */
import { inject } from './wave.js';
const RIM = 1.35, TAU = Math.PI * 2;

export default function ({ THREE, kit, clamp, rng }) {
  const g = new THREE.Group(), turn = new THREE.Group(), { mat, mesh, tex } = kit, rnd = rng(11); g.add(turn);
  const lathe = (p, n = 72) => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), n);
  const U = { uHeat: { value: 0 }, uSteam: { value: 0 }, uT: { value: 0 }, uStill: { value: 0 } };
  // ---------- turntable: hub, glass plate, frosted ring with marks that show the turning
  turn.add(mesh(lathe([[0, .13], [.34, .13], [.34, .05], [.38, .02], [.38, 0], [0, 0]], 40), mat.plastic('#d9d4c8')));
  const plate = mesh(lathe([[0, .13], [1.50, .13], [1.575, .145], [1.6, .18], [1.6, .215], [1.585, .24], [1.55, .25], [1.50, .235], [1.44, .225], [0, .225]], 96), mat.glass('#bfe3e6', { opacity: .34 }), { cast: false }); plate.renderOrder = 1; turn.add(plate);
  const lip = mesh(new THREE.TorusGeometry(1.588, .016, 8, 96), mat.glow('#d8f2f3', .75, { transparent: true, opacity: .75 }), { cast: false, receive: false }); lip.rotation.x = Math.PI / 2; lip.position.y = .235; turn.add(lip);
  const nub = new THREE.InstancedMesh(new THREE.BoxGeometry(.09, .05, .03), mat.glow('#e6fafa', .7, { transparent: true, opacity: .7 }), 20), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  for (let i = 0; i < 20; i++) { const a = (i + (i % 5 > 2 ? .3 : 0)) / 20 * TAU; nub.setMatrixAt(i, M.compose(v.set(Math.sin(a) * 1.588, .19, Math.cos(a) * 1.588), q.setFromEuler(e.set(0, a, 0)), one)); } nub.frustumCulled = false; turn.add(nub);
  // ---------- bowl
  const art = tex(2048, 512, (c, w, h) => { c.fillStyle = '#F4E6CB'; c.fillRect(0, 0, w, h); const Y = y => h * (1 - y);
    for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(122,84,44,${.1 + rnd() * .25})`; c.beginPath(); c.arc(rnd() * w, rnd() * h, .8 + rnd() * 1.8, 0, 7); c.fill(); }   // stoneware specks
    c.fillStyle = '#1F3566'; c.beginPath(); for (let x = 0; x <= w; x += 16) c.lineTo(x, Y(.80) + 4 * Math.sin(x / w * TAU * 3) + 3 * Math.sin(x / w * TAU * 7)); for (let x = w; x >= 0; x -= 16) c.lineTo(x, Y(.44) + 5 * Math.sin(x / w * TAU * 2 + 1) + 3 * Math.sin(x / w * TAU * 9)); c.fill();
    c.strokeStyle = 'rgba(120,150,210,.28)'; for (let i = 0; i < 16; i++) { c.lineWidth = 1 + rnd() * 3; const y = Y(.46 + rnd() * .32), x = rnd() * w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 200 + rnd() * 500, y + 2); c.stroke(); }   // brush marks
    c.fillStyle = '#F4E6CB'; for (let i = 0; i < 12; i++) { const x = (i + .5) / 12 * w; c.beginPath(); c.ellipse(x, Y(.62), 15, 26, .35, 0, 7); c.fill(); }   // painted grains in the stripe
    c.fillStyle = '#a98a5f'; c.beginPath(); c.ellipse(w * .31, Y(.97), 15, 7, .2, 0, 7); c.fill(); });   // chip on the rim
  const out = [[0, .25], [.50, .25], [.53, .262], [.54, .30], [.60, .335], [.74, .42], [.90, .57], [1.03, .76], [1.12, .97], [1.175, 1.18], [1.195, 1.29], [1.2, 1.325], [1.19, RIM - .004], [1.165, RIM]], og = lathe(out), op = og.attributes.position, ou = og.attributes.uv;
  for (let i = 0; i < op.count; i++) ou.setY(i, (op.getY(i) - .25) / (RIM - .25));
  const bowlM = inject(mat.plastic('#ffffff', { map: art, roughness: .34 }), U, { head: 'varying float vY;', begin_vertex: 'vY=position.y;' }, { head: 'varying float vY;uniform float uHeat;', emissivemap_fragment: 'totalEmissiveRadiance+=vec3(1.,.30,.05)*uHeat*(.03*smoothstep(.9,1.3,vY)+.5*smoothstep(1.19,1.36,vY));' }, 'soup-bowl');
  turn.add(mesh(og, bowlM)); turn.add(mesh(lathe([[1.166, RIM], [1.145, RIM - .005], [1.13, 1.32], [1.115, 1.1]]), inject(mat.plastic('#F4E6CB'), U, {}, { head: 'uniform float uHeat;', emissivemap_fragment: 'totalEmissiveRadiance+=vec3(1.,.34,.06)*uHeat*.9;' }, 'soup-in')));
  // ---------- soup: a domed skin, edge .15 below the rim, middle level with it
  const top = r => 1.2 + .165 * (1 - (r / 1.13) ** 2);
  const skin = tex(1024, 1024, (c, w) => { const gr = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, '#F58A25'); gr.addColorStop(.8, '#EE7615'); gr.addColorStop(1, '#C9540B'); c.fillStyle = gr; c.fillRect(0, 0, w, w); c.lineCap = 'round';
    for (const [x, y, s, a0] of [[.36, .42, 1, 0], [.66, .62, .8, 2.4]]) { c.strokeStyle = '#FFE9C4'; for (let i = 0; i < 90; i++) { const k = i / 90, a = a0 + k * 11, r = (14 + k * 150) * s; c.lineWidth = (5 + 20 * Math.sin(k * Math.PI)) * s; c.beginPath(); c.arc(w * x, w * y, r, a, a + .16); c.stroke(); } }
    for (let i = 0; i < 70; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * .46 * w; c.fillStyle = 'rgba(255,190,90,.5)'; c.beginPath(); c.arc(w / 2 + Math.cos(a) * r, w / 2 + Math.sin(a) * r, 3 + rnd() * 9, 0, 7); c.fill(); } });
  const sg = lathe([...Array(13)].map((_, i) => { const r = 1.13 * (1 - i / 12); return [r, top(r)]; })), sp = sg.attributes.position, su = sg.attributes.uv; for (let i = 0; i < sp.count; i++) su.setXY(i, .5 + sp.getX(i) / 2.3, .5 - sp.getZ(i) / 2.3);
  const hot = (c, o, k) => inject(mat.soft(c, { clearcoat: .12, specularIntensity: .5, ...o }), U, {}, { head: 'uniform float uHeat;', emissivemap_fragment: `totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.5,.85,.5)*uHeat*${k};` }, 'soup-hot' + k);
  turn.add(mesh(sg, hot('#ffffff', { map: skin, roughness: .6, envMapIntensity: .5, emissive: '#c2500a', emissiveIntensity: .25, side: THREE.DoubleSide }, '1.0'), { cast: false }));
  // three herb leaves, tips up
  const ls = new THREE.Shape(); ls.moveTo(0, 0); ls.bezierCurveTo(.17, .08, .16, .30, 0, .46); ls.bezierCurveTo(-.16, .30, -.17, .08, 0, 0); const lg = new THREE.ShapeGeometry(ls, 14), lp = lg.attributes.position; for (let i = 0; i < lp.count; i++) { const x = lp.getX(i), y = lp.getY(i); lp.setZ(i, .9 * x * x - .55 * y * y + Math.abs(x) * .25); } lg.computeVertexNormals();
  { const u = lg.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, lp.getX(i) * 2.6 + .5, lp.getY(i) / .46); }
  const veins = tex(128, 128, (c, w) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, w); c.strokeStyle = '#f2ffd0'; c.fillStyle = 'rgba(40,70,20,.28)'; c.fillRect(0, 0, w, w); c.lineWidth = 7; c.beginPath(); c.moveTo(w / 2, w); c.lineTo(w / 2, 10); c.stroke(); c.lineWidth = 3; for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(w / 2, w * .9 - i * 20); c.lineTo(w / 2 + s * 44, w * .9 - i * 20 - 26); c.stroke(); } }), green = ['#5FBE46', '#4CAE40', '#74CC50'];
  [[.50, .2, .95, 1], [.62, 2.5, .8, .9], [.42, 4.4, 1.05, .82]].forEach(([r, a, up, s], i) => { const L = new THREE.Group(), m = mesh(lg, mat.soft(green[i], { map: veins, side: THREE.DoubleSide, emissive: green[i], emissiveIntensity: .22 })); L.add(m); L.scale.setScalar(s); L.position.set(Math.sin(a) * r, top(r) - .03, Math.cos(a) * r); L.rotation.set(0, a + .5, 0); m.rotation.x = -(Math.PI / 2 - up); turn.add(L); });
  // ---------- bubbles: each swells, stands a moment and is gone
  const BN = 22, bub = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), hot('#F79A3C', { roughness: .15 }, '.8'), BN), bs = [...Array(BN)].map((_, i) => ({ r: Math.sqrt((i + .5) / BN) * .98, a: i * 2.4, s: .05 + rnd() * .06, T: .55 + rnd() * .6, o: rnd() })); bub.frustumCulled = false; turn.add(bub);
  // warm breath of light over the rim
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;vec4 m=modelViewMatrix*vec4(0.,1.36,0.,1.);m.xy+=u*vec2(1.75,.62);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec2 u;uniform float uHeat;void main(){float d=max(0.,1.-length(u));gl_FragColor=vec4(1.,.40,.09,uHeat*.75*d*d);}' })); gl.frustumCulled = false; gl.renderOrder = 3; g.add(gl);
  // ---------- steam: three ribbons that always face the camera and do not turn with the plate
  const st = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `attribute vec3 aC;uniform float uT,uStill,uSteam;varying vec2 u;varying float vS;
      float w(float y,float t,float s){return (.13*sin(y*3.6-t*2.3+s*2.1)+.06*sin(y*7.1-t*3.1+s*4.3))*(.25+y*.75);}
      void main(){u=vec2(position.x*2.,uv.y);vS=aC.z;float h=1.5*mix(.45,1.,uSteam),y=uv.y*h,o=mix(w(y,uT,aC.z),w(y,0.,aC.z),uStill);
      vec4 m=modelViewMatrix*vec4(0.,${RIM - .08}+y,0.,1.);m.x+=aC.x+o+position.x*(.17+.30*uv.y+.06*sin(y*5.+aC.z*3.));gl_Position=projectionMatrix*m;}`,
    fragmentShader: `varying vec2 u;varying float vS;uniform float uSteam,uT,uStill;void main(){float x=1.-u.x*u.x;float n=mix(.5+.5*sin(u.y*9.-uT*3.+vS*5.),.5+.5*sin(u.y*9.+vS*5.),uStill);
      float a=x*x*smoothstep(0.,.14,u.y)*pow(1.-u.y,.85)*mix(.72,1.,n);gl_FragColor=vec4(1.,.97,.92,min(1.,a*.95)*uSteam);}` });
  for (const [x, z, s] of [[-.52, .1, 0], [.04, -.15, 1], [.56, .12, 2]]) { const p = new THREE.PlaneGeometry(1, 1, 6, 40); p.setAttribute('aC', new THREE.Float32BufferAttribute(Array(p.attributes.position.count).fill([x, z, s]).flat(), 3)); const m = new THREE.Mesh(p, st); m.frustumCulled = false; m.renderOrder = 4; m.name = 'steam'; g.add(m); }
  const steams = g.children.filter(o => o.name === 'steam');

  g.set = ({ spin = 0, heat = 0, steam = 0, t = 0, still = 0 } = {}) => {
    heat = clamp(heat); steam = clamp(steam); turn.rotation.y = spin; U.uHeat.value = heat; U.uSteam.value = steam; U.uT.value = t; U.uStill.value = clamp(still);
    bub.visible = gl.visible = heat > .002; for (const o of steams) o.visible = steam > .002;
    if (bub.visible) { bs.forEach((b, i) => { const k = (((t / b.T + b.o) % 1) + 1) % 1, s = b.s * heat * (k < .8 ? Math.sin(k / .8 * Math.PI / 2) : Math.max(.001, 1 - (k - .8) / .06)) ; const c = Math.max(.0005, s); bub.setMatrixAt(i, M.compose(v.set(Math.sin(b.a) * b.r, top(b.r), Math.cos(b.a) * b.r), q.identity(), one.set(c, c, c))); }); bub.instanceMatrix.needsUpdate = true; }
  };
  g.set(); return g;
}
