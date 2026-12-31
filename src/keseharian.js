import { JAM_BOLA } from './bola-data.js';
import { layar } from './layar.js';
import * as THREE from 'three';
import { rp } from './data.js';
import { alatBentuk, lukisBaris } from './momen.js';
import { titikGedung, kursiGedung } from './gedung-data.js';
import { CERITA_JALAN, TERIAKAN, suaraPasangan, suaraSapaan } from './obrolan-data.js';
import { TEMPAT, jalanDi } from './peta.js';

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
/** Berdua di pinggir trotoar: [x, z, 1 kalau berjajar ke timur]. Tempatnya sudah diperiksa kosong. */
const BERDUA = [[-120, -115.1, 1], [-66, -115.1, 1], [-42, -115.1, 1], [36, -115.1, 1], [60, -115.1, 1], [-100, -60.1, 1], [-38, -60.1, 1], [18, -60.1, 1], [100, -60.1, 1], [-100, 1.1, 1], [-48, 1.1, 1], [10, 1.1, 1], [44, 1.1, 1], [69, 15.1, 1], [100, 1.1, 1], [-32, 79.9, 1], [88, 79.9, 1], [-134.9, -35, 0], [-134.9, 59, 0], [-65.1, -24, 0], [-54.9, 59, 0], [54.9, -82, 0], [54.9, 36, 0], [65.1, -35, 0], [134.9, -80, 0], [134.9, 14, 0]];
export const BERDIAM = [
  { jam: [[6.3, 21.8]], berdua: true, di: BERDUA.flatMap(([x, z, mendatar]) => (mendatar ? [[x - .5, z, Math.PI / 2 - .35, 8], [x + .5, z, -Math.PI / 2 + .35, 8]] : [[x, z - .5, .35, 8], [x, z + .5, Math.PI - .35, 8]])) },
  { jam: KERJA, bawa: 'ransel', di: [[31.6, 2.3, 0, 9], [32.7, 1.9, .2, 8], [34.6, 2.4, -.2, 9], [35.7, 2, .1, 9], [37.2, 2.4, 0, 8], [40, 2.2, -.3, 9], [103, 80.6, 0, 9], [105, 81.2, .3, 8], [107.6, 80.9, 0, 9], [109.4, 81.3, -.3, 9]] },
  { jam: [[6.2, 7.4], [11.4, 12.8]], di: [[-111, -54.7, 0, 8], [-112.2, -54.5, .4, 9], [-101.4, -54.6, 0, 8], [-100, -54.8, -.5, 8]] },
  { jam: [[11.3, 13.6], [18.5, 20.5]], di: [3, 5, 8, 10, 1].map((i) => [...meja[i], 10]) },
  { jam: [[17.7, 19.6]], di: [[-24, -60.4, Math.PI, 8], [-26.4, -60.8, Math.PI, 8], [-28.4, -60.2, 2.8, 8], [-22.2, -61, -2.8, 8]] },
  { jam: [BUKA_KAFE], di: [1, 4, 5, 10, 12, 13].map((i) => [...kursi[i], 10]) }, { jam: [[8, 11]], di: [6, 7].map((i) => [...kursi[i], 10]) }, { jam: [[16, 23]], di: [6, 9, 0, 3].map((i) => [...kursi[i], 10]) },
  { jam: [BUKA_KAFE], di: [[...titikGedung('kedai-kopi', 2.3, -1.6), Math.PI / 2, 8]] }, { jam: [BUKA_WARTEG], di: [[...titikGedung('warteg', .9, -3.6), 0, 8]] }, { jam: [[6.5, 21]], di: [[...titikGedung('minimarket', 5.1, -2.7), -Math.PI / 2, 8]] },
];

