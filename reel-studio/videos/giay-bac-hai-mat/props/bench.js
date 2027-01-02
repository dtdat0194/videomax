/** THE STAGE: kitchen table that becomes a steel bench, with two polished rolls that come up through a slot.
 *  Plate 10.6 wide, 5 deep, 0.9 thick. ORIGIN = centre of the TOP face (stage: 0,-4.4,0). Pass line = local y 2.2, roll gap at local x 0, rolls r 1.7, z -1.4..1.4.
 *  set({steel, rise, gap, run, flash, contact, heat, tagL, tagR, shake}): a control that is left out keeps its value (as in the other props), so pass every control you ever change, in every update: then a frame depends only on these arguments.
 *  endDim 0..1 (extra, default 0): shades the face of the upper roll behind a caption; its rim near the gap stays bright.
 *  rise may overshoot (1.05). flash: a number, or [upper, lower]. shake (extra): shifts both rolls up/down in units. */
const W = 10.6, D = 5, T = .9, R = 1.7, PASS = 2.2, DROP = 6.4, TAU = Math.PI * 2;
export default function ({ THREE, kit, P, rng, clamp, lerp }) {
  const g = new THREE.Group(), { mat, mesh, label, tex } = kit, rnd = rng(77), ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
  const basic = (color, o) => new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, ...o });

  // ---------- plate: one body, two looks, split at uW
  const wood = tex(1100, 560, (c, w, h) => {
    c.fillStyle = '#B98552'; c.fillRect(0, 0, w, h); const boards = [0, 138, 284, 420, 560];
    for (let b = 0; b < 4; b++) { const y0 = boards[b], y1 = boards[b + 1]; c.save(); c.beginPath(); c.rect(0, y0, w, y1 - y0); c.clip(); c.fillStyle = ['rgba(255,214,160,.12)', 'rgba(70,34,8,.10)', 'rgba(255,214,160,.05)', 'rgba(70,34,8,.05)'][b]; c.fillRect(0, y0, w, h);
      const ph = rnd() * 9, kx = 200 + rnd() * 700, ky = (y0 + y1) / 2;
      for (let i = 0; i < 24; i++) { const y = y0 + (i + rnd() * .7) * (y1 - y0) / 24; c.strokeStyle = `rgba(92,52,20,${.10 + rnd() * .20})`; c.lineWidth = .8 + rnd() * 1.8; c.beginPath(); for (let x = 0; x <= w; x += 20) { const e = Math.exp(-(((x - kx) / 150) ** 2)) * 14 * Math.sign(y - ky); c.lineTo(x, y + 4 * Math.sin(x * .006 + ph + y * .02) + e); } c.stroke(); }
      c.restore(); c.fillStyle = 'rgba(66,34,12,.75)'; c.fillRect(0, y1 - 1.5, w, 2.5); }
  });
  const brush = tex(1024, 512, (c, w, h) => { c.fillStyle = '#8E97A3'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { const l = 120 + rnd() * 700; c.fillStyle = rnd() < .5 ? `rgba(255,255,255,${rnd() * .10})` : `rgba(20,26,34,${rnd() * .12})`; c.fillRect(rnd() * (w + l) - l, rnd() * h, l, 1 + rnd()); } });
  const U = { uW: { value: -9 }, uLn: { value: 0 }, uOpen: { value: 0 }, uWood: { value: wood }, uSteel: { value: brush } };
  const plateM = new THREE.MeshPhysicalMaterial({ roughness: 1, metalness: 1, envMapIntensity: 1.25 });
  plateM.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = 'varying vec3 vB,vBn;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=position;vBn=normal;');
    s.fragmentShader = 'varying vec3 vB,vBn;uniform float uW,uLn,uOpen;uniform sampler2D uWood,uSteel;\n' + s.fragmentShader
      .replace('#include <map_fragment>', `float fw=fwidth(vB.x),st=1.-smoothstep(uW-fw,uW+fw,vB.x);vec3 an=abs(vBn);float up=step(.6,an.y),sd=step(.75,an.x);
        vec2 q=up>.5?vec2(vB.x/11.+.5,.5-vB.z/5.6):(sd>.5?vec2(vB.z/11.+.5,.35+vB.y/5.6):vec2(vB.x/11.+.5,.47+vB.y/7.));
        vec3 wd=texture2D(uWood,q).rgb*(up>.5?1.:1.16),sl=texture2D(uSteel,q*vec2(1.,1.6)).rgb*(up>.5?vec3(.92,.88,.84):vec3(1.12));
        vec2 sa=vec2(1.8*uOpen,1.53*min(1.,uOpen*1.5));float slot=up*step(-.1,vB.y)*step(abs(vB.x),sa.x)*step(abs(vB.z),sa.y);
        diffuseColor.rgb=mix(mix(wd,sl,st),vec3(.006,.007,.009),slot);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(.58,.40,st),.9,slot);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mix(mix(0.,up>.5?.30:.72,st),0.,slot);')
      .replace('#include <emissivemap_fragment>', 'float ld=(vB.x-uW);totalEmissiveRadiance+=uLn*vec3(1.,.95,.86)*(2.6*exp(-ld*ld*700.)+.5*exp(-ld*ld*14.));'); };
  plateM.customProgramCacheKey = () => 'giay-bench-plate';
  { const s = new THREE.Shape(), r = .22, X = W / 2 - r, Z = D / 2 - r, H = Math.PI / 2, b = .08; s.absarc(X, Z, r, 0, H); s.absarc(-X, Z, r, H, 2 * H); s.absarc(-X, -Z, r, 2 * H, 3 * H); s.absarc(X, -Z, r, 3 * H, 4 * H);
    const e = new THREE.ExtrudeGeometry(s, { depth: T - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 5, curveSegments: 12 }); e.rotateX(-Math.PI / 2); e.translate(0, -T + b, 0); g.add(mesh(e, plateM)); }
  // bolts: pop up as the line passes
  const BX = []; for (let i = 0; i < 14; i++) BX.push(-4.94 + i * .76); const bolts = new THREE.InstancedMesh(new THREE.SphereGeometry(.072, 16, 8, 0, TAU, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, .6), mat.metal('#C3CAD4', { roughness: .3 }), 28), seats = new THREE.InstancedMesh(new THREE.CircleGeometry(.105, 20), basic('#20252c', { opacity: .55 }), 28), M4 = new THREE.Matrix4();
  bolts.frustumCulled = seats.frustumCulled = false; g.add(seats, bolts);

  // ---------- rolls. Everything that rises is cut off just under the plate top.
  const plane = new THREE.Plane(), up0 = new THREE.Plane(new THREE.Vector3(0, 1, 0), .05), cut = m => { m.clippingPlanes = [plane]; return m; }, seen = o => { o.onBeforeRender = () => plane.copy(up0).applyMatrix4(g.matrixWorld); return o; };
  const streaks = tex(2048, 8, (c, w, h) => { c.fillStyle = '#B4BCC7'; c.fillRect(0, 0, w, h); let x = 0, i = 0; while (x < w) { const a = 26 + rnd() * 95; c.fillStyle = ['#FFFFFF', '#59616D', '#C6CDD6', '#3C434D', '#EDF1F5', '#929BA8'][i++ % 6]; c.fillRect(x, 0, Math.min(a, w - x), h); x += a; } });
  const sheen = tex(1024, 4, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, 0), L = [[0, 70], [.05, 205], [.085, 250], [.12, 190], [.19, 84], [.27, 62], [.33, 128], [.365, 188], [.40, 120], [.47, 66], [.55, 92], [.585, 232], [.62, 255], [.66, 180], [.74, 74], [.82, 60], [.865, 160], [.89, 176], [.92, 112], [1, 70]]; for (const [p, v] of L) gr.addColorStop(p, `rgb(${v * .95 | 0},${v * .98 | 0},${v})`); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const turnG = pts => { const o = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 128); o.rotateX(Math.PI / 2); return o; };
  const mantleM = cut(mat.metal('#F6F3EC', { map: streaks, roughness: .12, metalness: .9, envMapIntensity: 1.25, emissive: '#fff', emissiveMap: streaks, emissiveIntensity: .24 }));
  const endM = cut(mat.metal('#E3E8EE', { map: sheen, roughness: .2, envMapIntensity: 1.3, emissive: '#fff', emissiveMap: sheen, emissiveIntensity: .42, side: THREE.DoubleSide })), webM = cut(mat.metal('#A9B0BA', { map: sheen, roughness: .34, envMapIntensity: 1.1, emissive: '#fff', emissiveMap: sheen, emissiveIntensity: .13, side: THREE.DoubleSide }));
  const darkM = cut(mat.metal('#4A515C', { roughness: .34, side: THREE.DoubleSide })), holeM = cut(mat.matte('#15181d')), dotM = cut(mat.glow('#FF8A2A', 1.15)), rearM = cut(mat.brushed('#59616D', { roughness: .5 }));
  const streakRing = tex(1024, 4, (c, w, h) => { c.clearRect(0, 0, w, h); for (const [p, l] of [[0, .20], [.5, .14]]) { const gr = c.createLinearGradient(p * w, 0, (p + l) * w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.85, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(p * w, 0, l * w, h); } });
  const band = (r0, r1, m) => { const q = new THREE.RingGeometry(r0, r1, 128, 1), u = q.attributes.uv, p = q.attributes.position; for (let i = 0; i < u.count; i++) { const col = i % 129; u.setXY(i, col / 128, Math.hypot(p.getX(i), p.getY(i)) > (r0 + r1) / 2 ? 1 : 0); } const o = new THREE.Mesh(q, m); o.renderOrder = 6; return o; };
  const soft = tex(4, 64, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const rolls = [1, -1].map(s => {
    const o = new THREE.Group(), spin = new THREE.Group(), add = (p, q, m, sh = true) => { const e = seen(mesh(q, m, { cast: sh, receive: true })); p.add(e); return e; }; g.add(o); o.add(spin);
    add(spin, turnG([[1.66, -1.39], [1.7, -1.34], [1.7, 1.34]]), mantleM);
    add(o, turnG([[1.7, 1.34], [1.695, 1.365], [1.675, 1.39], [1.65, 1.4], [1.28, 1.4], [1.255, 1.385], [1.25, 1.33]]), endM, false);   // polished land, stays still under the light: it is round, only marks turn
    add(o, turnG([[1.25, 1.33], [.72, 1.33]]), webM, false); add(o, turnG([[.72, 1.33], [.7, 1.42], [.67, 1.44], [.5, 1.44]]), endM, false);
    add(spin, turnG([[.5, 1.44], [.48, 1.56], [.44, 1.6], [.16, 1.6], [.12, 1.55], [0, 1.55]]), darkM, false);
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + .35, b = add(spin, new THREE.CircleGeometry(.095, 24), holeM, false); b.position.set(Math.cos(a) * .985, Math.sin(a) * .985, 1.336); }
    const key = add(spin, new THREE.BoxGeometry(.1, .3, .03), holeM, false); key.position.set(0, .29, 1.6);
    const seat = add(spin, new THREE.CircleGeometry(.155, 32), holeM, false); seat.position.set(0, s * 1.46, 1.404); const dot = add(spin, new THREE.CircleGeometry(.125, 32), dotM, false); dot.position.set(0, s * 1.46, 1.41);
    const fl = [band(1.60, 1.715, basic('#fff', { clippingPlanes: [plane] })), band(1.56, 1.75, basic('#fff', { map: streakRing, clippingPlanes: [plane] })), band(1.42, 1.96, basic('#FFE9C4', { map: soft, clippingPlanes: [plane] }))]; fl.forEach((m, i) => { m.position.z = 1.43 + i * .006; seen(m); o.add(m); }); fl[0].material.color.multiplyScalar(1.3); fl[1].material.color.multiplyScalar(2.4);
    // rear bearing: carries the roll, hidden behind it from the front
    const ax = add(o, new THREE.CylinderGeometry(.42, .42, .5, 32).rotateX(Math.PI / 2), darkM); ax.position.z = -1.6; const box = add(o, kit.rbox(1.5, 1.3, .5, .1), rearM); box.position.z = -2.0;
    // touch line: from x -0.3 to 0 along the arc, on the front edge and across the roll
    const cs = [], N = 8; for (let i = 0; i <= N; i++) { const x = -.3 + .3 * i / N; cs.push(new THREE.Vector3(x, -s * Math.sqrt(R * R - x * x), 1.535)); }
    const crv = new THREE.CatmullRomCurve3(cs), line = new THREE.Mesh(new THREE.TubeGeometry(crv, 12, .022, 8), basic('#FFF3DA')); line.material.color.multiplyScalar(2); line.renderOrder = 8;
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(.62, .26), basic('#FFD28A', { map: tex(128, 64, (c, w, h) => { c.setTransform(1, 0, 0, .5, 0, 0); const r = c.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,.8)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 128, 128); }) })); halo.position.set(-.15, -s * 1.695, 1.545); halo.renderOrder = 7; o.add(halo, line);
    return { o, spin, fl, line, halo, s };
  });
  // endDim: a soft shadow on the face of the upper roll, so that a caption in front of it stays readable. Strong in the middle and above, gone near the gap.
  const dimT = tex(8, 256, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); [[0, .8], [.2, .9], [.62, .9], [.86, .12], [1, 0]].forEach(([p, a]) => q.addColorStop(p, `rgba(16,18,21,${a})`)); c.fillStyle = q; c.fillRect(0, 0, w, h); });
  const dimD = new THREE.Mesh(new THREE.CircleGeometry(1.7, 96), basic('#fff', { map: dimT, depthTest: false })); dimD.position.z = 1.41; dimD.renderOrder = 5; rolls[0].o.add(dimD);
  // slot frame
  const lipS = new THREE.Shape([[-1.92, -1.66], [1.92, -1.66], [1.92, 1.66], [-1.92, 1.66]].map(p => new THREE.Vector2(...p))); lipS.holes.push(new THREE.Path([[-1.79, -1.52], [-1.79, 1.52], [1.79, 1.52], [1.79, -1.52]].map(p => new THREE.Vector2(...p))));
  const lip = mesh(new THREE.ExtrudeGeometry(lipS, { depth: .05, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelSegments: 2 }).rotateX(-Math.PI / 2), mat.metal('#B9BBBE', { roughness: .42, metalness: .6 })); g.add(lip);

  // ---------- heat and tags
  const strip = new THREE.Mesh(new THREE.CapsuleGeometry(.05, W - .7, 6, 12).rotateZ(Math.PI / 2), basic('#FF8A3C')); strip.position.set(0, -.045, D / 2 + .005); strip.renderOrder = 9; g.add(strip);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(W - .2, .62), basic('#FF8A3C', { map: soft })); glow.position.set(0, -.06, D / 2 + .03); glow.renderOrder = 8; g.add(glow);
  const warm = new THREE.Mesh(new THREE.PlaneGeometry(W - .4, D - .3), basic('#FF7A2C', { map: tex(64, 64, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,.75)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }) })); warm.rotation.x = -Math.PI / 2; warm.position.y = .006; warm.renderOrder = 1; g.add(warm);
  const lamps = [-2.8, 2.8].map(x => { const l = new THREE.PointLight('#FF8A3C', 0, 9, 1.6); l.position.set(x, 1.5, 3.4); g.add(l); return l; });
  const tags = [['Bóng vào trong', -2.8], ['Mờ vào trong', 2.8]].map(([s, x]) => { const t = label(s, { size: 46, weight: 700, color: P.white, bg: P.ink, pad: 18, radius: 34 }); t.position.set(x, -.45, D / 2 + .06); g.add(t); return t; });

  const DEF = { steel: 0, rise: 0, gap: .5, run: 0, flash: 0, contact: 0, heat: 0, tagL: 0, tagR: 0, shake: 0, endDim: 0 };
  const st = { ...DEF };
  g.set = (a = {}) => {
    const { steel, rise, gap, run, flash, contact, heat, tagL, tagR, shake, endDim } = Object.assign(st, a);
    const w = lerp(-W / 2 - .5, W / 2 + .5, clamp(steel)); U.uW.value = steel <= 0 ? -99 : steel >= 1 ? 99 : w; U.uLn.value = ss(0, .05, steel) * (1 - ss(.95, 1, steel));
    BX.forEach((x, i) => { const k = steel >= 1 ? 1 : steel <= 0 ? 0 : clamp((w - x) / .3), p = k * (1 + .5 * (1 - k)); [-.17, -.73].forEach((y, j) => { const n = i * 2 + j; M4.makeScale(Math.max(p, 1e-4), Math.max(p, 1e-4), Math.max(p, 1e-4)).setPosition(x, y, D / 2); bolts.setMatrixAt(n, M4); M4.setPosition(x, y, D / 2 + .004); seats.setMatrixAt(n, M4); }); }); bolts.instanceMatrix.needsUpdate = seats.instanceMatrix.needsUpdate = true; bolts.visible = seats.visible = steel > 0;
    const open = ss(0, .12, rise), on = rise > .001; U.uOpen.value = open; lip.visible = on; lip.scale.set(Math.max(.01, open), Math.max(.01, open), Math.max(.01, Math.min(1, open * 1.5)));
    rolls.forEach(({ o, spin, fl, line, halo, s }, i) => {
      o.visible = on; o.position.y = PASS + s * (R + gap / 2) - (1 - rise) * DROP + shake; spin.rotation.z = s * run / R;
      const f = Math.max(0, Array.isArray(flash) ? flash[i] : flash); fl.forEach((m, j) => { m.visible = f > .004; m.material.opacity = clamp(f * [.75, 1, .42][j]); }); fl[1].rotation.z = s * (1 - f) * TAU * .8 + 1;
      line.visible = halo.visible = contact > .004 && rise > .9; line.material.opacity = clamp(contact * 1.4); halo.material.opacity = clamp(contact) * .8;
    });
    dimD.visible = endDim > .004; dimD.material.opacity = clamp(endDim);
    const h = clamp(heat); strip.visible = glow.visible = warm.visible = h > .003; strip.material.opacity = h; strip.material.color.set('#FF8A3C').multiplyScalar(1 + .25 * h); glow.material.opacity = .6 * h; warm.material.opacity = .4 * h; lamps.forEach(l => { l.intensity = 2 * Math.max(0, heat); });
    [tagL, tagR].forEach((v, i) => { const t = tags[i]; t.visible = v > .004; t.material.opacity = clamp(v); t.scale.setScalar(.86 + .14 * v); });
  };
  g.set(); return g;
}
