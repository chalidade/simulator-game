import * as THREE from 'three';

// Muka rumah dan toko di sepanjang jalan. Letak bangunannya diatur kota.js; di sini hanya rupanya.
// Semua angka u memanjang di muka bangunan, y ke atas, v keluar menuju jalan.
// Acaknya sendiri, dari letak rumahnya, supaya menambah hiasan tidak menggeser isi kota yang lain.

const dadu = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/** Isi toko yang terlihat dari jalan untuk tiap papan nama di TOKO: urutan gambar di ISI. */
export const ISI_TOKO = [0, 2, 3, 4, 0, 6, 5, 4, 1, 0, 7, 7, 1, 0, 0, 4, 4, 3, 5, 0, 3, 6, 6, 1];
const KAIN = ['#c9302c', '#1f6f8b', '#2f7d4f', '#d9861c', '#7a3b69'], JEMUR = ['#c9302c', '#e9e4d6', '#2f6db3', '#d9a13a', '#3b4a5a', '#8fb0aa', '#d98aa0'], LAPUK = ['#aab0b2', '#7f94a3', '#8f9d8c', '#a89478', '#6f8a8c', '#5f7f9a'];

/** K: kotak(bahan, warna, u0, u1, y0, y1, v0, v1). lembar: bidang dari empat titik [u, y, v], menghadap n. */
export function pelukis({ w, s, tukar, box, add }) {
  const T = (u, v) => (tukar ? [w + s * v, u] : [u, w + s * v]);
  const kotak = (k, c, u0, u1, y0, y1, v0, v1) => { const [a, b] = T(u0, v0), [d, e] = T(u1, v1); box(k, c, a, d, y0, y1, b, e); };
  const lembar = (k, c, titik, n, uv = [0, 0, 1, 1]) => {
    const p = titik.map(([u, y, v]) => { const [x, z] = T(u, v); return new THREE.Vector3(x, y, z); }), [nx, nz] = tukar ? [s * n[2], n[0]] : [n[0], s * n[2]], arah = new THREE.Vector3(nx, n[1], nz).normalize();
    const balik = new THREE.Vector3().crossVectors(p[1].clone().sub(p[0]), p[2].clone().sub(p[0])).dot(arah) < 0, q = [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]], i = balik ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3];
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(i.flatMap((j) => p[j].toArray()), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(i.flatMap(() => arah.toArray()), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(i.flatMap((j) => q[j]), 2));
    const [x, z] = [(p[0].x + p[2].x) / 2, (p[0].z + p[2].z) / 2]; add(g.translate(-x, 0, -z), k, c, x, 0, z);
  };
  const tegak = (k, c, u0, u1, y0, y1, v, uv) => { const kanan = s > 0 !== tukar; lembar(k, c, [[u0, y0, v], [u1, y0, v], [u1, y1, v], [u0, y1, v]], [0, 0, 1], uv && !kanan ? [uv[2], uv[1], uv[0], uv[3]] : uv); };
  const silinder = (k, c, u, y, v, r, t, rebah = false) => { const [x, z] = T(u, v), g = new THREE.CylinderGeometry(r, r, t, 10); if (rebah) g.rotateX(Math.PI / 2); if (rebah && tukar) g.rotateY(Math.PI / 2); add(g, k, c, x, y, z); };
  return { T, kotak, lembar, tegak, silinder };
}

