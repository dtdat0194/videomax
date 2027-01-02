/** s5: THE BIG MOMENT. At the mark, fences shoot up on every border between the grains and the racing crowd is stuck behind them. */
import { setup, CAM_ROOM, camMix, GRAINS_COLD, PIP_BED, noteLabel, add, idle, edge, blink, hop } from './s1.js';
import { grainRun, END4, macroGauge, GAUGE_RACE, GAUGE_HELD } from './s4.js';
/** last frame of s5 = first frame of s6. Add run: G.run(t), stopRun: G.R5 with G = grainRun(S) from s4.js; run goes on by itself at 4 units/s */
export const END5 = { ...GRAINS_COLD, fence: 1, wave: null, block: 1, heat: .88, level: .78, tail: .5, focus: 1 };
export const PIP_END5 = { ...PIP_BED, eyes: 'wide' };

export default async function (S) {
  const { cue, root, from, to, seg, pulse, keys, ease: E, wobble, clamp } = S, { grains, rig } = await setup(S, ['only-macro', 'grains']), note = noteLabel(S), G = grainRun(S), mg = await macroGauge(S), lin = k => k; root.add(note); note.material.depthTest = false;   // the close view must not push the bed over the label
  const nong = cue('l8', 'nóng'), muc = cue('l8', 'mức'), hat = cue('l8', 'hạt'), dung = cue('l8', 'dựng_lên'), rao = cue('l8', 'hàng_rào'), [w0, w1] = G.rise;
  // close to two grains while the fences rise, back to the whole crowd for 'hàng rào'
  const NEAR = { ...CAM_ROOM, zoom: 1.35, tx: 1, ty: -1.3 }, c0 = muc + .27;
  const camAt = t => { const k = t - dung, sh = k > -.04 && k < .25 ? .05 * (1 - (k + .04) / .29) : 0, C = camMix(CAM_ROOM, NEAR, seg(t, c0, c0 + .55) * (1 - seg(t, dung + .22, dung + .6))); return { ...C, zoom: C.zoom * (1 + .04 * pulse(t, dung - .06, dung + .08, dung + .1, dung + .3, E.sine)), x: .5 * sh * Math.sin(k * 120), y: sh * Math.cos(k * 97) }; };
  return {
    update(t) {
      const up = t >= w0, held = t >= G.stop, trem = t > hat - .05 && !up ? .06 * Math.sin(Math.PI * clamp((t - hat + .05) / (w0 - hat + .05)) * 2) ** 2 : 0;
      grains.set({ ...GRAINS_COLD, run: G.run(t), fence: up ? 1 : .06 + trem, wave: up && t < w1 ? (t - w0) / (w1 - w0) : null, block: held ? 1 : 0, stopRun: held ? G.R5 : null, tail: keys(t, [[G.stop, END4.tail], [G.stop + .35, .5]]),
        heat: keys(t, [[from, END4.heat], [muc, .82, E.sine], [dung, .85], [rao, END5.heat]]), level: keys(t, [[from, END4.level], [nong, .64], [muc, .75, E.sine], [muc + .1, .75], [dung, .77], [rao, END5.level]]), focus: seg(t, rao + .14, rao + .46, E.sine), markPulse: pulse(t, muc - .06, muc + .02, muc + .12, muc + .3) });
      note.show(1, camAt(t));
      const drop = seg(t, dung, dung + .38, E.inOut); mg.show(1, { gauge: GAUGE_RACE.gauge + (GAUGE_HELD.gauge - GAUGE_RACE.gauge) * drop - .05 * wobble(t, dung + .34, 4, 8) * edge(S, t) + .018 * Math.sin(t * 23) * edge(S, t) * (1 - .6 * drop), ghost: seg(t, dung, dung + .15) }, camAt(t));
      const h = hop(S, t, dung - .03, dung + .36, .8), peek = pulse(t, muc - .15, muc + .02, hat - .15, hat), fear = pulse(t, hat - .05, hat + .08, dung - .1, dung - .03), look = pulse(t, rao - .02, rao + .15, to - .24, to - .05);
      rig.pose(add(PIP_BED, idle(S, t), { y: h.y, squash: h.squash + .08 * fear, turn: -.4 * peek - .25 * look, lean: .1 * peek + .012 * fear * Math.sin(t * 60), armL: .5 * h.air + .2 * look, armR: .5 * h.air + .2 * look, sway: .5 * wobble(t, dung, 4, 4) * edge(S, t) + .2 * wobble(t, muc, 4, 6), eyes: t > hat - .05 ? 'wide' : blink(S, t) }));
    },
    camera(t, cam) { Object.assign(cam, camAt(t)); },
  };
}
