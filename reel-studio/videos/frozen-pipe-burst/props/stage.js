/** The basement: low wall, floor, sink, lantern, puddle, thought cloud and the Pips' toys. Built in place: origin = world 0,0,0, never moves.
 *  Nothing but the cloud rises above y 0.85, because giant words are painted behind everything. Left-out controls keep their value. */
/** long wood grain along u; shared with sample.js */
export const grain = ({ tex, rng }, base, dark, light, seed, n = 420) => { const t = tex(2048, 1024, (c, w, h) => { const r = rng(seed); c.fillStyle = base; c.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { const y = r() * h, a = 3 + r() * 9, p = r() * 6.28; c.strokeStyle = r() < .68 ? dark : light; c.globalAlpha = .06 + r() * .2; c.lineWidth = .8 + r() * 3.5; c.beginPath(); for (let x = 0; x <= w; x += 64) c.lineTo(x, y + a * Math.sin(x / w * 6.283 * (1 + (i % 2)) + p)); c.stroke(); }
  for (const [x, y] of [[.27, .3], [.71, .62], [.48, .86]]) for (let k = 7; k > 0; k--) { c.globalAlpha = .16; c.strokeStyle = dark; c.lineWidth = 3; c.beginPath(); c.ellipse(x * w, y * h, k * 11, k * 4.5, .05, 0, 6.283); c.stroke(); } }); t.wrapS = t.wrapT = 1000; return t; };
/** box uv from its own size, so every board shows grain at the same scale; `up` = grain runs along y */
export const wood = (o, off = 0, up = false) => { const p = o.geometry.attributes.position, uv = o.geometry.attributes.uv; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i); uv.setXY(i, (up ? b : a) / 8 + off, ((up ? a : b) + p.getZ(i)) / 4 + off * 1.7); } return o; };
const BUD = [2.4, .9], MID = [.2, 2.55];

