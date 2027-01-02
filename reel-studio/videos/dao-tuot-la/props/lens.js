import { COL } from './branch.js';
/** Big round magnifier with a close-up of a peach node: slim brown LEAF bud in the middle (never changes), a round fuzzy FLOWER bud on each side, and the leaf. The right flower bud is the hero (face, ring, twitch, notes); the left one does the same smaller and later. ORIGIN = centre of the glass, faces +z. Ring r 2.85..3.1, 0.3 deep; bamboo handle to the lower left, 1.2 long.
 *  The picture is a small scene of its own (orthographic, 1 unit = 1 lens unit), drawn into a texture just before the glass is drawn, in every sub-frame: always round-clipped, the same at any place, scale and camera, and `focus` is a real blur.
 *  set({leaf, spot, tag, path, notes, fall, bud, breathe, tight, eyes, zzz, ring, focus, tilt}) as in storyboard.json, pure; a control that is left out keeps its value, so pass every control you ever change.
 *  Extras: pathFrom 0..1 = where the dotted line begins (animate 0 > 1 to let it go out from the leaf end), eyesK 0..1 = opacity of the face (for fades), twitch 0..1 = the hero bud jumps 12 deg and 15% longer, shiver = radians the leaf turns about its foot. */
const DEF = { leaf: 0, spot: 0, tag: 0, path: 0, pathFrom: 0, notes: [], fall: 0, bud: 0, breathe: 0, tight: 0, eyes: 'none', eyesK: 1, zzz: null, ring: 0, focus: 1, tilt: 0, twitch: 0, shiver: 0 };
const TAU = Math.PI * 2, FOOT = [.92, -.9], LEAN = -9 * Math.PI / 180;

