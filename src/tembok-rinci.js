import * as THREE from 'three';
import { Builder, FONT, makeCanvas, texture } from './bahan.js';
import { TEMPAT } from './peta.js';

// Sisi samping ruko yang tadinya tembok polos, untuk tingkat Ultra: kolom, pita lantai, jendela berteralis, AC, pipa, iklan cat, dan isi atap.
// Semuanya menempel di luar bangunan yang sudah ada, jadi tabrakan dan pintunya tidak berubah.

const acakan = (n) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
/**
 * Satu sisi tembok. x, z: sudut kirinya dilihat dari depan; hadap: arah luarnya, [nx, nz] sejajar sumbu; l lebar, h tinggi; lantai: tinggi tiap lantai dalam meter.
 * iklan: { u0, u1, y0, y1 } bagian yang tidak diberi jendela
 */
function sisi(b, { x, z, hadap: [nx, nz], l, h, lantai, warna, nomor, iklan, pintu }) {
  const ux = nz, uz = -nx, T = (u, v) => [x + ux * u + nx * v, z + uz * u + nz * v];      // u ke kanan, v ke luar
  const K = (k, c, u0, u1, y0, y1, v0, v1) => { const [a, p] = T(u0, v0), [d, q] = T(u1, v1); b.box(k, c, Math.min(a, d), Math.max(a, d), y0, y1, Math.min(p, q), Math.max(p, q)); };
  const pipa = (u, y0, y1, r, c, v = r + .03) => { const [a, p] = T(u, v); b.add(new THREE.CylinderGeometry(r, r, y1 - y0, 8), 'plain', c, a, (y0 + y1) / 2, p); for (let y = y0 + .8; y < y1; y += 2.2) K('plain', '#6d6a64', u - r - .02, u + r + .02, y, y + .05, 0, v + r + .012); };
  const kipas = (u, y, v, r) => { const [a, p] = T(u, v); b.add(new THREE.CylinderGeometry(r, r, .02, 18), 'plain', '#3c4144', a, y, p, nz ? Math.PI / 2 : 0, 0, nx ? Math.PI / 2 : 0); b.add(new THREE.CylinderGeometry(r * .3, r * .3, .035, 10), 'plain', '#8b9092', a, y, p, nz ? Math.PI / 2 : 0, 0, nx ? Math.PI / 2 : 0); };
  const n = Math.max(2, Math.round(l / 3.6)), pias = l / n, kosong = (u0, u1, y0, y1) => iklan && u1 > iklan.u0 && u0 < iklan.u1 && y1 > iklan.y0 && y0 < iklan.y1;
  for (let i = 0; i <= n; i++) { const u = Math.min(l - .17, Math.max(.17, i * pias)); if (!kosong(u - .17, u + .17, lantai[0] + 1, h - .5)) K('plaster', warna.kolom, u - .17, u + .17, 0, h, 0, .1); else { K('plaster', warna.kolom, u - .17, u + .17, 0, iklan.y0 - .06, 0, .1); K('plaster', warna.kolom, u - .17, u + .17, iklan.y1 + .06, h, 0, .1); } }
  K('plain', '#6f695f', 0, l, 0, .42, 0, .125); K('plain', warna.pita, -.08, l + .08, h - .1, h + .16, -.1, .24);
  for (const y of lantai.slice(1)) if (!iklan || y < iklan.y0 || y > iklan.y1) { K('plaster', warna.pita, 0, l, y - .13, y + .13, 0, .14); K('plain', '#8d867a', 0, l, y - .16, y - .13, 0, .11); }
  lantai.forEach((y, t) => { for (let i = 0; i < n; i++) {
    const q = acakan(nomor * 31 + t * 7 + i), m = (i + .5) * pias, w = Math.min(1.7, pias - 1.1), a = y + (t ? .95 : 1.35), atas = a + (t ? 1.35 : .8), u0 = m - w / 2, u1 = m + w / 2;
    if (kosong(u0, u1, a, atas)) continue; if (!t && pintu === i) { K('plain', '#4e5a5e', m - .55, m + .55, .02, 2.2, 0, .05); K('plain', '#3a4346', m - .48, m + .48, .08, 2.12, .05, .07); K('plain', '#9aa0a0', m + .3, m + .36, 1.0, 1.16, .07, .11); K('plaster', warna.pita, m - .8, m + .8, 2.35, 2.45, 0, .7); continue; }
    if (q < .14) { K('plaster', '#a9a294', u0, u1, a, atas, 0, .02); continue; }      // jendela yang sudah ditembok
    K('plain', '#f0ece0', u0 - .07, u1 + .07, a - .07, atas + .07, 0, .05); K(q > .72 ? 'window' : 'kaca', '#5b737e', u0, u1, a, atas, .05, .058);
    for (let j = 1; j < (w > 1.3 ? 3 : 2); j++) { const u = u0 + w * j / (w > 1.3 ? 3 : 2); K('plain', '#f0ece0', u - .025, u + .025, a, atas, .05, .075); } if (t) K('plain', '#f0ece0', u0, u1, atas - .4, atas - .36, .05, .072);
    K('plaster', warna.pita, u0 - .14, u1 + .14, a - .15, a - .07, 0, .17); K('plaster', warna.pita, u0 - .2, u1 + .2, atas + .12, atas + .2, 0, .46);
    if (q > .4 && q < .75) for (let j = 0; j < 7; j++) { const u = u0 + .06 + (w - .12) * j / 6; K('plain', '#3b3f42', u - .008, u + .008, a - .02, atas + .02, .13, .146); if (j < 3) K('plain', '#3b3f42', u0, u1, a + .15 + j * .45 * (atas - a) / 1.35, a + .165 + j * .45 * (atas - a) / 1.35, .13, .146); }
    if (q > .55 && t) { const s = q > .78 ? u1 + .42 : u0 - .42, y1 = a - .5; if (s > .5 && s < l - .5) { K('shiny', '#e4e3dc', s - .38, s + .38, y1, y1 + .52, .12, .42); kipas(s - .08, y1 + .26, .425, .19); for (const e of [-.28, .28]) K('plain', '#55595b', s + e - .015, s + e + .015, y1 - .05, y1, 0, .42); pipa(s + .3, Math.max(.5, y1 - 2.4), y1, .014, '#d9d5c8'); } }
  } });
  pipa(.62, .1, h - .2, .055, '#c9c5ba'); pipa(l - .62, .1, h - .2, .055, '#a9a598'); pipa(l - .82, .1, h * .62, .035, '#c9c5ba'); const [px, pz] = T(.62, .12); b.add(new THREE.CylinderGeometry(.13, .07, .22, 10), 'plain', '#c9c5ba', px, h - .15, pz);
}
/** Isi atap: tembok keliling, rumah tangga, tangki air, unit AC besar, antena. */
function atap(b, x0, x1, z0, z1, y, warna) {
  for (const [a, c, d, e] of [[x0, x1, z0, z0 + .16], [x0, x1, z1 - .16, z1], [x0, x0 + .16, z0, z1], [x1 - .16, x1, z0, z1]]) { b.box('plaster', warna.pita, a, c, y, y + .85, d, e); b.box('plain', '#a8a194', a - .04, c + .04, y + .85, y + .92, d - .04, e + .04); }
  const X = x1 - x0, Z = z1 - z0, ux = x0 + X * .62, uz = z0 + Z * .3; b.box('plaster', warna.kolom, ux, ux + 2.6, y, y + 2.5, uz, uz + 2.4); b.box('plain', warna.pita, ux - .2, ux + 2.8, y + 2.5, y + 2.62, uz - .2, uz + 2.6); b.box('plain', '#4e5a5e', ux - .03, ux, y + .05, y + 2, uz + .7, uz + 1.6);
  for (const [k, c] of [[0, '#e0702a'], [1.35, '#e0702a']]) { const tx = x0 + X * .24 + k, tz = z0 + Z * .62; for (const e of [-1, 1]) for (const f of [-1, 1]) b.box('plain', '#555a5e', tx + e * .36 - .03, tx + e * .36 + .03, y, y + 1.1, tz + f * .36 - .03, tz + f * .36 + .03); b.add(new THREE.CylinderGeometry(.56, .56, 1.25, 20), 'shiny', c, tx, y + 1.72, tz); b.add(new THREE.CylinderGeometry(.16, .56, .24, 20), 'shiny', c, tx, y + 2.46, tz); for (const e of [-.3, 0, .3]) b.add(new THREE.CylinderGeometry(.58, .58, .05, 20), 'shiny', c, tx, y + 1.72 + e, tz); }
  for (let i = 0; i < 2; i++) { const a = x0 + X * .46 + i * 1.3; b.box('shiny', '#d8d8d2', a, a + 1, y + .15, y + 1.15, z1 - 1.5, z1 - .8); b.add(new THREE.CylinderGeometry(.32, .32, .03, 18), 'plain', '#3c4144', a + .5, y + .66, z1 - .79, Math.PI / 2); }
  const ax = ux + 1.3, az = uz + 1.2; b.add(new THREE.CylinderGeometry(.03, .04, 4.6, 6), 'plain', '#8b8f92', ax, y + 4.9, az); for (let i = 0; i < 5; i++) b.box('plain', '#8b8f92', ax - .5 + i * .05, ax + .5 - i * .05, y + 6 + i * .24, y + 6.02 + i * .24, az - .012, az + .012);
  b.add(new THREE.SphereGeometry(.55, 16, 6, 0, Math.PI * 2, 0, .9).scale(1, .5, 1), 'shiny', '#cfd2d2', x0 + X * .5, y + 1.5, z0 + 1.2, 2.2, .3, 0); b.box('plain', '#6a6e70', x0 + X * .5 - .03, x0 + X * .5 + .03, y, y + 1.3, z0 + 1.17, z0 + 1.23);
}
/** Iklan yang dicat langsung di tembok, sudah pudar dan terkelupas. Tulisannya karangan. */
function iklanCat(grup, { x, z, hadap: [nx, nz] }, { u0, u1, y0, y1 }, lukis) {
  const [c, g] = makeCanvas(1024, Math.round(1024 * (y1 - y0) / (u1 - u0))), W = c.width, H = c.height; lukis(g, W, H); g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 900; i++) { const r = 1.5 + acakan(i) ** 9 * 46, a = acakan(i + 900) * W, d = acakan(i + 1800) ** .8 * H; g.globalAlpha = .25 + acakan(i + 70) * .6; g.beginPath(); for (let k = 0; k < 13; k++) { const q = k / 13 * 6.283, s = r * (.25 + acakan(i * 13 + k) * 1.1); g[k ? 'lineTo' : 'moveTo'](a + Math.cos(q) * s, d + Math.sin(q) * s); } g.fill(); }
  g.globalAlpha = .12; for (let i = 0; i < 60; i++) g.fillRect(acakan(i + 40) * W, 0, 1 + acakan(i) * 9, H * (.3 + acakan(i + 5) * .7)); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  const m = new THREE.Mesh(new THREE.PlaneGeometry(u1 - u0, y1 - y0), new THREE.MeshStandardMaterial({ map: texture(c, true), transparent: true, opacity: .9, roughness: .95, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })), u = (u0 + u1) / 2;
  m.position.set(x + nz * u + nx * .02, (y0 + y1) / 2, z - nx * u + nz * .02); m.rotation.y = Math.atan2(nx, nz); m.receiveShadow = true; m.name = 'iklan-cat'; grup.add(m);
}

