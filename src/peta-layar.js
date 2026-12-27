import { FONT } from './bahan.js';
import { BIS, BLOK, DATAR, TEGAK, TEMPAT, TEPI, petak, rute } from './peta.js';

// Peta kecil di pojok dan peta besar (tombol M). Gambar dasarnya dibuat sekali saja.
const SKALA = 4, X = TEPI.x0 - 12, Z = TEPI.z0 - 14, L = TEPI.x1 - TEPI.x0 + 24, T = TEPI.z1 - TEPI.z0 + 26;
let dasar;
function buatDasar() {
  dasar = Object.assign(document.createElement('canvas'), { width: L * SKALA, height: T * SKALA }); const g = dasar.getContext('2d'), kotak = (w, x0, x1, z0, z1) => { g.fillStyle = w; g.fillRect((x0 - X) * SKALA, (z0 - Z) * SKALA, (x1 - x0) * SKALA, (z1 - z0) * SKALA); };
  g.fillStyle = '#ddd6c6'; g.fillRect(0, 0, dasar.width, dasar.height); kotak('#8ea7a6', X, X + L, Z, -118);
  const j0 = TEGAK[0].p - 3, j1 = TEGAK[3].p + 3; for (const d of DATAR) kotak('#fff', j0, j1, d.p - d.l / 2, d.p + d.l / 2); for (const t of TEGAK) kotak('#fff', t.p - t.l / 2, t.p + t.l / 2, DATAR[0].p - 3, DATAR[3].p + 3);
  for (const [a, b, c, d] of BLOK) kotak('#e9e4d6', a, b, c, d); for (const r of petak().rumah) kotak(r.toko ? '#c7a98f' : '#cfc6b3', r.x0 + .2, r.x1 - .2, r.z0 + .2, r.z1 - .2);
  for (const [a, b, c, d] of [[-6.7, -1.7, -36, 0], [1.7, 6.7, -36, -18.4], [1.7, 6.7, -16, 0], [5.6, 26, -6.6, 0], [-26, -6.7, -5, 0]]) kotak('#d9a441', a, b, c, d);
  for (const t of Object.values(TEMPAT)) if (t.lahan) kotak('#a9c7a2', ...t.lahan);
}
const ke = ([x, z]) => [(x - X) * SKALA, (z - Z) * SKALA];

/** Gambar peta. s: { x, z, h, tujuan: [x, z] | null, motor: [x, z] | null } */
function lukis(g, s, besar) {
  g.drawImage(dasar, 0, 0); g.lineJoin = g.lineCap = 'round'; const k = besar ? 1 : 1.6;
  if (s.tujuan) { const r = rute([s.x, s.z], s.tujuan).titik.map(ke); g.strokeStyle = '#1762a8'; g.lineWidth = 9 * k; g.beginPath(); r.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const t of Object.values(TEMPAT)) { const [x, y] = ke(t.lahan ? [(t.lahan[0] + t.lahan[1]) / 2, (t.lahan[2] + t.lahan[3]) / 2] : t === TEMPAT.gang ? [0, -16] : t.di); g.fillStyle = t === TEMPAT.gang ? '#d7263d' : '#1b1b2a'; g.beginPath(); g.arc(x, y, 15 * k, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `${19 * k}px ${FONT}`; g.fillText(t.ikon, x, y + 1); if (besar) { g.font = `24px ${FONT}`; g.lineWidth = 6; g.strokeStyle = '#fff'; g.strokeText(t.nama, x, y + 34); g.fillStyle = '#1b1b2a'; g.fillText(t.nama, x, y + 34); } }
  if (besar) { g.fillStyle = '#5c5c6b'; g.font = `600 19px Figtree, sans-serif`; DATAR.forEach((d, i) => g.fillText(d.nama, ...ke([[30, 100, 106, 40][i], d.p]))); for (const t of TEGAK) { g.save(); g.translate(...ke([t.p, -84])); g.rotate(-Math.PI / 2); g.fillText(t.nama, 0, 0); g.restore(); } }
  if (besar) for (const r of BIS) for (const [, p] of r.halte) { const [x, y] = ke(p); g.fillStyle = '#1762a8'; g.fillRect(x - 13, y - 13, 26, 26); g.fillStyle = '#ffc914'; g.font = `18px ${FONT}`; g.fillText(r.nama, x, y + 1); }
  const titik = (p, w, r) => { const [x, y] = ke(p); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, (r + 4) * k, 0, 7); g.fill(); g.fillStyle = w; g.beginPath(); g.arc(x, y, r * k, 0, 7); g.fill(); };
  if (s.motor) titik(s.motor, '#f07a13', 10); if (s.tujuan) titik(s.tujuan, '#ffc914', 14);
  const [x, y] = ke([s.x, s.z]); g.save(); g.translate(x, y); g.rotate(Math.PI - s.h); g.fillStyle = '#d7263d'; g.strokeStyle = '#fff'; g.lineWidth = 5 * k; g.beginPath(); g.moveTo(0, -20 * k); g.lineTo(14 * k, 15 * k); g.lineTo(0, 7 * k); g.lineTo(-14 * k, 15 * k); g.closePath(); g.stroke(); g.fill(); g.restore();
}
/** Peta kecil: potongan sekitar pemain. */
export function petaKecil(c, s) {
  if (!dasar) buatDasar(); const n = c.width, g = c.getContext('2d'), z = .55, [x, y] = ke([s.x, s.z]); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#ddd6c6'; g.fillRect(0, 0, n, n); g.setTransform(z, 0, 0, z, n / 2 - x * z, n / 2 - y * z); lukis(g, s, false);
  if (s.tujuan) { const [a, b] = ke(s.tujuan), dx = (a - x) * z, dy = (b - y) * z, d = Math.max(Math.abs(dx), Math.abs(dy)), m = n / 2 - 16; if (d > m) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#ffc914'; g.strokeStyle = '#1b1b2a'; g.lineWidth = 3; g.beginPath(); g.arc(n / 2 + dx / d * m, n / 2 + dy / d * m, 10, 0, 7); g.fill(); g.stroke(); } }
}
export function petaBesar(c, s) { if (!dasar) buatDasar(); c.width = dasar.width; c.height = dasar.height; lukis(c.getContext('2d'), s, true); }
