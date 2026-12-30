import * as THREE from 'three';
import { FONT, makeCanvas, smile, texture } from './bahan.js';
import { koperBerdiri } from './panggung.js';
import { pegangPipih, pose } from './people.js';

// Poster ending, 1080 x 1620 (2:3). Latarnya dipotret dari kota gamenya lalu dicetak tiga warna, pemainnya dipotret
// terpisah di studio kecil dengan lampu sewarna, dan judulnya diselipkan di antara keduanya.
// Kalau ada gambar buatan sendiri di folder poster/, gambar itu yang dipakai. Lihat poster/README.md.
export const LEBAR = 1080, TINGGI = 1620;
const M = 56, ISI = LEBAR - M * 2;

/**
 * warna: [gelap, tengah, terang, judul]. judul: baris-baris yang ditarik selebar poster.
 * kota: { di: [x, z], jam, dari, ke, fov } tempat latarnya dipotret; bangunan di sekitar `di` dimuat dulu.
 * studio: { dari, ke, fov } kamera untuk pemain yang berdiri di titik nol, menghadap +z. gaya(alat): menata pemain dan bendanya.
 * turun: gambar buatan sendiri digeser sekian piksel ke bawah supaya judulnya tidak menutupi yang penting.
 * belakang(g, w): bentuk besar di belakang judul. depan(g, w): yang jatuh di depan pemain.
 */
