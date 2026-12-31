import * as THREE from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { Character } from '../vendor/character-3d/character.js';
import { taruhBawaan } from './bawaan.js';
import { condongkan, genggam as putarTangan, pangku, pegangPipih, pose, raih } from './people.js';
import { lupakan, mainkan, pulihkan, rasakan, tatap } from './peran.js';
import { HP } from './perangkat.js';
import { MENYUSUL } from './pemeran.js';
import { PERAN } from './peran-kejadian.js';
import { tinggi } from './peta.js';

// Kejadian di jalan dimainkan orang utuh yang punya kesibukan, bukan cetakan diam: dari jauh sudah terlihat bergerak,
// lalu ada adegan pembuka sebelum pemain memilih, dan satu potongan yang memperlihatkan hasil pilihannya.
const { sin, cos, PI, min, max, abs, hypot, atan2, sign } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), putaran = (a) => atan2(sin(a), cos(a)), halus = (k) => { k = max(0, min(1, k)); return k * k * (3 - 2 * k); };
const JAUH = HP ? 20 : 32;      // meter; lebih jauh dari ini orangnya belum digambar

/** Pecah kalimat pembuka jadi paling banyak `n` teks layar. Kutipan tidak pernah dipotong di tengah. */
export function pecahKalimat(teks, n = 3) {
  const l = []; let awal = 0, kutip = 0; for (let i = 0; i < teks.length; i++) { const c = teks[i]; if (c === '“') kutip++; if (c === '”') kutip--; if (!kutip && teks[i + 1] === ' ' && (/[.!?]/.test(c) || c === '”' && /[.!?]/.test(teks[i - 1]))) { l.push(teks.slice(awal, i + 1)); awal = i + 2; } }
  if (awal < teks.length) l.push(teks.slice(awal)); while (l.length > n) { let k = 0; for (let i = 1; i + 1 < l.length; i++) if (l[i].length + l[i + 1].length < l[k].length + l[k + 1].length) k = i; l.splice(k, 2, `${l[k]} ${l[k + 1]}`); } return l;
}
/** Gerak pemain sesudah memilih, dibaca dari tulisan pilihannya. */
export function gerakPilihan(teks) {
  return [['joget', /joget/i], ['tepuk', /tepuk tangan/i], ['rekam', /rekam|foto\b|berpose/i], ['panggil', /teriak|panggil|peringatkan|tegur|ajak|suruh|warga/i], ['tunjuk', /tunjuk|arah|sebut/i], ['pungut', /^ambil|pungut|sobek|kumpulkan|pasang ranting/i], ['angkat', /dorong|angkat|angkut|goyang/i], ['ulur', /beri|bayar|beli|titip|tukar|patungan|tambahkan|amplop|cicil|pasang|serahkan|jual|tunjukkan|pinjamkan|damai/i], ['tolak', /tolak|doakan|lewat|senyum|ikhlas/i]].find(([, r]) => r.test(teks))?.[0] ?? 'bicara';
}

