/** One potato place: dashed frame, potato, foil wrapper, thermometer. ORIGIN = bottom centre (stands on the bench), faces +z, scale 1.
 *  Potato 3.0 x 1.7 x 1.7. Frame 3.7 wide, y .05..2.15, z .95. Wrapped 3.5 x 1.9. Thermometer top y 4.2.
 *  set({inside 'shiny'|'dull', frame, solid, body, drop, wrap (null | 0..1), squash, hot, thermo, level, pulse, phase}); unspecified controls keep their value.
 *  Extras to the storyboard: pulse 0..1 = frame 8% bigger and brighter; phase (seconds) = sways the steam. g.tipY(level) = local y of the red tip. */
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k, TAU = Math.PI * 2;
const NX = 150, NY = 108, SW = 3.6, SH = 3, R = .9, CY = .95, HALF = .02;

import makeFoil, { looks } from './foil.js';

export default function ({ THREE, kit, P, ease, rng, ...rest }) {
  const g = new THREE.Group(), { mat, mesh, tex } = kit, V2 = THREE.Vector2;
  const st = { inside: 'shiny', frame: 1, solid: 0, body: 1, drop: 0, wrap: null, squash: 0, hot: 0, thermo: 0, level: 0, pulse: 0, phase: 0 };

  // ---------- potato
  const load = new THREE.Group(); g.add(load);                       // everything that hops and squashes
  const rnd = rng(7), eyes = [[-.62, .25, .2], [.35, .5, .17], [.05, -.2, .19], [.72, -.05, .15], [-.25, .68, .14], [-.85, -.28, .13]];   // x/1.5, y/.85, size
  const pg = new THREE.SphereGeometry(1, 110, 70); pg.rotateZ(Math.PI / 2); const pp = pg.attributes.position;
  for (let i = 0; i < pp.count; i++) {
    const x = pp.getX(i), y = pp.getY(i), z = pp.getZ(i); let k = 1 + .035 * Math.sin(x * 2.6 + 1) * Math.cos(y * 2.3) + .025 * Math.sin(x * 4.1 + z * 3.3) + .02 * Math.sin(y * 5 + x * 2.2);
    for (const [ex, ey, s] of eyes) if (z > 0) k -= .05 * Math.exp(-(((x - ex) * 1.5) ** 2 + ((y - ey) * .85 * 1.7) ** 2) / (s * s * .45));
    const fat = 1 + .07 * x - .05 * x * x; pp.setXYZ(i, x * k * 1.5, y * k * .85 * fat, z * k * .85 * fat);
  }
  pg.computeBoundingBox(); { const b = pg.boundingBox, s = new THREE.Vector3(); b.getSize(s); pg.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); pg.scale(3 / s.x, 1.7 / s.y, 1.7 / s.z); }
  pg.computeVertexNormals(); { const uv = pg.attributes.uv; for (let i = 0; i < pp.count; i++) uv.setXY(i, pp.getX(i) / 3.1 + .5, pp.getY(i) / 1.8 + .03); }
  const skin = tex(1024, 600, (c, w, h) => {
    c.fillStyle = '#C99A5B'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { const x = rnd() * w, y = rnd() * h, r = 50 + rnd() * 110, q = c.createRadialGradient(x, y, 0, x, y, r), a = rnd() < .5 ? '228,186,120' : '164,112,58'; q.addColorStop(0, `rgba(${a},.2)`); q.addColorStop(1, `rgba(${a},0)`); c.fillStyle = q; c.fillRect(0, 0, w, h); }
    for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(105,66,30,${.2 + rnd() * .35})`; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, 1.5 + rnd() * 4, 1 + rnd() * 2.4, rnd() * 3, 0, TAU); c.fill(); }
    for (const [ex, ey, s] of eyes) { const x = (ex * 1.5 / 3.1 + .5) * w, y = h - ((ey * .85 + .85) / 1.8 + .03) * h; c.fillStyle = 'rgba(96,58,26,.8)'; c.beginPath(); c.ellipse(x, y, s * 150, s * 62, -.25, 0, TAU); c.fill(); c.strokeStyle = 'rgba(236,198,136,.75)'; c.lineWidth = 6; c.beginPath(); c.ellipse(x, y + 7, s * 190, s * 95, -.25, .25, Math.PI - .25); c.stroke(); }
  });
  const pm = mat.matte('#FFFFFF', { map: skin, roughness: .66, emissive: new THREE.Color('#FF6A18'), emissiveIntensity: 0 }), potato = mesh(pg, pm); load.add(potato);

  // ---------- foil faces, values from storyboard `faces`
  // INSIDE skin = the very materials of foil.js (a hidden 3.6 x 3.0 foil lends them), so the swap foil -> wrap 0 cannot be seen. uv = place on the sheet / 6.2
  // foil.js contract: its first two children are the front and the back face
  const twin = makeFoil({ THREE, kit, P, ease, rng, ...rest }); twin.set({ w: SW, h: SH }); const [mirrorM, satinM] = twin.children.map(c => c.material);
  const L = looks(kit, rng), nmap = L.normal.clone(); nmap.channel = 1;
  const patch = (m, key, env, color) => { m.normalMap = nmap; m.onBeforeCompile = f => { const F = (a, b) => { if (!f.fragmentShader.includes(a)) throw new Error('no chunk ' + a); f.fragmentShader = f.fragmentShader.replace(a, b); }; if (color) F('#include <map_fragment>', color); F('#include <lights_fragment_maps>', `#include <lights_fragment_maps>\nradiance*=${env};irradiance*=${env};`); }; m.customProgramCacheKey = () => key; return m; };
  // the same mirror once crumpled: a smooth light-dark ramp, each facet picks one tone from it
  const ramp = tex(512, 8, (c, w, h) => { const l = c.createLinearGradient(0, 0, w, 0); for (const [a, f] of [[0, '#8E98A5'], [.1, '#FFFFFF'], [.2, '#F4F7FA'], [.3, '#4A515C'], [.38, '#AEB7C3'], [.5, '#FFFFFF'], [.58, '#DDE3EA'], [.68, '#5A626E'], [.76, '#C3CAD3'], [.88, '#FFFFFF'], [1, '#9AA4B0']]) l.addColorStop(a, f); c.fillStyle = l; c.fillRect(0, 0, w, h); }); ramp.wrapS = ramp.wrapT = THREE.MirroredRepeatWrapping;
  const chromeM = mat.metal('#E4E9EF', { roughness: .1, envMapIntensity: 1.6, map: ramp, emissive: new THREE.Color('#FFFFFF'), emissiveMap: ramp, emissiveIntensity: .35 }); patch(chromeM, 'potato-chrome', '1.6'); chromeM.normalScale.setScalar(.5);
  const dullM = patch(mat.metal('#A3A8AE', { metalness: .75, roughness: .62, map: L.grain, emissive: new THREE.Color('#A3A8AE'), emissiveIntensity: 0 }), 'potato-dull', '.9', 'vec2 vL=vNormalMapUv*6.2;diffuseColor.rgb*=(1.+.04*(texture2D(map,vL*1.1).r-.5))*(1.+.1*sin(vL.x*.55+vL.y*.4+.6));'); dullM.normalScale.setScalar(.55);

  // ---------- wrapper: one grid, two skins .04 apart, one split edge
  const N = (NX + 1) * (NY + 1), id = (i, j) => j * (NX + 1) + i, base = new Float32Array(N * 3), nor = new Float32Array(N * 3);
  const skinGeo = flip => { const G = new THREE.BufferGeometry(), ix = new Uint32Array(NX * NY * 6); let k = 0; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = id(i, j), b = a + 1, c = a + NX + 1, d = c + 1; ix.set(flip ? [a, d, b, a, c, d] : [a, b, d, a, d, c], k); k += 6; } G.setIndex(new THREE.BufferAttribute(ix, 1)); for (const [n, s] of [['position', 3], ['normal', 3], ['uv', 2], ['uv1', 2]]) G.setAttribute(n, new THREE.BufferAttribute(new Float32Array(N * s), s)); return G; };
  const inG = skinGeo(false), outG = skinGeo(true), inner = mesh(inG, mirrorM), outer = mesh(outG, dullM), wrapG = new THREE.Group(); inner.frustumCulled = outer.frustumCulled = false; wrapG.add(inner, outer); load.add(wrapG);
  const rim = []; for (let i = 0; i < NX; i++) rim.push(id(i, 0)); for (let j = 0; j < NY; j++) rim.push(id(NX, j)); for (let i = NX; i > 0; i--) rim.push(id(i, NY)); for (let j = NY; j > 0; j--) rim.push(id(0, j));
  const eG = new THREE.BufferGeometry(), EN = rim.length; eG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(EN * 12), 3)); eG.setAttribute('color', new THREE.BufferAttribute(new Float32Array(EN * 12), 3));
  { const ix = []; for (let i = 0; i < EN; i++) { const n = (i + 1) % EN; for (const o of [0, 2]) ix.push(i * 4 + o, i * 4 + o + 1, n * 4 + o + 1, i * 4 + o, n * 4 + o + 1, n * 4 + o); } eG.setIndex(ix); }
  const edge = mesh(eG, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), { cast: false, receive: false }); edge.frustumCulled = false; wrapG.add(edge);
  // crumple: ridges between random peaks (a folded, piecewise flat surface) in two sizes, so light breaks into clean facets
  const tri = x => Math.abs(((x % 1) + 1) % 1 - .5) * 4 - 1, cr = new Float32Array(N), cone = (seed, n) => { const q = rng(seed), C = [...Array(n)].map(() => [q() * SW, q() * 5.6, .7 + .6 * q(), q() * TAU, q() * .25]); return (x, y) => { let m = 9; for (const [a, b, k, r, h] of C) { const dx = (x - a) * Math.cos(r) + (y - b) * Math.sin(r), dy = (y - b) * Math.cos(r) - (x - a) * Math.sin(r), d = Math.max(Math.abs(dx), Math.abs(dx * .5 + dy * .87), Math.abs(dx * .5 - dy * .87)) * k + h; if (d < m) m = d; } return m; }; }, big = cone(21, 46), small = cone(22, 190);
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const x = i / NX * SW, y = j / NY * 5.6; cr[id(i, j)] = (.45 - big(x, y)) * 2.4 + (.3 - small(x, y)) * 1.1; }
  const prof = x => { const body = x < 1.44 ? R * (1 - (x / 1.44) ** 3) ** .5 : 0, neck = .16 + .36 * sm(1.4, 1.75, x); return Math.max(body, neck); };
  let last = '', ready = false;
  function shape(w) {
    const back = sm(0, .2, w), down = sm(.06, .4, w), zc = mix(.64, -R, back), yc = mix(3.45, CY, down), low = Math.PI * (.5 * sm(.2, .4, w) + .5 * sm(.48, .8, w)), up = Math.PI * 1.06 * sm(.4, .86, w), grow = sm(.38, .8, w);
    const Lu = mix(SH / 2, R * Math.PI * 1.06, grow), Ll = mix(SH / 2, R * Math.PI, grow), pin = sm(.6, .97, w), tw = sm(.86, 1, w), amp = .001 + .03 * sm(.12, .6, w) + .055 * sm(.66, 1, w), billow = .3 * Math.sin(Math.PI * cl(w / .42)), hw = mix(SW / 2, 1.75, sm(.5, 1, w));
    for (let j = 0; j <= NY; j++) {
      const v = j / NY * 2 - 1, hi = v >= 0, s = Math.abs(v) * (hi ? Lu : Ll), th = hi ? up : low, a = Math.min(s / R, th), rest = s - a * R;
      let y = R * Math.sin(a) + rest * Math.cos(a), z = R * (1 - Math.cos(a)) + rest * Math.sin(a), rr = hi ? 1 + .05 * a / Math.PI : 1; if (!hi) y = -y;
      const cy = Math.sin(a) * (hi ? 1 : -1), cz = -Math.cos(a);          // outward direction of the section
      for (let i = 0; i <= NX; i++) {
        const k = id(i, j), u = i / NX * 2 - 1, x = u * hw, ax = Math.abs(x), pr = prof(ax) / R, e = sm(.95, 1.4, ax), n = cr[k];
        const q = mix(1, pr, pin) * rr * (1 + pin * e * .16 * tri(a * 1.9 + (hi ? .2 : .7) + ax * .25)), d = n * amp * mix(1, .45, e * pin) + (1 - Math.cos(u * 2)) * -.5 * billow * Math.cos(v);
        let Y = y * q + cy * d, Z = (z - R) * q + cz * d; if (pin > 0) { const f = sm(1.36, 1.6, ax) * tw; Z *= 1 - .6 * f; const r = tw * sm(1.15, 1.6, ax) * 2.5 * Math.sign(x), c = Math.cos(r), si = Math.sin(r);[Y, Z] = [Y * c - Z * si, Y * si + Z * c]; }
        base[k * 3] = x; base[k * 3 + 1] = Math.max(Math.min(.03 + n * .012, yc - .9), yc + Y); base[k * 3 + 2] = zc + R + Z;
      }
    }
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
      const k = id(i, j) * 3, l = id(Math.max(0, i - 1), j) * 3, r = id(Math.min(NX, i + 1), j) * 3, b = id(i, Math.max(0, j - 1)) * 3, t = id(i, Math.min(NY, j + 1)) * 3;
      const ux = base[r] - base[l], uy = base[r + 1] - base[l + 1], uz = base[r + 2] - base[l + 2], vx = base[t] - base[b], vy = base[t + 1] - base[b + 1], vz = base[t + 2] - base[b + 2];
      let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const m = Math.hypot(x, y, z) || 1; nor[k] = x / m; nor[k + 1] = y / m; nor[k + 2] = z / m;
    }
    // the outside mirror picks its tone from the surface normal, so every crease breaks it like chrome
    for (const [G, s] of [[inG, 1], [outG, -1]]) {
      const p = G.attributes.position, n = G.attributes.normal, uv = G.attributes.uv;
      for (let k = 0; k < N; k++) { const o = k * 3, nx = nor[o] * s, ny = nor[o + 1] * s, nz = nor[o + 2] * s, u0 = (k % (NX + 1)) / NX, v0 = Math.floor(k / (NX + 1)) / NY; p.array[o] = base[o] + nx * HALF; p.array[o + 1] = base[o + 1] + ny * HALF; p.array[o + 2] = base[o + 2] + nz * HALF; n.array[o] = nx; n.array[o + 1] = ny; n.array[o + 2] = nz; uv.array[k * 2] = s > 0 ? (u0 - .5) * SW / 6.2 * (st.inside === 'dull' ? -1 : 1) :   /* a flipped foil shows its dull side mirrored */
           .5 + .55 * ny + .6 * nx + .2 * u0; uv.array[k * 2 + 1] = (v0 - .5) * SH / 6.2; if (!ready) { const q = G.attributes.uv1.array; q[k * 2] = (u0 - .5) * SW / 6.2; q[k * 2 + 1] = (v0 - .5) * SH / 6.2; } }
      p.needsUpdate = n.needsUpdate = uv.needsUpdate = true;
    }
    ready = true; const ep = eG.attributes.position; rim.forEach((k, i) => [1, 0, 0, -1].forEach((s, m) => { for (let c = 0; c < 3; c++) ep.array[(i * 4 + m) * 3 + c] = base[k * 3 + c] + nor[k * 3 + c] * HALF * s; })); ep.needsUpdate = true;
  }
  const eBright = new THREE.Color('#F4F8FC').multiplyScalar(1.15), eGrey = new THREE.Color('#7F858C');
  function faces(inside) { const sh = inside === 'shiny'; inner.material = sh ? mirrorM : satinM; outer.material = sh ? dullM : chromeM; const c = eG.attributes.color; for (let i = 0; i < EN * 4; i++) { const f = (i % 4 < 2) === sh ? eBright : eGrey; c.setXYZ(i, f.r, f.g, f.b); } c.needsUpdate = true; }

  // ---------- frame: flat ribbon round a potato outline, clockwise from the top
  const fr = new THREE.Group(); fr.position.set(0, 1, .95); g.add(fr);
  const M = 1200, pts = [...Array(M)].map((_, i) => { const a = Math.PI / 2 - i / M * TAU, c = Math.cos(a), s = Math.sin(a), sg = Math.sign; return new V2(1.85 * sg(c) * Math.abs(c) ** .86, (s > 0 ? 1.11 + .05 * c : .92) * sg(s) * Math.abs(s) ** .9 + (s > 0 ? .04 * Math.sin(a * 3) * s : 0)); });
  const len = [0]; for (let i = 1; i <= M; i++) len.push(len[i - 1] + pts[i % M].distanceTo(pts[i - 1])); const PER = len[M], at = d => { let i = 1; d = ((d % PER) + PER) % PER; while (len[i] < d) i++; return pts[i - 1].clone().lerp(pts[i % M], (d - len[i - 1]) / (len[i] - len[i - 1])); };
  const ribbon = (wid, on, n) => { const p = [], ix = []; let k = 0; for (let i = 0; i < n; i++) { if (!on(i)) continue; const q = [i, i + 1].map(j => { const d = j / n * PER, a = at(d), t = at(d + .02).sub(at(d - .02)).normalize(); return [a.x - t.y * wid / 2, a.y + t.x * wid / 2, 0, a.x + t.y * wid / 2, a.y - t.x * wid / 2, 0]; }); p.push(...q[0], ...q[1]); ix.push(k, k + 1, k + 3, k, k + 3, k + 2); k += 4; } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setIndex(ix); return G; };
  const D = Math.round(PER / .46), SUB = 23, lineM = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, side: THREE.DoubleSide });
  const dash = mesh(ribbon(.075, i => i % SUB < 14, D * SUB), lineM(P.white), { cast: false, receive: false }), ring = mesh(ribbon(.12, () => true, 400), lineM(new THREE.Color(P.green).multiplyScalar(1.15)), { cast: false, receive: false }); fr.add(dash, ring); ring.position.z = .01;

  // ---------- thermometer: hangs from its top point, so the pop never rises above y 4.2
  const th = new THREE.Group(), tb = new THREE.Group(); th.position.y = 4.2; tb.position.y = -4.2; th.add(tb); load.add(th);
  const Y0 = 2.62, Y1 = 3.98, body = mesh(new THREE.CapsuleGeometry(.25, 1.35, 10, 28), mat.plastic(P.white)); body.position.y = 3.275; tb.add(body);
  const probe = mesh(new THREE.CylinderGeometry(.055, .055, 1.05, 20), mat.metal('steel')); probe.position.y = 1.9; const tip = mesh(new THREE.ConeGeometry(.055, .16, 20), mat.metal('steel')); tip.rotation.x = Math.PI; tip.position.y = 1.3; const collar = mesh(new THREE.CylinderGeometry(.13, .1, .14, 24), mat.brushed('steel')); collar.position.y = 2.38; tb.add(probe, tip, collar);
  const flat = (w, h, m, z) => { const s = new THREE.Shape(), r = w / 2; s.absarc(0, h - r, r, 0, Math.PI); s.absarc(0, r, r, Math.PI, TAU); const o = mesh(new THREE.ShapeGeometry(s, 16), m, { cast: false, receive: false }); o.position.z = z; return o; };
  const slot = flat(.2, Y1 - Y0 + .16, new THREE.MeshBasicMaterial({ color: '#2A2D33' }), .256); slot.position.y = Y0 - .06; const redM = new THREE.MeshBasicMaterial({ color: new THREE.Color('#FF3B30') }), bulb = mesh(new THREE.CircleGeometry(.155, 32), redM, { cast: false, receive: false }); bulb.position.set(0, Y0, .26);
  const col = mesh(new THREE.PlaneGeometry(.14, 1).translate(0, .5, 0), redM, { cast: false, receive: false }); col.position.set(0, Y0, .264); const cap = mesh(new THREE.CircleGeometry(.07, 24), redM, { cast: false, receive: false }); cap.position.z = .264; tb.add(slot, bulb, col, cap);
  g.tipY = l => mix(Y0 + .12, Y1 - .04, cl(l));

  // ---------- steam
  const st8 = tex(64, 256, (c, w, h) => { const d = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d.data.set([255, 244, 232, 255 * Math.exp(-(((x / w - .5) / .17) ** 2)) * Math.sin(Math.PI * y / (h - 1)) ** 1.3], (y * w + x) * 4); c.putImageData(d, 0, 0); });
  const stM = new THREE.MeshBasicMaterial({ map: st8, transparent: true, depthWrite: false, opacity: 0 }), wisps = [[-1, 1.5, 0], [-.55, 1.15, 2], [.62, 1.2, 4], [1.05, 1.45, 5.3]].map(([x, h, f]) => { const m = mesh(new THREE.PlaneGeometry(.5, h, 1, 24), stM, { cast: false, receive: false }); m.position.set(x, 1.85 + h / 2, .3); m.userData = { h, f, p: m.geometry.attributes.position.array.slice() }; g.add(m); return m; });

  const WHITE = new THREE.Color('#FFFFFF'), WARM = new THREE.Color('#FFB069'), SATIN = new THREE.Color('#C4C9CF');
  let side = null;
  g.set = (o = {}) => {
    for (const k in o) if (o[k] !== undefined) st[k] = o[k];
    const { wrap, drop, squash, hot, thermo, level, pulse, phase } = st, frame = cl(st.frame), solid = cl(st.solid), bodyK = cl(st.body), h = cl(hot);
    dash.visible = frame > .001 && solid < .999; dash.geometry.setDrawRange(0, Math.round(frame * D * 14) * 6); dash.material.opacity = 1 - solid; ring.visible = solid > .001; ring.material.opacity = Math.min(1, solid * 2);
    fr.scale.setScalar(1 + .08 * cl(pulse) + .09 * Math.sin(Math.PI * solid)); dash.material.color.set(P.white).multiplyScalar(1 + .6 * cl(pulse));
    const on = wrap != null, w = on ? cl(wrap) : 0; wrapG.visible = on;
    if (on) { const key = w.toFixed(5) + st.inside; if (key !== last) { last = key; shape(w); } if (side !== st.inside) faces(side = st.inside); }
    const held = on ? cl(w / .4) : 1; potato.visible = bodyK > .001 && w < .97; const b = Math.max(.001, ease.back(bodyK)), tuck = on ? sm(.4, .66, w) : 0, lift = on ? .08 * sm(.2, .4, w) : 0; potato.scale.set(b * (1 - .1 * tuck), b * (1 - .08 * tuck), b * (1 - .08 * tuck)); potato.position.set(0, drop + lift, 0);
    const sq = 1 - .08 * squash, wide = 1 + .04 * squash; potato.scale.x *= wide; potato.scale.z *= wide; potato.scale.y *= sq; potato.position.y = drop + lift * sq;
    wrapG.position.y = drop * held; wrapG.scale.set(mix(1, wide, held), mix(1, sq, held), mix(1, wide, held));
    pm.emissiveIntensity = .22 * h; chromeM.emissive.copy(WHITE).lerp(WARM, h * .08); dullM.emissive.copy(SATIN).lerp(WARM, h * .08); dullM.emissiveIntensity = .2 * sm(.3, .8, w) + .04 * h;
    const tk = cl(thermo); th.visible = tk > .001; th.scale.setScalar(Math.max(.001, ease.back(tk))); th.position.y = 4.2 + drop - .1 * squash * .5;
    const y = g.tipY(level); col.scale.y = y - Y0 - .07; cap.position.y = y - .07;
    stM.opacity = .42 * h; for (const m of wisps) { m.visible = h > .001; const a = m.geometry.attributes.position, { h: H, f, p } = m.userData; for (let i = 0; i < p.length; i += 3) { const k = p[i + 1] / H + .5; a.array[i] = p[i] * (.7 + .8 * k) + .16 * k * Math.sin(k * 5 + f - phase * 2.4); } a.needsUpdate = true; }
  };
  g.set(); return g;
}
