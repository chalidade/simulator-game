import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { place, single } from './props.js';

// Gang membujur ke arah -z dari jalan raya (z > 0). Lebarnya x -1.7 sampai 1.7.
// Gang samping mulai z -16 sampai -18.4 ke arah +x. Satuan meter.

let seed = 11;
const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const v = seed / 2147483647; return b === undefined ? v * a : a + v * (b - a); };
const pick = (a) => a[Math.floor(rnd(a.length))];
const makeCanvas = (w, h = w) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); return [c, c.getContext('2d')]; };
const texture = (c, repeat) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

// ---- surfaces: greyscale detail, tinted by vertex colour ---------------------
function speckle(g, n, lo, hi, a, size = 3) { for (let i = 0; i < n; i++) { const v = Math.floor(rnd(lo, hi)); g.fillStyle = `rgba(${v},${v},${v},${a})`; g.fillRect(rnd(512), rnd(512), rnd(1, size), rnd(1, size)); } }
const DRAW = {
  plaster(g) {
    g.fillStyle = '#efefef'; g.fillRect(0, 0, 512, 512); speckle(g, 5000, 190, 255, .25);
    for (let i = 0; i < 26; i++) { const x = rnd(512), y = rnd(512), r = rnd(20, 90), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(120,112,100,${rnd(.05, .2)})`); q.addColorStop(1, 'rgba(120,112,100,0)'); g.fillStyle = q; g.fillRect(0, 0, 512, 512); }
    g.strokeStyle = 'rgba(90,85,78,.35)'; for (let i = 0; i < 5; i++) { let x = rnd(512), y = rnd(512); g.lineWidth = rnd(.6, 1.6); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) g.lineTo(x += rnd(-22, 22), y += rnd(5, 26)); g.stroke(); }
  },
  brick(g) {
    g.fillStyle = '#b9b3aa'; g.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 16; r++) for (let c = -1; c < 8; c++) { const v = rnd(175, 250); g.fillStyle = `rgb(${v},${v * .97},${v * .94})`; g.fillRect(c * 64 + (r % 2) * 32 + 2, r * 32 + 2, 60, 28); }
    speckle(g, 4000, 90, 255, .15);
  },
  ground(g) {
    g.fillStyle = '#dcdcdc'; g.fillRect(0, 0, 512, 512); speckle(g, 14000, 120, 255, .3);
    for (let i = 0; i < 20; i++) { const x = rnd(512), y = rnd(512), r = rnd(15, 70), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(70,66,60,${rnd(.08, .3)})`); q.addColorStop(1, 'rgba(70,66,60,0)'); g.fillStyle = q; g.fillRect(0, 0, 512, 512); }
    g.strokeStyle = 'rgba(80,76,70,.7)'; g.lineWidth = 3; for (const p of [0, 256]) { g.beginPath(); g.moveTo(0, p + 1); g.lineTo(512, p + 1); g.stroke(); }
    g.lineWidth = 1.2; for (let i = 0; i < 6; i++) { let x = rnd(512), y = rnd(512); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) g.lineTo(x += rnd(-30, 30), y += rnd(-30, 30)); g.stroke(); }
  },
  zinc(g) {
    for (let x = 0; x < 512; x++) { const v = 175 + 70 * Math.sin(x / 512 * Math.PI * 2 * 12); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, 0, 1, 512); }
    for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(150,82,40,${rnd(.08, .35)})`; g.fillRect(rnd(512), rnd(512), rnd(6, 50), rnd(30, 200)); }
  },
  wood(g) {
    g.fillStyle = '#e2e2e2'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 500; i++) { const v = rnd(130, 245); g.fillStyle = `rgba(${v},${v},${v},.35)`; g.fillRect(rnd(512), 0, rnd(1, 4), 512); }
    g.fillStyle = 'rgba(50,40,30,.6)'; for (let i = 0; i < 4; i++) g.fillRect(i * 128, 0, 3, 512);
  },
  tile(g) {
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const v = rnd(222, 250); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(i * 64, j * 64, 64, 64); }
    g.strokeStyle = 'rgba(100,95,90,.8)'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 512); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke(); }
  },
};
const GRAIN = { ground: .17, plaster: .1, tile: .03, zinc: .06 }, BUMP = { ground: 1.4, plaster: 1.2, brick: 3, zinc: 4, wood: 1.5, tile: 1 };
/** Fine sand in the surface, so it holds up when the camera is close. */
function grain(g, amount) {
  const im = g.getImageData(0, 0, 1024, 1024), d = im.data;
  for (let i = 0; i < d.length; i += 4) { const k = 1 + (rnd() + rnd() - 1) * amount - (rnd() < .01 ? amount : 0); d[i] *= k; d[i + 1] *= k; d[i + 2] *= k; }
  g.putImageData(im, 0, 0);
}
const SCALE = { plaster: 2.6, brick: 1.7, ground: 3, zinc: 2, wood: 1.6, tile: 1.6 };

/** Collects static boxes and shapes, then merges them into one mesh per surface. */
class Builder {
  constructor() { this.parts = {}; this.mats = {}; }
  material(key) {
    if (this.mats[key]) return this.mats[key];
    const o = { vertexColors: true, roughness: .92, side: THREE.FrontSide };
    if (DRAW[key]) {
      const [c, g] = makeCanvas(1024); g.scale(2, 2); DRAW[key](g); grain(g, GRAIN[key] ?? .1);
      o.map = o.bumpMap = texture(c, true); o.bumpScale = BUMP[key] ?? 1;
    }
    if (key === 'zinc' || key === 'tile') o.roughness = .55;
    if (key === 'shiny') o.roughness = .3;
    if (key === 'cloth' || key === 'leaf') o.side = THREE.DoubleSide;
    const m = this.mats[key] = new THREE.MeshStandardMaterial(o);
    if (key === 'window') { m.roughness = .25; m.emissive = new THREE.Color('#ffc36b'); m.emissiveIntensity = 0; }
    if (key === 'lamp') { m.emissive = new THREE.Color('#fff0c8'); m.emissiveIntensity = 0; }
    return m;
  }
  add(geo, key, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
    const p = g.attributes.position, n = g.attributes.normal, c = new THREE.Color(color), col = new Float32Array(p.count * 3), s = SCALE[key] ?? 1;
    for (let i = 0; i < p.count; i++) {
      c.toArray(col, i * 3);
      if (SCALE[key]) { // project by the main axis of the face
        const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
        g.attributes.uv.setXY(i, (ax > az && ax > ay ? p.getZ(i) : p.getX(i)) / s, (ay > ax && ay > az ? p.getZ(i) : p.getY(i)) / s);
      }
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    (this.parts[key] ??= []).push(g);
  }
  box(key, color, x0, x1, y0, y1, z0, z1) { this.add(new THREE.BoxGeometry(Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0)), key, color, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); }
  finish(parent, shared) {
    const g = new THREE.Group();
    for (const [k, list] of Object.entries(this.parts)) {
      const m = new THREE.Mesh(mergeGeometries(list), shared ? shared.material(k) : this.material(k));
      m.castShadow = k !== 'window' && k !== 'ground' && k !== 'lamp'; m.receiveShadow = true;
      g.add(m);
    }
    parent.add(g);
    return g;
  }
}

/** Text on a flat board. */
function board(w, h, draw, res = 256) {
  const [c, g] = makeCanvas(Math.round(w * res), Math.round(h * res));
  g.textAlign = 'center'; g.textBaseline = 'middle';
  draw(g, c.width, c.height);
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: texture(c), roughness: .9, side: THREE.DoubleSide, transparent: true, alphaTest: .4 }));
}
const FONT = '"Lilita One", "Arial Rounded MT Bold", "Arial Black", sans-serif';
function smile(g, x, y, s) {
  g.fillStyle = '#d7263d'; g.beginPath(); g.moveTo(x - s, y - s * .25); g.quadraticCurveTo(x, y + s * .1, x + s, y - s * .25); g.quadraticCurveTo(x, y + s * 1.25, x - s, y - s * .25); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - s * .72, y - s * .03); g.quadraticCurveTo(x, y + s * .22, x + s * .72, y - s * .03); g.quadraticCurveTo(x, y + s * .62, x - s * .72, y - s * .03); g.fill();
}

export function buildWorld(scene, props, photo) {
  const b = new Builder(), solid = [], doors = [], spots = {};
  const block = (x0, x1, z0, z1, h = 4) => solid.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), h });
  const sign = (w, h, x, y, z, ry, draw, parent = scene) => { const m = board(w, h, draw); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; parent.add(m); return m; };

  // ---- ground ---------------------------------------------------------------
  b.box('ground', '#a39c90', -1.7, 1.7, -.1, 0, -36, 0);
  b.box('ground', '#9d968b', 1.7, 14, -.1, 0, -18.4, -16);
  b.box('ground', '#a59b88', 9.6, 14, -.1, 0, -21, -18.4);
  b.box('ground', '#b0a99d', -26, 26, -.1, .0, 0, 3.2);
  b.box('ground', '#55575b', -40, 40, -.22, -.12, 3.2, 13);
  b.box('ground', '#a59e92', -40, 40, -.1, .02, 13, 16);
  for (let x = -38; x < 40; x += 4) b.box('plain', '#e9e6dc', x, x + 2, -.12, -.112, 8, 8.14);
  for (let x = -26; x < 26; x += 1) b.box('plain', x % 2 ? '#1c1c1e' : '#e8c12d', x, x + 1, -.12, .02, 3.12, 3.24);
  // open drain with slabs along the west side
  b.box('plain', '#23251f', -1.62, -1.36, -.02, .004, -36, 0);
  for (let z = -35.5; z < 0; z += rnd(.9, 1.5)) if (rnd() > .28) b.box('ground', '#8b857b', -1.66, -1.33, 0, .035, z, z + .8);

  // ---- houses -----------------------------------------------------------------
  /** One house front. s: -1 west side, 1 east side; f: x of the wall face. */
  function house(o) {
    const { s, z0, z1, color, floor2, no, door, win = [], B = b, base = '#7d7468', key = 'plaster', roof = '#9a8f86' } = o;
    const f = o.f ?? s * 1.7, d = o.deep ?? 5, back = f + s * d, h = o.h ?? 2.75;
    if (!o.open) {
      B.box(key, color, f, back, 0, h, z0, z1); block(f, back, z0, z1, floor2 ? 5.6 : h);
      B.box('tile', base, f - s * .03, f, 0, .62, z0 + .01, z1 - .01);
    }
    if (floor2) {
      B.box('plaster', floor2, f - s * .45, back, h, h + 2.5, z0 + .02, z1 - .02);
      B.box('plain', '#6f675d', f - s * .5, back, h - .1, h + .04, z0, z1);
      for (const w of [.28, .72]) { const z = z0 + (z1 - z0) * w; windowAt(B, f - s * .45, s, z, h + 1.35, 1.05, .95); }
      B.box('zinc', roof, f - s * .95, back, h + 2.5, h + 2.62, z0 - .1, z1 + .1);
      if (o.rail) for (let z = z0 + .15; z < z1; z += .16) B.box('plain', '#3d5a56', f - s * .95, f - s * .92, h + .05, h + .85, z, z + .025);
    } else B.box('zinc', roof, f - s * .55, back, h, h + .1, z0 - .05, z1 + .05);
    if (o.awning) { const [a0, a1] = o.awning; B.add(new THREE.BoxGeometry(1.0, .04, a1 - a0), 'zinc', o.awningColor ?? '#7e9aa0', f - s * .45, 2.28, (a0 + a1) / 2, 0, 0, s * .2); }
    for (const w of win) windowAt(B, f, s, w, 1.45, 1.0, .95);
    if (door !== undefined) {
      B.box('wood', o.doorColor ?? '#6b4a30', f - s * .05, f, .02, 2.02, door - .43, door + .43);
      B.box('plain', '#ded8cb', f - s * .07, f - s * .0, 0, 2.1, door - .5, door - .43); B.box('plain', '#ded8cb', f - s * .07, f, 0, 2.1, door + .43, door + .5); B.box('plain', '#ded8cb', f - s * .07, f, 2.02, 2.1, door - .5, door + .5);
      B.add(new THREE.SphereGeometry(.03, 8, 6), 'shiny', '#c9b46a', f - s * .08, 1.0, door + .33);
      B.box('plain', '#8a4a3a', f - s * .62, f - s * .12, .0, .015, door - .35, door + .35);
    }
    if (no) {
      plate(no, f - s * .012, 1.72, door + (o.plateSide ?? .78), -s * Math.PI / 2);
      doors.push({ no, x: f - s * .55, z: door });
    }
  }
  function plate(no, x, y, z, ry) {
    sign(.36, .26, x, y, z, ry, (g, w, h) => { g.fillStyle = '#12508c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 4; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = '#fff'; g.font = `${h * .24}px ${FONT}`; g.fillText('No.', w / 2, h * .26); g.font = `${h * .5}px ${FONT}`; g.fillText(no, w / 2, h * .63); });
  }
  function windowAt(B, f, s, z, y, w, h) {
    B.box('plain', '#ece6d8', f - s * .05, f, y - h / 2 - .06, y + h / 2 + .06, z - w / 2 - .06, z + w / 2 + .06);
    B.box('window', '#5f7f8c', f - s * .062, f - s * .02, y - h / 2, y + h / 2, z - w / 2, z + w / 2);
    for (let i = 1; i < 6; i++) B.box('plain', '#33383a', f - s * .085, f - s * .07, y - h / 2, y + h / 2, z - w / 2 + w * i / 6 - .008, z - w / 2 + w * i / 6 + .008);
  }

  house({ s: -1, z0: -6, z1: 0, color: '#e6c9a0', floor2: '#d8b487', no: '3', door: -1.6, win: [-4], rail: true });
  house({ s: -1, z0: -11, z1: -6, color: '#7fb8b0', no: '7', door: -9.7, win: [-7.6], awning: [-10.6, -6.4], h: 2.9 });
  house({ s: -1, z0: -17.5, z1: -11, color: '#d98c74', floor2: '#c97b66', no: '5', door: -12.6, win: [-15.4], rail: true, plateSide: .8 });
  house({ s: -1, z0: -23.2, z1: -17.5, color: '#b9c98a', no: '12', door: -21.9, win: [-19.4], awning: [-22.9, -18], awningColor: '#a5673f', h: 2.85, key: 'plaster' });
  house({ s: -1, z0: -36, z1: -31.4, color: '#c9b7d4', no: '1', door: -34.6, win: [-32.7], h: 2.8 });
  house({ s: 1, z0: -11.2, z1: -6.6, color: '#f0dca8', floor2: '#e0a94f', no: '2', door: -10.1, win: [-8.2] });
  house({ s: 1, z0: -16, z1: -11.2, color: '#eef0ee', no: '12A', door: -14.7, win: [-12.6], doorColor: '#2f6db3', h: 2.9, plateSide: -.78 });
  house({ s: 1, z0: -24.6, z1: -18.4, color: '#e7a7a0', floor2: '#d58c86', no: '6', door: -20.2, win: [-22.6], deep: 7.5 });
  house({ s: 1, z0: -30, z1: -24.6, color: '#9cc3d9', no: '8', door: -28.8, win: [-26.6], awning: [-29.6, -25] });
  house({ s: 1, z0: -36, z1: -30, color: '#c48f62', key: 'brick', floor2: '#cfc6b6', no: '12B', door: -31.4, win: [-34], rail: true, plateSide: -.78 });
  // the blue fence of 12A
  for (let z = -16; z <= -11.3; z += .14) if (Math.abs(z + 14.7) > .5) b.box('plain', '#2f6db3', 1.42, 1.45, .05, .95, z, z + .05);
  for (const y of [.25, .85]) { b.box('plain', '#2a62a1', 1.415, 1.455, y, y + .04, -15.95, -15.25); b.box('plain', '#2a62a1', 1.415, 1.455, y, y + .04, -14.15, -11.3); }
  block(1.4, 1.7, -16, -15.25, 1); block(1.4, 1.7, -14.15, -11.2, 1);
  // end of the alley
  b.box('brick', '#b87f60', -1.8, 1.8, 0, 3.1, -36.4, -36); block(-2, 2, -37, -36, 3.1);
  sign(3.0, 1.7, 0, 1.45, -35.98, 0, (g, w, h) => {
    g.fillStyle = '#1762a8'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffc914'; g.beginPath(); g.arc(w * .82, h * .3, h * .17, 0, 7); g.fill();
    g.fillStyle = '#2f8f5b'; g.beginPath(); g.moveTo(0, h); g.quadraticCurveTo(w * .25, h * .5, w * .5, h * .82); g.quadraticCurveTo(w * .75, h * .5, w, h * .9); g.lineTo(w, h); g.fill();
    g.fillStyle = '#fff'; g.font = `${h * .2}px ${FONT}`; g.fillText('GANG SEMPIT', w * .42, h * .3); g.font = `${h * .11}px ${FONT}`; g.fillText('HATI LAPANG', w * .42, h * .5);
  });

  // ---- kos: my room can be looked into, so its shell is separate -------------------
  const K = new Builder(), F = new Builder();
  const kx0 = -1.7, kx1 = -4.7, kz0 = -26.9, kz1 = -24.3, dz = -25.0;
  b.box('plaster', '#d9d2c0', -4.85, -4.7, 0, 2.6, -31.4, -23.2);            // back
  b.box('plaster', '#d9d2c0', kx0, kx1, 0, 2.6, kz1, -23.2);                // towards no. 12
  b.box('plaster', '#d9d2c0', kx0, kx1, 0, 2.6, -31.4, kz0);                // Dodi's side
  block(-9, -1.7, kz1, -23.2, 5.6); block(-9, -1.7, -31.4, kz0, 5.6); block(-9, -4.7, kz0, kz1, 5.6);
  b.box('tile', '#c9b9a4', kx1, kx0, -.08, .012, kz0, kz1);
  F.box('plaster', '#d9d2c0', kx0 - .1, kx0, 0, 2.6, kz0, dz - .45); F.box('plaster', '#d9d2c0', kx0 - .1, kx0, 0, 2.6, dz + .45, kz1); F.box('plaster', '#d9d2c0', kx0 - .1, kx0, 2.05, 2.6, dz - .45, dz + .45);
  block(kx0 - .1, kx0, kz0, dz - .45, 2.6); block(kx0 - .1, kx0, dz + .45, kz1, 2.6);
  b.box('tile', '#7a3b34', -1.7, -1.67, 0, .62, -31.39, kz0); b.box('tile', '#7a3b34', -1.7, -1.67, 0, .62, kz1, -23.21); F.box('tile', '#7a3b34', -1.7, -1.67, 0, .62, kz0, dz - .45); F.box('tile', '#7a3b34', -1.7, -1.67, 0, .62, dz + .45, kz1);
  b.add(new THREE.BoxGeometry(.8, 2.0, .045), 'wood', '#4e7d6a', -2.12, 1.01, dz + .47);                  // my door, open inwards
  F.box('plaster', '#c7bda6', -1.25, -4.85, 2.6, 5.1, -31.4, -23.2); F.box('plain', '#6f675d', -1.2, -4.85, 2.52, 2.64, -31.4, -23.2); F.box('zinc', '#8f8378', -.75, -5, 5.1, 5.22, -31.5, -23.1);
  for (const z of [-29.4, -27, -24.8]) windowAt(F, -1.25, -1, z, 4.0, 1.0, .95);
  for (let z = -31.3; z < -23.2; z += .16) F.box('plain', '#7a3b34', -.78, -.75, 2.65, 3.5, z, z + .025);
  F.box('plain', '#6f675d', -.72, -1.25, 2.58, 2.66, -31.4, -23.2);
  const dodi = -29.6;
  b.box('wood', '#4e7d6a', -1.7, -1.65, .02, 2.02, dodi - .43, dodi + .43); b.box('plain', '#ded8cb', -1.7, -1.63, 0, 2.1, dodi - .5, dodi - .43); b.box('plain', '#ded8cb', -1.7, -1.63, 0, 2.1, dodi + .43, dodi + .5);
  plate('9', -1.688, 1.72, dodi + .78, Math.PI / 2); doors.push({ no: '9', x: -1.15, z: dodi });
  const front = F.finish(scene, b);
  sign(1.5, .5, -1.685, 2.28, -27.8, Math.PI / 2, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#d7263d'; g.fillRect(0, 0, w, h * .16); g.font = `${h * .42}px ${FONT}`; g.fillText('KOS BU IDA', w / 2, h * .46); g.fillStyle = '#1b1b2a'; g.font = `${h * .2}px ${FONT}`; g.fillText('Bebas banjir*', w / 2, h * .82); });

  // room contents
  b.box('cloth', '#3f6fa3', -4.62, -2.75, .01, .16, -26.82, -25.95); b.box('cloth', '#e9e4da', -4.55, -4.15, .16, .25, -26.72, -26.05); b.box('cloth', '#c96f4a', -3.55, -2.77, .155, .19, -26.84, -25.93);
  block(-4.7, -2.75, -26.9, -25.95, .2);
  b.box('plain', '#6d4a2c', -4.69, -4.685, .44, .47, kz0, kz1); b.box('plain', '#7a5636', kx1, kx0 - .1, .43, .46, kz1 - .006, kz1); b.box('plain', '#7a5636', kx1, kx0 - .1, .43, .46, kz0, kz0 + .006);
  b.box('wood', '#8a4d2f', -4.6, -4.0, .0, .42, -24.75, -24.4); b.box('shiny', '#2c1a10', -4.62, -3.98, .19, .22, -24.76, -24.39); b.add(new THREE.TorusGeometry(.06, .012, 6, 14, Math.PI), 'shiny', '#2c1a10', -4.3, .42, -24.58);
  b.add(new THREE.CylinderGeometry(.03, .11, .3, 12), 'shiny', '#e8e8e8', -4.45, .57, -24.58); b.add(new THREE.TorusGeometry(.15, .008, 6, 22), 'shiny', '#5aa0c8', -4.45, .8, -24.56, 0, Math.PI / 2); b.add(new THREE.BoxGeometry(.02, .24, .05), 'shiny', '#5aa0c8', -4.45, .8, -24.56, .5); b.add(new THREE.BoxGeometry(.02, .24, .05), 'shiny', '#5aa0c8', -4.45, .8, -24.56, 2.07);
  for (const [i, c] of ['#f4f4f1', '#33506b', '#7f8a4d'].entries()) b.add(new THREE.BoxGeometry(.03, .62, .36), 'cloth', c, -3.0 - i * .16, 1.35, kz1 - .22, 0, Math.PI / 2 + .1 * i);
  b.box('plain', '#555', -3.6, -2.7, 1.68, 1.695, kz1 - .22, kz1 - .205);
  sign(.42, .56, -4.68, 1.5, -25.4, Math.PI / 2, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#d7263d'; g.fillRect(0, 0, w, h * .3); g.fillStyle = '#fff'; g.font = `${h * .17}px ${FONT}`; g.fillText('HARI', w / 2, h * .16); g.fillStyle = '#1b1b2a'; g.font = `${h * .48}px ${FONT}`; g.fillText('1', w / 2, h * .65); });

  // ---- warung (east corner of the mouth), open to the alley ---------------------------
  const wx = 2.75;
  b.box('ground', '#b1a694', 1.7, wx, -.1, .02, -6.6, -.2);
  b.box('plaster', '#e8d9b0', 5.4, 5.55, 0, 2.7, -6.6, -.2); b.box('plaster', '#e3a13a', 1.75, 5.5, 0, 2.7, -6.6, -6.48); b.box('plaster', '#e3a13a', 1.75, 5.5, 0, 2.7, -.32, -.2);
  b.box('zinc', '#8fa3a4', 1.0, 5.6, 2.7, 2.79, -6.7, -.1); b.box('plaster', '#d58c3a', 1.75, 5.55, 2.8, 5.0, -6.6, -.2); b.box('zinc', '#97867a', 1.4, 5.7, 5.0, 5.1, -6.7, -.1);
  for (const z of [-5, -1.9]) windowAt(b, 1.75, 1, z, 3.9, 1.1, .9);
  b.box('tile', '#b8c8c4', wx, 5.4, -.08, .015, -6.5, -.3);
  b.box('tile', '#2f7d76', wx, wx + .5, 0, .92, -5.2, -.9); b.box('wood', '#a8733f', wx - .08, wx + .55, .92, .97, -5.25, -.85);
  block(wx, wx + .5, -6.5, -.9, 1); block(1.72, 5.6, -6.65, -6.45, 5); block(1.72, 5.6, -.35, -.15, 5);
  // glass case with food, jars, crackers, gas and gallons
  b.box('window', '#dcebe8', wx + .02, wx + .4, .97, 1.42, -2.3, -1.1); b.box('plain', '#c9b28a', wx, wx + .42, 1.42, 1.45, -2.33, -1.07);
  for (let i = 0; i < 5; i++) { const z = -2.7 - i * .24; b.add(new THREE.CylinderGeometry(.075, .075, .2, 14), 'shiny', pick(['#e8b04a', '#c9552f', '#f1e2b6', '#9b5d2f']), wx + .2, 1.07, z); b.add(new THREE.CylinderGeometry(.08, .08, .04, 14), 'shiny', '#d7263d', wx + .2, 1.19, z); }
  for (let r = 0; r < 3; r++) { b.box('wood', '#a8733f', 5.0, 5.4, .6 + r * .5, .63 + r * .5, -5.6, -1.2); }
  const wares = [['tea_bottle', .1, 1], ['energy_drink', .09, 1.1], ['condensed_milk', .1, 1.25], ['instant_noodle_cup', .13, 1.15], ['chili_sauce', .1, 1], ['instant_noodle_pack', .16, 1]];
  for (const [k, [name, step, size]] of wares.entries()) { const at = [], r = k % 3, z0 = k < 3 ? -5.5 : -3.35; for (let z = z0; z < z0 + 2.05; z += step) for (const x of [5.08, 5.24]) at.push([x, .63 + r * .5, z, -Math.PI / 2 + rnd(-.15, .15), size]); place(scene, props[name], at, false); }
  place(scene, props.coffee_sachets, [0, 1, 2, 3].map((i) => [wx - .04, 2.13, -5.1 + i * .22, -Math.PI / 2, 1]), false);
  place(scene, props.water_gallon, [[2.42, .02, -5.6, 1], [2.42, .02, -5.95, 2], [2.1, .02, -5.8, 0]]);
  block(1.95, 2.6, -6.15, -5.4, .6);
  place(scene, props.gas_cylinder, [[2.45, .02, -6.28, -1.4], [2.12, .02, -6.25, -1.8]]);
  b.box('shiny', '#8a2f2a', wx + .1, wx + .36, .97, 1.17, -4.95, -4.55); b.box('plain', '#e8dcc0', wx + .09, wx + .1, 1.0, 1.14, -4.92, -4.74); b.box('plain', '#ddd', wx + .3, wx + .31, 1.17, 1.6, -4.6, -4.59);
  spots.radio = { x: 2.35, z: -4.7 };
  // bench
  const bench = (x, z, len, along, c = '#8d5f38') => { const w = .3; if (along) { b.box('wood', c, x - w / 2, x + w / 2, .43, .47, z - len / 2, z + len / 2); for (const e of [-1, 1]) b.box('wood', c, x - .11, x + .11, 0, .43, z + e * (len / 2 - .15) - .03, z + e * (len / 2 - .15) + .03); block(x - w / 2, x + w / 2, z - len / 2, z + len / 2, .5); } else { b.box('wood', c, x - len / 2, x + len / 2, .43, .47, z - w / 2, z + w / 2); for (const e of [-1, 1]) b.box('wood', c, x + e * (len / 2 - .15) - .03, x + e * (len / 2 - .15) + .03, 0, .43, z - .11, z + .11); block(x - len / 2, x + len / 2, z - w / 2, z + w / 2, .5); } };
  bench(2.2, -1.75, 1.5, true);
  const seats = [{ position: new THREE.Vector3(2.2, 0, -1.75), heading: -Math.PI / 2 }];
  const stripes = (g, w, h, cols) => { const n = 16; for (let i = 0; i < n; i++) { g.fillStyle = cols[i % 2]; g.fillRect(i * w / n, 0, w / n + 1, h); } };
  sign(5.9, .95, 1.2, 2.42, -3.4, -Math.PI / 2, (g, w, h) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#1762a8'; g.fillRect(0, h * .84, w, h * .16);
    g.lineJoin = 'round'; g.font = `${h * .52}px ${FONT}`; g.strokeStyle = '#ffc914'; g.lineWidth = 14; g.strokeText('WARUNG BU TINI', w / 2, h * .33); g.fillStyle = '#d7263d'; g.fillText('WARUNG BU TINI', w / 2, h * .33);
    g.fillStyle = '#1b1b2a'; g.font = `${h * .17}px ${FONT}`; g.fillText('NASI  •  KOPI  •  GALON  •  GAS  •  KABAR SATU GANG', w / 2, h * .71);
  }, scene);
  sign(.62, .5, wx - .06, .62, -1.6, -Math.PI / 2, (g, w, h) => { g.fillStyle = '#fff7cf'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b1b2a'; g.font = `${h * .17}px ${FONT}`; ['Hari ini bayar,', 'besok boleh utang.', '(besok baca lagi)'].forEach((t, i) => g.fillText(t, w / 2, h * (.24 + i * .26), w * .92)); });

  // ---- ojol stand on the west pavement --------------------------------------------------
  b.box('zinc', '#d97a28', -7.4, -2.6, 2.35, 2.42, .3, 2.7);
  for (const x of [-7.2, -2.8]) for (const z of [.5, 2.5]) b.add(new THREE.CylinderGeometry(.035, .035, 2.38, 8), 'plain', '#3a3f44', x, 1.18, z);
  bench(-5.4, .75, 2.6, false); block(-7.3, -7.1, .4, .6); block(-7.3, -7.1, 2.4, 2.6); block(-2.9, -2.7, 2.4, 2.6); block(-2.9, -2.7, .4, .6);
  seats.push({ position: new THREE.Vector3(-5.9, 0, .75), heading: 0 });
  sign(3.6, .55, -5.0, 2.12, 2.72, 0, (g, w, h) => { stripes(g, w, h, ['#22262b', '#22262b']); g.fillStyle = '#ffc914'; g.font = `${h * .5}px ${FONT}`; g.fillText('PANGKALAN OJOL', w / 2, h * .4); g.fillStyle = '#fff'; g.font = `${h * .24}px ${FONT}`; g.fillText('yang penting sampai', w / 2, h * .8); });
  b.box('brick', '#c9a98a', -26, -1.7, 0, 3.4, -.5, -.02);  block(-26, -1.7, -5, 0, 4); block(5.5, 26, -6.6, 0, 4);
  b.box('plaster', '#e3cfae', 5.55, 26, 0, 3.6, -6.6, -.2);
  // shopfronts along the road
  const shops = [[6, 11, '#c9552f', 'FOTOKOPI & LAMINATING'], [11.4, 16.4, '#1762a8', 'KONTER PULSA'], [16.8, 22, '#2f8f5b', 'APOTEK']];
  for (const [x0, x1, c, t] of shops) { b.box('zinc', '#aab0b2', x0 + .2, x1 - .2, 0, 2.3, -.22, -.16); sign(x1 - x0 - .3, .7, (x0 + x1) / 2, 2.85, -.17, 0, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = `${h * .5}px ${FONT}`; g.fillText(t, w / 2, h / 2, w * .92); }); }

  // parked motorbikes, one with Mas Yanto's bag
  place(scene, props.underbone_motorcycle, [[-6.3, 0, 1.8, .5], [-7.4, 0, 1.9, .62], [1.18, 0, -27.6, Math.PI]]);
  block(-6.8, -5.8, 1.2, 2.4, 1); block(-7.9, -6.9, 1.35, 2.5, 1); block(.85, 1.5, -28.5, -26.7, 1);
  // the bakso cart whose owner is always just away
  place(scene, props.bakso_cart_printed, [[5.2, 0, 1.15, 0]]); block(4.1, 6.3, .6, 1.7, 1); place(scene, props.market_umbrella, [[7.1, 0, 1.6, .3]]); block(7.0, 7.2, 1.5, 1.7, 3);
  place(scene, props.plastic_stool, [[6.75, 0, 1.0, .3], [7.6, 0, 1.2, 1], [7.4, 0, 2.2, 2], [2.35, 0, -3.95, .4]]); place(scene, props.plastic_chair, [[-3.35, 0, .72, .35], [11.0, 0, -16.55, Math.PI], [1.35, 0, -23.0, -1.7]]);
  place(scene, props.goods_sack, [[4.75, .02, -5.9, 0], [8.0, 0, -17.95, 2]]); block(7.6, 8.4, -18.3, -17.6, .9); block(1.15, 1.6, -23.3, -22.7, .9); block(-3.6, -3.1, .5, 1, .9); block(10.8, 11.25, -16.8, -16.2, .9);
  spots.bakso = { x: 5.2, z: 2.1 };
  place(scene, props.utility_pole, [[-9.2, 0, 2.7, Math.PI / 2]]); place(scene, props.small_mosque, [[-15, 1.2, -33, .5, 1.25]]);

  // banner over the mouth with the smiling logo
  for (const x of [-1.9, 1.62]) b.add(new THREE.CylinderGeometry(.04, .05, 4.4, 8), 'plain', '#6b6f72', x, 2.2, .35);
  sign(3.5, .85, -.14, 3.85, .36, 0, (g, w, h) => { g.fillStyle = '#f3ead6'; g.fillRect(0, 0, w, h); smile(g, h * .62, h * .42, h * .34); g.textAlign = 'left'; g.fillStyle = '#a8283a'; g.font = `${h * .33}px ${FONT}`; g.fillText('SENYUM RAKYAT', h * 1.15, h * .34); g.fillStyle = '#5b4d46'; g.font = `${h * .22}px ${FONT}`; g.fillText('peduli warga.', h * 1.17, h * .7); });
  spots.spanduk = { x: 0, z: 1.1 };

  // ---- side alley and the old man's house ----------------------------------------------
  b.box('plaster', '#cfd8c4', 6.7, 14.3, 0, 2.8, -15.99, -11.2); block(6.7, 14.3, -16, -11, 2.8); b.box('zinc', '#94897c', 6.4, 14.3, 2.8, 2.9, -16.4, -11.2);
  b.box('plaster', '#cdbb98', 9.2, 9.6, 0, 2.6, -24, -18.4); block(9.2, 9.6, -24, -18.4, 2.6);
  b.box('brick', '#b87f60', 14, 14.3, 0, 2.6, -21.3, -11); block(14, 14.6, -21.3, -11, 2.6); b.box('brick', '#a8755a', 9.6, 14.3, 0, 2.4, -21.3, -21); block(9.4, 14.6, -21.6, -21, 2.4);
  b.box('wood', '#5c4430', 10.1, 10.95, .02, 2.0, -16.03, -15.98); for (const x of [10.02, 10.95]) b.box('plain', '#ded8cb', x, x + .08, 0, 2.08, -16.05, -15.97);
  b.box('plain', '#ece6d8', 11.9, 13.0, .95, 1.95, -16.05, -15.98); b.box('window', '#5f7f8c', 11.96, 12.94, 1.01, 1.89, -16.07, -16.0);
  bench(12.4, -16.6, 1.3, false, '#9b7448'); seats.push({ position: new THREE.Vector3(12.4, 0, -16.6), heading: Math.PI });
  spots.pintuKakek = { x: 10.5, z: -16.55 };
  b.box('window', '#5f7f8c', 7.6, 8.5, 1.05, 1.9, -16.05, -15.98); b.box('plain', '#ece6d8', 7.53, 8.57, .98, 1.97, -16.03, -15.98);
  // washing line; index 7 is the extra white one that appears late at night
  for (const z of [-19.9, -19.2]) for (const x of [9.9, 13.7]) b.add(new THREE.CylinderGeometry(.02, .02, 2.1, 6), 'plain', '#4b4f52', x, 1.05, z);
  const cloths = [], line = (x, z, w, h, c) => { const g = new THREE.PlaneGeometry(w, h, 6, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 9 + x) * .025 * (1 - (p.getY(i) + h / 2) / h) * 2); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide, roughness: .95 })); m.position.set(x, 2.02 - h / 2, z); m.castShadow = true; scene.add(m); cloths.push(m); return m; };
  for (const z of [-19.9, -19.2]) b.box('plain', '#777', 9.9, 13.7, 2.02, 2.028, z - .004, z + .004);
  [[10.3, -19.9, .5, .7, '#c9552f'], [11.0, -19.9, .6, .8, '#e8e2d2'], [11.8, -19.9, .55, .65, '#3f6fa3'], [12.6, -19.9, .7, .9, '#8c7cc4'], [10.5, -19.2, .6, .75, '#ffc914'], [11.4, -19.2, .5, .6, '#2f7d76'], [13.1, -19.2, .6, .85, '#d98c8c']].forEach((a) => line(...a));
  const ghost = line(12.3, -19.2, .62, 1.5, '#fbfdff'); ghost.visible = false; ghost.material.emissive.set('#8fb4d8'); ghost.material.emissiveIntensity = .35;
  spots.jemuran = { x: 11.8, z: -18.6 };

  // ---- clutter that makes it an alley -------------------------------------------------
  const pot = (x, z, k = 1) => {
    b.add(new THREE.CylinderGeometry(.13 * k, .1 * k, .22 * k, 12), 'plain', pick(['#b5563a', '#e9e9e4', '#3a3f44', '#d9a441']), x, .11 * k, z);
    for (let i = 0; i < 9; i++) { const a = i * .7, g = new THREE.PlaneGeometry(.09 * k, .42 * k, 1, 3), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const t = p.getY(j) / (.42 * k) + .5; p.setZ(j, t * t * .14 * k); p.setX(j, p.getX(j) * (1 - t * .8)); } g.translate(0, .21 * k, 0); g.computeVertexNormals(); b.add(g, 'leaf', pick(['#4f7d3a', '#6b9a45', '#3d6b3a', '#7fae5a']), x, .2 * k, z, .35, a); }
  };
  for (const [x, z, k] of [[-1.42, -3.2, 1], [-1.42, -4.9, 1.2], [-1.45, -6.5, .9], [-1.45, -14, 1.1], [-1.45, -16.6, 1.2], [-1.45, -18.3, 1], [1.45, -7.2, 1.1], [1.45, -8.9, .9], [1.45, -19.0, 1], [1.45, -23.9, 1.2], [1.45, -25.2, 1], [-1.45, -32, 1.1], [-1.45, -33.4, .9], [1.45, -33, 1.2], [3.2, -16.25, 1], [5.2, -16.25, 1.2], [13.6, -16.5, 1.2], [9.9, -16.3, .9], [13.6, -20.6, 1.3]]) pot(x, z, k);
  const toren = (x, z, y) => { b.add(new THREE.CylinderGeometry(.5, .5, 1.1, 20), 'shiny', '#e0702a', x, y + .85, z); b.add(new THREE.CylinderGeometry(.2, .5, .2, 20), 'shiny', '#e0702a', x, y + 1.5, z); for (const e of [-1, 1]) for (const f of [-1, 1]) b.box('plain', '#555a5e', x + e * .35 - .03, x + e * .35 + .03, y, y + .32, z + f * .35 - .03, z + f * .35 + .03); };
  toren(-3.2, -8.5, 3.0); toren(3.6, -13.5, 3.0); toren(-3, -20, 2.95); toren(3.4, -27.3, 2.85); toren(3.6, -9, 5.4); toren(8.6, -13.6, 2.9);
  for (const [s, z, y] of [[-1, -7.0, 2.35], [1, -12.0, 2.4], [-1, -13.9, 4.3], [1, -21.3, 4.3], [1, -33, 4.2]]) { const x = s * (y > 3 ? 1.2 : 1.62); b.box('shiny', '#e9e9e4', x, x - s * .28, y, y + .5, z - .38, z + .38); b.add(new THREE.CylinderGeometry(.18, .18, .02, 18), 'plain', '#6a6e70', x - s * .285, y + .25, z - .08, 0, 0, Math.PI / 2); }
  // cables
  const wire = (a, c, sag, r = .011) => { const p = []; for (let i = 0; i <= 14; i++) { const t = i / 14; p.push(new THREE.Vector3(a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t - Math.sin(Math.PI * t) * sag, a[2] + (c[2] - a[2]) * t)); } b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 14, r, 4), 'plain', '#141516'); };
  for (const z of [-5.9, -17.4, -29.0]) { b.add(new THREE.CylinderGeometry(.06, .08, 6.2, 8), 'plain', '#7b766c', 1.5, 3.1, z); b.box('plain', '#55504a', .9, 1.55, 5.7, 5.78, z - .04, z + .04); block(1.4, 1.6, z - .1, z + .1, 6); }
  for (const [z0, z1] of [[2.6, -5.9], [-5.9, -17.4], [-17.4, -29], [-29, -36]]) for (let i = 0; i < 5; i++) wire([1.5 - i * .14, 5.75 - i * .1, z0], [1.5 - i * .14, 5.75 - i * .1, z1], rnd(.2, .7));
  for (const z of [-3, -8, -12.4, -20.5, -26, -32.5]) wire([-1.6, rnd(3.4, 4.6), z + rnd(-1, 1)], [1.5, rnd(4.6, 5.6), z + rnd(-2, 2)], rnd(.2, .5));
  for (const z of [-7.7, -11.5, -22.4, -30.6]) { // red and white bunting
    wire([-1.7, 2.95, z], [1.7, 2.95, z + .5], .28, .006);
    for (let i = 1; i < 14; i++) { const t = i / 14, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.09, 0, 0, .09, 0, 0, 0, -.2, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, .5, 1], 2)); g.computeVertexNormals(); b.add(g, 'cloth', i % 2 ? '#d7263d' : '#fafafa', -1.7 + 3.4 * t, 2.95 - Math.sin(Math.PI * t) * .28, z + .5 * t, rnd(-.3, .3)); }
  }
  // clothes drying upstairs, a broom, a bird cage, crates, sandals, a bucket
  for (const [x, z, c] of [[-.88, -2.2, '#3f6fa3'], [-.88, -3.1, '#e8e2d2'], [-.88, -13.2, '#ffc914'], [-.88, -14.3, '#c9552f'], [-.68, -28.6, '#d98c8c'], [-.68, -30.2, '#2f7d76'], [.88, -32.2, '#8c7cc4'], [.88, -33.8, '#e9e4da']]) b.box('cloth', c, x - .015, x + .015, 2.95, 3.55, z - .27, z + .27);
  b.add(new THREE.CylinderGeometry(.012, .012, 1.3, 6), 'wood', '#a8733f', -1.55, .72, -23.6, 0, 0, .12); b.add(new THREE.ConeGeometry(.1, .3, 10), 'leaf', '#c9a25a', -1.47, .16, -23.6);
  b.add(new THREE.CylinderGeometry(.13, .11, .24, 16), 'shiny', '#1762a8', 1.42, .12, -21.6); b.add(new THREE.CylinderGeometry(.12, .12, .3, 12), 'wood', '#b98a4a', -1.35, 2.3, -10.7); b.add(new THREE.ConeGeometry(.14, .14, 12), 'wood', '#8d5f38', -1.35, 2.52, -10.7);
  for (const [x, z] of [[-1.25, -1.35], [-1.25, -9.4], [1.2, -9.8], [1.25, -20.4], [-1.25, -25.6], [-1.25, -34.3]]) for (const e of [0, .12]) b.box('plain', pick(['#1b1b1d', '#2f8f5b', '#1762a8', '#8a4a3a']), x, x + .24, .01, .03, z + e, z + e + .085);
  for (let i = 0; i < 3; i++) b.box('plain', ['#c9302c', '#1762a8', '#c9302c'][i], 13.2, 13.75, i * .28, i * .28 + .26, -20.9, -20.5); block(13.2, 13.75, -20.9, -20.5, .9);
  // stickers and a poster
  const sticker = (x, y, z, ry, bg, lines) => sign(.34, .22, x, y, z, ry, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = `${h * .3}px ${FONT}`; lines.forEach((t, i) => g.fillText(t, w / 2, h * (.32 + i * .38), w * .9)); });
  sticker(-1.69, 1.2, -5.4, Math.PI / 2, '#c9302c', ['SEDOT WC', '24 JAM']); sticker(-1.69, 1.35, -11.4, Math.PI / 2, '#1762a8', ['BADUT', 'ULANG TAHUN']); sticker(1.69, 1.3, -11.5, -Math.PI / 2, '#2f8f5b', ['GADAI BPKB', 'CEPAT']); sticker(1.69, 1.25, -25.0, -Math.PI / 2, '#c9302c', ['SEDOT WC', 'LAIN LAGI']); sticker(1.69, 1.1, -30.3, -Math.PI / 2, '#d9861c', ['LOWONGAN', 'TANPA IJAZAH']);
  sign(.6, .8, -1.69, 1.5, -17.9, Math.PI / 2, (g, w, h) => { g.fillStyle = '#ffc914'; g.fillRect(0, 0, w, h); smile(g, w / 2, h * .22, w * .26); g.fillStyle = '#1b1b2a'; g.font = `${h * .1}px ${FONT}`; ['BUTUH DANA?', 'KAMI TAHU.', 'Kami selalu tahu.'].forEach((t, i) => g.fillText(t, w / 2, h * (.55 + i * .15), w * .9)); });

  // Pak Lurah, asleep in the middle of the road
  const cat = new THREE.Group(), fur = new THREE.MeshStandardMaterial({ color: '#d8792c', roughness: 1 }), dark = new THREE.MeshStandardMaterial({ color: '#a8541a', roughness: 1 }), cream = new THREE.MeshStandardMaterial({ color: '#f5dcb8', roughness: 1 });
  const lump = (m, x, y, z, a, c, d) => { const o = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), m); o.position.set(x, y, z); o.scale.set(a, c, d); o.castShadow = o.receiveShadow = true; cat.add(o); return o; };
  const belly = lump(fur, 0, .085, 0, .19, .1, .135); lump(fur, .15, .085, .07, .075, .065, .07); lump(cream, .2, .07, .105, .035, .028, .035);
  for (const e of [-.035, .035]) { const o = new THREE.Mesh(new THREE.ConeGeometry(.024, .05, 6), dark); o.position.set(.14 + e, .15, .06 - e * .6); cat.add(o); }
  for (let i = -2; i < 3; i++) lump(dark, i * .06 - .03, .1, 0, .013, .088, .125);
  const tail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-.16, .05, -.03], [-.2, .04, .08], [-.1, .035, .17], [.04, .035, .19]].map((p) => new THREE.Vector3(...p))), 16, .024, 8), dark); tail.castShadow = true; cat.add(tail);
  cat.position.set(-.1, 0, -15.0); cat.rotation.y = .5; scene.add(cat); spots.kucing = { x: -.1, z: -15.0 };

  // ---- skyline: another Jakarta just behind the roofs --------------------------------------
  const [tc, tg] = makeCanvas(128, 256); tg.fillStyle = '#8fa9ba'; tg.fillRect(0, 0, 128, 256); const [ec, eg] = makeCanvas(128, 256); eg.fillStyle = '#000'; eg.fillRect(0, 0, 128, 256);
  for (let y = 0; y < 256; y += 8) for (let x = 0; x < 128; x += 8) { const v = rnd(95, 165); tg.fillStyle = `rgb(${v * .8},${v},${v * 1.12})`; tg.fillRect(x + 1, y + 2, 6, 5); if (rnd() < .34) { eg.fillStyle = pick(['#ffdf9a', '#fff1c9', '#bcd8ff']); eg.fillRect(x + 1, y + 2, 6, 5); } }
  const glass = new THREE.MeshStandardMaterial({ map: texture(tc, true), emissiveMap: texture(ec, true), emissive: '#ffffff', emissiveIntensity: 0, roughness: .35 });
  for (const [x, z, w, h] of [[-14, -62, 11, 46], [2, -78, 13, 62], [17, -66, 10, 38], [32, -58, 12, 52], [-32, -56, 12, 34], [46, -40, 12, 40], [-46, -36, 12, 44], [-20, 52, 14, 30], [8, 58, 16, 44], [34, 50, 14, 36]]) {
    const g = new THREE.BoxGeometry(w, h, w); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 8, uv.getY(i) * h / 16);
    const m = new THREE.Mesh(g, glass); m.position.set(x, h / 2 - 1, z); scene.add(m);
  }
  // rows of roofs so the alley sits in a neighbourhood
  for (let i = 0; i < 70; i++) { const s = rnd() < .5 ? -1 : 1, x = s * rnd(9, 34), z = rnd(-52, -8); if (s > 0 && x < 17 && z > -24) continue; const h = rnd(2.6, 5.4), w = rnd(4, 7); b.box('plaster', pick(['#d8c3a0', '#b9c2b4', '#c99a80', '#dcd6c8', '#a9b8bf']), x, x + s * w, 0, h, z, z + w); b.box('zinc', pick(['#a5673f', '#8f8378', '#b5563a', '#7e8f93']), x - .3, x + s * w + .3, h, h + .14, z - .3, z + w + .3); }
  for (let x = -30; x < 30; x += rnd(6, 9)) { const h = rnd(5, 9), w = rnd(5, 7); b.box('plaster', pick(['#d8c3a0', '#c9d0cc', '#c98f7a', '#b7c0c9']), x, x + w, 0, h, 16, 22); for (let y = 1.6; y < h - 1; y += 2.1) b.box('window', '#5f7f8c', x + .6, x + w - .6, y, y + 1.1, 15.95, 16); }

  b.finish(scene);

  // ---- traffic ---------------------------------------------------------------------------
  const traffic = [];
  const rider = (jacket, helmet) => { const g = single(props.underbone_motorcycle), put = (geo, c, x, y, z, rx = 0) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: c, roughness: .8 })); m.position.set(x, y, z); m.rotation.x = rx; m.castShadow = true; g.add(m); };
    put(new THREE.CapsuleGeometry(.17, .34, 6, 14), jacket, 0, 1.12, -.22, .12); put(new THREE.SphereGeometry(.15, 18, 14), helmet, 0, 1.56, -.16); put(new THREE.BoxGeometry(.2, .09, .1), '#1b1f24', 0, 1.56, -.06);
    for (const e of [-1, 1]) { put(new THREE.CapsuleGeometry(.05, .44, 4, 8), jacket, e * .22, 1.12, .08, -1.15); put(new THREE.CapsuleGeometry(.075, .32, 4, 8), '#2c3038', e * .15, .74, .02, 1.35); put(new THREE.CapsuleGeometry(.06, .34, 4, 8), '#2c3038', e * .16, .48, .2, -.1); } return g; };
  const kinds = [() => single(props.angkot), () => rider('#f07a13', '#f07a13'), () => rider('#33506b', '#22262b'), () => single(props.pickup_truck), () => rider('#c9552f', '#e9e9e4'), () => rider('#2f2f35', '#1762a8')];
  for (let i = 0; i < 14; i++) { const right = i % 2 === 0, m = kinds[(i * 5 + (i >> 1)) % 6](); m.rotation.y = right ? Math.PI / 2 : -Math.PI / 2; m.position.set(-38 + (i * 76) / 14 + rnd(-2, 2), -.12, right ? rnd(9.3, 11.6) : rnd(4.8, 7)); scene.add(m); traffic.push({ m, dir: right ? 1 : -1, v: rnd(5, 8.5) }); }

  // ---- lights -------------------------------------------------------------------------------
  const hemi = new THREE.HemisphereLight('#dfeaf2', '#8b8068', 1), sun = new THREE.DirectionalLight('#fff', 2);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = .02; sun.shadow.bias = -.0003; sun.shadow.radius = 3;
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 60 });
  scene.add(hemi, sun, sun.target);
  const lamps = [[2.9, 2.3, -3.2, 9, '#ffd9a0'], [-.2, 3.0, -12.5, 7, '#ffcf8a'], [-.9, 2.4, -25.0, 7, '#ffcf8a'], [11, 2.5, -17.4, 7, '#ffd9a0'], [-5, 2.1, 1.6, 8, '#fff0d0'], [-3.2, 2.1, -25.6, 5, '#ffe2b0']].map(([x, y, z, r, c]) => { const l = new THREE.PointLight(c, 0, r, 1.6); l.position.set(x, y, z); scene.add(l); const m = new THREE.Mesh(new THREE.SphereGeometry(.035, 12, 8), new THREE.MeshBasicMaterial({ color: c })); m.position.copy(l.position); scene.add(m); l.bulb = m; return l; });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { photo: { value: photo }, siang: { value: 1 }, a: { value: new THREE.Color() }, b: { value: new THREE.Color() } }, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D photo;uniform float siang;uniform vec3 a;uniform vec3 b;varying vec3 p;void main(){vec3 d=normalize(p);vec3 dusk=mix(b,a,smoothstep(0.,.55,d.y));vec2 uv=vec2(atan(d.z,d.x)*.15915494+.5,asin(mix(.42,1.,clamp(d.y,0.,1.)))*.31830989+.5);vec3 c=min(texture2D(photo,uv).rgb,vec3(3.))*.88;float g=dot(c,vec3(.3,.6,.1));c=mix(c,vec3(1.,.97,.9)*g,smoothstep(.8,2.5,g));gl_FragColor=vec4(mix(dusk,c,siang*smoothstep(-.02,.12,d.y)),1.);\n#include <colorspace_fragment>\n}' }));
  scene.add(dome);
  scene.fog = new THREE.Fog('#cfe3ee', 25, 130);

  //          jam   atas       cakrawala  matahari   kuat hemi env  lampu
  const SKY = [[5, '#2b3a63', '#e89a70', '#ffb27a', .5, .35, .45, 1], [6.3, '#6f9fcb', '#f7cfa0', '#ffd0a0', 1.9, .65, 1.35, .25], [8, '#5f9fd6', '#dfeaf0', '#fff0e0', 2.6, .55, 1.75, 0], [12, '#4c94d4', '#d5e6ee', '#fff4e8', 3.0, .7, 1.95, 0], [15.5, '#5b98cc', '#ecdcc0', '#ffeacc', 2.6, .6, 1.75, 0],
    [17.4, '#5a6fa8', '#f5a45f', '#ff9a4d', 2.0, .8, 1.1, .35], [18.3, '#2a2f5c', '#c4604f', '#ff7a4a', .5, .75, .6, .9], [19.2, '#0e1432', '#2b3157', '#8fa8e0', .45, .75, .55, 1], [24, '#080c20', '#1a2040', '#8fa8e0', .4, .6, .4, 1]];
  const C = (i, k) => (SKY[i].c ??= {})[k] ??= new THREE.Color(SKY[i][k]);
  function light(hour, focus) {
    let i = 0; while (i < SKY.length - 2 && SKY[i + 1][0] < hour) i++;
    const A = SKY[i], Z = SKY[i + 1], t = THREE.MathUtils.clamp((hour - A[0]) / (Z[0] - A[0]), 0, 1), mix = (k) => A[k] + (Z[k] - A[k]) * t;
    dome.material.uniforms.a.value.lerpColors(C(i, 1), C(i + 1, 1), t); dome.material.uniforms.b.value.lerpColors(C(i, 2), C(i + 1, 2), t); scene.fog.color.copy(dome.material.uniforms.b.value);
    sun.color.lerpColors(C(i, 3), C(i + 1, 3), t); sun.intensity = mix(4); hemi.intensity = mix(5); hemi.color.lerpColors(C(i, 1), C(i + 1, 2), .6); scene.environmentIntensity = mix(6);
    const day = THREE.MathUtils.clamp((hour - 6) / 12, 0, 1), a = hour > 18.7 ? 1.1 : (day - .5) * 2.5;      // east is +x, where the sun rises
    sun.position.set(-Math.sin(a) * 26, 6 + Math.cos(a) * 24, 9).add(focus); sun.target.position.copy(focus);
    dome.material.uniforms.siang.value = THREE.MathUtils.smoothstep(hour, 5.8, 7.5) * (1 - THREE.MathUtils.smoothstep(hour, 16, 17.8));
    const n = mix(7); lamps.forEach((l, k) => { const on = k === 5 ? Math.max(n, .55) : n; l.intensity = on * 14 * (k === 1 ? .8 + .2 * (Math.sin(hour * 900) > -.92) : 1); l.bulb.material.color.set(on > .2 ? '#fff3d6' : '#b9b4a6'); });
    b.material('window').emissiveIntensity = n * .75; b.material('lamp').emissiveIntensity = n; glass.emissiveIntensity = n * .9;
    return n;
  }

  let clock = 0;
  function update(dt, hour) {
    clock += dt;
    belly.scale.y = .1 + Math.sin(clock * 1.8) * .004;
    cloths.forEach((c, i) => { c.rotation.x = Math.sin(clock * 1.3 + i) * .05; });
    ghost.position.z = -19.2 + Math.sin(clock * .9) * .04;
    const jam = (hour > 7 && hour < 9) || (hour > 17 && hour < 19) ? .25 : hour > 22 ? 1.5 : 1;
    for (const c of traffic) { c.m.position.x += c.dir * c.v * jam * dt; if (c.m.position.x * c.dir > 40) c.m.position.x = -40 * c.dir; }
  }
  return { solid, doors, seats, spots, front, ghost, cat, light, update, room: { x0: kx1, x1: kx0 - .12, z0: kz0, z1: kz1, door: { x: kx0, z: dz } }, gallon: () => single(props.water_gallon), bag: () => single(props.delivery_bag, (m) => { const c = m.clone(); if (c.color.g > c.color.r * 1.5) c.color.set('#f07a13'); return c; }) };
}
