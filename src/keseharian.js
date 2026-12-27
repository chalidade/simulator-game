import * as THREE from 'three';
import { rp } from './data.js';
import { alatBentuk, lukisBaris } from './momen.js';
import { titikGedung, kursiGedung } from './gedung-data.js';
import { TEMPAT } from './peta.js';

// Kegiatan sehari-hari: orang berangkat kerja, belanja, menongkrong, main bola, dan mengobrol. Tidak ada cerita di sini.

const PAGI = [5.8, 8.8], SORE = [16.3, 19.2], BELANJA = [[5, 11.5]], KERJA = [PAGI, SORE], BUKA_KAFE = [8, 23], BUKA_WARTEG = [6, 22];
/** Tempat bicara di depan kasir atau etalasenya. */
export const KASIR = { kafe: titikGedung('kedai-kopi', .7, -1.4), warteg: titikGedung('warteg', .5, -1.8), toko: titikGedung('minimarket', 3.2, -2) };
const kursi = kursiGedung('kedai-kopi'), meja = kursiGedung('warteg');

/** Orang tambahan di jalan. t: penyaring ruas trotoar di ramai.js; jam: hanya tampak pada jam-jam itu; bawa: yang dijinjing. */
export const PEJALAN = [
  { jumlah: 30, jam: KERJA, bawa: ['ransel', 'map', 'ransel'], t: (t) => t.datar && (t.p > 0 && t.p < 20 || t.p > 80) },
  { jumlah: 26, jam: BELANJA, bawa: ['kresek', 'karung', 'kresek'], t: (t) => (t.datar ? t.p > 0 && t.a < 0 : t.p === -60 && t.a > 0) },
];
/** Orang yang berdiri atau duduk di satu tempat: [x, z, arah, gaya]. gaya 8 berdiri, 9 menatap ponsel, 10 duduk. */
export const BERDIAM = [
  { jam: KERJA, bawa: 'ransel', di: [[31.6, 2.3, 0, 9], [32.7, 1.9, .2, 8], [34.6, 2.4, -.2, 9], [35.7, 2, .1, 9], [37.2, 2.4, 0, 8], [40, 2.2, -.3, 9], [103, 80.6, 0, 9], [105, 81.2, .3, 8], [107.6, 80.9, 0, 9], [109.4, 81.3, -.3, 9]] },
  { jam: [[6.2, 7.4], [11.4, 12.8]], di: [[-111, -54.7, 0, 8], [-112.2, -54.5, .4, 9], [-101.4, -54.6, 0, 8], [-100, -54.8, -.5, 8]] },
  { jam: [[11.3, 13.6], [18.5, 20.5]], di: [3, 5, 8, 10, 1].map((i) => [...meja[i], 10]) },
  { jam: [[17.7, 19.6]], di: [[-24, -60.4, Math.PI, 8], [-26.4, -60.8, Math.PI, 8], [-28.4, -60.2, 2.8, 8], [-22.2, -61, -2.8, 8]] },
  { jam: [BUKA_KAFE], di: [1, 2, 4, 5, 10, 12].map((i) => [...kursi[i], 10]) }, { jam: [[8, 11]], di: [6, 7].map((i) => [...kursi[i], 10]) }, { jam: [[16, 23]], di: [6, 9, 0, 3].map((i) => [...kursi[i], 10]) },
  { jam: [BUKA_KAFE], di: [[...titikGedung('kedai-kopi', 2.3, -1.6), Math.PI / 2, 8]] }, { jam: [BUKA_WARTEG], di: [[...titikGedung('warteg', .9, -3.6), 0, 8]] }, { jam: [[6.5, 21]], di: [[...titikGedung('minimarket', 5.1, -2.7), -Math.PI / 2, 8]] },
];

