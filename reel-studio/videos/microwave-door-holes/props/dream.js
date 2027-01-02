/** Thought bubble with a beach ball and a small free-standing wooden door. Plate 9.2 x 4.6. Origin: centre of the plate (z 0), stage place (0,-1.7,0).
 *  Ball centre {x,y,z}: REST touches the floor line, DOOR touches the door face. squash pushes the ball INTO the door by itself: keep x,y,z at DOOR while it squashes. */
export const REST = { x: -.9, y: -.6, z: 1.25 }, DOOR = { x: 1.52, y: -.55, z: 1.74 };
export default function ({ THREE, kit, P, clamp, ease, seg, lerp }) {
  const g = new THREE.Group(), all = new THREE.Group(), { mat, mesh, rbox, tex } = kit, flat = { cast: false, receive: false }; g.add(all);
  const BUD = [-1, -2.1], R = 1.15, TURN = -50 * Math.PI / 180, N = new THREE.Vector3(Math.sin(TURN), 0, Math.cos(TURN));

  // cloud = 8 round lobes. Each has a pale disc behind and a blue disc in front, so their union draws one clean outline, and each lobe is a finished scrap when it pops
  const pale = new THREE.MeshBasicMaterial({ color: '#C3CCF0' }), fillM = mat.matte('#2B3350', { roughness: 1, envMapIntensity: .6, emissive: new THREE.Color('#2B3350'), emissiveIntensity: .1 });
  const disc = (x, y, rx, ry, z = 0) => { const o = new THREE.Group(); o.position.set(x, y, z);
    const shape = k => { const s = new THREE.Shape(); s.absellipse(0, 0, rx - k, ry - k, 0, Math.PI * 2); return new THREE.ShapeGeometry(s, 48); };
    const b = new THREE.Mesh(shape(0), pale), f = mesh(shape(.06), fillM, { cast: false }); b.position.z = -.05; o.add(b, f); return o; };
  const lobes = [[-3.2, .62, 1.4, 1.35], [-1.35, 1, 1.45, 1.3], [.85, .9, 1.55, 1.4], [3.05, .7, 1.45, 1.4], [3.2, -.8, 1.4, 1.35], [1.1, -.95, 1.5, 1.35], [-1.05, -.92, 1.5, 1.35], [-3.1, -.85, 1.5, 1.35]].map(a => { const o = disc(...a); all.add(o); return o; });
  const core = mesh(new THREE.PlaneGeometry(6.2, 2), fillM, { cast: false }); core.position.z = -.002; all.add(core);
  const buds = [[...BUD, .19], [-1.48, -1.96, .27], [-2.12, -1.86, .36]].map(([x, y, r], i) => { const o = disc(x, y, r, r, .07 + i * .01); g.add(o); return o; });
  const line = new THREE.Mesh(new THREE.PlaneGeometry(7.6, .05), new THREE.MeshBasicMaterial({ color: '#7E8AC0' })); line.position.set(.1, -1.75, .02); all.add(line);

  // ball
  const ball = new THREE.Group(), sq = new THREE.Group(), un = new THREE.Group(), roll = new THREE.Group(), tilt = new THREE.Group(); g.add(ball); ball.add(sq); sq.add(un); un.add(roll); roll.add(tilt); sq.rotation.y = TURN; un.rotation.y = -TURN; tilt.rotation.set(1.02, 0, .35);
  const skin = tex(1536, 768, (c, w, h) => {
    const cols = ['#F6F3EC', P.red, '#F6F3EC', '#2F6FD0', '#F6F3EC', P.accent], n = cols.length; cols.forEach((k, i) => { c.fillStyle = k; c.fillRect(i * w / n, 0, w / n + 1, h); });
    c.fillStyle = 'rgba(40,40,60,.28)'; for (let i = 0; i < n; i++) c.fillRect(i * w / n - 2, 0, 4, h);
    c.fillStyle = '#F6F3EC'; c.fillRect(0, 0, w, h * .085); c.fillRect(0, h * .915, w, h * .085); c.fillStyle = 'rgba(40,40,60,.28)'; c.fillRect(0, h * .085, w, 3); c.fillRect(0, h * .915, w, 3);
  });
  tilt.add(mesh(new THREE.SphereGeometry(R, 64, 40), mat.plastic('#ffffff', { map: skin, roughness: .34, clearcoat: .5 })));
  const valve = mesh(new THREE.CylinderGeometry(.075, .1, .07, 20), mat.soft('#D9D4C8')), plug = mesh(new THREE.SphereGeometry(.05, 14, 10), mat.soft('#BDB7A9')); valve.position.y = R + .015; plug.position.y = R + .055; tilt.add(valve, plug);

  // door: front face lies in the plane of its group, the slab is behind it. Children are placed from the middle of the door
  const door = new THREE.Group(); door.position.set(2.4, 0, 1); door.rotation.y = TURN; g.add(door);
  const oak = (w, h, a, b, seed) => tex(w, h, (c) => { c.fillStyle = a; c.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { const x = (i * 61.8 + seed * 17) % w; c.strokeStyle = b; c.globalAlpha = .12 + .2 * ((i * .618) % 1); c.lineWidth = 1 + (i % 3); c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + 8 * Math.sin(i), h * .3, x - 9 * Math.cos(i * 2), h * .7, x + 5 * Math.sin(i * 3), h); c.stroke(); } });
  const wood = (m, w, h) => { const p = m.geometry.attributes.position, uv = m.geometry.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return m; };
  const leafM = mat.soft('#ffffff', { map: oak(256, 512, '#C98A48', '#7A4A1E', 1), roughness: .55 }), frameM = mat.soft('#ffffff', { map: oak(128, 512, '#8A5527', '#4E2C10', 2), roughness: .55 }), dark = mat.matte('#6E431D');
  const box = (w, h, d, x, y, z, m, r = .03) => { const o = wood(mesh(rbox(w, h, d, r), m), Math.max(w, .6), Math.max(h, 2)); o.position.set(x, y, z); door.add(o); return o; };
  box(.2, 3.5, .26, -.85, 0, -.1, frameM); box(.2, 3.5, .26, .85, 0, -.1, frameM); box(1.9, .2, .28, 0, 1.65, -.1, frameM);
  box(1.5, 3.28, .18, 0, -.09, -.09, leafM, .02);
  for (const [y, h] of [[.83, 1.05], [-1.3, .6]]) { const s = box(1.08, h, .02, 0, y, .0, dark, .01); s.castShadow = false; box(.94, h - .14, .05, 0, y, .012, leafM, .02); }
  for (const y of [1.05, -1.2]) { const hi = mesh(new THREE.CylinderGeometry(.05, .05, .3, 14), mat.metal('#B98A3C')); hi.position.set(.75, y, .03); door.add(hi); }
  const KY = -.5, hole = (k = 1) => { const s = new THREE.Shape(), r = .08 * k, a = .62; s.absarc(0, .09 * k, r, -Math.PI / 2 + a, 1.5 * Math.PI - a); s.lineTo(-.075 * k, -.17 * k); s.lineTo(.075 * k, -.17 * k); return s; };
  const plateS = new THREE.Shape(); plateS.absellipse(0, 0, .25, .4, 0, Math.PI * 2);
  const plate = mesh(new THREE.ExtrudeGeometry(plateS, { depth: .02, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelOffset: -.02, curveSegments: 40 }), mat.brushed('#D9A441', { roughness: .36 })); plate.position.set(0, KY, .01); door.add(plate);
  const rimH = mesh(new THREE.ShapeGeometry(hole(1.22)), mat.matte('#5A3A10'), flat), keyM = mat.glow('#FFD98A', 1), key = new THREE.Mesh(new THREE.ShapeGeometry(hole()), keyM); rimH.position.set(0, KY, .054); key.position.set(0, KY, .058); door.add(rimH, key);
  for (const y of [-.32, .32]) { const s = mesh(new THREE.SphereGeometry(.028, 10, 8), mat.metal('#A87828')); s.scale.z = .5; s.position.set(0, KY + y, .05); door.add(s); }
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.7), new THREE.MeshBasicMaterial({ map: tex(128, 128, c => { const r = c.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,214,130,1)'); r.addColorStop(.3, 'rgba(255,200,110,.4)'); r.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = r; c.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); halo.position.set(0, KY, .07); door.add(halo);
  const shade = (w, d) => { const b = kit.blob(w, d); b.rotation.x = -Math.PI / 2; b.renderOrder = 1; g.add(b); return b; }, sb = shade(2.4, 1), sd = shade(2.3, 1.2);

  const hot = new THREE.Color('#FFD98A');
  /** open and pop: pass linear 0..1, overshoot is inside. pop wins over open. ball: any part may be left out */
  g.set = ({ open = 0, pop = 0, ball: b = {}, keyGlow = 0 } = {}) => {
    open = clamp(open); pop = clamp(pop); g.visible = open > .001 && pop < .999; if (!g.visible) return;
    const k = Math.max(.001, ease.back(seg(open, .22, 1, ease.linear))), on = open > .22, gone = seg(pop, 0, 1, ease.in), th = Math.max(.001, k * (1 - gone));
    buds.forEach((o, i) => { const q = Math.max(.001, ease.back(seg(open, i * .1, i * .1 + .3, ease.linear)) * (1 - seg(pop, 0, .5, ease.in))); o.scale.set(q, q, 1); });
    const from = (o, x, y, z) => o.position.set(lerp(BUD[0], x, k), lerp(BUD[1], y, k), z);   // everything grows out of the lowest bubble
    all.visible = on; all.scale.set(k, k, 1); all.position.set(BUD[0] * (1 - k), BUD[1] * (1 - k), 0); core.visible = line.visible = pop <= 0;
    lobes.forEach((o, i) => { const q = pop > 0 ? Math.max(.001, .93 * (1 - seg(pop, (i * 3 % 8) * .035, .72 + (i * 3 % 8) * .035, ease.in))) : 1; o.scale.set(q, q, 1); o.position.z = pop > 0 ? i * .004 : 0; });
    const { x = REST.x, y = REST.y, z = REST.z, roll: r = 0, squash = 0 } = b, s = clamp(squash), fl = 1 - .45 * s, push = R * (1 - fl);
    ball.visible = door.visible = on; ball.scale.setScalar(th); from(ball, x - N.x * push, y + .36 * s, z - N.z * push); sq.scale.set(1 + .12 * s, 1 + .35 * s, fl)   /* mostly taller: the door is seen at an angle, a wide ball would look round again */; roll.rotation.z = -r;
    door.scale.setScalar(th); from(door, 2.4, 0, 1);
    sb.visible = sd.visible = on && pop <= 0; sb.scale.setScalar(k * (1 + .3 * s)); from(sb, x - N.x * push, -1.74, z - N.z * push); sb.material.opacity = .7 * clamp(1 - (y + .6) / 2); sd.scale.setScalar(k); from(sd, 2.4, -1.74, 1);
    const w = clamp(keyGlow); keyM.color.copy(hot).multiplyScalar(.55 + 1.7 * w); halo.material.opacity = .08 + .85 * w; halo.scale.setScalar(.7 + .5 * w);
  };
  g.set(); return g;
}
