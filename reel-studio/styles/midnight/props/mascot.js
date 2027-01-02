/** Pip: a yellow gumdrop with a sprout antenna. Our own character: round where the reference mascot is square. About 2.2 units tall at s=1. */
export default function ({ THREE, P, mat, mesh }) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const skin = mat.soft(P.accent), dark = mat.plastic('#1c1a17'), limb = mat.soft('#E8A21F');
  const pts = []; for (let i = 0; i <= 40; i++) { const k = i / 40, y = k * 1.75, r = .88 * Math.pow(Math.sin(Math.PI * Math.min(1, .2 + k * .8)), .62) * (1 - .12 * k); pts.push(new THREE.Vector2(i === 40 ? 0 : Math.max(0, r), y)); } pts.unshift(new THREE.Vector2(0, 0));
  const b = mesh(new THREE.LatheGeometry(pts, 48), skin); b.scale.z = .82; body.add(b);
  const stalk = new THREE.Group(); stalk.position.y = 1.68; const st = mesh(new THREE.CapsuleGeometry(.045, .3, 4, 10), limb); st.position.y = .17; const ball = mesh(new THREE.SphereGeometry(.15, 20, 14), mat.soft(P.red)); ball.position.y = .42; stalk.add(st, ball); body.add(stalk);
  const eye = x => { const e = new THREE.Group(); e.position.set(x, 1.0, .66); e.rotation.y = x * .5;
    const open = mesh(new THREE.CapsuleGeometry(.085, .15, 6, 14), dark, { cast: false }); const spark = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 8), mat.glow('#fff', 1.2)); spark.position.set(.03, .07, .075); open.add(spark);
    const arc = (a, r = .13) => { const m = mesh(new THREE.TorusGeometry(r, .035, 8, 18, a), dark, { cast: false }); m.position.z = .05; return m; };
    const happy = arc(Math.PI), shut = mesh(new THREE.CapsuleGeometry(.032, .2, 4, 8), dark, { cast: false }); happy.position.y = -.05; shut.rotation.z = Math.PI / 2; shut.position.z = .05;
    const sq = new THREE.Group(); for (const s of [1, -1]) { const l = mesh(new THREE.CapsuleGeometry(.032, .17, 4, 8), dark, { cast: false }); l.position.set(0, s * .055, .05); l.rotation.z = (x < 0 ? 1 : -1) * s * (Math.PI / 2 - .5) * -1; sq.add(l); }
    const wide = mesh(new THREE.SphereGeometry(.14, 18, 14), dark, { cast: false }); wide.scale.z = .5; const sp2 = spark.clone(); sp2.position.set(.045, .05, .12); wide.add(sp2);
    e.add(open, happy, shut, sq, wide); e.userData = { open, happy, shut, effort: sq, wide }; body.add(e); return e; };
  const eyes = [eye(-.3), eye(.3)];
  const arm = s => { const p = new THREE.Group(); p.position.set(s * .76, .72, .1); const m = mesh(new THREE.CapsuleGeometry(.115, .34, 6, 12), limb); m.position.y = -.25; p.add(m); const hand = new THREE.Object3D(); hand.position.y = -.5; p.add(hand); p.userData.hand = hand; body.add(p); return p; };
  const arms = [arm(-1), arm(1)];
  const legs = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * .34, .46, .02); const m = mesh(new THREE.CapsuleGeometry(.13, .2, 6, 12), limb); m.position.y = -.25; p.add(m); g.add(p); return p; });
  /** x,y = feet position. arm: 0 hangs, 1 straight up, .5 sideways. eyes: open happy shut effort wide. squash >0 flattens. walk: phase in steps */
  g.pose = ({ x = 0, y = 0, z = 0, s = 1, rot = 0, turn = 0, lean = 0, squash = 0, armL = .12, armR = .12, eyes: st = 'open', walk = null, sway = 0 } = {}) => {
    g.position.set(x, y, z); g.rotation.set(0, turn, rot); g.scale.setScalar(s); body.position.y = .38 * (1 - squash * .5) + (walk === null ? 0 : Math.abs(Math.sin(walk * Math.PI)) * .1);
    body.scale.set(1 + squash * .5, 1 - squash, 1 + squash * .5); body.rotation.z = lean;
    arms[0].rotation.z = -armL * Math.PI; arms[1].rotation.z = armR * Math.PI; stalk.rotation.z = sway - lean * .8;
    legs.forEach((l, i) => { l.rotation.x = walk === null ? 0 : Math.sin(walk * Math.PI + i * Math.PI) * .7; l.scale.y = 1 - squash * .5; });
    for (const e of eyes) for (const k in e.userData) e.userData[k].visible = k === st;
  };
  g.hands = arms.map(a => a.userData.hand); g.pose(); return g;
}
