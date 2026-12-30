import { lukisBaris } from './momen.js';

// Benda yang disebut kalimat pembuka kejadian, dari kejadian.js, kejadian-jalan.js, dan rantai.js. a: alatBentuk di momen.js; +z menghadap jalan.
const LINTANG = [Math.PI / 2, 0, 0], TIDUR = [0, 0, Math.PI / 2];

/** Pagar besi pendek di sebelah kanan kakek, setinggi pinggang. */
export const pagarPendek = (a) => { for (const y of [.42, .9]) a.tabung('#4d6b5c', -.4, y, -.15, .022, 1.7, LINTANG); for (const z of [-1, -.58, -.15, .28, .7]) a.tabung('#4d6b5c', -.4, .46, z, z === -1 || z === .7 ? .03 : .014, .92); };
/** Sepotong dinding rumah dengan jendela di tengahnya. */
const dinding = (a, w, z, daun) => {
  a.kotak(w, -.95, 1.2, z, .9, 2.4, .12); a.kotak(w, .95, 1.2, z, .9, 2.4, .12); a.kotak(w, 0, .5, z, 1, 1, .12); a.kotak(w, 0, 2.15, z, 1, .5, .12); a.kotak('#a5532f', 0, 2.45, z + .12, 2.9, .06, .6, [.18, 0, 0]);
  for (const x of [-.5, .5]) a.kotak('#6b4a30', x, 1.45, z + .04, .05, .95, .1); for (const y of [.98, 1.92]) a.kotak('#6b4a30', 0, y, z + .04, 1.06, .05, .1); if (daun) for (const e of [-1, 1]) a.kotak('#8a6240', e * .74, 1.45, z + .2, .46, .9, .03, [0, -e * .7, 0]);
};
/** Dinding dapur dengan jendela terbuka. Asapnya keluar dari jendela itu. */
export const jendelaDapur = (a) => {
  const z = -1.05; dinding(a, '#d9cbb0', z, true); a.kotak('#17130f', 0, 1.45, z - .05, 1, .9, .02); a.kotak(a.cat('#ff8a2a', { emissive: '#ff6a12', emissiveIntensity: 1.6 }), .1, 1.08, z - .03, .5, .14, .01);
  for (let i = 0; i < 16; i++) a.asap(-.1 + Math.sin(i * 2.3) * .3, 1.1 + i * .13, z + .2 + Math.cos(i * 1.7) * .12, .7 + i * .06);
};
/** Jendela rumah kosong yang tertutup, dengan lingkaran cahaya senter di kacanya. */
export const jendelaKosong = (a) => {
  const z = -1.05; dinding(a, '#c9c2ae', z, false); a.kotak(a.cat('#1b2734', { roughness: .12, metalness: .2 }), 0, 1.45, z, 1, .9, .02); a.kotak('#6b4a30', 0, 1.45, z + .02, .04, .9, .03); a.kotak('#6b4a30', 0, 1.45, z + .02, 1, .04, .03);
  a.tabung(a.cat('#ffedb8', { emissive: '#ffe6a0', emissiveIntensity: 1.1, transparent: true, opacity: .3 }), -.2, 1.5, z + .035, .27, .004, LINTANG);
};
/** Kunci motor yang tergantung, dengan gantungan bertulisan. Motornya di BENDA.motor, menghadap +x. */
export const kunciGantung = (a) => {
  const x = .52, z = 1.04; a.tabung('#c4c9cc', x, .92, z - .03, .018, .03, LINTANG); a.kotak('#c4c9cc', x, .92, z, .012, .03, .03); a.kotak('#22242a', x, .885, z + .01, .004, .05, .004); a.papan(.15, .075, x, .825, z + .012, 0, lukisBaris('#ffd84a', [['jangan', .42, '#1b1b2a'], ['lupa', .42, '#1b1b2a']])); a.kotak('#e0b52c', x, .825, z + .004, .155, .08, .008);
};
/** Truk petugas ketertiban di jalan, menghadap lapaknya. Kejadiannya di trotoar, jadi truknya turun ke aspal. */
export const trukPetugas = (a) => {
  const x = -5.6, z = 2.75, y = -.12, h = '#4c6b3c', g = '#22262c'; a.kotak(h, x + 1.35, y + 1.2, z, 1.25, 1.35, 1.75); a.kotak('#a9c4cf', x + 1.99, y + 1.5, z, .02, .55, 1.5); for (const e of [-.89, .89]) a.kotak('#a9c4cf', x + 1.5, y + 1.5, z + e, .7, .5, .02);
  a.kotak(g, x, y + .55, z, 4, .14, 1.5); a.kotak(h, x - .75, y + .85, z, 2.75, .45, 1.8); for (const e of [-.88, .88]) { for (const u of [-2.05, -1.2, -.35, .5]) a.kotak(g, x + u, y + 1.5, z + e, .05, .95, .05); a.kotak(g, x - .75, y + 1.95, z + e, 2.7, .05, .05); }
  for (const u of [-1.45, 1.3]) for (const e of [-.8, .8]) { a.tabung('#17181b', x + u, y + .42, z + e, .42, .26, LINTANG); a.tabung('#8d9297', x + u, y + .42, z + e * 1.17, .2, .02, LINTANG); }
  for (const e of [-.6, .6]) a.kotak(a.cat('#fff3cf', { emissive: '#ffe9ad', emissiveIntensity: .8 }), x + 2, y + .85, z + e, .03, .16, .26); a.kotak('#3a3f45', x + 2, y + .55, z, .1, .2, 1.75); a.papan(1.9, .34, x - .75, y + .87, z - .912, Math.PI, lukisBaris('#4c6b3c', [['KETERTIBAN', .8, '#ffffff']])); a.papan(1.9, .34, x - .75, y + .87, z + .912, 0, lukisBaris('#4c6b3c', [['KETERTIBAN', .8, '#ffffff']]));
};
/** Tas selempang ibu di halte, terbuka di pinggang kirinya. */
export const tasIbu = (a) => { const x = -.12, z = .37; a.kotak('#7a3b2a', x, .98, z, .1, .2, .28); a.kotak('#5d2b1f', x, 1.085, z, .07, .012, .24); a.kotak('#e8dcc0', x, 1.1, z + .04, .02, .06, .11); a.kotak('#5d2b1f', x - .06, 1.23, z, .015, .33, .02, [0, 0, .3]); };
/** Papan catur di atas meja `papan`, dengan buah yang sudah separuh dimainkan. */
export const buahCatur = (a) => {
  const u = .043, m = a.papan(.36, .36, 0, .678, 0, 0, (g, w) => { const k = w / 8; for (let i = 0; i < 64; i++) { g.fillStyle = (i + (i >> 3)) % 2 ? '#4b2f1d' : '#ecdcb8'; g.fillRect((i % 8) * k, (i >> 3) * k, k, k); } }); m.rotation.x = -Math.PI / 2;
  for (const [w, l] of [['#f5efdf', [[0, 0], [1, 1], [0, 3], [1, 4], [0, 5], [2, 6], [3, 3], [0, 7]]], ['#1d1a18', [[7, 0], [6, 1], [7, 2], [5, 3], [7, 4], [6, 6], [4, 5], [7, 7]]]]) for (const [i, j] of l) { const x = (i - 3.5) * u, z = (j - 3.5) * u, t = j === 3 || j === 4 ? .06 : .04; a.tabung(w, x, .679 + t / 2, z, .011, t); a.bola(w, x, .685 + t, z, .012); }
};
/** Gerobak siomay rebah di sisinya, siomaynya berserakan. */
export const gerobakGuling = (a) => {
  const awal = a.grup.children.length; a.kotak('#2f7fb8', 0, .6, 0, 1.2, .6, .65); a.kotak('#e9edf0', 0, .92, 0, 1.26, .05, .7); for (const x of [-.55, .55]) for (const z of [-.28, .28]) a.kotak('#c4c9cc', x, 1.3, z, .035, .75, .035); a.kotak('#f2c230', 0, 1.7, 0, 1.35, .06, .8); a.papan(1.1, .34, 0, .62, .335, 0, lukisBaris('#ffffff', [['SIOMAY IKAN', .75, '#1d5fa8']])); for (const x of [-.4, .4]) a.tabung('#22242a', x, .2, .3, .2, .05, LINTANG); a.tabung('#c4c9cc', -.2, 1.05, 0, .2, .22);
  const isi = a.grup.children.slice(awal), rebah = new a.grup.constructor(); rebah.position.set(-1.75, .36, -.75); rebah.rotation.set(1.45, .22, .06, 'YXZ'); for (const o of isi) rebah.add(o); a.grup.add(rebah);
  for (let i = 0; i < 14; i++) a.bola(i % 3 ? '#e9ddc0' : '#7fa35a', -2.3 + (i * .53) % 1.9, .035, .55 + (i * .37) % .6, .045, .035, .045); a.tabung('#c4c9cc', -.62, .19, .6, .19, .2, [Math.PI / 2, 0, .7]); a.bola('#7a3b14', -1.2, .008, .75, .3, .008, .18);
};
/** Isi karung tukang rongsokan, dikeluarkan ke trotoar. */
export const isiKarung = (a) => {
  a.bola('#c9b98f', -.15, .2, .95, .3, .22, .24, [0, .3, 0]); a.tabung('#6b5a38', .12, .22, 1.02, .1, .05, TIDUR);
  for (const [x, z, r, w] of [[.38, .9, .4, '#6fae8a'], [.5, 1.12, 1.3, '#9fc9d8'], [.3, 1.28, 2.2, '#6fae8a'], [.72, 1.3, .1, '#9fc9d8'], [.82, .92, 2, '#6fae8a']]) { a.tabung(w, x, .036, z, .034, .2, [Math.PI / 2, 0, r]); a.tabung('#f4f4f1', x + Math.sin(r) * .12, .036, z - Math.cos(r) * -.12, .014, .05, [Math.PI / 2, 0, r]); }
  for (const [y, r] of [[.02, .1], [.055, -.15], [.09, .25]]) a.kotak('#b98a54', 1.15, y, 1.1, .5, .03, .36, [0, r, 0]);
  for (const [x, r] of [[.02, .25], [.2, .1]]) { a.kotak('#d8443a', x - .02, .045, 1.5, .075, .05, .17, [0, r, 0]); a.kotak('#d8443a', x - .035, .085, 1.45, .07, .05, .08, [0, r, 0]); a.kotak('#f4f4f1', x - .02, .015, 1.5, .08, .02, .175, [0, r, 0]); }
};
/** Keran di pipa berdiri, dengan meterannya. */
export const keranMeter = (a) => { a.tabung('#8f979c', .42, .45, .1, .02, .9); a.tabung('#8f979c', .42, .86, .17, .02, .16, LINTANG); a.tabung('#c9a13a', .42, .83, .25, .02, .07); a.kotak('#c9a13a', .42, .92, .2, .1, .015, .02); a.kotak('#2d62b8', .42, .4, .13, .2, .14, .1); a.tabung('#f4f4f1', .42, .4, .185, .055, .01, LINTANG); a.kotak('#c9302c', .43, .41, .192, .008, .05, .004, [0, 0, -.7]); };
/** Papan pengumuman terminal yang sedang dia tempeli kertas. */
export const papanCari = (a) => { for (const x of [.34, 1.36]) a.kotak('#6b4a30', x, .85, -.32, .06, 1.7, .06); a.kotak('#a98a5f', .85, 1.35, -.32, 1.1, .75, .04); for (const [x, y, r] of [[.6, 1.46, .05], [.87, 1.35, -.03], [1.13, 1.45, .04]]) { const m = a.papan(.21, .3, x, y, -.294, 0, lukisBaris('#fbf8ee', [['DICARI', .26, '#a81d30'], ['ponsel milik', .16, '#1b1b2a'], ['bapak saya', .16, '#1b1b2a'], ['cuma butuh suaranya', .12, '#1b1b2a']])); m.rotation.z = r; } };
/** Kotak kaleng berisi klise foto, di atas bangku. */
export const kalengKlise = (a) => { a.kotak('#8a5a34', .62, .44, .45, .45, .04, .36); for (const x of [.45, .79]) for (const z of [.32, .58]) a.kotak('#6f4a2c', x, .21, z, .04, .42, .04); a.kotak('#a8b0b5', .62, .52, .45, .32, .12, .24); a.kotak('#23262d', .62, .582, .45, .29, .006, .21); for (let i = 0; i < 5; i++) a.kotak(i % 2 ? '#5b3a22' : '#7a4a2b', .52 + i * .05, .61, .45, .008, .09, .18, [0, 0, .2 - i * .07]); };