/** Yang diberi rincian. Ukurannya mengikuti kota.js dan gedung-data.js. */
const KREM = { kolom: '#dcd6c8', pita: '#c6bfb0' }, GELAP = { kolom: '#d8cfbe', pita: '#b3ab9d' };
export function buatTembokRinci(kota) {
  const grup = new THREE.Group(), b = new Builder({ dari: kota }); grup.name = 'tembok-rinci';
  const S = { x0: TEMPAT.ruko.lahan[0], x1: TEMPAT.ruko.lahan[1], z0: TEMPAT.ruko.lahan[2], z1: 1.7, h: 13 }, l = S.z1 - S.z0, lantaiS = [0, 3.1, 6.2, 9.3];
  // ruko Senyum Rakyat: sisi barat menghadap Jalan Kenanga, timur, dan belakang
  const barat = { x: S.x0, z: S.z0, hadap: [-1, 0] }, bagian = { u0: l * .3, u1: l - .5, y0: 4.2, y1: 12.3 }; sisi(b, { ...barat, l, h: 12.9, lantai: lantaiS, warna: KREM, nomor: 1, iklan: bagian, pintu: 0 });
  iklanCat(grup, barat, bagian, (g, W, H) => { g.fillStyle = '#a8352b'; g.fillRect(0, 0, W, H); g.fillStyle = '#f1e3c2'; g.fillRect(W * .03, H * .035, W * .94, H * .93); g.fillStyle = '#7b241d'; g.fillRect(W * .05, H * .055, W * .9, H * .89); g.fillStyle = '#f1c65a'; g.beginPath(); g.arc(W * .5, H * .37, H * .2, 0, 7); g.fill();
    g.fillStyle = '#f6efe0'; g.beginPath(); g.moveTo(W * .4, H * .33); g.lineTo(W * .6, H * .33); g.bezierCurveTo(W * .6, H * .42, W * .57, H * .46, W * .54, H * .47); g.lineTo(W * .46, H * .47); g.bezierCurveTo(W * .43, H * .46, W * .4, H * .42, W * .4, H * .33); g.fill(); g.fillRect(W * .37, H * .485, W * .26, H * .014); g.beginPath(); g.arc(W * .605, H * .385, H * .035, 0, 7); g.lineWidth = H * .016; g.strokeStyle = '#f6efe0'; g.stroke(); g.fillStyle = '#3a1c12'; g.beginPath(); g.ellipse(W * .5, H * .335, W * .09, H * .012, 0, 0, 7); g.fill(); g.lineWidth = H * .01; for (const e of [-.04, 0, .04]) { g.beginPath(); g.moveTo(W * (.5 + e), H * .31); g.bezierCurveTo(W * (.52 + e), H * .28, W * (.48 + e), H * .26, W * (.5 + e), H * .225); g.stroke(); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f6efe0'; g.font = `${H * .1}px ${FONT}`; g.fillText('KOPI CAP MELEK', W / 2, H * .125, W * .84); g.fillStyle = '#f1c65a'; g.font = `${H * .085}px ${FONT}`; g.fillText('Sekali minum, ingat utang', W / 2, H * .68, W * .84); g.fillStyle = '#f6efe0'; g.font = `${H * .055}px ${FONT}`; g.fillText('Sejak dulu. Harga naik terus.', W / 2, H * .83, W * .8); });
  sisi(b, { x: S.x1, z: S.z1, hadap: [1, 0], l, h: 12.9, lantai: lantaiS, warna: KREM, nomor: 2 }); sisi(b, { x: S.x1, z: S.z0, hadap: [0, -1], l: S.x1 - S.x0, h: 12.9, lantai: lantaiS, warna: KREM, nomor: 3, pintu: 2 }); atap(b, S.x0, S.x1, S.z0, S.z1, 13.3, KREM);
  // mukanya: kusen, ambang, tirai besi, dan AC di jendela yang tadinya lembaran rata
  for (let k = 0; k < 4; k++) for (let y = 1; y < 4; y++) { const a = S.x0 + k * 4.5, d = y * 3.1 + 1.2, v = S.z1 + .06; for (const e of [0, 1, 2, 3]) b.box('plain', '#dedacd', a + .58 + e * 1.1 - (e === 3 ? .04 : 0), a + .64 + e * 1.1 - (e === 3 ? .04 : 0), d - .04, d + 1.44, v, v + .05); b.box('plain', '#dedacd', a + .56, a + 3.94, d + .95, d + 1, v, v + .045); b.box('plaster', KREM.pita, a + .4, a + 4.1, d - .22, d - .08, S.z1, S.z1 + .28); b.box('plaster', KREM.pita, a + .4, a + 4.1, d + 1.5, d + 1.6, S.z1, S.z1 + .55);
    if (acakan(k * 5 + y) > .45 && y > 1) { const s = a + (acakan(k + y * 3) > .5 ? 1 : 3.1); b.box('shiny', '#e4e3dc', s - .38, s + .38, d - .76, d - .26, S.z1 + .12, S.z1 + .42); b.add(new THREE.CylinderGeometry(.19, .19, .02, 18), 'plain', '#3c4144', s - .08, d - .5, S.z1 + .43, Math.PI / 2); } }
  // ruko di seberang halte: kedua sisi sampingnya
  sisi(b, { x: 39.06, z: 16.62, hadap: [-1, 0], l: 6.2, h: 9.05, lantai: [0, 3.1, 6.1], warna: GELAP, nomor: 6 }); sisi(b, { x: 51.82, z: 22.8, hadap: [1, 0], l: 6.2, h: 9.05, lantai: [0, 3.1, 6.1], warna: GELAP, nomor: 7 });
  b.finish(grup, kota); return grup;
}
