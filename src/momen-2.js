import * as THREE from 'three';
import { FONT } from './bahan.js';
import { alatBentuk, lukisBaris } from './momen.js';

// Sepuluh momen viral lanjutan. Bentuknya sama dengan di momen.js, ditambah syarat(s): kapan boleh muncul,
// dekat: boleh muncul di samping pemain, dan butuh: karakter ringan yang harus sudah terunduh.
const BERDIRI = 8, MEMOTRET = 9, DUDUK = 10;
export const MOMEN_LANJUTAN = [
  { id: 'sound', nama: 'Hajatan bersuara besar', langka: 'biasa', luas: 2.5, tempat: 'Jalan Melati', jam: [19, 23], siapa: 'warga', takarir: 'Gentengnya ikut joget.', foto: [.5, 1.35, 7.4, .1, 2.35, 0, 48],
    orang: [[0, -1.9, .5, 1.3, 2], [3, -1.05, -.3, 1.7, 6], [2, 1.5, -.6, 1.5, 3], ['ucup', .75, .2, 1.9, 7]], buka: 'Pengeras suara ditumpuk setinggi rumah. Genteng tetangga sudah lepas. Ayamnya juga.', bangun: sound, pilih: [
      { t: 'Joget', akibat: { lelah: 10, nama: 1, menit: 20 }, jawab: 'TARIK! (satu gang ikut, termasuk yang tadi mau protes)', sebut: 'Kamu joget di depan pengeras suara. Ada videonya. Ada tiga sudut.' },
      { t: 'Minta dikecilkan', akibat: { menit: 5 }, jawab: 'Apa? Apa? APA?' }] },
  { id: 'odong', nama: 'Disalip odong-odong', langka: 'biasa', luas: 3, tempat: 'Jalan Raya', jam: [15, 18], siapa: 'warga', takarir: 'Kalah cepat dari odong-odong.', foto: [.5, 1.6, 7.4, .05, 1.2, .9, 53],
    orang: [], buka: 'Odong-odong lewat, penuh anak kecil. Semuanya menatapmu. Tidak ada yang berkedip.', bangun: odong, pilih: [
      { t: 'Kejar', akibat: { lelah: 8, menit: 3 }, jawab: '(anak-anaknya melambai, makin kecil, makin kecil)', sebut: 'Kamu kalah balapan dengan kereta yang tidak punya rel.' },
      { t: 'Beri jalan', akibat: { menit: 1 }, jawab: '(sopirnya mengklakson satu lagu penuh sebagai ucapan terima kasih)' }] },
  { id: 'manusia_silver', nama: 'Rapat manusia patung', langka: 'biasa', luas: 1.6, tempat: 'terminal', jam: [10, 18], siapa: 'warga', takarir: 'Istirahatnya juga diam.', foto: [.7, 1.8, 5.1, .2, .85, 0, 55],
    orang: [], buka: 'Lima manusia patung duduk melingkar. Kopinya masih penuh. Tidak ada yang bergerak.', bangun: silver, pilih: [
      { t: 'Duduk diam juga', akibat: { menit: 15, uang: 5 }, jawab: '(seseorang menaruh lima ribu di depanmu, lalu memotret)', sebut: 'Kamu dibayar untuk diam. Itu sudah lebih baik dari beberapa kantor.' },
      { t: 'Sapa mereka', akibat: { menit: 2 }, jawab: '(satu orang berkedip, empat yang lain kecewa)' }] },
  { id: 'gerobak', nama: 'Pengejaran paling lambat', langka: 'langka', luas: 3, tempat: 'Jalan Raya', jam: [9, 16], siapa: 'warga', takarir: 'Belum bayar. Masih lari.', foto: [-.2, 1.7, 7.4, -.45, 1.15, .5, 56],
    orang: [['cepat', 0, Math.PI / 2, .3, 2], ['hansip', -2.95, Math.PI / 2, .3, 6], [0, .75, 1.35, 1.35, 3], [3, -.5, 1.4, 1.5, 7]], buka: 'Petugas mengejar tukang bakso. Dua-duanya mendorong gerobak. Pembelinya ikut lari membawa mangkuk.', bangun: kejarGerobak, pilih: [
      { t: 'Ikut lari, sekalian pesan', akibat: { uang: -12, makan: 35, lelah: 6, menit: 15 }, jawab: 'Pedas enggak? Kuahnya jangan tumpah, tikungan!', sebut: 'Kamu makan bakso dengan kecepatan empat kilometer per jam.' },
      { t: 'Tunjuk arah yang salah', akibat: { nama: 1, menit: 3 }, jawab: '(petugasnya belok kiri dengan gerobaknya, butuh dua menit) Makasih, Bang!', sebut: 'Seorang tukang bakso menyebut namamu di pangkalan.' }] },
  { id: 'baliho', nama: 'Baliho roboh', langka: 'langka', luas: 2.8, tempat: 'Jalan Raya', jam: [12, 18], siapa: 'warga', takarir: 'Mereka benar-benar hadir.', foto: [.7, 1.7, 7.2, 0, 1.3, 0, 52],
    orang: [[2, -1.75, 2.6, 1.3, BERDIRI], [0, 1.75, -2.5, 1.5, MEMOTRET]], buka: 'Baliho bibir tersenyum roboh menimpa pos polisi. Posnya kosong, seperti biasa. Tulisannya masih terbaca.', bangun: baliho, pilih: [
      { t: 'Bantu angkat', akibat: { lelah: 12, nama: 1, menit: 15 }, jawab: 'Satu, dua, tiga! (balihonya berdiri, senyumnya miring) Nah. Begitu lebih jujur.', sebut: 'Senyum di baliho Jalan Raya sekarang miring.' },
      { t: 'Berteduh di bawahnya', akibat: { menit: 10 }, jawab: 'Adem, ya. Baru sekali ini baliho itu ada gunanya.' }] },
  { id: 'polisi_tidur_tinggi', nama: 'Polisi tidur kebangetan', langka: 'langka', luas: 2.4, tempat: 'Jalan Tikus', jam: [8, 18], siapa: 'warga', takarir: 'Polisi tidurnya sudah berdiri.', foto: [.4, 1.35, 6.7, .1, 1.15, .9, 52],
    orang: [['ucup', -1.75, .9, 1.7, BERDIRI], ['ucup', 1.85, -.8, 1.5, BERDIRI], [2, 2.3, -.7, .4, MEMOTRET]], buka: 'Sebuah motor tersangkut di puncak polisi tidur. Dua rodanya berputar di udara.', bangun: polisiTidur, pilih: [
      { t: 'Panggil anak-anak, dorong bareng', akibat: { uang: -5, nama: 1, menit: 10 }, jawab: 'Satu, dua… lima ribu dulu, Bang. Tiga!', sebut: 'Ucup sekarang punya usaha dorong motor. Kamu modal pertamanya.' },
      { t: 'Goyang sendiri', akibat: { lelah: 10, menit: 10 }, jawab: 'Kiri sedikit, Bang! (tidak ada yang turun tangan, semuanya turun saran)' }] },
  { id: 'ruang_tamu', nama: 'Mancing di ruang tamu', langka: 'langka', luas: 2, tempat: 'kali', jam: [7, 18], syarat: (s) => s.hari >= 13, siapa: 'warga', takarir: 'Rumah tepi air, tanpa uang muka.', foto: [-.5, 1.8, 6.3, -.3, .85, 0, 57],
    orang: [], buka: 'Airnya belum surut. Seorang bapak memindahkan sofanya ke luar, lalu memancing di depan televisi. Papannya dia tulis sendiri.', bangun: ruangTamu, pilih: [
      { t: 'Ikut mancing', akibat: { menit: 40, makan: 25 }, jawab: 'Dapat! Lele. Kemarin sandal saya, dua-duanya. Bakar di sini saja, gasnya mengapung tapi masih isi.' },
      { t: 'Bantu angkat barang', akibat: { lelah: 15, nama: 1, menit: 30 }, jawab: 'Taruh di atas lemari. Yang di atas lemari taruh di atas genteng. Kita sudah hafal urutannya.', sebut: 'Televisi seorang bapak selamat karena kamu.' }] },
  { id: 'poster_diri', nama: 'Poster salah orang', langka: 'langka', tempat: 'halte', jam: [6, 21], syarat: (s) => s.ditangkap > 0 || s.jejakKotor >= 3, siapa: 'polisi', takarir: 'Katanya mirip. Mirip siapa?', foto: [.25, 1.6, 3.1, .12, 1.5, 0, 46],
    orang: [], pahlawan: { di: [.78, .35, .12], pose: null }, buka: 'Di halte ada posternya kamu. Gambarnya mirip ibu-ibu berkumis.', bangun: posterDiri, pilih: [
      { t: 'Berpose di sebelahnya', akibat: { menit: 3 }, jawab: 'Permisi, Mas, jangan menghalangi posternya. Orangnya masih kami cari.' },
      { t: 'Koreksi gambarnya', akibat: { level: 2, kejar: true }, jawab: 'Terima kasih masukannya. Hidungnya lebih… (melihat poster, melihat kamu, melihat poster) Heh!' }] },
  { id: 'parkir_gaib', nama: 'Tukang parkir di kamarmu', langka: 'gaib', titik: [-2.45, -26.4, -.55], dekat: true, tempat: 'kamar', jam: [6, 8], syarat: (s) => s.hari >= 3 && s.rumah.id === 1, siapa: 'warga', takarir: 'Saya cuma parkir badan, Bang.', foto: [-.5, 1.6, 1.75, .06, 1.2, 0, 66],
    orang: [['gino', 0, .15, 0, BERDIRI]], buka: 'Kamu bangun. Di samping kasur berdiri tukang parkir. Dia meniup peluit. Pintunya masih terkunci dari dalam.', bangun: parkirGaib, pilih: [
      { t: 'Bayar dua ribu', akibat: { uang: -2 }, jawab: 'Hati-hati, Bang. Kiri kosong. (dia hilang, peluitnya masih terdengar)', sebut: 'Kasurmu sekarang resmi parkir.' },
      { t: 'Pura-pura tidur', akibat: { lelah: 6 }, jawab: 'Ya sudah. Besok saya ke sini lagi, sama teman. (menulis sesuatu di keningmu)', sebut: 'Di keningmu ada nomor karcis.' }] },
  { id: 'kunti_ojek', nama: 'Ulasan dari Mbak Putih', langka: 'gaib', luas: 2, tempat: 'Jalan Raya', jam: [21, 24], butuh: 'kunti', syarat: (s) => s.hari >= 2, siapa: 'putih', takarir: 'Yang pucat siapa, Mbak?', foto: [.3, 1.6, 5.2, .3, 1.35, .4, 53],
    orang: [], buka: 'Seorang pengemudi ojek berhenti di pinggir jalan. Penumpangnya sedang mengetik ulasan. Rambutnya sampai ke rantai.', bangun: kuntiOjek, pilih: [
      { t: 'Baca ulasannya', akibat: { menit: 2 }, jawab: 'Bintang lima. Abangnya pucat, tapi sopan. Dari tadi berdoa terus, saya jadi ikut tenang.', sebut: 'Ada penumpang yang memberi bintang lima dari alamat makam.' },
      { t: 'Bilang ke abangnya', akibat: { nama: 1, menit: 2 }, jawab: 'Sst. Jangan. Nanti dia turunkan saya di sini. Tarifnya sudah pas.' }] },
];