const SEL = 1 / 4;
/** Jendela berbingkai: kaca di dalam, kusen menonjol, kadang teralis atau kanopi kecil. */
function jendela(p, r, u, y, v, { lb = 1.05, tg = .96, menyala, teralis = r() < .5, kanopi = r() < .35 }) {
  const { kotak, tegak } = p, k = Math.floor(r() * 4), kusen = ['#ece6d8', '#5b4030', '#f2f2ee', '#3d5a56'][k], a = u - lb / 2, b = u + lb / 2, c = y - tg / 2, d = y + tg / 2, e = .002;
  tegak(menyala ? 'jendela' : 'bukaan', '#ffffff', a, b, c, d, v + .012, [k * SEL + e, .75 + e, (k + 1) * SEL - e, 1 - e]);
  for (const [x0, x1, y0, y1] of [[a - .07, a, c - .07, d + .07], [b, b + .07, c - .07, d + .07], [a, b, d, d + .07]]) kotak('plain', kusen, x0, x1, y0, y1, v, v + .07);
  kotak('plain', '#cfc7b8', a - .12, b + .12, c - .1, c - .02, v, v + .14);
  if (teralis) for (let i = 1; i < 6; i++) kotak('plain', '#2e3336', a + lb * i / 6 - .008, a + lb * i / 6 + .008, c, d, v + .05, v + .066);
  if (kanopi) { kotak('plain', '#b9b1a3', a - .2, b + .2, d + .16, d + .22, v, v + .42); }
}
function pintu(p, r, u, v, warna) {
  const { kotak, tegak } = p, k = Math.floor(r() * 4), e = .002, a = u - .43, b = u + .43;
  tegak('bukaan', warna, a, b, .04, 2.04, v + .012, [k * SEL + e, e, (k + 1) * SEL - e, .5 - e]);
  for (const [x0, x1, y0, y1] of [[a - .08, a, 0, 2.12], [b, b + .08, 0, 2.12], [a, b, 2.04, 2.12]]) kotak('plain', '#ded8cb', x0, x1, y0, y1, v, v + .08);
  for (let i = 0; i < 4; i++) kotak('plain', '#3a352f', a + .06 + i * .2, a + .18 + i * .2, 2.24, 2.36, v, v + .008);      // lubang angin
  kotak('plain', '#a49c8e', a - .2, b + .2, 0, .07, v, v + .3); kotak('cloth', ['#7a3f35', '#4a5a4a', '#5a4a6a'][k % 3], a + .08, b - .08, .07, .085, v + .04, v + .28);
  if (r() < .6) { kotak('plain', '#d9d9d2', b + .22, b + .44, 1.5, 1.82, v, v + .1); kotak('plain', '#30363a', b + .26, b + .4, 1.66, 1.78, v + .1, v + .105); }      // meteran listrik
}
function ac(p, u, y, v) {
  const { kotak, silinder } = p; kotak('plain', '#dcdcd6', u - .4, u + .4, y, y + .54, v + .06, v + .34); silinder('plain', '#4a4f52', u - .1, y + .27, v + .342, .2, .012, true); silinder('plain', '#b9bab4', u - .1, y + .27, v + .35, .05, .012, true);
  for (const e of [-.3, .3]) kotak('plain', '#6a6e70', u + e - .02, u + e + .02, y - .05, y, v, v + .36); kotak('plain', '#c9c5ba', u + .42, u + .46, y - .9, y + .2, v, v + .04);
}
function jemuran(p, r, u0, u1, y, v) {
  const { kotak } = p; kotak('plain', '#3a3a3a', u0, u1, y, y + .012, v, v + .012); for (let u = u0 + .1; u < u1 - .35;) { const l = .28 + r() * .3, t = .35 + r() * .4; if (r() < .85) kotak('cloth', JEMUR[Math.floor(r() * JEMUR.length)], u, Math.min(u + l, u1), y - t, y + .005, v - .004, v + .016); u += l + .07; }
}

