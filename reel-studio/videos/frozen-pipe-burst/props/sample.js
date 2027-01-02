import { grain, wood } from './stage.js';
/** The nine percent: walnut tray with one long clear tube. Origin = centre of the tray's underside; put it at world (-0.9,-5,1.7). 7.4 x 1.95 x 0.35, tube in front of the panel.
 *  The content is true to scale: 6.0 long as water, 6.54 as ice, same width. Left-out controls keep their value. */
export const WATER = 6, ICE = 6.54;
export default function ({ THREE, kit, P, clamp, lerp, rng }) {
  const g = new THREE.Group(), all = new THREE.Group(), { mat, mesh, rbox, tex } = kit, flat = { cast: false, receive: false }, HALF = Math.PI / 2, AY = 1.35, AZ = .3, X0 = -3.3, LINE = X0 + WATER, R = .335; g.add(all);
  const put = (o, x, y, z, to = all) => { o.position.set(x, y, z); to.add(o); return o; }, lathe = (a, m, n = 48) => { const geo = new THREE.LatheGeometry(a.map(([r, y]) => new THREE.Vector2(r, y)), n); geo.rotateZ(-HALF); return mesh(geo, m); };   // lathe y -> x

  const wal = mat.soft('#ffffff', { map: grain({ tex, rng }, '#5A3A26', '#2A170D', '#8D6140', 5), roughness: .5, clearcoat: .35 });
  put(mesh(rbox(7.1, 1.7, .12, .04), mat.matte('#22252B')), 0, 1.0, -.1);
  put(wood(mesh(rbox(7.4, .2, .5, .05), wal)), 0, .2, .02); put(wood(mesh(rbox(7.4, .14, .35, .05), wal), .3), 0, 1.88, 0);
  for (const s of [-1, 1]) { put(wood(mesh(rbox(.16, 1.8, .35, .05), wal), .6), s * 3.62, 1.03, 0); put(mesh(rbox(.7, .12, .55, .04), mat.soft('#2A1A10')), s * 2.9, .06, .02);
    for (const y of [.2, 1.88]) { const o = put(mesh(new THREE.SphereGeometry(.035, 12, 8), mat.metal('#B98A3C')), s * 3.62, y, y < 1 ? .27 : .175); o.scale.z = .4; } }

  // content: unit-length parts, stretched along x
  const water = mesh(new THREE.CylinderGeometry(R, R, 1, 40, 1).rotateZ(HALF).translate(.5, 0, 0), mat.soft('#3F8FE0', { transparent: true, opacity: .9, roughness: .15, emissive: new THREE.Color('#3F8FE0'), emissiveIntensity: .3 }), { receive: false });
  const cloudy = tex(2048, 512, (c, w, h) => { const r = rng(21); c.fillStyle = '#E3F2FD'; c.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * h, q = 40 + r() * 110, G = c.createRadialGradient(x, y, 0, x, y, q); G.addColorStop(0, r() < .55 ? 'rgba(255,255,255,.5)' : 'rgba(150,196,232,.34)'); G.addColorStop(1, 'rgba(220,240,255,0)'); c.fillStyle = G; c.fillRect(x - q, y - q, 2 * q, 2 * q); }
    c.strokeStyle = 'rgba(116,170,214,.75)'; for (let i = 0; i < 26; i++) { let x = r() * w, y = r() * h; c.lineWidth = 1.5 + r() * 2.5; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - .5) * 90; y += (r() - .5) * 90; c.lineTo(x, y); } c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.95)'; for (let i = 0; i < 80; i++) { c.beginPath(); c.arc(r() * w, r() * h, 2 + r() * 5, 0, 7); c.fill(); } });
  const iceG = new THREE.CylinderGeometry(R, R, 1, 40, 1).rotateZ(HALF).translate(.5, 0, 0), uv = iceG.attributes.uv, ip = iceG.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, ip.getX(i), Math.atan2(ip.getY(i), ip.getZ(i)) / 6.2832 + .5);
  cloudy.wrapS = cloudy.wrapT = THREE.RepeatWrapping; const ice = mesh(iceG, mat.soft('#CFE6F7', { map: cloudy, envMapIntensity: .6, roughness: .35, emissive: new THREE.Color('#DDF1FF'), emissiveIntensity: .12 }), { receive: false });
  const goldM = mat.matte('#FFB414', { roughness: .5, envMapIntensity: .5, emissive: new THREE.Color(P.accent), emissiveIntensity: .2 }), gold = mesh(new THREE.CylinderGeometry(R + .004, R + .004, 1, 40, 1).rotateZ(HALF).translate(.5, 0, 0), goldM, { receive: false });
  const front = lathe([[R - .01, -.02], [R + .012, -.02], [R + .012, .02], [R - .01, .02]], mat.glow('#FFFFFF', 1.4)); front.castShadow = false;
  for (const o of [water, ice, gold, front]) put(o, 0, AY, AZ);
  const halo = put(new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.7), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, map: tex(128, 128, c => { const r = c.createRadialGradient(64, 64, 8, 64, 64, 64); r.addColorStop(0, 'rgba(255,194,51,.9)'); r.addColorStop(1, 'rgba(255,194,51,0)'); c.fillStyle = r; c.fillRect(0, 0, 128, 128); }) })), LINE + .27, AY, .0);

  // glass: thin shell, bright edges, rubber stopper, two brass clips
  const glass = lathe([[.345, X0 - .02], [.4, X0 - .02], [.4, 3.29], [.39, 3.34], [.34, 3.35], [0, 3.35]], mat.glass('#D8ECF2', { opacity: .16 })); glass.castShadow = false; glass.renderOrder = 3; put(glass, 0, AY, AZ);
  for (const [y, o, w] of [[.27, .6, .05], [.2, .25, .02], [-.33, .3, .025]]) { const l = put(new THREE.Mesh(new THREE.PlaneGeometry(6.45, w), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: o, depthWrite: false })), .0, AY + y, AZ + Math.sqrt(.165 - y * y)); l.renderOrder = 4; }
  put(lathe([[0, -.12], [.3, -.12], [.33, -.1], [.345, .0], [.345, .03], [0, .03]], mat.soft('#3A3D44')), X0 - .03, AY, AZ);
  for (const x of [-2.6, 1.9]) put(lathe([[.4, -.05], [.43, -.05], [.44, -.03], [.44, .03], [.43, .05], [.4, .05]], mat.metal('#B98A3C')), x, AY, AZ);

  // where the water ended
  const whiteM = new THREE.MeshBasicMaterial({ color: '#FFFFFF' }); for (let i = 0; i < 6; i++) put(mesh(rbox(.045, .12, .02, .015, 2), whiteM, flat), LINE, .84 + i * .185, AZ + .43);
  const tick = new THREE.Shape(); tick.moveTo(-.1, .12); tick.lineTo(.1, .12); tick.lineTo(0, -.03); put(mesh(new THREE.ShapeGeometry(tick), whiteM, flat), LINE, 1.89, AZ + .43);

  const s = { ice: 0, slide: 1, glow: 0 };
  /** ice 0..1: linear in time = steady freezing. slide 0..1: pass it linear or eased, the rock-back at the end is inside. glow 0..1: extra pulse of the gold piece */
  g.set = (o = {}) => { Object.assign(s, o); const k = clamp(s.ice), q = clamp(s.slide), e = ICE * k, end = lerp(LINE, X0 + ICE, k), cut = Math.min(e, WATER), x = X0 + e;
    g.visible = q > .001; all.position.x = -10.1 * (1 - q); all.rotation.z = q > .7 ? -.022 * Math.sin((q - .7) / .3 * Math.PI) : 0;
    water.visible = x < LINE - .001; water.position.x = x; water.scale.x = Math.max(.001, LINE - x); ice.visible = k > .001; ice.position.x = X0; ice.scale.x = Math.max(.001, cut); cloudy.repeat.x = cut / WATER;
    gold.visible = end > LINE + .002; gold.position.x = LINE; gold.scale.x = Math.max(.001, end - LINE); goldM.emissiveIntensity = .2 + .7 * clamp(s.glow); halo.visible = gold.visible; halo.material.opacity = k * (.4 + .5 * clamp(s.glow));
    front.visible = k > .001 && k < .999; front.position.x = Math.min(x, LINE); };
  g.set(); return g;
}
