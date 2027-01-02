/** Big round magnifier with two built-in pictures. ORIGIN = centre of the glass, faces +z. Ring r 2.95..3.2, 0.3 deep; handle to the lower right.
 *  How the picture works: it is a small scene of its own (orthographic, 1 unit = 1 lens unit), drawn into a texture just before the glass is drawn, in every sub-frame.
 *  So it is always round-clipped, never cuts into the mill behind it, looks the same at any lens position, scale or camera, and `focus` is a real blur.
 *  set({view, hair, bars, focus, inS, outS, inD, outD, labels, rock, pulse}): a control that is left out keeps its value (as in the other props), so pass every control you ever change, in every update: then a frame depends only on these arguments.
 *  Extras: rock = heavy wobble of the hair (radians, rolls without slipping); pulse 0..1 = all ten rays brighten together. hair and outD may overshoot to 1.1. */
const R0 = 2.95, TAU = Math.PI * 2, D2R = Math.PI / 180;
export default function ({ THREE, kit, P, rng, clamp, lerp }) {
  const g = new THREE.Group(), { mat, mesh, label, tex } = kit, rnd = rng(5);
  const pic = new THREE.Scene(), eye = new THREE.OrthographicCamera(-3, 3, 3, -3, .1, 60); eye.position.z = 30; eye.updateMatrixWorld();
  const key = new THREE.DirectionalLight('#fff4e6', 1.6); key.position.set(-9, 15, 18); pic.add(key);
  const rt = new THREE.WebGLRenderTarget(1200, 1200, { type: THREE.HalfFloatType, samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
  let ord = 0; const flat = (q, color, o) => { const m = new THREE.Mesh(q, new THREE.MeshBasicMaterial({ color, depthTest: false, depthWrite: false, transparent: true, ...o })); m.renderOrder = ++ord; return m; }, rect = (w, h, x, y, c, o) => { const m = flat(new THREE.PlaneGeometry(w, h), c, o); m.position.set(x, y, 0); return m; };
  const V = { hair: new THREE.Group(), faces: new THREE.Group() };
  pic.add(flat(new THREE.PlaneGeometry(6.2, 6.2), '#fff', { map: tex(256, 256, c => { const r = c.createRadialGradient(128, 128, 10, 128, 128, 140); r.addColorStop(0, '#22262d'); r.addColorStop(1, '#121417'); c.fillStyle = r; c.fillRect(0, 0, 256, 256); }) }), V.hair, V.faces);

  // ---------- PICTURE hair
  const FL = -1.2, HX = 1.12, HR = 1.25, Hh = V.hair;
  Hh.add(rect(6.2, 2, 0, FL - 1, '#1d2026'), rect(6.2, .045, 0, FL - .02, '#6F7783'));
  const foil = flat(new THREE.PlaneGeometry(2.5, .5), '#fff', { map: tex(1000, 200, (c, w, h) => { c.fillStyle = '#F4F8FC'; c.fillRect(0, 0, w, h / 2); c.fillStyle = '#7F858C'; c.fillRect(0, h / 2, w, h / 2); for (let i = 0; i < 90; i++) { const y = rnd() * h; c.fillStyle = y < h / 2 ? 'rgba(120,135,155,.16)' : 'rgba(30,34,40,.16)'; c.fillRect(rnd() * w, y, 60 + rnd() * 260, 2); } c.fillStyle = '#fff'; c.fillRect(0, 0, w, 7); c.fillStyle = 'rgba(20,22,26,.5)'; c.fillRect(0, h / 2 - 2, w, 4); c.fillRect(0, h - 6, w, 6); }) }); foil.position.set(-.62 - 1.25, FL + .25, 0); Hh.add(foil);
  const shadow = flat(new THREE.PlaneGeometry(2.2, .2), '#000', { map: tex(128, 32, c => { c.setTransform(1, 0, 0, .25, 0, 0); const r = c.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(0,0,0,.8)'); r.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = r; c.fillRect(0, 0, 128, 128); }) }); Hh.add(shadow);
  const hairT = tex(1024, 1024, c => {
    const C = 512, S = 400, ring = (r0, n, amp, ph) => { c.beginPath(); for (let i = 0; i <= 720; i++) { const a = i / 720 * TAU, u = (a / TAU * n + ph) % 1, r = r0 * (1 - amp * u); c.lineTo(C + Math.cos(a) * r, C + Math.sin(a) * r); } c.closePath(); };
    // overlapping scales of the cuticle
    [[1.25, 8, .035, 0, '#8A5A38'], [1.215, 8, .035, .33, '#4A2A18'], [1.175, 8, .035, .66, '#6E4428'], [1.135, 8, .035, .1, '#341C0F']].forEach(([r, n, a, p, f]) => { ring(r * S, n, a, p); c.fillStyle = f; c.fill(); c.strokeStyle = 'rgba(20,9,4,.75)'; c.lineWidth = 5; c.stroke(); });
    const q = c.createRadialGradient(C, C, 30, C, C, 1.0 * S); q.addColorStop(0, '#1E0F08'); q.addColorStop(.5, '#341C10'); q.addColorStop(1, '#452717'); c.beginPath(); c.arc(C, C, 1.08 * S, 0, TAU); c.fillStyle = q; c.fill(); c.save(); c.clip();
    for (let i = 0; i < 900; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * 1.0 * S, e = 5 + rnd() * 15; c.fillStyle = rnd() < .5 ? `rgba(24,10,4,${.15 + rnd() * .3})` : `rgba(190,124,74,${.05 + rnd() * .16})`; c.beginPath(); c.ellipse(C + Math.cos(a) * r, C + Math.sin(a) * r, e, e * .55, rnd() * 3, 0, TAU); c.fill(); } c.restore();
    c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, r = (.27 + .035 * Math.sin(a * 3 + 1) + .02 * Math.sin(a * 7)) * S; c.lineTo(C + Math.cos(a) * r, C + Math.sin(a) * r); } c.fillStyle = '#170B05'; c.fill(); c.strokeStyle = 'rgba(190,126,78,.8)'; c.lineWidth = 6; c.stroke();
    for (const [x, y, r] of [[30, -24, 26], [-44, 20, 20], [8, 46, 15], [-20, -50, 13]]) { c.beginPath(); c.arc(C + x, C + y, r, 0, TAU); c.fillStyle = '#3B2112'; c.fill(); }
  });
  const hairM = flat(new THREE.PlaneGeometry(2.56, 2.56), '#fff', { map: hairT }); Hh.add(hairM);
  const shine = flat(new THREE.CircleGeometry(HR - .03, 64), '#fff', { map: tex(256, 256, c => { let r = c.createRadialGradient(84, 70, 10, 84, 70, 120); r.addColorStop(0, 'rgba(255,226,190,.07)'); r.addColorStop(1, 'rgba(255,226,190,0)'); c.fillStyle = r; c.fillRect(0, 0, 256, 256); r = c.createRadialGradient(100, 92, 90, 100, 92, 190); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(0,0,0,.35)'); c.fillStyle = r; c.fillRect(0, 0, 256, 256); }) }); Hh.add(shine);   // light stays, the hair turns under it
  const bracket = (x, h) => { const b = new THREE.Group(), C = '#FFC233', v = flat(new THREE.PlaneGeometry(.06, 1).translate(0, .5, 0), C), lo = rect(.24, .06, 0, .03, C), hi = rect(.24, .06, 0, 0, C); b.position.set(x, FL, 0); b.add(v, lo, hi); Hh.add(b); return k => { b.visible = k > .01; v.scale.y = h * k; hi.position.y = h * k - .03; }; }, brF = bracket(-.38, .5), brH = bracket(2.53, 2.5);

  // ---------- PICTURE faces: one metal, two shapes. Same material left and right; only the relief differs.
  const Y0 = -.95, EL = .42, DEEP = 1.75, L = 1.95, Hf = V.faces, KN = [[0, 0, .3], [.25, .24, 0], [.6, -.04, 0], [.9, .02, 0], [1.08, .11, 1], [1.17, .17, 0], [1.23, .15, 0], [1.29, .165, .364], [1.5, .235, .158], [1.62, .25, 0], [1.71, .247, -.052], [1.92, .2, -.325], [2.12, .07, 0], [2.45, .28, 0], [2.75, .06, 0], [3.1, .1, -.3]];
  const prof = x => { if (x <= 0) return 0; let i = 0; while (i < KN.length - 2 && x > KN[i + 1][0]) i++; const [a, p, m] = KN[i], [b, q, n] = KN[i + 1], d = b - a, t = clamp((x - a) / d), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * p + (t3 - 2 * t2 + t) * d * m + (3 * t2 - 2 * t3) * q + (t3 - t2) * d * n; };   // slopes at the 5 hit points turn the 5 rays exactly into their directions
  const hills = []; for (let i = 0; i < 70; i++) hills.push([rnd() * 3.2, .15 + rnd() * 1.9, .1 + rnd() * .13, .1 + rnd() * .26]);
  const height = (x, v) => { if (x <= 0) return 0; let n = -.04; for (const [a, b, r, h] of hills) { const d = ((x - a) ** 2 + (v - b) ** 2) / (r * r); if (d < 9) n = Math.max(n, n * .5 + h * Math.exp(-d)); } const k = Math.exp(-v * v * 22); return prof(x) * k + n * (1 - k); };
  const metal = o => new THREE.MeshPhysicalMaterial({ color: '#B9C0C9', metalness: 1, roughness: .26, envMapIntensity: 1.5, side: THREE.DoubleSide, transparent: true, ...o });
  const field = (x0, x1, nx, nv, m) => { const q = new THREE.PlaneGeometry(x1 - x0, DEEP, nx, nv), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (x0 + x1) / 2, v = p.getY(i) + DEEP / 2; p.setXYZ(i, x, height(x, v), -v); } q.computeVertexNormals(); const o = new THREE.Mesh(q, m); o.rotation.x = EL; o.position.y = Y0; o.renderOrder = ++ord; Hf.add(o); return o; };
  const lines = tex(1024, 512, (c, w, h) => { const q = c.createLinearGradient(0, h, w, 0); [[0, '#8f98a4'], [.22, '#dfe5eb'], [.34, '#ffffff'], [.46, '#aab3be'], [.7, '#79828f'], [.86, '#c9d0d8'], [1, '#98a1ad']].forEach(s => q.addColorStop(...s)); c.fillStyle = q; c.fillRect(0, 0, w, h); for (let i = 0; i < 14; i++) { const y = (i + .5) / 14 * h; c.fillStyle = 'rgba(40,46,56,.8)'; c.fillRect(0, y, w, 7); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(0, y + 7, w, 4); } });
  field(-3.1, 0, 4, 4, metal({ color: '#fff', map: lines, emissive: '#fff', emissiveMap: lines, emissiveIntensity: .6 })); field(0, 3.1, 260, 130, metal({ color: '#A3A8AE', roughness: .62, metalness: .75, envMapIntensity: .9 }));   // dull half = FACE-DULL
  const sec = new THREE.Shape(), edge = []; for (let i = 0; i <= 310; i++) { const x = -3.1 + i * .02; edge.push([x, prof(x) * Math.cos(EL)]); } sec.moveTo(-3.1, -2.2); edge.forEach(p => sec.lineTo(...p)); sec.lineTo(3.1, -2.2);
  const cutM = flat(new THREE.ShapeGeometry(sec), '#3A4049'); cutM.position.y = Y0; Hf.add(cutM);
  { const n = edge.length, pos = [], idx = []; edge.forEach(([x, y], i) => { const a = edge[Math.max(0, i - 1)], b = edge[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; pos.push(x, y, 0, x - nx * .055, y - ny * .055, 0); if (i) idx.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i, 2 * i - 1, 2 * i + 1); }); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setIndex(idx); const e = flat(q, '#F4F8FC', { side: THREE.DoubleSide }); e.position.y = Y0; Hf.add(e); }
  Hf.add(rect(.035, 6, 0, 0, '#8A93A0'));
  // rays: direction = degrees from vertical, + to the right
  const soft = tex(64, 64, (c, w, h) => { const q = c.createLinearGradient(0, 0, w, 0); [0, .25, 1, .25, 0].forEach((a, i) => q.addColorStop(i / 4, `rgba(255,255,255,${a})`)); c.fillStyle = q; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-in'; const v = c.createLinearGradient(0, 0, 0, h); [[0, 0], [.1, 1], [.9, 1], [1, 0]].forEach(([p, a]) => v.addColorStop(p, `rgba(0,0,0,${a})`)); c.fillStyle = v; c.fillRect(0, 0, w, h); });
  const RC = '#FFD86B', PL = (w, h = 1) => new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), tri = (w, h) => new THREE.ShapeGeometry(new THREE.Shape([[-w / 2, 0], [w / 2, 0], [0, h]].map(p => new THREE.Vector2(...p)))), rays = [];
  const ray = (kind, i, hx, hy, deg, len = L) => { const o = new THREE.Group(), a = deg * D2R; o.rotation.z = -a; const d = [Math.sin(a), Math.cos(a)]; kind.startsWith('in') ? o.position.set(hx - d[0] * L, hy - d[1] * L, 0) : o.position.set(hx, hy, 0);
    const halo = flat(PL(.34), RC, { opacity: .1, map: soft }), cas = flat(PL(.13), '#14161a', { opacity: .75 }), body = flat(PL(.07), RC), head = flat(tri(.21, .25), RC); head.renderOrder += 200; body.renderOrder += 100; o.add(halo, cas, body, head); Hf.add(o); rays.push({ kind, i, len, o, halo, cas, body, head }); };
  const hitS = [-2, -1, 0, 1, 2].map(k => -1.5 + k * .21), hitD = [1.08, 1.29, 1.5, 1.71, 1.92], OUT = [-60, -10, 12, 36, 66], REACH = [1.05, 1.75, 1.75, 1.55, .98],   /* the outer two are shorter: they stay in their own half and inside the ring */
    ORDER = [0, 4, 2, 3, 1], yD = hitD.map(x => Y0 + prof(x) * Math.cos(EL));
  hitS.forEach((x, i) => ray('inS', i, x, Y0, 150)); hitD.forEach((x, i) => ray('inD', i, x, yD[i], 150)); hitS.forEach((x, i) => ray('outS', i, x, Y0, 30)); hitD.forEach((x, i) => ray('outD', ORDER[i], x, yD[i], OUT[i], REACH[i]));
  const sparks = [...hitS.map(x => [x, Y0, 'inS']), ...hitD.map((x, i) => [x, yD[i], 'inD'])].map(([x, y, k]) => { const s = flat(new THREE.CircleGeometry(.075, 20), '#FFF1C2'); s.renderOrder += 300; s.position.set(x, y, 0); Hf.add(s); return { s, k }; });

  // ---------- glass, ring, handle
  const GU = { m: { value: rt.texture }, f: { value: 1 } };
  const glass = new THREE.Mesh(new THREE.CircleGeometry(3, 96), new THREE.ShaderMaterial({ uniforms: GU, vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 p;uniform sampler2D m;uniform float f;
    void main(){vec2 u=p/6.+.5;vec3 c=texture2D(m,u).rgb;float b=1.-clamp(f,0.,1.);if(b>.001){c=vec3(0.);for(int i=0;i<40;i++){float k=(float(i)+.5)/40.,a=float(i)*2.39996;c+=textureLod(m,u+b*.055*sqrt(k)*vec2(cos(a),sin(a)),1.+4.*sqrt(b)).rgb;}c/=40.;}
    c*=mix(1.,.34,b);float r=length(p);c*=1.-.55*smoothstep(2.45,2.98,r);
    float a=atan(p.y,p.x),h=smoothstep(.55,0.,abs(a-2.25))*smoothstep(.10,0.,abs(r-2.72)),h2=smoothstep(.3,0.,abs(a+.75))*smoothstep(.07,0.,abs(r-2.76));
    c+=vec3(.9,.95,1.)*(h*.5+h2*.22);gl_FragColor=vec4(c,1.);}` })); glass.position.z = .02; g.add(glass);
  glass.onBeforeRender = (r, scene) => { const t = r.getRenderTarget(), face = r.getActiveCubeFace(), mip = r.getActiveMipmapLevel(), sh = r.shadowMap.autoUpdate, ac = r.autoClear; pic.environment = scene.environment; pic.environmentIntensity = scene.environmentIntensity;
    r.shadowMap.autoUpdate = false; r.autoClear = true; r.setRenderTarget(rt); r.render(pic, eye); r.setRenderTarget(t, face, mip); r.shadowMap.autoUpdate = sh; r.autoClear = ac; };
  const lathe = (pts, m) => { const q = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 160); q.rotateX(Math.PI / 2); return mesh(q, m, { cast: false, receive: false }); };
  const conic = tex(1024, 4, (c, w, h) => { const q = c.createLinearGradient(0, 0, w, 0); [[0, 130], [.1, 90], [.2, 120], [.3, 255], [.37, 240], [.44, 110], [.6, 80], [.76, 130], [.85, 225], [.9, 205], [1, 130]].forEach(([p, v]) => q.addColorStop(p, `rgb(${v * .96 | 0},${v * .98 | 0},${v})`)); c.fillStyle = q; c.fillRect(0, 0, w, h); });
  g.add(lathe([[2.94, -.15], [2.94, .07], [2.965, .12], [3.01, .15], [3.1, .15], [3.16, .125], [3.195, .07], [3.2, 0], [3.2, -.1], [3.16, -.15]], mat.metal('#E6EAEF', { map: conic, roughness: .2, emissive: '#fff', emissiveMap: conic, emissiveIntensity: .18, side: THREE.DoubleSide })), lathe([[3, -.14], [0, -.14]], mat.matte('#15171B', { side: THREE.DoubleSide })));
  const hd = new THREE.Group(); hd.rotation.z = -3 * Math.PI / 4; g.add(hd); const add = (q, m, y) => { const o = mesh(q, m, { cast: false, receive: false }); o.position.y = y; hd.add(o); };   // local +y runs out to the lower right
  add(new THREE.CylinderGeometry(.19, .23, .34, 32), mat.metal('steel'), 3.33); add(new THREE.CapsuleGeometry(.25, .58, 10, 32), mat.plastic('#D9483B'), 3.97); add(new THREE.TorusGeometry(.245, .03, 10, 32).rotateX(Math.PI / 2), mat.metal('steel'), 3.66);
  const T = (s, x, y, v) => { const t = label(s, { size: 46, weight: 700 }); t.position.set(x, y, .17); g.add(t); return { t, v }; }, texts = [T('Giấy bạc', -1.62, -.32, 'hair'), T('Sợi tóc', HX, 1.68, 'hair'), T('Mặt bóng', -1.26, -1.5, 'faces'), T('Mặt mờ', 1.2, -1.5, 'faces')];

  const DEF = { view: 'hair', hair: 0, bars: 0, focus: 1, inS: 0, outS: 0, inD: 0, outD: 0, labels: 0, rock: 0, pulse: 0 };
  const st = { ...DEF };
  g.set = (a = {}) => {
    const s = Object.assign(st, a), { view, hair, bars, focus, labels, rock, pulse } = s; GU.f.value = focus; V.hair.visible = view === 'hair'; V.faces.visible = view === 'faces';
    const x = lerp(4.6, HX, hair) - rock * HR; hairM.position.set(x, FL + HR, 0); hairM.rotation.z = -(x - HX) / HR; shine.position.copy(hairM.position); shadow.position.set(x, FL + .01, 0); hairM.visible = shine.visible = shadow.visible = hair > .001;
    brF(clamp(bars / .4)); brH(Math.max(0, (bars - .4) / .6));
    for (const r of rays) { const v = s[r.kind], k = r.kind === 'outD' ? clamp((v - .2 * r.i) / .2) + Math.max(0, v - 1) : clamp(v), l = Math.max(.001, r.len * k); r.o.visible = k > .004; r.halo.scale.y = r.cas.scale.y = l; r.body.scale.y = Math.max(.001, l - (r.kind[0] === 'o' ? .2 : 0)); r.head.position.y = r.kind[0] === 'o' ? l - .25 : Math.min(l - .25, L * .42); r.head.visible = l > .25; { const o = r.kind[0] === 'i' ? 1 - .55 * clamp(((r.kind === 'inD' ? s.outD : s.outS) - .6) / .35) : 1; r.body.material.opacity = r.head.material.opacity = o; r.cas.material.opacity = .75 * o; r.fade = o; } r.halo.material.opacity = (.12 + .5 * pulse) * r.fade; r.halo.scale.x = 1 + .5 * pulse; r.body.scale.x = 1 + .25 * pulse; [r.body, r.head].forEach(m => m.material.color.set(RC).multiplyScalar(1 + .5 * pulse)); }
    for (const { s: m, k } of sparks) { const q = clamp((s[k] - .9) / .1); m.visible = q > .01; m.scale.setScalar(q * (1 + .4 * pulse)); }
    for (const { t, v } of texts) { t.visible = v === view && labels > .004; t.material.opacity = clamp(labels); }
  };
  g.set(); return g;
}
