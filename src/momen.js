import * as THREE from 'three';
import { FONT, makeCanvas, texture } from './bahan.js';
import { MOMEN_LANJUTAN } from './momen-2.js';

/**
 * Momen viral: kejadian yang lucu dalam satu gambar. Bentuknya sama dengan kejadian acak di kejadian.js, ditambah
 * langka: biasa | langka | gaib, takarir: tulisan di kartu, foto: letak kamera [x, y, z, ke x, ke y, ke z, bidang pandang],
 * bangun(alat): membuat bendanya. Semua letak setempat: +x ke kanan sepanjang trotoar, +z ke arah jalan.
 * orang: [rupa, x, arah hadap, z, gaya]. pahlawan: { di: [x, z, h], pose, bawa } kalau pemain ikut di gambar.
 */
export const MOMEN = [
  { id: 'resmi_lubang', nama: 'Peresmian lubang', langka: 'biasa', luas: 3, tempat: 'Jalan Raya', jam: [8, 11], siapa: 'pejabat', takarir: 'Hadir di peresmian lubang. Nasinya enak.', foto: [.5, 2.3, 7.2, .15, 1.42, .6, 44],
    orang: [['heru', -.95, .15, .8], [2, 0, 0, .8], ['cepat', .95, -.15, .8]], buka: 'Tiga pejabat menggunting pita di depan lubang jalan. Lubangnya diberi karpet.', bangun: resmiLubang, pilih: [
      { t: 'Ikut tepuk tangan', akibat: { makan: 15, menit: 15 }, jawab: 'Terima kasih! Nasi kotaknya di sebelah sana. Satu orang satu. Wartawan dua.', sebut: 'Lubang di Jalan Raya sekarang punya prasasti.' },
      { t: 'Tanya kapan ditambal', akibat: { menit: 5 }, jawab: '(semua menoleh) Itu tahap tiga.' }] },
  { id: 'kambing_helm', nama: 'Kambing pakai helm', langka: 'biasa', luas: 2, tempat: 'Jalan Raya', jam: [7, 17], siapa: 'warga', takarir: 'Yang taat aturan cuma yang di belakang.', foto: [-.35, 1.5, 4.9, -.1, 1.02, .9, 36],
    orang: [], buka: 'Seorang bapak membonceng kambing. Kambingnya pakai helm. Bapaknya tidak.', bangun: kambingHelm, pilih: [
      { t: 'Tegur bapaknya', akibat: { menit: 3 }, jawab: 'Dia yang punya motor.' },
      { t: 'Beri jempol', akibat: { menit: 1 }, jawab: '(kambingnya mengangguk) Tuh, dia bilang terima kasih.', sebut: 'Seekor kambing ingat kamu sopan.' }] },
  { id: 'loker', nama: 'Lowongan di tiang', langka: 'biasa', tempat: 'tiang', titik: [-9.2, 2.86, 0], jam: [6, 20], siapa: 'layar', takarir: 'Harusnya saya kerja sejak umur 8.', foto: [.1, 1.68, 2.35, 0, 1.6, 0, 66],
    orang: [[3, -.85, 1.9, .35, 9], [0, -1.35, 2.1, 1.0, 9], [1, -1.9, 1.8, .4, 9], [0, .95, -1.9, .3, 9], [3, 1.45, -2.2, .95, 9], [1, 2.0, -1.8, .4, 9]], buka: '“Dicari fresh graduate. Pengalaman 15 tahun. Usia maks 23.” Enam pelamar memotretnya.', bangun: loker, pilih: [
      { t: 'Lamar juga', akibat: { menit: 10, lamar: true }, jawab: 'Kamu mengirim lamaran. Balasan otomatisnya datang sebelum lamarannya terkirim.', sebut: 'Balasan lamaranmu: “Maaf, Anda kurang muda.”' },
      { t: 'Sobek', akibat: { menit: 2 }, jawab: 'Di bawahnya ada lowongan yang sama.' }] },
  { id: 'nomor_antre', nama: 'Nomor antrean 4.812', langka: 'biasa', tempat: 'layanan', jam: [8, 14], siapa: 'petugas', takarir: 'Nomor 4.812. Doakan cucu saya.', foto: [-.05, 1.62, 3.5, .12, 1.72, -1, 44],
    orang: [[1, -1.9, 2.9, -.9], [2, -1.3, 3.3, -1.5], [3, 1.75, -2.9, -.9], [0, 1.2, 3.1, -1.6]], pahlawan: { di: [-.15, .75, 0], pose: 'bawa' }, buka: 'Kamu mengambil nomor: 4.812. Di layar, yang dilayani masih nomor 3.', bangun: nomorAntre, pilih: [
      { t: 'Tunggu', akibat: { menit: 120 }, jawab: 'Dua jam berlalu. Sekarang melayani: 3.' },
      { t: 'Jual nomornya', akibat: { uang: 15, jejak: 1 }, jawab: 'Lima belas ribu? Murah. Kemarin nomor 5.200 laku dua puluh.', sebut: 'Seseorang menunggu dengan nomor yang kamu jual.' }] },
  { id: 'kucing_loket', nama: 'Pak Lurah menjaga loket', langka: 'langka', tempat: 'layanan', jam: [8, 14], siapa: 'petugas', takarir: 'Akhirnya ada petugas yang tidak bilang besok.', foto: [1.0, 1.72, .75, .1, 1.78, -2.5, 50],
    orang: [[2, -.62, Math.PI - .25, -1.35], [1, -.75, Math.PI, -.55], [0, -.7, Math.PI, .25], [3, -.8, Math.PI, 1.05]], buka: 'Loket 3 buka. Di balik kacanya duduk kucing oranye. Antreannya rapi sekali.', bangun: kucingLoket, pilih: [
      { t: 'Serahkan berkas', akibat: { menit: 5, baik: 1 }, jawab: 'Dia mencakar pojoknya. Sah, itu capnya. Berikutnya!', sebut: 'Satu berkasmu selesai. Ada bekas cakarannya.' },
      { t: 'Lapor petugas', akibat: { menit: 5 }, jawab: 'Lho, dia pegawai tetap. Saya yang honorer.' }] },
  { id: 'pocong_antre', nama: 'Pocong antre berkas', langka: 'gaib', tempat: 'layanan', jam: [22, 24], siapa: 'pocong', takarir: 'Dia antre sejak masih hidup.', foto: [.35, 1.5, 3.9, .1, 1.62, -.9, 46],
    orang: [[3, -1.15, 1.57, -.95], [1, -1.95, 1.57, -1]], buka: 'Paling depan di antrean berdiri sesuatu yang dibungkus putih. Map cokelatnya digigit.', bangun: pocongAntre, pilih: [
      { t: 'Beri giliranmu', akibat: { nama: 1 }, jawab: '(melompat senang, tiga kali)', sebut: 'Ada yang melompat-lompat gembira di depan loket.' },
      { t: 'Tanya sudah berapa lama', akibat: { menit: 2 }, jawab: 'Sejak saya masih hidup.' }] },
  ...MOMEN_LANJUTAN,
];
export const TINGKAT = { biasa: ['Biasa', '#1762a8', 6], langka: ['Langka', '#a81d30', 3], gaib: ['Gaib', '#1b1b2a', 2] };
export const JUMLAH_MOMEN = MOMEN.length;
export const cariMomen = (id) => MOMEN.find((m) => m.id === id);