const bibir = (g, x, y, r) => { g.fillStyle = '#d7263d'; g.beginPath(); g.moveTo(x - r, y - r * .22); g.quadraticCurveTo(x, y + r * .95, x + r, y - r * .22); g.quadraticCurveTo(x, y + r * .3, x - r, y - r * .22); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - r * .72, y + r * .02); g.quadraticCurveTo(x, y + r * .62, x + r * .72, y + r * .02); g.quadraticCurveTo(x, y + r * .34, x - r * .72, y + r * .02); g.fill(); };
function sound(a) {
  const hitam = '#17181c'; for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) { const x = -1.12 + k * 1.12, y = .48 + r * .96; a.kotak(hitam, x, y, -.35, 1.08, .92, .8); const besar = (r + k) % 2; a.tabung('#3b3d45', x, y - (besar ? 0 : .12), .06, besar ? .38 : .27, .04, [Math.PI / 2, 0, 0]); a.tabung('#0c0d10', x, y - (besar ? 0 : .12), .085, besar ? .3 : .2, .03, [Math.PI / 2, 0, 0]); a.bola('#c9ccce', x, y - (besar ? 0 : .12), .1, .09, .09, .04); if (!besar) a.kotak(a.cat('#ffc914', { emissive: '#ffc914', emissiveIntensity: .5 }), x, y + .3, .06, .7, .1, .03); }
  a.papan(3.2, .62, 0, 4.2, -.1, 0, lukisBaris('#a81d30', [['CEK, SATU, DUA', .72, '#ffe9b0']]), .8); a.kotak('#1b1b2a', 0, 4.2, -.14, 3.26, .68, .05);
  for (const [i, w] of ['#ff4a7a', '#4ad0ff', '#ffc914', '#7bff6a'].entries()) a.bola(a.cat(w, { emissive: w, emissiveIntensity: 1.3 }), -1.5 + i, 4.62, 0, .09);
  for (const [x, y, z, r] of [[-2.15, 3.2, .2, .5], [-2.5, 3.9, -.2, 1.1], [-1.95, 4.5, .1, -.4], [2.2, 3.5, .1, .8], [2.55, 4.3, -.1, -.7], [2.05, 2.6, .4, .2]]) a.kotak('#b5563a', x, y, z, .36, .05, .26, [r, r * .7, r]);
  // ayam, melayang dan tidak setuju
  const g = new THREE.Group(); g.position.set(1.95, 3.05, .75); g.rotation.set(.2, -.5, .35); g.scale.setScalar(1.25); a.grup.add(g); const b = alatBentuk(g, {}), p = b.cat('#f7f3ea', { emissive: '#f7f3ea', emissiveIntensity: .25 }); b.bola(p, 0, 0, 0, .22, .17, .15); b.bola(p, .2, .2, 0, .09, .1, .085); b.tabung(p, .15, .1, 0, .07, .2, [0, 0, -.5]); b.bola('#c9302c', .2, .32, 0, .06, .05, .02); b.bola('#c9302c', .28, .13, 0, .02, .04, .02); b.tabung('#e8a33a', .31, .2, 0, .001, .09, [0, 0, -Math.PI / 2], .001).geometry = new THREE.ConeGeometry(30, 1, 8);
  for (const e of [-1, 1]) { b.bola(p, -.03, .1, e * .24, .16, .03, .17, [e * -.7, 0, 0]); b.bola('#17181c', .24, .23, e * .075, .02); b.tabung('#e8a33a', 0, -.22, e * .06, .012, .16); } for (let i = 0; i < 3; i++) b.bola(p, -.24, .08 + i * .06, 0, .12, .03, .04, [0, 0, -.5 - i * .3]);
}
function odong(a) {
  const Z = .9, U = a.cetakan.ucup, kecil = (x, z, ry, k = BERDIRI) => a.orang(a.cetakan.jalan[U][k], x, .12, z, ry); a.model('motor-matic', 1.75, 0, Z, Math.PI / 2); a.orang(a.cetakan.sopir[2], 1.75, 0, Z, Math.PI / 2);
  a.kotak('#e85a8a', -.75, .42, Z, 2.7, .12, 1.25); for (const [e, w] of [[-.6, '#ffc914'], [.6, '#4ab0e8']]) { a.kotak(w, -.75, .7, Z + e, 2.7, .46, .06); for (let i = 0; i < 5; i++) a.bola(i % 2 ? '#ffffff' : '#c9302c', -1.85 + i * .55, .7, Z + e + Math.sign(e) * .03, .13, .13, .03); }
  for (const x of [-2.05, .55]) for (const e of [-.58, .58]) a.tabung('#ffffff', x, 1.2, Z + e, .03, 1.5); for (let i = 0; i < 9; i++) a.kotak(['#c9302c', '#ffffff', '#ffc914'][i % 3], -1.99 + i * .31, 2.0, Z, .32, .07, 1.5); for (let i = 0; i < 10; i++) a.bola(a.cat(['#ff4a7a', '#4ad0ff', '#ffc914'][i % 3], { emissive: ['#ff4a7a', '#4ad0ff', '#ffc914'][i % 3], emissiveIntensity: .8 }), -2.05 + i * .29, 1.92, Z + .76, .05);
  for (const x of [-1.6, .1]) for (const e of [-.62, .62]) a.tabung('#22242a', x, .24, Z + e, .24, .1, [Math.PI / 2, 0, 0]); a.kotak('#4b4f52', .85, .4, Z, .6, .06, .08);
  for (let i = 0; i < 4; i++) kecil(-1.75 + i * .62, Z + .28, .12 - i * .06); for (let i = 0; i < 3; i++) kecil(-1.4 + i * .62, Z - .25, .2 - i * .1);
  a.papan(2.2, .36, -.75, 2.3, Z + .5, 0, lukisBaris('#1762a8', [['KERETA MASA DEPAN', .7, '#ffc914']]), .3); a.kotak('#1b1b2a', -.75, 2.3, Z + .47, 2.26, .42, .04);
}
function silver(a) {
  const perak = a.cat('#c4c9ce', { metalness: .75, roughness: .32 }), r = .92; a.tabung('#8a5a34', 0, .6, 0, .42, .04); a.tabung('#6f6a62', 0, .3, 0, .05, .6);
  for (let i = 0; i < 5; i++) { const t = Math.PI * (.5 + (i + .5) * 2 / 5), x = Math.cos(t) * r, z = Math.sin(t) * r, o = a.orang(a.cetakan.jalan[[0, 3, 2, 3, 0][i]][DUDUK], x * 1.35, 0, z * 1.35, Math.atan2(-x, -z)); o.material = perak; a.tabung('#c9302c', x * 1.35, .22, z * 1.35, .17, .44); a.tabung('#f4efe2', x * .28, .67, z * .28, .045, .09); a.tabung('#3b2314', x * .28, .716, z * .28, .038, .004); }
  a.kotak('#8a6240', 1.25, .45, .75, .04, .9, .04, [0, 0, .06]); a.papan(.9, .5, 1.25, .95, .78, -.15, lukisBaris('#fffdf4', [['SEDANG', .34, '#1b1b2a'], ['ISTIRAHAT', .4, '#a81d30']])); a.kotak('#c9302c', -1.25, .1, .95, .3, .2, .3); a.papan(.28, .14, -1.25, .12, 1.105, 0, lukisBaris('#ffffff', [['SEIKHLASNYA', .5, '#1b1b2a']]));
}
function kejarGerobak(a) {
  a.model('bakso_cart_printed', 1.15, 0, .3, 0); const x = -1.75, z = .3; a.kotak('#5a6b34', x, .6, z, 1.3, .7, .7); a.kotak('#d9dbdc', x, .97, z, 1.36, .05, .76); for (const e of [-.42, .42]) a.tabung('#22242a', x + e, .22, z + .38, .22, .06, [Math.PI / 2, 0, 0]); for (const e of [-.55, .55]) a.kotak('#8a6240', x + e, 1.4, z, .04, .85, .04); a.papan(1.24, .42, x, .62, z + .36, 0, lukisBaris('#f7f7f2', [['PENERTIBAN', .5, '#1b1b2a'], ['mohon jangan terlalu cepat', .26, '#1b1b2a']]));
  a.papan(1.9, .6, x + .05, 2.05, z, 0, lukisBaris('#a81d30', [['DILARANG BERJUALAN', .42, '#ffffff'], ['SAMBIL DIKEJAR', .42, '#ffc914']]), .15); a.kotak('#1b1b2a', x + .05, 2.05, z - .03, 1.96, .66, .04); a.bola(a.cat('#ff3a2a', { emissive: '#ff3a2a', emissiveIntensity: 1.2 }), x, 1.05, z, .09);
  for (const [px, pz] of [[1.02, 1.42], [-.22, 1.56]]) { a.bola('#f4f7f8', px, 1.12, pz, .12, .07, .12); a.bola('#a8713c', px, 1.17, pz, .05); a.bola('#a8713c', px + .05, 1.18, pz + .02, .04); } for (const [px, py] of [[.55, 1.3], [.4, 1.5], [-.7, 1.4]]) a.bola('#a8713c', px, py, 1.5, .045);
}
function baliho(a) {
  const g = new THREE.Group(); g.rotation.z = -.07; a.grup.add(g); const b = alatBentuk(g, {}); b.kotak('#f4f4f1', 0, .8, -.6, 1.9, 1.6, 1.5); b.kotak('#1d4f86', 0, .35, .16, 1.92, .5, .03); b.kotak('#5f7f8c', -.35, 1.08, .16, .8, .6, .03); b.papan(1.5, .26, 0, .36, .185, 0, lukisBaris('#1d4f86', [['POS POLISI', .7, '#ffffff']])); b.kotak('#22242a', .58, .85, .17, .45, 1.2, .02);
  const lukis = (c, w, h) => { c.fillStyle = '#ffc914'; c.fillRect(0, 0, w, h); bibir(c, w * .24, h * .42, h * .34); c.fillStyle = '#1b1b2a'; c.font = `${h * .2}px ${FONT}`; ['KAMI HADIR', 'UNTUK ANDA'].forEach((t, i) => c.fillText(t, w * .68, h * (.34 + i * .24), w * .56)); c.font = `${h * .08}px ${FONT}`; c.fillText('Grup Senyum Rakyat', w * .68, h * .8, w * .5); };
  const p = new THREE.Group(); p.position.set(0, 1.98, .02); p.rotation.set(-.72, 0, .13); a.grup.add(p); const q = alatBentuk(p, {}); q.papan(4.5, 2, 0, 0, .04, 0, lukis, .15); q.kotak('#5d6f6a', 0, 0, 0, 4.6, 2.1, .06); for (const x of [-1.6, 1.6]) { q.tabung('#8b9094', x, -1.35, -.06, .07, 1.2, [0, 0, x * .12]); a.tabung('#8b9094', x * 1.25, .25, -1.5, .07, .6, [0, 0, -x * .2]); }
  for (const [x, z, r] of [[-1.6, 1, .3], [-1.2, 1.35, 1], [1.5, .9, .5], [.9, 1.4, 2], [.1, 1.3, .1]]) a.kotak('#b7afa2', x, .06, z, .24, .12, .18, [0, r, 0]);
}
function polisiTidur(a) {
  const Z = .9, R = 1.25, dasar = -.42, y = (t) => dasar + Math.cos(t) * R; a.tabung('#3b3d42', 0, dasar, Z, R, 1.7, [Math.PI / 2, 0, 0]); for (let i = -3; i <= 3; i++) if (i % 2) { const t = i * .3; a.kotak('#ffc914', Math.sin(t) * R, y(t), Z, .2, .02, 1.72, [0, 0, -t]); }
  a.model('motor-matic', 0, R + dasar - .2, Z, Math.PI / 2); a.orang(a.cetakan.sopir[2], 0, R + dasar - .2, Z, Math.PI / 2);
  a.tabung('#8b9094', -1.35, 1.1, -.35, .035, 2.2); a.papan(1.25, .8, -1.35, 2.05, -.3, .1, lukisBaris('#ffc914', [['HATI-HATI', .32, '#1b1b2a'], ['ADA ANAK KECIL', .24, '#1b1b2a'], ['dan polisi besar', .18, '#a81d30']]), .1);
}
function ruangTamu(a) {
  const air = a.kotak(a.cat('#6b5530', { roughness: .2, transparent: true, opacity: .93 }), 0, .1, 0, 4.4, .2, 2.7); air.castShadow = false; for (let i = 0; i < 9; i++) for (const z of [-1.38, 1.38]) a.bola(i % 2 ? '#d9d0b8' : '#cfc4a6', -2.1 + i * .53, .12, z, .3, .14, .17); for (const x of [-2.25, 2.25]) for (let i = 0; i < 4; i++) a.bola('#d4caaf', x, .12, -1 + i * .66, .17, .14, .34);
  const s = '#a8323c'; a.kotak(s, -.75, .36, -.55, 1.7, .3, .75); a.kotak(s, -.75, .72, -.95, 1.7, .6, .2); for (const e of [-.9, .9]) a.kotak(s, -.75 + e, .5, -.55, .2, .5, .8); a.orang(a.cetakan.jalan[2][DUDUK], -.75, .04, -.72, .35);
  a.kotak('#8a5a34', 1.35, .4, -.55, .9, .5, .5, [0, -.5, 0]); a.kotak('#1b1b1d', 1.35, .98, -.55, .85, .62, .4, [0, -.5, 0]); a.papan(.72, .5, 1.25, .98, -.36, -.5, lukisBaris('#4a7fb0', [['PERKIRAAN CUACA', .24, '#ffffff'], ['CERAH', .46, '#ffc914']]), 1); for (const e of [-1, 1]) a.tabung('#c9ccce', 1.35 + e * .14, 1.5, -.6, .008, .5, [0, 0, -e * .5]);
  a.tabung('#8a6240', -.12, 1.12, .12, .016, 1.5, [.95, 0, -.75], .016); a.tabung('#f4f4f1', .39, .87, .56, .004, 1.32, [0, 0, 0]); a.bola('#c9302c', .39, .22, .56, .05); a.bola('#4a5a3a', .95, .2, .75, .16, .05, .06, [0, .5, .15]); for (const [x, z, w] of [[1.7, .7, '#4a9fd8'], [1.45, .95, '#4a9fd8']]) a.bola(w, x, .22, z, .13, .03, .06, [0, x * 3, 0]);
  a.tabung('#8a6240', -1.95, .9, .75, .03, 1.7); a.papan(1.05, .62, -1.9, 1.5, .8, .22, lukisBaris('#fffdf4', [['WISATA AIR RT 03', .34, '#1762a8'], ['PARKIR 2.000', .3, '#a81d30']]));
}
function posterDiri(a) {
  a.kotak('#5d6f6a', -.42, 1.45, -.05, 1.16, 1.66, .06); for (const x of [-.92, .08]) a.tabung('#5d6f6a', x, .35, -.05, .03, .7);
  a.papan(1.06, 1.56, -.42, 1.45, 0, 0, (g, w, h) => {
    g.fillStyle = '#fbf6e6'; g.fillRect(0, 0, w, h); g.fillStyle = '#a81d30'; g.font = `${h * .15}px ${FONT}`; g.fillText('DICARI', w / 2, h * .1, w * .85); const x = w / 2, y = h * .45, r = w * .2; g.fillStyle = '#e9e1cb'; g.fillRect(w * .12, h * .2, w * .76, h * .52);
    g.strokeStyle = g.fillStyle = '#2b2622'; g.lineWidth = w * .012; g.beginPath(); g.arc(x, y - r * .4, r * 1.35, Math.PI * .95, Math.PI * .05); g.fill(); for (let i = 0; i < 9; i++) { const t = Math.PI * (1 + i / 8); g.beginPath(); g.arc(x + Math.cos(t) * r * 1.25, y - r * .4 + Math.sin(t) * r * 1.2, r * .36, 0, 7); g.fill(); }
    g.fillStyle = '#f1d9bd'; g.beginPath(); g.ellipse(x, y, r, r * 1.25, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#2b2622'; for (const e of [-1, 1]) { g.beginPath(); g.arc(x + e * r * .4, y - r * .15, r * .1, 0, 7); g.fill(); g.beginPath(); g.moveTo(x + e * r * .18, y - r * .42); g.lineTo(x + e * r * .68, y - r * .52); g.stroke(); g.beginPath(); g.ellipse(x + e * r * .3, y + r * .42, r * .34, r * .13, e * .25, 0, 7); g.fill(); g.fillStyle = '#d7263d'; g.beginPath(); g.arc(x + e * r * 1.02, y + r * .35, r * .12, 0, 7); g.fill(); g.fillStyle = '#2b2622'; }
    g.beginPath(); g.moveTo(x, y - r * .05); g.lineTo(x - r * .12, y + r * .22); g.lineTo(x + r * .08, y + r * .22); g.stroke(); g.fillStyle = '#d7263d'; g.beginPath(); g.ellipse(x, y + r * .75, r * .28, r * .09, 0, 0, 7); g.fill(); g.fillStyle = '#1b1b2a'; g.font = `${h * .085}px ${FONT}`; g.fillText('CIRI: MANUSIA', x, h * .8, w * .85); g.font = `${h * .05}px ${FONT}`; g.fillText('Hadiah: ucapan terima kasih', x, h * .9, w * .85);
  });
}
function parkirGaib(a) {
  const o = a.cat('#ff6a1a', { emissive: '#ff6a1a', emissiveIntensity: .05 }), k = a.cat('#e8f06a', { emissive: '#e8f06a', emissiveIntensity: .6 }); a.bola(o, 0, 1.2, .015, .245, .29, .185); for (const y of [1.08, 1.27]) a.tabung(k, 0, y, .015, y > 1.2 ? .243 : .232, .035, [0, 0, 0], y > 1.2 ? .186 : .178); a.tabung('#c9ccce', 0, 1.535, .235, .016, .06, [Math.PI / 2, 0, 0]); a.bola('#c9ccce', 0, 1.53, .26, .02);
  a.papan(.56, .3, .4, 1.42, .32, -.12, lukisBaris('#1762a8', [['PARKIR', .48, '#ffffff'], ['TERUS, TERUS, OP', .34, '#ffc914']]), .35);
}
function kuntiOjek(a) {
  const g = new THREE.Group(); g.position.set(0, 0, .8); g.rotation.y = Math.PI / 2 - .35; a.grup.add(g); const b = alatBentuk(g, a); for (const { geometry, material } of a.props['motor-matic']) { const m = new THREE.Mesh(geometry, material); m.castShadow = true; g.add(m); } b.orang(a.cetakan.ojol[0], 0, 0, 0, 0); g.add(a.cetakan.kunti());
  a.kotak('#22242a', 1.25, 1.75, -.5, 1.42, 1.92, .1); a.tabung('#4b4f52', 1.25, .4, -.55, .05, .8); a.papan(1.3, 1.8, 1.25, 1.75, -.44, 0, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8541e'; c.fillRect(0, 0, w, h * .13); c.fillStyle = '#ffffff'; c.font = `${h * .07}px ${FONT}`; c.fillText('ULASAN PENUMPANG', w / 2, h * .068, w * .9); c.fillStyle = '#dfe3e8'; c.beginPath(); c.arc(w / 2, h * .3, h * .11, 0, 7); c.fill(); c.fillStyle = '#17181c'; c.beginPath(); c.ellipse(w / 2, h * .32, h * .055, h * .1, 0, 0, 7); c.fill();
    c.fillStyle = '#f2b01e'; for (let i = 0; i < 5; i++) { c.beginPath(); for (let k = 0; k < 10; k++) { const t = -Math.PI / 2 + k * Math.PI / 5, r = h * (k % 2 ? .02 : .046); c.lineTo(w / 2 + (i - 2) * h * .105 + Math.cos(t) * r, h * .5 + Math.sin(t) * r); } c.fill(); } c.fillStyle = '#1b1b2a'; c.font = `${h * .1}px ${FONT}`; ['ABANGNYA', 'PUCAT,', 'TAPI SOPAN'].forEach((t, i) => c.fillText(t, w / 2, h * (.63 + i * .11), w * .88)); }, 1);
}
