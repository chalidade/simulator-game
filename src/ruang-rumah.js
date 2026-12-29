import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { FONT, bahanFoto, board, kakiDinding, makeCanvas, papanFoto, texture } from './bahan.js';
import { jamDinding, jendela, lemariPiring } from './isi-rumah.js';
import { ambilGlb } from './loader.js';
import { RUANG } from './rumah-data.js';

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
const motif = (dasar, a, b, jenis) => new THREE.MeshStandardMaterial({ roughness: .95, map: (() => { const t = gambar(256, 256, (c) => { c.fillStyle = dasar; c.fillRect(0, 0, 256, 256); if (jenis === 'garis') for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? a : b; c.fillRect(i * 32 + 8, 0, 10, 256); } else for (let i = 0; i < 25; i++) { const x = (i * 97) % 256, y = (i * 61) % 256; c.fillStyle = i % 2 ? a : b; for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(x + cos(k * 1.257) * 9, y + sin(k * 1.257) * 9, 7, 5, k * 1.257, 0, 7); c.fill(); } c.fillStyle = dasar; c.beginPath(); c.arc(x, y, 3.5, 0, 7); c.fill(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return t; })() });

// ---- perabot. Semua menghadap +z sebelum diputar --------------------------------------------------------
/** Ranjang: kepala di -z. */
function ranjang(t, x, z, { l = 1, kayu = '#a9784a', sprei, selimut, bantal = 1, ry = 0 }) {
  const p = t.grup(x, z, ry); p.kayu(l + .08, .26, 2.02, kayu, 0, .08, 0); for (const a of [-1, 1]) for (const b of [-.94, .94]) p.kayu(.07, .1, .07, kayu, a * (l / 2 - .02), 0, b); p.kayu(l + .14, .92, .06, kayu, 0, 0, -1.03); p.kayu(l - .1, .3, .02, '#7f5732', 0, .52, -.995); p.kayu(l + .14, .46, .05, kayu, 0, 0, 1.03);
  p.empuk(l, .2, 1.96, sprei, 0, .32, 0, .07); for (let i = 0; i < bantal; i++) p.empuk(.52, .13, .34, '#f6f2e8', (i - (bantal - 1) / 2) * .62, .5, -.74, .06); p.empuk(l + .05, .09, 1.2, selimut, 0, .47, .36, .04); p.empuk(l + .06, .1, .2, '#f3eddf', 0, .485, -.27, .045); return p;
}
function lemari(t, x, z, ry, { l = 1.1, warna = '#b88a5a', pintu = '#c79c6b', cermin }) {
  const p = t.grup(x, z, ry); p.kayu(l, 1.95, .52, warna, 0, .04, 0); for (const a of [-1, 1]) { p.kayu(l / 2 - .03, 1.8, .025, pintu, a * l / 4, .1, .265); p.kotak(.02, .22, .03, besi, a * .045, .95, .285, .3); } if (cermin) p.pasang(new THREE.PlaneGeometry(l / 2 - .14, 1.5), bahan('#c9d8dc', .06, { metalness: .85 }), l / 4, 1, .28); p.kayu(l + .06, .05, .56, warna, 0, 1.98, 0); return p;
}
function kursiKayu(t, x, z, ry, warna = '#a77a4c') { const p = t.grup(x, z, ry); p.kayu(.42, .035, .42, warna, 0, .43, 0); for (const a of [-.18, .18]) { p.kayu(.035, .43, .035, warna, a, 0, .18); p.kayu(.035, .92, .035, warna, a, 0, -.19); } for (const y of [.6, .72, .84]) p.kayu(.36, .06, .018, warna, 0, y, -.19); return p; }
function meja(t, x, z, l, d, tinggi, warna, ry = 0) { const p = t.grup(x, z, ry); p.kayu(l, .04, d, warna, 0, tinggi - .04, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) p.kayu(.05, tinggi - .04, .05, warna, a * (l / 2 - .05), 0, b * (d / 2 - .05)); return p; }
function televisi(t, x, y, z, ry, l = .9) { const p = t.grup(x, z, ry, y), m = new THREE.MeshBasicMaterial({ map: gambar(256, 144, (c) => { const s = c.createLinearGradient(0, 0, 0, 144); s.addColorStop(0, '#5aa6d8'); s.addColorStop(1, '#bfe3c4'); c.fillStyle = s; c.fillRect(0, 0, 256, 144); c.fillStyle = '#3f8f57'; c.fillRect(0, 100, 256, 44); c.fillStyle = '#fff'; c.beginPath(); c.arc(150, 104, 9, 0, 7); c.fill(); for (const [a, w] of [[90, '#d7263d'], [186, '#f2c230']]) { c.fillStyle = w; c.fillRect(a, 66, 18, 30); c.fillStyle = '#7a4a2e'; c.beginPath(); c.arc(a + 9, 58, 8, 0, 7); c.fill(); } c.fillStyle = '#b3202a'; c.fillRect(0, 122, 256, 22); c.fillStyle = '#fff'; c.font = `15px ${FONT}`; c.fillText('FINAL ANTARKAMPUNG  2 - 2', 128, 134); }) }); p.kotak(l * .3, .02, .16, '#1b1d21', 0, 0, 0, .3); p.kotak(.05, .07, .03, '#1b1d21', 0, .02, 0, .3); p.kotak(l, l * .57, .035, '#14161a', 0, .08, 0, .25); p.pasang(new THREE.PlaneGeometry(l - .04, l * .57 - .04), m, 0, .08 + l * .285, .02); return p; }
function bingkai(t, l, h, x, y, z, ry, lukis, kayu = '#5b3b22') { const p = t.grup(x, z, ry, y); p.kayu(l + .07, h + .07, .025, kayu, 0, -(h + .07) / 2, .012); p.pasang(new THREE.PlaneGeometry(l, h), new THREE.MeshStandardMaterial({ map: gambar(Math.round(l * 512), Math.round(h * 512), lukis), roughness: .5 }), 0, 0, .028); return p; }
const orangFoto = (c, x, y, s, baju, kerudung, rambut = '#22170f') => { c.fillStyle = baju; c.beginPath(); c.ellipse(x, y + 88 * s, 50 * s, 58 * s, 0, 0, 7); c.fill(); c.fillStyle = kerudung ?? rambut; c.beginPath(); c.ellipse(x, y + (kerudung ? 12 : -2) * s, 33 * s, (kerudung ? 44 : 32) * s, 0, 0, 7); c.fill(); c.fillStyle = '#d9a27a'; c.beginPath(); c.ellipse(x, y + 8 * s, 22 * s, 27 * s, 0, 0, 7); c.fill(); c.strokeStyle = '#7a3f2a'; c.lineWidth = 2.5 * s; c.beginPath(); c.arc(x, y + 12 * s, 9 * s, .4, 2.7); c.stroke(); };
/** Foto keluarga: Ibu, Sari, dan kamu. */
const fotoKeluarga = (c, w, h) => { const s = c.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#c9d8cf'); s.addColorStop(1, '#e8dcc0'); c.fillStyle = s; c.fillRect(0, 0, w, h); c.save(); c.scale(w / 360, h / 260); orangFoto(c, 95, 96, 1, '#3f5a78'); orangFoto(c, 185, 104, 1, '#a8566a', '#7d8fa6'); orangFoto(c, 272, 122, .86, '#e6e2d6', '#f2f0ea'); c.restore(); };
function karpet(t, l, d, x, z, warna, tepi) { t.empuk(l, .014, d, tepi, x, .001, z, .006); t.empuk(l - .16, .016, d - .16, warna, x, .002, z, .006); }
/** Meja dapur beton berubin dengan bak cuci. Punggungnya di -z. */
function mejaDapur(t, x, z, l, warna = '#dfe6e2') { const p = t.grup(x, z); p.pasang(papanFoto('tile', l, .06, .6), foto('tile', warna), 0, .85, 0); p.pasang(papanFoto('plaster', l, .82, .52), foto('plaster', '#e9e4d6'), 0, .41, -.03); for (let i = 0; i < Math.floor(l / .6); i++) p.kayu(.52, .62, .02, '#8fae9f', -l / 2 + .34 + i * .6, .1, .24); p.pasang(papanFoto('tile', l, .55, .02), foto('tile', '#b9d3cd'), 0, 1.16, -.29); p.kotak(.48, .012, .36, '#c3c9cc', l / 2 - .36, .88, 0, .3); p.kotak(.4, .006, .28, '#7b8488', l / 2 - .36, .892, 0, .35); p.tabung(.012, .24, '#d5dadd', l / 2 - .36, .88, -.2, .25); p.kotak(.022, .02, .16, '#d5dadd', l / 2 - .36, 1.11, -.13, .25); return p; }
function kompor(t, x, y, z) { const p = t.grup(x, z, 0, y); p.kotak(.62, .1, .36, '#c9ccd0', 0, 0, 0, .3); for (const a of [-.16, .16]) { p.tabung(.075, .02, '#22252a', a, .1, 0); p.tabung(.02, .03, '#c0392b', a, .035, .19); } p.tabung(.12, .1, '#b8bfc4', -.16, .13, 0, .25); p.tabung(.125, .012, '#9aa2a7', -.16, .23, 0, .25); p.bola(.016, '#1b1d21', -.16, .255, 0); }
const gas = (t, x, z) => { t.tabung(.14, .34, '#5f9f52', x, .02, z, .45); t.tabung(.07, .07, '#5f9f52', x, .36, z, .45); t.tabung(.1, .02, '#4c8542', x, .43, z, .45); };
/** Rak bumbu dan gantungan panci di atas meja dapur. */
function rakDapur(t, x, z, l) { const p = t.grup(x, z, 0, 1.55); p.kayu(l, .03, .22, '#a9784a', 0, 0, .1); for (let i = 0; i < Math.floor(l / .16); i++) p.tabung(.042, .13 + (i % 3) * .02, ['#c9552f', '#e8b04a', '#7a8f3a', '#f1e2b6', '#8c5a33'][i % 5], -l / 2 + .1 + i * .16, .03, .1, .4); for (let i = 0; i < 3; i++) { const o = p.tabung(.1 - i * .015, .03, '#8d949a', -l / 4 + i * .26, -.24, .06, .3); o.rotation.x = PI / 2; p.kotak(.02, .16, .012, '#2b2e33', -l / 4 + i * .26, -.16, .06); } }
function kulkas(t, x, z, ry) { const p = t.grup(x, z, ry); p.empuk(.58, 1.5, .56, '#b8cfd6', 0, .03, 0, .04, .35); p.kotak(.56, .012, .01, '#6d838b', 0, 1.05, .281); for (const y of [1.2, .8]) p.kotak(.025, .22, .03, '#e5ebed', -.22, y, .29, .25); for (const [a, b, w] of [[.08, 1.3, '#f2c230'], [.15, 1.22, '#d7263d'], [0, .85, '#3f8f57']]) p.kotak(.06, .05, .012, w, a, b, .284); }
function sofa(t, x, z, ry, warna = '#5f7f8f', bantal = '#e0a13c') { const p = t.grup(x, z, ry); p.empuk(1.9, .3, .82, warna, 0, .1, 0, .08); p.empuk(1.9, .52, .24, warna, 0, .32, -.31, .1); for (const a of [-1, 1]) p.empuk(.2, .5, .84, warna, a * .92, .1, 0, .09); for (const a of [-.42, .42]) p.empuk(.8, .15, .62, '#6d8fa0', a, .36, .07, .06); for (const a of [-.62, .6]) { const o = p.empuk(.38, .38, .12, bantal, a, .5, -.1, .055); o.rotation.x = -.25; } for (const a of [-.85, .85]) for (const b of [-.3, .3]) p.kayu(.05, .1, .05, '#4a3020', a, 0, b); }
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

/** Kos Bu Ratna: satu kamar terang, meja belajar di bawah jendela. */
function kosRatna(R) {
  const k = kerangka(R, { atas: '#f3e3d3', bawah: '#d9a79a', lantai: '#e6dccb' }), { g, t } = k, kaca = [jendela(g, 2.35, 1.62, .01, 0, false)];
  ranjang(t, .62, 1.12, { l: 1, sprei: motif('#f6efe4', '#d98a9a', '#8fb0a0'), selimut: '#7f9fb8', kayu: '#b98a58' }); lemari(t, 3.32, 2.3, -PI / 2, { l: 1.1, cermin: true });
  const m = meja(t, 2.4, .34, 1.2, .55, .74, '#c39a68'); m.kotak(.34, .015, .24, '#3a3f45', 0, .74, .05, .4); m.kotak(.34, .22, .012, '#23262b', 0, .75, -.08, .3); m.pasang(new THREE.PlaneGeometry(.31, .19), new THREE.MeshBasicMaterial({ color: '#cfe3f2' }), 0, .862, -.072); for (let i = 0; i < 5; i++) m.kotak(.035, .2 + (i % 3) * .02, .15, ['#c9552f', '#3f6fa3', '#e8b04a', '#4f8a5b', '#8a5a9a'][i], -.5 + i * .04, .74, -.12); m.tabung(.035, .1, '#e9e4da', .42, .74, .08); m.tabung(.06, .02, '#2f6f8f', .5, .74, -.14); m.tabung(.008, .3, '#2f6f8f', .5, .76, -.14); m.pasang(new THREE.ConeGeometry(.09, .1, 24, 1, true), bahan('#2f6f8f', .4, { side: THREE.DoubleSide }), .46, 1.08, -.1); kursiKayu(t, 2.4, .98, PI);
  karpet(t, 1.5, 1.05, 1.95, 2.3, '#e9d9b8', '#a8566a'); bingkai(t, .42, .56, .02, 1.72, 2.6, PI / 2, (c, w, h) => { c.fillStyle = '#f2c230'; c.fillRect(0, 0, w, h); c.fillStyle = '#23262b'; c.font = `${h * .12}px ${FONT}`; ['PELAN', 'TAPI', 'SAMPAI'].forEach((q, i) => c.fillText(q, w / 2, h * (.28 + i * .2))); }); bingkai(t, .3, .22, .02, 1.6, 3.35, PI / 2, fotoKeluarga);
  for (let i = 0; i < 9; i++) { const o = new THREE.Mesh(new THREE.SphereGeometry(.018, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffdf9a' })); o.position.set(.12 + i * .15, 2.18 - sin(i / 8 * PI) * .16, .04); g.add(o); }
  const r = t.grup(.2, 3.45, PI / 2); for (const y of [.12, .38, .64]) r.kayu(.72, .02, .26, '#b98a58', 0, y, 0); for (const a of [-.35, .35]) r.kayu(.02, .68, .26, '#b98a58', a, 0, 0); for (const [a, y, w] of [[-.2, .14, '#2b2e33'], [.12, .14, '#c0392b'], [-.1, .4, '#3f6fa3']]) for (const e of [-.05, .05]) r.empuk(.075, .06, .22, w, a + e, y, 0, .025); r.tabung(.05, .13, '#8fb0a0', .2, .66, 0, .3); r.tabung(.045, .18, '#e6b04a', 0, .66, 0, .3);
  return { ...k, kaca, aset: [['kipas-berdiri', 1.5, 0, .4, .25, .95], ['lidah-mertua', 3.25, 0, 3.75, 0, .8], ['galon-air', 3.28, 0, 1.2, .4, 1]], tabrak: [[0, 1.2, 0, 2.2, .6], [3.0, 3.6, 1.7, 2.9, 2], [1.8, 3, 0, .62, .75], [2.2, 2.6, .78, 1.2, .9], [0, .36, 3.05, 3.85, .7], [3.1, 3.5, 1, 1.4, .6], [1.35, 1.65, .25, .55, 1]] };
}
/** Kontrakan Haji Mamat: ruang depan, kamar di tengah, dapur di belakang. */
function kontrakan(R, cat = {}) {
  const Z1 = 3.3, Z2 = 6.5, k = kerangka(R, { atas: '#e9efe2', bawah: '#8fb3a0', lantai: '#d8d3c4', ...cat, sekat: [[Z1, [[2.55, 3.45]]], [Z2, [[2.55, 3.45]]]] }), { g, t } = k, kaca = [jendela(g, 3.79, 1.6, 8.6, -PI / 2, false), jendela(g, .01, 1.62, 1.9, PI / 2, false)];
  // dapur
  mejaDapur(t, 1.35, .32, 2.5); kompor(t, .55, .88, .3); rakDapur(t, 1.1, .02, 1.5); gas(t, 2.85, .28); lemariPiring(g, .24, 2.72, PI / 2); const km = t.grup(3.72, 1.9, -PI / 2); km.kotak(.8, 1.98, .05, '#3f7f96', 0, 0, 0, .5); km.kotak(.6, .6, .06, '#4c93ab', 0, 1.1, 0, .5); km.kotak(.6, .6, .06, '#4c93ab', 0, .25, 0, .5); km.bola(.025, '#d8d2c0', .3, 1, .05, .3); km.grup(0, .03, 0, 2.12).kotak(.5, .13, .01, '#ffffff', 0, 0, 0);
  // kamar
  lemari(k.dekatSekat[0], 1.55, Z1 + .33, 0, { l: 1.2, warna: '#8a5f3c', pintu: '#9d7048' }); const jemur = t.grup(3.6, 5.0, -PI / 2); jemur.kayu(1.1, .03, .03, '#8a5f3c', 0, 1.72, 0); ['#f4f4f1', '#33506b', '#8c3f36', '#7f8a4d'].forEach((w, i) => { jemur.empuk(.34, .62, .05, w, -.4 + i * .27, 1.06, .02, .02).rotation.y = .9; jemur.kotak(.012, .07, .012, besi, -.4 + i * .27, 1.67, .02); }); karpet(t, 1, .7, 2.1, 5.2, '#c9b98f', '#6d7f4c'); bingkai(t, .3, .22, .02, 1.65, 5.0, PI / 2, fotoKeluarga);
  t.empuk(.5, .11, .34, '#f2ede0', .62, .13, 4.2, .05); t.empuk(.92, .07, 1.0, '#a8463a', .62, .13, 5.2, .03);
  // ruang depan
  karpet(t, 1.9, 1.5, 1.45, 8.25, motifTikar(), '#a8463a'); meja(t, 1.45, 8.25, .8, .55, .34, '#9d6f45'); for (const [x, z] of [[1.3, 8.2], [1.62, 8.32]]) { t.tabung(.034, .09, '#b5541f', x, .34, z, .15); t.tabung(.06, .008, '#f3efe2', x, .34, z, .3); } const depan = k.dekatSekat[1], rak = depan.grup(1.3, Z2 + .27, 0); rak.kayu(1.3, .46, .4, '#a9784a', 0, 0, 0); for (const a of [-.32, .32]) rak.kayu(.58, .34, .02, '#c39a68', a, .06, .205); televisi(depan, 1.3, .46, Z2 + .25, 0, .78);
  jamDinding(depan.g, 1.3, 2.0, Z2 + .07, 10.2); bingkai(t, .36, .5, .02, 1.7, 7.6, PI / 2, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#2f7d5b'; c.fillRect(0, 0, w, h * .42); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(w * .72, h * .16, h * .07, 0, 7); c.fill(); c.fillStyle = '#23262b'; c.font = `${h * .035}px ${FONT}`; for (let i = 0; i < 31; i++) c.fillText(i + 1, w * (.12 + (i % 7) * .127), h * (.52 + Math.floor(i / 7) * .1)); }, '#e9e4d6');
  return { ...k, kaca, aset: [['kasur-busa', .62, 0, 4.85, PI, 1], ['kipas-berdiri', 1.7, 0, 5.95, PI, .95], ['rice-cooker', 1.15, .88, .3, 0, 1], ['galon-air', 3.35, 0, .35, .3, 1], ['kursi-plastik', .5, 0, 9.2, 2.4, 1], ['kursi-plastik', 2.85, 0, 7.15, -.9, 1], ['sirih-gading', 3.4, 0, 9.4, 0, .8]],
    tabrak: [[0, 3.05, 0, .62, .9], [0, .44, 2.25, 3.2, 1.5], [0, 2.55, Z1 - .05, Z1 + .05, 2.8], [3.45, 3.8, Z1 - .05, Z1 + .05, 2.8], [0, 2.55, Z2 - .05, Z2 + .05, 2.8], [3.45, 3.8, Z2 - .05, Z2 + .05, 2.8], [.95, 2.15, Z1, Z1 + .6, 2], [0, 1.12, 3.95, 5.8, .25], [.65, 1.95, Z2, Z2 + .48, .5], [1.05, 1.85, 7.98, 8.52, .35], [3.15, 3.55, .15, .55, .6], [.28, .72, 8.98, 9.42, .5], [2.63, 3.07, 6.93, 7.37, .5], [1.5, 1.9, 5.75, 6.15, 1]] };
}
let tikar = null; const motifTikar = () => (tikar ??= motif('#d9c08a', '#a8463a', '#3f7f5c', 'garis'));
/** Rumah sendiri. Perabotnya dibeli satu per satu; `isi` menyimpan grup dan tabrakannya. */
function rumahSendiri(R, cat = {}) {
  const ZT = 3.9, XT = 3.15, k = kerangka(R, { atas: '#f6f1e4', bawah: '#e2cfa6', lantai: '#e9e2d2', lis: '#b98a58', ...cat, sekat: [[ZT, [[1.75, 2.65], [3.9, 5.4]]]] }), { g, t, dinding } = k, isi = {};
  const kaca = [jendela(g, 1.55, 1.62, .01, 0, false), jendela(g, 4.4, 1.7, .01, 0, false), jendela(g, .01, 1.62, 6.1, PI / 2, false), jendela(g, R.l - .01, 1.62, 6.5, -PI / 2, false)];
  dinding(t, XT - .05, XT + .05, 0, ZT - .05); mejaDapur(t, 4.55, .32, 2.7, '#e9ece6'); lemari(t, 2.86, 1.35, -PI / 2, { l: 1, warna: '#a9784a' }); kardus(t, 5.5, 7.7);
  const bagian = (id, f, tabrak = []) => { const n = t.grup(0, 0), m = k.dekatSekat[0].grup(0, 0); f(n, m); isi[id] = { grup: n.g, tembok: m.g, tabrak }; };
  bagian('springbed', (n) => { ranjang(n, 1.0, 1.15, { l: 1.5, bantal: 2, sprei: '#efe9da', selimut: motif('#4f7a86', '#e8d9ae', '#a9c7bf'), kayu: '#8a5a35' }); karpet(n, 1.6, .7, 1.1, 2.75, '#d9c9a4', '#8a5a35'); }, [[.2, 1.82, 0, 2.2, .6]]);
  bagian('dapur', (n) => { kompor(n, 3.65, .88, .3); rakDapur(n, 5.55, .02, .9); gas(n, 6.2, 1.1); kulkas(n, 6.2, .38, -.0); }, [[5.9, 6.6, 0, 1.3, 1.5]]);
  bagian('makan', (n) => { const p = meja(n, 4.75, 2.45, 1.25, .8, .75, '#a9743f'); p.empuk(1.0, .006, .3, '#a8566a', 0, .75, 0, .002); p.tabung(.12, .07, '#e9e4da', 0, .756, 0, .3, .06); for (const [a, b, w] of [[-.04, 0, '#e0a13c'], [.05, .02, '#c0392b'], [0, -.05, '#7fa33f']]) p.bola(.045, w, a, .84, b); for (const [x, z, h] of [[4.4, 1.85, 0], [5.1, 1.85, 0], [4.4, 3.05, PI], [5.1, 3.05, PI]]) kursiKayu(n, x, z, h, '#8a5a35'); }, [[4.1, 5.4, 1.65, 3.25, .8]]);
  bagian('sofa', (n) => { karpet(n, 2.1, 2.3, 1.7, 6.05, '#dccfae', '#5f7f8f'); sofa(n, .55, 6.05, PI / 2); const p = meja(n, 1.75, 6.05, .55, .95, .38, '#8a5a35'); p.tabung(.05, .12, '#8fb0a0', 0, .38, .25, .3); p.empuk(.2, .03, .27, '#c9552f', 0, .38, -.15, .005); }, [[0, 1.0, 5.05, 7.05, .7], [1.45, 2.05, 5.55, 6.55, .4]]);
  bagian('tv', (n) => { const p = n.grup(6.33, 5.0, -PI / 2); p.kayu(1.6, .42, .4, '#8a5a35', 0, .06, 0); for (const a of [-.52, 0, .52]) p.kayu(.48, .32, .02, '#a9743f', a, .1, .205); televisi(n, 6.33, .48, 5.0, -PI / 2, 1.15); }, [[6.1, 6.6, 4.2, 5.8, .9]]);
  bagian('hias', (n, m) => { bingkai(m, .72, .52, 3.27, 1.75, ZT + .055, 0, fotoKeluarga, '#8a5a35'); lampuBerdiri(m, .35, 4.45); jamDinding(m.g, 5.95, 2.0, ZT + .07, 8.3); for (const [x, y, w] of [[.62, 1.95, '#c9552f'], [1.05, 1.7, '#3f7f86']]) bingkai(m, .3, .3, x, y, ZT + .055, 0, (c, a, b) => { c.fillStyle = '#f3eddf'; c.fillRect(0, 0, a, b); c.fillStyle = w; c.beginPath(); c.arc(a / 2, b * .6, a * .28, PI, 0); c.fill(); c.fillStyle = '#e0a13c'; c.beginPath(); c.arc(a * .68, b * .3, a * .09, 0, 7); c.fill(); }); }, [[.2, .5, 4.3, 4.6, .4]]);
  return { ...k, kaca, isi, aset: [['kasur-busa', .75, 0, 1.15, PI, 1, 'springbed'], ['koper-lawas', 2.2, 0, .45, .3, 1, 'springbed'], ['ac-dinding', 1.2, 2.2, .12, 0, 1, null, 'springbed'], ['galon-air', 3.45, 0, 1.0, .4, 1], ['rice-cooker', 4.35, .88, .3, 0, 1, null, 'dapur'], ['lidah-mertua', 6.2, 0, 7.75, 0, .95, null, 'hias'], ['paku-hias', .4, 0, 7.75, 0, .95, null, 'hias'], ['bougenville', 2.95, 0, 4.25, 0, .7, null, 'hias']],
    tabrak: [[XT - .05, XT + .05, 0, ZT, 2.8], [0, 1.75, ZT - .05, ZT + .05, 2.8], [2.65, 3.9, ZT - .05, ZT + .05, 2.8], [5.4, 6.6, ZT - .05, ZT + .05, 2.8], [3.2, 5.9, 0, .62, .9], [2.6, 3.1, .85, 1.85, 2], [5.2, 6.25, 7.45, 7.95, .7], [3.25, 3.65, .8, 1.2, .6]] };
}
const BUAT = { 2: kosRatna, 3: kontrakan, 4: rumahSendiri, 5: (R) => rumahSendiri(R, { atas: '#dfe7ea', bawah: '#7f9aa8', lantai: '#d9d2c2', lis: '#6b4a34' }), 6: (R) => kontrakan(R, { atas: '#f1e3cf', bawah: '#b9826a', lantai: '#cfc6b4' }) };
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
    async siapkan(id, punya, hangatkan) {
      if (!RUANG[id]) return; if (!jadi[id]) {
        const n = jadi[id] = BUAT[id](RUANG[id]); n.g.position.set(RUANG[id].di[0], 0, RUANG[id].di[1]); n.g.visible = false; n.g.name = 'ruang-rumah'; n.g.userData.ruangan = true; scene.add(n.g);
        n.siap = (async () => { n.benda = []; if (location.protocol.startsWith('http')) await Promise.all([...new Set(n.aset.map((a) => a[0]))].map(async (nama) => { try { const { scene: isi } = await ambilGlb(`tanaman/${nama}.glb`); for (const [q, x, y, z, h, s, tanpa, dengan] of n.aset) if (q === nama) { const o = isi.clone(); o.position.set(x, y, z); o.rotation.y = h; o.scale.setScalar(s); o.traverse((m) => { if (m.isMesh) m.receiveShadow = true; }); n.g.add(o); n.benda.push({ o, tanpa, dengan }); } } catch (e) { console.warn('perabot rumah:', nama, e); } })); await hangatkan?.([n.g]); })();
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