/** Isi toko yang terbuka: lantai, dinding bergambar, lampu, dan etalase di mulutnya. */
function dalamToko(p, r, a, b, tinggi, dalam, jenis, warna) {
  const { kotak, lembar, tegak, silinder } = p, e = .003, i = jenis % 2, j = 3 - Math.floor(jenis / 2), m = (a + b) / 2;
  tegak('isi', '#ffffff', a, b, .02, tinggi, -dalam + .01, [i / 2 + e, j / 4 + e, (i + 1) / 2 - e, (j + 1) / 4 - e]);
  lembar('tile', '#d8d2c4', [[a, .05, -dalam], [b, .05, -dalam], [b, .05, .02], [a, .05, .02]], [0, 1, 0]); lembar('plain', '#c9c4b6', [[a, tinggi, -dalam], [b, tinggi, -dalam], [b, tinggi, 0], [a, tinggi, 0]], [0, -1, 0]);
  for (const [u, n] of [[a + .012, 1], [b - .012, -1]]) lembar('plain', '#bdb6a6', [[u, .02, -dalam], [u, .02, 0], [u, tinggi, 0], [u, tinggi, -dalam]], [n, 0, 0]);
  kotak('lampuToko', '#ffffff', m - .6, m + .6, tinggi - .07, tinggi - .02, -dalam / 2 - .05, -dalam / 2 + .05);
  // etalase: kaki kayu, kotak kaca, isinya berderet
  const kiri = r() < .5, l = (b - a) * (jenis === 4 ? .3 : .52), u0 = kiri ? a + .12 : b - .12 - l, u1 = u0 + l; const W = ['#d9a13a', '#c9302c', '#e9e4d6', '#2f7d4f', '#d96f2c', '#1762a8'];
  if (jenis !== 5) { kotak('plain', warna, u0, u1, .05, .62, -.62, -.1); kotak('plain', '#cfd4d4', u0, u1, 1.18, 1.22, -.62, -.1); kotak('kaca', '#9fb4ba', u0 + .02, u1 - .02, .62, 1.18, -.12, -.1); for (const e of [u0, u1 - .03]) kotak('plain', '#cfd4d4', e, e + .03, .62, 1.18, -.62, -.1); for (let u = u0 + .1; u < u1 - .2; u += .24) for (const y of [.64, .9]) kotak('plain', W[Math.floor(r() * 6)], u, u + .18, y, y + .1 + r() * .08, -.09, -.085 + .01); }
  if (jenis === 0) { silinder('shiny', '#9ea3a6', (u0 + u1) / 2, 1.36, -.36, .2, .28); silinder('shiny', '#c7ccce', (u0 + u1) / 2, 1.52, -.36, .21, .03); }
  if (jenis === 1) for (let k = 0; k < 7; k++) { const u = a + .2 + k * (b - a - .4) / 7; for (let q = 0; q < 4; q++) kotak('plain', W[(k * 3 + q) % 6], u, u + .16, tinggi - .3 - q * .19, tinggi - .13 - q * .19, -.2, -.17); }      // renteng saset
  if (jenis === 4) for (let k = 0; k < 4; k++) { const [x, z] = p.T(kiri ? b - .5 : a + .5, -.55), g = new THREE.TorusGeometry(.24, .085, 6, 12).rotateX(Math.PI / 2); p.tambah(g, 'plain', '#25272a', x, .15 + k * .17, z); }
  if (jenis === 5) for (const f of [.3, .7]) { const u = a + (b - a) * f; kotak('plain', '#7a1f2b', u - .28, u + .28, .45, .58, -1, -.5); kotak('plain', '#7a1f2b', u - .28, u + .28, .58, 1.2, -.56, -.46); silinder('shiny', '#b9bec0', u, .25, -.75, .05, .42); }
}

/**
 * Seluruh muka satu bangunan. b: { u0, u1, w, s, d, tukar, tingkat, toko, h, atas, w2, warna, buka, n, warnaTutup, dp, jd, warnaPintu, nyala[], balkon, atap }
 * Mengembalikan letak papan namanya dalam v.
 */
