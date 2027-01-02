/** Round magnifier without handle. ORIGIN = centre, faces +z. Ring inner radius 2.35, outer 2.6, 0.25 deep. The scene scales it (SCREEN size 0..5.6).
 *  set({disc 1, ring 1})  opacity of the #202020 disc and of the ring. Pure; a control that is left out keeps its value. */
const DEF = { disc: 1, ring: 1 };
export default function ({ THREE, kit, clamp }) {
  const g = new THREE.Group(), { mat, mesh, tex } = kit, st = { ...DEF };
  // opaque at 1, so that it writes depth and its colour is exactly the background
  const dm = new THREE.MeshBasicMaterial({ color: '#202020' }), disc = mesh(new THREE.CircleGeometry(2.4, 128), dm, { cast: false, receive: false }); disc.position.z = -.06; g.add(disc);
  const lathe = (p, m) => { const q = new THREE.LatheGeometry(p.map(a => new THREE.Vector2(...a)), 160); q.rotateX(Math.PI / 2); const o = mesh(q, m, { cast: false, receive: false }); g.add(o); return o; };
  const brush = tex(1024, 32, (c, w, h) => { c.fillStyle = '#d4d6d9'; c.fillRect(0, 0, w, h); for (let i = 0; i < 512; i++) { const s = 150 + (i * 7919 % 97); c.fillStyle = `rgba(${s},${s},${s + 4},.18)`; c.fillRect(i * 2, 0, 1 + i % 3, h); } });
  const steel = mat.brushed('#ffffff', { map: brush, roughness: .36 }), lip = mat.soft('#26323e');
  lathe([[2.38, -.125], [2.38, .09], [2.40, .115], [2.43, .125], [2.55, .125], [2.585, .11], [2.6, .07], [2.6, -.125], [2.38, -.125]], steel); lathe([[2.35, -.1], [2.35, .1], [2.365, .118], [2.39, .1], [2.39, -.1], [2.35, -.1]], lip);
  const sm = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tex(1024, 1024, (c, w) => { const m = w / 2, r = c.createRadialGradient(m, m, m * .80, m, m, m); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(.6, 'rgba(0,0,0,.20)'); r.addColorStop(1, 'rgba(0,0,0,.62)'); c.fillStyle = r; c.fillRect(0, 0, w, w); c.lineCap = 'round'; c.filter = 'blur(4px)'; c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 16; c.beginPath(); c.arc(m, m, m * .925, Math.PI * 1.12, Math.PI * 1.33); c.stroke(); c.beginPath(); c.arc(m, m, m * .925, Math.PI * 1.37, Math.PI * 1.395); c.stroke(); }) });
  const shade = new THREE.Mesh(new THREE.CircleGeometry(2.36, 128), sm); shade.position.z = .03; shade.renderOrder = 1; g.add(shade);
  const rings = g.children.slice(1, 3), fade = (m, k) => { const t = k < .999; if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; } m.opacity = k; };
  g.set = (o = {}) => { for (const k in DEF) if (o[k] !== undefined) st[k] = o[k]; const d = clamp(st.disc), r = clamp(st.ring); fade(dm, d); disc.visible = d > .002; fade(steel, r); fade(lip, r); rings.forEach(q => { q.visible = r > .002; }); sm.opacity = r; shade.visible = r > .002; };
  g.set(); return g;
}