export const POSTER = {
  naik: { warna: ['#063b52', '#f0701a', '#ffd84a', '#fff6d6'], judul: ['Naik satu', 'anak tangga'], turun: 70,
    kota: { di: [0, -9], jam: 6.4, dari: [-.35, .7, -9.5], ke: [-.1, 2.1, -15], fov: 56 }, studio: { dari: [1.5, .9, 6.1], ke: [.05, 1.2, 0], fov: 33 },
    gaya: ({ hero, langkah, koper, tambah }) => { langkah(.34, .5); hero.express('happy'); tambah(tangga()); hero.object.position.y = .5; tambah(koper(), [-.5, .5, -.05], [0, .35, 0]); pose(hero, 'tarik'); },
    belakang: (g, w) => bulat(g, 700, 760, 420, w[2]) },
  utuh: { warna: ['#3a1606', '#d8602a', '#ffd27a', '#fff3d2'], judul: ['Masih', 'lengkap'], turun: 90,
    kota: { di: [0, -9], jam: 17.4, dari: [-.35, .7, -9.5], ke: [-.1, 2.1, -15], fov: 56 }, studio: { dari: [.9, 1.05, 4.6], ke: [0, 1.2, 0], fov: 32 },
    gaya: ({ hero, langkah, koper, tambah }) => { langkah(0, 0); hero.express('happy'); tambah(koper(), [-.6, 0, .05], [0, .35, 0]); },
    belakang(g, w) { bulat(g, 540, 820, 430, w[2]); bulat(g, 540, 820, 300, w[1]); } },
  pas: { warna: ['#12204a', '#1d8f86', '#d9f26b', '#f4ffd0'], judul: ['Pas-pasan'],
    kota: { di: [0, 9], jam: 7, dari: [.4, .9, 5], ke: [0, 2.6, 11], fov: 58 }, studio: { dari: [0, 1.25, 4.5], ke: [0, 1.2, 0], fov: 31 },
    gaya: ({ hero, langkah }) => { langkah(0, 0); hero.express('neutral'); },
    belakang(g, w) { g.fillStyle = w[2]; g.fillRect(0, 610, LEBAR, 190); g.fillRect(0, 900, LEBAR, 190); } },
  berutang: { warna: ['#16063a', '#8a1c8c', '#ff8a5c', '#ffe3cf'], judul: ['Masih', 'berutang'], turun: 125,
    kota: { di: [0, 2], jam: 20, dari: [.25, 1.1, 1.5], ke: [.05, 2.0, -6], fov: 58 }, studio: { dari: [.25, 1.5, 3.7], ke: [0, 1.38, 0], fov: 32 },
    gaya: ({ hero, langkah, tambah, cahaya }) => { langkah(0, 0); hero.express('sad'); pose(hero, 'ponsel'); const hp = ponsel(); hero.object.add(hp); pegangPipih(hero, 'Right', hp); hp.rotateY(Math.PI); cahaya('#ffd9e8', 2.2, [-.25, 1.25, .75]); return () => hp.removeFromParent(); },
    belakang(g) { smile(g, LEBAR / 2, 900, 560); },
    depan(g) { for (const [x, y, r, a, b] of [[40, 1010, -.07, 'Selamat pagi!', 'Kami ikut ke mana pun Anda pergi.'], [600, 1140, .05, '37 panggilan tak terjawab', 'SenyumCash']]) pemberitahuan(g, x, y, r, a, b); } },
  terusir: { warna: ['#040d24', '#1f5688', '#a9dcff', '#ffcf24'], judul: ['Terusir'],
    kota: { di: [0, 2], jam: 18.7, dari: [.5, .7, 7], ke: [-.2, 2.6, -2], fov: 58 }, studio: { dari: [1.1, .95, 5.1], ke: [.02, 1.02, 0], fov: 31 },
    gaya: ({ hero, duduk, koper, tambah }) => { duduk(); hero.express('sad'); tambah(koper(), [.62, 0, .15], [0, .35, 0]); tambah(peti(), [0, 0, -.12]); },
    belakang: (g, w) => gembok(g, 560, 830, w[3]),
    depan(g) { g.strokeStyle = 'rgba(214, 236, 255, .5)'; g.lineCap = 'round'; for (let i = 0; i < 190; i++) { const x = acak(i) * 1300 - 60, y = acak(i + 500) * TINGGI, p = 30 + acak(i + 900) * 90; g.lineWidth = 1 + acak(i + 300) * 2.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x - p * .22, y + p); g.stroke(); } } },
  tangan: { warna: ['#1d0410', '#b50f2a', '#ff9d2e', '#ffe9b8'], judul: ['Tangan', 'kanan'], turun: 130,
    kota: { di: [0, 2], jam: 18.2, dari: [.4, .5, 1.5], ke: [0, 3, -6], fov: 58 }, studio: { dari: [-.5, .6, 3.6], ke: [0, 1.4, 0], fov: 33 },
    gaya: ({ hero, langkah }) => { langkah(0, 0); hero.express('angry'); },
    belakang(g, w) { g.fillStyle = w[2]; g.fillRect(170, 560, 740, 760); g.fillStyle = w[0]; g.fillRect(526, 560, 28, 760); g.fillRect(170, 880, 740, 28); } },
  penguasa: { warna: ['#0b0608', '#7a0c1e', '#e0a21c', '#ffd98a'], judul: ['Penguasa', 'wilayah'], turun: 130,
    kota: { di: [0, 2], jam: 20.5, dari: [.4, .5, 1.5], ke: [0, 3, -6], fov: 58 }, studio: { dari: [.5, .5, 3.7], ke: [0, 1.4, 0], fov: 33 },
    gaya: ({ hero, langkah }) => { langkah(0, 0); hero.express('neutral'); },
    belakang(g, w) { g.fillStyle = w[2]; g.fillRect(0, 700, LEBAR, 14); g.fillRect(0, 1180, LEBAR, 14); for (let i = 0; i < 7; i++) g.fillRect(70 + i * 156, 700, 14, 480); } },
  buronan: { warna: ['#101018', '#c4082f', '#ffc914', '#ffc914'], judul: ['Buronan'],
    kota: { di: [112, 84], jam: 20, dari: [112, 1.2, 79], ke: [112, 2.4, 70], fov: 58 }, studio: { dari: [0, 1.5, 3.3], ke: [0, 1.3, 0], fov: 32 },
    gaya: ({ hero, tangkap }) => { tangkap(); hero.express('surprised'); },
    belakang(g, w) { g.fillStyle = w[2]; g.font = `40px ${FONT}`; g.textAlign = 'left'; for (let i = 0; i < 8; i++) { const y = 480 + i * 110; g.fillRect(0, y, LEBAR, i % 2 ? 4 : 10); if (i % 2 === 0) { g.fillText(`${190 - i * 5}`, M, y - 14); } } } },
  kabur: { warna: ['#14040f', '#e2062f', '#ffc914', '#ffc914'], judul: ['Kaya, dan', 'tidak bisa', 'pulang'],
    kota: { di: [112, 84], jam: 20, dari: [112.4, .9, 90], ke: [112, 3, 84], fov: 58 }, studio: { dari: [1.3, .62, 5.2], ke: [.05, 1.3, 0], fov: 32 },
    gaya: ({ hero, langkah, koper, tambah }) => { langkah(.6, .12, true); hero.express('surprised'); tambah(koper(), [-.62, .16, -.42], [-.5, .5, .12]); for (let i = 0; i < 13; i++) tambah(uang(i), [(acak(i + 7) - .5) * 2.5, .25 + acak(i + 40) * 1.9, -.7 + acak(i + 80) * 1.6], [acak(i) * 6, acak(i + 3) * 6, acak(i + 9) * 6]); },
    belakang: (g, w) => bulat(g, 540, 860, 430, w[1]) },
};
/** Kabur dengan uang curian punya poster sendiri, karena judulnya juga lain. */
export const idPoster = (s) => (s.tanda.kabur ? 'kabur' : s.ending);
export const namaPoster = (id) => { const t = POSTER[id].judul.join(' ').toLowerCase(); return t[0].toUpperCase() + t.slice(1); };

