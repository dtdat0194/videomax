// s5: the dial jumps to the front. Air stays at 37, the blue Glass needle slips past the 32 mark.
import { CAM_OPEN, DIAL_POST, DIAL_BIG, ROW, ROW_DIAL } from '../props/poses.js';
import { setup, pill, setCam, idle, blink, lag, run, hop, mixCam } from './s1.js';
import { AIRC, GLSC } from './s4.js';
const R10 = Math.PI / 18;

export default async function (S) {
  const { THREE, kit, cue, from, to, seg, pulse, keys, ease, lerp, clamp, wobble } = S, { back, out, sine } = ease, st = await setup(S), TAU = Math.PI * 2;
  const n37 = cue('l9', 'thirty-seven'), fah = cue('l9', 'Fahrenheit'), glass = cue('l9', 'glass'), slip = cue('l9', 'slip'), below = cue('l9', 'below'), n32 = cue('l9', 'thirty-two');
  const LANDED = from + .35, OFF = n32 + .5, BACK = OFF + .26;
  const ex = pill(S, 'Example', [-2.3, -3.35, 2.9], { size: 40 }), a37 = pill(S, 'Air\n37 °F / 3 °C', [-.31, .34, 2.9], { size: 38, border: AIRC }), t32 = pill(S, '32 °F / 0 °C', [-4.95, -.3, 2.9], { size: 36 }), gl = pill(S, 'Glass', [-2.3, .9, 2.95], { size: 44, border: GLSC });
  const gt = kit.tex(128, 128, c => { const r = c.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 128, 128); });
  const spark = new THREE.Mesh(new THREE.PlaneGeometry(.42, .42), new THREE.MeshBasicMaterial({ map: gt, color: '#4FC3FF', transparent: true, depthWrite: false })); spark.renderOrder = 4; st.street.dial.add(spark);
  const DR = ROW_DIAL.map((D, i) => (i > 1 ? { ...D, x: D.x - .27 } : D));   // the three on the right a little closer, or the frame cuts P5
  const SC = [4, 3, 2, 5, 1], ARMS = [1, 2, 3, 4, 5];
  return {
    update(t) {
      const k = t < BACK - .3 ? seg(t, from + .02, LANDED, ease.inOut) : 1 - seg(t, OFF, BACK, ease.inOut), m = mixCam(DIAL_POST, DIAL_BIG, k), arc = Math.sin(Math.PI * k);
      const F = keys(t, [[slip - .04, 34], [below, 32, ease.in], [below + .24, 30.4, out], [below + .34, 30.5, sine]]) - .1 * (1 + Math.sin(t * 52)) * pulse(t, fah, fah + .1, glass - .1, glass + .05), ga = (34 - F) * R10;
      const u = clamp((t - glass + .04) / .36), pk = pulse(t, glass - .04, glass + .04, glass + .26, glass + .34);
      spark.visible = pk > .01; spark.material.opacity = pk; spark.position.set(-Math.sin(ga) * .72 * u, Math.cos(ga) * .72 * u, .075);
      const pips = ROW.map((R, i) => {
        const I = idle(S, t, i), D = DR[i], a = from + .02 + lag(SC, i, .035), b = a + .36, a2 = OFF - .09 + lag(SC, i, .018), b2 = Math.min(to - .03, a2 + .33), out1 = t < a2, r = out1 ? run(t, a, b, R, D) : run(t, a2, b2, D, R), at = out1 ? r.k : 1 - r.k;
        const push = i === 1 ? pulse(t, glass - .1, glass + .08, below + .02, below + .2) : 0, point = i === 3 ? pulse(t, n37 - .1, n37 + .06, fah + .35, fah + .5, back) : 0, c0 = fah + .05 + i * .09, nod = pulse(t, c0, c0 + .07, c0 + .08, c0 + .2);
        const u0 = n32 - .02 + i * .1 * .8, cheer = pulse(t, u0, u0 + .1, u0 + .22, u0 + .34, sine) * (t < a2 + .05 ? 1 : 0), cold = pulse(t, u0 + .2, u0 + .3, a2 - .02, a2 + .06), sh = cold * Math.sin(TAU * 7.5 * t), h = hop(t, u0, u0 + .2, .2), strain = push * Math.sin(t * 46) * .02;
        const hands = push ? { R: { p: [-4.16, -3.35, 2.5], k: push, world: true }, L: { p: [-4.24, -3.6, 2.5], k: push * .9, world: true } } : point ? { L: { p: [-1.45, -.5, 2.6], k: clamp(point), world: true } } : {};
        const grow = pulse(t, a, a + .1, b - .06, b + .04) + pulse(t, a2, a2 + .07, b2 - .07, b2);
        return { s: R.s, x: r.x + .03 * sh + (.37 * push + strain), y: r.y + h.y, z: r.z + .85 * push, walk: r.walk, rot: I.rot * (1 - push), lean: r.lean - .22 * push, sway: I.sway + .3 * sh - .3 * push, squash: I.squash + .7 * h.squash + .06 * cold + .09 * nod, pitch: .22 * nod,
          turn: r.turn + lerp(R.turn, D.turn, at), armL: lerp(.12 + .2 * grow, .9, cheer), armR: lerp(.12 + .2 * grow, .9, cheer), ...hands,
          eyes: push > .5 ? 'effort' : cheer > .3 || (t > below && t < u0) ? 'wide' : cold > .5 ? 'effort' : blink(S, t, i) ? 'shut' : 'open' };
      });
      const flash = pulse(t, below - .02, below + .05, below + .08, below + .2) + .5 * pulse(t, n32, n32 + .05, n32 + .07, n32 + .2);
      st.draw(t, { open: { frost: 0, dust: 0, chill: lerp(.6, 1, seg(t, below - .1, below + .3)) }, pips, dialPose: { ...m, y: m.y + .6 * arc * (t < OFF ? 1 : .35) },
        dial: { air: 37 + .5 * wobble(t, n37, 4, 9) * (t < slip ? 1 : 0), glass: F, showGlass: 1, glow: k * (.75 + .25 * pulse(t, n37 - .04, n37 + .06, n37 + .15, n37 + .35)), mark: clamp(flash), coldField: pulse(t, below - .03, below + .12, OFF, BACK) } });
      st.street.dial.rotation.z = (-.09 * wobble(t, LANDED, 3, 7) - .12 * arc * (t < LANDED ? 1 : -.6)) * (1 - seg(t, BACK, to - .02));
      ex.show(t, LANDED - .02, OFF - .06); a37.show(t, n37 - .04, OFF - .06); t32.show(t, slip - .03, OFF - .06); gl.show(t, glass - .06, OFF - .06);
      const q = clamp((34 - F) / 3.5); gl.position.x = lerp(-2.3, -3.8, q); gl.position.y = lerp(.9, .84, q);
    },
    camera(t, cam) { setCam(cam, CAM_OPEN, { zoom: CAM_OPEN.zoom + .05 * seg(t, LANDED, below, sine) * (1 - seg(t, n32 + .2, to - .05, sine)) }); },
  };
}