// ---- barang yang dipegang. Semuanya dibuat dengan titik pegangnya di tengah
const bahan = new Map(), cat = (c, o) => { const k = c + JSON.stringify(o ?? ''); if (!bahan.has(k)) bahan.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: .75, ...o })); return bahan.get(k); };
const isi = (...l) => { const g = new THREE.Group(); for (const [geo, w, x = 0, y = 0, z = 0, r] of l) { const m = new THREE.Mesh(geo, typeof w === 'string' ? cat(w) : w); m.position.set(x, y, z); if (r) m.rotation.set(...r); m.castShadow = true; g.add(m); } return g; };
const K = (a, b, c) => new THREE.BoxGeometry(a, b, c), T = (a, b, h, n = 20, buka = false) => new THREE.CylinderGeometry(a, b, h, n, 1, buka), B = (r, n = 14) => new THREE.SphereGeometry(r, n, n * .7 | 0);
let sorot = null; const SOROT = () => (sorot ??= new THREE.MeshBasicMaterial({ color: '#ffedb8', transparent: true, opacity: .13, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
const EMAS = () => cat('#d9a92e', { metalness: .85, roughness: .24 });
const BARANG = {
  kapur: () => isi([T(.007, .007, .09, 10), '#fbfaf4', -.03, .01, .02]),
  mangkuk: () => isi([new THREE.LatheGeometry([[0, 0], [.035, 0], [.04, .012], [.068, .035], [.082, .072], [.078, .072], [.062, .038], [0, .02]].map(([x, y]) => new THREE.Vector2(x, y)), 28), cat('#f3f5f4', { roughness: .35, side: THREE.DoubleSide })], [T(.073, .073, .003), cat('#b9853f', { roughness: .15 }), 0, .056], [B(.021), '#8d5b33', .02, .062, .01], [B(.021), '#8d5b33', -.026, .062, .018], [B(.018), '#8d5b33', -.004, .062, -.03]),
  sendok: () => isi([K(.012, .1, .004), cat('#c4c9cc', { metalness: .7, roughness: .3 }), 0, -.02], [B(.017).scale(1, 1.4, .4), cat('#c4c9cc', { metalness: .7, roughness: .3 }), 0, -.085]),
  gelas: () => isi([T(.036, .03, .1), '#f4efe2'], [T(.032, .032, .004), '#4a2c18', 0, .048]),
  botol: () => isi([T(.03, .03, .13), '#2f8f5b'], [T(.014, .02, .04), '#f4f4f1', 0, .085]),
  kaleng: () => isi([T(.05, .05, .13), '#c9302c'], [K(.05, .002, .012), '#1b1b1d', 0, .066]),
  bungkus: () => isi([K(.24, .14, .18), '#8a6a45'], [K(.242, .03, .182), '#d9c9a4']),
  kardus: () => isi([K(.42, .3, .32), '#b98a54'], [K(.422, .302, .05), '#d9c9a4']),
  sepatu: () => isi([K(.09, .07, .22), '#1b1b1d', -.06], [K(.09, .07, .22), '#1b1b1d', .06], [K(.092, .02, .222), '#f4f4f1', -.06, -.035], [K(.092, .02, .222), '#f4f4f1', .06, -.035]),
  raket: () => isi([T(.012, .014, .2), '#22242a', 0, .06], [T(.11, .11, .025, 26), '#1d6fb8', 0, .27, 0, [PI / 2, 0, 0]]),
  sekop: () => isi([T(.014, .014, 1.15), '#8a6240', 0, -.1], [K(.2, .26, .02), cat('#7b8086', { metalness: .5, roughness: .45 }), 0, -.78]),
  jam: () => isi([new THREE.TorusGeometry(.03, .0045, 8, 32).scale(1, .8, 3.2), EMAS(), 0, 0], [T(.021, .021, .008, 28), EMAS(), 0, .027], [T(.018, .018, .0012, 28), '#f7f3e4', 0, .0317], [K(.0016, .0008, .013), '#1b1b1d', 0, .0326, -.005], [K(.009, .0008, .0016), '#1b1b1d', .0035, .0326, 0], [T(.003, .003, .006, 10), EMAS(), .0235, .027, 0, [0, 0, PI / 2]]),
  payung: () => isi([T(.007, .007, .82, 10), '#22242a', 0, -.3], [T(.034, .01, .56, 12), '#2d62b8', 0, -.34], [T(.038, .034, .03, 12), '#1f4a8f', 0, -.07], [new THREE.TorusGeometry(.03, .009, 8, 16, PI), '#6b4a30', .03, .11]),
  tabung: () => isi([T(.15, .15, .26, 24), '#5fae4a'], [B(.15).scale(1, .6, 1), '#5fae4a', 0, .13], [T(.11, .11, .07, 20), '#5fae4a', 0, -.165], [T(.075, .075, .06, 18, true), cat('#3f7d32', { side: THREE.DoubleSide }), 0, .25], [T(.025, .025, .08, 12), '#c9a13a', 0, .22]),
  senter: () => isi([T(.017, .017, .15, 14), '#22242a', 0, 0, 0, [PI / 2, 0, 0]], [T(.03, .02, .05, 16), '#3a3f45', 0, 0, .09, [PI / 2, 0, 0]], [T(.026, .026, .004, 16), cat('#fff6d8', { emissive: '#fff0c0', emissiveIntensity: 3 }), 0, 0, .117, [PI / 2, 0, 0]], [new THREE.CylinderGeometry(.42, .03, 2.1, 24, 1, true).translate(0, 1.05, 0).rotateX(PI / 2), SOROT(), 0, 0, .12]),
  gunting: () => isi([K(.02, .2, .008), cat('#e9c14d', { metalness: .6, roughness: .3 }), .02, .1, 0, [0, 0, -.18]], [K(.02, .2, .008), cat('#e9c14d', { metalness: .6, roughness: .3 }), -.02, .1, 0, [0, 0, .18]]),
};
const PIPIH = { kertas: [.15, .21, '#f7f5ee'], uang: [.07, .15, '#c94f5a'], ponsel: [.072, .15, '#16181b'], dompet: [.12, .09, '#5b3420'], buku: [.15, .21, '#2f5f8f'] };
for (const [n, [l, t, w]] of Object.entries(PIPIH)) BARANG[n] = () => isi([K(l, t, .006), w]);

/*
 * Kesibukan orangnya, dipasang sesudah animasi dan aktingnya. b: orangnya, t: detiknya, f: tinggi badannya dibanding orang dewasa, pegang(nama): barangnya.
 * Titik tangan di ruang orangnya: +x ke kirinya, +z ke depan. `badan`: seberapa condong, dihitung sebelum tangannya ditempatkan.
 */
/** Seperti `genggam`, tapi pergelangannya tidak menekuk lebih dari yang bisa dilakukan orang: jari yang terlalu menyimpang ditarik mendekati arah lengan bawahnya. */
const TEKUK = 1.0, genggam = (b, sisi, jari, telapak, lentur, rapat, batas = TEKUK) => {
  b.object.updateMatrixWorld(true); const di = (n) => b.object.worldToLocal(b.bones[sisi + n].getWorldPosition(V())), lengan = di('Hand').sub(di('ForeArm')).normalize(), j = V(...jari).normalize(), a = lengan.angleTo(j);
  if (a > batas) j.applyAxisAngle(V().crossVectors(j, lengan).normalize(), a - batas); putarTangan(b, sisi, j.toArray(), telapak, lentur, rapat);
};
const R = 'Right', L = 'Left', ayun = (t, v, a = 0) => sin(t * v + a), tangan = (b, sisi, x, y, z, f, siku) => { const u = min(1, f); raih(b, sisi, [(sisi === R ? -x : x) * u, y * f, z * u], siku); };      // lengan anak lebih pendek, jadi jangkauannya ikut dikecilkan
const kepal = (b, sisi, jari, telapak) => genggam(b, sisi, jari, telapak, [.75, .95, .6, .4]), tadah = (b, sisi) => genggam(b, sisi, [sisi === R ? .25 : -.25, .08, 1], [0, 1, .1], [.3, .35, .25, .15]);
const kadang = (t, tiap, lama) => { const k = t % tiap; return k < lama ? sin(k / lama * PI) : 0; };
const diTelapak = (b, sisi, m, naik = .05, maju = .06) => { b.object.updateMatrixWorld(true); b.object.worldToLocal(b.bones[`${sisi}Hand`].getWorldPosition(m.position)); m.position.y += naik; m.position.z += maju; };
/** Menunjuk: telunjuk lurus, jari lainnya mengepal. */
const telunjuk = (b, sisi, jari, telapak) => { kepal(b, sisi, jari, telapak); for (const n of [1, 2, 3]) b.bones[`${sisi}HandIndex${n}`]?.quaternion.setFromAxisAngle(MIRING, n === 1 ? .04 : .06); };
const MIRING = V(1, 0, 0);
const genggaman = (b, sisi, m) => { b.object.updateMatrixWorld(true); const a = V(); b.object.worldToLocal(b.bones[`${sisi}HandMiddle1`].getWorldPosition(a)); m.position.copy(a); return m; };
/** Tangan kanan menyodorkan barangnya. Yang pipih menempel di telapak. */
function sodor(b, t, f, pegang, nama, x = .16, y = 1.1, z = .44) { tangan(b, R, x, y + .02 * ayun(t, 1.8), z + .04 * ayun(t, 1.1), f); if (!nama) return tadah(b, R); const m = pegang(nama); if (PIPIH[nama]) pegangPipih(b, R, m, .015, .11, .2); else { tadah(b, R); diTelapak(b, R, m, nama === 'bungkus' ? .1 : nama === 'jam' ? .066 : .085, .08); } }
/** Satu tangan di pinggang: telapaknya menempel dari luar, jarinya ke depan, jadi tidak masuk ke badan atau baju. */
const berkacak = (b, s, f) => { const e = s === R ? 1 : -1; tangan(b, s, .25, 1.0, .03, f, [-e, -.1, -.6]); genggam(b, s, [e * .35, -.35, 1], [e, .1, -.3], [.2, .3, .25, .1]); };
export const GERAK = {
  diam() {},
/** Bicara sambil menjelaskan: tangan kanan bergerak, yang kiri menemani di depan perut. Jari dua-duanya selalu diatur, tidak dibiarkan menggantung. */
  bicara(b, t, f) {
    tangan(b, R, .2 + .05 * ayun(t, 1.7), 1.1 + .06 * ayun(t, 2.3), .33 + .04 * ayun(t, 1.3), f); genggam(b, R, [.3, .3 + .2 * ayun(t, 2.3), 1], [.55, .8, .1], [.16, .24, .2, .1]);
    tangan(b, L, .13 + .03 * ayun(t, 1.4), 1.03 + .025 * ayun(t, 1.9, 1), .27, f); genggam(b, L, [-.75, .15, .7], [-.3, .75, -.5], [.28, .38, .3, .15]);
  },
  lipat(b, t, f) { tangan(b, R, -.13, 1.13, .2, f, [-1, -.7, .1]); tangan(b, L, -.13, 1.09, .23, f, [1, -.7, .1]); },
  pinggang(b, t, f) { for (const s of [R, L]) berkacak(b, s, f); },
  tunjuk(b, t, f) { tangan(b, R, .26, 1.3 + .04 * ayun(t, 3), .5 + .03 * ayun(t, 2.2), f); telunjuk(b, R, [-.1, .1, 1], [.35, -1, 0]); berkacak(b, L, f); },
  /** Menggaris di tembok, di atas kepala orang yang bersandar di depannya. Temboknya di sebelah kanan. */
  garis(b, t, f, pegang) { const g = .07 * ayun(t, 1.5); raih(b, R, [-.2 - .02 * f, b.garisY ?? 1.38, .36 * min(1, f + .1) + g * .6], [-.6, -1, -.1]); genggam(b, R, [-.45, .35, 1], [0, 0, 1], [.35, .5, .4, 0], 0, .2); const k = pegang('kapur'); genggaman(b, R, k); k.rotation.set(0, 0, 1.2); tangan(b, L, .17, .92, .22, f); },
  stop(b, t, f) { tangan(b, R, .28, 1.42 + .03 * ayun(t, 2), .4, f); genggam(b, R, [0, 1, .1], [0, -.1, 1], [.04, .04, .04, .1]); tangan(b, L, .42, 1.12, .3 + .05 * ayun(t, 2.4), f); },
  tepuk(b, t, f) { const d = .035 + .075 * abs(ayun(t, 7)); tangan(b, R, d, 1.16, .32, f); tangan(b, L, d, 1.16, .32, f); genggam(b, R, [0, .8, .7], [1, 0, 0], [.05, .1, .1, .1]); genggam(b, L, [0, .8, .7], [-1, 0, 0], [.05, .1, .1, .1]); },
  lambai(b, t, f) { tangan(b, R, .34 + .09 * ayun(t, 6), 1.62, .18, f); genggam(b, R, [.15 * ayun(t, 6), 1, 0], [0, 0, 1], [.05, .05, .05, .1]); },
  joget(b, t, f) { for (const [s, a] of [[R, 0], [L, PI]]) { tangan(b, s, .3, 1.28 + .16 * ayun(t, 5.2, a), .28 + .06 * ayun(t, 2.6), f); kepal(b, s, [0, .8, .6], [s === R ? 1 : -1, 0, 0]); } },
  ponsel(b, t, f, pegang) { pose(b, 'ponsel'); pegangPipih(b, R, pegang('ponsel'), .015, .1); },
  rekam(b, t, f, pegang) { tangan(b, R, .06, 1.47 + .01 * ayun(t, 1.3), .4, f); tangan(b, L, .05, 1.42, .38, f); genggam(b, R, [0, 1, .1], [0, 0, -1], [.3, .4, .3, .2]); pegangPipih(b, R, pegang('ponsel'), .015, .09); },
  baca(b, t, f, pegang, nama) { const y = b.state === 'sitting' ? .88 : 1.17; tangan(b, R, .1, y + .01 * ayun(t, 1.4), .33, f); tangan(b, L, .1, y, .33, f); genggam(b, R, [.2, .8, .7], [.3, .5, -.8], [.3, .4, .3, .2]); pegangPipih(b, R, pegang(nama ?? 'kertas'), .02, .12, -.2); },
  periksa(b, t, f, pegang, nama) { GERAK.baca(b, t, f, pegang, nama ?? 'dompet'); },
  hitung(b, t, f, pegang) { tangan(b, L, .07, 1.12, .32, f); tadah(b, L); pegangPipih(b, L, pegang('uang'), .02, .1); tangan(b, R, .02 + .05 * abs(ayun(t, 4)), 1.16 + .03 * ayun(t, 4), .36, f); },
  catat(b, t, f, pegang) { tangan(b, L, .12, 1.08, .32, f); genggam(b, L, [-.5, .3, .9], [0, .8, -.5], [.3, .3, .2, .2]); pegangPipih(b, L, pegang('buku'), .02, .1); tangan(b, R, .02 + .035 * ayun(t, 5), 1.15 + .012 * ayun(t, 11), .36, f); kepal(b, R, [.4, -.6, .6], [.5, -.4, -.5]); },
  makan(b, t, f, pegang, nama) {
    const u = (t % 3.2) / 3.2, naik = halus(u / .3) * (1 - halus((u - .5) / .25)); tangan(b, L, .07, 1.08, .29, f); tadah(b, L); const m = pegang(nama ?? 'mangkuk'); diTelapak(b, L, m, .035, .075);
    tangan(b, R, .02 + .06 * naik, 1.21 + .22 * naik + (naik < .05 ? .01 * ayun(t, 9) : 0), .37 - .13 * naik, f, [-1, -.5, 0]); kepal(b, R, [.7, .1, .3 - .5 * naik], [0, -.7, -.6]); const s = genggaman(b, R, pegang('sendok')); s.rotation.set(-.2 - 1.2 * naik, 0, .5);
  },
  minum(b, t, f, pegang) { const k = kadang(t, 5, 2.4); tangan(b, R, .14 - .08 * k, 1.05 + .36 * k, .34 - .1 * k, f); kepal(b, R, [.8, .1, .5], [.5, 0, -.8]); const m = genggaman(b, R, pegang('gelas')); m.rotation.x = -.75 * k; },
  tawar(b, t, f, pegang, nama) { sodor(b, t, f, pegang, nama); tangan(b, L, .2, 1.0 + .05 * ayun(t, 2.4), .26, f); },
  pegang(b, t, f, pegang, nama) { sodor(b, t, f, pegang, nama, .08, 1.08, .32); },
  dorong(b, t, f) { for (const s of [R, L]) { tangan(b, s, .2, .96, .42, f); kepal(b, s, [0, -.2, 1], [0, -1, -.2]); } },
  panik(b, t, f) { for (const [s, a] of [[R, 0], [L, 2]]) tangan(b, s, .17, 1.5 + .05 * ayun(t, 4, a), .1 + .03 * ayun(t, 5, a), f, [s === R ? -1 : 1, -.2, .3]); },
  takut(b, t, f) { for (const s of [R, L]) { tangan(b, s, .07, 1.27 + .008 * ayun(t, 13), .2, f); kepal(b, s, [0, 1, .1], [s === R ? 1 : -1, 0, -.4]); } },
  tangan(b, t, f) { for (const s of [R, L]) { tangan(b, s, .05, 1.0, .24, f); kepal(b, s, [s === R ? .6 : -.6, -.1, .6], [0, 0, -1]); } },
  memohon(b, t, f) { for (const s of [R, L]) { tangan(b, s, .035, 1.2 + .03 * ayun(t, 3), .32, f); genggam(b, s, [0, 1, .35], [s === R ? 1 : -1, 0, 0], [.05, .05, .05, .1]); } },
  sakit(b, t, f) { tangan(b, R, .1, .62, .27, f, [-1, 0, 0]); tangan(b, L, .3, .98, .18, f); },
  pikir(b, t, f) { tangan(b, R, .03, 1.36, .17, f); kepal(b, R, [.2, 1, 0], [0, 0, -1]); tangan(b, L, -.1, 1.07, .22, f, [1, -.7, .1]); },
  catur(b, t, f) { const k = kadang(t, 4.5, 2.2); tangan(b, R, .06, .74 + .1 * (1 - k), .3 + .16 * k, f); kepal(b, R, [.2, -.8, .6], [0, -.5, -.8]); tangan(b, L, .15, .68, .26, f); },
  termenung(b, t, f) { if (b.state === 'sitting') { for (const s of [L, R]) pangku(b, s, .3, .5); return; } for (const s of [R, L]) { tangan(b, s, .045, s === R ? .97 : .93, .21, f); genggam(b, s, [s === R ? .9 : -.9, -.35, .35], [0, -.2, -1], [.2, .3, .25, .15]); } },
  /** Duduk biasa, tangan di paha. */
  santai(b, t, f) { if (b.state === 'sitting') for (const s of [L, R]) pangku(b, s); },
  ketik(b, t, f) { for (const [s, a] of [[R, 0], [L, 1.7]]) { tangan(b, s, .09 + .02 * ayun(t, 7, a), .84 + .012 * ayun(t, 13, a), .36, f); genggam(b, s, [0, -.25, 1], [0, -1, -.2], [.3, .35, .2, .2]); } },
  timbang(b, t, f) { tangan(b, R, .14 + .06 * ayun(t, 1.6), .9 + .06 * abs(ayun(t, 2.1)), .42, f); tangan(b, L, .18, .9, .4 + .04 * ayun(t, 1.3), f); kepal(b, R, [0, -.5, 1], [0, -1, 0]); },
  jaga(b, t, f) { GERAK.timbang(b, t * .7, f); },
  pungut(b, t, f) { const k = halus(.5 + ayun(t, 1.5)); tangan(b, R, .12, .5 + .45 * (1 - k), .46, f); tangan(b, L, .17, .92, .26, f); kepal(b, R, [0, -1, .3], [0, 0, -1]); },
  gali(b, t, f, pegang) { const k = .5 + .5 * ayun(t, 2.4), m = pegang('sekop'), a = V(-.12, (.98 + .18 * k) * f, .3), c = V(.16, (.68 + .2 * k) * f, .58 - .1 * k); raih(b, R, a.toArray()); raih(b, L, c.toArray()); for (const s of [R, L]) kepal(b, s, [s === R ? .7 : -.7, -.2, .5], [0, -.4, -1]); m.position.lerpVectors(a, c, .4).z += .05; m.quaternion.setFromUnitVectors(V(0, -1, 0), c.sub(a).normalize()); },
  ukur(b, t, f) { tangan(b, R, .16, .5, .5, f); tangan(b, L, .2 + .16 * (.5 + .5 * ayun(t, 1.4)), .52, .46, f); },
  cari(b, t, f) { tangan(b, R, .08, 1.43, .24, f, [-1, 0, .2]); genggam(b, R, [1, .1, .1], [0, -1, .3], [.05, .05, .05, .1]); if (kadang(t, 4, 1.6) > .3) tangan(b, L, .1, 1.38, .22, f); },
  angkat(b, t, f, pegang, nama) { for (const s of [R, L]) { tangan(b, s, .21, .95, .36, f); genggam(b, s, [0, 0, 1], [s === R ? 1 : -1, .4, 0], [.2, .2, .2, .2]); } if (nama) pegang(nama).position.set(0, 1.02 * f, .4); },
  junjung(b, t, f, pegang, nama) { for (const s of [R, L]) { tangan(b, s, .13, 1.72, .05, f, [s === R ? -1 : 1, 0, .3]); genggam(b, s, [0, 1, 0], [s === R ? 1 : -1, 0, 0], [.2, .2, .2, .2]); } if (nama) pegang(nama).position.set(0, 1.79 * f, .02); },
  tutup(b, t, f) { tangan(b, R, .02, 1.45, .17, f); genggam(b, R, [.8, .5, 0], [0, 0, -1], [.15, .15, .15, .2]); berkacak(b, L, f); },
  batuk(b, t, f) { const k = kadang(t, 3.6, 1.4); tangan(b, R, .03, 1.05 + .38 * halus(k * 2), .3 - .12 * k, f); kepal(b, R, [.7, .6, 0], [0, 0, -1]); },
  raket(b, t, f, pegang) { const k = ayun(t, 2.2); tangan(b, R, .3 - .22 * k, 1.12 + .18 * k, .34 + .1 * k, f); kepal(b, R, [.4 * k, .5, .8], [.8, 0, .2]); const m = genggaman(b, R, pegang('raket')); m.rotation.set(.75, 0, .7 * k); },
  tanya(b, t, f) { tangan(b, R, .1, 1.08, .46 + .02 * ayun(t, 2), f); tangan(b, L, .06, 1.12, .44, f); tadah(b, R); genggam(b, L, [-.2, 0, 1], [0, -1, 0], [.3, .4, .3, .2]); },
  desak(b, t, f) { for (const [s, a] of [[R, 0], [L, 1]]) tangan(b, s, .15, 1.22 + .02 * ayun(t, 3, a), .24 + .03 * ayun(t, 2.4, a), f); },
  nyopet(b, t, f) { const k = .5 + .5 * ayun(t, 1.1); tangan(b, R, .1, .98, .3 + .1 * k, f); tangan(b, L, .16, .95, .12, f); genggam(b, R, [.1, -.3, 1], [0, -1, 0], [.15, .2, .2, .1]); },
  gunting(b, t, f, pegang) { tangan(b, R, .06, 1.02, .5, f); kepal(b, R, [.1, .1, 1], [1, 0, 0]); const m = genggaman(b, R, pegang('gunting')); m.rotation.set(1.35, 0, 0); m.children.forEach((q, i) => { q.rotation.z = (i ? 1 : -1) * (.1 + .16 * abs(ayun(t, 2.4))); }); tangan(b, L, .2, 1, .32, f); },
  panggil(b, t, f) { tangan(b, R, .1, 1.47, .2, f, [-1, -.2, .2]); genggam(b, R, [.15, .5, 1], [1, 0, 0], [.15, .15, .15, .2]); tangan(b, L, .34, 1.45 + .08 * ayun(t, 6), .28, f); },
  ulur(b, t, f, pegang, nama) { sodor(b, t, f, pegang, nama ?? 'uang', .1, 1.12, .48); },
  genggam(b, t) { b.object.updateMatrixWorld(true); [R, L].forEach((s, i) => { const [x, y, z] = b.gagang[i], q = b.object.worldToLocal(V(x, y + .008 * ayun(t, 1.6), z)); raih(b, s, q.toArray()); kepal(b, s, [s === R ? .8 : -.8, .2, .4], [0, -.8, -.5]); }); },
  /** Berpegangan pada pagar di sebelah kanannya, tangan kirinya menahan lutut. */
  pagar(b, t, f) { raih(b, R, [-.4, .93, .12], [-1, -.4, -.3]); kepal(b, R, [0, -.2, 1], [0, -1, 0]); tangan(b, L, .13, .58 + .008 * ayun(t, 2), .25, f); genggam(b, L, [-.3, -.7, .6], [0, -.2, -1], [.2, .3, .25, .15]); },
  /** Dua tangan menekan perut. */
  perut(b, t, f) { const y = b.state === 'sitting' ? .74 : 1.0; for (const s of [R, L]) { tangan(b, s, .05, y + .012 * ayun(t, 2.2) + (s === R ? .05 : 0), .2, f); genggam(b, s, [s === R ? 1 : -1, .05, .1], [0, 0, -1], [.15, .2, .2, .15]); } },
  /** Duduk memangku kardus, dipegang di kiri dan kanannya. */
  pangku(b, t, f) { for (const s of [R, L]) { tangan(b, s, .22, .74, .38, f); genggam(b, s, [s === R ? .15 : -.15, -.1, 1], [s === R ? 1 : -1, 0, 0], [.1, .15, .15, .1]); } },
  /** Payung yang dipunyai, tapi tidak dibuka. */
  payung(b, t, f, pegang) { tangan(b, R, .3, .98, .2 + .015 * ayun(t, 1.4), f); kepal(b, R, [.2, -.3, .9], [1, 0, 0]); genggaman(b, R, pegang('payung')).rotation.set(.12, 0, 0); GERAK.lipatKiri(b, t, f); },
  lipatKiri(b, t, f) { tangan(b, L, .2, 1.0 + .02 * ayun(t, 1.2), .26, f); },
  /** Menggendong tabung gas curian di depan perut. */
  gendong(b, t, f, pegang) { for (const s of [R, L]) { tangan(b, s, .13, s === R ? .86 : 1.0, .36, f, [s === R ? -1 : 1, -.4, 0]); genggam(b, s, [s === R ? .8 : -.8, .1, .6], [s === R ? .3 : -.3, s === R ? 1 : 0, -.8], [.35, .4, .3, .2]); } const m = pegang('tabung'); m.position.set(0, 1.0 * f, .36); m.rotation.set(.12, 0, .08); },
  /** Menyorot jendela dengan senter. */
  senter(b, t, f, pegang) { tangan(b, R, .16 + .05 * ayun(t, .9), 1.36, .42, f); kepal(b, R, [.1, .15, 1], [1, -.2, 0]); genggaman(b, R, pegang('senter')).rotation.set(-.12, .12 * ayun(t, .9), 0); tangan(b, L, .16, 1.05, .24, f); },
  /** Memegang tangan pemain. b.tuju diisi tiap gambar oleh panggungnya; tanpa itu tangannya menunggu di depan. */
  gandeng(b, t, f) { if (!b.tuju) return GERAK.tanya(b, t, f); b.object.updateMatrixWorld(true); const q = b.object.worldToLocal(b.tuju.clone()), a = V(q.x, 0, q.z).normalize(); raih(b, R, [q.x - .03 - a.x * .07, q.y + .045, q.z - a.z * .07]); genggam(b, R, [a.x + .3, -.1, a.z], [0, -1, 0], [.5, .6, .45, .3]); raih(b, L, [q.x + .03 - a.x * .07, q.y - .055, q.z - a.z * .07]); genggam(b, L, [a.x - .3, .05, a.z], [0, 1, 0], [.4, .5, .35, .25]); },
  /** Satu tangan menunjuk alamat, tangan lainnya sudah di saku pemain. */
  raba(b, t, f) { if (!b.tuju) return GERAK.tanya(b, t, f); b.object.updateMatrixWorld(true); const q = b.object.worldToLocal(b.tuju.clone()), e = q.x > 0 ? L : R, s = e === L ? R : L; raih(b, e, [q.x, q.y + .01 * ayun(t, 2), q.z]); genggam(b, e, [0, -.5, 1], [e === L ? -1 : 1, 0, 0], [.1, .15, .15, .1]); tangan(b, s, .32, 1.3 + .03 * ayun(t, 2), .3, f); telunjuk(b, s, [s === R ? -.5 : .5, .2, .7], [0, -1, 0]); },
  /** Tangan pemain yang sedang dipegang orang. */
  dipegang(b, t, f) { tangan(b, R, .14, 1.04 + .012 * ayun(t, 3), .33, f); genggam(b, R, [.15, .1, 1], [.3, -1, 0], [.12, .16, .16, .1]); },
  tolak(b, t, f) { tangan(b, R, .16 + .07 * ayun(t, 5), 1.2, .38, f); genggam(b, R, [0, 1, .15], [0, 0, 1], [.05, .05, .05, .1]); },
};
const BADAN = { pagar: .4, perut: .34, gendong: -.08, raba: .1, dorong: .24, gali: .5, pungut: .62, ukur: .62, sakit: .42, angkat: .16, cari: .12, memohon: .1, nyopet: .14, takut: .06, desak: .05, termenung: .12, ketik: .1, catur: .14, jaga: .1, timbang: .14 };
const LEMBUT = { gali: (t) => .3 + .3 * (.5 + .5 * sin(t * 2.4)), pungut: (t) => .3 + .4 * halus(.5 + sin(t * 1.5)), batuk: (t) => .2 * kadang(t, 3.6, 1.4) };
/** Gerak yang menyentuh pemain: tulang yang disentuh, lalu gerak pemainnya. */
const SENTUH = { gandeng: ['RightHandMiddle1', 'dipegang'], raba: ['LeftUpLeg', 'diam'] };
/** Siapa yang bicara lewat tubuh yang mana: nama-nama ini berarti orang di kejadiannya, bukan warga bernama. */
const SEBUTAN = ['warga', 'polisi', 'pejabat', 'penagih', 'petugas', 'pembeli', 'satpol', 'kernet', 'barista', 'bocah', 'hansip', 'preman', 'pocong', 'putih'];

/**
 * @param alat { scene, hero, sumber(id) orang yang ditiru, atau null; putar(daftar) memainkan adegan; bebas(x, z); arahkan(h) membelokkan kamera permainan; menyetir() }
 */
export function buatPanggungKejadian({ pustaka = null, scene, hero, sumber, putar, bebas, arahkan, menyetir, pandang = (a, d, n) => n, minggir = () => {} }) {
  let S = null;      // { k, naskah, x, z, h, y, grup, orang: [tubuh], pemain, geser, laju, t, hasil, lihat }
  function salin(asal) {
    const akar = asal.object.children.find((c) => c.getObjectByName('Hips')); if (!akar || !asal.clips) return null; const tubuh = SkeletonUtils.clone(akar), lama = [], baru = []; akar.traverse((o) => lama.push(o)); tubuh.traverse((o) => baru.push(o)); baru.forEach((o, i) => { o.visible = lama[i].visible && !o.name.startsWith('Prop_'); }); tubuh.visible = true;
    const p = new Character({ scene: tubuh, animations: asal.clips }); p.hips = asal.hips; p.object.scale.copy(asal.object.scale); p.salinan = true; p.barang = {}; p.tinggiBadan = max(.6, min(1.08, (asal.height ?? p.height) / 1.5 / (asal.object.scale.y || 1))); scene.add(p.object); return p;
  }
  /** Manusia silver: semua bahannya jadi cat perak. Rambut tetap memakai gambarnya supaya bentuknya tidak jadi lembaran. */
  function catPerak(p) { p.object.traverse((o) => { if (!o.isMesh) return; const ganti = (m) => { const n = new THREE.MeshStandardMaterial({ color: '#b9bec4', metalness: .7, roughness: .36, normalMap: m.normalMap ?? null, side: m.side }); if (m.alphaTest || m.transparent) Object.assign(n, { map: m.map, alphaTest: m.alphaTest || .4, transparent: m.transparent }); return n; }; o.material = Array.isArray(o.material) ? o.material.map(ganti) : ganti(o.material); }); }
  /** Titik setempat ke dunia: +x sepanjang trotoar, +z ke arah jalan. */
  const di = (x, y, z) => [S.x + cos(S.h) * x + sin(S.h) * z, S.y + y, S.z - sin(S.h) * x + cos(S.h) * z];
  const pegangan = (p) => (nama) => { const m = p.barang[nama] ??= BARANG[nama](); if (!m.parent) p.object.add(m); m.visible = true; m.dipakai = true; return m; };
  /** Satu gambar satu orang: animasinya, aktingnya, lalu kesibukannya. */
  function hidupkan(p, dt) {
    if (p.beku !== undefined && p.t > p.n * 1.7 + .4 && S.hasil !== p.beku) return; p.t += dt; condongkan(p, 0); pulihkan(p); const g = p.gerak === 'garis' && abs(putaran(p.arah - p.asli)) > .3 ? 'bicara' : p.gerak, duduk = p.state !== 'free';
    if (duduk) p.update(dt); else { const v = p.laju ?? 0; p.move(v ? sin(p.arah) * min(1, v / p.pace.walk) : 0, v ? cos(p.arah) * min(1, v / p.pace.walk) : 0, v > p.pace.walk * 1.2); p.heading += putaran(p.arah - p.heading) * min(1, dt * 6); p.update(dt); }
    const c = cos(p.heading), s = sin(p.heading), q = p.kursi; p.position.set(p.x + (q ? q.x * c + q.z * s : 0), p.y, p.z + (q ? q.z * c - q.x * s : 0));
    taruhBawaan(p, !!GERAK[g] && g !== 'diam' && !(p.laju > .2)); for (const m of Object.values(p.barang)) m.dipakai = false; mainkan(p, dt); const badan = duduk && !['catur', 'termenung', 'ketik', 'perut'].includes(g) ? 0 : LEMBUT[g]?.(p.t) ?? BADAN[g] ?? 0; if (badan) condongkan(p, badan);
    if (!(p.laju > 1.6 && g !== 'dorong' && g !== 'makan')) GERAK[g]?.(p, p.t, p.tinggiBadan, pegangan(p), p.bawa); for (const m of Object.values(p.barang)) m.visible = m.dipakai;
  }
  function pasang(n, [id, gerak, rasa, a = {}], o) {
    const asal = MENYUSUL[id] ? pustaka?.dapat(id) ?? sumber(MENYUSUL[id]) : sumber(id), p = asal && salin(asal); if (!p) return null; const [x, h, z] = a.di ?? o ?? [0, 0, 0], [X, , Z] = di(x, 0, z);
    Object.assign(p, { id, n, gerak, rasa, bawa: a.bawa, garisY: a.garis, lihatKe: a.lihat, x: X, z: Z, y: tinggi(X, Z) + (a.duduk ?? 0), arah: S.h + h, asli: S.h + h, laju: 0, t: n * 1.7, muncul: a.muncul === undefined ? null : [a.muncul].flat() });
    p.beku = a.beku; p.gagang = a.gagang?.map((q) => di(...q)); if (a.perak) catPerak(p); p.heading = p.arah; const sit = a.duduk !== undefined || o?.[3];
    if (sit) { p.sit({ position: V(), heading: 0 }); p.heading = 0; for (let i = 0; i < 90 && p.state !== 'sitting'; i++) p.update(.1); p.kursi = p.position.clone(); p.heading = p.arah; if (a.bangku) { const b = isi([K(.36, .05, .34), '#8a5a34', x, .43, z], ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i, j]) => [K(.04, .41, .04), '#6f4a2c', x + i * .14, .205, z + j * .13])); S.grup.add(b); } } else { p.position.set(0, 0, 0); p.update(0); }
    rasakan(p, rasa, .8); p.object.visible = false; hidupkan(p, .05); if (a.beku !== undefined) for (let i = 0; i < 12; i++) hidupkan(p, .05); return p;
  }
  /** Mulai: orang-orangnya disiapkan begitu pemain cukup dekat. */
  function siapkan() { S.siap = true; const o = S.k.orang ?? []; S.orang = S.naskah.orang.map((q, i) => { try { return pasang(i, q, o[i] && [o[i][1], o[i][2], o[i][3] ?? 0, o[i][4] === 10]); } catch (e) { console.warn('pemeran kejadian:', S.k.id, q[0], e); return null; } }).filter(Boolean); }
  const ada = (p) => !p.hilang && (!p.muncul || S.hasil !== null && p.muncul.includes(S.hasil)), hadir = () => S.orang.filter(ada), utama = () => { const l = hadir(); return l.find((p) => p.muncul) ?? l.find((p) => p.n === (S.naskah.suara ?? 0)) ?? l[0]; };
  function buangTubuh(p) { lupakan(p); p.object.removeFromParent(); p.mixer.stopAllAction(); for (const m of Object.values(p.barang)) m.traverse((o) => o.geometry?.dispose()); }
  function bubar() { if (!S) return; for (const p of S.orang) buangTubuh(p); if (S.pemain) buangTubuh(S.pemain); for (const n of S.pinjaman) pustaka.kembali(n); S = null; }

  /** Tempat pemain berdiri selama adegan: di samping orang-orangnya, tidak menempel dan tidak di dalam tembok. */
  function tempatPemain() {
    const l = hadir().map((p) => [p.x, p.z]), rapat = S.orang.some((p) => SENTUH[p.gerak]), cari = rapat ? [[.42, .52], [-.42, .52], [.6, .35], [-.6, .35]] : []; const [ax] = [(hero.position.x - S.x) * cos(S.h) - (hero.position.z - S.z) * sin(S.h)], sisi = ax < 0 ? -1 : 1; for (const e of [sisi, -sisi]) for (const x of [1.1, 1.5, 2, 2.6, 3.2, 3.8]) for (const z of [.85, 1.15, .4]) cari.push([e * x, z]);
    for (const [x, z] of cari) { const [X, , Z] = di(x, 0, z); if (bebas(X, Z) && l.every(([a, b]) => hypot(a - X, b - Z) > (rapat ? .5 : .85)) && S.halang.every(([a, b, r]) => hypot(a - x, b - z) > r + .3)) return [X, Z, sign(x), x, z]; } return null;
  }
  const kalimat = (t) => (t ? [null, t] : undefined);
  /** Ada benda kejadiannya, misalnya tiang gerobak, di antara wajah p dan kamera? */
  const sinar = new THREE.Raycaster(), terhalang = (p, x, z) => { const a = V(p.x, p.y + 1.5 * p.tinggiBadan, p.z), d = V(x, a.y, z).sub(a), n = d.length(); S.grup.updateMatrixWorld(true); sinar.set(a, d.normalize()); sinar.near = .12; sinar.far = n + .25; return sinar.intersectObject(S.grup, true).some(({ object: o }) => o.visible); };
  /** Kamera di depan wajah p, dari sisi yang tidak tertutup orang lain. */
  function dekatWajah(p, jauh = 1.1) {
    // yang badannya tetap ke pekerjaannya menoleh ke pemain, jadi kameranya ikut ke arah toleh
    const q0 = S.pemain, T = S.hasil !== null && q0 && p !== q0 ? max(-.85, min(.85, putaran(atan2(q0.x - p.x, q0.z - p.z) - p.heading) * .8)) : 0, putar = (e, j) => [e * cos(T) + j * sin(T), j * cos(T) - e * sin(T)];
    const lain = [...hadir(), ...(S.pemain ? [S.pemain] : [])].filter((q) => q !== p), nilai = (e) => { const c = cos(p.heading + T), s = sin(p.heading + T), x = p.x + s * jauh + c * e, z = p.z + c * jauh - s * e; return min(3, ...lain.map((q) => { const dx = x - p.x, dz = z - p.z, k = max(0, min(1, ((q.x - p.x) * dx + (q.z - p.z) * dz) / (dx * dx + dz * dz))); return hypot(q.x - p.x - dx * k, q.z - p.z - dz * k); })) + (bebas(x, z) ? 0 : -2) - (terhalang(p, x, z) ? 2 : 0) - abs(e) * .05; };
    const e = [.34, -.34, .7, -.7, 1.1, -1.1].reduce((a, b) => (nilai(b) > nilai(a) + .02 ? b : a)), k = abs(e) > .5 ? .92 : 1; const [x0, z0] = putar(e, jauh), [x1, z1] = putar(e * k, jauh * .86); return { wajah: [p, [x0, .03, z0], [x1, .02, z1]], fov: [36, 33] };
  }
  /** Kamera ke barang di tangan p, dari sisi yang jauh dari pemain, jadi bendanya terbaca dan orangnya masih kelihatan. */
  function dekatBarang(p) {
    const u = S.naskah.jauh ?? 1, q = S.pemain, a = p.heading, e = q && sin(a) * (q.z - p.z) - cos(a) * (q.x - p.x) < 0 ? -1 : 1, titik = V(), di0 = () => { const m = Object.values(p.barang).find((m) => m.visible && m.dipakai); p.object.updateMatrixWorld(true); return m ? m.getWorldPosition(titik) : p.bones.RightHand.getWorldPosition(titik); };
    const dari = (j, x, y) => () => { const t = di0(), h = p.heading; return [t.x + sin(h) * j + cos(h) * x * e, t.y + y, t.z + cos(h) * j - sin(h) * x * e]; }; return { dari: dari(.72 * u, .34 * u, .3), ke: dari(.6 * u, .28 * u, .26), lihat: () => { const t = di0(); return [t.x, t.y + .06, t.z]; }, fov: [42, 38], buka: .005 };
  }
  const lebar = () => max(1.2, ...hadir().map((p) => abs((p.x - S.x) * cos(S.h) - (p.z - S.z) * sin(S.h))), S.pemain ? abs(S.sisiPemain[0]) : 0);
  function luas(geser = 0) {
    const t = S.naskah.luas; if (t) return { dari: di(t[0] * 1.12, t[1] + .06, t[2] * 1.1), ke: di(t[0], t[1], t[2]), lihat: di(...t.slice(3, 6)), fov: [t[6], t[6] - 3] };
    const f = S.k.foto, w = lebar(); if (f && !S.k.titik) return { dari: di(f[0] + .5, f[1] + .15, f[2] + .5), ke: di(f[0], f[1], f[2]), lihat: di(...f.slice(3, 6)), fov: [f[6], f[6] - 2] };
    const e = S.sisiPemain?.[0] > 0 ? -1 : 1, d = S.k.tempat === 'gang' || S.k.titik ? 2.2 : 3.4 + w * 1.0, l = di(S.sisiPemain ? S.sisiPemain[0] * .22 : 0, 1.02, .2);
    // sudut yang tidak terhalang tembok: dicoba dari beberapa sisi, dan dimajukan kalau semuanya terhalang
    const calon = [[e, 0], [-e, 0], [e, 1.6], [-e, 1.6], [e, 3.2], [-e, 3.2]].map(([m, x]) => { const c = di(m * (w * .45 + .3 + x), 1.6, (d + geser) * (1 - x * .2)), a = V(c[0] - l[0], c[1] - l[1], c[2] - l[2]), n = a.length(); return { m, x, c, k: min(1, max(0, pandang(V(...l), a.normalize(), n + .3) - .3) / n) }; }), q = calon.find((o) => o.k > .97) ?? calon.reduce((a, b) => (b.k > a.k + .05 ? b : a)), k = max(.45, q.k), maju = (c, f) => c.map((v, i) => l[i] + (v - l[i]) * f);
    return { dari: maju(q.k > .97 ? di(q.m * (w * .7 + .7 + q.x), 1.75, (d + .5 + geser) * (1 - q.x * .2)) : q.c, k), ke: maju(q.c, q.k > .97 ? k : k * .94), lihat: l, fov: [48, 45] };
  }
  /** Pemainnya diperankan salinannya, supaya bisa berjalan sendiri selama adegan. */
  function masukPemain(jalan) {
    if (menyetir()) return null; S.pemain ??= salin(hero); const p = S.pemain, t = tempatPemain() ?? [hero.position.x, hero.position.z, 1, 0, 0], tuju = utama(); if (!p) return null; const h = tuju ? atan2(tuju.x - t[0], tuju.z - t[1]) : atan2(S.x - t[0], S.z - t[1]);
    S.sisiPemain = [t[3], t[4]]; Object.assign(p, { n: 9, id: 'kamu', gerak: jalan && SENTUH[tuju?.gerak]?.[1] || 'diam', x: t[0], z: t[1], y: tinggi(t[0], t[1]), arah: h, laju: 0, t: 0, tujuan: null }); p.heading = h; hero.position.set(t[0], p.y, t[1]); hero.heading = h;
    if (jalan) { const [X, , Z] = di(t[3] + t[2] * 1.7, 0, t[4]); if (bebas(X, Z) && bebas((X + t[0]) / 2, (Z + t[1]) / 2)) { p.tujuan = [t[0], t[1], h]; p.x = X; p.z = Z; p.arah = p.heading = atan2(t[0] - X, t[1] - Z); p.laju = 1.05; } }
    hidupkan(p, .05); return p;
  }
  async function mainkanAdegan(daftar) {
    const tampak = hero.object.visible, pusat = [S.x, 0, S.z]; S.main = true; const tiap = () => { if (S?.pemain) { hero.object.visible = false; S.pemain.object.visible = true; } }; const terlihat = function () { minggir(true); if (this.tanpaPemain && S?.pemain) S.pemain.object.visible = false; }; for (const q of daftar) Object.assign(q, { lagu: .4, pusat, tiap, terlihat }); tiap(); try { await putar(daftar); }
    finally { minggir(false); if (S) { S.main = false; if (S.pemain) { const p = S.pemain; S.pemain = null; buangTubuh(p); hero.object.visible = tampak; } } }
  }

  return {
    get kini() { return S; }, get orang() { return S?.orang ?? []; },
    /** Semua yang sedang tampil di adegannya, termasuk salinan pemain. */
    get pemeran() { return S ? [...hadir(), ...(S.pemain ? [S.pemain] : [])] : []; },
    mulai(k, t, grup) { const naskah = PERAN[k.id]; if (!naskah) return; S = { k, naskah, x: t.x, z: t.z, h: t.h, y: grup.position.y, asal: grup.position.clone(), grup, orang: [], hasil: null, lihat: false, geser: 0, t: 0, halang: k.halang ?? [], pinjaman: pustaka ? [...new Set(naskah.orang.map(([id]) => id))].filter((id) => MENYUSUL[id]) : [], unduh: null }; const s = S; if (s.pinjaman.length) s.unduh = Promise.all(s.pinjaman.map((n) => pustaka.pinjam(n))).then(() => { s.unduh = null; }); },
    /** Semua pemerannya sudah diunduh? */
    get lengkap() { return !S?.unduh; },
    bubar,
    get bermain() { return !!S?.main; },
    /** Adegan pembuka. Mengembalikan true kalau ditonton sampai habis. */
    async buka() {
      if (!S) return false; await S.unduh; if (!S) return false; if (!S.siap) siapkan(); const T = pecahKalimat(S.k.buka), p = masukPemain(true), u = utama(), M = S.naskah.masuk; let sampai = false; for (const q of S.orang) q.object.visible = ada(q); if (u && p) tatap(u, null);
      if (M) S.masuk = { t: 0, jauh: M[0], lama: M[1] };
      const aw = S.naskah.awal, satu = { ...(aw ? { dari: di(aw[0] + .25, aw[1] + .1, aw[2]), ke: di(...aw.slice(0, 3)), lihat: di(...aw.slice(3, 6)), fov: [aw[6], aw[6] - 3] } : luas()), lama: M ? M[1] + .4 : 3.2, teks: kalimat(T[0]), fokus: u ?? undefined }, dua = S.naskah.dunia ? { lama: 2.8, ...S.naskah.dunia } : S.naskah.benda ? { lama: 2.6, dari: di(S.naskah.benda[0] * 1.15, S.naskah.benda[1] + .08, S.naskah.benda[2] * 1.12), ke: di(...S.naskah.benda.slice(0, 3)), lihat: di(...S.naskah.benda.slice(3, 6)), fov: [S.naskah.benda[6], S.naskah.benda[6] - 3], buka: .006 } : S.naskah.barang !== undefined && S.orang[S.naskah.barang] ? { lama: 2.8, tanpaPemain: true, ...dekatBarang(S.orang[S.naskah.barang]) } : u ? { lama: 2.6, ...dekatWajah(S.orang.find((q) => q.n === S.naskah.dekat) ?? u) } : null, daftar = [satu];
      if (dua) daftar.push({ ...dua, teks: kalimat(T[1]) }); else if (T[1]) daftar.push({ ...luas(-.8), lama: 2.4, teks: kalimat(T[1]) });
      if (p) {      // terakhir wajah pemain, yang saat itu sudah sampai di tempatnya
        let w = null; const getar = ['sedih', 'cemas', 'tahan', 'kaget', 'memohon'].includes(u?.rasa); daftar.push({ lama: T[2] ? 2.6 : 1.7, fov: [36, 33], teks: kalimat(T[2]), get wajah() { return w ??= dekatWajah(p, 1).wajah; }, mulai() { Object.assign(p, { tujuan: null, laju: 0, x: hero.position.x, z: hero.position.z, arah: hero.heading, heading: hero.heading }); rasakan(p, getar ? 'cemas' : S.k.langka ? 'kaget' : 'biasa', .9); } });
      } else if (T[2]) daftar.push({ ...luas(-.8), lama: 2.4, teks: kalimat(T[2]) });
      daftar.at(-1).saat = [[.6, () => { sampai = true; }]]; await mainkanAdegan(daftar); if (S) { S.masuk = null; S.bicara = true; if (!menyetir()) arahkan(hero.heading); } return sampai;
    },
    /** Sesudah memilih: pemain melakukan pilihannya, orangnya menanggapi. */
    async hasil(i) {
      if (!S) return; S.hasil = i; const o = S.k.pilih[i], a = o.akibat, buruk = a.jejak || a.nama < 0 || a.baik < 0, baik = a.baik > 0 || a.nama > 0 || a.sehat > 0; const u = utama(); if (menyetir()) { if (u) { rasakan(u, buruk ? 'kecut' : baik ? 'senyum' : u.rasa, .9); await mainkanAdegan([{ ...luas(-.6), lama: 1.8 }, { lama: 1.8, ...dekatWajah(u) }]); } return; } const p = masukPemain(false), pergi = (S.naskah.pergi?.[i] ?? []).map((n) => S.orang.find((q) => q.n === n)).filter(Boolean); if (!p) return;
      p.gerak = gerakPilihan(o.t); p.bawa = p.gerak === 'ulur' ? a.uang < 0 ? 'uang' : 'kertas' : undefined; rasakan(p, buruk ? 'kecut' : baik ? 'senyum' : 'biasa', .9); if (u) { tatap(p, u); for (const q of hadir()) if (!pergi.includes(q)) { rasakan(q, buruk ? 'sedih' : baik ? ['sedih', 'cemas', 'tahan', 'memohon'].includes(q.rasa) ? 'haru' : 'senang' : q.rasa, .9); if (q === u) q.sapa = true; } }
      const tata = S.naskah.tata?.[i], pindah = (q, [x, h, z], gerak, garisY) => { const [X, , Z] = di(x, 0, z); Object.assign(q, { x: X, z: Z, arah: S.h + h, asli: S.h + h, heading: S.h + h, gerak, garisY }); };      // mereka pindah tempat untuk mengerjakannya bersama pemain
      if (tata) for (const n in tata) { const q = n === 'kamu' ? p : S.orang.find((o) => o.n === +n); if (q) { pindah(q, ...tata[n]); if (q !== p) q.diTata = true; } }
      const jalan = () => { for (const q of pergi) { q.arah = atan2(q.x - p.x, q.z - p.z); const e = sign((q.x - S.x) * cos(S.h) - (q.z - S.z) * sin(S.h)) || 1; q.arah = S.h + e * PI / 2; q.laju = S.naskah.lari ? 3.2 : 1.35; q.pergi = true; q.gerak = 'diam'; if (q.state !== 'free') q.hilang = true; } };
      const daftar = [{ ...luas(-.6), lama: 2.6, saat: [[.9, jalan]] }]; if (u && !pergi.includes(u)) daftar.push({ lama: 1.7, ...dekatWajah(u) }); await mainkanAdegan(daftar); if (S) arahkan(hero.heading);
    },
    /** Sesudah pilihannya dijalani di tempat lain: orang nomor n sekarang duduk di sana, dan percakapannya berlanjut di situ. kursi: [x, z, arah hadap]; kamera: { dari, ke } letak di kota. */
    pindahDuduk(n, [x, z, h], y, kamera) {
      const p = S?.orang.find((q) => q.n === n); if (!p) return; p.heading = 0; p.position.set(0, 0, 0); p.sit({ position: V(), heading: 0 }); for (let i = 0; i < 90 && p.state !== 'sitting'; i++) p.update(.1); p.object.updateMatrixWorld(true); const q = p.object.worldToLocal(p.bones.Hips.getWorldPosition(V())), k = p.position.clone(); q.add(k); const m = q.z + .04;
      p.kursi = k; Object.assign(p, { x: x - sin(h) * m, z: z - cos(h) * m, y, arah: h, asli: h, laju: 0, gerak: 'santai' }); p.heading = h; hidupkan(p, .05); Object.assign(S, { x, z, h, bicara: true, sudut: { ke: kamera.dari, lihat: kamera.ke } });
    },
    /** Barisan percakapan berikutnya diucapkan orang di sini? Mengembalikan true kalau ya. */
    bicara(id, lama) {
      if (!S?.siap) return false; for (const p of S.orang) p.talk(0); if (id === 'kamu' || id === 'layar') return false; const l = hadir(), p = l.find((q) => q.id === id) ?? (SEBUTAN.includes(id) ? utama() : null); if (!p) return false; p.talk(lama); p.sapa = true; return true;
    },
    /** Kamera selama percakapannya: sudut lebar yang sama dengan adegannya, dengan orang-orangnya di atas kotak kata. null: kamera biasa. */
    sudut() { if (!S?.bicara || S.main || menyetir()) return null; const { ke, lihat } = (S.sudut ??= luas(-.7)); return { dari: ke, lihat: [lihat[0], lihat[1] - .62, lihat[2]] }; },
    /** Pemain selesai bicara: mereka kembali ke kesibukannya. */
    selesai() { if (S) { S.bicara = false; S.sudut = null; for (const p of S.orang) { p.sapa = false; p.talk(0); } } },
    /** Dipanggil tiap gambar, juga selama percakapan dan adegan. */
    update(dt) {
      if (!S) return; const jauh = hypot(S.x - hero.position.x, S.z - hero.position.z); if (jauh > JAUH + 3) { for (const p of S.orang) p.object.visible = false; return; } if (!S.siap) { if (jauh > JAUH || S.unduh) return; siapkan(); }
      for (const p of S.orang) if (SENTUH[p.gerak]) { const q = S.pemain && !S.pemain.tujuan && S.pemain.bones; p.tuju = q && S.hasil === null ? q[SENTUH[p.gerak][0]].getWorldPosition(p.tuju ?? V()) : null; if (p.tuju && p.gerak === 'raba') p.tuju.y -= .06; if (p.tuju && S.main) p.arah = p.asli = atan2(S.pemain.x - p.x, S.pemain.z - p.z); }
      let laju = 0, g = 0; if (S.masuk) { const m = S.masuk, u = min(1, (m.t += dt) / m.lama), k = 1 - u; g = m.jauh * k; laju = u < 1 ? abs(m.jauh) / m.lama : 0; } S.geser = g; S.grup.position.set(S.asal.x + cos(S.h) * g, S.asal.y, S.asal.z - sin(S.h) * g);
      for (const p of S.orang) {
        p.object.visible = ada(p); if (!p.object.visible) continue; const x0 = p.x, z0 = p.z;
        if (p.pergi) { p.x += sin(p.arah) * p.laju * dt; p.z += cos(p.arah) * p.laju * dt; p.y = tinggi(p.x, p.z); if ((p.sisa = (p.sisa ?? 7) - dt) < 0) p.hilang = true; }
        else if (p.state === 'free') { p.laju = laju; if (!laju) { const u = S.bicara && p.sapa || S.bicara && p === utama(), statis = ['dorong', 'gunting'].includes(p.gerak); p.arah = u && !statis && !p.diTata ? atan2(hero.position.x - p.x, hero.position.z - p.z) : p.asli; } }
        // yang diajak bicara memandang pemain; yang lain memandang pekerjaannya atau orang di sebelahnya
        const menunduk = ['pungut', 'gali', 'ukur', 'ketik', 'catur', 'baca', 'ponsel', 'timbang', 'periksa', 'hitung', 'catat'].includes(p.gerak), u = p === utama() && (S.bicara || S.main && S.hasil !== null || jauh < 3 && !menunduk); if (p.pergi) tatap(p, null); else if (u) tatap(p, S.pemain ?? hero); else if (menunduk) { const s = sin(p.heading), c = cos(p.heading), d = ['pungut', 'gali', 'ukur'].includes(p.gerak) ? [.7, .1] : [.5, .95]; tatap(p, (p.titik ??= V()).set(p.x + s * d[0], p.y + d[1] * p.tinggiBadan, p.z + c * d[0])); } else tatap(p, S.orang.find((q) => q.n === p.lihatKe) ?? (sin(p.t * .45 + p.n * 2) > .2 ? hadir().find((q) => q !== p && hypot(q.x - p.x, q.z - p.z) < 3) ?? null : null));
        if (g) { p.x = x0 + cos(S.h) * g; p.z = z0 - sin(S.h) * g; } hidupkan(p, dt); if (g) { p.x = x0; p.z = z0; }
      }
      const p = S.pemain; if (p) { const t = p.tujuan; if (t) { const d = hypot(t[0] - p.x, t[1] - p.z), n = min(d, p.laju * dt); if (d > .02) { p.x += (t[0] - p.x) / d * n; p.z += (t[1] - p.z) / d * n; } if (d - n < .05) { p.laju = 0; p.arah = t[2]; p.tujuan = null; } p.y = tinggi(p.x, p.z); } const u = utama(); tatap(p, u ?? null); hidupkan(p, dt); }
    },
    kalimatAkhir: (teks) => pecahKalimat(teks).at(-1),
  };
}