export function dandani(b, alat) {
  const p = pelukis({ w: b.w, s: b.s, tukar: b.tukar, ...alat }), { kotak, lembar, tegak, silinder } = p; p.tambah = alat.add;
  const { u0, u1, h, atas, tingkat, warna } = b, W = u1 - u0, m = (u0 + u1) / 2, r = dadu(Math.round(u0 * 131 + b.w * 977 + b.s * 31 + (b.tukar ? 7 : 0))), v2 = b.w2, d = b.d, plis = '#8a8276';
  if (b.toko) {
    const a = u0 + .4, c = u1 - .4, t = 2.3;
    if (b.buka) dalamToko(p, r, a, c, t, 1.6, ISI_TOKO[b.n] ?? 1, KAIN[Math.floor(r() * 5)]);
    else { tegak('rolling', b.warnaTutup || LAPUK[Math.floor(r() * 6)], a, c, .02, t, -.1, [0, 0, (c - a) / 2, t / 2]); for (const u of [a, c]) lembar('plain', '#8f887c', [[u, 0, -.12], [u, 0, 0], [u, t, 0], [u, t, -.12]], [u === a ? 1 : -1, 0, 0]); kotak('plain', '#4b5054', a, c, .02, .09, -.1, -.04); kotak('shiny', '#c9a13a', m - .05, m + .05, .06, .15, -.06, -.02); if (r() < .5) { const u = a + .5 + r() * (c - a - 1.2); kotak('plain', ['#f3f0e6', '#f5d34a', '#ffffff'][Math.floor(r() * 3)], u, u + .5, 1.05, 1.4, -.1, -.092); } }
    // kanopi: kain bergaris untuk yang buka, seng untuk yang tutup
    if (b.buka && r() < .7) {
      const k = KAIN[Math.floor(r() * 5)], n = Math.round((W - .3) / .42), l = (W - .3) / n;
      for (let i = 0; i < n; i++) { const x = u0 + .15 + i * l, g = i % 2 ? '#efe9db' : k; lembar('cloth', g, [[x, 2.44, .02], [x + l, 2.44, .02], [x + l, 2.14, 1.1], [x, 2.14, 1.1]], [0, 1, .3]); lembar('cloth', g, [[x, 1.96, 1.1], [x + l, 1.96, 1.1], [x + l, 2.14, 1.1], [x, 2.14, 1.1]], [0, 0, 1]); }
    } else { lembar('gelombang', LAPUK[Math.floor(r() * 6)], [[u0 + .12, 2.44, .02], [u1 - .12, 2.44, .02], [u1 - .12, 2.2, 1.1], [u0 + .12, 2.2, 1.1]], [0, 1, .25], [0, 0, W / 1.2, 1]); kotak('plain', '#5a5f62', u0 + .12, u1 - .12, 2.16, 2.2, 1.06, 1.1); }
    for (const u of [u0 + .25, u1 - .25]) lembar('plain', '#5a5f62', [[u - .015, 1.75, .01], [u + .015, 1.75, .01], [u + .015, 2.2, 1.05], [u - .015, 2.2, 1.05]], [0, -1, .4]);
    for (const u of [u0, u1 - .3]) kotak('plaster', plis, u, u + .3, 0, h, 0, .05);
  } else {
    pintu(p, r, b.dp, 0, b.warnaPintu); jendela(p, r, b.jd, 1.45, 0, { menyala: b.nyala[0], teralis: true });
    if (b.teduh) { const l = W - .6; lembar('gelombang', b.teduh, [[u0 + .3, 2.72, .01], [u1 - .3, 2.72, .01], [u1 - .3, 2.42, .95], [u0 + .3, 2.42, .95]], [0, 1, .3], [0, 0, l / 1.2, 1]); kotak('wood', '#7a5a3a', u0 + .3, u1 - .3, 2.37, 2.43, .88, .94); for (const u of [u0 + .5, u1 - .5]) lembar('wood', '#7a5a3a', [[u - .025, 1.9, .01], [u + .025, 1.9, .01], [u + .025, 2.42, .9], [u - .025, 2.42, .9]], [0, -1, .5]); }
    if (r() < .35) jemuran(p, r, Math.min(b.jd - .6, u1 - 1.6), Math.min(b.jd + .9, u1 - .1), 2.2, .32);
    if (r() < .5) { const u = b.dp + (b.dp < m ? -.62 : .62); if (u > u0 + .2 && u < u1 - .2) { silinder('plain', ['#3d8a4a', '#d9861c'][Math.floor(r() * 2)], u, .24, .2, .14, .4); silinder('plain', '#777', u, .46, .2, .06, .08); } }
  }
  if (tingkat > 1) {
    const n = W > 6.4 ? 3 : 2; for (let i = 0; i < n; i++) jendela(p, r, u0 + W * (i + .5) / n, h + 1.3, v2, { lb: .95, menyala: b.nyala[i + (b.toko ? 0 : 1)] });
    if (r() < .65) ac(p, u0 + W * (1 + Math.floor(r() * (n - 1))) / n, h + (b.balkon ? .12 : .75), v2);
    if (b.balkon) { if (r() < .6) jemuran(p, r, u0 + .3, u1 - .3, h + 1.75, v2 + .36); }
    if (b.toko && r() < .55) { const x = r() < .5 ? u0 + .2 : u1 - .3, y = h + .35, k = KAIN[Math.floor(r() * 5)]; kotak('plain', k, x, x + .1, y, y + 1.5, v2 + .1, v2 + .65); kotak('lampuToko', '#fff6dd', x - .004, x + .104, y + .08, y + 1.42, v2 + .16, v2 + .59); for (let i = 0; i < 4; i++) kotak('plain', k, x - .008, x + .108, y + .18 + i * .3, y + .36 + i * .3, v2 + .27, v2 + .48); }
  }
  // talang air di pojok
  { const u = r() < .5 ? u0 + .06 : u1 - .14; kotak('plain', '#b9b4a6', u, u + .08, .1, atas, .05, .13); }
  if (b.genteng) { kotak('plain', '#e6dfcf', u0 - .15, u1 + .15, atas - .16, atas + .02, .41, .46); kotak('plain', '#d9d1c0', u0 - .15, u1 + .15, atas - .06, atas - .03, 0, .42); return; }
  if (r() < .5 || b.toko && r() < .5) { // dak beton dengan tembok pendek
    const g = r() < .5 ? .45 : .7; kotak('plaster', warna, u0, u1, atas, atas + g, v2 - .14, v2); for (const u of [u0, u1 - .14]) kotak('plaster', warna, u, u + .14, atas, atas + g, -d, v2 - .14); kotak('plain', '#a79f91', u0 - .04, u1 + .04, atas + g, atas + g + .07, v2 - .18, v2 + .05); kotak('ground', '#a8a196', u0, u1, atas, atas + .04, -d, v2 - .1);
    if (r() < .6) { for (const u of [u0 + .5, u1 - .5]) kotak('plain', '#6a6e70', u - .025, u + .025, atas, atas + 1.7, -1.6, -1.55); jemuran(p, r, u0 + .5, u1 - .5, atas + 1.62, -1.58); }
    if (r() < .5) { silinder('plain', '#8a8e90', u0 + .8, atas + 1.3, -2.6, .02, 2.6); for (let i = 0; i < 4; i++) kotak('plain', '#8a8e90', u0 + .8 - .4 + i * .05, u0 + .8 + .4 - i * .05, atas + 2.2 + i * .1, atas + 2.215 + i * .1, -2.6, -2.585); }
  } else {
    const k = b.warnaSeng, y0 = atas + .06, y1 = atas + .75, a = u0 - .08, c = u1 + .08; lembar('gelombang', k, [[a, y1, -d], [c, y1, -d], [c, y0, v2 + .55], [a, y0, v2 + .55]], [0, 1, .1], [0, 0, (c - a) / 1.2, 1]); kotak('plain', '#8b7a62', a, c, y0 - .12, y0 - .01, v2 + .5, v2 + .54);
    for (const [u, n] of [[u0 + .01, -1], [u1 - .01, 1]]) lembar('plaster', warna, [[u, atas, -d], [u, atas, v2], [u, y0 + .05, v2], [u, y1 - .02, -d]], [n, 0, 0]);
  }
}