/** [syarat, kalimat pertama, jawaban]. Syarat: (g, tempat, jam). tempat: kunci TEMPAT terdekat. */
const DI = (id) => (g, t) => t === id, PUKUL = (a, b) => (g, t, j) => j >= a && j < b, HASIL = (id, i) => (g) => g.s.acak.hasil[id] === i;
export const OBROLAN = [
  [DI('pasar'), 'Cabai sekilo berapa?', 'Tanya yang lain dulu, biar kagetnya pelan-pelan.'],
  [DI('pasar'), 'Telurnya kok kecil?', 'Harganya yang besar. Telurnya menyesuaikan.'],
  [DI('pasar'), 'Bawa seratus ribu dapat apa?', 'Dapat plastiknya dua.'],
  [DI('halte'), 'Bisnya jam berapa?', 'Tadi. Atau nanti.'],
  [DI('halte'), 'Kerja di mana sekarang?', 'Di jalan. Kantornya cuma tempat istirahat.'],
  [DI('halte'), 'Sudah gajian?', 'Sudah. Kemarin. Habisnya juga kemarin.'],
  [DI('kafe'), 'Kopinya enak?', 'Belum tahu. Belum selesai saya foto.'],
  [DI('kafe'), 'Kita ke sini mau rapat apa?', 'Rapat soal menghemat biaya.'],
  [DI('kafe'), 'Itu harga kopi atau nomor telepon?', 'Yang di bawahnya baru nomor telepon.'],
  [DI('layanan'), 'Berkasnya kurang apa?', 'Kurang satu fotokopi. Tiap dilengkapi, ada saja yang kurang lagi.'],
  [DI('layanan'), 'Loketnya buka?', 'Loketnya buka. Orangnya yang tutup.'],
  [DI('sekolah'), 'Katanya sekolah gratis?', 'Gratis. Yang bayar cuma seragam, buku, dan perpisahan.'],
  [DI('puskesmas'), 'Sakit apa?', 'Belum tahu. Antreannya belum sampai ke situ.'],
  [DI('masjid'), 'Anakmu ikut main bola?', 'Ikut. Jadi gawang.'],
  [DI('terminal'), 'Mudik tahun ini?', 'Belum tahu. Harga tiketnya naik terus.'],
  [DI('warteg'), 'Lauknya apa?', 'Yang murah atau yang ada ayamnya?'],
  [PUKUL(5, 9), 'Berangkat pagi amat.', 'Iya, biar enggak kena macet.'],
  [PUKUL(16, 20), 'Pulang cepat, ya?', 'Iya. Tadi berangkatnya subuh.'],
  [PUKUL(19, 24), 'Belum tidur?', 'Belum. Kerjaan belum selesai.'],
  [null, 'Airmu nyala?', 'Airnya mati. Tagihannya tetap jalan.'],
  [null, 'Listrik naik lagi.', 'Iya. Gaji saya yang enggak naik-naik.'],
  [null, 'Anakmu sudah kerja?', 'Sudah magang. Tiga kali. Di tempat yang sama.'],
  [null, 'Ada lowongan, katanya.', 'Ada. Bayar seragam dulu.'],
  [null, 'Jalannya baru diaspal, ya?', 'Baru. Besok digali.'],
  [null, 'Arisan jadi?', 'Jadi. Yang dapat Bu Ida lagi.'],
  [(g) => g.s.misi.bukan === 'copet', 'Itu yang di video?', 'Iya. Aslinya larinya lebih cepat.'],
  [(g) => g.s.misi.bukan === 'serah', 'Ternyata bukan dia copetnya.', 'Iya. Videonya sudah saya hapus. Yang kiriman orang belum.'],
  [(g) => g.s.misi.bukan === 'bagi', 'Dompet Bu Wati ketemu?', 'Ketemu, tapi uangnya kurang. Kasihan.'],
  [(g) => g.s.misi.dodi === 'bebas', 'Katanya anak kamar sembilan dijemput temannya.', 'Iya. Dia ditahan penagih utang di pasar.'],
  [(g) => g.s.misi.markas === 'salin', 'Lantai tiga ruko lampunya mati.', 'Katanya kantor pinjolnya pindah, takut dilaporkan.'],
  [(g) => g.s.misi.markas === 'hapus', 'Penagih saya kok hilang?', 'Punya saya juga. Katanya data utangnya terhapus.'],
  [(g) => g.s.misi.balap === 'bebas', 'Pangkalan depan gang katanya tidak setor lagi.', 'Iya. Yanto sampai senyum terus.'],
  [(g) => ['stnk', 'uang'].includes(g.s.misi.balap), 'Semalam ada yang balapan, ya?', 'Ada. Yang menang yang motornya pinjaman.'],
  [(g) => g.s.misi.markas === 'jual', 'Ada yang menawari saya pinjaman. Tahu nama anak saya.', 'Saya juga. Dari mana mereka dapat, ya?'],
  [(g) => g.s.misi.dodi === 'biar', 'Dodi kok diam saja sekarang?', 'Dia ditahan penagih utang, dan temannya enggak mau menolong.'],
  [(g) => g.totalUtang() >= 200, 'Anak kamar tiga itu utangnya sudah berapa?', 'Banyak. Yang nagih datang terus.'],
  [(g) => g.s.uang > 1500, 'Anak kamar tiga banyak uang, ya?', 'Iya. Sekarang semua orang mengaku saudaranya.'],
  [(g) => g.tingkat() >= 2, 'Kamu lihat orang yang dicari itu?', 'Jangan menoleh.'],
  [(g) => g.s.nama >= 6, 'Itu yang suka menolong orang?', 'Iya. Jangan bilang, nanti dimintai jadi ketua panitia.'],
  [(g) => g.s.nama <= -2, 'Itu orangnya?', 'Itu. Dompetmu mana?'],
  [(g) => g.s.baju.pakai === 'jas', 'Itu siapa? Pakai jas.', 'Kalau bukan orang bank, ya orang yang dikejar bank.'],
  [(g) => g.s.baju.pakai === 'batik', 'Ada hajatan, ya?', 'Belum tahu. Tapi dia sudah siap.'],
  [(g) => g.s.baju.pakai === 'kausbekas', 'Kausnya kok seperti punya saya dulu.', 'Memang punyamu. Kamu jual ke Udin.'],
  [(g) => g.s.usaha.jenis, 'Sekarang dia punya gerobak.', 'Hebat, ya. Baru datang sudah punya usaha.'],
  [(g) => g.s.usaha.harga === 'kecil', 'Beli di gerobak itu, kok makin kecil?', 'Iya, isinya dikurangi. Harganya tetap.'],
  [(g) => g.s.usaha.bon.length > 0, 'Aku masih ada bon di gerobaknya.', 'Besok bayar. Besok kan tiap hari ada.'],
  [(g) => g.s.kantor.kerja, 'Dia sekarang kerja kantoran.', 'Yang bener? Kantornya ada?'],
  [(g) => g.s.kantor.kerja?.sp > 0, 'Katanya dia kena SP.', 'Iya, surat peringatan. Kalau sampai tiga kali, dia dipecat.'],
  [(g) => g.s.kantor.dipecat > 0, 'Pagi-pagi kok masih di sini?', 'Dia dipecat dari kantornya.'],
  [(g) => g.bajuKotor(), 'Bau apa ini?', 'Bau orang kerja keras. Tiga hari.'],
  [HASIL('mogok', 0), 'Yang dorong motor sampai SPBU itu dia?', 'Iya, baik orangnya.'],
  [HASIL('kucing', 0), 'Pak Lurah sudah ketemu?', 'Sudah. Yang kucing.'],
  [HASIL('matel', 0), 'Ada yang berani minta surat ke penagih.', 'Suratnya ternyata daftar belanja.'],
  [HASIL('kapan_nikah', 0), 'Anak kamar tiga mau menikah, ya?', 'Bulan depan. Dia sendiri belum tahu.'],
  [HASIL('zonasi', 1), 'Anakmu alamatnya di mana?', 'Kamar tiga. Bertujuh.'],
];
/** Sapaan untuk pemain dari satu orang yang lewat. */
export const SAPAAN = [
  [(g) => g.s.nama >= 5, 'Mas! Sudah makan? Semangat kerjanya, ya!'], [(g) => g.s.nama >= 3, 'Permisi, Mas. Titip salam buat Ibu di kampung.'],
  [(g) => g.s.baju.pakai === 'jas', 'Bapak! Mau beli rumah, Pak? Cicilannya ringan!'], [(g) => g.s.baju.pakai === 'jas', 'Permisi, Pak. Bapak bos di kantor mana, ya?'],
  [(g) => g.s.nama <= -3, '(memindahkan tasnya ke sisi yang jauh darimu)'], [(g) => g.tingkat() >= 3, 'Saya tidak lihat apa-apa. Saya tidak lihat siapa-siapa.'],
  [(g) => g.totalUtang() >= 300, 'Mas, tadi ada penagih utang mencari Mas.'], [HASIL('rob', 0), 'Bang! PR-nya ucup dapat enam puluh. Kering, kok.'],
];
const cocok = (l, g, t, j) => l.filter(([s]) => !s || s(g, t, j));

