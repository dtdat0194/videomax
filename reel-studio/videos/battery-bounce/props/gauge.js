/** Charge gauge lying on its side, nub right. 3.4 x 1.7 x .3 including the nub. Origin: centre. Rotate +90 deg for nub up (fills from the bottom). */
export default function ({ THREE, kit, P, clamp, ease }) {
  const g = new THREE.Group(), q = new THREE.Group(), { mat, mesh, rbox } = kit; g.add(q);
  const W = 3.14, H = 1.7, T = .2, cx = -.13, white = mat.soft(P.white, { roughness: .4 });
  const rr = (s, w, h, r, cw) => { const x = w / 2 - r, y = h / 2 - r, A = Math.PI / 2; for (const [X, Y, i] of cw ? [[x, -y, 3], [-x, -y, 2], [-x, y, 1], [x, y, 0]] : [[x, y, 0], [-x, y, 1], [-x, -y, 2], [x, -y, 3]]) s.absarc(X, Y, r, cw ? (i + 1) * A : i * A, cw ? i * A : (i + 1) * A, !!cw); return s; };
  const b = .05, sh = rr(new THREE.Shape(), W - 2 * b, H - 2 * b, .4 - b); sh.holes.push(rr(new THREE.Path(), W - 2 * T + 2 * b, H - 2 * T + 2 * b, .2 + b, true));
  const fg = new THREE.ExtrudeGeometry(sh, { depth: .3 - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 5, curveSegments: 14 }); fg.translate(cx, 0, -.15 + b); q.add(mesh(fg, white));
  const nub = mesh(rbox(.3, .74, .3, .12), white); nub.position.x = 1.55; q.add(nub);
  const back = mesh(rbox(W - .2, H - .2, .06, .3), mat.matte('#17181B')); back.position.set(cx, 0, -.1); q.add(back);
  // fill: one rounded bar. A morph target slides its right half, so the corners stay round at every level
  const gap = .09, fw = W - 2 * T - 2 * gap, fh = H - 2 * T - 2 * gap, r = .13, min = 2 * r + .04, f = rbox(fw, fh, .2, r), p = f.attributes.position, d = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { if (p.getX(i) > 0) d[i * 3] = min - fw; p.setX(i, p.getX(i) + fw / 2); }
  f.morphAttributes.position = [new THREE.BufferAttribute(d, 3)]; f.morphTargetsRelative = true;
  const m = mat.soft(P.green, { emissive: new THREE.Color(P.green), emissiveIntensity: .28 }), fill = mesh(f, m); fill.frustumCulled = false; fill.position.set(cx - fw / 2, 0, .01); q.add(fill);
  const G = new THREE.Color(P.green), A = new THREE.Color(P.accent), R = new THREE.Color(P.red);
  /** pop: pass linear 0..1, the overshoot is inside. Scale and rotation of the group stay free for the scene */
  g.set = ({ level = 1, pop = 1 } = {}) => {
    level = clamp(level); q.visible = pop > .001; q.scale.setScalar(Math.max(.001, ease.back(clamp(pop))));
    const w = level * fw; fill.visible = level > .004; fill.morphTargetInfluences[0] = clamp((fw - w) / (fw - min)); fill.scale.x = Math.min(1, w / min);
    if (level > .2) m.color.lerpColors(A, G, clamp((level - .5) / .03)); else m.color.lerpColors(R, A, clamp((level - .17) / .03)); m.emissive.copy(m.color);
  };
  g.set(); return g;
}
