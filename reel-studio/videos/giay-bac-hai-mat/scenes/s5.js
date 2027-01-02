/** s5: close to the gap. Steel touches the two OUTER faces: mirror. The two INNER faces touch only each other: bumps, grey.
 *  Also exports the macro helpers that s6 and s7 use, so the three scenes cannot drift apart. */
export const BENCH_Y = -4.4, PASS = -2.2, OFF = .13, EDGE = 2.6, NOTE = 'Minh họa, không đúng tỉ lệ';
export const CAM = { MILL: { zoom: 1, tx: 0, ty: 0, rx: .24 }, IN: { zoom: 3.2, tx: 0, ty: -1.73, rx: .24 }, MID: { zoom: 3.2, tx: .95, ty: -1.73, rx: .24 }, OUT: { zoom: 3.2, tx: 2.6, ty: -1.73, rx: .24 }, ZERO: { zoom: 1, tx: 0, ty: 0, rx: 0 } };
/** s6 glides on along the sheet so that the roll leaves the frame and TỨ TUNG stands free; Pip and the border glide along. s7 starts here. */
export const SLIDE = .85, NOTE_LOW = -5.56; CAM.END = { ...CAM.OUT, tx: CAM.OUT.tx + SLIDE };
/** zoom on a log curve, target so that the picture glides to its new centre */
export const camMix = (a, b, k) => { const z = a.zoom * (b.zoom / a.zoom) ** k, w = a.zoom === b.zoom ? k : (1 / a.zoom - 1 / z) / (1 / a.zoom - 1 / b.zoom), m = (p, q, r) => p + (q - p) * r; return { zoom: z, tx: m(a.tx, b.tx, w), ty: m(a.ty, b.ty, w), rx: m(a.rx, b.rx, k) }; };
/** SCREEN(sx,sy,d) of the storyboard: a fixed place on screen under any camera */
export const onScreen = (o, C, sx, sy, d, size = 1, rz = 0) => { const f = (1 - d * C.zoom / 54.44) / C.zoom, c = Math.cos(C.rx), s = Math.sin(C.rx); o.position.set(C.tx + sx * f, C.ty + sy * f * c + d * s, -sy * f * s + d * c); o.scale.setScalar(size * f); o.rotation.set(-C.rx, 0, rz); };
/** PAIR: half height of the stack at world x, and the two shape functions for a sheet centred at px */
const H = x => x >= 0 ? .25 : Math.min(.31, .25 + 1.7 - Math.sqrt(Math.max(0, 2.89 - x * x)));
export const pairShape = px => ({ thick: x => H(px + x) - .01, lift: x => .01 + (H(px + x) - .01) / 2 - OFF });
export const lay = (A, B, px) => { A.position.set(px, PASS + OFF, 0); A.rotation.set(-Math.PI / 2, 0, 0); B.position.set(px, PASS - OFF, 0); B.rotation.set(Math.PI / 2, 0, 0); };
/** `sweep` value that puts the bright band at world x */
export const sweepAt = (x, px, w = 12, h = 3) => { const m = w / 2 + 1.2 + h * .17; return (x - px + m) / (2 * m); };