// ---- alat bentuk ---------------------------------------------------------------------------------------
const bahan = new Map(), KUBUS = new THREE.BoxGeometry(1, 1, 1), BOLA = new THREE.SphereGeometry(1, 20, 14), TABUNG = new THREE.CylinderGeometry(1, 1, 1, 18);
const cat = (c, isi) => { const k = c + (isi ? JSON.stringify(isi) : ''); if (!bahan.has(k)) bahan.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: .8, ...isi })); return bahan.get(k); };
/** Alat menggambar di dalam satu grup. Ukuran dalam meter. */
let asapHalus = null;
export function alatBentuk(grup, { props, cetakan }) {
  const pasang = (g, m, x, y, z, a, b, c, r = [0, 0, 0]) => { const o = new THREE.Mesh(g, typeof m === 'string' ? cat(m) : m); o.position.set(x, y, z); o.scale.set(a, b, c); o.rotation.set(...r); o.castShadow = o.receiveShadow = true; grup.add(o); return o; };
  return {
    grup, cat, kotak: (w, x, y, z, l, t, d, r) => pasang(KUBUS, w, x, y, z, l, t, d, r), bola: (w, x, y, z, a, b = a, c = a, r) => pasang(BOLA, w, x, y, z, a, b, c, r), tabung: (w, x, y, z, r, t, putar, r2 = r) => pasang(TABUNG, w, x, y, z, r, t, r2, putar),
    /** Papan bertulisan. lukis(g, w, h); menyala: tetap terang waktu malam. */
    papan(l, t, x, y, z, ry, lukis, menyala = 0) { const [c, g] = makeCanvas(Math.round(l * 300), Math.round(t * 300)); g.textAlign = 'center'; g.textBaseline = 'middle'; lukis(g, c.width, c.height); const map = texture(c), m = new THREE.Mesh(new THREE.PlaneGeometry(l, t), new THREE.MeshStandardMaterial({ map, roughness: .85, side: THREE.DoubleSide, ...(menyala ? { emissive: '#ffffff', emissiveMap: map, emissiveIntensity: menyala } : {}) })); m.position.set(x, y, z); m.rotation.y = ry; grup.add(m); return m; },
    model(nama, x, y, z, ry) { for (const { geometry, material } of props[nama]) { const m = new THREE.Mesh(geometry, material); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; grup.add(m); } },
    /** Segumpal asap lembut; adegan-kejadian.js yang menaikkannya. */
    asap(x, y, z, s) { if (!asapHalus) { const [c, g] = makeCanvas(64, 64), r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(92,88,86,.75)'); r.addColorStop(.5, 'rgba(92,88,86,.35)'); r.addColorStop(1, 'rgba(92,88,86,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); asapHalus = new THREE.SpriteMaterial({ map: texture(c), depthWrite: false, transparent: true }); } const o = new THREE.Sprite(asapHalus); o.position.set(x, y, z); o.scale.setScalar(s); o.name = 'asap'; o.raycast = () => {}; grup.add(o); return o; },
    orang(bentuk, x, y, z, ry) { const m = new THREE.Mesh(bentuk, cetakan.kulit ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; grup.add(m); return m; }, cetakan, props,
  };
}
/** Tulisan beberapa baris yang mengisi papan. baris: [teks, bagian tinggi, warna] */
export const lukisBaris = (latar, baris) => (g, w, h) => { g.fillStyle = latar; g.fillRect(0, 0, w, h); const total = baris.reduce((a, b) => a + b[1], 0); let y = (h - total * h) / 2; for (const [t, b, c] of baris) { let s = b * h * .84; g.font = `${s}px ${FONT}`; const l = g.measureText(t).width; if (l > w * .92) { s *= w * .92 / l; g.font = `${s}px ${FONT}`; } g.fillStyle = c; g.fillText(t, w / 2, y + b * h / 2); y += b * h; } };

/** Kucing duduk menghadap +z. */
function kucingDuduk(a, x, y, z, s = 1) {
  if (a.cetakan?.kucing) { const o = a.cetakan.kucing(); o.position.set(x, y, z); o.scale.setScalar(s); a.grup.add(o); return; }
  const f = '#e08a2e', t = '#a8541a', k = '#f7e2c2', b = (w, dx, dy, dz, r1, r2, r3) => a.bola(w, x + dx * s, y + dy * s, z + dz * s, r1 * s, r2 * s, r3 * s);
  b(f, 0, .15, -.03, .13, .17, .13); b(k, 0, .14, .07, .075, .12, .05); b(f, 0, .36, .02, .115, .1, .1); b(k, 0, .325, .1, .05, .036, .035); b('#d9707a', 0, .345, .134, .012, .009, .008);
  for (const e of [-1, 1]) { b('#1b1b1d', e * .043, .375, .106, .019, .023, .012); b('#ffffff', e * .037, .383, .116, .006, .006, .005); b(f, e * .055, .02, .1, .035, .03, .05); const q = a.tabung(f, x + e * .07 * s, y + .46 * s, z + .01 * s, .04 * s, .09 * s, [0, 0, -e * .25]); q.geometry = new THREE.ConeGeometry(1, 1, 8); for (const h of [-.012, .012]) a.kotak('#fff4e0', x + e * .1 * s, y + (.33 + h) * s, z + .1 * s, .09 * s, .003 * s, .003 * s, [0, e * -.3, h * 12]); }
  for (const h of [-.05, 0, .05]) b(t, h, .44, .03, .012, .018, .06);
}
function resmiLubang(a) {
  a.tabung('#1a1613', 0, .012 - .1, 2.75, 1.05, .02, [0, 0, 0], .72); a.tabung('#5a5148', 0, .004 - .1, 2.75, 1.25, .02, [0, 0, 0], .88); a.tabung(a.cat('#6d5c40', { roughness: .15 }), .12, .02 - .1, 2.8, .6, .016, [0, 0, 0], .36); a.kotak('#b3262c', 0, .012, .95, 3.2, .02, 1.05);
  for (const e of [-1.75, 1.75]) { a.tabung('#d9b04a', e, .5, 1.45, .035, 1); a.bola('#d9b04a', e, 1.04, 1.45, .07); } a.kotak('#e0202c', 0, .97, 1.45, 3.5, .09, .012); a.bola('#e0202c', -.32, .97, 1.47, .13, .09, .05, [0, 0, .4]); a.bola('#e0202c', .32, .97, 1.47, .13, .09, .05, [0, 0, -.4]);
  for (const e of [-1, 1]) { a.kotak(a.cat('#e9c14d', { metalness: .6, roughness: .3 }), e * .05, 1.06, 1.5, .035, .5, .02, [0, 0, e * .42]); a.tabung('#c9302c', e * .15, 1.28, 1.5, .055, .03, [Math.PI / 2, 0, 0]); }
  a.kotak('#2d62b8', 0, 3.25, -.1, 6.2, .06, 2.4); for (const x of [-3, 3]) for (const z of [-1.1, .95]) a.tabung('#c9ccce', x, 1.6, z, .035, 3.25); a.kotak('#1b1b2a', 0, 2.68, .9, 5.1, 1.1, .04); a.papan(5, 1, 0, 2.68, .93, 0, lukisBaris('#f7f7f2', [['PERESMIAN LUBANG', .5, '#a81d30'], ['TAHAP II', .4, '#1b1b2a']]));
  a.tabung('#2f8f5b', 2.35, 1.25, .5, .62, .06, [Math.PI / 2, 0, 0], .62); for (let i = 0; i < 16; i++) { const t = i / 16 * Math.PI * 2; a.bola(['#f2c230', '#e85a8a', '#ffffff'][i % 3], 2.35 + Math.cos(t) * .6, 1.25 + Math.sin(t) * .6, .56, .11); } a.papan(.86, .62, 2.35, 1.25, .55, 0, lukisBaris('#ffffff', [['SELAMAT', .34, '#a81d30'], ['ATAS LUBANGNYA', .28, '#1b1b2a']])); for (const e of [-.2, .2]) a.kotak('#8a5a34', 2.35 + e, .35, .42, .04, .75, .04);
  for (const x of [-2.6, -2.05]) { a.kotak('#c9302c', x, .44, -.2, .44, .04, .42); a.kotak('#c9302c', x, .75, -.4, .44, .6, .04); for (const e of [-.18, .18]) for (const f of [-.36, -.02]) a.kotak('#8f1d1a', x + e, .22, f, .04, .44, .04); }
}
function kambingHelm(a) {
  a.model('motor-matic', 0, 0, .9, Math.PI / 2); a.orang(a.cetakan.sopir[2], 0, 0, .9, Math.PI / 2);
  // kambing duduk di boncengan, menghadap ke depan (+x), kepalanya menoleh ke kamera
  const X = -.6, Y = 1.0, Z = .9, p = '#f1ece1', c = '#8a5a34', t = '#d9cbb0'; a.bola(p, X - .04, Y + .02, Z, .3, .21, .17, [0, 0, .85]); a.bola(c, X - .12, Y + .02, Z + .06, .16, .13, .13, [0, 0, .85]); a.tabung(p, X + .13, Y + .3, Z + .01, .085, .3, [0, 0, -.25], .075);
  const k = new THREE.Group(); k.position.set(X + .17, Y + .5, Z + .03); k.rotation.y = -.75; a.grup.add(k); const b = alatBentuk(k, {});       // kepala, moncongnya ke +x
  b.bola(p, 0, 0, 0, .125, .115, .1); b.bola(p, .14, -.045, 0, .13, .068, .062, [0, 0, -.25]); b.bola('#c98f86', .255, -.07, 0, .025, .034, .042); b.kotak('#7a4a3a', .235, -.112, 0, .06, .006, .07, [0, 0, -.2]); for (let i = 0; i < 4; i++) b.kotak(t, .15 + i * .012, -.2 + i * .008, (i % 2 - .5) * .02, .016, .17 - i * .015, .016, [0, 0, .12]);
  for (const e of [-1, 1]) { b.bola('#d9b04a', .075, .015, e * .085, .026, .024, .014); b.kotak('#1b1b1d', .078, .015, e * .099, .034, .009, .004); b.bola(c, -.03, -.035, e * .165, .04, .035, .095, [e * .45, 0, 0]); for (let i = 0; i < 5; i++) b.tabung('#6d6250', -.05 - i * .035, .14 + i * .05 - i * i * .006, e * (.085 + i * .012), .026 - i * .0042, .07, [0, 0, .7 + i * .16]); }
  const h = b.bola(b.cat('#ffc914', { roughness: .25 }), -.01, .035, 0, .165, .16, .15); h.geometry = new THREE.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI * .5); b.kotak('#c99a06', .15, .045, 0, .1, .014, .2, [0, 0, -.12]); for (const e of [-1, 1]) b.kotak('#22242a', .02, -.06, e * .108, .018, .2, .006, [0, 0, .2]);
  for (const e of [-1, 1]) { a.tabung(p, X + .24, Y + .2, Z + e * .13, .038, .36, [0, 0, 1.25]); a.kotak('#2b2622', X + .42, Y + .26, Z + e * .13, .07, .06, .07); a.bola(p, X - .02, Y - .14, Z + e * .13, .17, .085, .07); a.tabung(p, X + .13, Y - .28, Z + e * .17, .034, .26, [0, 0, .15]); a.kotak('#2b2622', X + .15, Y - .42, Z + e * .17, .07, .06, .065); }
}
function loker(a) {
  a.papan(1.02, 1.34, 0, 1.78, .36, 0, (g, w, h) => { lukisBaris('#fffdf4', [['DICARI', .2, '#a81d30'], ['FRESH GRADUATE', .14, '#1b1b2a'], ['PENGALAMAN', .13, '#1b1b2a'], ['15 TAHUN', .19, '#a81d30'], ['USIA MAKS 23', .16, '#1b1b2a']])(g, w, h); g.strokeStyle = '#1b1b2a'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); });
  for (const [x, y] of [[-.44, 2.38], [.44, 2.38], [-.44, 1.18], [.44, 1.18]]) a.kotak('#d9cfa4', x, y, .37, .16, .06, .004, [0, 0, x * y > 0 ? -.6 : .6]);
}
function nomorAntre(a) {
  for (const x of [-1.25, 1.55]) a.tabung('#4b4f52', x, 1.6, -2.7, .05, 3.2); a.kotak('#15161a', .15, 2.55, -2.72, 3.1, 1.5, .12);
  a.papan(2.96, 1.36, .15, 2.55, -2.65, 0, lukisBaris('#15161a', [['SEKARANG MELAYANI', .26, '#ffc914'], ['3', .66, '#ff4a3a']]), .9);
}
const kertas = lukisBaris('#ffffff', [['NOMOR ANTREAN', .22, '#1b1b2a'], ['4.812', .56, '#a81d30'], ['Terima kasih sudah sabar', .13, '#5c5c6b']]);
/** Benda yang dipegang pemain di foto, dipasang di badannya. */
export function bawaan(id, grup) { if (id === 'nomor_antre') { const p = alatBentuk(grup, {}).papan(.52, .36, 0, 1.17, .47, 0, kertas); p.rotation.x = -.12; } }
function loket(a, tulisan, warna, menyala = 0) {
  a.kotak('#1d4f86', 0, .5, -2.45, 2.3, 1, .5); a.kotak('#e9e4d6', 0, 1.03, -2.4, 2.4, .06, .68); a.kotak('#dfe6e8', 0, 1.8, -3.0, 2.3, 1.6, .06); for (const e of [-1.12, 1.12]) a.kotak('#1d4f86', e, 1.75, -2.6, .08, 1.5, .8); a.kotak('#1d4f86', 0, 2.52, -2.6, 2.4, .1, .9);
  a.papan(2.5, .62, 0, 2.86, -2.16, 0, lukisBaris(warna, tulisan), menyala); a.kotak('#1b1b2a', 0, 2.86, -2.2, 2.56, .68, .05);
}
function kucingLoket(a) {
  loket(a, [['LOKET 3', .44, '#ffc914'], ['PELAYANAN TERCEPAT', .36, '#ffffff']], '#1762a8'); kucingDuduk(a, .22, 1.06, -2.5, 1.75);
  const k = a.kotak(new THREE.MeshStandardMaterial({ color: '#dff1f6', transparent: true, opacity: .2, roughness: .05 }), 0, 1.82, -2.16, 2.16, 1.3, .012); k.castShadow = false; a.kotak('#c9ccce', 0, 1.2, -2.15, 2.16, .03, .03); a.kotak('#ffffff', .75, 1.09, -2.25, .3, .02, .22, [0, .3, 0]); a.papan(.42, .16, .75, 1.2, -2.12, 0, lukisBaris('#ffffff', [['PAK LURAH', .7, '#1b1b2a']]));
}
function pocongAntre(a) {
  a.kotak('#1d4f86', 1.75, .5, -1.1, .5, 1, 1.3); a.kotak('#e9e4d6', 1.72, 1.03, -1.1, .62, .06, 1.4); for (const e of [-.6, .6]) a.tabung('#4b4f52', 1.75, 1.7, -1.1 + e, .035, 1.4); a.kotak('#1b1b2a', .1, 2.5, -1.95, 2.5, .66, .05); a.papan(2.4, .58, .1, 2.5, -1.91, 0, lukisBaris('#f7f2df', [['KTP TIDAK BERLAKU', .74, '#a81d30']]), .75); for (const e of [-1.1, 1.3]) a.tabung('#4b4f52', e, 1.6, -1.98, .04, 3.2);
  pocong(a, .1, 0, -.9, .28); const q = a.kotak(a.cat('#a8713c', { emissive: '#a8713c', emissiveIntensity: .25 }), .17, 1.29, -.6, .38, .26, .03, [.12, .28, -.08]); q.castShadow = true;
}
/** Badan terbungkus kain putih dengan ikatan, menghadap ry. */
export function pocong(a, x, y, z, ry) {
  if (a.cetakan?.pocong) { const o = a.cetakan.pocong(); o.position.set(x, y, z); o.rotation.y = ry; a.grup.add(o); return; }
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; a.grup.add(g); const b = alatBentuk(g, {}), k = a.cat('#eeeae0', { emissive: '#8f9bb0', emissiveIntensity: .32 }), ikat = '#a59a84';
  b.tabung(k, 0, .42, 0, .2, .84, [0, 0, 0], .17); b.bola(k, 0, .95, 0, .27, .42, .22); b.bola(k, 0, 1.24, 0, .25, .2, .2); b.bola(k, 0, 1.52, 0, .195, .235, .2); b.bola(k, 0, .06, 0, .2, .12, .17); const m = b.tabung(k, 0, 1.79, 0, .13, .2); m.geometry = new THREE.CylinderGeometry(1, .35, 1, 14); b.bola(k, 0, 1.9, 0, .12, .05, .1);
  for (const [t, r] of [[1.74, .075], [1.36, .175], [.78, .25], [.2, .195]]) b.tabung(ikat, 0, t, 0, r, .035, [0, 0, 0], r * .86);
  b.bola('#5d6a58', 0, 1.52, .085, .135, .17, .125); for (const e of [-1, 1]) { b.bola('#0c0d10', e * .052, 1.56, .19, .037, .044, .022); b.bola(b.cat('#ffffff', { emissive: '#ffffff', emissiveIntensity: .6 }), e * .052, 1.56, .208, .011); } b.bola('#0c0d10', 0, 1.44, .19, .045, .02, .02);
}
