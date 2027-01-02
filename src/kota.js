import * as THREE from 'three';
import { mergeGeometries as gabung } from 'three/addons/utils/BufferGeometryUtils.js';
import { Builder, FONT, board, makeCanvas, pick, rnd, smile, texture } from './bahan.js';
import { place, placeDua } from './props.js';
import { isiSlot } from './sponsor.js';
import { gambarIklan } from './iklan.js';
import { AIR_KALI } from './kanal.js';
import { DINAS_PARKIR, MOBIL_PARKIR } from './data.js';
import { RUMAH } from './rumah.js';
import { LAPAK } from './usaha.js';
import { LAPAK_PASAR } from './usaha-besar.js';
import { dandani } from './muka-rumah.js';
import { pilihDeret } from './deret-data.js';
import { MEJA_BENSIN, MEJA_JAJAN } from './jajanan.js';
import { HP } from './perangkat.js';
import { AC_DALAM, DI_TEMBOK, GEDUNG, PRINTILAN, TEMBOK, kotakGedung, titikGedung } from './gedung-data.js';
import { ANGKER, diRumah } from './angker-data.js';
import { AMBLES, BIS, BIS_TERMINAL, BLOK, DATAR, LUBANG, TEGAK, TEMPAT, TOILET, dalamLubang, petak, tepiLubang } from './peta.js';

// Kampung kota di sekeliling gang. Semua yang diam digabung per petak 60 meter,
// jadi petak yang tidak terlihat kamera tidak ikut digambar.

const PETAK = 60;
const DINDING = ['#d9c3a2', '#8fb0aa', '#c48a76', '#b3bb92', '#bfb3c4', '#e0d2ab', '#e4e3dc', '#d6a79f', '#a3bac6', '#cdbb9f', '#d6b07c', '#a9bda3', '#d6d0c2', '#b98c7a'];
const GENTENG = ['#b5563a', '#a5673f', '#8f4a36', '#c26b45', '#7d5344'], SENG = ['#9a8f86', '#8fa3a4', '#97867a', '#7e8f93'];
const PINTU = ['#6b4a30', '#2f6db3', '#4e7d6a', '#8a4a3a', '#5a3b57', '#3d5a56'];
export const TOKO = [['SEBLAK MERCON', '#c9302c', 'Level satu sampai menyesal'], ['LAUNDRY KILOAN', '#1762a8', 'Bersih, wangi, kadang tertukar'], ['KONTER PULSA', '#d9861c', 'Pulsa, token, dan curhat'], ['BENGKEL MOTOR', '#22262b', 'Bunyi aneh? Kami juga dengar'], ['AYAM GEPREK', '#b3264a', 'Digeprek dengan perasaan'], ['FOTOKOPI', '#2f8f5b', 'Skripsi, KTP, surat pindah'], ['PANGKAS RAMBUT', '#33506b', 'Mirip foto? Diusahakan'], ['TAMBAL BAN', '#8a4a3a', 'Paku tidak kami sebar'],
  ['WARUNG MADURA', '#c9302c', 'Buka 24 jam, tutup kalau kiamat'], ['RM PADANG JAYA', '#1f6b4a', 'Rendang sejak pagi'], ['JAHIT & PERMAK', '#6b5aa8', 'Kecilkan perut tidak termasuk'], ['KOST PUTRI', '#b3568a', 'Putri, tertib, jam sepuluh'], ['GROSIR SEMBAKO', '#1762a8', 'Beras, minyak, telur, utang'], ['MARTABAK 88', '#d9861c', 'Telur dua, tiga, terserah'], ['ES TEH JUMBO', '#2f7d76', 'Jumbo gelasnya, bukan harganya'], ['CUCI MOTOR', '#1762a8', 'Kinclong sampai hujan'],
  ['TOKO BANGUNAN', '#7a4a20', 'Semen, paku, cat, saran'], ['OPTIK TERANG', '#22262b', 'Lihat dulu, baru percaya'], ['SALON CANTIKA', '#b3264a', 'Potong, creambath, gosip'], ['PECEL LELE', '#2f8f5b', 'Sambalnya tidak bercanda'], ['TOKO EMAS IMITASI', '#b98a1a', 'Kilau asli, emasnya jangan ditanya'], ['GADAI KILAT', '#c9302c', 'Cepat cairnya, lama tebusnya'], ['WARNET', '#33506b', 'Sejam lima ribu, sinyal seadanya'], ['TOKO KELONTONG', '#8a4a3a', 'Boleh utang, asal kenal']];

/** Atap pelana memanjang sumbu x. */
function pelana(w, d, t) {
  const a = w / 2, b = d / 2, g = new THREE.BufferGeometry(), v = [[-a, 0, b], [a, 0, b], [a, t, 0], [-a, 0, b], [a, t, 0], [-a, t, 0], [a, 0, -b], [-a, 0, -b], [-a, t, 0], [a, 0, -b], [-a, t, 0], [a, t, 0], [-a, 0, -b], [-a, 0, b], [-a, t, 0], [a, 0, b], [a, 0, -b], [a, t, 0]];
  g.setAttribute('position', new THREE.Float32BufferAttribute(v.flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(v.length * 2), 2)); g.computeVertexNormals();
  return g;
}

/** Meja kafe kotak yang tampil sampai kedai kopinya terunduh. */
const MEJA_LAMA = [[23.2, 14.1], [31.4, 14.1], [23.2, 17.4], [31.6, 17.4], [31.6, 20.6]];