/** close views: the stage melts into the background below y 1600, where the app's buttons sit */
export const floor = S => { const { THREE, kit, style, root } = S, map = kit.tex(4, 256, g => { const d = g.createImageData(4, 256); for (let y = 0; y < 256; y++) { const k = Math.min(1, y / 41), a = 255 * k * k * (3 - 2 * k); for (let x = 0; x < 4; x++) d.data.set([255, 255, 255, a], (y * 4 + x) * 4); } g.putImageData(d, 0, 0); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(12, 4.4), new THREE.MeshBasicMaterial({ map, color: style.bg, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); m.renderOrder = 15; root.add(m);
  return (C, k) => { m.visible = k > .003; m.material.opacity = k; onScreen(m, C, 0, -7.95, 2.4); }; };

export default async function (S) {
  const { THREE, root, kit, P, cue, from, to, seg, pulse, keys, ease, drift, lerp, wobble } = S, lin = x => x;
  const A = await S.prop('foil'), B = await S.prop('foil'), bench = await S.prop('bench'), pip = kit.mascot(), note = kit.label(NOTE, { size: 46, bg: S.P.ink, pad: 18, radius: 34 });
  root.add(bench, A, B, pip, note); bench.position.y = BENCH_Y; note.renderOrder = 22;
  const tag = s => { const l = kit.label(s, { size: 44, color: P.white, bg: P.ink, pad: 16, radius: 30 }); l.renderOrder = 22; root.add(l); return l; }, outer = [tag('Mặt ngoài'), tag('Mặt ngoài')], inner = tag('Mặt trong');
  const poly = a => new THREE.ShapeGeometry(new THREE.Shape(a.map(p => new THREE.Vector2(...p)))), body = poly([[-.045, .44], [.045, .44], [.045, .15], [.12, .15], [0, 0], [-.12, .15], [-.045, .15]]), rim = poly([[-.07, .465], [.07, .465], [.07, .175], [.17, .175], [0, -.04], [-.17, .175], [-.07, .175]]);
  const arrows = [1, -1].map(s => { const g = new THREE.Group(), a = new THREE.Mesh(body, new THREE.MeshBasicMaterial({ color: kit.color(P.accent), side: 2 })), b = new THREE.Mesh(rim, new THREE.MeshBasicMaterial({ color: kit.color(P.ink), side: 2 })); b.position.z = -.004; g.add(a, b); g.scale.y = s; root.add(g); return g; });

  const melt = floor(S), outW = cue('l8', 'ngoài'), ap = cue('l8', 'áp'), gl = cue('l8', 'bóng_loáng'), nen = cue('l8', 'nên'), bong = cue('l8', 'bóng');
  const hai = cue('l9', 'hai'), trong = cue('l9', 'trong'), chi = cue('l9', 'chỉ'), ap2 = cue('l9', 'áp'), nhau = cue('l9', 'nhau'), the = cue('l9', 'thế'), mo = cue('l9', 'mờ');
  const pxAt = t => keys(t, [[from, -3], [nen, -3 + (nen - from), lin], [to, 0, lin]]);
  const camAt = t => t < nen - .2 ? camMix(CAM.MILL, CAM.IN, seg(t, from, from + .46)) : t < chi - .05 ? camMix(CAM.IN, CAM.OUT, seg(t, bong - .4, bong)) : t < the ? camMix(CAM.OUT, CAM.MID, seg(t, chi, chi + .35)) : camMix(CAM.MID, CAM.OUT, seg(t, the, mo - .04));

  return {
    update(t) {
      const px = pxAt(t), C = camAt(t), shape = pairShape(px), press = pulse(t, ap - .12, ap, ap + .12, ap + .4) + .8 * pulse(t, nhau - .14, nhau, nhau + .08, nhau + .3);
      bench.set({ steel: 1, rise: 1, gap: .5 - .02 * press, run: px + 30.9, flash: keys(t, [[gl - .08, 0], [gl + .04, 1, ease.out], [gl + .6, 0, ease.sine]]), contact: keys(t, [[from, 1], [from + .25, .15], [ap - .06, .15], [ap + .04, 1, ease.out], [hai, 1], [trong, 0], [to, 0]]), heat: 0, tagL: 0, tagR: 0, shake: 0, endDim: seg(t, from + .1, from + .35) * (1 - seg(t, the, mo - .04)) });
      // faces
      const gF = pulse(t, outW - .04, outW + .1, hai - .1, hai + .1) * (.8 + .2 * Math.cos((t - outW) * 9)), gB = pulse(t, trong - .05, trong + .1, the + .1, mo) * (.82 + .18 * Math.cos((t - trong) * 10));
      const s1 = t > bong - .1 && t < bong + .5 ? sweepAt(lerp(.6, 5, seg(t, bong - .1, bong + .5, ease.sine)), px) : 0, s2 = t > mo + .1 && t < to - .03 ? sweepAt(lerp(.7, 4.7, seg(t, mo + .1, to - .03, ease.sine)), px) : 0;
      const hills = keys(t, [[from, 1], [from + .4, .2], [nhau - .06, .2], [nhau + .22, 1.7, ease.back], [the + .1, 1.5], [to - .05, 1]]);
      const gone = t < mo - .1 ? null : lerp(6, EDGE - px, seg(t, mo - .1, mo + .14, ease.inOut));
      const both = { w: 12, h: 3, ...shape, fold: 0, raw: 0, done: -px, hills, glowF: gF, glowB: gB, sweep: s1 || s2 };
      A.set({ ...both, pipX: null, pipY: null, ghostFrom: gone, dashW: .03, ghostA: 1 }); B.set({ ...both, pipX: null, pipY: null, ghostFrom: null, dashW: .03, ghostA: 1 }); lay(A, B, px);
      arrows.forEach((a, i) => { const s = i ? -1 : 1, k = ease.back(seg(t, ap2 - .1, ap2 + .1, lin)) * (1 - seg(t, the - .02, the + .1, ease.in)), push = .1 * (1 - seg(t, ap2, nhau, ease.in)) + .03 * Math.sin((t - nhau) * 16) * seg(t, nhau, nhau + .1); a.visible = k > .01; a.position.set(.42, PASS + s * (.055 + push), 1.56); a.scale.set(k, s * k, 1); });
      melt(C, seg(t, from, from + .35)); onScreen(note, C, 0, -5.35, 2.6);
      const pop = (o, x, y, a, b) => { const k = ease.back(seg(t, a - .06, a + .14, lin)) * (1 - seg(t, b - .1, b, ease.in)); o.visible = k > .01; onScreen(o, C, x, y, 2.5, Math.max(k, .01)); };
      pop(outer[0], 3.75, -1.55 + .03 * drift(t, 1, .9), outW, nen - .1); pop(outer[1], 3.75, -4.35 + .03 * drift(t, 2, .9), outW, nen - .1); pop(inner, 3.85, -2.98 + .03 * drift(t, 4, .9), trong, the + .1);
      // Pip keeps its size on screen; once it has arrived it treads on the moving sheet
      const ride = Math.min(1, (t - from) / (nen - from)), fall = seg(t, mo - .04, mo + .14, ease.in), e = pulse(t, from, from + .2, to - .2, to - .04), tread = t > nen && t < chi ? 5 * (t - nen) / (chi - nen) : t > the && t < mo - .05 ? (t - the) / (mo - .05 - the) * 2 : null;
      const see = pulse(t, bong, bong + .15, hai - .1, hai + .05), peer = pulse(t, hai, hai + .15, mo - .2, mo - .05), air = pulse(t, mo - .06, mo + .02, mo + .1, mo + .2), sq = .28 * pulse(t, mo + .12, mo + .17, mo + .18, mo + .36) + .03 * wobble(t, bong, 3, 4);
      pip.pose({ x: lerp(2.3, 3.95, ride), y: lerp(-1.95, -2.21, fall), z: 0, s: .8 / C.zoom, turn: -.3 - .25 * see - .2 * peer, lean: e * (.18 * see + .3 * peer + .03 * drift(t, 3, .8)), squash: sq * e, armL: lerp(.3, .12, seg(t, from, nen)) + .5 * air + .22 * see + .1 * peer, armR: lerp(.3, .12, seg(t, from, nen)) + .5 * air + .22 * see,
        eyes: t < nen ? 'happy' : t < bong + .05 ? 'open' : t < hai ? 'happy' : t < mo ? 'open' : t < mo + .3 ? 'wide' : 'open', walk: tread, sway: e * (.5 * air + .1 * Math.sin(t * 7)) });
    },
    camera(t, cam) { Object.assign(cam, camAt(t)); },
  };
}