/** [syarat, kalimat pertama, jawaban]. Syarat: (g, tempat, jam). tempat: kunci TEMPAT terdekat. */
const DI = (id) => (g, t) => t === id, PUKUL = (a, b) => (g, t, j) => j >= a && j < b, HASIL = (id, i) => (g) => g.s.acak.hasil[id] === i;
export const OBROLAN = [
  [DI('pasar'), 'Cabai berapa?', 'Tanya yang lain dulu, biar kagetnya pelan-pelan.'],
  [DI('pasar'), 'Telurnya kok kecil?', 'Harganya yang besar. Telurnya menyesuaikan.'],
  [DI('pasar'), 'Bawa seratus ribu dapat apa?', 'Dapat plastiknya dua.'],
  [DI('halte'), 'Bisnya jam berapa?', 'Tadi. Atau nanti.'],
  [DI('halte'), 'Kerja di mana sekarang?', 'Di jalan. Kantornya cuma tempat istirahat.'],
  [DI('halte'), 'Sudah gajian?', 'Sudah. Kemarin. Habisnya juga kemarin.'],
  [DI('kafe'), 'Kopinya enak?', 'Belum tahu. Belum selesai saya foto.'],
  [DI('kafe'), 'Kita ke sini mau rapat apa?', 'Rapat soal menghemat biaya.'],
  [DI('kafe'), 'Itu harga kopi atau nomor telepon?', 'Yang di bawahnya baru nomor telepon.'],
  [DI('layanan'), 'Berkasnya kurang apa?', 'Kurang satu. Yang satu itu gantian terus.'],
  [DI('layanan'), 'Loketnya buka?', 'Loketnya buka. Orangnya yang tutup.'],
  [DI('sekolah'), 'Katanya sekolah gratis?', 'Gratis. Yang bayar cuma seragam, buku, dan perpisahan.'],
  [DI('puskesmas'), 'Sakit apa?', 'Belum tahu. Antreannya belum sampai ke situ.'],
  [DI('masjid'), 'Anakmu ikut main bola?', 'Ikut. Jadi gawang.'],
  [DI('terminal'), 'Mudik tahun ini?', 'Tiketnya sudah mudik duluan. Naik terus.'],
  [DI('warteg'), 'Lauknya apa?', 'Yang murah atau yang ada ayamnya?'],
  [PUKUL(5, 9), 'Berangkat pagi amat.', 'Yang pagi itu macetnya. Saya mengikuti.'],
  [PUKUL(16, 20), 'Pulang cepat, ya?', 'Dari kemarin.'],
  [PUKUL(19, 24), 'Belum tidur?', 'Sudah. Ini mimpinya kerja.'],
  [null, 'Airmu nyala?', 'Nyala. Tagihannya.'],
  [null, 'Listrik naik lagi.', 'Yang turun cuma sinyalnya.'],
  [null, 'Anakmu sudah kerja?', 'Sudah magang. Tiga kali. Di tempat yang sama.'],
  [null, 'Ada lowongan, katanya.', 'Ada. Bayar seragam dulu.'],
  [null, 'Jalannya baru diaspal, ya?', 'Baru. Besok digali.'],
  [null, 'Arisan jadi?', 'Jadi. Yang dapat Bu Ida lagi.'],
  [(g) => g.s.misi.bukan === 'copet', 'Itu yang di video?', 'Iya. Aslinya larinya lebih cepat.'],
  [(g) => g.s.misi.bukan === 'serah', 'Ternyata bukan dia copetnya.', 'Iya. Videonya sudah saya hapus. Yang kiriman orang belum.'],
  [(g) => g.s.misi.bukan === 'bagi', 'Dompet Bu Wati ketemu?', 'Ketemu. Isinya jalan-jalan dulu.'],
  [(g) => g.s.misi.dodi === 'bebas', 'Katanya anak kamar sembilan dijemput temannya.', 'Dijemput dari mana? Oh. Dari situ.'],
  [(g) => g.s.misi.markas === 'salin', 'Lantai tiga ruko lampunya mati.', 'Katanya pindah. Yang ditinggal cuma spanduk senyumnya.'],
  [(g) => g.s.misi.markas === 'hapus', 'Penagih saya kok hilang?', 'Punya saya juga. Kangen, sih, enggak.'],
  [(g) => g.s.misi.balap === 'bebas', 'Pangkalan depan gang katanya tidak setor lagi.', 'Pantesan Yanto senyum. Biasanya itu tanda bensin habis.'],
  [(g) => ['stnk', 'uang'].includes(g.s.misi.balap), 'Semalam ada yang balapan, ya?', 'Ada. Yang menang yang motornya pinjaman.'],
  [(g) => g.s.misi.markas === 'jual', 'Ada yang menawari saya pinjaman. Tahu nama anak saya.', 'Saya juga. Dari mana mereka dapat, ya?'],
  [(g) => g.s.misi.dodi === 'biar', 'Dodi kok diam saja sekarang?', 'Ada yang tahu kenapa. Orangnya lewat barusan.'],
  [(g) => g.totalUtang() >= 200, 'Anak kamar tiga itu utangnya sudah berapa?', 'Sudah sampai orang bisik-bisik begini.'],
  [(g) => g.s.uang > 1500, 'Anak kamar tiga banyak uang, ya?', 'Iya. Tiba-tiba semua orang jadi saudaranya.'],
  [(g) => g.tingkat() >= 2, 'Kamu lihat orang yang dicari itu?', 'Jangan menoleh.'],
  [(g) => g.s.nama >= 6, 'Itu yang suka menolong orang?', 'Iya. Jangan bilang, nanti dimintai jadi ketua panitia.'],
  [(g) => g.s.nama <= -2, 'Itu orangnya?', 'Itu. Dompetmu mana?'],
  [(g) => g.s.baju.pakai === 'jas', 'Itu siapa? Pakai jas.', 'Kalau bukan orang bank, ya orang yang dikejar bank.'],
  [(g) => g.s.baju.pakai === 'batik', 'Ada hajatan, ya?', 'Belum tahu. Tapi dia sudah siap.'],
  [(g) => g.s.baju.pakai === 'kausbekas', 'Kausnya kok seperti punya saya dulu.', 'Memang punyamu. Kamu jual ke Udin.'],
  [(g) => g.s.usaha.jenis, 'Sekarang dia punya gerobak.', 'Bosnya dia, karyawannya dia. Kalau izin sakit, ke siapa?'],
  [(g) => g.s.usaha.harga === 'kecil', 'Beli di gerobak itu, kok makin kecil?', 'Bukan mengecil. Kita yang makin besar harapannya.'],
  [(g) => g.s.usaha.bon.length > 0, 'Aku masih ada bon di gerobaknya.', 'Besok bayar. Besok kan tiap hari ada.'],
  [(g) => g.s.kantor.kerja, 'Dia sekarang kerja kantoran.', 'Yang bener? Kantornya ada?'],
  [(g) => g.s.kantor.kerja?.sp > 0, 'Katanya dia kena SP.', 'SP satu itu perkenalan. SP dua baru akrab.'],
  [(g) => g.s.kantor.dipecat > 0, 'Pagi-pagi kok masih di sini?', 'Sudah tidak ada yang menunggunya jam delapan.'],
  [(g) => g.bajuKotor(), 'Bau apa ini?', 'Bau orang kerja keras. Tiga hari.'],
  [HASIL('mogok', 0), 'Yang dorong motor sampai SPBU itu dia?', 'Iya. Motornya sampai, orangnya yang mogok.'],
  [HASIL('kucing', 0), 'Pak Lurah sudah ketemu?', 'Sudah. Yang kucing.'],
  [HASIL('matel', 0), 'Ada yang berani minta surat ke penagih.', 'Suratnya ternyata daftar belanja.'],
  [HASIL('kapan_nikah', 0), 'Anak kamar tiga mau menikah, ya?', 'Bulan depan. Dia sendiri belum tahu.'],
  [HASIL('zonasi', 1), 'Anakmu alamatnya di mana?', 'Kamar tiga. Bertujuh.'],
];
/** Sapaan untuk pemain dari satu orang yang lewat. */
export const SAPAAN = [
  [(g) => g.s.nama >= 5, 'Mas! Sudah makan? Kalau belum, nanti juga lapar sendiri. Semangat!'], [(g) => g.s.nama >= 3, 'Permisi, Mas. Titip salam buat Ibu di kampung.'],
  [(g) => g.s.baju.pakai === 'jas', 'Bapak! Sudah punya asuransi? Rumah? Kavling? Jabatan?'], [(g) => g.s.baju.pakai === 'jas', 'Pak, saya titip proposal, ya. Bapak kelihatan bisa menandatangani sesuatu.'],
  [(g) => g.s.nama <= -3, '(memindahkan tasnya ke sisi yang jauh darimu)'], [(g) => g.tingkat() >= 3, 'Saya tidak lihat apa-apa. Saya tidak lihat siapa-siapa.'],
  [(g) => g.totalUtang() >= 300, 'Mas, dicari orang bawa buku. Bukan buku bacaan.'], [HASIL('rob', 0), 'Bang! PR-nya ucup dapat enam puluh. Kering, kok.'],
];
const cocok = (l, g, t, j) => l.filter(([s]) => !s || s(g, t, j));