/** Tiga angka di kaki poster. Yang jadi inti endingnya ditulis paling depan. */
export const angkaPoster = (id, uang, utang, nama) => (id === 'berutang' ? [['Utang', utang], ['Uang di tangan', uang], ['Nama baik', nama]] : [['Uang', uang], ['Utang', utang], ['Nama baik', nama]]);

const acak = (i) => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
const bulat = (g, x, y, r, w) => { g.fillStyle = w; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
function gembok(g, x, y, w) {
  g.strokeStyle = w; g.lineWidth = 84; g.beginPath(); g.moveTo(x - 215, y); g.lineTo(x - 215, y - 150); g.arc(x, y - 150, 215, Math.PI, 0); g.lineTo(x + 215, y); g.stroke(); g.fillStyle = w; g.beginPath(); g.roundRect(x - 350, y - 40, 700, 560, 56); g.fill();
}
function pemberitahuan(g, x, y, r, a, b) {
  g.save(); g.translate(x, y); g.rotate(r); g.shadowColor = 'rgba(10, 0, 30, .5)'; g.shadowBlur = 30; g.shadowOffsetY = 12; g.font = '700 25px Figtree, sans-serif'; const l = Math.max(g.measureText(b).width, 330) + 124; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(0, 0, l, 104, 26); g.fill(); g.shadowColor = 'transparent';
  smile(g, 54, 46, 32); g.textAlign = 'left'; g.fillStyle = '#1b1b2a'; g.font = '800 27px Figtree, sans-serif'; g.fillText(a, 100, 46); g.font = '500 24px Figtree, sans-serif'; g.fillText(b, 100, 78); g.restore();
}

// ---- benda di studio -----------------------------------------------------------------------------------
const polos = (warna, isi = {}) => new THREE.MeshStandardMaterial({ color: warna, roughness: .75, ...isi });
function kotak(m, l, t, d, x = 0, y = 0, z = 0) { const k = new THREE.Mesh(new THREE.BoxGeometry(l, t, d), m); k.position.set(x, y, z); return k; }
function tangga() { const g = new THREE.Group(), m = polos('#ffc21a'); for (let i = 0; i < 3; i++) g.add(kotak(m, 7, .25, 9, 0, .375 - i * .25, -4.15 + i * .55)); return g; }
const peti = () => kotak(polos('#8c6236'), .62, .44, .46, 0, .22, 0);
function ponsel() { const g = new THREE.Group(), l = new THREE.Mesh(new THREE.PlaneGeometry(.066, .14), new THREE.MeshBasicMaterial({ color: '#ffe4ee' })); l.position.z = .0052; g.add(kotak(polos('#16181b', { roughness: .3 }), .075, .155, .009), l); return g; }
let gambarUang = null;
function uang(i) {
  if (!gambarUang) { const [c, g] = makeCanvas(256, 112); g.fillStyle = '#e2566a'; g.fillRect(0, 0, 256, 112); g.strokeStyle = '#fbd3d0'; g.lineWidth = 5; g.strokeRect(9, 9, 238, 94); g.fillStyle = '#fbd3d0'; g.beginPath(); g.arc(74, 56, 31, 0, 7); g.fill(); g.font = `36px ${FONT}`; g.fillText('100', 134, 52); g.font = `20px ${FONT}`; g.fillText('RIBU', 134, 80); gambarUang = texture(c, true); }
  const p = new THREE.PlaneGeometry(.3, .131, 8, 1), a = p.attributes.position; for (let k = 0; k < a.count; k++) a.setZ(k, Math.sin(a.getX(k) * 14 + i) * .025); p.computeVertexNormals(); return new THREE.Mesh(p, polos('#ffffff', { map: gambarUang, side: THREE.DoubleSide }));
}

/**
 * Potret pemain sendirian: kembali sebagai canvas dengan latar tembus pandang.
 * Pemainnya dikembalikan ke tempat dan keadaan semula.
 */
export function potretPemain({ renderer, hero, lingkungan, koper, props, id }) {
  const P = POSTER[id], w = P.warna, panggung = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(P.studio.fov, LEBAR / TINGGI, .1, 40), O = hero.object, asal = O.parent, beres = [];
  const semula = { p: hero.position.clone(), h: hero.heading, s: hero.state, y: O.rotation.y, t: O.visible }, sembunyi = O.children.filter((o) => o.visible && !o.isBone && o.material?.transparent && o.geometry?.type === 'PlaneGeometry');
  kamera.position.set(...P.studio.dari); kamera.lookAt(...P.studio.ke); kamera.updateMatrixWorld(); panggung.add(O); O.visible = true; for (const o of sembunyi) o.visible = false;
  hero.state = 'free'; hero.speed = 0; hero.spinLeft = 0; hero.move(0, 0); hero.position.set(0, 0, 0); hero.heading = 0; O.rotation.set(0, 0, 0);
  const cahaya = (warna, kuat, di) => { const l = new THREE.DirectionalLight(warna, kuat); l.position.set(...di); if (di[2] > 0) l.target.position.set(0, 1.4, 0); panggung.add(l, l.target); return l; };
  const tahan = (arah) => { hero.position.set(0, 0, 0); hero.heading = arah; O.position.set(0, 0, 0); O.rotation.y = arah; };
  const alat = { hero, cahaya,
    /** Berdiri, atau sedang melangkah pada bagian `fase` dari satu langkah. */
    langkah(arah, fase, lari = false) { hero.heading = arah; for (let i = 0; i < 30; i++) { hero.move(fase ? Math.sin(arah) : 0, fase ? Math.cos(arah) : 0, lari); hero.update(.05); } for (let i = 0; fase && i < 60 && Math.abs(((hero.phase % 1) + 1) % 1 - fase) > .03; i++) { hero.move(Math.sin(arah), Math.cos(arah), lari); hero.update(.02); } hero.move(0, 0); tahan(arah); },
    duduk() { hero.sit({ position: new THREE.Vector3(), heading: .15 }); for (let i = 0; i < 160 && hero.state !== 'sitting'; i++) hero.update(.05); for (let i = 0; i < 10; i++) hero.update(.05); O.position.copy(hero.position); O.rotation.y = hero.heading; },
    tangkap() { hero.handsUp(true); for (let i = 0; i < 40; i++) hero.update(.05); tahan(0); beres.push(() => hero.handsUp(false)); },
    koper: () => (koper ? koper.clone() : koperBerdiri(props)),
    tambah(o, di, putar) { if (di) o.position.set(...di); if (putar) o.rotation.set(putar[0], putar[1], putar[2], 'YXZ'); o.visible = true; panggung.add(o); return o; } };
  const lepas = P.gaya(alat); if (lepas) beres.push(lepas); hero.express(hero.expression, 1);
  panggung.environment = lingkungan; panggung.environmentIntensity = .5; cahaya('#fff1e0', 2.1, [1.6, 2.6, 3.2]); cahaya(w[2], 7, [-2.6, 2.2, -2.2]); cahaya(w[1], 7, [2.8, 1.6, -2]);
  renderer.setPixelRatio(1); renderer.setSize(LEBAR, TINGGI, false); renderer.setRenderTarget(null); const kanvas = renderer.domElement, ambil = () => { const [c, g] = makeCanvas(LEBAR, TINGGI); g.drawImage(kanvas, 0, 0); return [c, g]; }, terang = renderer.toneMappingExposure;
  panggung.background = new THREE.Color(w[0]); renderer.toneMappingExposure = 1.1; renderer.render(panggung, kamera); const [c, g] = ambil();
  panggung.background = new THREE.Color('#000'); const putih = new THREE.MeshBasicMaterial({ color: '#fff', side: THREE.DoubleSide, toneMapped: false }); panggung.overrideMaterial = putih; renderer.render(panggung, kamera); const [, t] = ambil();
  const a = g.getImageData(0, 0, LEBAR, TINGGI), b = t.getImageData(0, 0, LEBAR, TINGGI).data; for (let i = 3; i < b.length; i += 4) a.data[i] = b[i - 3]; g.putImageData(a, 0, 0);
  renderer.toneMappingExposure = terang; putih.dispose(); for (const f of beres) f(); for (const o of sembunyi) o.visible = true; hero.express(null); O.rotation.set(0, semula.y, 0); O.visible = semula.t; hero.state = 'free'; hero.speed = 0; hero.position.copy(semula.p); hero.heading = semula.h; O.position.copy(semula.p); (asal ?? panggung).add(O);
  return c;
}

// ---- menyusun poster -----------------------------------------------------------------------------------
/** Cetak foto dengan tiga warna: gelap, tengah, terang. */
function cetakWarna(foto, w) {
  const [c, g] = makeCanvas(LEBAR, TINGGI); penuhi(g, foto); const d = g.getImageData(0, 0, LEBAR, TINGGI), a = d.data, tabel = new Uint8ClampedArray(768), [x, y, z] = w.map((q) => new THREE.Color(q)).map((q) => q.getHex(THREE.SRGBColorSpace)).map((h) => [h >> 16, h >> 8 & 255, h & 255]);
  for (let i = 0; i < 256; i++) { const t = Math.min(1, i / 205), [p, q, k] = t < .5 ? [x, y, t * 2] : [y, z, t * 2 - 1]; for (let j = 0; j < 3; j++) tabel[i * 3 + j] = p[j] + (q[j] - p[j]) * k; }
  for (let i = 0; i < a.length; i += 4) { const l = (a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11 | 0) * 3; a[i] = tabel[l]; a[i + 1] = tabel[l + 1]; a[i + 2] = tabel[l + 2]; } g.putImageData(d, 0, 0); return c;
}
function penuhi(g, gambar) { const s = Math.max(LEBAR / gambar.width, TINGGI / gambar.height), l = gambar.width * s, t = gambar.height * s; g.drawImage(gambar, (LEBAR - l) / 2, (TINGGI - t) / 2, l, t); }
/** Bagian atas yang kosong setelah digeser diisi dengan menarik tepi atas gambarnya. */
function pasangGambar(g, gambar, turun) { if (turun) g.drawImage(gambar, 0, 0, gambar.width, 6, 0, 0, LEBAR, turun + 2); g.save(); g.translate(0, turun); penuhi(g, gambar); g.restore(); }
/** Tiap baris judul ditarik selebar poster. Kembali: batas bawahnya. */
function judulBesar(g, baris, y, warna, tinggi = 1) {
  g.fillStyle = warna; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  for (const b of baris) { const t = b.toUpperCase(); g.font = `100px ${FONT}`; const m = g.measureText(t), s = ISI / (m.actualBoundingBoxRight + m.actualBoundingBoxLeft) * 100; g.font = `${s}px ${FONT}`; const n = g.measureText(t); y += n.actualBoundingBoxAscent * tinggi; g.save(); g.translate(M + n.actualBoundingBoxLeft, y); g.scale(1, tinggi); g.fillText(t, 0, 0); g.restore(); y += 26 + (/,/.test(b) ? n.actualBoundingBoxDescent * .5 : 0); }
  return y;
}
const bungkus = (g, teks, lebar) => teks.split(' ').reduce((a, k) => { const n = `${a.at(-1)} ${k}`.trim(); if (g.measureText(n).width <= lebar || !a.at(-1)) a[a.length - 1] = n; else a.push(k); return a; }, ['']);
function butir(g) {
  const [c, h] = makeCanvas(256), d = h.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 34; } h.putImageData(d, 0, 0);
  g.save(); g.globalCompositeOperation = 'overlay'; g.fillStyle = g.createPattern(c, 'repeat'); g.fillRect(0, 0, LEBAR, TINGGI); g.restore();
}

