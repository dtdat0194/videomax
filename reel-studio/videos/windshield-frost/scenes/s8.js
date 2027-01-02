// s8: what to do. Cover the glass (and it stays clean). What not to do: hot water. The kettle never tips; the crack is only a drawing in a thought bubble.
import { CAM_HOME, CAM_OPEN, CLOUD_ON, CLOUD_OFF, GLASS_OPEN, BUBBLE, KETTLE, ROW, put } from '../props/poses.js';
import { setup, idle, blink, lag, land, hop, jump, pill, setCam, mixCam, faceTo } from './s1.js';
export default async function (S) {
  const { THREE, root, cue, from, to, seg, pulse, ease, lerp, wobble, clamp } = S, { back, sine, linear } = ease, st = await setup(S), gear = await S.prop('gear'); root.add(gear); put(gear.cover, GLASS_OPEN); put(gear.bubble, BUBBLE);
  const tCov = cue('l13', 'Cover'), tTon = cue('l13', 'tonight'), t14 = cue('l14', 0), tDont = cue('l14', "don't"), tHot = cue('l14', 'hot'), tOn = cue('l14', 'on'), tIt = cue('l14', 'It#2'), tCr = cue('l14', 'crack');
  const crack = pill(S, 'Can crack', [BUBBLE.x, BUBBLE.y - .85, BUBBLE.z + .5], { size: 44 }), morning = pill(S, 'Next morning', [-3.15, -2.08, 1], { size: 44 }), again = pill(S, 'Another night, no cover', [-3.15, -2.08, 1], { size: 44 });
  // cover: up on "Cover", settles, wipers snap, off again. The bare glass then stands for .55 s before the next night
  const pA = tCov - .1, pB = tCov + .18, sB = pB + .28, tClick = tTon - .06, offA = tTon + .12, offB = offA + .17, tNight = offB + .57, upA = from + .2, upB = from + .46;
  const BON = { 0: { x: -4.4, y: -2.2, z: -.75 }, 3: { x: -1.0, y: -2.2, z: -.75 }, 1: { x: -3.4, y: -4.3, z: 1.4 }, 2: { x: -2.0, y: -4.3, z: 1.4 } }, AWAY = { ...ROW[4], x: 4.6 }, STOP = { ...ROW[4], x: .15 }, BIG = 1.7, REACH = 1.1, KY = -2.36, BACK = [.45, .7, .95, 1.2], tHide = tCr + .36, v = new THREE.Vector3();
  const steam = gear.kettle.children.filter(m => m.material?.uniforms?.uK); steam.forEach(m => m.scale.set(1.35, 1.2, 1));   // with BIG: twice as tall
  const stars = st.sky.children.find(o => o.material?.uniforms?.uS); stars.material.vertexShader = stars.material.vertexShader.replaceAll('*viewMatrix*', '*modelViewMatrix*');   // so that the stars can drift in this scene
  return {
    update(t) {
      const away = seg(t, from, from + .35, k => k * k), off = seg(t, offA, offB, k => k * k), pull = seg(t, pA, pB, k => 1 - (1 - k) ** 2.2) * (1 - off), night = seg(t, tNight, tNight + .26, k => 1 - (1 - k) ** 1.6);
      const wiper = clamp(seg(t, upB, pA - .02) * (1 - seg(t, tClick - .07, tClick, k => k * k)) + .12 * Math.abs(wobble(t, tClick, 5, 14)) + pulse(t, offA - .09, offA - .01, offB, offB + .08));
      // ---------- P5 and the kettle: always level
      const inA = t14 - .2, inB = tDont - .02, go = seg(t, inA, inB, k => 1 - (1 - k) ** 1.8), half = .08 * pulse(t, tOn - .05, tOn + .06, tOn + .14, tOn + .3), hide = seg(t, tHide, tHide + .16), homeK = seg(t, tHide, to - .02), off4 = seg(t, t14 - .1, tDont) * (1 - homeK), p5x = lerp(AWAY.x, STOP.x, go) - half, hold = t > inA - .05 && hide < 1;
      const kx = lerp(p5x - REACH, lerp(p5x, ROW[4].x, homeK), hide), ky = KY + .05 * Math.abs(Math.sin(go * 9)) * (1 - go) + .02 * Math.sin(t * 7), kz = lerp(KETTLE.z, .8, hide); put(gear.kettle, { x: kx, y: ky, z: kz });
      gear.set({ cover: { k: 1, pull, settle: seg(t, pB - .02, sB, linear) }, kettle: { k: hold ? 1 - seg(t, tHide + .08, tHide + .16, linear) : 0, steam: (.45 + .55 * seg(t, tHot - .06, tHot + .1)) * (hold ? 1 - hide : 0), t, swing: .12 * wobble(t, inB, 2.2, 4) + .05 * wobble(t, tOn + .06, 2.5, 6) },
        bubble: { open: seg(t, tIt - .03, tIt + .17, linear), pop: seg(t, tCr + .37, tCr + .54, linear), crack: seg(t, tCr - .03, tCr + .1, linear) } });
      morning.show(t, offA + .08, tNight - .17); again.show(t, tNight - .05, tNight + .95); crack.show(t, tCr + .02, tCr + .35);
      gear.kettle.scale.multiplyScalar(BIG); steam.forEach(m => { m.material.uniforms.uK.value *= 1.55; }); stars.position.x = .3 * seg(t, pB, offB, sine) * (1 - seg(t, tNight - .18, tNight - .16));
      gear.cover.updateWorldMatrix(true, false); const corner = s => gear.cover.localToWorld(v.copy(gear.cover.corners[s])).toArray();

      const pips = ROW.map((R, i) => {
        const I = idle(S, t, i), o = { ...I, turn: R.turn, x: R.x, y: R.y, z: R.z, armL: .12, armR: .12, eyes: blink(S, t, i) ? 'shut' : 'open' }, home = 1 - seg(t, to - .17, to - .01);
        if (i < 4) {
          const l = lag([2, 4, 1, 3], i, .03), sky = pulse(t, from + .02 + l, from + .12 + l, upA, upA + .1); o.up = sky; if (sky > .5) o.eyes = 'wide';
          const B = BON[i], dn = offB - .01 + .01 * i, up = jump(t, upA + .02 * i, upB + .02 * i, R, B, 1.1), ret = jump(t, dn, dn + .26, B, R, .7), on = t > upA && t < dn + .5;
          if (i === 0 || i === 3) {
            const s = i ? 'tr' : 'tl', sd = i ? 1 : -1, J = t < dn ? up : ret; if (on) { Object.assign(o, { x: J.x, y: J.y, z: J.z, squash: o.squash + J.squash, armL: J.arm, armR: J.arm }); o.turn = lerp(R.turn, -sd * .9, t < dn ? up.k : 1 - ret.k); }
            const grip = pulse(t, upB, pA - .02, pB + .02, pB + .1) + pulse(t, offA - .1, offA - .02, offB - .07, offB - .01);
            if (grip > .01) { const q = corner(s), y = Math.max(B.y, q[1] - 1.0); o.y = lerp(o.y, y, grip); o.z = lerp(o.z, Math.min(B.z, q[2] + .7), grip * seg(pull, .1, .5)); o.x = lerp(o.x, i ? -.45 : -4.95, grip); const H = { p: q, k: grip, world: true }; if (i) o.L = H; else o.R = H; o.eyes = 'effort'; }
            o.squash += land(t, pB + .14, .16); if (i === 0) { const pat = pulse(t, tClick + .02, tClick + .06, tClick + .12, tClick + .18); o.armR += .45 * pat; }
            if (t > pB + .1 && t < offA - .1) o.eyes = 'happy';
          } else { const h = hop(t, upB - .05, pA, .35), h2 = hop(t, tClick - .16, tClick + .02, .4); o.y += h.y + h2.y; o.squash += h.squash + h2.squash; o.turn = lerp(R.turn, i === 1 ? 2.9 : -2.9, pulse(t, upA, upB, offB, offB + .16)); o.armL += .6 * (h.air + h2.air); o.armR += .6 * (h.air + h2.air); }
          // proud of the clean glass
          const pr = offB + .2 + lag([3, 2, 4, 1], i, .04), P = hop(t, pr, pr + .2, .2); o.y += P.y; o.squash += P.squash * (t < tDont ? 1 : 0); if (t > pr && t < t14 + .1) o.eyes = 'happy';
          // stop! both hands up towards the kettle
          const a = tDont - .1 + lag([4, 3, 2, 1], i, .05), no = seg(t, a, a + .14, back) * (1 - seg(t, tIt - .1, tIt + .05)), shake = i > 1 ? pulse(t, tOn - .08, tOn, tOn + .28, tOn + .4) * Math.sin((t - tOn) * 30) : 0;
          o.turn = lerp(o.turn, [.6, .6, .6, .5][i], no) + .4 * shake; o.armL += .62 * no + .02 * no * Math.sin(t * 24 + i); o.armR += .62 * no - .02 * no * Math.sin(t * 24 + i); o.lean = -.12 * no; if (i === 3) o.squash -= .06 * no; o.x -= BACK[i] * off4; if (homeK > 0 && homeK < 1) o.walk = 3 * homeK; if (no > .5) o.eyes = shake ? 'shut' : 'wide';
        } else {
          const ex = seg(t, from + .15, from + .5, k => k * k); o.x = t < inA ? lerp(R.x, AWAY.x, ex) : lerp(p5x, R.x, homeK); o.walk = t < from + .5 && ex > 0 && ex < 1 ? 4 * ex : t > inA && go < 1 ? 7 * go : homeK > 0 && homeK < 1 ? 3 * homeK : null; if (ex > 0 && t < inA) o.turn = lerp(R.turn, 1.2, Math.min(1, ex * 8));
          if (hold) { o.turn = lerp(lerp(-.65, R.turn, hide), -.35, pulse(t, tHot, tHot + .1, tHot + .3, tHot + .42)); o.L = { p: [kx + .42, ky - .6, kz], k: 1 - hide, world: true }; o.lean = .1 * (1 - go) - .14 * wobble(t, inB, 2.2, 5); o.eyes = t < inB ? 'happy' : t < tHot + .05 ? 'wide' : t > tOn && t < tIt ? 'effort' : 'open'; o.squash += land(t, inB, .14); } }
        // the bubble: look up, flinch at the crack
        const see = pulse(t, tIt + .02 * i, tIt + .12 + .02 * i, tCr + .36, to - .06), f = tCr + lag([4, 3, 5, 2, 1], i, .03), fl = pulse(t, f, f + .05, f + .1, f + .24); o.up = Math.max(o.up || 0, .8 * see); if (t > tIt) { o.turn = lerp(o.turn, faceTo(R.x, BUBBLE.x), see * (i < 4 ? 1 : .6)); o.squash += .2 * fl * home; if (i < 4) { o.armL += .3 * fl; o.armR += .3 * fl; } if (t > f && t < tHide + .12) o.eyes = fl > .6 ? 'shut' : 'wide'; }
        return o;
      });
      st.draw(t, { open: { frost: night, dust: night, chill: 0, wiper, gleam: clamp((t - offB + .02) / .42) }, pips, dial: { glass: 36, showGlass: 1 - seg(t, t14, tNight) },
        sky: { stars: lerp(.5, .8, away) * (1 - pulse(t, tNight - .3, tNight - .2, tNight - .16, tNight)) + .2 * pulse(t, tNight - .1, tNight + .05, tNight + .2, tNight + .5), cloud: { ...CLOUD_ON, x: lerp(CLOUD_ON.x, CLOUD_OFF.x, away), k: 1 - seg(t, from + .24, from + .35, linear) }, wave: clamp((t - tNight + .18) / .36) } });
    },
    camera(t, cam) { const sh = wobble(t, tCr, 12, 12) * (1 - seg(t, to - .2, to - .05)); setCam(cam, mixCam(CAM_HOME, CAM_OPEN, seg(t, from + .05, tCov - .05)), { x: .05 * sh, y: .03 * sh }); },
  };
}