/** Gambar bahan khusus muka rumah, 512 x 512 satuan. Dipakai DRAW di bahan.js. */
export const GAMBAR = {
  rolling(g) { for (let y = 0; y < 512; y += 25.6) { const q = g.createLinearGradient(0, y, 0, y + 25.6); q.addColorStop(0, '#6c6c6c'); q.addColorStop(.12, '#c9c9c9'); q.addColorStop(.45, '#fafafa'); q.addColorStop(.85, '#b5b5b5'); q.addColorStop(1, '#5a5a5a'); g.fillStyle = q; g.fillRect(0, y, 512, 25.7); } const r = dadu(5); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(110,80,52,${r() * .13})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 14, 20 + r() * 160); } for (const x of [170, 341]) { g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x, 0, 3, 512); } },
  gelombang(g) { for (let x = 0; x < 512; x++) { const v = 178 + 72 * Math.sin(x / 512 * Math.PI * 2 * 14); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, 0, 1, 512); } const r = dadu(9); for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(142,78,40,${.05 + r() * .22})`; g.fillRect(r() * 512, r() * 512, 4 + r() * 26, 20 + r() * 190); } g.fillStyle = 'rgba(40,30,24,.3)'; g.fillRect(0, 250, 512, 4); },
  bukaan(g) { jendelaDanPintu(g, false); },
  jendela(g) { jendelaDanPintu(g, false); },
  jendelaNyala(g) { jendelaDanPintu(g, true); },
  isi(g) { isiToko(g); },
};
function jendelaDanPintu(g, nyala) {
  g.fillStyle = nyala ? '#000' : '#dcdcdc'; g.fillRect(0, 0, 512, 512); const r = dadu(3);
  const kusen = ['#ece6d8', '#5b4030', '#f2f2ee', '#3d5a56'], tirai = ['#b98a6a', '#8f9fa8', '#c9b98a', '#a87f86'];
  for (let k = 0; k < 4; k++) { const x = k * 128, q = g.createLinearGradient(x, 0, x + 60, 128);
    if (nyala) { q.addColorStop(0, '#ffd890'); q.addColorStop(1, '#e8a552'); } else { q.addColorStop(0, '#9db4c0'); q.addColorStop(.4, '#46585f'); q.addColorStop(1, '#232d32'); } g.fillStyle = q; g.fillRect(x, 0, 128, 128);
    for (const [a, l] of [[0, 34 + r() * 22], [128 - 34 - r() * 22, 60]]) for (let i = 0; i < l && a + i < 128; i++) { const v = .55 + .3 * Math.sin(i * .75) + (nyala ? .3 : 0); g.globalAlpha = nyala ? .55 : .8; g.fillStyle = tirai[k]; g.fillRect(x + a + i, 0, 1, 128); g.globalAlpha = .5; g.fillStyle = v > .6 ? 'rgba(255,255,255,.25)' : 'rgba(0,0,0,.35)'; g.fillRect(x + a + i, 0, 1, 128); } g.globalAlpha = 1;
    g.fillStyle = nyala ? '#1a1208' : kusen[k]; if (k < 3) g.fillRect(x + 60, 0, 8, 128); else for (const f of [42, 85]) g.fillRect(x + f - 3, 0, 6, 128); if (k !== 2) g.fillRect(x, 34, 128, 5); else for (let y = 12; y < 128; y += 14) { g.globalAlpha = .55; g.fillRect(x, y, 128, 3); g.globalAlpha = 1; } }
  if (nyala) return;
  for (let k = 0; k < 4; k++) { const x = k * 128; g.fillStyle = '#e6e6e6'; g.fillRect(x, 128 * 2, 128, 256); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(60,50,40,${r() * .14})`; g.fillRect(x + r() * 126, 256, 1 + r() * 2, 256); }
    const panel = (a, b, c, d) => { g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x + a, b, c, d); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x + a + 3, b + 3, c - 3, d - 3); g.fillStyle = '#d2d2d2'; g.fillRect(x + a + 5, b + 5, c - 9, d - 9); };
    if (k === 0) { for (const a of [14, 70]) for (const [b, d] of [[274, 90], [380, 116]]) panel(a, b, 44, d); } else if (k === 1) { panel(16, 392, 96, 104); g.fillStyle = '#39474c'; g.fillRect(x + 20, 276, 88, 100); g.fillStyle = '#efefef'; for (const f of [48, 77]) g.fillRect(x + f, 276, 4, 100); } else if (k === 2) for (let y = 270; y < 496; y += 11) { g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x + 14, y, 44, 3); g.fillRect(x + 70, y, 44, 3); } else for (const [b, d] of [[272, 66], [350, 66], [428, 66]]) panel(16, b, 96, d);
    g.fillStyle = '#8d7a45'; g.fillRect(x + 108, 392, 8, 20); }
}
/** Delapan isi toko, masing-masing 256 x 128: makanan, kelontong, laundry, etalase, bengkel, salon, kantor, kain. */
function isiToko(g) {
  const r = dadu(21), W = ['#c9302c', '#e0a12c', '#2f7d4f', '#1762a8', '#efe6d2', '#d96f2c', '#7a3b69', '#e9e9e4'], w = () => W[Math.floor(r() * 8)];
  const dasar = (i, a, b) => { const x = i % 2 * 256, y = Math.floor(i / 2) * 128, q = g.createLinearGradient(0, y, 0, y + 128); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(x, y, 256, 128); return (c, u, v, l, t) => { g.fillStyle = c; g.fillRect(x + u, y + v, l, t); }; };
  const rak = (k, u, l, n, pilih = w) => { k('#6e6256', u, 8, l, 112); for (let j = 0; j < n; j++) { const y = 12 + j * 108 / n, t = 108 / n - 6; k('#3b342d', u + 2, y, l - 4, t); for (let c = u + 3; c < u + l - 6;) { const b = 4 + r() * 5, d = t * (.55 + r() * .4); k(pilih(), c, y + t - d, b, d); k('rgba(255,255,255,.35)', c, y + t - d * .7, b, d * .25); c += b + .7; } } };
  { const k = dasar(0, '#d9cdb0', '#a5977a'); k('#8f4a36', 0, 86, 256, 42); k('#f4ead2', 20, 14, 92, 52); k('#c9302c', 20, 14, 92, 12); for (let j = 0; j < 4; j++) { k('#5a4636', 26, 32 + j * 8, 46, 3); k('#c9302c', 90, 32 + j * 8, 16, 3); } k('#5f676b', 134, 58, 108, 52); k('#2a2e30', 140, 70, 96, 34); for (const u of [150, 186, 216]) { k('#1f2123', u, 44, 24, 14); k('#d9861c', u + 6, 56, 12, 3); } k('#e9e4d6', 138, 10, 44, 26); k('#7ba05b', 141, 13, 38, 20); k('#c7a35a', 30, 74, 70, 6); k('#9b7448', 36, 80, 6, 40); k('#9b7448', 88, 80, 6, 40); }
  { const k = dasar(1, '#cfc7b4', '#8f8674'); rak(k, 4, 78, 5); rak(k, 86, 78, 5); rak(k, 168, 40, 5); k('#e6eef0', 212, 8, 42, 116); k('#2b3a40', 215, 22, 36, 98); for (let j = 0; j < 5; j++) for (let c = 0; c < 6; c++) k(w(), 217 + c * 5.6, 26 + j * 19, 4, 14); k('#c9302c', 212, 8, 42, 12); }
  { const k = dasar(2, '#dfe8ea', '#a9bcc2'); for (let c = 0; c < 4; c++) for (let j = 0; j < 2; j++) { const u = 10 + c * 42, y = 24 + j * 50; k('#f4f5f4', u, y, 38, 46); k('#c3ccd0', u, y, 38, 7); g.fillStyle = '#39474c'; g.beginPath(); g.arc(u + 19, y + (Math.floor(2 / 2) * 128) + 27, 13, 0, 7); g.fill(); g.fillStyle = '#7f9aa6'; g.beginPath(); g.arc(u + 19, y + 128 + 27, 9, 0, 7); g.fill(); } rak(k, 184, 66, 4, () => ['#e9e4d6', '#9fb8c8', '#d9c0a8', '#b9c7b0'][Math.floor(r() * 4)]); }
  { const k = dasar(3, '#e3dccb', '#a79f8e'); rak(k, 8, 116, 6); k('#1762a8', 136, 10, 108, 40); k('#fff', 144, 18, 62, 8); k('#f5d34a', 144, 32, 40, 8); rak(k, 136, 108, 1); for (let c = 0; c < 9; c++) { k('#22262b', 142 + c * 11, 60, 8, 14); k('#7fb2d9', 143 + c * 11, 62, 6, 10); } }
  { const k = dasar(4, '#a39c8f', '#5f5a52'); for (let c = 0; c < 7; c++) { g.strokeStyle = '#1b1d1f'; g.lineWidth = 6; g.beginPath(); g.arc(24 + c * 26, 256 + 26, 11, 0, 7); g.stroke(); } k('#4a3f34', 8, 50, 180, 5); for (let c = 0; c < 22; c++) k(['#8f979b', '#c9302c', '#22262b', '#d9a13a'][c % 4], 12 + c * 8, 58, 4, 10 + r() * 18); k('#c9302c', 200, 44, 44, 72); for (let j = 0; j < 5; j++) k('#7d1c1a', 204, 50 + j * 13, 36, 8); rak(k, 10, 90, 2, () => ['#1d3b6b', '#c9302c', '#d9a13a', '#2f7d4f'][Math.floor(r() * 4)]); k('#2b2722', 0, 118, 256, 10); }
  { const k = dasar(5, '#ead9d2', '#b79f96'); for (const u of [34, 146]) { k('#8a5a3a', u - 5, 12, 84, 70); k('#aebfc6', u, 17, 74, 60); k('rgba(255,255,255,.45)', u + 10, 17, 14, 60); k('#6b4a30', u - 8, 88, 90, 7); for (let c = 0; c < 8; c++) k(w(), u + c * 9, 76, 5, 12); } }
  { const k = dasar(6, '#d8dcd6', '#99a09a'); for (let c = 0; c < 4; c++) { const u = 10 + c * 62; k('#6e5a44', u, 74, 52, 5); k('#22262b', u + 8, 40, 36, 26); k('#6fa8d0', u + 10, 42, 32, 21); k('#22262b', u + 23, 66, 6, 8); k('#3b4148', u + 14, 92, 24, 30); } k('#f4f0e2', 20, 8, 70, 22); k('#c9302c', 26, 13, 50, 4); k('#6f675d', 26, 20, 40, 3); }
  { const k = dasar(7, '#ddd2c0', '#9d917e'); for (let c = 0; c < 22; c++) k(w(), 8 + c * 8, 16, 7, 64); k('#6b5a48', 6, 12, 180, 3); rak(k, 196, 54, 4); k('#8a6a46', 20, 96, 90, 6); k('#22262b', 44, 78, 34, 18); }
}