export default function ({ THREE, kit, clamp, lerp, ease, rng }) {
  const g = new THREE.Group(), { mat, mesh, tex, label } = kit, rnd = rng(9), quiet = { cast: false, receive: false }, v3 = (x, y, z = 0) => new THREE.Vector3(x, y, z);
  const pic = new THREE.Scene(), eye = new THREE.OrthographicCamera(-3, 3, 3, -3, .1, 60); eye.position.z = 30; eye.updateMatrixWorld();
  const key = new THREE.DirectionalLight('#fff4e6', 2.1); key.position.set(-9, 13, 14); pic.add(key);
  const rt = new THREE.WebGLRenderTarget(1200, 1200, { type: THREE.HalfFloatType, samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
  /** flat picture part: drawn in the order given, over the solid things */
  const flat = (geo, color, order, o) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, depthTest: false, depthWrite: false, ...o })); m.renderOrder = order; return m; };
  const at = (o, x, y, z = 0, to = pic) => { o.position.set(x, y, z); to.add(o); return o; };
  const lin = (a, b, t) => a.clone().lerp(b, t), C = c => new THREE.Color(c);

  at(flat(new THREE.PlaneGeometry(6.2, 6.2), '#fff', -10, { transparent: false, map: tex(256, 256, c => { const r = c.createRadialGradient(140, 120, 10, 128, 128, 140); r.addColorStop(0, '#40566A'); r.addColorStop(1, '#2B3A48'); c.fillStyle = r; c.fillRect(0, 0, 256, 256); }) }), 0, 0, -5);

  // ---------- twig: round wood with a knot where the buds sit
  const bark = tex(1024, 256, (c, w, h) => { c.fillStyle = '#6B463D'; c.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { c.fillStyle = rnd() < .55 ? `rgba(40,20,18,${.08 + rnd() * .2})` : `rgba(168,120,104,${.06 + rnd() * .16})`; c.fillRect(rnd() * w, rnd() * h, 20 + rnd() * 120, 1 + rnd() * 3); } for (let i = 0; i < 46; i++) { c.fillStyle = `rgba(205,172,150,${.35 + rnd() * .35})`; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, 3 + rnd() * 3, 7 + rnd() * 9, 0, 0, TAU); c.fill(); } for (const x of [150, 420, 860]) { c.fillStyle = 'rgba(190,150,132,.45)'; c.fillRect(x, 0, 5, h); c.fillStyle = 'rgba(40,20,16,.4)'; c.fillRect(x + 5, 0, 5, h); } });
  { const q = new THREE.CylinderGeometry(.3, .3, 6.4, 28, 60, true), p = q.attributes.position, uv = q.attributes.uv; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 + .2 * Math.exp(-(((y - .25) / .6) ** 2)) + .03 * Math.sin(y * 5) + .02 * Math.sin(y * 13 + 1); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); uv.setXY(i, uv.getY(i), uv.getX(i)); } q.computeVertexNormals(); q.rotateZ(-Math.PI / 2);
    const t = mesh(q, mat.matte('#ffffff', { map: bark, roughness: .8 }), quiet); t.rotation.z = Math.atan2(.6, 5.8); at(t, 0, -1.25, -.1); }
  const scar = at(flat(new THREE.PlaneGeometry(.44, .3), '#fff', 2, { map: tex(220, 150, c => { c.beginPath(); c.moveTo(14, 40); c.quadraticCurveTo(110, 4, 206, 40); c.quadraticCurveTo(190, 142, 110, 144); c.quadraticCurveTo(30, 142, 14, 40); c.fillStyle = '#D6B58F'; c.fill(); c.strokeStyle = '#3A211B'; c.lineWidth = 9; c.stroke(); c.fillStyle = '#6E4634'; for (const [x, y] of [[62, 62], [110, 84], [158, 62]]) { c.beginPath(); c.arc(x, y, 11, 0, TAU); c.fill(); } }) }), -.02, -1.1); scar.rotation.z = .1;

  // ---------- buds. Body: round wrapped petals. Six soft scales in two rings ride on it: a fatter body pushes them apart and they stay behind as a cup
  const top = e => Math.pow(.45 / (.45 + e), .45) * Math.pow(e / (.45 + e), e), prof = (v, e = .5) => v <= 0 || v >= 1 ? 0 : Math.pow(v, .45) * Math.pow(1 - v, e) / top(e), NU = 60, NV = 30, bodyG = new THREE.PlaneGeometry(1, 1, NU, NV);
  { const p = bodyG.attributes.position, col = new Float32Array(p.count * 3), a0 = C('#ffffff'), a1 = C('#c9708c'); for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const n = j * (NU + 1) + i, v = (1 - Math.cos(j / NV * Math.PI)) / 2, a = i / NU * TAU, w = (((a / TAU) * 4 + v * .9 + .35) % 1 + 1) % 1, r = prof(v, .56) * (1 + .1 * (w - .5) * Math.sin(Math.PI * v)); p.setXYZ(n, Math.sin(a) * r / 2, v, Math.cos(a) * r / 2); lin(a0, a1, .95 * Math.exp(-w * 9) + .4 * (1 - v)).toArray(col, n * 3); } bodyG.setAttribute('color', new THREE.BufferAttribute(col, 3)); const x = bodyG.index.array; for (let i = 0; i < x.length; i += 3) [x[i], x[i + 1]] = [x[i + 1], x[i]]; bodyG.computeVertexNormals();
    const N = bodyG.attributes.normal; for (let j = 0; j <= NV; j++) { const a = j * (NU + 1), b = a + NU; for (const k of ['X', 'Y', 'Z']) { const m = (N['get' + k](a) + N['get' + k](b)) / 2; N['set' + k](a, m); N['set' + k](b, m); } } }
  const SU = 12, SV = 12, NH = 420, scales = [[.62, 1.25, .06, 1.15], [1, 1.3, .02, 0]].flatMap(([y1, hw, off, a0]) => [0, 1, 2].map(i => ({ y1, hw, off: off + i * .008, a: a0 + i * TAU / 3 })));
  const hairs = Array.from({ length: NH }, (_, i) => ({ s: scales[i % 6], u: rnd() * 1.8 - .9, q: .12 + .84 * Math.sqrt(rnd()), l: .05 + .06 * rnd(), d: rnd() - .5 }));
  const scaleGeo = () => { const q = new THREE.BufferGeometry(), uv = [], ix = []; scales.forEach((_, s) => { const o = s * (SU + 1) * (SV + 1); for (let j = 0; j <= SV; j++) for (let i = 0; i <= SU; i++) { uv.push(i / SU, j / SV); if (i < SU && j < SV) { const n = o + j * (SU + 1) + i; ix.push(n, n + 1, n + SU + 1, n + 1, n + SU + 2, n + SU + 1); } } }); q.setAttribute('position', new THREE.BufferAttribute(new Float32Array(uv.length / 2 * 3), 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(ix); return q; };
  const wide = q => Math.pow(1 - Math.pow(q, 2.3), .72), scaleT = tex(256, 256, c => {   // one scale: soft brown, lighter and woolly toward the rim
    const draw = (k, f) => { c.beginPath(); c.moveTo(128, 256); for (let m = 0; m < 2; m++) for (let i = 0; i <= 60; i++) { const q = (m ? 60 - i : i) / 60; c.lineTo(128 + (m ? -1 : 1) * 118 * k * wide(q), 254 - 244 * q * (.9 + .1 * k)); } c.fillStyle = f; c.fill(); };
    draw(1, '#A08C74'); c.save(); c.filter = 'blur(9px)'; const q = c.createLinearGradient(0, 256, 0, 0); q.addColorStop(0, '#4A3A30'); q.addColorStop(.4, '#74604F'); q.addColorStop(1, '#8B7763'); draw(.9, q); c.restore(); c.globalCompositeOperation = 'source-atop'; c.lineCap = 'round';
    for (let i = 0; i < 700; i++) { const x = rnd() * 256, y = rnd() * 256, l = 8 + rnd() * 14; c.strokeStyle = rnd() < .6 ? 'rgba(214,198,170,.2)' : 'rgba(50,36,28,.16)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (x - 128) * .04 + (rnd() - .5) * 5, y - l); c.stroke(); } });
  const scaleM = mat.matte('#ffffff', { map: scaleT, alphaTest: .45, side: THREE.DoubleSide, roughness: .95, sheen: .6, sheenRoughness: .5, sheenColor: C('#D8C6A6') }), hairM = new THREE.MeshBasicMaterial({ color: '#C3B193', side: THREE.DoubleSide, transparent: true, opacity: .6, depthWrite: false }), TONE = [C('#8A7660'), C(COL.tipPale), C(COL.tipPink)];
  const buds = [[-.52, -1.02, -.55, .74, .3], [.2, -.98, .35, 1, .01], [FOOT[0], FOOT[1], -.1, 1, LEAN]].map(([x, y, z, k, rot]) => { const b = new THREE.Group(), bodyM = mat.soft('#ffffff', { vertexColors: true, roughness: .62, clearcoat: 0, sheen: .4, sheenRoughness: .6, sheenColor: C('#ffe3ea') }), body = mesh(bodyG, bodyM, quiet), sg = scaleGeo(), hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NH * 9), 3)); b.add(body, mesh(sg, scaleM, quiet), mesh(hg, hairM, quiet)); b.children[1].frustumCulled = b.children[2].frustumCulled = false; at(b, x, y, z); b.rotation.z = rot; return { b, body, bodyM, sg, hg, k, rot }; }), [side, leafBud, main] = buds;
  const keysOf = (x, a) => { let i = 0; while (i < a.length - 2 && x > a[i + 1][0]) i++; const [x0, y0] = a[i], [x1, y1] = a[i + 1]; return lerp(y0, y1, ease.sine(clamp((x - x0) / (x1 - x0)))); };
  const size = (bud, tight) => ({ H: keysOf(bud, [[0, 1.68], [.35, 2.06], [.8, 2.55], [1, 2.8]]), W: keysOf(bud, [[0, 1.12], [.35, 1.26], [.8, 1.84], [1, 1.98]]) * (1 - .06 * tight), cup: keysOf(bud, [[0, 1.7], [.35, 1.6], [.8, 1.12], [1, 1.05]]) });
  /** lay scales and fuzz on a bud; e = how pointed the bud is */
  function shape(o, { H, W, cup }, bud, tight, e = .5) {
    const sp = o.sg.attributes.position.array, hp = o.hg.attributes.position.array, thin = Math.pow(1.12 / Math.max(W, 1.12), .35), loose = .05 * (1 - tight) + .05 * clamp(bud / .35), fat = Math.min(1, W); let n = 0;
    const spot = (s, u, q, up) => { const y = s.y1 * q * cup, a = s.a + u * s.hw * thin, r = Math.max(prof(Math.min(.999, y / H), e) * W / 2, y < .2 ? .24 * W : 0) + fat * ((s.off + .03) * (1 - .9 * q ** 4) + loose * q * q * q + .02 * (1 - u * u)) + up; return [Math.sin(a) * r, y * 1.01, Math.cos(a) * r]; };
    for (const s of scales) for (let j = 0; j <= SV; j++) for (let i = 0; i <= SU; i++) { sp.set(spot(s, i / SU * 2 - 1, j / SV, 0), n); n += 3; }
    hairs.forEach((h, i) => { const u = h.u * wide(h.q), [x, y, z] = spot(h.s, u, h.q, 0), [X, Y, Z] = spot(h.s, u + h.d * .12, h.q, h.l * fat); hp.set([x - .007, y, z, x + .007, y, z, X, Y + h.l * .8, Z], i * 9); });
    o.sg.attributes.position.needsUpdate = o.hg.attributes.position.needsUpdate = true; o.sg.computeVertexNormals();
  }
  const dress = (o, bud, tight) => { const D = size(bud, tight); shape(o, D, bud, tight); o.body.scale.set(D.W, D.H * (bud < .02 ? .96 : 1), D.W); o.bodyM.color.copy(bud < .35 ? lin(TONE[0], TONE[1], ease.sine(clamp(bud / .2))) : lin(TONE[1], TONE[2], clamp((bud - .35) / .4))); return D; };
  shape(leafBud, { H: 1.12, W: .36, cup: 1.12 }, 0, 1, 1); leafBud.body.scale.set(.3, .95, .3); leafBud.bodyM.color.copy(TONE[0]); leafBud.b.children[2].visible = false;   // smooth, no fuzz

  // ---------- face
  const face = new THREE.Group(), shut = new THREE.Group(), open = new THREE.Group(), faceM = []; main.b.add(face); face.add(shut, open);
  const fl = (geo, c, o, to, x, y = 0, a = 1) => { const m = flat(geo, c, o); m.userData.a = a; faceM.push(m); return at(m, x, y, 0, to); };
  for (const x of [-.25, .25]) { fl(new THREE.CircleGeometry(.2, 32), '#85715D', 10, shut, x, 0, .55); fl(new THREE.RingGeometry(.14, .205, 32, 1, Math.PI * 1.02, Math.PI * .96), '#2A1B13', 11, shut, x, .01); fl(new THREE.CircleGeometry(.195, 32), '#F3E6CE', 10, open, x); fl(new THREE.CircleGeometry(.13, 32), '#1C120E', 11, open, x + .012, -.01); fl(new THREE.CircleGeometry(.045, 16), '#fff', 12, open, x - .035, .05); }

  // ---------- leaf: stalk, then a blade that unrolls
  const stalkC = new THREE.CatmullRomCurve3([v3(0, -1.05, .2), v3(-.16, -.62, .3), v3(-.44, -.2, .3), v3(-.75, .15, .25)]), stalkG = new THREE.TubeGeometry(stalkC, 40, .055, 10), stalk = mesh(stalkG, mat.soft('#8DB05A'), quiet); pic.add(stalk);
  const LU = 10, LV = 44, LEN = 3.75, DIR = Math.atan2(2.15, -1.8), bladeG = new THREE.PlaneGeometry(1, 1, LU, LV), blade = new THREE.Group(); { const uv = bladeG.attributes.uv; for (let j = 0; j <= LV; j++) for (let i = 0; i <= LU; i++) uv.setXY(j * (LU + 1) + i, i / LU, j / LV); }
  const leafT = tex(512, 1024, (c, w, h) => { const q = c.createLinearGradient(0, 0, w, 0); q.addColorStop(0, '#4C8A38'); q.addColorStop(.49, '#67A84C'); q.addColorStop(.51, '#5C9A43'); q.addColorStop(1, '#3F7A30'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.lineCap = 'round'; for (let i = 0; i < 15; i++) { const y = h - 30 - i * 66; for (const m of [-1, 1]) for (const [col, lw, d] of [['rgba(30,66,24,.55)', 10, 5], ['#A9CF84', 6, 0]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(w / 2, y + d); c.quadraticCurveTo(w / 2 + m * 120, y - 40 + d, w / 2 + m * 236, y - 118 + d); c.stroke(); } } c.fillStyle = 'rgba(30,66,24,.5)'; c.fillRect(w / 2 - 17, 0, 34, h); c.fillStyle = '#CBE3A4'; c.fillRect(w / 2 - 11, 0, 22, h); });
  const leafM = mesh(bladeG, mat.soft('#ffffff', { map: leafT, side: THREE.DoubleSide, roughness: .55 }), quiet); leafM.frustumCulled = false; blade.add(leafM); pic.add(blade);
  function unroll(k) {
    const p = bladeG.attributes.position, L = LEN * lerp(.3, 1, k), dx = Math.cos(DIR), dy = Math.sin(DIR); let d = 0, z = 0, b = 0;
    for (let j = 0; j <= LV; j++) {
      const q = j / LV, w = .425 * Math.pow(q + .004, .75) * Math.pow(1 - q, 1.05) / .33 * lerp(.45, 1, k), fi = 8.5 * (1 - k) * q * q; b = .22 * Math.sin(q * 2.6) * k;
      for (let i = 0; i <= LU; i++) { const u = i / LU * 2 - 1, e = Math.abs(u), o = u * w * (e > .99 ? 1 + .02 * ((j % 2) * 2 - 1) : 1); p.setXYZ(j * (LU + 1) + i, dx * d - dy * (b - o), dy * d + dx * (b - o), z + e * w * lerp(1.1, .42, k) - e * e * w * .25); }
      d += L / LV * Math.cos(fi); z += L / LV * Math.sin(fi) * .6;
    }
    p.needsUpdate = true; bladeG.computeVertexNormals();
  }

  // ---------- message: dotted line and paper notes
  const way = new THREE.CatmullRomCurve3([v3(-1.45, 1.05), v3(-.85, .62), v3(-.2, .38), v3(.48, .06)]), ND = 17, bead = [new THREE.CircleGeometry(.036, 16)].flatMap(q => Array.from({ length: ND }, (_, i) => { const m = flat(q, '#FFF4DC', 14), p = way.getPointAt(i / (ND - 1)); return at(m, p.x, p.y); }));
  const noteT = tex(480, 340, c => { c.translate(50, 50); const W = 380, H = 240, F = 58, body = () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(W - F, 0); c.lineTo(W, F); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); }; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 26; c.shadowOffsetY = 12; body(); c.fillStyle = '#FFF4DC'; c.fill(); c.shadowColor = 'transparent'; c.beginPath(); c.moveTo(W - F, 0); c.lineTo(W - F, F); c.lineTo(W, F); c.fillStyle = '#D8C59B'; c.fill(); c.font = '700 184px Sans'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = '#16171A'; c.fillText('chờ', W / 2 - 4, H / 2 + 66, W - 24); });
  const notes = [0, 1, 2, 3].map(i => at(flat(new THREE.PlaneGeometry(1.2, .85), '#fff', 40 - i, { map: noteT }), 0, 0));

  // ---------- ring, letters z, light
  const halfRing = (r0, r1, c, o, a) => { const m = flat(new THREE.RingGeometry(r0, r1, 120, 1, Math.PI / 2, TAU), c, o, { opacity: a }); return at(m, FOOT[0] + .13, FOOT[1] + .84); }, hoops = [halfRing(.96, 1.18, '#FFD86B', 15, .25), halfRing(1.03, 1.11, '#FFD86B', 16, 1)];
  const zs = [40, 48, 56].map(s => { const l = label('z', { size: s, weight: 800, color: '#FFF4DC' }); l.material.depthTest = false; l.renderOrder = 18; pic.add(l); return l; });
  const SPOT = [-1.5, 1.05], oval = (a, b, c0, c1) => tex(512, 512, c => { c.fillStyle = c1; c.fillRect(0, 0, 512, 512); c.globalCompositeOperation = 'copy'; c.translate(256 + SPOT[0] * 82, 256 - SPOT[1] * 82); c.rotate(-DIR); c.scale(1.75 * 82, .95 * 82); const r = c.createRadialGradient(0, 0, a, 0, 0, b); r.addColorStop(0, c0); r.addColorStop(1, c1); c.fillStyle = r; c.fillRect(-9, -9, 18, 18); });
  const dark = at(flat(new THREE.PlaneGeometry(6.24, 6.24), '#fff', 50, { map: oval(.8, 1.12, 'rgba(6,10,16,0)', 'rgba(6,10,16,.46)') }), 0, 0), lit = at(flat(new THREE.PlaneGeometry(6.24, 6.24), '#FFE2A0', 51, { map: oval(.2, 1.1, 'rgba(255,255,255,1)', 'rgba(255,255,255,0)'), blending: THREE.AdditiveBlending }), 0, 0);
  const coneG = new THREE.BufferGeometry(); { const S = [2.5, 2.6], n = [-Math.sin(DIR), Math.cos(DIR)], e = [1, -1].map(m => [SPOT[0] + Math.cos(DIR) * 1.5 * m, SPOT[1] + Math.sin(DIR) * 1.5 * m]); coneG.setAttribute('position', new THREE.Float32BufferAttribute([...S, 0, ...e[0], 0, ...e[1], 0], 3)); coneG.setAttribute('color', new THREE.Float32BufferAttribute([1, .86, .55, .26, 1, .86, .55, .03, 1, .86, .55, .03], 4)); coneG.setIndex([0, 1, 2]); }
  const cone = flat(coneG, '#fff', 52, { vertexColors: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }); pic.add(cone);

  // ---------- glass, steel ring, bamboo handle
  const GU = { m: { value: rt.texture }, f: { value: 1 } };
  const glass = new THREE.Mesh(new THREE.CircleGeometry(2.88, 96), new THREE.ShaderMaterial({ uniforms: GU, vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 p;uniform sampler2D m;uniform float f;
    void main(){vec2 u=p/6.+.5;vec3 c=texture2D(m,u).rgb;float b=1.-clamp(f,0.,1.);if(b>.001){c=vec3(0.);for(int i=0;i<32;i++){float k=(float(i)+.5)/32.,a=float(i)*2.39996;c+=textureLod(m,u+b*.055*sqrt(k)*vec2(cos(a),sin(a)),1.+4.*sqrt(b)).rgb;}c/=32.;}
    c*=mix(1.,.4,b);float r=length(p);c*=1.-.5*smoothstep(2.4,2.88,r);float a=atan(p.y,p.x),h=smoothstep(.45,0.,abs(a-.75))*smoothstep(.09,0.,abs(r-2.64)),h2=smoothstep(.3,0.,abs(a+2.2))*smoothstep(.07,0.,abs(r-2.68));
    c+=vec3(.9,.95,1.)*(h*.42+h2*.2);gl_FragColor=vec4(c,1.);}` })); at(glass, 0, 0, .02, g);
  glass.onBeforeRender = (r, scene) => { const t = r.getRenderTarget(), cf = r.getActiveCubeFace(), mip = r.getActiveMipmapLevel(), sh = r.shadowMap.autoUpdate, ac = r.autoClear; pic.environment = scene.environment; pic.environmentIntensity = scene.environmentIntensity; r.shadowMap.autoUpdate = false; r.autoClear = true; r.setRenderTarget(rt); r.render(pic, eye); r.setRenderTarget(t, cf, mip); r.shadowMap.autoUpdate = sh; r.autoClear = ac; };
  const lathe = (pts, m) => mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 128).rotateX(Math.PI / 2), m, quiet);
  const conic = tex(1024, 4, (c, w, h) => { const q = c.createLinearGradient(0, 0, w, 0); [[0, 130], [.1, 90], [.2, 120], [.3, 255], [.37, 240], [.44, 110], [.6, 80], [.76, 130], [.85, 225], [.9, 205], [1, 130]].forEach(([p, v]) => q.addColorStop(p, `rgb(${v * .96 | 0},${v * .98 | 0},${v})`)); c.fillStyle = q; c.fillRect(0, 0, w, h); });
  g.add(lathe([[2.84, -.15], [2.84, .07], [2.865, .12], [2.91, .15], [3, .15], [3.06, .125], [3.095, .07], [3.1, 0], [3.1, -.1], [3.06, -.15]], mat.metal('#E6EAEF', { map: conic, roughness: .2, emissive: '#fff', emissiveMap: conic, emissiveIntensity: .18, side: THREE.DoubleSide })), lathe([[2.9, -.14], [0, -.14]], mat.matte('#15171B', { side: THREE.DoubleSide })));
  const hd = new THREE.Group(), add = (q, m, y) => at(mesh(q, m, quiet), 0, y, 0, hd); hd.rotation.z = Math.PI * .75; g.add(hd);   // local +y runs out to the lower left
  add(new THREE.CylinderGeometry(.19, .22, .24, 28), mat.metal('steel'), 3.16);
  { const q = new THREE.CylinderGeometry(.2, .2, 1.02, 28, 40), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 + .13 * Math.exp(-(((y - .02) / .045) ** 2)) + .05 * y * y; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } q.computeVertexNormals();
    add(q, mat.soft('#ffffff', { map: tex(64, 256, (c, w, h) => { const l = c.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#C99F52'); l.addColorStop(.46, '#E3C27A'); l.addColorStop(.5, '#8A6430'); l.addColorStop(.54, '#DDB969'); l.addColorStop(1, '#C0934A'); c.fillStyle = l; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(120,84,36,.25)'; for (let i = 0; i < 9; i++) c.fillRect(rnd() * w, 0, 1, h); }) }), 3.76); }

  // ---------- tag with a pin to the leaf (outside the picture: always sharp)
  const tag = new THREE.Group(), pill = label('Nghi phạm số 1', { size: 46, weight: 700, color: '#fff', bg: 'rgba(22,23,26,.95)', pad: 20, radius: 26, border: 'rgba(255,255,255,.3)' }), pin = flat(new THREE.PlaneGeometry(.05, .6), '#fff', 19, { depthTest: true }), dot = flat(new THREE.CircleGeometry(.085, 20), '#fff', 21, { depthTest: true });
  tag.position.set(-1.62, 1.28, .2); g.add(tag); at(pin, 0, .3, 0, tag); at(dot, 0, 0, .01, tag); at(pill, .97, .95, .02, tag);

  const st = { ...DEF }, was = {}; g.picture = pic;
  g.set = (a = {}) => {
    for (const k in a) if (!(k in DEF)) throw new Error(`lens: no control "${k}"`);
    const s = Object.assign(st, a), bud = clamp(s.bud), tight = clamp(s.tight), D = size(bud, tight), K = 1 + .04 * s.breathe; GU.f.value = s.focus; g.rotation.z = s.tilt;
    const ks = `${bud},${tight}`; if (was.bud !== ks) { was.bud = ks; dress(main, bud, tight); dress(side, clamp((bud - .08) * .87), tight); }
    for (const b of [side, main]) { const j = b === main ? clamp(s.twitch) : 0; b.b.scale.set(b.k * K, b.k * K * (1 + .15 * j), b.k * K); b.b.rotation.z = b.rot - .209 * j; }
    face.visible = s.eyes !== 'none' && s.eyesK > .004; shut.visible = s.eyes === 'shut'; open.visible = s.eyes === 'open'; face.position.y = .5 * D.H; for (const m of faceM) m.material.opacity = m.userData.a * clamp(s.eyesK);
    const gs = clamp(s.leaf / .3), gb = clamp((s.leaf - .22) / .78); stalk.visible = gs > .01; stalkG.setDrawRange(0, Math.ceil(gs * 40) * 60); blade.visible = gb > .002; scar.visible = s.leaf < .02;
    if (blade.visible) { if (was.leaf !== gb) { was.leaf = gb; unroll(ease.inOut(gb)); } stalkC.getPoint(gs, blade.position); blade.rotation.z = s.shiver; }
    bead.forEach((m, i) => { const q = i / (ND - 1), k = clamp((s.path - q * .9) / .1) * clamp((q * .9 + .1 - s.pathFrom) / .1); m.visible = k > .01; m.scale.setScalar(Math.max(.001, k)); });
    notes.forEach((m, i) => { const v = s.notes?.[i] ?? -1, f = i ? 0 : clamp(s.fall); m.visible = v >= 0 && v < 1 && f < 1; if (!m.visible) return; way.getPointAt(v, m.position); const p = clamp((v - .92) / .08), k = ease.back(clamp(v / .1)) || 0; m.position.x += .25 * f; m.position.y = lerp(m.position.y, -2.6, f * f); m.rotation.z = -s.tilt - .95 * ease.out(f) + .5 * Math.sin(f * 9) * f; m.scale.set(Math.max(.001, k * (1 + .12 * p)), Math.max(.001, k * (1 - .2 * p)), 1); m.material.opacity = (1 - p * p) * (1 - clamp((f - .7) / .3)); });
    zs.forEach((m, i) => { const t = s.zzz == null ? -1 : s.zzz - .5 * i, f = (t % 1.5) / 1.5; m.visible = t > 0; if (t <= 0) return; m.position.set(FOOT[0] + .36 + .4 * f + .1 * Math.sin(f * 7), FOOT[1] + D.H + .12 + .95 * f, 0); m.rotation.z = .2 * Math.sin(f * 6) - s.tilt; m.scale.setScalar(.7 + .3 * clamp(f * 4)); m.material.opacity = clamp(f / .15) * clamp((1 - f) / .35); });
    hoops.forEach(m => { const n = Math.round(clamp(s.ring) * 120); m.visible = n > 0; m.geometry.setDrawRange(0, n * 6); });
    dark.visible = lit.visible = cone.visible = s.spot > .004; dark.material.opacity = clamp(s.spot); lit.material.opacity = .2 * clamp(s.spot); cone.material.opacity = clamp(s.spot);
    tag.visible = s.tag > .01; const tk = Math.max(.001, ease.back(clamp(s.tag))); tag.scale.setScalar(tk);
  };
  g.set(); return g;
}