/** @param isi { id, foto, orang, gambar, teks, angka: [[nama, nilai]...], pemeran, teori, laman } gambar: buatan sendiri, menggantikan foto dan orang. */
export function gambarPoster({ id, foto, orang, gambar, teks, angka, pemeran, teori, laman }) {
  const P = POSTER[id], w = P.warna, [c, g] = makeCanvas(LEBAR, TINGGI); g.fillStyle = w[0]; g.fillRect(0, 0, LEBAR, TINGGI);
  if (gambar) pasangGambar(g, gambar, P.turun ?? 0); else { g.drawImage(cetakWarna(foto, w), 0, 0); P.belakang?.(g, w); }
  const atas = g.createLinearGradient(0, 0, 0, 620); atas.addColorStop(0, w[0]); atas.addColorStop(1, `${w[0]}00`); g.fillStyle = atas; g.fillRect(0, 0, LEBAR, 620);
  g.fillStyle = w[3]; g.textBaseline = 'alphabetic'; g.font = `34px ${FONT}`; g.textAlign = 'left'; g.fillText('Disuruh Sabar', M, 84); g.textAlign = 'right'; g.fillText('Season 1 tamat', LEBAR - M, 84);
  judulBesar(g, P.judul, 122, w[3], P.judul.length === 1 ? 1.45 : 1);
  if (!gambar) { g.drawImage(orang, 0, 0); P.depan?.(g, w); }
  g.textAlign = 'left'; g.font = '700 38px Figtree, sans-serif'; const baris = bungkus(g, teks, ISI), y = 1404 - (baris.length - 1) * 50;
  const bawah = g.createLinearGradient(0, y - 330, 0, y + 20); bawah.addColorStop(0, `${w[0]}00`); bawah.addColorStop(.75, `${w[0]}e0`); bawah.addColorStop(1, w[0]); g.fillStyle = bawah; g.fillRect(0, y - 330, LEBAR, TINGGI); g.fillStyle = '#fff'; baris.forEach((b, i) => g.fillText(b, M, y + i * 50));
  const l = ISI / angka.length; angka.forEach(([n, v], i) => { const x = M + i * l; g.fillStyle = w[3]; let q = 58; do g.font = `${q}px ${FONT}`; while (g.measureText(v).width > l - 24 && (q -= 2)); g.fillText(v, x, 1496); g.fillStyle = '#fff'; g.font = '700 26px Figtree, sans-serif'; g.fillText(n, x, 1532); });
  g.fillStyle = 'rgba(255, 255, 255, .78)'; g.font = '500 23px Figtree, sans-serif'; if (teori) { g.fillStyle = w[3]; g.font = '700 25px Figtree, sans-serif'; } g.fillText(teori ?? pemeran, M, 1586); g.fillStyle = 'rgba(255, 255, 255, .78)'; g.font = '500 23px Figtree, sans-serif'; g.textAlign = 'right'; g.fillText(laman, LEBAR - M, 1586); butir(g); return c;
}

/** Gambar buatan sendiri untuk ending ini, atau null. Daftarnya ditulis tools/build.mjs. */
export async function gambarSendiri(id) {
  const nama = (globalThis.POSTER_SENDIRI ?? []).find((n) => n.replace(/\.\w+$/, '') === id); if (!nama) return null;
  const i = new Image(); i.src = `./poster/${nama}`; try { await i.decode(); return i; } catch { return null; }
}