/** Tempat bernama terdekat dalam 26 meter. */
const tempatDi = (x, z) => { let id = null, d = 26; for (const [k, t] of Object.entries(TEMPAT)) { const j = Math.hypot(t.di[0] - x, t.di[1] - z); if (j < d) { d = j; id = k; } } return id; };

/**
 * Orang-orang yang mengobrol di dekat pemain, main bola sore hari, dan gerobak malam.
 * @param alat { scene, props, ramai, hero, camera, hari(), wadah, cadangan, acak }
 */
export function buatKeseharian({ scene, props, ramai, hero, camera, hari, wadah, cadangan = scene, klakson, ngomong = () => null, kasar = true, acak = Math.random }) {
  const gelembung = [0, 1, 2].map(() => { const b = document.createElement('p'); b.className = 'omong'; b.hidden = true; wadah.append(b); return { b, o: null, t: 0, suara: null }; }), P = new THREE.Vector3(), baru = [];
  // ---- gerobak nasi goreng: gambar ini tampil sampai asetnya terunduh; malam menyala
  const grup = new THREE.Group(), a = alatBentuk(grup, { props, cetakan: {} }); grup.position.set(...GEROBAK.di); grup.rotation.y = Math.PI; cadangan.add(grup);
  a.kotak('#2f8f5b', 0, .55, 0, 1.5, .8, .7); a.kotak('#c9ccce', 0, .97, 0, 1.56, .05, .76); for (const x of [-.55, .55]) a.tabung('#22242a', x, .2, .38, .2, .06, [Math.PI / 2, 0, 0], .2); for (const x of [-.7, .7]) for (const z of [-.3, .3]) a.kotak('#6f6a62', x, 1.5, z, .04, 1.1, .04); a.kotak('#c9302c', 0, 2.08, 0, 1.8, .06, 1.1);
  a.papan(1.5, .42, 0, .56, .36, 0, lukisBaris('#ffc914', [['NASI GORENG', .5, '#a81d30'], ['pedasnya sesuai nasib', .3, '#1b1b2a']])); a.tabung('#1b1b1d', -.3, 1.03, 0, .24, .06); a.bola('#c9772b', -.3, 1.06, 0, .19, .05, .19); for (let i = 0; i < 4; i++) a.bola('#f4efe2', .25 + i * .1, 1.03, .12, .035, .045, .035);
  const lampu = a.bola(a.cat('#fff3d6', { emissive: '#ffd890', emissiveIntensity: 2.4 }), 0, 1.9, 0, .07), cahaya = new THREE.PointLight('#ffcf8a', 0, 9, 1.6); cahaya.position.set(GEROBAK.di[0], 1.75, GEROBAK.di[2] - .2); scene.add(cahaya);
  const [gx, , gz] = GEROBAK.di; ramai.orang.push({ diam: true, tetap: true, jam: [GEROBAK.jam], x: gx, z: gz + .75, h: Math.PI, rupa: 2, gaya: 8, skala: 1, fase: 0 }, { diam: true, tetap: true, jam: [[19, 22.5]], x: gx + 1.3, z: gz - .6, h: 1.9, rupa: 3, gaya: 9, skala: 1, fase: 0 }, { diam: true, tetap: true, jam: [[5.8, 21.2]], x: -51.6, z: -116.2, h: Math.PI, rupa: 2, gaya: 8, skala: 1, fase: 0 });      // yang terakhir Pak Karyo, lihat olahraga.js
  const hasil = { tonton: false };      // tonton: anak-anak minggir dan melihat pemain menendang, lihat olahraga.js
  // ---- main bola di lapangan masjid
  const bola = new THREE.Mesh(new THREE.SphereGeometry(.12, 14, 10), new THREE.MeshStandardMaterial({ color: '#f4f4f1', roughness: .6 })); bola.castShadow = true; scene.add(bola); const B = { x: -4, z: -82, tx: -4, tz: -74, v: 0 };
  const pemain = Array.from({ length: 6 }, (_, i) => ({ diam: true, jam: [JAM_BOLA], x: -8 + (i % 3) * 4, z: -88 + Math.floor(i / 3) * 12, h: 0, v: 0, rupa: ramai.ucup ?? 3, aman: true, bola: true, gaya: 8, skala: 1 - (i % 3) * .06, fase: i, i })); ramai.orang.push(...pemain);
  function mainBola(dt) {
    if (hasil.tonton) return void pemain.forEach((o) => { const e = o.i % 2 ? 1 : -1; o.x = -4 + e * (3.6 + (o.i % 3) * .3); o.z = -73.6 + Math.floor(o.i / 2) * 2; o.h = -e * 1.1; o.v = 0; o.gaya = 8; });      // pemain sedang menendang penalti
    B.v = Math.max(0, B.v - dt * 2.6); const dx = B.tx - B.x, dz = B.tz - B.z, d = Math.hypot(dx, dz); if (d > .1 && B.v) { const m = Math.min(d, B.v * dt); B.x += dx / d * m; B.z += dz / d * m; bola.rotation.x += m * 6; } bola.position.set(B.x, .13, B.z);
    for (const o of pemain) {
      const sudut = o.i * 1.05, jauh = o.i < 2 ? 0 : 2 + o.i * .5, tx = B.x + Math.cos(sudut) * jauh, tz = B.z + Math.sin(sudut) * jauh, a = tx - o.x, b = tz - o.z, l = Math.hypot(a, b); o.v = l > .5 ? Math.min(3, l * 1.4) * (1 - o.i * .05) : 0; if (o.v) { o.x += a / l * o.v * dt; o.z += b / l * o.v * dt; o.h = Math.atan2(a, b); o.fase = (o.fase + o.v * dt * 7.5) % 8; o.gaya = Math.floor(o.fase); } else { o.gaya = 8; o.h = Math.atan2(B.x - o.x, B.z - o.z); }
      if (o.i < 2 && l < .55 && B.v < 1.5) { B.v = 7 + acak() * 2; B.tx = -11 + acak() * 15; B.tz = -97 + acak() * 30; }
    }
  }
  // ---- obrolan
  let jeda = 3, obrolan = null, jedaTeriak = 0, tertahan = 0;
  const jarakHero = (o) => Math.hypot(o.x - hero.position.x, o.z - hero.position.z), kelihatan = (o, r) => !o.jauh && !o.ambil && o.hadir !== false && jarakHero(o) < r;
  const jenis = (o) => (ramai.perempuan?.has(o.rupa) ? 'p' : 'l'), orangBiasa = (o) => !o.nama && !o.aman && !o.bola;
  const pilihBaru = (l) => { const s = l.filter((q) => !baru.includes(q)), q = (s.length ? s : l)[Math.floor(acak() * (s.length || l.length))]; if (q) { baru.push(q); if (baru.length > 34) baru.shift(); } return q; };
  /** Tampilkan satu kalimat di atas kepala seseorang, dengan rekamannya kalau ada. Mengembalikan lamanya. */
  function ucap(n, o, teks, suara) {
    const g = gelembung[n]; g.suara?.henti(); g.suara = suara ? ngomong(suara, teks) : null; g.o = o; g.teks = teks; const lama = g.suara ? g.suara.lama + .35 : 1.5 + teks.length * .05; g.t = lama + .5; o.tubuh?.talk?.(lama); return lama;
  }
  const tutup = (g) => { g.o = null; g.b.hidden = true; g.suara?.henti(); g.suara = null; };
  function lanjut() {
    const c = obrolan, [i, teks] = c.baris[c.n++], o = c.orang[i]; c.t = ucap(i, o, teks, c.siapa?.[i]) + .25;
    c.orang.forEach((m, k) => { if (m.diam || m.nama) return; const n = c.orang[1 - k] ?? (c.sapa ? { x: hero.position.x, z: hero.position.z } : null); m.henti = c.t + .4; if (n) m.hadap = Math.atan2(n.x - m.x, n.z - m.z); });
  }
  /** Cari orang yang bisa mengobrol di dekat pemain, lalu mulai. */
  function mulai() {
    const g = hari(), jam = g.jam(), t = tempatDi(hero.position.x, hero.position.z), l = ramai.orang.filter((o) => !o.bola && kelihatan(o, 13)).sort((a, b) => jarakHero(a) - jarakHero(b)), boleh = CERITA_JALAN.filter((c) => (kasar || !c.kasar) && (!c.bila || c.bila(g, t, jam)));
    const jadi = (orang, c, sapa) => { obrolan = { orang, n: 0, t: 0, sapa, ...c }; lanjut(); return true; }, cukup = (c, ...o) => o.every((m, i) => orangBiasa(m) && jenis(m) === c.siapa[i][0]);
    for (const o of l) for (const q of l) {
      if (o === q || Math.hypot(o.x - q.x, o.z - q.z) > 2.6) continue; const dua = (c) => c.siapa.length === 2 && (cukup(c, o, q) || cukup(c, q, o)), panjang = boleh.filter(dua);
      if (panjang.length && acak() < .65) { const c = pilihBaru(panjang); return jadi(cukup(c, o, q) ? [o, q] : [q, o], c); }
      // yang dua kalimat: kabar tentang pemain dan tempatnya didahulukan, dan disuarakan kalau tubuhnya cocok
      const s = cocok(OBROLAN, g, t, jam).map(([syarat, a, b]) => ({ syarat, siapa: suaraPasangan(a), baris: [[0, a], [1, b]] })), khusus = s.filter((c) => c.syarat), c = pilihBaru(khusus.length && acak() < .75 ? khusus : s); if (!c) return false;
      baru[baru.length - 1] = c.baris[0][1]; const p = [[o, q], [q, o]].find((p) => cukup(c, ...p)); return jadi(p ?? [o, q], { baris: c.baris, siapa: p && c.siapa });
    }
    const o = l.find((q) => !q.diam && orangBiasa(q) && kelihatan(q, 5)), sapa = o && acak() < .4 && pilihBaru(cocok(SAPAAN, g, t, jam)); if (sapa) { const s = suaraSapaan(sapa[1]); return jadi([o], { baris: [[0, sapa[1]]], siapa: s[0] === jenis(o) ? [s] : null }, true); }
    const sendiri = l.find(orangBiasa), c = sendiri && acak() < .6 && pilihBaru(boleh.filter((c) => c.siapa.length === 1 && cukup(c, sendiri))); if (c) return jadi([sendiri], c);
    return false;
  }
  function diam() { obrolan = null; for (const g of gelembung) tutup(g); }
  /** Satu kalimat dari orang yang terganggu pemain. o: orang di jalan, atau pengendara. */
  function teriak(apa, o) {
    if (jedaTeriak > 0) return; const l = TERIAKAN[apa].filter(([s, , k]) => (kasar || !k) && (apa === 'jalan' ? s[0] === 'l' : orangBiasa(o) && s[0] === jenis(o))), c = l[Math.floor(acak() * l.length)]; if (!c) return; jedaTeriak = 14; if (obrolan?.orang.includes(o)) diam(); ucap(2, o, c[1], c[0]);
  }
  /** Kendaraan yang berhenti karena pemain berdiri di depannya. */
  function periksaTertahan(dt) {
    const c = jalanDi(hero.position.x, hero.position.z) && ramai.kendaraan.find((c) => { if (c.v > .5 || c.ambil || c.henti > 0) return false; const dx = hero.position.x - c.x, dz = hero.position.z - c.z, maju = dx * Math.sin(c.h) + dz * Math.cos(c.h), samping = Math.abs(dx * Math.cos(c.h) - dz * Math.sin(c.h)); return maju > 0 && maju < 9 && samping < 1.6; });
    tertahan = c ? tertahan + dt : 0; if (tertahan > 1.6 && jedaTeriak <= 0) { klakson?.(); teriak('jalan', c); }
  }
  /** boleh: tidak sedang berbicara, dikejar, atau ngebut. */
  function update(dt, boleh) {
    const jam = hari().jam(), malam = jam >= GEROBAK.jam[0] && jam < GEROBAK.jam[1]; lampu.visible = malam; cahaya.intensity = malam ? 9 : 0;
    const main = jam >= JAM_BOLA[0] && jam < JAM_BOLA[1]; bola.visible = main; if (main && Math.hypot(hero.position.x + 4, hero.position.z + 82) < 90) mainBola(dt);
    if (!boleh) return diam(); jedaTeriak -= dt; periksaTertahan(dt);
    if (obrolan) { if (obrolan.orang.some((o) => !kelihatan(o, 19))) { obrolan = null; tutup(gelembung[0]); tutup(gelembung[1]); jeda = 2; } else if ((obrolan.t -= dt) < 0) { if (obrolan.n < obrolan.baris.length) lanjut(); else { obrolan = null; jeda = 4 + acak() * 5; } } } else if ((jeda -= dt) < 0) jeda = mulai() ? 0 : 1.5;
    for (const g of gelembung) {
      if (!g.o) continue; g.t -= dt; const d = jarakHero(g.o); if (g.t < 0 || d > 24) { tutup(g); continue; }
      P.set(g.o.x, (g.o.gaya === 10 ? 1.55 : 2) * (g.o.skala ?? 1), g.o.z).project(camera); const depan = P.z < 1; g.suara?.atur(Math.max(0, 1 - Math.max(0, d - 2.5) / 17) ** 1.6, depan ? Math.max(-.7, Math.min(.7, P.x * .7)) : 0);
      if (g === gelembung[2]) { if (!depan) P.x = P.x > 0 ? -.8 : .8; P.x = Math.max(-.8, Math.min(.8, P.x)); P.y = depan ? Math.max(-.2, Math.min(.7, P.y)) : -.1; }      // teriakan dari belakang tetap kelihatan di tepi layar
      else if (!depan || Math.abs(P.x) > .96 || Math.abs(P.y) > .92) { g.b.hidden = true; continue; }
      if (g.b.hidden || g.b.textContent !== g.teks) { g.b.textContent = g.teks; g.b.hidden = false; } g.b.style.transform = `translate(-50%, -100%) translate(${((P.x * .5 + .5) * layar.w).toFixed(1)}px, ${((-P.y * .5 + .5) * layar.h).toFixed(1)}px)`;
    }
  }
  return Object.assign(hasil, { update, diam, mulai, teriak, gelembung, bola, obrolan: () => obrolan, aturKasar(ya) { kasar = ya; if (!ya) diam(); } });
}
export const GEROBAK = { di: [16.4, 0, 14.4], jam: [18, 24] };