/** Tempat bernama terdekat dalam 26 meter. */
const tempatDi = (x, z) => { let id = null, d = 26; for (const [k, t] of Object.entries(TEMPAT)) { const j = Math.hypot(t.di[0] - x, t.di[1] - z); if (j < d) { d = j; id = k; } } return id; };

/**
 * Orang-orang yang mengobrol di dekat pemain, main bola sore hari, dan gerobak malam.
 * @param alat { scene, props, ramai, hero, camera, hari(), wadah, cadangan, acak }
 */
export function buatKeseharian({ scene, props, ramai, hero, camera, hari, wadah, cadangan = scene, acak = Math.random }) {
  const gelembung = [0, 1].map(() => { const b = document.createElement('p'); b.className = 'omong'; b.hidden = true; wadah.append(b); return { b, o: null, t: 0, tunda: 0 }; }), P = new THREE.Vector3(), baru = [];
  // ---- gerobak nasi goreng: gambar ini tampil sampai asetnya terunduh; malam menyala
  const grup = new THREE.Group(), a = alatBentuk(grup, { props, cetakan: {} }); grup.position.set(...GEROBAK.di); grup.rotation.y = Math.PI; cadangan.add(grup);
  a.kotak('#2f8f5b', 0, .55, 0, 1.5, .8, .7); a.kotak('#c9ccce', 0, .97, 0, 1.56, .05, .76); for (const x of [-.55, .55]) a.tabung('#22242a', x, .2, .38, .2, .06, [Math.PI / 2, 0, 0], .2); for (const x of [-.7, .7]) for (const z of [-.3, .3]) a.kotak('#6f6a62', x, 1.5, z, .04, 1.1, .04); a.kotak('#c9302c', 0, 2.08, 0, 1.8, .06, 1.1);
  a.papan(1.5, .42, 0, .56, .36, 0, lukisBaris('#ffc914', [['NASI GORENG', .5, '#a81d30'], ['pedasnya sesuai nasib', .3, '#1b1b2a']])); a.tabung('#1b1b1d', -.3, 1.03, 0, .24, .06); a.bola('#c9772b', -.3, 1.06, 0, .19, .05, .19); for (let i = 0; i < 4; i++) a.bola('#f4efe2', .25 + i * .1, 1.03, .12, .035, .045, .035);
  const lampu = a.bola(a.cat('#fff3d6', { emissive: '#ffd890', emissiveIntensity: 2.4 }), 0, 1.9, 0, .07), cahaya = new THREE.PointLight('#ffcf8a', 0, 9, 1.6); cahaya.position.set(GEROBAK.di[0], 1.75, GEROBAK.di[2] - .2); scene.add(cahaya);
  const [gx, , gz] = GEROBAK.di; ramai.orang.push({ diam: true, tetap: true, jam: [GEROBAK.jam], x: gx, z: gz + .75, h: Math.PI, rupa: 2, gaya: 8, skala: 1, fase: 0 }, { diam: true, tetap: true, jam: [[19, 22.5]], x: gx + 1.3, z: gz - .6, h: 1.9, rupa: 3, gaya: 9, skala: 1, fase: 0 });
  // ---- main bola di lapangan masjid
  const bola = new THREE.Mesh(new THREE.SphereGeometry(.12, 14, 10), new THREE.MeshStandardMaterial({ color: '#f4f4f1', roughness: .6 })); bola.castShadow = true; scene.add(bola); const B = { x: -4, z: -82, tx: -4, tz: -74, v: 0 };
  const pemain = Array.from({ length: 6 }, (_, i) => ({ diam: true, jam: [BOLA], x: -8 + (i % 3) * 4, z: -88 + Math.floor(i / 3) * 12, h: 0, v: 0, rupa: ramai.ucup ?? 3, aman: true, bola: true, gaya: 8, skala: 1 - (i % 3) * .06, fase: i, i })); ramai.orang.push(...pemain);
  function mainBola(dt) {
    B.v = Math.max(0, B.v - dt * 2.6); const dx = B.tx - B.x, dz = B.tz - B.z, d = Math.hypot(dx, dz); if (d > .1 && B.v) { const m = Math.min(d, B.v * dt); B.x += dx / d * m; B.z += dz / d * m; bola.rotation.x += m * 6; } bola.position.set(B.x, .13, B.z);
    for (const o of pemain) {
      const sudut = o.i * 1.05, jauh = o.i < 2 ? 0 : 2 + o.i * .5, tx = B.x + Math.cos(sudut) * jauh, tz = B.z + Math.sin(sudut) * jauh, a = tx - o.x, b = tz - o.z, l = Math.hypot(a, b); o.v = l > .5 ? Math.min(3, l * 1.4) * (1 - o.i * .05) : 0; if (o.v) { o.x += a / l * o.v * dt; o.z += b / l * o.v * dt; o.h = Math.atan2(a, b); o.fase = (o.fase + o.v * dt * 7.5) % 8; o.gaya = Math.floor(o.fase); } else { o.gaya = 8; o.h = Math.atan2(B.x - o.x, B.z - o.z); }
      if (o.i < 2 && l < .55 && B.v < 1.5) { B.v = 7 + acak() * 2; B.tx = -11 + acak() * 15; B.tz = -97 + acak() * 30; }
    }
  }
  // ---- obrolan
  let jeda = 3;
  const kelihatan = (o, r) => !o.jauh && !o.ambil && o.hadir !== false && Math.hypot(o.x - hero.position.x, o.z - hero.position.z) < r;
  const pilihBaru = (l) => { const s = l.filter((q) => !baru.includes(q)), p = (s.length ? s : l), khusus = p.filter(([q]) => q), k = khusus.length && acak() < .75 ? khusus : p, q = k[Math.floor(acak() * k.length)]; if (q) { baru.push(q); if (baru.length > 14) baru.shift(); } return q; };
  function ucap(n, o, teks, tunda) { const g = gelembung[n]; g.o = o; g.teks = teks; g.tunda = tunda; g.t = 1.9 + teks.length * .05; }
  function mulai() {
    const g = hari(), jam = g.jam(), l = ramai.orang.filter((o) => kelihatan(o, 11)), t = tempatDi(hero.position.x, hero.position.z);
    for (const o of l) for (const q of l) { if (o === q || Math.hypot(o.x - q.x, o.z - q.z) > 2.6 || pemain.includes(o)) continue; const c = pilihBaru(cocok(OBROLAN, g, t, jam)); if (!c) return; ucap(0, o, c[1], 0); ucap(1, q, c[2], gelembung[0].t * .75); const lama = gelembung[1].tunda + gelembung[1].t; for (const [m, n] of [[o, q], [q, o]]) if (!m.diam && !m.nama) { m.henti = lama; m.hadap = Math.atan2(n.x - m.x, n.z - m.z); } return true; }
    const o = l.find((q) => !q.diam && !q.nama && kelihatan(q, 4)), c = o && acak() < .5 && pilihBaru(cocok(SAPAAN, g, t, jam)); if (c) { ucap(0, o, c[1], 0); o.henti = gelembung[0].t; o.hadap = Math.atan2(hero.position.x - o.x, hero.position.z - o.z); return true; }
  }
  function diam() { for (const g of gelembung) { g.o = null; g.b.hidden = true; } }
  /** boleh: tidak sedang berbicara, menyetir, atau dikejar. */
  function update(dt, boleh) {
    const jam = hari().jam(), malam = jam >= GEROBAK.jam[0] && jam < GEROBAK.jam[1]; lampu.visible = malam; cahaya.intensity = malam ? 9 : 0;
    const main = jam >= BOLA[0] && jam < BOLA[1]; bola.visible = main; if (main && Math.hypot(hero.position.x + 4, hero.position.z + 82) < 90) mainBola(dt);
    if (!boleh) return diam(); if ((jeda -= dt) < 0) jeda = gelembung.some((g) => g.o) ? 2 : mulai() ? 9 + acak() * 6 : 1.5;
    for (const g of gelembung) {
      if (!g.o) continue; if (g.tunda > 0) { g.tunda -= dt; continue; } g.t -= dt; if (g.t < 0 || !kelihatan(g.o, 17)) { g.o = null; g.b.hidden = true; continue; }
      P.set(g.o.x, (g.o.gaya === 10 ? 1.55 : 2) * (g.o.skala ?? 1), g.o.z).project(camera); if (P.z > 1 || Math.abs(P.x) > .96 || Math.abs(P.y) > .92) { g.b.hidden = true; continue; }
      if (g.b.hidden || g.b.textContent !== g.teks) { g.b.textContent = g.teks; g.b.hidden = false; } g.b.style.transform = `translate(-50%, -100%) translate(${((P.x * .5 + .5) * innerWidth).toFixed(1)}px, ${((-P.y * .5 + .5) * innerHeight).toFixed(1)}px)`;
    }
  }
  return { update, diam, mulai, gelembung, bola };
}
export const GEROBAK = { di: [16.4, 0, 14.4], jam: [18, 24] };
const BOLA = [15, 17.9];

