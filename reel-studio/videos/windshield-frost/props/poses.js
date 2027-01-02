/** SHARED POSES of windshield-frost. Every scene imports from here; nobody retypes a number.
 *  100 px = 1 unit at z 0, zoom 1, frame centre 0,0, y up. Numbers come from storyboard.json "poses". All objects are frozen: spread them to change one value. */
const fz = o => { for (const k in o) if (o[k] && typeof o[k] === 'object') fz(o[k]); return Object.freeze(o); };

// ---------- camera (set rx on EVERY frame: the engine resets it)
export const CAM_HOME = fz({ tx: 0, ty: .2, tz: 0, zoom: 1, rx: .12, ry: 0 });
export const CAM_OPEN = fz({ tx: -2.3, ty: 0, tz: 0, zoom: 1.22, rx: .12, ry: 0 });

// ---------- cars: {x,y,z,ry,s}. They never move
export const OPEN = fz({ x: -2.7, y: -3.8, z: -3.6, ry: 0, s: 1 });
export const PORT = fz({ x: 2.7, y: -3.8, z: -3.6, ry: 0, s: 1 });
/** windshield in car-local units: corners (+-bx,by,bz) bottom and (+-tx,ty,tz) top, bowed out by `bow` in the middle. rx = tilt of car.glass */
export const GLASS = fz({ bx: 1.7, by: 1.9, bz: 1.3, tx: 1.45, ty: 3.65, tz: -.3, bow: .15, x: 0, y: 2.78, z: .5, rx: -Math.atan2(1.6, 1.75), w: 3.3, h: 2.35 });
/** windshield centres in world units (cover sheet: put it here with rotation.x = GLASS.rx) */
export const GLASS_OPEN = fz({ x: OPEN.x + GLASS.x, y: OPEN.y + GLASS.y, z: OPEN.z + GLASS.z, rx: GLASS.rx });
export const GLASS_PORT = fz({ x: PORT.x + GLASS.x, y: PORT.y + GLASS.y, z: PORT.z + GLASS.z, rx: GLASS.rx });

// ---------- dial: {x,y,z,s} for street.dial
export const DIAL_POST = fz({ x: 0, y: -1.0, z: .6, s: 1 });
export const DIAL_BIG = fz({ x: -2.3, y: -1.85, z: 2.6, s: 2.7 });

// ---------- Pips P1..P5 = index 0..4. Each entry goes straight into pip.pose(): pip.pose({...ROW[i], ...})
const REST = { s: .6, y: -4.3, armL: .12, armR: .12, lean: 0, squash: 0, sway: 0, eyes: 'open' };
const face = (x, z) => Math.max(-1.1, Math.min(1.1, Math.atan2(DIAL_BIG.x - x, 2.2)));   // toward the big dial, face still visible
export const ROW = fz([[-4.3, .7], [-3.25, .4], [-2.2, 0], [-1.15, -.35], [1.35, -.5]].map(([x, turn]) => ({ ...REST, x, z: 1.4, turn })));
export const ROW_DIAL = fz([[-5.75, 1.5], [-5.05, 1.2], [.55, 1.2], [1.0, 1.8], [1.45, 1.4]].map(([x, z]) => ({ ...REST, x, z, turn: face(x, z) })));
export const LOOK_UP = -.35;   // group rotation.x, set AFTER pose()

// ---------- sky
export const SKY_CLEAR = fz({ stars: .8, mid: 1 });   // mid 0 while a giant word is up
export const CLOUD_ON = fz({ x: -2.7, y: 3.0, z: -3, k: 1 });
export const CLOUD_OFF = fz({ x: -10.5, y: 3.0, z: -3, k: 0 });

// ---------- air: ribbon sets, complete, so that no control is left over from another frame
const SET = { n: 0, top: 3.5, k: 0, width: 1, x0: -4.05, x1: -2.05, backN: 0, back: 0, backWidth: 0 };
export const AIR_OFF = fz({ open: SET, port: { ...SET, top: .45, x0: 1.6, x1: 3.8 }, dots: 0, breeze: 0 });
export const RIBBONS_5 = fz({ open: { ...SET, n: 5, k: 1 } });
export const RIBBONS_7 = fz({ open: { ...SET, n: 7, k: 1, x0: -4.0, x1: -1.4, backN: 2, backWidth: .35 } });   // animate back 0..1
export const RIBBONS_CLOUD = fz({
  open: { ...SET, n: 4, k: 1, top: 2.3, x0: -3.8, x1: -1.6, backN: 4, backWidth: .8 },
  port: { ...SET, n: 4, k: 1, top: .45, x0: 1.6, x1: 3.8, backN: 4, backWidth: .8 } });   // animate k and back

// ---------- lens, gear
export const LENS_HOLD = fz({ x: -2.66, y: -1.06, z: 1.8 });
export const LENS_OFF = fz({ x: -9.5, y: -1.06, z: 1.8 });   // hidden
export const LENS_CARRY = fz({ p2x: -3.1, p3x: -2.2, arm: .9 });
export const KETTLE = fz({ x: .3, y: -3.35, z: 1.9, p5x: 1.0, p4x: -1.0 });   // handle
export const BUBBLE = fz({ x: -2.7, y: 2.3, z: -1 });

// ---------- HOME: first and last frame of the reel
export const HOME = fz({ cam: CAM_HOME, open: { frost: 1, dust: 1, chill: 0 }, port: { frost: 0, dust: 0, chill: 0 }, dialPose: DIAL_POST, dial: { air: 37, glass: 37, showGlass: 0, glow: 0, mark: 0, coldField: 0, ring: 0 }, flag: 0, roofGlow: 0, sky: SKY_CLEAR, cloud: CLOUD_OFF, air: AIR_OFF, pips: ROW });

/** put(obj, pose): position, turn and scale from a {x,y,z,ry,s} pose */
export const put = (o, { x = 0, y = 0, z = 0, rx = 0, ry = 0, s = 1 }) => { o.position.set(x, y, z); o.rotation.set(rx, ry, 0); o.scale.setScalar(s); return o; };