// ---- percakapan di kafe, warteg, dan gerobak malam ----
const LAYAR = (...t) => ({ baris: t.map((x) => (Array.isArray(x) ? x : ['layar', x])) });
const KATA_KAFE = [
  ['Meja sebelah sedang memutus kontrak dua belas orang lewat panggilan video. Kameranya mati, latarnya pantai.', 'Sesudah itu dia memesan kopi lagi, dibayar kantor.'],
  ['Dua orang membicarakan rumah pertama. Rumahnya dua jam dari sini, cicilannya dua puluh lima tahun.', '“Yang penting milik sendiri.” “Milik bank.” “Yang penting ada yang punya.”'],
  ['Seorang pemuda melamar lowongan magang. Syaratnya pengalaman tiga tahun.', 'Dia menulis: “Pengalaman melamar, empat tahun.”'],
  ['Seseorang menjelaskan cara kaya lewat aplikasi. Yang mendengarkan sudah pernah, dua kali.', 'Yang mendengarkan malah disuruh membayar kopinya.'],
];
export const kafe = (g) => {
  const s = g.s, T = s.tanda, jam = g.jam(); if (jam < BUKA_KAFE[0] || jam >= 23) return LAYAR('Pintunya tertutup. Di kacanya ada tulisan: “Tutup. Kopinya juga butuh istirahat.”');
  return { baris: [['barista', T.kafe ? 'Balik lagi, Kak! Mau pesan apa?' : 'Selamat datang di Kopi Mahal Dikit! Mau pesan apa?']], pilihan: [
    { t: 'Cappuccino', harga: 22, aksi: () => { T.kafe = true; g.bayar(22, 'Kopi Mahal Dikit'); g.lewat(20); g.makan(18); return LAYAR(['barista', 'Atas nama siapa? (menulis nama yang lain)'], 'Rasanya seperti kopi lima ribu di warung Bu Tini, tapi duduknya lebih tinggi.'); } },
    { t: 'Duduk dan dengar meja sebelah', aksi: () => { const n = T.duduk = (T.duduk ?? 0) + 1, [a, b] = KATA_KAFE[(s.hari + n) % KATA_KAFE.length]; g.lewat(30); g.istirahat(6); if (n === 1) { T.kafe = true; return LAYAR(a, b); } if (g.mampu(10)) g.bayar(10, 'Biaya duduk di kafe'); else g.namaBaik(-1); return LAYAR(a, b, ['barista', 'Kak, kalau duduk tapi enggak pesan, bayar sepuluh ribu, ya.']); } },
    { t: `Cuci gelas dua jam, upah ${rp(45)}`, kunci: T.cuci ? 'Gelasnya sudah bersih' : s.tenaga < 12 ? 'Kamu terlalu capek' : jam > 21 && 'Sudah mau tutup', aksi: () => { T.cuci = T.kafe = true; g.lewat(120); g.lelah(12); g.dapat(45, 'Cuci gelas di kafe'); return LAYAR('Delapan puluh gelas. Tiga belas masih penuh, difoto lalu ditinggal.', ['barista', 'Ini upahnya. Kalau mau dibayar kopi, dapatnya satu setengah gelas.']); } },
    { t: 'Pamit' }] };
};
export const warteg = (g) => {
  const s = g.s, T = s.tanda, jam = g.jam(); if (jam < BUKA_WARTEG[0] || jam >= BUKA_WARTEG[1]) return LAYAR('Lampunya mati. Di kacanya tertulis: “Besok buka, asal cabai turun.”');
  return { baris: [['warteg', T.warteg ? 'Nambah, Mas? Nasinya masih ngebul.' : 'Makan sini apa bungkus? Tunjuk saja, jangan malu. Harganya murah semua.']], pilihan: [
    { t: 'Nasi telur', harga: 11, pokok: true, aksi: () => { T.warteg = true; g.bayar(11, 'Warteg Bahagia', 'pokok'); g.lewat(20); g.makan(32, 1); return LAYAR('Telurnya dibelah dua sejak harganya naik. Kuahnya ditambah supaya tidak kelihatan.'); } },
    { t: 'Nasi ayam dan es teh', harga: 21, pokok: true, aksi: () => { T.warteg = true; g.bayar(21, 'Warteg Bahagia', 'pokok'); g.lewat(25); g.makan(48, 1); return LAYAR('Bapak di sebelahmu melirik piringmu, lalu piringnya. Dia memesan kuah opornya saja.', ['warteg', 'Kuahnya gratis, Pak. Tambah saja.']); } },
    { t: 'Cuci piring satu jam, dibayar makan', kunci: T.piring ? 'Piringnya sudah bersih' : s.tenaga < 10 ? 'Kamu terlalu capek' : jam > 20.5 && 'Sudah mau tutup', aksi: () => { T.piring = T.warteg = true; g.lewat(60); g.lelah(8); g.makan(34, 1); return LAYAR('Enam puluh piring. Yang makan tiga puluh orang. Tidak ada yang bertanya.', ['warteg', 'Duduk, makan. Ambil telurnya juga. Yang kerja jangan makan sayur doang.']); } },
    { t: 'Ngobrol', aksi: () => { g.lewat(10); return LAYAR(...[[['warteg', 'Kemarin orang kantor pajak makan di sini, Mas. Dia tanya saya punya izin usaha apa enggak.'], ['warteg', 'Saya belum punya. Besoknya langsung datang surat tagihan.']], [['warteg', 'Bahan naik semua, tapi saya enggak berani naikkan harga. Jadi sendok sayurnya saya kecilkan.'], 'Sendok sayurnya memang jadi kecil.']][s.hari % 2]); } },
    { t: 'Pamit' }] };
};
export const nasiGoreng = (g) => ({ baris: [['nasgor', 'Nasi gorengnya mau pedas apa enggak, Mas?']], pilihan: [
  { t: 'Nasi goreng', harga: 15, pokok: true, aksi: () => { g.bayar(15, 'Nasi goreng', 'pokok'); g.lewat(20); g.makan(38, 1); return LAYAR('Wajannya berbunyi, lampunya bergoyang, dan untuk dua puluh menit tidak ada yang menagihmu.', ['nasgor', 'Kerupuknya saya tambah. Kelihatannya hari ini panjang.']); } },
  { t: 'Ngobrol', aksi: () => { g.lewat(10); return LAYAR(...[[['nasgor', 'Dulu saya di pabrik, Mas. Pabriknya pindah. Saya enggak diajak.'], ['nasgor', 'Sekarang saya jualan sendiri. Capek, tapi enggak ada yang memecat.']], [['nasgor', 'Buat jualan di trotoar ini saya bayar dua kali, Mas. Ke petugas, sama ke preman.'], 'Dia menghela napas, lalu lanjut memasak.']][g.s.hari % 2]); } },
  { t: 'Pamit' }] });
