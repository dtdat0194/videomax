/** Cold bedroom corner. Origin: on the floor under the heater; place at (0,-4.2,0) and leave it there. 1 unit = 6.1 cm.
 *  Nothing solid above the wall rail (local y 3.8): the giant words stand there. */

/** Night for a list of materials. n 0..1: brightness ON SCREEN goes to 30% and a little bluer (storyboard night .7 = 51%). Returns a pure setter. */
export function dimmer(mats) {
  const M = [...new Set(mats)].map(m => ({ m, c: m.color.clone(), s: m.specularIntensity, k: m.clearcoat }));
  return n => { const f = (1 - .7 * n) ** 2.2, r = f * (1 - .28 * n), g = f * (1 - .1 * n), b = f * (1 + .22 * n);
    for (const { m, c, s, k } of M) { m.color.setRGB(c.r * r, c.g * g, c.b * b); if (s !== undefined) { m.specularIntensity = s * f; m.clearcoat = k * f; } } };
}
/** set() that remembers: omitted or undefined controls keep their value */
export const keep = (st, apply) => (o = {}) => { for (const k in st) if (o[k] !== undefined) st[k] = o[k]; apply(st); };

export default function ({ THREE, kit, clamp, rng }) {
  const g = new THREE.Group(), { mat, mesh, rbox, tex, blob } = kit, X0 = -9, X1 = 34, W = X1 - X0, MX = (X0 + X1) / 2, CX = -4.9, flat = { cast: false };
  const put = (o, x, y, z) => { o.position.set(x, y, z); g.add(o); return o; }, lit = [];
  const use = m => (lit.push(m), m), veil = o => use(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, ...o }));

  // floor: six long boards, grain along x. The texture covers half the plate and repeats twice
  const N = 6, boards = tex(4096, 1024, (c, w, h) => { const r = rng(11), bh = h / N, tone = ['#41566B', '#3D5267', '#465C72', '#3F5469', '#44596E', '#3B5065'];
    for (let b = 0; b < N; b++) { const y0 = b * bh, cut = (.12 + b * .37) % 1 * w; c.save(); c.beginPath(); c.rect(0, y0, w, bh); c.clip(); c.fillStyle = tone[b]; c.fillRect(0, y0, w, bh);
      c.fillStyle = b % 2 ? '#4C637A' : '#384C60'; c.globalAlpha = .35; c.fillRect(cut, y0, w * .42, bh); c.fillRect(cut - w, y0, w * .42, bh);
      for (let i = 0; i < 46; i++) { const y = y0 + r() * bh, a = 1 + r() * 5, p = r() * 6.28, f = 1 + (i % 3); c.strokeStyle = r() < .6 ? '#2C3D4E' : '#5D768E'; c.globalAlpha = .07 + r() * .17; c.lineWidth = 1 + r() * 3; c.beginPath(); for (let x = 0; x <= w; x += 64) c.lineTo(x, y + a * Math.sin(x / w * 6.2832 * f + p)); c.stroke(); }
      c.globalAlpha = .9; c.fillStyle = '#1F2C39'; for (const x of [cut, (cut + w * .42) % w]) c.fillRect(x, y0, 5, bh); c.fillRect(0, y0, w, 7); c.globalAlpha = .5; c.fillStyle = '#6C86A0'; c.fillRect(0, y0 + 7, w, 4); c.restore(); } });
  boards.wrapS = THREE.RepeatWrapping; boards.repeat.x = 2;
  const top = mesh(new THREE.PlaneGeometry(W, 10.4), use(mat.matte('#ffffff', { map: boards, roughness: .78 })), flat); top.rotation.x = -Math.PI / 2; put(top, MX, 0, .2);
  put(mesh(rbox(W, .5, .2, .06), use(mat.soft('#2E3F50')), flat), MX, -.25, 5.4);
  const edge = mesh(new THREE.BoxGeometry(W, .035, .035), use(mat.soft('#7E98B2')), flat); put(edge, MX, -.008, 5.485);

  // wall panel: one groove per repeat (1.31 units = 8 cm), darker toward the floor
  const H = 3.6, groove = tex(160, 512, (c, w, h) => { const G = c.createLinearGradient(0, 0, 0, h); G.addColorStop(0, '#2C4A68'); G.addColorStop(.6, '#27415C'); G.addColorStop(1, '#1D3247'); c.fillStyle = G; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(9,18,28,.75)'; c.fillRect(0, 0, 9, h); c.fillStyle = 'rgba(112,150,186,.45)'; c.fillRect(9, 0, 4, h); c.fillStyle = 'rgba(9,18,28,.22)'; c.fillRect(w - 14, 0, 14, h); });
  groove.wrapS = THREE.RepeatWrapping; groove.repeat.x = W / 1.31;
  put(mesh(new THREE.PlaneGeometry(W, H), use(mat.matte('#ffffff', { map: groove })), flat), MX, H / 2, -4);
  const railM = use(mat.soft('#3B5B7B')), skM = use(mat.soft('#34516E'));
  put(mesh(rbox(W, .26, .34, .06), railM, flat), MX, 3.67, -3.94); put(mesh(rbox(W, .1, .22, .03), railM, flat), MX, 3.47, -3.96);
  put(mesh(rbox(W, .78, .18, .05), skM, flat), MX, .39, -3.91);

  // corner: dark line, the back wall in shade beside it, and the side wall with its skirting turning toward us as far as z 2.2, short of the cord
  const grad = tex(256, 8, (c, w, h) => { const G = c.createLinearGradient(0, 0, w, 0); G.addColorStop(0, 'rgba(255,255,255,.55)'); G.addColorStop(.68, 'rgba(255,255,255,.62)'); G.addColorStop(.7, 'rgba(255,255,255,.55)'); G.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = G; c.fillRect(0, 0, w, h); });
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(5.9, 3.42), veil({ map: grad, color: '#0B1622' })); put(sh, CX - 4.1 + 2.95, 1.71, -3.79);
  put(mesh(new THREE.PlaneGeometry(.11, 3.42), use(new THREE.MeshBasicMaterial({ color: '#0C1723' })), flat), CX, 1.71, -3.78);
  const side = groove.clone(); side.repeat.x = 6.2 / 1.31; const sideM = use(mat.matte('#8FA3B8', { map: side })), Z1 = 2.2, SL = Z1 + 4, sz = Z1 - SL / 2;
  const sw = mesh(new THREE.PlaneGeometry(SL, H), sideM, flat); sw.rotation.y = Math.PI / 2; put(sw, CX, H / 2, sz);
  const along = (h, d, m, y) => { const o = mesh(rbox(SL, h, d, .05), m, flat); o.rotation.y = Math.PI / 2; put(o, CX, y, sz); }; along(.26, .24, railM, 3.67); along(.78, .18, skM, .39);
  put(mesh(new THREE.BoxGeometry(4.2, 3.8, .12), use(mat.matte('#22384F')), flat), CX - 2.1, 1.9, Z1 - .06);   // end of the side wall; the cord passes in front of it

  // haze over the rail: alpha .14 at the rail, 0 at px y 560 in CAM-ROOM
  const hazeM = veil({ color: '#1F3D5C', map: tex(8, 256, (c, w, h) => { const G = c.createLinearGradient(0, 0, 0, h); G.addColorStop(0, 'rgba(255,255,255,0)'); G.addColorStop(1, 'rgba(255,255,255,1)'); c.fillStyle = G; c.fillRect(0, 0, w, h); }) });
  const haze = new THREE.Mesh(new THREE.PlaneGeometry(W, 3.92), hazeM); put(haze, MX, 3.8 + 1.96, -3.9);

  // contact shade on the floor
  const lay = (o, x, y, z, order) => { o.rotation.x = -Math.PI / 2; o.renderOrder = order; return put(o, x, y, z); };
  lay(blob(7.6, 6.6), 0, .012, -.05, 1); const pipB = lay(blob(2.5, 1.9), -3.9, .014, 1, 1);
  const foot = new THREE.Mesh(new THREE.PlaneGeometry(W, 2.4), veil({ color: '#0B1622', map: tex(8, 128, (c, w, h) => { const G = c.createLinearGradient(0, 0, 0, h); G.addColorStop(0, 'rgba(255,255,255,.6)'); G.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = G; c.fillRect(0, 0, w, h); }) })); lay(foot, MX, .008, -2.62, 0);

  // morning: window light, two panes wide, leaning with the sun
  const patchM = new THREE.MeshBasicMaterial({ color: '#FFE2B0', transparent: true, depthWrite: false, map: tex(1024, 560, (c, w, h) => { c.filter = 'blur(9px)'; c.fillStyle = '#fff'; c.transform(1, 0, -.34, 1, h * .34, 0); const pw = (w - h * .34 - 40) / 2; for (const i of [0, 1]) for (const j of [0, 1]) c.fillRect(20 + i * pw + (i ? 11 : 0), 20 + j * (h / 2 - 10), pw - 14, h / 2 - 36); }) });
  const patch = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 3), patchM); lay(patch, 5.25, .018, 2.5, 2);

  const dim = dimmer(lit);
  /** night, haze, patch 0..1. pip {x,z,k}: contact shade that can follow Pip (k 0..1 strength) */
  g.set = keep({ night: 0, haze: 1, patch: 0, pip: { x: -3.9, z: 1, k: 1 } }, ({ night, haze: h, patch: p, pip }) => {
    dim(clamp(night)); hazeM.opacity = .14 * clamp(h); haze.visible = h > .001; patchM.opacity = .5 * clamp(p); patch.visible = p > .001;
    const { x = -3.9, z = 1, k = 1 } = pip; pipB.position.x = x; pipB.position.z = z; pipB.material.opacity = .85 * clamp(k); pipB.visible = k > .001;
  });
  g.set(); return g;
}