// ---- percakapan di kafe, warteg, dan gerobak malam ----
const LAYAR = (...t) => ({ baris: t.map((x) => (Array.isArray(x) ? x : ['layar', x])) });
const KATA_KAFE = [
  ['Meja sebelah sedang memutus kontrak dua belas orang lewat panggilan video. Kameranya mati, latarnya pantai.', 'Dia memesan kopi kedua. Dibebankan ke kantor.'],
  ['Dua orang membicarakan rumah pertama. Rumahnya dua jam dari sini, cicilannya dua puluh lima tahun.', '“Yang penting milik sendiri.” “Milik bank.” “Yang penting ada yang punya.”'],
  ['Seorang pemuda melamar lowongan magang. Syaratnya pengalaman tiga tahun.', 'Dia menulis: “Pengalaman melamar, empat tahun.”'],
  ['Seseorang menjelaskan cara kaya lewat aplikasi. Yang mendengarkan sudah pernah, dua kali.', 'Tagihan kopinya dibayar yang mendengarkan.'],
];
export const kafe = (g) => {
  const s = g.s, T = s.tanda, jam = g.jam(); if (jam < BUKA_KAFE[0] || jam >= 23) return LAYAR('Pintunya tertutup. Di kacanya ada tulisan: “Tutup. Kopinya juga butuh istirahat.”');
  return { baris: [['barista', T.kafe ? 'Balik lagi. Mejanya masih hangat.' : 'Selamat datang di Kopi Mahal Dikit. Dikitnya di gelas, mahalnya di kasir.']], pilihan: [
    { t: 'Cappuccino', harga: 22, aksi: () => { T.kafe = true; g.bayar(22, 'Kopi Mahal Dikit'); g.lewat(20); g.makan(18); return LAYAR(['barista', 'Atas nama siapa? (menulis nama yang lain)'], 'Rasanya seperti kopi lima ribu di warung Bu Tini, tapi duduknya lebih tinggi.'); } },
    { t: 'Duduk dan dengar meja sebelah', aksi: () => { const n = T.duduk = (T.duduk ?? 0) + 1, [a, b] = KATA_KAFE[(s.hari + n) % KATA_KAFE.length]; g.lewat(30); g.istirahat(6); if (n === 1) { T.kafe = true; return LAYAR(a, b); } if (g.mampu(10)) g.bayar(10, 'Biaya duduk di kafe'); else g.namaBaik(-1); return LAYAR(a, b, ['barista', 'Kak, yang duduk tanpa pesan kena biaya suasana. Sepuluh ribu.']); } },
    { t: `Cuci gelas dua jam, upah ${rp(45)}`, kunci: T.cuci ? 'Gelasnya sudah bersih' : s.tenaga < 12 ? 'Kamu terlalu capek' : jam > 21 && 'Sudah mau tutup', aksi: () => { T.cuci = T.kafe = true; g.lewat(120); g.lelah(12); g.dapat(45, 'Cuci gelas di kafe'); return LAYAR('Delapan puluh gelas. Tiga belas masih penuh, difoto lalu ditinggal.', ['barista', 'Ini upahnya. Kalau mau dibayar kopi, dapatnya satu setengah gelas.']); } },
    { t: 'Pamit' }] };
};
export const warteg = (g) => {
  const s = g.s, T = s.tanda, jam = g.jam(); if (jam < BUKA_WARTEG[0] || jam >= BUKA_WARTEG[1]) return LAYAR('Lampunya mati. Di kacanya tertulis: “Besok buka, asal cabai turun.”');
  return { baris: [['warteg', T.warteg ? 'Nambah, Mas? Nasinya masih ngebul.' : 'Makan sini apa bungkus? Tunjuk saja, jangan malu. Lauknya enggak bisa lihat dompet.']], pilihan: [
    { t: 'Nasi telur', harga: 11, pokok: true, aksi: () => { T.warteg = true; g.bayar(11, 'Warteg Bahagia', 'pokok'); g.lewat(20); g.makan(32, 1); return LAYAR('Telurnya dibelah dua sejak harganya naik. Kuahnya ditambah supaya tidak kelihatan.'); } },
    { t: 'Nasi ayam dan es teh', harga: 21, pokok: true, aksi: () => { T.warteg = true; g.bayar(21, 'Warteg Bahagia', 'pokok'); g.lewat(25); g.makan(48, 1); return LAYAR('Bapak di sebelahmu melirik piringmu, lalu piringnya. Dia memesan kuah opornya saja.', ['warteg', 'Kuah saja gratis, Pak. Ayamnya cuma numpang lewat.']); } },
    { t: 'Cuci piring satu jam, dibayar makan', kunci: T.piring ? 'Piringnya sudah bersih' : s.tenaga < 10 ? 'Kamu terlalu capek' : jam > 20.5 && 'Sudah mau tutup', aksi: () => { T.piring = T.warteg = true; g.lewat(60); g.lelah(8); g.makan(34, 1); return LAYAR('Enam puluh piring. Yang makan tiga puluh orang. Tidak ada yang bertanya.', ['warteg', 'Duduk, makan. Ambil telurnya juga. Yang kerja jangan makan sayur doang.']); } },
    { t: 'Ngobrol', aksi: () => { g.lewat(10); return LAYAR(...[[['warteg', 'Orang kantor pajak makan di sini, Mas. Bayarnya pas, tapi tanya saya punya izin apa.'], ['warteg', 'Saya bilang izin Allah. Dia ketawa. Suratnya tetap datang.']], [['warteg', 'Harga naik saya enggak berani naik. Yang saya kecilkan sendoknya.'], 'Kamu melihat sendok sayurnya. Memang kecil.']][s.hari % 2]); } },
    { t: 'Pamit' }] };
};
export const nasiGoreng = (g) => ({ baris: [['nasgor', 'Pedas apa enggak? Kalau enggak pedas, saya enggak enak.']], pilihan: [
  { t: 'Nasi goreng', harga: 15, pokok: true, aksi: () => { g.bayar(15, 'Nasi goreng', 'pokok'); g.lewat(20); g.makan(38, 1); return LAYAR('Wajannya berbunyi, lampunya bergoyang, dan untuk dua puluh menit tidak ada yang menagihmu.', ['nasgor', 'Kerupuknya saya tambah. Kelihatannya hari ini panjang.']); } },
  { t: 'Ngobrol', aksi: () => { g.lewat(10); return LAYAR(...[[['nasgor', 'Dulu saya di pabrik, Mas. Pabriknya pindah. Saya enggak diajak.'], ['nasgor', 'Sekarang bos saya wajan. Panas, tapi jelas maunya apa.']], [['nasgor', 'Trotoar ini sewanya dua kali. Sekali ke yang berseragam, sekali ke yang enggak.'], 'Dia tidak menyebut siapa yang lebih mahal.']][g.s.hari % 2]); } },
  { t: 'Pamit' }] });