export function buildTown(scene, props, { inti, solid, lamps, adaDeret = false }) {
  const kepala = new Builder({ ringan: true, dari: inti }), bagian = new Map(), kotakLama = new Builder(), cadangan = new THREE.Group(), kotakDeret = new Builder({ kosong: adaDeret }), deretLama = new THREE.Group(), deretBaru = [], kotakTanam = new Builder(), tanamLama = new THREE.Group(), tiangDi = [], benda = [], makamLama = new Builder(), makamGrup = new THREE.Group(); let alih = false, tanam = false;      // rumah kotak yang digantikan bangunan dari aset, lihat gedung.js
  const ini = (x, z) => { if (alih) return alih === 'deret' ? kotakDeret : kotakLama; if (tanam) return kotakTanam; const k = `${Math.floor(x / PETAK)},${Math.floor(z / PETAK)}`; if (!bagian.has(k)) bagian.set(k, new Builder()); return bagian.get(k); };
  const box = (k, c, x0, x1, y0, y1, z0, z1) => ini((x0 + x1) / 2, (z0 + z1) / 2).box(k, c, Math.min(x0, x1), Math.max(x0, x1), y0, y1, Math.min(z0, z1), Math.max(z0, z1));
  const add = (geo, k, c, x, y, z, rx, ry, rz) => ini(x, z).add(geo, k, c, x, y, z, rx, ry, rz);
  const block = (x0, x1, z0, z1, h) => solid.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), h: h ?? 4, buta: h >= 3 });
  const sign = (w, h, x, y, z, ry, draw, res = 128) => { const m = board(w, h, draw, res); m.position.set(x, y, z); m.rotation.y = ry; (alih ? cadangan : scene).add(m); return m; };
  const tulis = (g, w, h, bg, fg, ...baris) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; baris.forEach((t, i) => { g.font = `${h * (baris.length > 1 ? (i ? .24 : .4) : .56)}px ${FONT}`; g.fillText(t, w / 2, h * (baris.length > 1 ? (i ? .78 : .36) : .53), w * .92); }); };
  const sebar = (prop, at, bayang = true) => { const per = new Map(); for (const a of at) { const k = `${Math.floor(a[0] / 90)},${Math.floor(a[2] / 90)}`; if (!per.has(k)) per.set(k, []); per.get(k).push(a); } for (const l of per.values()) place(alih ? cadangan : scene, prop, l, bayang); };
  /** Tabrakan untuk properti besar: kotak setengah meter dari bagian yang setinggi badan. */
  function padat(prop, x, z, putar = 0, s = 1) {
    const isi = new Set(), c = Math.cos(putar) * s, d = Math.sin(putar) * s;
    for (const { geometry } of prop) { const p = geometry.attributes.position; for (let i = 0; i < p.count; i += 3) {
      const q = [0, 1, 2].map((k) => [p.getX(i + k), p.getY(i + k) * s, p.getZ(i + k)]); if (Math.max(...q.map((v) => v[1])) < .35 || Math.min(...q.map((v) => v[1])) > 1.6) continue;
      const w = q.map(([a, , b]) => [x + a * c + b * d, z - a * d + b * c]);
      for (let u = 0; u <= 1.001; u += .1) for (let v = 0; v <= 1.001 - u; v += .1) isi.add(`${Math.floor((w[0][0] + (w[1][0] - w[0][0]) * u + (w[2][0] - w[0][0]) * v) * 2)},${Math.floor((w[0][1] + (w[1][1] - w[0][1]) * u + (w[2][1] - w[0][1]) * v) * 2)}`);
    } }
    for (const k of isi) { const [a, b] = k.split(',').map(Number); if (!isi.has(`${a - 1},${b}`)) { let n = a; while (isi.has(`${n + 1},${b}`)) n++; block(a / 2, (n + 1) / 2, b / 2, (b + 1) / 2); } }
  }

  /** Yang dibuat f hanya tampil sampai bangunan barunya terunduh. Tabrakannya tetap ada selama kota disusun, supaya letak yang lain tidak bergeser. */
  const usang = new Set(), sementara = (f) => { const n = solid.length; alih = true; f(); alih = false; for (const o of solid.slice(n)) usang.add(o); };

  // ---- tanah dan jalan ----------------------------------------------------------------------
  const T = kepala, A = '#6b6966', X0 = TEGAK[0].p - 3, X1 = TEGAK[3].p + 3;
  for (const [x0, x1, z0, z1] of BLOK) {
    T.box('ground', '#948d80', x0, x1, -.3, -.02, z0, z1);
    for (const [a, b, c, d] of [[x0, x1, z0, z0 + 1.5], [x0, x1, z1 - 1.5, z1], [x0, x0 + 1.5, z0 + 1.5, z1 - 1.5], [x1 - 1.5, x1, z0 + 1.5, z1 - 1.5]]) {
      if (c < 3 && d > 3 && a < 26 && b > -26) { T.box('paving', '#a8a196', a, -26, -.12, 0, c, d); T.box('paving', '#a8a196', 26, b, -.12, 0, c, d); } else T.box('paving', '#a8a196', a, b, -.12, 0, c, d);
    }
  }
  for (const [x0, x1, z0, z1] of [[-168, X0, -118, 104], [X1, 168, -118, 104], [X0, X1, 88, 104], [X0, X1, -118, -113]]) T.box('ground', '#9d968b', x0, x1, -.3, -.01, z0, z1);
  /** Sepotong jalan. Di sekitar lubang permukaannya benar-benar dibolongi, dan bolongnya diisi mangkuk dari `lubang` di bawah. */
  const SUDUT = HP ? 22 : 36, tepian = (k, t = 1) => Array.from({ length: SUDUT }, (_, i) => { const a = i / SUDUT * Math.PI * 2, l = tepiLubang(k, a) * t; return [LUBANG[k][0] + Math.cos(a) * l, LUBANG[k][1] + Math.sin(a) * l]; });
  function aspal(x0, x1, z0, z1) {
    const datar = x1 - x0 > z1 - z0, u0 = datar ? x0 : z0, u1 = datar ? x1 : z1, potong = [];
    for (const [k, u] of LUBANG.map(([x, z], i) => [i, datar ? x : z, x > x0 && x < x1 && z > z0 && z < z1]).filter((l) => l[2]).sort((a, b) => a[1] - b[1])) { const p = potong.at(-1), a = Math.max(u0, u - 1.5), b = Math.min(u1, u + 1.5); if (p && a < p.b) { p.b = b; p.k.push(k); } else potong.push({ a, b, k: [k] }); }
    const utuh = (a, b) => b - a > .01 && (datar ? T.box('aspal', A, a, b, -.3, -.12, z0, z1) : T.box('aspal', A, x0, x1, -.3, -.12, a, b)); let kini = u0;
    for (const { a, b, k } of potong) { utuh(kini, a); kini = b; const [p, q, r, s] = datar ? [a, b, z0, z1] : [x0, x1, a, b], bentuk = new THREE.Shape([[p, -r], [p, -s], [q, -s], [q, -r]].map((v) => new THREE.Vector2(...v)));      // -z, karena lembarnya nanti direbahkan
      for (const n of k) bentuk.holes.push(new THREE.Path(tepian(n, AMBLES).map(([x, z]) => new THREE.Vector2(x, -z)))); T.add(new THREE.ShapeGeometry(bentuk).rotateX(-Math.PI / 2), 'aspal', A, 0, -.12, 0); }
    utuh(kini, u1);
  }
  for (const d of DATAR) aspal(X0, X1, d.p - d.l / 2, d.p + d.l / 2);
  for (const t of TEGAK) DATAR.slice(0, 3).forEach((d, i) => aspal(t.p - t.l / 2, t.p + t.l / 2, d.p + d.l / 2, DATAR[i + 1].p - DATAR[i + 1].l / 2));
  for (const t of TEGAK) for (const e of [-4.4, 4.4]) for (let z = 3.8; z < 12.6; z += 1) box('plain', '#e9e6dc', t.p + e - .9 * Math.sign(e) - .9, t.p + e - .9 * Math.sign(e) + .9, -.12, -.108, z, z + .5);
  // lubang jalan: mangkuk yang benar-benar cekung, makin dalam makin gelap, dengan batu lepas di sekitarnya
  LUBANG.forEach(([x, z, r], k) => {
    const CINCIN = [AMBLES, 1.18, 1, .96, .82, .62, .32], p = [], n = [], ke = [], w = [], titik = CINCIN.map((t) => tepian(k, t).map(([a, b], i) => [a, -.12 - dalamLubang(k, t) + (t < .9 ? .009 * Math.sin(i * 2.4 + t * 19 + k) : 0), b])), gelap = [1, .82, .66, .5, .62, .7, .74];
    for (const [t, l] of titik.entries()) for (const q of l) { p.push(...q); w.push(gelap[t]); } p.push(x, -.12 - dalamLubang(k, 0), z); w.push(.76);
    for (let c = 0; c < CINCIN.length - 1; c++) for (let i = 0; i < SUDUT; i++) { const a = c * SUDUT + i, b = c * SUDUT + (i + 1) % SUDUT; ke.push(a, a + SUDUT, b, b, a + SUDUT, b + SUDUT); }
    for (let i = 0; i < SUDUT; i++) ke.push((CINCIN.length - 1) * SUDUT + i, p.length / 3 - 1, (CINCIN.length - 1) * SUDUT + (i + 1) % SUDUT);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setIndex(ke); g.computeVertexNormals(); T.add(g, 'aspal', '#6b6660');
    const jadi = T.parts.aspal?.at(-1); if (jadi) for (let i = 0; i < ke.length; i++) { const c = jadi.attributes.color; c.setXYZ(i, c.getX(i) * w[ke[i]], c.getY(i) * w[ke[i]], c.getZ(i) * w[ke[i]]); }
    for (let i = 0; i < 8; i++) { const a = i * 2.4 + k, l = tepiLubang(k, a) * (.78 + (i * 7 + k) % 6 * .13), b = .014 + (i * 5 + k * 3) % 4 * .007, t = l / tepiLubang(k, a); T.add(new THREE.OctahedronGeometry(b), 'aspal', '#b0a99c', x + Math.cos(a) * l, -.12 - dalamLubang(k, t) + b * .4, z + Math.sin(a) * l, i, a, k); }
  });

  // ---- rumah dan toko ---------------------------------------------------------------------------
  const sewa = ['minimarket', 'toko-helm'];      // toko pertama di Jalan Raya memakai nama dari sponsor.js
  const pintu = [];         // pintu yang bisa diketuk di pinggir jalan: { x, z, hadap, toko: nomor di TOKO atau null, u0, u1 }
  const catatPintu = (m, w, s, tukar, toko) => pintu.push({ x: tukar ? w + s * .8 : m, z: tukar ? m : w + s * .8, hadap: tukar ? (s > 0 ? Math.PI / 2 : -Math.PI / 2) : s > 0 ? 0 : Math.PI, toko });
  const papan = [];         // [x, y, z, putar, lebar, nomor toko]
  const pot = [], pisang = [], mangga = [], kelapa = [], motor = [];
  /** o: u0..u1 lebar muka, w muka bangunan, s arah hadap, d dalamnya. ke(u, w) memetakan ke dunia. */
  function rumah(o, tukar = false) {
    const { u0, u1, w, s, d, tingkat, toko, tepi = true } = o, W = u1 - u0, h = 2.75 + rnd(.35), warna = pick(DINDING), K = (k, c, a0, a1, y0, y1, b0, b1) => (tukar ? box(k, c, b0, b1, y0, y1, a0, a1) : box(k, c, a0, a1, y0, y1, b0, b1));
    const blk = w - s * d, m = (u0 + u1) / 2, P = pick(PINTU), kaki = pick(['#7d7468', '#6a5a50', '#8a4a3a', '#5e6e70']);
    const terang = [], jendela = () => terang.push(rnd() < .55), muka = { u0, u1, w, s, d, tukar, tingkat, toko, h, warna, w2: 0, nyala: terang };      // rupanya di muka-rumah.js
    if (tukar) block(blk, w, u0, u1, tingkat > 1 ? 5.6 : 3); else block(u0, u1, blk, w, tingkat > 1 ? 5.6 : 3);
    let khusus = null;
    if (toko) {
      const n = Math.floor(rnd(TOKO.length)), acak = rnd() < .6, warnaTutup = acak ? '' : pick(['#aab0b2', '#7f94a3', '#9fae9a']), buka = acak || (o.jalan && !tukar && Math.abs(w - 8) < 9 && Math.abs(m) > 14 && sewa[0] === 'minimarket');      // minimarket selalu buka: pemain bisa kerja di situ
      khusus = o.jalan && !tukar && Math.abs(w - 8) < 9 && Math.abs(m) > 14 ? sewa.shift() : null;
      Object.assign(muka, { n: khusus === 'minimarket' ? 23 : n, buka, warnaTutup }); pick(['#7e9aa0', '#a5673f', '#5b7c8a']);
      if (rnd() < .5 && !tukar && o.jalan) motor.push([m + rnd(-1, 1), 0, w + s * 1.1, (s > 0 ? Math.PI : 0) + rnd(-.3, .3)]);
    } else {
      const dp = u0 + (rnd() < .5 ? .9 : W - .9), jd = dp < m ? m + W * .2 : m - W * .2; jendela();
      Object.assign(muka, { dp, jd, warnaPintu: P, teduh: rnd() < .45 && pick(SENG) });
      if (rnd() < .5) pot.push(tukar ? [w + s * .3, jd] : [jd, w + s * .3]);
    }
    // badan bangunan. Toko yang buka berongga di lantai bawah, isinya kelihatan dari jalan
    if (muka.buka) { K('plaster', warna, u0, u1, 0, h, blk, w - s * 1.6); K('plaster', warna, u0, u1, 2.3, h, w - s * 1.6, w); for (const [a, b] of [[u0, u0 + .4], [u1 - .4, u1]]) K('plaster', warna, a, b, 0, 2.3, w - s * 1.6, w); }
    else if (toko) { K('plaster', warna, u0, u1, 0, h, blk, w - s * .12); K('plaster', warna, u0, u1, 2.3, h, w - s * .12, w); for (const [a, b] of [[u0, u0 + .4], [u1 - .4, u1]]) K('plaster', warna, a, b, 0, 2.3, w - s * .12, w); }
    else K('plaster', warna, u0, u1, 0, h, blk, w);
    if (!toko) K('plain', kaki, u0 + .01, u1 - .01, 0, .55, w, w + s * .03);
    // dinding samping yang menghadap jalan atau gang
    for (const [ada, u, e] of [[o.kiri, u0, -1], [o.kanan, u1, 1]]) if (ada) for (let t = 0; t < tingkat; t++) for (const f of [.28, .72]) {
      const y = 1.5 + t * 2.7, p = w - s * d * f, a = Math.min(u, u + e * .05), b = Math.max(u, u + e * .05), a2 = Math.min(u, u + e * .07), b2 = Math.max(u, u + e * .07);
      if (!t && f > .5 && rnd() < .5) { K('plain', '#ded8cb', a, b, 0, 2.1, p - .5, p + .5); K('wood', pick(PINTU), a2, b2, .02, 2.03, p - .42, p + .42); continue; }
      if (rnd() < .18) continue; K('plain', '#ece6d8', a, b, y - .55, y + .55, p - .57, p + .57); K(rnd() < .55 ? 'window' : 'kaca', '#4c606a', a2, b2, y - .48, y + .48, p - .5, p + .5); K('plain', '#cfc7b8', Math.min(u, u + e * .16), Math.max(u, u + e * .16), y - .6, y - .52, p - .62, p + .62); for (const q of [-.17, .17]) K('plain', '#ece6d8', a2 - (e < 0 ? .012 : 0), b2 + (e > 0 ? .012 : 0), y - .48, y + .48, p + q - .02, p + q + .02);
    }
    let atas = h;
    if (tingkat > 1) {
      const maju = toko ? 0 : rnd(.1, .5), w2 = w + s * maju; atas = h + 2.45; muka.w2 = maju;
      K('plaster', rnd() < .6 ? warna : pick(DINDING), u0 + .02, u1 - .02, h, atas, blk, w2); K('plain', '#6f675d', u0, u1, h - .09, h + .05, blk, w2 + s * .07);
      const n = W > 6.4 ? 3 : 2; for (let i = 0; i < n; i++) jendela();
      if (rnd() < .4) { muka.balkon = true; K('plain', '#3d5a56', u0 + .1, u1 - .1, h + .8, h + .85, w2 + s * .42, w2 + s * .46); K('plain', '#6f675d', u0, u1, h - .05, h + .05, w2, w2 + s * .5); for (let u = u0 + .15; u < u1; u += .42) K('plain', '#3d5a56', u, u + .03, h, h + .8, w2 + s * .43, w2 + s * .455); }
    }
    muka.atas = atas; if (!alih && !khusus) catatPintu(m, w, s, tukar, toko ? muka.n : null);
    if (rnd() < .6) { muka.genteng = true; const g = pelana(W + .3, d + .9, rnd(1.1, 1.6)), x = m, z = (w + blk) / 2; if (tukar) add(g, 'genteng', pick(GENTENG), z, atas, x, 0, Math.PI / 2, 0); else add(g, 'genteng', pick(GENTENG), x, atas, z); }
    else { muka.warnaSeng = pick(SENG); if (rnd() < .5) { const x = tukar ? w - s * 2 : m, z = tukar ? m : w - s * 2; add(new THREE.CylinderGeometry(.5, .5, 1.1, 12), 'plain', pick(['#e0702a', '#3d6fa8', '#e0702a']), x, atas + 1.75, z); add(new THREE.CylinderGeometry(.16, .42, .16, 12), 'plain', '#c9622a', x, atas + 2.36, z); for (const [a, b] of [[-.36, -.36], [.36, -.36], [-.36, .36], [.36, .36]]) box('plain', '#555a5e', x + a - .03, x + a + .03, atas, atas + 1.2, z + b - .03, z + b + .03); box('plain', '#555a5e', x - .44, x + .44, atas + 1.14, atas + 1.2, z - .44, z + .44); } }
    if (toko) {
      const v = muka.balkon ? .56 : .16, y = 2.76, l = Math.min(W - .4, 6.4);
      if (khusus) { const p = new THREE.Mesh(new THREE.PlaneGeometry(W - .3, .95), gambarIklan(isiSlot(khusus), 1024, 1024 * .95 / (W - .3))); p.position.set(m, 2.94, w + s * (v + .01)); p.rotation.y = s > 0 ? 0 : Math.PI; (alih ? cadangan : scene).add(p); K('plain', '#3a3f44', u0 + .13, u1 - .13, 2.44, 3.44, w, w + s * v); }
      else { papan.push(tukar ? [w + s * (v + .01), y, m, s > 0 ? Math.PI / 2 : -Math.PI / 2, l, muka.n] : [m, y, w + s * (v + .01), s > 0 ? 0 : Math.PI, l, muka.n]); K('plain', '#3a3f44', m - l / 2 - .04, m + l / 2 + .04, y - .36, y + .36, w, w + s * v); }
    }
    if (!(alih === 'deret' && adaDeret)) dandani(muka, { box, add });
  }
  /** Rumah lama tampil sampai bangunan dari aset terunduh, lihat deret.js. Tabrakannya tetap memakai kapling yang sama. */
  function rumahDeret(o, tukar = false) {
    const ganti = o.toko && o.jalan && !tukar && Math.abs(o.w - 8) < 9 && Math.abs((o.u0 + o.u1) / 2) > 14 && sewa.length ? [] : pilihDeret(o, tukar); if (!ganti.length) return rumah(o, tukar);      // toko sponsor tetap
    const p = papan.length; alih = 'deret'; rumah(o, tukar); alih = false; papan.length = p;
    for (const [i, b] of ganti.entries()) { const n = Math.abs(Math.round(b.x * 3 + b.z * 7) + i) % TOKO.length; deretBaru.push(b); catatPintu(tukar ? b.z : b.x, o.w, o.s, tukar, o.toko ? n : null); if (b.papan) papan.push([b.papan.x, b.papan.y, b.papan.z, b.papan.putar, b.papan.lebar, n, b.papan.tinggi]); }
  }
  /** Pintu rumah yang baru diganti bangunan tetap dihitung, supaya nomor pintu di simpanan pemain (toko miliknya, rumah yang kemalingan) tidak bergeser. */
  const tahanPintu = (o) => { for (let i = Math.max(1, pilihDeret(o, false).length); i > 0; i--) catatPintu(1e6, 1e6, 1, false, null); };
  const { rumah: deret, gang } = petak();
  const bangun = (r, f = rumahDeret) => f({ u0: r.x0, u1: r.x1, w: r.hadap > 0 ? r.z1 : r.z0, s: r.hadap, d: r.z1 - r.z0, tingkat: r.tingkat, toko: r.toko, jalan: r.jalan, kiri: r.kiri, kanan: r.kanan });
  const kapling = GEDUNG.map((g) => g.ganti).filter(Boolean), potLama = new Set();
  for (const r of deret) {
    if (!kapling.some(([a, b, c, d]) => r.x0 > a && r.x1 < b && r.z0 > c && r.z1 < d)) { bangun(r); continue; }
    const p = papan.length, q = pot.length; sementara(() => bangun(r, rumah)); papan.length = p; if (GEDUNG.some((g) => g.baru && r.x0 > g.ganti[0] && r.x1 < g.ganti[1] && r.z0 > g.ganti[2] && r.z1 < g.ganti[3])) bangun(r, tahanPintu); for (const x of pot.slice(q)) potLama.add(x);
  }
  // tepi peta: deret yang menutup pandangan keluar
  for (let x = X0; x < X1;) { const w = Math.min(rnd(6, 9), X1 - x); rumahDeret({ u0: x, u1: x + w, w: 90, s: -1, d: 8, tingkat: rnd() < .6 ? 2 : 1, toko: rnd() < .4 }); x += w; }
  for (const s of [-1, 1]) for (let z = -112; z < 88;) { const w = Math.min(rnd(6, 9), 88 - z); rumahDeret({ u0: z, u1: z + w, w: s * 145, s: -s, d: 8, tingkat: rnd() < .6 ? 2 : 1, toko: rnd() < .4 }, true); z += w; }
  for (const [x0, x1, z0, z1] of gang) { T.box('ground', '#8b8478', x0 + 1.5, x1 - 1.5, -.1, x1 - x0 > z1 - z0 ? -.012 : -.008, z0 + .1, z1 - .1); if (x1 - x0 > z1 - z0) { const z = (z0 + z1) / 2; for (let x = x0 + 16; x < x1 - 8; x += 26) if (!(x > -30 && x < 30 && z > -40 && z < 4)) { box('plain', '#7b766c', x - .05, x + .05, 0, 4.6, z1 - .25, z1 - .15); box('lamp', '#fff3d6', x - .12, x + .12, 4.4, 4.5, z - .3, z + .1); lamps.push([x, 4.1, z, 9, '#ffd9a0']); } } }

  // ---- tiang, kabel, lampu jalan ------------------------------------------------------------------
  const KABEL = [[-.2, 7.52, .5], [.2, 7.52, .6], [-.2, 6.9, .6], [.2, 6.9, .55], [.1, 5.2, .7], [-.1, 5.05, 1], [.12, 4.95, .8], [-.05, 4.85, 1.15]];      // jarak dari tiang, tinggi, kendur
  const kabel = (a, c, kendur) => { const p = [], n = 6; for (let i = 0; i <= n; i++) { const t = i / n; p.push(new THREE.Vector3(a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t - Math.sin(Math.PI * t) * kendur, a[2] + (c[2] - a[2]) * t)); } const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), n, .014, 3); ini((a[0] + c[0]) / 2, (a[2] + c[2]) / 2).add(g, 'plain', '#141516'); };
  const simpang = (list, v) => list.some((j) => Math.abs(v - j.p) < j.l / 2 + 2);
  const cahaya = [];
  function tiang(x, z, dx, dz) {
    tanam = true; add(new THREE.CylinderGeometry(.07, .1, 7.9, 7), 'plain', '#8b867c', x, 3.95, z); block(x - .12, x + .12, z - .12, z + .12, 6); tiangDi.push([x, z, dx ? Math.PI / 2 : Math.PI]);
    box('plain', '#777b7e', Math.min(x, x + dx * 1.7) - .025, Math.max(x, x + dx * 1.7) + .025, 6.3, 6.35, Math.min(z, z + dz * 1.7) - .025, Math.max(z, z + dz * 1.7) + .025); tanam = false;
    box('lamp', '#fff3d6', x + dx * 1.7 - .22, x + dx * 1.7 + .22, 6.34, 6.4, z + dz * 1.7 - .22, z + dz * 1.7 + .22);
    lamps.push([x + dx * 1.7, 5.4, z + dz * 1.7, 15, '#ffe2b0', 2.2]); cahaya.push([x + dx * 1.7, z + dz * 1.7]);
  }
  for (const d of DATAR) { let lama = null; for (let x = X0 + 9; x < X1; x += 25) { const z = d.p + d.l / 2 + .55; if (simpang(TEGAK, x) || Object.values(TEMPAT).some((t) => Math.abs(t.di[0] - x) < 4 && Math.abs(t.di[1] - z) < 4)) { lama = null; continue; } tiang(x, z, 0, -1); if (lama) for (const [e, y, k] of KABEL) kabel([lama[0], y, lama[1] + e], [x, y, z + e], k); lama = [x, z]; } }
  for (const t of TEGAK) { let lama = null; for (let z = -98; z < 80; z += 25) { const x = t.p - t.l / 2 - .55; if (simpang(DATAR, z)) { lama = null; continue; } tiang(x, z, 1, 0); if (lama) for (const [e, y, k] of KABEL) kabel([lama[0] + e, y, lama[1]], [x + e, y, z], k); lama = [x, z]; } }

  // ---- tempat-tempat -----------------------------------------------------------------------------
  const L = (id) => TEMPAT[id].lahan;
  { // pasar: atap seng besar, lapak di bawahnya
    const [x0, x1, , z1] = L('pasar'); T.box('ground', '#a39a8b', x0, x1, -.1, .005, 13, z1);
    const lapak = []; for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) { if ((r * 7 + k * 3) % 11 === 4) continue; const x = x0 + 4.5 + k * 5.8, z = 20 + r * 7; lapak.push([x, 0, z, r % 2 ? Math.PI : 0]); block(x - 1.4, x + 1.4, z - 1.2, z + 1.2, 1.2); }
    { const baru = GEDUNG.filter((g) => g.lapak), ganti = ([x, , z]) => baru.some((g) => Math.hypot(g.x - x, g.z - z) < 1); sebar(props.market_stall, lapak.filter((l) => !ganti(l))); place(cadangan, props.market_stall, lapak.filter(ganti)); for (const o of solid.slice(-lapak.length)) if (ganti([(o.x0 + o.x1) / 2, 0, (o.z0 + o.z1) / 2])) usang.add(o); } sebar(props.goods_sack, lapak.filter((_, i) => i % 3 === 0).map(([x, , z]) => [x + 2, 0, z + .8, x])); sebar(props.market_umbrella, [[-52, 0, 15.6, 0]]); place(cadangan, props.market_umbrella, [[-27, 0, 15.4, 1]]);
    for (let x = x0 + 1.5; x < x1; x += 11.4) for (const z of [17, 31, 45]) { add(new THREE.CylinderGeometry(.09, .09, 5, 8), 'plain', '#5d6f6a', x, 2.5, z); block(x - .12, x + .12, z - .12, z + .12); }
    for (const [a, b] of [[16, 30], [32, 46]]) add(pelana(x1 - x0, b - a + 1, 1.8), 'zinc', '#8fa3a4', (x0 + x1) / 2, 5, (a + b) / 2);
    box('brick', '#b87f60', x0, x1, 0, 2.8, z1 - .2, z1); block(x0, x1, z1 - .2, z1); box('brick', '#b87f60', x1 - .2, x1, 0, 2.6, 18, z1); block(x1 - .2, x1, 18, z1);
    for (const x of [-43, -33]) { box('plain', '#2f7d76', x - .15, x + .15, 0, 4.4, 13.9, 14.2); block(x - .15, x + .15, 13.9, 14.2); }
    sign(10.6, 1.3, -38, 4.6, 14.05, Math.PI, (g, w, h) => tulis(g, w, h, '#2f7d76', '#fff', 'PASAR KAPUK', 'harga pas, uangnya yang tidak')); lamps.push([-38, 4, 22, 13, '#ffd9a0'], [-28, 4, 34, 13, '#ffd9a0']);
  }
  { // layanan warga
    const [x0, x1, , z1] = L('layanan'); T.box('ground', '#aaa294', x0, x1, -.1, .005, 13, z1); sementara(() => { box('plaster', '#e9e2cc', x0 + 2, x1 - 2, 0, 5, 24, z1); block(x0 + 2, x1 - 2, 24, z1, 5); add(pelana(x1 - x0 - 2, z1 - 22, 2.2), 'genteng', '#8f4a36', (x0 + x1) / 2, 5, (22 + z1) / 2);
    for (let x = x0 + 3; x < x1 - 2; x += 4.4) { box('plain', '#f4f1e6', x - .2, x + .2, 0, 5, 21.8, 22.2); block(x - .2, x + .2, 21.8, 22.2); if (Math.abs(x + 88) > 2) { box('plain', '#ece6d8', x + 1, x + 3.4, .9, 2.7, 23.9, 24); box('window', '#4c606a', x + 1.1, x + 3.3, 1, 2.6, 23.87, 24); } }
    box('tile', '#d6cfc0', x0 + 2, x1 - 2, 0, .1, 21.6, 24); box('kaca', '#7e97a0', -89.6, -86.4, .1, 2.8, 23.9, 24);
    sign(13, 1.1, -88, 4.3, 21.7, Math.PI, (g, w, h) => tulis(g, w, h, '#1d4f86', '#fff', 'KANTOR LAYANAN WARGA', 'Buka 08.00. Istirahat 08.15.')); });
    sementara(() => { add(new THREE.CylinderGeometry(.05, .06, 8, 8), 'plain', '#d8d8d8', -96, 4, 17.5); block(-96.2, -95.8, 17.3, 17.7); box('cloth', '#d7263d', -96, -94, 7.2, 7.85, 17.49, 17.51); box('cloth', '#f6f6f6', -96, -94, 6.55, 7.2, 17.49, 17.51); });
    lamps.push([-88, 3.6, 20.5, 12, '#fff0d0']);
  }
  { // puskesmas, menghadap barat
    const [x0, x1, z0, z1] = L('puskesmas'); T.box('ground', '#aaa294', x0, x1, -.1, .005, z0, z1); sementara(() => { box('plaster', '#f2f4f0', 70, x1, 0, 3.6, z0 + 1, z1 - 1); block(70, x1, z0 + 1, z1 - 1, 3.6); box('plain', '#2f8f5b', 69.95, 70, 0, .9, z0 + 1, z1 - 1); box('zinc', '#8fa3a4', 68.4, x1, 3.6, 3.75, z0 + .6, z1 - .6);
    for (const z of [-40, -37, -27, -24]) { box('plain', '#fff', 69.93, 70, 1, 2.4, z - .8, z + .8); box('window', '#4c606a', 69.9, 70, 1.1, 2.3, z - .7, z + .7); } box('kaca', '#8fb0ba', 69.9, 70, 0, 2.5, -33.4, -30.6);
    sign(8, 1.2, 69.8, 3.0, -32, -Math.PI / 2, (g, w, h) => { tulis(g, w, h, '#f7f7f4', '#1f6b4a', 'PUSKESMAS KAPUK', 'Senyum, sapa, sabar'); g.fillStyle = '#2f8f5b'; g.fillRect(h * .3, h * .38, h * .5, h * .18); g.fillRect(h * .46, h * .22, h * .18, h * .5); }); }); lamps.push([72, 3.4, -32, 11, '#eef6ff']); sebar(props.plastic_chair, [[69, 0, -36, -1.57], [69, 0, -35.2, -1.57], [69, 0, -28.5, -1.57]]);
  }
  { // masjid dan lapangan
    const s = 1.3; sementara(() => { sebar(props.small_mosque, [[-26, 0, -72, Math.PI / 2, s]]); padat(props.small_mosque, -26, -72, Math.PI / 2, s); }); T.box('ground', '#c2bbac', -36, -16, -.1, .004, -84, -58);
    T.box('rumput', '#7c8f52', -15, 7, -.1, .003, -103, -62); T.box('ground', '#a08a66', -6, -2, -.1, .006, -99, -66); for (const z of [-99, -66]) for (const x of [-5.6, -2.4]) { box('plain', '#f4f4f1', x - .05, x + .05, 0, 2, z - .05, z + .05); block(x - .1, x + .1, z - .1, z + .1); } for (const z of [-99, -66]) box('plain', '#f4f4f1', -5.6, -2.4, 1.95, 2.05, z - .05, z + .05);
    mangga.push([-32, 0, -92, 1, 1.2], [-20, 0, -96, 2, 1.1], [5, 0, -60.5, 3, .9]); lamps.push([-26, 3.6, -63, 12, '#fff0d0'], [-4, 5, -82, 15, '#eaf2ff']);
  }
  { // ruko Senyum Rakyat
    const [x0, x1, z0] = L('ruko'), z1 = 1.7; box('plaster', '#e8e4da', x0, x1, 0, 13, z0, z1); block(x0, x1, z0, z1, 13); box('plain', '#b9b2a4', x0 - .1, x1 + .1, 12.9, 13.3, z0, z1 + .2);
    for (let k = 0; k < 4; k++) { const a = x0 + k * 4.5; box('rolling', k === 1 ? '#7f94a3' : '#aab0b2', a + .3, a + 4.2, .05, 2.6, z1, z1 + .04); box('plain', '#8a8478', a - .12, a + .12, 0, 13, z1, z1 + .15); for (let y = 1; y < 4; y++) { box('plain', '#33383a', a + .5, a + 4, y * 3.1 + 1.1, y * 3.1 + 2.7, z1, z1 + .04); box(y === 2 ? 'window' : 'kaca', '#6b8794', a + .6, a + 3.9, y * 3.1 + 1.2, y * 3.1 + 2.6, z1, z1 + .06); } }
    sign(15, 1.4, 75, 3.55, z1 + .2, 0, (g, w, h) => { g.fillStyle = '#f3ead6'; g.fillRect(0, 0, w, h); smile(g, h * .8, h * .42, h * .42); g.fillStyle = '#a8283a'; g.font = `${h * .52}px ${FONT}`; g.fillText('SENYUM RAKYAT GROUP', w * .55, h * .4); g.fillStyle = '#5b4d46'; g.font = `${h * .22}px ${FONT}`; g.fillText('karier, pinjaman, dan ketenangan', w * .55, h * .8); });
    sign(3.4, .9, 77.2, 8.9, z1 + .12, 0, (g, w, h) => tulis(g, w, h, '#ffc914', '#1b1b2a', 'LOWONGAN', 'lantai 3, bawa seragam sendiri')); lamps.push([75, 4.4, 4, 12, '#ffe2b0']);
  }
  { // rental mobil: halaman terbuka, kantor kecil di belakang
    const [x0, x1, z0] = L('rental'); T.box('ground', '#a9a69c', x0, x1, -.1, .005, z0, 1.7); sementara(() => { box('plaster', '#dfe6ea', x0 + 1, x1 - 1, 0, 3.2, z0, -7.2); block(x0 + 1, x1 - 1, z0, -7.2, 3.2); box('plain', '#2c4a73', x0 + .8, x1 - .8, 3.2, 3.5, z0, -6.9);
    box('kaca', '#7e97a0', 48.6, 51.4, .1, 2.5, -7.2, -7.12); for (const x of [45, 53]) { box('plain', '#fff', x - .2, x + 2, .9, 2.4, -7.2, -7.15); box('window', '#4c606a', x - .1, x + 1.9, 1, 2.3, -7.18, -7.1); }
    for (const [a, b] of [[x0, x0 + .2], [x1 - .2, x1]]) { box('brick', '#b9a58e', a, b, 0, 1.6, z0, 1.2); block(a, b, z0, 1.2, 1.6); }
    sign(11, 1.1, 50, 2.98 + 1.0, -6.88, 0, (g, w, h) => tulis(g, w, h, '#2c4a73', '#ffc914', 'RENTAL SAMPAI RUMAH', 'lepas kunci, titip KTP')); }); lamps.push([50, 3.4, -4, 14, '#eef6ff']);
    sementara(() => { for (const x of [45.2, 48.6, 52, 55.2]) box('plain', '#e9e6dc', x - .05, x + .05, 0, .012, -5.4, -.4); });
  }
  { // pangkalan becak di samping pasar
    const at = [[-54.9, 0, 29.6, -Math.PI / 2], [-54.9, 0, 31.6, -Math.PI / 2]]; for (const a of at) placeDua(scene, props.becak, props.becak_jauh, a); for (const [x, , z] of at) block(x - 1.25, x + 1.25, z - .5, z + .5, 1.6); sebar(props.market_umbrella, [[-55, 0, 22.6, 0]]);
    for (const e of [-1, 1]) sign(1.8, .6, -56.87 + e * .06, 1.9, 24.9, e * Math.PI / 2, (g, w, h) => tulis(g, w, h, '#7a4a1a', '#fff', 'BECAK', 'tanpa aplikasi')); box('plain', '#4b4f52', -56.9, -56.84, 0, 2.2, 24.87, 24.93);
  }
  { // SPBU
    const x = -84, z = -9; T.box('ground', '#b5b1a8', -101, -67, -.1, .004, -20, 3.2); place(cadangan, props.fuel_station, [[x, 0, z, 0]]); sementara(() => padat(props.fuel_station, x, z, 0)); lamps.push([-88, 4, -4, 14, '#f4f8ff'], [-78, 4, -4, 14, '#f4f8ff']);
    box('brick', '#b9a58e', -101, -67, 0, 2.4, -20.2, -20); block(-101, -67, -20.3, -20);
  }
  { // terminal
    const [x0, x1, z0, z1] = L('terminal'); T.box('aspal', '#6a6b6e', x0, x1, -.1, .004, z0, z1); box('plaster', '#d7dfe0', x0 + 1, x1 - 1, 0, 4.4, z0, z0 + 7); block(x0 + 1, x1 - 1, z0, z0 + 7, 4.4); box('zinc', '#8fa3a4', x0, x1, 4.4, 4.55, z0, z0 + 9.5);
    for (let x = x0 + 3; x < x1; x += 6) { box('kaca', '#7e97a0', x - 1.6, x + 1.6, .4, 2.6, z0 + 7, z0 + 7.05); box('plain', '#e9b13a', x - 2, x + 2, 2.8, 3.1, z0 + 7, z0 + 7.06); }
    sebar(props.city_bus, BIS_TERMINAL); for (const [x, , z] of BIS_TERMINAL) { block(x - 1.45, x + 1.45, z - 6.1, z + 6.1, 3.2); solid.at(-1).buta = false; solid.at(-1).mobil = true; }      // bisnya datang dan pergi, jadi tidak dianggap menutupi pandangan
   
    for (const x of [104, 120]) { box('plain', '#1d4f86', x - .2, x + .2, 0, 5.2, 80.8, 81.2); block(x - .2, x + .2, 80.8, 81.2); } sign(16.4, 1.3, 112, 5.4, 81.1, 0, (g, w, h) => tulis(g, w, h, '#1d4f86', '#ffc914', 'TERMINAL KAPUK', 'hati-hati barang bawaan, dan ajakan')); sign(16.4, 1.3, 112, 5.4, 80.9, Math.PI, (g, w, h) => tulis(g, w, h, '#1d4f86', '#ffc914', 'TERMINAL KAPUK', 'terima kasih, hati-hati di jalan'));
    { // toilet umum: dua pintu di bawah papannya, dan bangku tunggu di sebelahnya
      const z = z0 + 7; for (const [e, warna] of [[-.6, '#2f6f8f'], [.6, '#a8506a']]) { const a = TOILET.x + e; box('plain', '#f0ede2', a - .5, a + .5, 0, 2.08, z, z + .05); box('plain', warna, a - .43, a + .43, .02, 2.0, z + .05, z + .085); box('plain', '#d8d2c0', a + .28, a + .36, .98, 1.04, z + .085, z + .14); sign(.34, .17, a, 1.62, z + .095, 0, (g, w, h) => tulis(g, w, h, '#fff', '#1d4f86', e < 0 ? 'PRIA' : 'WANITA', '')); }
      const [x, b] = TOILET.bangku; box('wood', '#8a6240', x - .8, x + .8, .4, .46, b - .2, b + .2); for (const e of [-.65, .65]) box('plain', '#4b4f52', x + e - .04, x + e + .04, 0, .4, b - .17, b + .17); block(x - .8, x + .8, b - .2, b + .2, .5);
    }
    sign(2.2, .7, TOILET.x, 2.47, z0 + 7.12, 0, (g, w, h) => tulis(g, w, h, '#fff', '#1d4f86', 'TOILET', 'Rp2.000, tisu tidak termasuk')); lamps.push([112, 4.6, 56, 15, '#eef6ff'], [120, 4.6, 74, 14, '#ffe2b0']);
  }
  { // halte
    const x = 36; sementara(() => { box('zinc', '#5b7c8a', x - 4, x + 4, 2.6, 2.7, .1, 2.4); for (const e of [-3.8, 3.8]) { box('plain', '#4b4f52', x + e - .06, x + e + .06, 0, 2.6, .3, .42); block(x + e - .1, x + e + .1, .25, .5); } box('kaca', '#9db7c0', x - 3.7, x + 1, .5, 2.2, .2, .24); block(x - 3.8, x + 3.8, .1, .3); box('plain', '#c9ccce', x - 3, x + .6, .42, .47, .45, .85); block(x - 3, x + .6, .4, .85, .5); });
    sign(3, .3, x, 3.3, 2.14, 0, (g, w, h) => tulis(g, w, h, '#1762a8', '#fff', 'HALTE GANG SEMPIT')); sign(.36, .36, x, 2.84, .1, 0, (g, w, h) => { g.fillStyle = '#f7f7f4'; g.beginPath(); g.arc(w / 2, h / 2, w * .46, 0, 7); g.fill(); g.strokeStyle = '#1b1b2a'; g.lineWidth = w * .05; g.stroke(); g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w * .36, h * .62); g.moveTo(w / 2, h / 2); g.lineTo(w * .83, h * .42); g.stroke(); }); lamps.push([x - 1.9, 2.45, .7, 7, '#eef6ff']);      // di samping, supaya jam haltenya tidak silau
  }
  for (const r of BIS) for (const [id, [x, z]] of r.halte) if (id !== 'halte') { // tiang perhentian bis
    const e = z > 0 ? (z > 50 || z > 8 ? 1 : -1) : -1, q = z + e * .35, X = x + 1.2; add(new THREE.CylinderGeometry(.04, .04, 2.6, 8), 'plain', '#4b4f52', X, 1.3, q); block(X - .06, X + .06, q - .06, q + .06, 2.6);
    sign(.62, .62, X, 2.3, q - e * .06, e > 0 ? Math.PI : 0, (g, w, h) => { g.fillStyle = '#1762a8'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = `${h * .36}px ${FONT}`; g.fillText('BIS', w / 2, h * .34); g.fillStyle = '#ffc914'; g.font = `${h * .4}px ${FONT}`; g.fillText(r.nama, w / 2, h * .74); });
  }
  { // stand es teh di depan pasar, di bawah payung
    const [x, z] = [-27, 14.6]; sementara(() => { box('wood', '#a87a45', x - .75, x + .75, .05, .95, z - .3, z + .3); box('plain', '#f4efe2', x - .82, x + .82, .95, 1, z - .36, z + .36); block(x - .8, x + .8, z - .35, z + .35, 1);
    add(new THREE.CylinderGeometry(.2, .17, .42, 14), 'kaca', '#a5531c', x - .42, 1.21, z); for (let i = 0; i < 5; i++) add(new THREE.CylinderGeometry(.05, .038, .15, 9), 'kaca', i % 2 ? '#c8752f' : '#e8b04a', x + i * .15, 1.08, z - .12 + (i % 2) * .2); });
    cadangan.add(sign(1.46, .5, x, .55, z - .32, Math.PI, (g, w, h) => tulis(g, w, h, '#c9302c', '#fff', 'ES TEH', 'manisnya jujur')));
  }
  { // kali, pagar, dan rumah seberang
    const air = new THREE.Mesh(new THREE.PlaneGeometry(340, 17).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#6a5f3f', roughness: .12, metalness: .1 })); air.position.set(0, AIR_KALI, -126.4); air.receiveShadow = true; scene.add(air);
    T.box('ground', '#8d8778', -168, 168, -2.4, -.01, -118.2, -117.8); T.box('ground', '#857d6a', -168, 168, -2.4, -.6, -165, -134.8); block(-170, 170, -119, -117, 1);
    // pagar sementara, sampai tepi kanal dari aset terunduh (src/kanal.js)
    sementara(() => { for (let x = -146; x < 146; x += 3) box('plain', '#4b6a72', x - .04, x + .04, 0, 1.05, -117.1, -117.02); for (const y of [.5, 1]) for (let x = -146; x < 146; x += 48) box('plain', '#4b6a72', x, x + 48, y, y + .05, -117.09, -117.03); });
    for (let x = -150; x < 150;) { const w = rnd(4.5, 7.5), h = rnd(2.4, 4.6), z = -135 - rnd(1.5); for (const e of [.3, w - .3]) for (const q of [0, 5.6]) box('wood', '#6b4a30', x + e - .08, x + e + .08, -1.9, .4, z - .3 - q, z - .1 - q); alih = 'deret'; box('plaster', pick(DINDING), x, x + w, .4, .4 + h, z - 6, z); box('window', '#4c606a', x + w / 2 - .5, x + w / 2 + .5, 1.6, 2.5, z, z + .04); box('zinc', pick(SENG), x - .2, x + w + .2, .4 + h, .5 + h, z - 6.2, z + .7); alih = false; box('wood', '#6b4a30', x - .1, x + w + .1, .22, .4, z - 6.2, z + .1); deretBaru.push(...pilihDeret({ u0: x, u1: x + w, w: z, s: 1, d: 6 }).map((b) => ({ ...b, y: .38 }))); x += w + rnd(.2, 1.4); }
    mangga.push([-91, 0, -115.2, 0, 1.45]); block(-91.4, -90.6, -115.6, -114.8, 3); sign(2.6, 1, -101, 1.9, -116.6, 0, (g, w, h) => tulis(g, w, h, '#f7f7f4', '#a8283a', 'DILARANG BUANG SAMPAH', 'yang baca, bilang ke yang tidak')); for (const e of [-1, 1]) box('plain', '#4b4f52', -101 + e - .04, -101 + e + .04, 0, 1.6, -116.68, -116.62);
    box('plain', '#a8283a', -96.4, -96.1, 0, 1.9, -117, -116.8);
  }
  { // pemakaman
    const [x0, x1, z0, z1] = L('makam'); T.box('rumput', '#6f8550', x0, x1, -.1, .003, z0 + 1.5, z1); for (const [a, b, c, d] of [[x0, 107.9, -105.4, -105.2], [116.1, x1, -105.4, -105.2], [x0, x0 + .2, -105.4, z1], [x1 - .2, x1, -105.4, z1], [x0, x1, z1 - .2, z1]]) { box('plaster', '#dcd6c8', a, b, 0, 1.3, c, d); block(a, b, c, d, 1.3); }
    for (let r = 0; r < 6; r++) for (let k = 0; k < 13; k++) { if (rnd() < .16 || Math.abs(x0 + 3 + k * 3 - 112) < 1.6) continue; const x = x0 + 3 + k * 3 + rnd(-.2, .2), z = -101.5 + r * 3.8; makamLama.box('tile', pick(['#c9c4b8', '#9fb3ad', '#b5b0a5']), x - .45, x + .45, 0, .3, z - .95, z + .95); makamLama.box('tile', '#ddd9cf', x - .3, x + .3, .3, .85, z - .95, z - .83);
      const besar = r === 1 && k === 11 ? ['makam-cungkup', 1.25, 1.7] : r === 3 && k === 3 ? ['makam-beratap', 1.12, 1.42] : null, [nama, s] = besar ?? [['nisan-kayu', .92], ['kijing-semen', .95], ['kijing-putih', .95], ['makam-klasik', .76]][(r * 7 + k * 5 + (k >> 2)) % 9 % 4]; benda.push([nama, [x, 0, z, besar ? 0 : Math.sin(r * 5 + k * 3) * .05, besar ? 1 : s], HP ? 40 : 60]);
      const [a, b] = besar ? besar.slice(1) : [.45, .95]; block(x - a, x + a, z - b, z + b, besar ? 2.4 : .6); }
    for (const [x, z, h, s] of [[104.5, -93.9, 1, 1.1], [119.5, -90.1, 2.4, 1.25], [98.5, -86.3, 4, 1], [122.5, -101.5, 5.1, 1.15]]) { benda.push(['pohon-kamboja', [x, 0, z, h, s], 70]); block(x - .12, x + .12, z - .12, z + .12, 2); }
    sign(2.6, .42, 112, 2.95, -105.62, Math.PI, (g, w, h) => tulis(g, w, h, '#3d4a3a', '#efe9d8', 'TPU KAPUK DAMAI')); mangga.push([98, 0, -100, 0, 1], [129, 0, -84, 2, 1.1], [100, 0, -82, 1, .9]);
  }
  { // rumah kosong di ujung Jalan Tikus: tembok, gerbang, dan sisa halaman di sekeliling rumahnya
    const [x0, x1, z0, z1] = ANGKER.lahan, [a, b] = ANGKER.gerbang, t = .15; T.box('rumput', '#5f6e44', x0, x1, -.1, .003, z0, z1);
    for (const [p, q, r, s, h] of [[x0, a, z1 - t, z1, 1.5], [b, x1, z1 - t, z1, 1.5], [x0, x0 + t, z0, z1, 2.1], [x1 - t, x1, z0, z1, 2.1], [x0, x1, z0, z0 + t, 2.1]]) { box('plaster', '#a09b86', p, q, 0, h, r, s); box('plaster', '#6f6d5c', p - .03, q + .03, h, h + .07, r - .03, s + .03); block(p, q, r, s, h); }
    for (const x of [a, b]) { box('plaster', '#948f7b', x - .22, x + .22, 0, 2.3, z1 - .3, z1 + .1); box('plaster', '#6f6d5c', x - .28, x + .28, 2.3, 2.42, z1 - .36, z1 + .16); block(x - .22, x + .22, z1 - .3, z1 + .1, 2.4); }
    const [lx, lz] = diRumah(-4.5, -3.9); lamps.push([lx, 1.5, lz, 5, '#ffb45e', .4]);
  }
  { // warteg
    const [x0, x1, z0] = L('warteg'), z1 = 80; T.box('tile', '#c9b9a4', x0, x1, -.1, .004, z0, 82); sementara(() => { box('plaster', '#8fc7a0', x0, x1, 0, 3, z0, z0 + 5); block(x0, x1, z0, z0 + 5, 3); box('plaster', '#8fc7a0', x0, x0 + .15, 0, 3, z0, z1); box('plaster', '#8fc7a0', x1 - .15, x1, 0, 3, z0, z1); block(x0, x0 + .15, z0, z1); block(x1 - .15, x1, z0, z1); box('zinc', '#a5673f', x0 - .3, x1 + .3, 3, 3.1, z0, z1 + .9);
    box('tile', '#2f7d76', x0 + 2, x1 - 2, 0, .95, 75.9, 76.5); block(x0 + 2, x1 - 2, 75.9, 76.5, 1); box('kaca', '#dcebe8', x0 + 2.2, x1 - 2.2, .95, 1.5, 75.95, 76.4); for (let i = 0; i < 9; i++) add(new THREE.CylinderGeometry(.24, .2, .12, 12), 'plain', pick(['#c9552f', '#e8b04a', '#6b8f3f', '#9b5d2f']), x0 + 3 + i, 1.05, 76.18);
    for (let i = 0; i < 14; i++) box('cloth', i % 2 ? '#2f8f5b' : '#f4f4f1', x0 + .3 + i * .96, x0 + 1.26 + i * .96, 2.2, 2.95, z1, z1 + .02); sign(9, .9, -22, 3.45, z1 + .95, 0, (g, w, h) => tulis(g, w, h, '#1f6b4a', '#ffc914', 'WARTEG BAHAGIA', 'kenyang dulu, hitungnya belakangan')); sebar(props.plastic_stool, [[-26, 0, 77.5, 0], [-24, 0, 77.6, 1], [-20, 0, 77.4, 2], [-18, 0, 77.6, 0]]); });
    lamps.push([-22, 2.7, 77.2, 9, '#ffe2b0']);
  }
  { // kafe Kopi Mahal Dikit, terbuka ke Jalan Raya
    const [x0, x1, , z1] = L('kafe'), z0 = 15; T.box('tile', '#b9a88f', x0, x1, -.1, .006, 13, z1); sementara(() => { box('brick', '#8a5a44', x0, x1, 0, 3.7, z1 - .2, z1); block(x0, x1, z1 - .2, z1, 3.7); for (const x of [x0, x1 - .2]) { box('plain', '#2b2d30', x, x + .2, 0, 3.7, z0, z1); block(x, x + .2, z0, z1, 3.7); } box('plain', '#2b2d30', x0 - .1, x1 + .1, 3.7, 4.05, z0 - .3, z1);
    for (const x of [25.2, 29.4]) { box('plain', '#2b2d30', x - .07, x + .07, 0, 3.7, z0, z0 + .14); block(x - .07, x + .07, z0, z0 + .14, 3.7); } for (const [a, b] of [[x0 + .2, 25.1], [29.5, x1 - .2]]) { box('wood', '#8a6240', a, b, 0, .5, z0, z0 + .14); box('plain', '#2b2d30', a, b, 2.9, 3, z0, z0 + .1); block(a, b, z0, z0 + .14, .6); }
    box('wood', '#8a6240', 24, 29.6, 0, 1.02, 20.6, 21.2); box('plain', '#e9e4da', 23.95, 29.65, 1.02, 1.08, 20.55, 21.25); block(24, 29.6, 20.6, 21.2, 1.1); box('plain', '#b9bcc0', 28, 29, 1.08, 1.5, 20.7, 21.15); box('plain', '#22242a', 28.1, 28.9, 1.2, 1.32, 20.64, 20.7); box('kaca', '#dcebe8', 24.3, 25.4, 1.08, 1.45, 20.7, 21.1); for (let i = 0; i < 4; i++) add(new THREE.CylinderGeometry(.05, .04, .1, 10), 'plain', '#f4efe2', 26 + i * .16, 1.13, 20.95);
    sign(4.6, 1.3, 26.8, 2.55, z1 - .22, Math.PI, (g, w, h) => { g.fillStyle = '#1b1b1d'; g.fillRect(0, 0, w, h); g.fillStyle = '#f4efe2'; g.font = `${h * .15}px ${FONT}`; ['Kopi susu ........ 28', 'Kopi, susunya beda ........ 34', 'Es batu ........ 9', 'Air putih, suasananya ........ 12'].forEach((t, i) => g.fillText(t, w / 2, h * (.19 + i * .21))); });
    sign(8.6, 1, 27.3, 4.5, z0 - .32, Math.PI, (g, w, h) => tulis(g, w, h, '#1b1b1d', '#ffe2b0', 'KOPI MAHAL DIKIT', 'dikitnya di gelas'));
    for (const [x, z] of MEJA_LAMA) { box('wood', '#6b4a30', x - .34, x + .34, .7, .74, z - .34, z + .34); box('plain', '#22242a', x - .03, x + .03, 0, .7, z - .03, z + .03); block(x - .34, x + .34, z - .34, z + .34, .8); add(new THREE.CylinderGeometry(.045, .035, .1, 10), 'plain', '#f4efe2', x - .15, .79, z); box('plain', '#aeb2b6', x + .02, x + .26, .74, .755, z - .14, z + .14); } sebar(props.plastic_stool, MEJA_LAMA.flatMap(([x, z]) => [[x - .72, 0, z, 0], [x + .72, 0, z, 1]]));
    });
    lamps.push([24.6, 2.7, 18, 9, '#ffcf8a'], [30.4, 2.7, 18, 9, '#ffcf8a']); pot.push([21.5, 14.6], [33.1, 14.6]);
  }
  { // papan nama di atas papan bawaan asetnya: minimarket punya slot sponsor
    const g = GEDUNG.find((o) => o.nama === 'minimarket'), [x, z] = titikGedung('minimarket', 0, .3), p = new THREE.Mesh(new THREE.PlaneGeometry(4.6 * g.s, 1.2 * g.s), gambarIklan(isiSlot('minimarket'), 1024, 267)); p.position.set(x, 4.795 * g.s, z); scene.add(p);
    const [a, b] = titikGedung('kedai-kopi', 0, .665); sign(2.74, .76, a, 3.02, b, Math.PI, (c, w, h) => tulis(c, w, h, '#4a2f1d', '#ffe2b0', 'KOPI MAHAL DIKIT', 'dikitnya di gelas'));
  }
  { // bangku panjang di terminal, dan papan kamar kosong
    const [x, z] = RUMAH[0].di; box('wood', '#8a6240', x - 1.1, x + 1.1, .42, .48, z - 1.1, z - .7); box('wood', '#8a6240', x - 1.1, x + 1.1, .7, .95, z - 1.12, z - 1.06); for (const e of [-.95, .95]) box('plain', '#4b4f52', x + e - .04, x + e + .04, 0, .95, z - 1.1, z - .72); block(x - 1.1, x + 1.1, z - 1.12, z - .7, 1);
    for (const [R, warna, teks] of [[RUMAH[2], '#6b5aa8', 'ada jendela'], [RUMAH[3], '#2f7d5b', 'tiga petak, dua kunci']]) { const [a, b, arah] = R.papan; box('plain', '#4b4f52', a - .54, a - .48, 0, 2.3, b - .03, b + .03); block(a - .56, a - .46, b - .06, b + .06, 2.3); sign(1.5, .8, a - .51 + arah * .04, 1.95, b, arah * Math.PI / 2, (g, w, h) => tulis(g, w, h, warna, '#fff', R.nama.toUpperCase(), teks)); }
  }
  { const [x, z] = LAPAK_PASAR; block(x - 1.4, x + 1.4, z - 1.2, z + 1.2, 1.2); }
  for (const [id, { di: [x, z] }] of Object.entries(LAPAK)) { block(x - .8, x + .8, z - .4, z + .4, 2); solid.at(-1).lapak = id; }      // gerobak pemain; dinyalakan di usaha.js
  { // sekolah, menghadap utara
    const [x0, x1, , z1] = L('sekolah'); T.box('ground', '#b0a48f', x0, x1, -.1, .004, -54, z1); sementara(() => { box('plaster', '#f0dca8', x0 + 1, x1 - 1, 0, 3.4, z1 - 8, z1); block(x0 + 1, x1 - 1, z1 - 8, z1, 3.4); add(pelana(x1 - x0 - 1, 10, 1.9), 'genteng', '#b5563a', (x0 + x1) / 2, 3.4, z1 - 4); box('plain', '#8a4a3a', x0 + 1, x1 - 1, 0, .9, z1 - 8.04, z1 - 8);
    for (let x = x0 + 4; x < x1 - 2; x += 5.4) { box('window', '#4c606a', x, x + 2.4, 1.2, 2.5, z1 - 8.06, z1 - 8); box('wood', '#8f1d1a', x + 3.1, x + 4, 0, 2.2, z1 - 8.06, z1 - 8); } });
    for (const [a, b] of [[x0, -109], [-103, x1]]) { box('plaster', '#e7a7a0', a, b, 0, 1.2, -52.6, -52.4); block(a, b, -52.6, -52.4, 1.2); } for (const x of [-109, -103]) box('plaster', '#c9302c', x - .2, x + .2, 0, 3, -52.7, -52.3);
    sign(6.4, .9, -106, 3.2, -52.6, Math.PI, (g, w, h) => tulis(g, w, h, '#fff', '#c9302c', 'SD KAMPUNG KAPUK', 'Gratis, kecuali yang tidak')); sementara(() => { add(new THREE.CylinderGeometry(.05, .06, 7, 8), 'plain', '#d8d8d8', -106, 3.5, -46); block(-106.2, -105.8, -46.2, -45.8); box('cloth', '#d7263d', -106, -104.4, 6.4, 6.9, -46.01, -45.99); box('cloth', '#f6f6f6', -106, -104.4, 5.9, 6.4, -46.01, -45.99); }); mangga.push([-120, 0, -48, 1, .9], [-92, 0, -49, 2, .85]);
  }

  // ---- hijau-hijau, motor parkir, papan toko ----------------------------------------------------------
  const kosong = (x, z, r) => !solid.some((b) => x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r);
  for (let i = 0; i < 500 && pisang.length + kelapa.length < 60; i++) { const [x0, x1, z0, z1] = pick(BLOK), x = rnd(x0 + 3, x1 - 3), z = rnd(z0 + 3, z1 - 3); if (gang.some((g) => x > g[0] - .5 && x < g[1] + .5 && z > g[2] - .5 && z < g[3] + .5) || !kosong(x, z, .8) || Object.values(TEMPAT).some((t) => t.lahan && x > t.lahan[0] && x < t.lahan[1] && z > t.lahan[2] && z < t.lahan[3])) continue; (rnd() < .6 ? pisang : kelapa).push([x, 0, z, rnd(6), rnd(.75, 1.05)]); block(x - .2, x + .2, z - .2, z + .2, 3); }
  // bangunan dari aset: tabrakannya menggantikan rumah kotak, dan tanaman di atasnya dicabut
  const tapak = GEDUNG.filter((g) => g.ganti).map((g) => g.ganti), tercabut = ([x, , z]) => tapak.some(([a, b, c, d]) => x > a - .4 && x < b + .4 && z > c && z < d);
  { const cabut = [...pisang, ...kelapa].filter(tercabut), sisa = solid.filter((o) => !usang.has(o) && !o.lama && !cabut.some(([x, , z]) => Math.abs(o.x0 + .2 - x) < .01 && Math.abs(o.z0 + .2 - z) < .01)); solid.splice(0, solid.length, ...sisa); }
  for (const [x, z, h] of [...MEJA_BENSIN, ...MEJA_JAJAN]) { const melintang = Math.abs(Math.sin(h)) > .5, a = melintang ? .27 : .62, b = melintang ? .62 : .27; block(x - a, x + a, z - b, z + b, 1); }
  for (const [nama, l] of Object.entries(DI_TEMBOK)) l.forEach(([x, z, s], i) => benda.push([nama, [x, nama === 'blower-ac' ? 2.55 + (i % 3) * .12 : 2.2, z, -s * Math.PI / 2, .85], 26]));
  for (const [x, y, z, h] of AC_DALAM) benda.push(['ac-dinding', [x, y, z, h, 1], 16]);
  for (const [nama, x, z, putar, a, b, h, jarak = 30] of PRINTILAN) { benda.push([nama, [x, 0, z, putar, 1], jarak]); if (h) block(x - a, x + a, z - b, z + b, h); }
  for (const g of GEDUNG) for (const o of kotakGedung(g)) block(o.x0, o.x1, o.z0, o.z1, o.h); for (const [x0, x1, z0, z1, h, warna] of TEMBOK) { box('plaster', warna, x0, x1, 0, h, z0, z1); if (Math.min(x1 - x0, z1 - z0) > 1) box('zinc', '#8f8a80', x0, x1, h, h + .08, z0, z1); block(x0, x1, z0, z1, h); }
  for (const [x, , z, , s = 1] of mangga) block(x - .25 * s, x + .25 * s, z - .25 * s, z + .25 * s, 3);
  const pisangJadi = pisang.filter((p) => !tercabut(p)); const pisangLama = new THREE.Group(); place(pisangLama, props.banana_plant, pisangJadi); scene.add(pisangLama); sebar(props.coconut_palm, kelapa.filter((p) => !tercabut(p))); place(tanamLama, props.mango_tree, mangga);
  // pohon peneduh di antara tiang listrik, dipangkas ramping supaya tidak menyapu atap bis
  const peneduh = [], diRaya = ([, , z]) => Math.abs(z - DATAR[2].p) < 8, jauhDari = (x, z, l, r) => l.every(([a, b]) => Math.hypot(a - x, b - z) > r), ramai = [...Object.values(TEMPAT).map((t) => t.di), ...BIS.flatMap((b) => b.halte.map((h) => h[1])), ...GEDUNG.filter((g) => !g.teduh).map((g) => [g.x, g.z])];
  const tanamPeneduh = (x, z) => { if (!kosong(x, z, .7) || !jauhDari(x, z, ramai, 7) || !jauhDari(x, z, motor.map((m) => [m[0], m[2]]), 1.6) || Object.values(TEMPAT).some((t) => t.lahan && x > t.lahan[0] && x < t.lahan[1] && Math.min(Math.abs(z - t.lahan[2]), Math.abs(z - t.lahan[3])) < 3)) return; const k = peneduh.length; peneduh.push([x, 0, z, k * 2.4, .62 + (k % 3) * .05, 1.04 + (k % 4) * .06]); block(x - .15, x + .15, z - .15, z + .15, 3); box('ground', '#6b5a44', x - .42, x + .42, .001, .02, z - .42, z + .42); for (const [a, b, c, d] of [[-.46, .46, -.46, -.4], [-.46, .46, .4, .46], [-.46, -.4, -.4, .4], [.4, .46, -.4, .4]]) box('plain', '#a49c8e', x + a, x + b, 0, .07, z + c, z + d); };
  for (const d of DATAR.slice(1)) for (let x = X0 + 21.5; x < X1; x += 25) if (!simpang(TEGAK, x)) tanamPeneduh(x, d.p + d.l / 2 + .55);
  for (const t of TEGAK) for (let z = -85.5; z < 80; z += 25) if (!simpang(DATAR, z)) tanamPeneduh(t.p - t.l / 2 - .55, z);
  place(tanamLama, props.mango_tree, peneduh.map((p) => p.slice(0, 5)));
  tanam = true; for (const p of pot) { const [x, z] = p; alih = potLama.has(p); add(new THREE.CylinderGeometry(.16, .12, .28, 9), 'plain', pick(['#b5563a', '#e9e9e4', '#3a3f44']), x, .14, z); for (let i = 0; i < 5; i++) add(new THREE.PlaneGeometry(.09, .5), 'leaf', pick(['#4f7d3a', '#6b9a45', '#3d6b3a']), x, .48, z, .3, i * 1.26); } alih = tanam = false;
  const kotakMotor = motor.map(([x, , z]) => { block(x - .35, x + .35, z - .8, z + .8, 1); return solid.at(-1); });
  const kotakMobil = MOBIL_PARKIR.map(({ di: [x, z, h] }) => { const a = Math.abs(Math.sin(h)) > .5 ? 2.1 : .88, b = a > 1 ? .88 : 2.1; block(x - a, x + a, z - b, z + b, 1.5); solid.at(-1).mobil = true; return solid.at(-1); });
  for (const { di: [x, z, h], badan: [p, l] } of DINAS_PARKIR) { const a = Math.abs(Math.sin(h)) > .5 ? p / 2 : l / 2, b = a === p / 2 ? l / 2 : p / 2; block(x - a, x + a, z - b, z + b, 1.5); solid.at(-1).mobil = true; }
  sebar(props.traffic_light, [[-64.2, 0, 2.4, Math.PI / 2], [-55.8, 0, 13.8, -Math.PI / 2], [55.8, 0, 2.4, Math.PI / 2], [64.2, 0, 13.8, -Math.PI / 2]]); for (const [x, z] of [[-64.2, 2.4], [-55.8, 13.8], [55.8, 2.4], [64.2, 13.8]]) block(x - .15, x + .15, z - .15, z + .15);
  { const [c, g] = makeCanvas(2048, 1536); g.textBaseline = 'middle'; TOKO.forEach(([t, w, k], i) => { const x = (i % 2) * 1024, y = Math.floor(i / 2) * 128, gaya = i % 4, terang = gaya === 1; g.save(); g.beginPath(); g.rect(x, y, 1024, 128); g.clip();
      g.fillStyle = terang ? '#f6efdd' : w; g.fillRect(x, y, 1024, 128); g.fillStyle = terang ? w : 'rgba(255,255,255,.16)'; if (gaya === 0) for (let q = -1; q < 9; q++) { g.beginPath(); g.moveTo(x + q * 130, y + 128); g.lineTo(x + q * 130 + 60, y + 128); g.lineTo(x + q * 130 + 124, y); g.lineTo(x + q * 130 + 64, y); g.fill(); } else if (gaya === 1) { g.fillRect(x, y, 1024, 12); g.fillRect(x, y + 116, 1024, 12); } else if (gaya === 2) { g.beginPath(); g.ellipse(x + 1024, y + 64, 250, 150, 0, 0, 7); g.fill(); } else g.fillRect(x, y + 92, 1024, 36);
      // lingkaran inisial di kiri, nama, lalu keterangan kecil
      g.fillStyle = terang ? w : '#f5d34a'; g.beginPath(); g.arc(x + 74, y + 64, 44, 0, 7); g.fill(); g.textAlign = 'center'; g.fillStyle = terang ? '#fff' : '#22262b'; g.font = `60px ${FONT}`; g.fillText(t[0], x + 74, y + 68); g.fillStyle = terang ? w : '#fff'; g.font = `62px ${FONT}`; g.fillText(t, x + 560, y + 50, 840); g.fillStyle = terang ? '#4a4238' : '#fff3cf'; g.font = `28px ${FONT}`; g.fillText(k, x + 560, y + 102, 840); g.restore(); });
    const per = new Map(), bahan = new THREE.MeshStandardMaterial({ map: texture(c), roughness: .85 });
    for (const [x, y, z, putar, w, n, t = .66] of papan) { const k = `${Math.floor(x / 90)},${Math.floor(z / 90)}`, geo = new THREE.PlaneGeometry(w, t), uv = geo.attributes.uv, u = (n % 2) / 2, v = 1 - (Math.floor(n / 2) + 1) / 12; for (let i = 0; i < 4; i++) uv.setXY(i, u + uv.getX(i) / 2, v + uv.getY(i) / 12); geo.rotateY(putar).translate(x, y, z); if (!per.has(k)) per.set(k, []); per.get(k).push(geo); }
    for (const l of per.values()) { const m = new THREE.Mesh(gabung(l), bahan); m.receiveShadow = true; scene.add(m); } }

  makamLama.finish(makamGrup, kepala); scene.add(makamGrup); kepala.finish(scene); for (const b of bagian.values()) b.finish(scene, kepala); kotakLama.finish(cadangan, kepala); scene.add(cadangan); kotakDeret.finish(deretLama, kepala); scene.add(deretLama); kotakTanam.finish(tanamLama, kepala); scene.add(tanamLama);
  // lingkaran cahaya di bawah lampu jalan, murah karena hanya gambar
  const [c, g] = makeCanvas(64), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,214,150,1)'); q.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64);
  const sinar = new THREE.InstancedMesh(new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: texture(c), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), cahaya.length), M = new THREE.Matrix4();
  cahaya.forEach(([x, z], i) => sinar.setMatrixAt(i, M.makeTranslation(x, .02, z))); sinar.visible = false; scene.add(sinar);
  return { pintu, cadangan, deret: { letak: deretBaru, lama: deretLama }, tanaman: { mangga: [...mangga, ...peneduh.filter((p) => !diRaya(p))], ketapang: peneduh.filter(diRaya).map(([x, y, z, putar], i) => [x, y, z, putar, .44 + i % 3 * .03, .7 + i % 4 * .04]), pisang: pisangJadi, benda, susulLama: [pisangLama, makamGrup], tiang: tiangDi, pot: pot.filter((p) => !potLama.has(p)), lama: [tanamLama] }, parkir: [...motor.map(([x, , z, h], i) => ({ i, x, z, h, kotak: kotakMotor[i] })), ...MOBIL_PARKIR.map(({ di: [x, z, h] }, i) => ({ i: 100 + i, x, z, h, kotak: kotakMobil[i] }))], malam(n) { kepala.material('window').emissiveIntensity = n * .7; kepala.material('lamp').emissiveIntensity = n * 1.4; kepala.material('jendela').emissiveIntensity = n * .9; kepala.material('isi').emissiveIntensity = .3 + n * .5; kepala.material('lampuToko').emissiveIntensity = .5 + n * 1.3; sinar.material.opacity = n * .3; sinar.visible = n > .02; } };
}