export default function ({ THREE, kit, P, clamp, lerp, ease, seg, rng }) {
  const g = new THREE.Group(), { mat, mesh, tex, blob } = kit, flat = { cast: false, receive: false }, HALF = Math.PI / 2, r = rng(11), m4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), v = (x, y, z) => new THREE.Vector3(x, y, z);
  const rbox = (w, h, d, q, seg = 3) => { const x = w / 2 - q, y = h / 2 - q, o = new THREE.Shape(), b = Math.min(q * .6, d * .3); o.absarc(x, y, q, 0, HALF); o.absarc(-x, y, q, HALF, Math.PI); o.absarc(-x, -y, q, Math.PI, 3 * HALF); o.absarc(x, -y, q, 3 * HALF, 4 * HALF); return new THREE.ExtrudeGeometry(o, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: seg, curveSegments: 4 }).translate(0, 0, -d / 2 + b); };   // kit.rbox with fewer corner steps: there are over 150 of these
  const put = (o, x, y, z, to = g) => { o.position.set(x, y, z); to.add(o); return o; }, lathe = (a, m, n = 40) => mesh(new THREE.LatheGeometry(a.map(([q, y]) => new THREE.Vector2(q, y)), n), m);
  const many = (geo, m, list) => { const o = new THREE.InstancedMesh(geo, m, list.length), c = new THREE.Color(); list.forEach(([x, y, z, sx, sy, sz, rz, col], i) => { o.setMatrixAt(i, m4.compose(v(x, y, z), Q.setFromEuler(E.set(0, 0, rz)), v(sx, sy, sz))); o.setColorAt(i, c.set(col)); }); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const soft = (w, a) => tex(128, 128, c => { const q = c.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, `rgba(${w},${a})`); q.addColorStop(.4, `rgba(${w},${a * .35})`); q.addColorStop(1, `rgba(${w},0)`); c.fillStyle = q; c.fillRect(0, 0, 128, 128); });

  // ---- wall, left: rough stone with a vent hole
  const rough = tex(512, 512, (c, w, h) => { const q = rng(4); c.fillStyle = '#c9c9c9'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { const a = 4 + q() * 26, x = q() * w, y = q() * h; c.globalAlpha = .05 + q() * .13; c.fillStyle = q() < .5 ? '#fff' : '#5a5a5a'; c.beginPath(); c.ellipse(x, y, a, a * (.3 + q() * .5), q() * 3, 0, 7); c.fill(); } });
  const stoneM = mat.matte('#ffffff', { map: rough, bumpMap: rough, bumpScale: 2.5, roughness: .95, envMapIntensity: .5 });
  put(mesh(new THREE.BoxGeometry(15, 5.5, .2), mat.matte('#1D2026', { envMapIntensity: .3 })), 0, -2.25, -1.62);
  const VX = [-4.05, -2.55], rows = [-5, -4.4, -4, -3.6, -3.05, -2.55, -2.05, -1.5, -1.0, -.5, .05, .56], stones = [], SC = ['#59697C', '#667688', '#4C5B6D', '#748394', '#5F6B78'];
  rows.slice(0, -1).forEach((y0, i) => { const y1 = rows[i + 1], vent = y0 >= -4.41 && y1 <= -3.59; for (const [a, b] of vent ? [[-7.5, VX[0]], [VX[1], -1.55]] : [[-7.5, -1.55]]) { let x = a; while (x < b - .01) { let w = .55 + r() * .75; if (b - x - w < .5) w = b - x; stones.push([x + w / 2, (y0 + y1) / 2, -1.5 + r() * .05, w - .045, y1 - y0 - .045, .32, (r() - .5) * .03, SC[Math.floor(r() * 5)]]); x += w; } } });
  const sG = rbox(1, 1, 1, .17, 3), suv = sG.attributes.uv; for (let i = 0; i < suv.count; i++) suv.setXY(i, suv.getX(i) * .5 + .5, suv.getY(i) * .5 + .5); many(sG, stoneM, stones);

  // pier of bricks between the bays
  const bricks = []; for (let i = 0; i < 22; i++) { const y = -4.875 + i * .25; if (y > .6) break; for (const [x, w] of i % 2 ? [[-1.3, .5]] : [[-1.43, .24], [-1.17, .24]]) bricks.push([x, y, -1.33 + r() * .015, w - .02, .228, .36, 0, ['#7E4A3A', '#6D3F33', '#8C5644', '#744539'][Math.floor(r() * 4)]]); }
  many(rbox(1, 1, 1, .07, 2), stoneM, bricks); put(mesh(new THREE.BoxGeometry(.47, 5.5, .3), mat.matte('#4B4643')), -1.3, -2.25, -1.34);

  // right: warm upright planks. Grain is drawn once, each board takes another part of it
  const plankM = mat.soft('#ffffff', { map: grain({ tex, rng }, '#7A4E32', '#3B2213', '#A8734C', 3), roughness: .7, clearcoat: 0, envMapIntensity: .4 }); let px = -1.05;
  for (let i = 0; px < 7.4; i++) { const w = [.66, .58, .72, .62][i % 4], o = put(wood(mesh(rbox(w - .03, 5.56, .14, .03, 2), plankM), i * .237, true), px + w / 2, -2.22, -1.47 - (i % 3) * .012); o.geometry.attributes.uv.needsUpdate = true; for (const y of [-4.6, .25]) for (const s of [-1, 1]) { const n = put(mesh(new THREE.SphereGeometry(.022, 8, 6), mat.metal('#3A3633'), flat), px + w / 2 + s * .17, y, -1.4 - (i % 3) * .012); n.scale.z = .4; } px += w; }

  // beam on top: it ends at .85 on the right; on the left the snow does
  const beamM = mat.soft('#ffffff', { map: grain({ tex, rng }, '#5E3F2B', '#2B190F', '#8A6345', 9), roughness: .75, clearcoat: 0, envMapIntensity: .35 });
  put(wood(mesh(rbox(6.35, .26, .5, .04), beamM)), -4.375, .66, -1.35); put(wood(mesh(rbox(8.7, .3, .5, .04), beamM), .4), 3.15, .70, -1.35);
  const snowM = mat.matte('#EAF3FC', { roughness: .85, emissive: new THREE.Color('#9CC4EE'), emissiveIntensity: .1 });
  const sn = new THREE.Shape(); sn.moveTo(-7.5, .8); for (let i = 0; i <= 62; i++) { const x = -7.5 + i * .1; sn.lineTo(x, .715 - .035 * Math.sin(x * 3.1) - .03 * Math.sin(x * 7.3 + 1) + (i > 56 ? (i - 56) * .017 : 0)); } sn.lineTo(-1.25, .8);
  const sg = new THREE.ExtrudeGeometry(sn, { depth: .42, bevelEnabled: true, bevelThickness: .05, bevelSize: .05, bevelSegments: 4 }); put(mesh(sg, snowM), 0, 0, -1.52);

  // ---- vent: steel frame, dark duct, three slats, snow blown in
  const steel = mat.brushed('#7E8A97', { roughness: .5 }), vx = -3.3, vy = -4; put(mesh(new THREE.PlaneGeometry(1.5, .8), mat.matte('#0B1017'), { cast: false }), vx, vy, -1.5);
  for (const s of [-1, 1]) { put(mesh(rbox(1.5, .09, .24, .025, 2), steel), vx, vy + s * .375, -1.3); put(mesh(rbox(.09, .8, .24, .025, 2), steel), vx + s * .72, vy, -1.3); for (const t of [-1, 1]) put(mesh(new THREE.SphereGeometry(.022, 8, 6), mat.metal('steel'), flat), vx + s * .72, vy + t * .37, -1.18); }
  for (const y of [.16, -.06]) put(mesh(rbox(1.36, .035, .2, .01, 2), steel), vx, vy + y, -1.36).rotation.x = .5;
  const mound = (x, y, z, w, h, d, seed) => { const geo = new THREE.SphereGeometry(1, 40, 14, 0, 6.2832, 0, HALF), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 1 + .09 * Math.sin(a * 5 + seed) * Math.cos(c * 4 + seed) + .05 * Math.sin(a * 11 + seed * 2); p.setXYZ(i, a * w * k, Math.pow(b, 1.35) * h * (b > .97 ? 1 : .94 + .06 * k), c * d * k); } geo.computeVertexNormals(); return put(mesh(geo, snowM), x, y, z); };
  mound(vx - .1, -4.34, -1.3, .62, .2, .2, 2); mound(-5.75, -5, -.5, 1.75, .58, 1.0, 1); mound(vx, -5, -.9, 1.15, .24, .55, 5);

  // ---- floor: oiled boards, one long front board
  const floorM = mat.soft('#ffffff', { map: grain({ tex, rng }, '#33261E', '#120C08', '#5A4535', 14), roughness: .75, clearcoat: 0, envMapIntensity: .22 });
  for (let i = 0; i < 4; i++) put(wood(mesh(rbox(15.4, .2, 1.085, .025, 2), floorM), i * .31), 0, -5.1, -.85 + i * 1.1);
  put(wood(mesh(rbox(15.4, .42, .3, .03, 2), floorM), .17), 0, -5.39, 2.83); const wear = put(mesh(new THREE.CapsuleGeometry(.012, 15, 3, 6), mat.soft('#6B5342'), flat), 0, -5.012, 2.985); wear.rotation.z = HALF;
  const shade = put(blob(13, 1.6), 0, -4.995, -1.0); shade.rotation.x = -HALF; shade.material.opacity = .7; const under = put(blob(2.6, 2.4), 4.05, -4.994, .95); under.rotation.x = -HALF;

  // ---- sink on a crate. Old slop sink: the front dips low, so the landing water (y -4.5) is in sight
  const enamel = mat.plastic('#F2EFE8', { roughness: .25 }), rimM = mat.soft('#2B3038', { roughness: .3 }), L = 3.05, R = 5.05, B = .05, F = 1.75, T = -4.2, LOW = -4.475;
  put(mesh(rbox(2.0, .42, .09, .04), enamel), 4.05, -4.4, B + .02); for (const x of [L, R]) { const o = put(mesh(rbox(1.72, .42, .09, .04), enamel), x, -4.4, .9); o.rotation.y = HALF; }
  put(mesh(rbox(2.0, .1, 1.72, .03), enamel), 4.05, -4.56, .9);
  const fr = new THREE.Shape(); fr.moveTo(L, -4.61); fr.lineTo(L, T); fr.lineTo(L + .16, T); fr.bezierCurveTo(L + .32, T, L + .26, LOW, L + .5, LOW); fr.lineTo(R - .5, LOW); fr.bezierCurveTo(R - .26, LOW, R - .32, T, R - .16, T); fr.lineTo(R, T); fr.lineTo(R, -4.61);
  put(mesh(new THREE.ExtrudeGeometry(fr, { depth: .05, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 3, curveSegments: 20 }), enamel), 0, 0, F - .04);
  const pts = [[L, T, B], [4.05, T, B], [R, T, B], [R, T, .9], [R, T, F]].map(a => v(...a)), lip = []; for (const q of [[R - .1, T], [R - .2, T - .01], [R - .29, -4.33], [R - .4, LOW + .01], [R - .6, LOW], [4.05, LOW], [L + .6, LOW], [L + .4, LOW + .01], [L + .29, -4.33], [L + .2, T - .01], [L + .1, T]]) lip.push(v(...q, F)); pts.push(...lip, v(L, T, F), v(L, T, .9));
  g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true, 'centripetal'), 220, .042, 10, true), rimM));
  const drain = put(mesh(new THREE.CylinderGeometry(.13, .13, .02, 28), mat.metal('#8E959F')), 4.45, -4.505, .6); put(mesh(new THREE.CircleGeometry(.03, 10), mat.matte('#22252B'), flat), L + .22, -4.51, F + .032); put(mesh(new THREE.CircleGeometry(.022, 9), mat.matte('#22252B'), flat), R - .62, -4.55, F + .032);   // chips in the enamel
  const crateM = mat.soft('#ffffff', { map: grain({ tex, rng }, '#8A6440', '#4B3019', '#B98E62', 6), roughness: .75, clearcoat: 0, envMapIntensity: .4 });
  for (const [y, h, d] of [[-4.72, .17, 0], [-4.91, .17, .2]]) { put(wood(mesh(rbox(1.9, h, .07, .02, 2), crateM), d), 4.05, y, 1.62); for (const s of [-1, 1]) { const o = put(wood(mesh(rbox(1.5, h, .07, .02, 2), crateM), d + .4), 4.05 + s * .92, y, .88); o.rotation.y = HALF; } }
  for (const s of [-1, 1]) { put(wood(mesh(rbox(.14, .38, .07, .02, 2), crateM), .7), 4.05 + s * .84, -4.81, 1.68); for (const y of [-4.72, -4.91]) put(mesh(new THREE.SphereGeometry(.02, 8, 6), mat.metal('#3A3633'), flat), 4.05 + s * .84, y, 1.72); } put(mesh(new THREE.BoxGeometry(1.8, .34, 1.4), mat.matte('#1B120B')), 4.05, -4.81, .87);

  // ---- battery lantern on a hook
  const lamp = put(new THREE.Group(), 4.75, .15, -1.1), iron = mat.brushed('#4A4F57', { roughness: .45 }), hook = new THREE.TorusGeometry(.07, .018, 8, 20, Math.PI * 1.4); hook.rotateZ(-.3); hook.rotateY(HALF);
  put(mesh(rbox(.16, .22, .05, .02, 2), iron), 0, .02, -.27, lamp); const peg = put(mesh(new THREE.CylinderGeometry(.02, .02, .3, 10), iron), 0, .0, -.13, lamp); peg.rotation.x = HALF; put(mesh(new THREE.TorusGeometry(.085, .016, 8, 28), iron), 0, -.08, 0, lamp);
  put(lathe([[0, -.03], [.06, -.03], [.08, -.05], [.2, -.1], [.21, -.13], [.0, -.13]].reverse(), iron), 0, -.1, 0, lamp); put(lathe([[0, 0], [.2, 0], [.215, .02], [.215, .1], [.19, .13], [0, .13]], mat.soft('#8E3B2C')), 0, -.72, 0, lamp);
  const bulbM = mat.glow('#FFB25A', 1), bulb = put(new THREE.Mesh(new THREE.CapsuleGeometry(.1, .17, 6, 20), bulbM), 0, -.41, 0, lamp);
  for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * 6.2832; put(mesh(new THREE.CylinderGeometry(.011, .011, .38, 6), iron), Math.cos(a) * .18, -.41, Math.sin(a) * .18, lamp); } for (const y of [-.33, -.49]) put(mesh(new THREE.TorusGeometry(.18, .011, 6, 32).rotateX(HALF), iron), 0, y, 0, lamp);
  // glow is painted on the wall only, and cut off below the top edge
  const gt = tex(256, 256, c => { const q = c.createRadialGradient(128, 82, 0, 128, 82, 128); q.addColorStop(0, 'rgba(255,178,90,.85)'); q.addColorStop(.3, 'rgba(255,160,70,.34)'); q.addColorStop(1, 'rgba(255,150,60,0)'); c.fillStyle = q; c.fillRect(0, 0, 256, 256); });
  const wash = put(new THREE.Mesh(new THREE.PlaneGeometry(3.3, 3.3), new THREE.MeshBasicMaterial({ map: gt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })), 4.75, -.85, -1.38);
  const near = put(new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15), new THREE.MeshBasicMaterial({ map: soft('255,190,110', .9), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })), 4.75, -.26, -1.3);
  const warmL = put(new THREE.PointLight('#FFB25A', 0, 9, 1.3), 4.5, -.35, -.35), coldL = put(new THREE.PointLight('#6FA8FF', 0, 7.5, 1), -5.2, -.9, 2.2);

  // ---- puddle. 1.7 deep, not .9: the floor is seen almost edge-on and .9 is a hairline
  const edge = k => { const a = k * 6.2832; return 1 + .07 * Math.sin(a * 2 + .6) + .06 * Math.sin(a * 3 + 2) + .03 * Math.sin(a * 5); }, ps = new THREE.Shape(), rim = []; for (let i = 0; i < 72; i++) { const a = i / 72 * 6.2832, x = Math.cos(a) * 1.25 * edge(i / 72), y = Math.sin(a) * .85 * edge(i / 72); i ? ps.lineTo(x, y) : ps.moveTo(x, y); rim.push(v(x, .03, -y)); }
  const pool = put(new THREE.Group(), 1.5, -4.998, 1.3), pg = new THREE.ExtrudeGeometry(ps, { depth: .02, bevelEnabled: true, bevelThickness: .025, bevelSize: .03, bevelSegments: 4 }); pg.rotateX(-HALF); pool.add(mesh(pg, mat.plastic('#3F8FE0', { transparent: true, opacity: .88, roughness: .06, envMapIntensity: 1.3, emissive: new THREE.Color('#3F8FE0'), emissiveIntensity: .25 }), { cast: false }));
  pool.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim, true), 120, .016, 6, true), mat.glow('#CBE6FF', .95), flat));

  // ---- snow out of the vent
  const FL = 18, flakes = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), mat.glow('#F2F8FF', 1), FL), fr2 = rng(8), fl = [...Array(FL)].map(() => [fr2(), fr2(), fr2(), fr2()]); flakes.frustumCulled = false; g.add(flakes);

  // ---- thought cloud: each lobe has a pale disc behind and a blue one in front, so the union shows one clean outline
  const cloud = new THREE.Group(), puff = new THREE.Group(); g.add(cloud); cloud.add(puff); const Z = -.1, pale = new THREE.MeshBasicMaterial({ color: '#C3CCF0' }), fillM = new THREE.MeshBasicMaterial({ color: '#2B3350' });
  const disc = (x, y, a, b, to) => { const o = put(new THREE.Group(), x, y, 0, to), s = k => { const q = new THREE.Shape(); q.absellipse(0, 0, a - k, b - k, 0, Math.PI * 2); return new THREE.ShapeGeometry(q, 48); }; put(new THREE.Mesh(s(0), pale), 0, 0, -.05, o); o.add(new THREE.Mesh(s(.06), fillM)); return o; };
  const lobes = [[-3.0, .42, 1.3, 1.0], [-1.1, .52, 1.5, .93], [1.1, .5, 1.5, .95], [3.05, .4, 1.3, 1.0], [3.1, -.42, 1.3, .98], [1.15, -.52, 1.5, .93], [-1.05, -.5, 1.5, .95], [-3.1, -.42, 1.3, 1.0]].map(a => disc(...a, puff)), core = put(new THREE.Mesh(new THREE.PlaneGeometry(6.8, 1.5), fillM), 0, 0, -.002, puff);
  const buds = [[0, .08, .08], [-.14, .24, .1], [-.34, .42, .14]].map(([x, y, q]) => { const o = disc(0, 0, q, q, cloud); o.userData = { x, y }; return o; });
  const cloudSlot = new THREE.Group(); g.add(cloudSlot);

  // ---- toys
  const toys = {}, tweed = tex(256, 256, (c, w) => { c.fillStyle = '#7A5233'; c.fillRect(0, 0, w, w); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? 'rgba(40,22,10,.45)' : 'rgba(214,168,112,.35)'; c.fillRect(i * 32, 0, 9, w); c.fillRect(0, i * 32, w, 9); } }); tweed.wrapS = tweed.wrapT = THREE.RepeatWrapping; tweed.repeat.set(4, 1);
  { const c = toys.cap = new THREE.Group(), cloth = mat.matte('#ffffff', { map: tweed }), dark = mat.matte('#53351F'), k = new THREE.Group(); c.add(k); k.scale.z = .86;   // inner group keeps Pip's own units: cap.scale .62 fits s .62
    k.add(lathe([[.56, -.03], [.6, -.02], [.6, .03], [.57, .14], [.5, .27], [.37, .38], [.2, .44], [0, .455]], cloth, 48)); const band = mesh(new THREE.TorusGeometry(.585, .035, 8, 48).rotateX(HALF), dark); k.add(band);
    for (const s of [1, -1]) { const b = new THREE.Shape(); b.absellipse(0, 0, .5, .36, 0, Math.PI); b.closePath(); const o = mesh(new THREE.ExtrudeGeometry(b, { depth: .03, bevelEnabled: true, bevelThickness: .02, bevelSize: .03, bevelSegments: 3, curveSegments: 28 }).rotateX(HALF), cloth); o.rotation.set(s > 0 ? .28 : -.28, s > 0 ? 0 : Math.PI, 0, 'YXZ'); o.rotation.x = .28; put(o, 0, .02, s * .5, k); }   // peaks front and back
    for (const s of [1, -1]) { const o = put(mesh(new THREE.SphereGeometry(.24, 20, 14), cloth), s * .5, .19, 0, k); o.scale.set(.3, 1, .95); o.rotation.z = s * .45; }
    for (const s of [1, -1]) { const o = put(mesh(new THREE.SphereGeometry(.09, 14, 10), dark), s * .11, .47, .06, k); o.scale.set(1, .6, .5); o.rotation.z = s * .4; } c.scale.setScalar(.62); }
  { const m = toys.magnifier = new THREE.Group(), y = .95, br = mat.metal('#C9973F'); put(mesh(new THREE.TorusGeometry(.445, .05, 12, 56), br), 0, y, 0, m);   // origin = the grip, lens centre .95 above it
    put(mesh(new THREE.CircleGeometry(.42, 48), mat.glass('#CFE9F5', { opacity: .2 }), flat), 0, y, 0, m); const sh = put(new THREE.Mesh(new THREE.RingGeometry(.27, .33, 24, 1, 1.9, .9), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .75, depthWrite: false })), 0, y, .02, m); sh.renderOrder = 5;
    put(mesh(new THREE.CylinderGeometry(.04, .05, .14, 16), br), 0, .42, 0, m); put(lathe([[0, -.26], [.05, -.25], [.08, -.2], [.075, 0], [.055, .22], [.06, .34], [.05, .37], [0, .37]], mat.plastic('#5A2F1B')), 0, 0, 0, m); }
  { const q = toys.ring = new THREE.Group(), t = tex(512, 32, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#FCFAF8' : '#E8392F'; c.fillRect(i * w / 8, 0, w / 8 + 1, h); } }), o = mesh(new THREE.TorusGeometry(.445, .115, 18, 64).rotateX(HALF), mat.plastic('#ffffff', { map: t })); o.scale.z = .9; o.rotation.y = .39; q.add(o); put(mesh(new THREE.CylinderGeometry(.02, .025, .04, 10), mat.soft('#FCFAF8')), .2, .11, .36, q); }
  for (const k in toys) { toys[k].visible = false; g.add(toys[k]); }

  const s = { pool: 0, snow: 0, warm: 1, cold: 1, cloud: 0, cloudPop: 0, cloudFrom: BUD[0], t: 0 }, bulbC = new THREE.Color('#FFD08A');
  /** pool snow warm cold cloud cloudPop 0..1 linear (overshoot is inside), cloudFrom = x of the lowest bubble, t in s (snow only) */
  g.set = (o = {}) => {
    Object.assign(s, o); const pl = clamp(s.pool), w = clamp(s.warm), c = clamp(s.cold), sn = clamp(s.snow);
    pool.visible = pl > .001; pool.scale.set(Math.max(.001, pl), .3 + .7 * pl, Math.max(.001, pl));
    warmL.intensity = 13 * w; coldL.intensity = 9 * c; bulbM.color.copy(bulbC).multiplyScalar(.25 + 3.2 * w); wash.material.opacity = .55 * w; near.material.opacity = .6 * w;
    flakes.visible = sn > .001; if (flakes.visible) { fl.forEach(([a, b, d, e], i) => { const k = (a + s.t * (.22 + .1 * b)) % 1, q = Math.sin(Math.PI * Math.min(1, k * 1.25)) * (.03 + .025 * d) * (i / FL < sn ? 1 : 0) * Math.min(1, sn * 2); flakes.setMatrixAt(i, m4.makeScale(q, q, q).setPosition(vx + (b - .5) * 1.2 + k * (.9 + 1.5 * e) + .08 * Math.sin(k * 9 + e * 6), vy + .25 - .5 * d * .6 - .75 * k * k, -1.2 + k * (.6 + 1.2 * e))); }); flakes.instanceMatrix.needsUpdate = true; }
    const cl = clamp(s.cloud), pop = clamp(s.cloudPop), k = Math.max(.001, ease.back(seg(cl, .25, 1, ease.linear))), fx = s.cloudFrom; cloud.visible = cl > .001 && pop < .999; cloudSlot.visible = cl > .25 && pop < .02;
    buds.forEach((b, i) => { const q = Math.max(.001, ease.back(seg(cl, i * .1, i * .1 + .28, ease.linear)) * (1 - seg(pop, 0, .5, ease.in))); b.scale.set(q, q, 1); b.position.set(fx + b.userData.x, BUD[1] + b.userData.y, Z + .06 + i * .01); });
    const X = lerp(fx, MID[0], k), Y = lerp(BUD[1] + .3, MID[1], k); puff.visible = cl > .25; puff.scale.set(k, k, 1); puff.position.set(X, Y, Z); cloudSlot.position.set(X, Y, .6); cloudSlot.scale.setScalar(k); core.visible = pop <= 0;
    lobes.forEach((l, i) => { const d = (i * 3 % 8) * .035, q = pop > 0 ? Math.max(.001, .93 * (1 - seg(pop, d, .72 + d, ease.in))) : 1; l.scale.set(q, q, 1); l.position.z = pop > 0 ? i * .004 : 0; });
  };
  Object.assign(g, { toys, cloudSlot, lamp }); g.set(); return g;
}
