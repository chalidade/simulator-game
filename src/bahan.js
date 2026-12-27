import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Bahan bangunan bersama: permukaan yang digambar sendiri, penggabung bentuk, dan papan tulisan.

let seed = 11;
export const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const v = seed / 2147483647; return b === undefined ? v * a : a + v * (b - a); };
export const pick = (a) => a[Math.floor(rnd(a.length))];
export const makeCanvas = (w, h = w) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); return [c, c.getContext('2d')]; };
export const texture = (c, repeat) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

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
  genteng(g) {
    g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 16; r++) for (let c = 0; c < 16; c++) { const v = rnd(180, 245), q = g.createLinearGradient(c * 32, 0, c * 32 + 32, 0); q.addColorStop(0, `rgb(${v * .6},${v * .6},${v * .6})`); q.addColorStop(.5, `rgb(${v},${v},${v})`); q.addColorStop(1, `rgb(${v * .7},${v * .7},${v * .7})`); g.fillStyle = q; g.fillRect(c * 32, r * 32, 32, 28); }
  },
  aspal(g) {
    g.fillStyle = '#d6d6d6'; g.fillRect(0, 0, 512, 512); speckle(g, 16000, 110, 255, .28);
    for (let i = 0; i < 7; i++) { g.fillStyle = `rgba(95,95,98,${rnd(.08, .22)})`; g.fillRect(rnd(512), rnd(512), rnd(30, 150), rnd(30, 110)); }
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
const SCALE = { genteng: 2.4, aspal: 7, rumput: 3, plaster: 2.6, brick: 1.7, ground: 3, zinc: 2, wood: 1.6, tile: 1.6 };

/** Collects static boxes and shapes, then merges them into one mesh per surface. */
export class Builder {
  /** ringan: tanpa relief, untuk bangunan yang jarang dilihat dari dekat. `dari` meminjamkan gambarnya. */
  constructor({ ringan = false, dari = null } = {}) { this.parts = {}; this.mats = {}; this.ringan = ringan; this.dari = dari; }
  material(key) {
    if (this.mats[key]) return this.mats[key];
    const o = { vertexColors: true, roughness: .92, side: THREE.FrontSide };
    if (this.ringan && this.dari?.mats[key]?.map) o.map = this.dari.mats[key].map;
    else if (DRAW[key]) {
      const [c, g] = makeCanvas(1024); g.scale(2, 2); DRAW[key](g); grain(g, GRAIN[key] ?? .1);
      o.map = texture(c, true); if (!this.ringan) { o.bumpMap = o.map; o.bumpScale = BUMP[key] ?? 1; }
    }
    if (key === 'zinc' || key === 'tile') o.roughness = .55; if (key === 'kaca') o.roughness = .25;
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
      m.castShadow = !['window', 'kaca', 'ground', 'aspal', 'rumput', 'lamp'].includes(k); m.receiveShadow = true;
      g.add(m);
    }
    parent.add(g);
    return g;
  }
}

/** Text on a flat board. */
export function board(w, h, draw, res = 256) {
  const [c, g] = makeCanvas(Math.round(w * res), Math.round(h * res));
  g.textAlign = 'center'; g.textBaseline = 'middle';
  draw(g, c.width, c.height);
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: texture(c), roughness: .9, side: THREE.DoubleSide, transparent: true, alphaTest: .4 }));
}
/** Karung goni lunak, rebah memanjang ke z, lehernya terikat di ujung +z. Panjang 1. */
export function bentukKarung(gemuk = .42) {
  const g = new THREE.SphereGeometry(1, 36, 28).rotateX(Math.PI / 2), p = g.attributes.position, tumpul = (v, e) => Math.sign(v) * Math.abs(v) ** e;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(y, x), r = Math.hypot(x, y), t = tumpul(z, .8) * .5, leher = Math.min(1, Math.max(0, (t - .36) / .1)), l = r ** .55 * gemuk * (1 - .72 * Math.sin(leher * Math.PI / 2) * (t < .47 ? 1 : .8)) * (1 + .035 * Math.sin(a * 5 + z * 4) + .02 * Math.sin(a * 9 - z * 7) + leher * .12 * Math.sin(a * 11));
    p.setXYZ(i, Math.cos(a) * l, Math.sin(a) * l * .84 - .05 * (1 - (t * 2) ** 2), t);
  }
  g.computeVertexNormals(); return g;
}
let goni;
export function bahanKarung() {
  if (goni) return goni; const [c, g] = makeCanvas(256, 256); g.fillStyle = '#c3a26c'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 4) { g.fillStyle = `rgba(92, 66, 32, ${.1 + rnd(0, .16)})`; g.fillRect(i, 0, 1.6, 256); g.fillStyle = `rgba(245, 224, 176, ${.08 + rnd(0, .14)})`; g.fillRect(0, i, 256, 1.6); }
  for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(88, 62, 30, ${rnd(.03, .1)})`; g.beginPath(); g.ellipse(rnd(0, 256), rnd(0, 256), rnd(8, 34), rnd(5, 18), rnd(0, 3), 0, 7); g.fill(); }
  const t = texture(c, true); t.repeat.set(5, 4); return goni = new THREE.MeshStandardMaterial({ map: t, roughness: 1 });
}
export const FONT = '"Lilita One", "Arial Rounded MT Bold", "Arial Black", sans-serif';
export function smile(g, x, y, s) {
  g.fillStyle = '#d7263d'; g.beginPath(); g.moveTo(x - s, y - s * .25); g.quadraticCurveTo(x, y + s * .1, x + s, y - s * .25); g.quadraticCurveTo(x, y + s * 1.25, x - s, y - s * .25); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - s * .72, y - s * .03); g.quadraticCurveTo(x, y + s * .22, x + s * .72, y - s * .03); g.quadraticCurveTo(x, y + s * .62, x - s * .72, y - s * .03); g.fill();
}
