import { looks, GLSL } from './foil.js';
/** Roll of kitchen foil on a wooden holder. 1 unit = 100 px. ORIGIN = centre of the cylinder (axis x), posts stand on local y -4.95. Top of the cylinder at y .62.
 *  set({spin, rise}): spin in radians about x, sheet pulled down by d = d/.62. rise 1 in place, 0 = 7 lower. The hanging sheet is the `foil` prop. */
const R = .62, LEN = 6.2, TAU = Math.PI * 2;
export default function ({ THREE, kit, rng }) {
  const g = new THREE.Group(), all = new THREE.Group(), turn = new THREE.Group(), { mat, mesh } = kit, L = looks(kit, rng), q = rng(21); g.add(all); all.add(turn);
  // mirror bands run along x and stay where they are, like real reflections; creases and the loose end turn with the roll
  const U = { tBand: { value: L.band }, uSpin: { value: 0 } }, m = new THREE.MeshPhysicalMaterial({ color: '#fff', roughness: .07, metalness: 1, normalMap: L.normal, normalScale: new THREE.Vector2(.9, .9) });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = 'varying vec3 vO;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;');
    s.fragmentShader = 'varying vec3 vO;uniform sampler2D tBand;uniform float uSpin;' + GLSL + '\n' + s.fragmentShader
      .replace('#include <color_fragment>', `vec3 cn=texture2D(normalMap,vNormalMapUv).xyz*2.-1.;float an=atan(vO.z,vO.y)+uSpin;vec3 band=textureGrad(tBand,vec2(an/${TAU.toFixed(5)}*2.+.76+cn.y*.08+cn.x*.05,.5),vec2(.002,0.),vec2(.002,0.)).rgb;diffuseColor.rgb=cShiny*band;`)
      .replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\nradiance=mix(vec3(dot(radiance,vec3(.3,.5,.2))),radiance,.22)*1.6;')
      .replace('#include <opaque_fragment>', `outgoingLight+=band*.25;{float e=${(LEN / 2).toFixed(2)}-abs(vO.x);outgoingLight=mix(outgoingLight,vec3(1.2),1.-smoothstep(.02,.035,e));}\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'foilroll';
  const cyl = new THREE.CylinderGeometry(R, R, LEN, 96, 1, true), uv = cyl.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * TAU * R / 6.2 * 1.0, uv.getY(i)); cyl.rotateZ(-Math.PI / 2); turn.add(mesh(cyl, m));
  const end = kit.tex(512, 512, (c, W) => { const o = W / 2, k = o / R; c.fillStyle = '#8f969f'; c.fillRect(0, 0, W, W); c.lineWidth = 2; for (let a = 0; a < 15 * TAU; a += .05) { const r = .24 + (R - .24) * a / (15 * TAU), r2 = .24 + (R - .24) * (a + .06) / (15 * TAU), v = 150 + 90 * Math.sin(a * 2 + 1) * Math.sin(a * .31); c.strokeStyle = `rgb(${v},${v + 4},${v + 9})`; c.lineWidth = 3.2; c.beginPath(); c.moveTo(o + Math.cos(a) * r * k, o + Math.sin(a) * r * k); c.lineTo(o + Math.cos(a + .06) * r2 * k, o + Math.sin(a + .06) * r2 * k); c.stroke(); } });
  const card = mat.matte('#B58A5A'), steel = mat.metal('#d5dae0'), wood = mat.soft('#fff', { map: kit.tex(128, 1024, (c, W, H) => { c.fillStyle = '#B9834F'; c.fillRect(0, 0, W, H); for (let i = 0; i < 46; i++) { const x = q() * W, a = q(); c.strokeStyle = a < .5 ? `rgba(120,74,36,${.10 + q() * .22})` : `rgba(235,190,135,${.08 + q() * .16})`; c.lineWidth = 1 + q() * 4; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + 8 * q(), H * .3, x - 9 * q(), H * .7, x + 5 * q(), H); c.stroke(); } c.strokeStyle = 'rgba(96,56,26,.5)'; c.lineWidth = 3; for (const r of [6, 13, 21]) { c.beginPath(); c.ellipse(78, 640, r * .55, r, .1, 0, 7); c.stroke(); } }) });
  for (const s of [-1, 1]) {
    const f = mesh(new THREE.RingGeometry(.24, R, 64), mat.brushed('#fff', { map: end, roughness: .5, metalness: .35 })); f.rotation.y = s * Math.PI / 2; f.position.x = s * LEN / 2; turn.add(f);
    const core = mesh(new THREE.CylinderGeometry(.24, .24, .17, 40, 1, true), card), mouth = mesh(new THREE.RingGeometry(.17, .24, 40), card), hole = mesh(new THREE.CircleGeometry(.18, 32), mat.matte('#2b2119')); core.rotation.z = Math.PI / 2; core.position.x = s * (LEN / 2 + .065); mouth.rotation.y = hole.rotation.y = s * Math.PI / 2; mouth.position.x = s * (LEN / 2 + .15); hole.position.x = s * (LEN / 2 + .1); turn.add(core, mouth, hole);
    const geo = kit.rbox(.34, 5.3, .5, .07), p = geo.attributes.position, t = geo.attributes.uv; for (let i = 0; i < p.count; i++) t.setXY(i, p.getX(i) + p.getZ(i) * .8 + .5 + s * .1, p.getY(i) / 5.3 + .5);
    const post = mesh(geo, wood); post.position.set(s * 3.75, -2.3, 0); const cap = mesh(new THREE.SphereGeometry(.15, 24, 16), wood); cap.scale.y = .6; cap.position.set(s * 3.75, .36, 0);
    const nut = mesh(new THREE.CylinderGeometry(.15, .15, .08, 6), steel), peg = mesh(new THREE.SphereGeometry(.09, 20, 12), steel); nut.rotation.x = Math.PI / 2; nut.position.set(s * 3.75, 0, .28); peg.position.set(s * 3.75, 0, .31); all.add(post, cap, nut, peg);
  }
  const axle = mesh(new THREE.CylinderGeometry(.075, .075, 7.3, 20), steel); axle.rotation.z = Math.PI / 2; all.add(axle);
  // nothing of the prop shows below the table top (world y -4.4), also under the front edge of the plate
  const clip = [new THREE.Plane(new THREE.Vector3(0, 1, 0), 4.42)]; all.traverse(o => { if (o.material) { o.material.clippingPlanes = clip; o.material.clipShadows = true; } });
  const st = { spin: 0, rise: 1 };
  g.set = (o = {}) => { Object.assign(st, o); turn.rotation.x = st.spin; U.uSpin.value = st.spin; all.position.y = -7 * (1 - st.rise); all.visible = st.rise > .001; };
  g.set(); return g;
}
