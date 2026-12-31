import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { FONT, bahanFoto, board, kakiDinding, makeCanvas, papanFoto, texture } from './bahan.js';
import { jamDinding, jendela } from './isi-rumah.js';
import { ambilGlb } from './loader.js';
import { RUANG } from './rumah-data.js';
import { padatkanPetak } from './padat.js';
import { ruangOrang, satukanPapan } from './ruang-orang.js';

// Isi tempat tinggal selain kos yang lama: kos Bu Ratna, kontrakan Haji Mamat, dan rumah sendiri.
// Berdiri jauh di luar kota seperti lantai 3 ruko, dibuat waktu pertama didatangi, dan hanya digambar selama dikunjungi.
const { PI, sin, cos } = Math, TINGGI = 2.8;
const simpan = new Map(), bahan = (warna, kasar = .8, lain) => { const k = `${warna}|${kasar}|${lain ? JSON.stringify(lain) : ''}`; if (!simpan.has(k)) simpan.set(k, new THREE.MeshStandardMaterial({ color: warna, roughness: kasar, ...lain })); return simpan.get(k); };
const foto = (jenis, warna) => { const k = `${jenis}|${warna}`; if (!simpan.has(k)) simpan.set(k, bahanFoto(jenis, warna)); return simpan.get(k); };
const besi = '#8f979c', gambar = (w, h, f) => { const [c, g] = makeCanvas(w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; f(g, w, h); return texture(c); };
/** Warna langit di jendela: malam biru tua, siang putih. */
const MALAM = new THREE.Color('#1b2a55'), SIANG = new THREE.Color('#ffffff'), SORE = new THREE.Color('#ffb27a');
export const terangJam = (j) => THREE.MathUtils.smoothstep(j, 5.2, 7.2) * (1 - THREE.MathUtils.smoothstep(j, 17, 18.6));

/** Alat menaruh bentuk ke satu grup. */
function tukang(g) {
  const pasang = (geo, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; o.receiveShadow = true; g.add(o); return o; };
  const p = {
    g, pasang,
    grup(x, z, ry = 0, y = 0) { const n = new THREE.Group(); n.position.set(x, y, z); n.rotation.y = ry; g.add(n); return tukang(n); },
    /** Kotak polos, tengah alasnya di (x, y, z). */
    kotak: (l, t, d, warna, x, y, z, kasar = .7) => pasang(new THREE.BoxGeometry(l, t, d), bahan(warna, kasar), x, y + t / 2, z),
    kayu: (l, t, d, warna, x, y, z) => pasang(papanFoto('wood', l, t, d), foto('wood', warna), x, y + t / 2, z),
    empuk: (l, t, d, warna, x, y, z, r = .05, kasar = .95) => pasang(new RoundedBoxGeometry(l, t, d, 4, Math.min(r, t / 2 - .001)), typeof warna === 'string' ? bahan(warna, kasar) : warna, x, y + t / 2, z),
    tabung: (r, t, warna, x, y, z, kasar = .5, r2 = r) => pasang(new THREE.CylinderGeometry(r, r2, t, 24), bahan(warna, kasar), x, y + t / 2, z),
    bola: (r, warna, x, y, z, kasar = .5) => pasang(new THREE.SphereGeometry(r, 18, 12), bahan(warna, kasar), x, y, z),
  };
  return p;
}

// ---- perabot. Semua menghadap +z sebelum diputar --------------------------------------------------------
/** Gambar acara di layar televisi. */
const acara = (l, t) => new THREE.Mesh(new THREE.PlaneGeometry(l, t), new THREE.MeshBasicMaterial({ map: gambar(256, 144, (c) => { const s = c.createLinearGradient(0, 0, 0, 144); s.addColorStop(0, '#5aa6d8'); s.addColorStop(1, '#bfe3c4'); c.fillStyle = s; c.fillRect(0, 0, 256, 144); c.fillStyle = '#3f8f57'; c.fillRect(0, 100, 256, 44); c.fillStyle = '#fff'; c.beginPath(); c.arc(150, 104, 9, 0, 7); c.fill(); for (const [a, w] of [[90, '#d7263d'], [186, '#f2c230']]) { c.fillStyle = w; c.fillRect(a, 66, 18, 30); c.fillStyle = '#7a4a2e'; c.beginPath(); c.arc(a + 9, 58, 8, 0, 7); c.fill(); } c.fillStyle = '#b3202a'; c.fillRect(0, 122, 256, 22); c.fillStyle = '#fff'; c.font = `15px ${FONT}`; c.fillText('FINAL ANTARKAMPUNG  2 - 2', 128, 134); }) }));
function bingkai(t, l, h, x, y, z, ry, lukis, kayu = '#5b3b22') { const p = t.grup(x, z, ry, y); p.kayu(l + .07, h + .07, .025, kayu, 0, -(h + .07) / 2, .012); p.pasang(new THREE.PlaneGeometry(l, h), new THREE.MeshStandardMaterial({ map: gambar(Math.round(l * 512), Math.round(h * 512), lukis), roughness: .5 }), 0, 0, .028); return p; }
const orangFoto = (c, x, y, s, baju, kerudung, rambut = '#22170f') => { c.fillStyle = baju; c.beginPath(); c.ellipse(x, y + 88 * s, 50 * s, 58 * s, 0, 0, 7); c.fill(); c.fillStyle = kerudung ?? rambut; c.beginPath(); c.ellipse(x, y + (kerudung ? 12 : -2) * s, 33 * s, (kerudung ? 44 : 32) * s, 0, 0, 7); c.fill(); c.fillStyle = '#d9a27a'; c.beginPath(); c.ellipse(x, y + 8 * s, 22 * s, 27 * s, 0, 0, 7); c.fill(); c.strokeStyle = '#7a3f2a'; c.lineWidth = 2.5 * s; c.beginPath(); c.arc(x, y + 12 * s, 9 * s, .4, 2.7); c.stroke(); };
/** Foto keluarga: Ibu, Sari, dan kamu. */
const fotoKeluarga = (c, w, h) => { const s = c.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#c9d8cf'); s.addColorStop(1, '#e8dcc0'); c.fillStyle = s; c.fillRect(0, 0, w, h); c.save(); c.scale(w / 360, h / 260); orangFoto(c, 95, 96, 1, '#3f5a78'); orangFoto(c, 185, 104, 1, '#a8566a', '#7d8fa6'); orangFoto(c, 272, 122, .86, '#e6e2d6', '#f2f0ea'); c.restore(); };
function karpet(t, l, d, x, z, warna, tepi) { t.empuk(l, .014, d, tepi, x, .001, z, .006); t.empuk(l - .16, .016, d - .16, warna, x, .002, z, .006); }
/** Meja dapur beton berubin dengan bak cuci. Punggungnya di -z. */
function mejaDapur(t, x, z, l, warna = '#dfe6e2') { const p = t.grup(x, z); p.pasang(papanFoto('tile', l, .06, .6), foto('tile', warna), 0, .85, 0); p.pasang(papanFoto('plaster', l, .82, .52), foto('plaster', '#e9e4d6'), 0, .41, -.03); for (let i = 0; i < Math.floor(l / .6); i++) p.kayu(.52, .62, .02, '#8fae9f', -l / 2 + .34 + i * .6, .1, .24); p.pasang(papanFoto('tile', l, .55, .02), foto('tile', '#b9d3cd'), 0, 1.16, -.29); p.kotak(.48, .012, .36, '#c3c9cc', l / 2 - .36, .88, 0, .3); p.kotak(.4, .006, .28, '#7b8488', l / 2 - .36, .892, 0, .35); p.tabung(.012, .24, '#d5dadd', l / 2 - .36, .88, -.2, .25); p.kotak(.022, .02, .16, '#d5dadd', l / 2 - .36, 1.11, -.13, .25); return p; }
/** Rak bumbu dan gantungan panci di atas meja dapur. */
function rakDapur(t, x, z, l) { const p = t.grup(x, z, 0, 1.55); p.kayu(l, .03, .22, '#a9784a', 0, 0, .1); for (let i = 0; i < Math.floor(l / .16); i++) p.tabung(.042, .13 + (i % 3) * .02, ['#c9552f', '#e8b04a', '#7a8f3a', '#f1e2b6', '#8c5a33'][i % 5], -l / 2 + .1 + i * .16, .03, .1, .4); for (let i = 0; i < 3; i++) { const o = p.tabung(.1 - i * .015, .03, '#8d949a', -l / 4 + i * .26, -.24, .06, .3); o.rotation.x = PI / 2; p.kotak(.02, .16, .012, '#2b2e33', -l / 4 + i * .26, -.16, .06); } }
const lampuBerdiri = (t, x, z) => { t.tabung(.14, .025, '#3a3f45', x, 0, z); t.tabung(.012, 1.4, '#3a3f45', x, .02, z); const k = new THREE.Mesh(new THREE.CylinderGeometry(.12, .2, .24, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#ffe3ae', side: THREE.DoubleSide })); k.position.set(x, 1.5, z); t.g.add(k); };
const kardus = (t, x, z) => { for (const [a, y, b, s, r] of [[0, 0, 0, 1, .1], [.46, 0, .06, .85, -.2], [.1, .36, .02, .8, .3]]) { const p = t.grup(x + a, z + b, r, y); p.kotak(.46 * s, .36 * s, .38 * s, '#b98a55', 0, 0, 0, .95); p.kotak(.07, .362 * s, .382 * s, '#d8bd8d', 0, 0, 0, .8); } };

/** Ruangan kosong: lantai, dinding dua warna, langit-langit, dan pintu di selatan. */
function kerangka(R, { atas, bawah, lantai, jenisLantai = 'tile', lis = '#f2ede0', sekat = [] }) {
  const g = new THREE.Group(), t = tukang(g), { l, d, pintu } = R, SETENGAH = 1; t.pasang(papanFoto(jenisLantai, l + .3, .1, d + 3.6), foto(jenisLantai, lantai), l / 2, -.05, d / 2 + 1.7); t.pasang(papanFoto('plaster', l + .3, .1, d + .3), foto('plaster', '#f4f1e8'), l / 2, TINGGI + .05, d / 2);
  const dinding = (n, x0, x1, z0, z1) => { const w = x1 - x0, e = z1 - z0; if (w < .02 || e < .02) return; n.pasang(papanFoto('plaster', w, SETENGAH, e), foto('plaster', bawah), (x0 + x1) / 2, SETENGAH / 2, (z0 + z1) / 2); n.pasang(papanFoto('plaster', w, TINGGI - SETENGAH, e), foto('plaster', atas), (x0 + x1) / 2, (TINGGI + SETENGAH) / 2, (z0 + z1) / 2); n.kotak(w + .02, .03, e + .02, lis, (x0 + x1) / 2, SETENGAH - .015, (z0 + z1) / 2); n.kotak(w + .024, .09, e + .024, '#7a6a58', (x0 + x1) / 2, 0, (z0 + z1) / 2); };
  /** Dinding memanjang di sumbu x dengan celah pintu [dari, sampai]. Kusennya ikut. */
  const berpintu = (n, z0, z1, celah) => { let x = 0; for (const [a, b] of celah) { dinding(n, x, a, z0, z1); n.pasang(papanFoto('plaster', b - a, TINGGI - 2.08, z1 - z0), foto('plaster', atas), (a + b) / 2, (TINGGI + 2.08) / 2, (z0 + z1) / 2); for (const q of [a + .03, b - .03]) n.kayu(.06, 2.08, z1 - z0 + .05, '#8a5f3c', q, 0, (z0 + z1) / 2); n.kayu(b - a, .06, z1 - z0 + .05, '#8a5f3c', (a + b) / 2, 2.03, (z0 + z1) / 2); x = b; } dinding(n, x, l, z0, z1); };
  dinding(t, -.14, l + .14, -.14, 0); dinding(t, -.14, 0, 0, d + 3.6); dinding(t, l, l + .14, 0, d + 3.6); const lepas = [];
  const S = t.grup(0, 0); berpintu(S, d, d + .14, [[pintu - .46, pintu + .46]]); S.kayu(.84, 2.0, .05, '#7d5230', pintu, 0, d + .09); for (const y of [.25, 1.1]) S.kayu(.6, .68, .02, '#925f38', pintu, y, d + .06); S.bola(.028, '#d9b45a', pintu + .33, 1, d + .045, .25); lepas.push({ z: d + .07, grup: S.g });
  for (const [z, celah] of sekat) { const n = t.grup(0, 0); berpintu(n, z - .05, z + .05, celah); lepas.push({ z, grup: n.g }); }
  // kotak gelap di sekeliling, supaya yang terlihat di luar dinding cuma gelap
  const luar = new THREE.Mesh(new THREE.BoxGeometry(l + 40, 30, d + 40), new THREE.MeshBasicMaterial({ color: '#0d0c0e', side: THREE.BackSide, fog: false })); luar.position.set(l / 2, 5, d / 2); g.add(luar);
  t.pasang(new THREE.CylinderGeometry(.16, .16, .05, 24), new THREE.MeshBasicMaterial({ color: '#fff1cf' }), l / 2, TINGGI - .03, d - 1.9); t.kotak(.7, .012, .42, '#7d4b3a', pintu, 0, d - .3, 1); return { g, t, lepas, dinding, dekatSekat: lepas.slice(1).map((s) => tukang(s.grup)) };
}

// Perabotnya dari aset character-3d, satu berkas per rumah: perabot/rumah-<nomor>.glb. Letaknya diatur di tools/ambil-perabot.mjs, tabrakannya di sini.
/** Kos Bu Ratna: satu kamar terang, meja belajar di bawah jendela. */
function kosRatna(R) {
  const k = kerangka(R, { atas: '#f3e3d3', bawah: '#d9a79a', lantai: '#e6dccb' }), { g, t } = k, kaca = [jendela(g, 2.35, 1.62, .01, 0, false)];
  karpet(t, 1.5, 1.05, 1.95, 2.45, '#e9d9b8', '#a8566a'); bingkai(t, .42, .56, .02, 1.72, 2.6, PI / 2, (c, w, h) => { c.fillStyle = '#f2c230'; c.fillRect(0, 0, w, h); c.fillStyle = '#23262b'; c.font = `${h * .12}px ${FONT}`; ['PELAN', 'TAPI', 'SAMPAI'].forEach((q, i) => c.fillText(q, w / 2, h * (.28 + i * .2))); }); bingkai(t, .3, .22, .02, 1.6, 3.35, PI / 2, fotoKeluarga);
  const lampu = new THREE.InstancedMesh(new THREE.SphereGeometry(.018, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffdf9a' }), 9), M = new THREE.Matrix4(); for (let i = 0; i < 9; i++) lampu.setMatrixAt(i, M.makeTranslation(.12 + i * .15, 2.24 - sin(i / 8 * PI) * .16, .04)); g.add(lampu);
  return { ...k, kaca, aset: [['lidah-mertua', 3.25, 0, 3.8, 0, .8]], tabrak: [[0, 1.2, 0, 2.15, .6], [3.05, 3.6, 1.9, 2.7, 1.8], [1.75, 2.98, 0, .62, .75], [2.1, 2.68, .7, 1.3, .9], [0, .42, 3.05, 3.76, 1], [3.1, 3.6, .78, 1.2, 1.2], [1.3, 1.7, .1, .5, 1], [.05, .55, 2.25, 2.75, .35]] };
}
/** Kontrakan Haji Mamat: ruang depan, kamar di tengah, dapur di belakang. */
function kontrakan(R) {
  const Z1 = 3.3, Z2 = 6.5, k = kerangka(R, { atas: '#e9efe2', bawah: '#8fb3a0', lantai: '#d8d3c4', sekat: [[Z1, [[2.55, 3.45]]], [Z2, [[2.55, 3.45]]]] }), { g, t } = k, kaca = [jendela(g, 3.79, 1.6, 8.6, -PI / 2, false), jendela(g, .01, 1.62, 1.9, PI / 2, false)];
  // dapur
  mejaDapur(t, 1.72, .32, 1.42); t.pasang(papanFoto('tile', .98, .55, .02), foto('tile', '#b9d3cd'), .5, 1.16, .03); rakDapur(t, 1.7, .02, 1.2); const km = t.grup(3.72, 1.9, -PI / 2); km.kotak(.8, 1.98, .05, '#3f7f96', 0, 0, 0, .5); km.kotak(.6, .6, .06, '#4c93ab', 0, 1.1, 0, .5); km.kotak(.6, .6, .06, '#4c93ab', 0, .25, 0, .5); km.bola(.025, '#d8d2c0', .3, 1, .05, .3); km.grup(0, .03, 0, 2.12).kotak(.5, .13, .01, '#ffffff', 0, 0, 0);
  // kamar dan ruang depan
  bingkai(t, .3, .22, .02, 1.65, 5.0, PI / 2, fotoKeluarga); t.empuk(.92, .07, 1.0, '#a8463a', .62, .13, 5.1, .03);
  const depan = k.dekatSekat[1], layar = acara(.36, .27); layar.position.set(1.27, .8, 7.142); depan.g.add(layar);
  return { ...k, kaca, aset: [['kasur-busa', .62, 0, 4.7, 0, 1], ['sirih-gading', 3.4, 0, 9.4, 0, .8]],
    tabrak: [[0, 2.44, 0, .68, .9], [0, .72, 2.2, 3.28, 1.6], [0, 2.55, Z1 - .05, Z1 + .05, 2.8], [3.45, 3.8, Z1 - .05, Z1 + .05, 2.8], [0, 2.55, Z2 - .05, Z2 + .05, 2.8], [3.45, 3.8, Z2 - .05, Z2 + .05, 2.8], [1.05, 2.15, Z1, Z1 + .66, 2], [0, 1.12, 3.72, 5.7, .25], [.65, 1.95, Z2, Z2 + .74, .6], [.95, 1.95, 7.98, 8.52, .35], [2.55, 3.65, 0, .55, .6], [.28, .72, 8.98, 9.42, .5], [3.18, 3.62, 7.53, 7.97, .5], [1.5, 1.9, 5.75, 6.15, 1], [0, .5, 5.94, 6.42, 1.1], [3.25, 3.8, 5.82, 6.4, .35], [3.42, 3.8, 2.5, 3.12, .5]] };
}
/** Rumah sendiri. Perabotnya dibeli satu per satu; `isi` menyimpan grup dan tabrakannya. */
function rumahSendiri(R) {
  const ZT = 3.9, XT = 3.15, k = kerangka(R, { atas: '#f6f3ea', bawah: '#d9ddd2', lantai: '#e9e2d2', lis: '#c9a06c', sekat: [[ZT, [[1.75, 2.65], [3.9, 5.4]]]] }), { g, t, dinding } = k, isi = {};
  const kaca = [jendela(g, 1.55, 1.62, .01, 0, false), jendela(g, 4.0, 1.7, .01, 0, false), jendela(g, .01, 1.62, 6.1, PI / 2, false), jendela(g, R.l - .01, 1.62, 6.5, -PI / 2, false)];
  dinding(t, XT - .05, XT + .05, 0, ZT - .05); t.pasang(papanFoto('tile', 2.55, .62, .02), foto('tile', '#dfe6e6'), 4.48, 1.17, .012); kardus(t, 5.5, 7.7);
  const bagian = (id, f, tabrak = []) => { const n = t.grup(0, 0), m = k.dekatSekat[0].grup(0, 0); f?.(n, m); isi[id] = { grup: n.g, tembok: m.g, tabrak }; };
  bagian('springbed', null, [[.1, 1.88, 0, 2.1, .6], [1.9, 2.36, 0, .45, .5]]); bagian('dapur', null, [[5.8, 6.6, 0, .85, 1.5]]); bagian('makan', null, [[4.05, 5.45, 1.6, 3.3, .8]]);
  bagian('sofa', null, [[0, .92, 4.9, 7.2, .7], [.92, 1.68, 4.9, 5.85, .5], [1.35, 1.95, 6.05, 7.1, .4]]);
  bagian('tv', (n) => { const l = acara(1.15, .645); l.position.set(6.322, .818, 5.05); l.rotation.y = -PI / 2; n.g.add(l); }, [[6.05, 6.6, 4.1, 6.0, .9]]);
  bagian('hias', (n, m) => { bingkai(m, .72, .52, 3.27, 1.75, ZT + .055, 0, fotoKeluarga, '#8a5a35'); lampuBerdiri(m, .35, 4.45); jamDinding(m.g, 5.95, 2.0, ZT + .07, 8.3); for (const [x, y, w] of [[.62, 1.95, '#c9552f'], [1.05, 1.7, '#3f7f86']]) bingkai(m, .3, .3, x, y, ZT + .055, 0, (c, a, b) => { c.fillStyle = '#f3eddf'; c.fillRect(0, 0, a, b); c.fillStyle = w; c.beginPath(); c.arc(a / 2, b * .6, a * .28, PI, 0); c.fill(); c.fillStyle = '#e0a13c'; c.beginPath(); c.arc(a * .68, b * .3, a * .09, 0, 7); c.fill(); }); }, [[.2, .5, 4.3, 4.6, .4]]);
  return { ...k, kaca, isi, aset: [['kasur-busa', .75, 0, 1.15, 0, 1, 'springbed'], ['koper-lawas', 2.2, 0, .45, .3, 1, 'springbed'], ['ac-dinding', 1.2, 2.2, .12, 0, 1, null, 'springbed'], ['paku-hias', .4, 0, 7.75, 0, .95, null, 'hias'], ['bougenville', 2.95, 0, 4.25, 0, .7, null, 'hias']],
    tabrak: [[XT - .05, XT + .05, 0, ZT, 2.8], [0, 1.75, ZT - .05, ZT + .05, 2.8], [2.65, 3.9, ZT - .05, ZT + .05, 2.8], [5.4, 6.6, ZT - .05, ZT + .05, 2.8], [3.2, 5.72, 0, .62, .9], [2.5, 3.1, .76, 2.04, 2], [5.2, 6.25, 7.45, 7.95, .7], [3.25, 3.65, .8, 1.2, .6]] };
}
/** Keluarkan bentuk dari grup di dalamnya supaya yang bahannya sama bisa disatukan. Grup yang bisa disembunyikan sendiri dan langit di jendela dibiarkan. */
function ratakan(akar, jangan, kecuali) {
  akar.updateMatrixWorld(true); const balik = akar.matrixWorld.clone().invert(), l = [], cari = (o) => { for (const c of o.children) { if (jangan.includes(c) || kecuali.includes(c)) continue; if (c.isMesh && !c.isInstancedMesh && o !== akar) l.push(c); cari(c); } }; cari(akar);
  for (const o of l) { const m = balik.clone().multiply(o.matrixWorld); m.decompose(o.position, o.quaternion, o.scale); akar.add(o); }
}
/** Unduh perabotnya, satukan bahannya, lalu bagikan ke grupnya masing-masing. Kalau gagal, rumahnya tetap bisa dimasuki tanpa perabot itu. */
async function pasangPerabot(id, n, renderer) {
  const ke = { tetap: n.g, ...Object.fromEntries(n.dekatSekat.map((s, i) => [`s${i}`, s.g])), ...Object.fromEntries(Object.entries(n.isi ?? {}).map(([k, q]) => [k, q.grup])) };
  for (const q of Object.values(ke)) { ratakan(q, [...Object.values(ke), ...n.lepas.map((l) => l.grup), ...Object.values(n.isi ?? {}).map((b) => b.tembok)], n.kaca.map((j) => j.children[0])); satukanPapan(q); } if (!location.protocol.startsWith('http')) return;
  try {
    const { scene } = await ambilGlb(`perabot/rumah-${id}.glb`), nama = Object.keys(ke), petak = nama.map(() => []); scene.updateMatrixWorld(true);
    scene.traverse((o) => { if (!o.isMesh) return; o.material.envMapIntensity = .9; petak[Math.max(0, nama.indexOf(o.material.name))].push({ geometry: o.geometry, material: o.material, matrix: o.matrixWorld.clone() }); });
    const jadi = renderer ? await padatkanPetak(renderer, petak) : petak;
    jadi.forEach((l, i) => { for (const b of l) { const m = new THREE.Mesh(b.geometry, b.material); if (b.matrix) { m.matrixAutoUpdate = false; m.matrix.copy(b.matrix); } m.receiveShadow = true; ke[nama[i]].add(m); } });
  } catch (e) { console.warn('perabot rumah:', id, e); }
}
const BUAT = { 2: kosRatna, 3: kontrakan, 4: rumahSendiri, 5: () => ruangOrang(5), 6: () => ruangOrang(6), 7: () => ruangOrang(7) };
/** Tabrakan tiap ruangan dihitung tanpa membuat bentuknya, supaya masuk ke daftar kota sejak awal. */
const SEKAT_LUAR = (R) => [[-.3, 0, -.3, R.d + .3, 2.8], [R.l, R.l + .3, -.3, R.d + .3, 2.8], [-.3, R.l + .3, -.3, 0, 2.8], [-.3, R.l + .3, R.d, R.d + .3, 2.8]];

/**
 * @param solid daftar tabrakan kota, belum dibagi per petak  @param lampu daftar lampu kota
 */
export function buatRuangRumah(scene, solid, lampu) {
  const jadi = {}, kini = { id: 0 }; const kotak = {};
  for (const [id, R] of Object.entries(RUANG)) {
    const [X, Z] = R.di; for (const [x, z, k] of R.lampu) lampu.push([X + x, 2.35, Z + z, 7, '#ffe6bf', k, 'nyala']);
    const taruh = ([x0, x1, z0, z1, h]) => { const o = { x0: X + x0, x1: X + x1, z0: Z + z0, z1: Z + z1, h, buta: h >= 2.5 }; solid.push(o); return o; };
    SEKAT_LUAR(R).forEach(taruh); kotak[id] = Array.from({ length: R.kotak }, () => taruh([0, R.l, 0, R.d, 1])); for (const o of kotak[id]) o.x0 = o.x1 = -999;
  }
  /** Pasang tabrakan sesuai perabot yang ada sekarang. */
  function halangi(id, isi, punya) { const [X, Z] = RUANG[id].di, l = [...isi.tabrak, ...Object.entries(isi.isi ?? {}).flatMap(([n, q]) => (punya.includes(n) ? q.tabrak : [])), ...(id === 4 && !punya.includes('springbed') ? [[.2, 1.3, .2, 2.1, .25], [1.95, 2.45, .3, .65, .4]] : [])]; kotak[id].forEach((o, i) => { const q = l[i]; if (!q) { o.x0 = o.x1 = -999; return; } Object.assign(o, { x0: X + q[0], x1: X + q[1], z0: Z + q[2], z1: Z + q[3], h: q[4], buta: q[4] >= 2.5, atap: undefined }); }); return l; }
  function atur(id, punya = []) {
    const n = jadi[id]; if (!n) return; for (const [k, q] of Object.entries(n.isi ?? {})) q.grup.visible = q.tembok.visible = punya.includes(k); for (const a of n.benda ?? []) a.o.visible = !(a.tanpa && punya.includes(a.tanpa)) && !(a.dengan && !punya.includes(a.dengan));
    const l = halangi(id, n, punya); n.kaki?.removeFromParent(); n.kaki = kakiDinding(l.map(([a, b, c, d, h]) => [a, b, c, d, h > 2 ? .4 : .22, h > 2 ? .4 : .34, h < 1]), .01); n.g.add(n.kaki);
  }
  return {
    get kini() { return kini.id; },
    /** Buat ruangannya, unduh perabotnya, dan siapkan bahannya. Boleh dipanggil berkali-kali. */
    async siapkan(id, punya, hangatkan, renderer) {
      if (!RUANG[id]) return; if (!jadi[id]) {
        const n = jadi[id] = BUAT[id](RUANG[id]); n.g.position.set(RUANG[id].di[0], 0, RUANG[id].di[1]); n.g.visible = false; n.g.name = 'ruang-rumah'; n.g.userData.ruangan = true; scene.add(n.g);
        n.siap = (async () => { n.benda = []; await (n.muat ? n.muat(renderer) : pasangPerabot(id, n, renderer)); if (location.protocol.startsWith('http')) await Promise.all([...new Set(n.aset.map((a) => a[0]))].map(async (nama) => { try { const { scene: isi } = await ambilGlb(`tanaman/${nama}.glb`); for (const [q, x, y, z, h, s, tanpa, dengan] of n.aset) if (q === nama) { const o = isi.clone(); o.position.set(x, y, z); o.rotation.y = h; o.scale.setScalar(s); o.traverse((m) => { if (m.isMesh) m.receiveShadow = true; }); n.g.add(o); n.benda.push({ o, tanpa, dengan }); } } catch (e) { console.warn('perabot rumah:', nama, e); } })); await hangatkan?.([n.g]); })();
      }
      atur(+id, punya); await jadi[id].siap; atur(+id, punya);
    },
    atur,
    /** Tampilkan satu ruangan saja; 0 menyembunyikan semuanya. */
    tampil(id) { kini.id = +id; for (const [k, n] of Object.entries(jadi)) n.g.visible = +k === +id; },
    /** Dinding di antara kamera dan pemain disembunyikan. */
    update(cam, p, jam) { const n = jadi[kini.id]; if (!n) return; const Z = RUANG[kini.id].di[1]; for (const s of n.lepas) s.grup.visible = !(cam.z > Z + s.z - .1 && p.z < Z + s.z + .02); const k = terangJam(jam); for (const j of n.kaca) j.children[0].material.color.copy(MALAM).lerp(SIANG, k).lerp(SORE, 4 * k * (1 - k) * .5); },
  };
}
/** Papan di pinggir jalan: rumah yang dijual, lalu terjual. */
export function papanJual(scene, [x, z], arah) {
  const buat = (warna, a, b) => { const p = board(1.5, .85, (g, w, h) => { g.fillStyle = warna; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeRect(9, 9, w - 18, h - 18); g.fillStyle = '#fff'; g.font = `${h * .3}px ${FONT}`; g.fillText(a, w / 2, h * .37, w * .9); g.font = `${h * .15}px ${FONT}`; g.fillText(b, w / 2, h * .72, w * .9); }); p.position.set(x, 1.95, z); p.rotation.y = arah; scene.add(p); return p; };
  const tiang = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 2.3, 10), bahan('#4b4f52')); tiang.position.set(x - .05 * sin(arah), 1.15, z); scene.add(tiang); const jual = buat('#b3202a', 'RUMAH DIJUAL', 'masuk gang, pagar hitam'), terjual = buat('#2f7d5b', 'SUDAH TERJUAL', 'terima kasih'); terjual.visible = false;
  return (milik) => { jual.visible = !milik; terjual.visible = !!milik; };
}
