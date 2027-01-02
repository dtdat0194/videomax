import makeMascot from './props/mascot.js';
/** Style kit: materials, labels and recurring props. Scenes take every surface from here so all reels match. */
export default function ({ THREE, style, scale, tr = s => s }) {
  const P = style.palette, C = c => new THREE.Color(P[c] || c);
  const phys = o => new THREE.MeshPhysicalMaterial(o);
  const mat = {
    matte: (c, o) => phys({ color: C(c), roughness: .72, metalness: 0, ...o }),
    soft: (c, o) => phys({ color: C(c), roughness: .48, clearcoat: .25, clearcoatRoughness: .5, ...o }),
    plastic: (c, o) => phys({ color: C(c), roughness: .28, clearcoat: .7, clearcoatRoughness: .18, ...o }),
    metal: (c = 'steel', o) => phys({ color: C(c), roughness: .24, metalness: 1, envMapIntensity: 1.5, ...o }),
    brushed: (c = 'steel', o) => phys({ color: C(c), roughness: .42, metalness: 1, envMapIntensity: 1.5, ...o }),
    /** cheap glass: no transmission pass, edge tint from fresnel-like sheen. Put it after opaque things. */
    glass: (c = '#bfe3e6', o) => phys({ color: C(c), roughness: .05, metalness: 0, transparent: true, opacity: .2, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 2.2, depthWrite: false, side: THREE.DoubleSide, ...o }),
    gel: (c, o) => phys({ color: C(c), roughness: .3, transparent: true, opacity: .55, clearcoat: .6, depthWrite: false, ...o }),
    glow: (c, k = 1.6, o) => new THREE.MeshBasicMaterial({ color: C(c).multiplyScalar(k), ...o }),
  };
  /** text on a plane, sized in screen pixels (100 px = 1 unit). opts: size, weight, color, font, bg, pad, radius, border, align, maxWidth */
  function label(text, { size = 62, weight = 700, color = P.white, font = 'Sans', bg = null, pad = 0, radius = 22, border = null, align = 'center', lineH = 1.15 } = {}) {
    const k = Math.max(1.5, 2 * scale), g = document.createElement('canvas').getContext('2d'), F = `${weight} ${size}px ${font}`, L = String(tr(text)).split('\n'); g.font = F;
    const w = Math.ceil(Math.max(...L.map(l => g.measureText(l).width)) + pad * 2 + 8), h = Math.ceil(size * lineH * L.length + pad * 2 * .7 + 8), c = g.canvas; c.width = w * k; c.height = h * k; g.scale(k, k);
    if (bg) { g.beginPath(); g.roundRect(3, 3, w - 6, h - 6, radius); g.fillStyle = bg; g.fill(); if (border) { g.strokeStyle = border; g.lineWidth = 2; g.stroke(); } }
    g.font = F; g.fillStyle = color; g.textBaseline = 'middle'; g.textAlign = align; const x = align === 'left' ? pad + 4 : align === 'right' ? w - pad - 4 : w / 2;
    L.forEach((l, i) => g.fillText(l, x, h / 2 + (i - (L.length - 1) / 2) * size * lineH + size * .04));
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w / 100, h / 100), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })); m.renderOrder = 20; m.userData = { w: w / 100, h: h / 100 }; return m;
  }
  const tex = (w, h, draw, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  /** rounded box without extra imports */
  function rbox(w, h, d, r = .15, seg = 4) { const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r; s.absarc(x, y, r, 0, Math.PI / 2); s.absarc(-x, y, r, Math.PI / 2, Math.PI); s.absarc(-x, -y, r, Math.PI, 1.5 * Math.PI); s.absarc(x, -y, r, 1.5 * Math.PI, 2 * Math.PI); const b = Math.min(r * .6, d * .3), g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: seg, curveSegments: 10 }); g.translate(0, 0, -d / 2 + b); return g; }
  const mesh = (g, m, { cast = true, receive = true } = {}) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = receive; return o; };
  /** soft contact blob under an object; set .material.opacity from its height */
  const blob = (w = 4, d = 1.2) => { const t = tex(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(0,0,0,.75)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.renderOrder = -1; return m; };
  const kit = { THREE, P, mat, label, tex, rbox, mesh, blob, color: C }; kit.mascot = () => makeMascot(kit); return kit;
}
