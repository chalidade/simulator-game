import { rp } from './data.js';
import { TEMPAT } from './peta.js';

// Dua jalan hidup di Season 1: jalan warga dan jalan gelap. Isinya cerita tambahan di antara cerita utama, arahan di menu Diriku,
// penghasilan tetap dari kedua jalan, dan bos preman yang melirik pemain sesudah dia menang berkelahi. Uang dalam ribuan rupiah.
// Keadaannya di s.cerita: q (jawaban), arah (kejadian di jalan), tetap: { katering, setoran, belanja, terminal } hari mulainya, bos: { tahap, hari, ... }, menang.
export const JALAN = {
  katering: 25, belanja: 20, setoran: 60, terminal: 120, razia: { setoran: [.1, 150], terminal: [.15, 250] },
  amplop: 75, gas: { modal: 40, balik: 65, borong: 100, jual: 220 }, bansos: 150, agen: 200, dana: { baik: 60, gelap: 180 }, borongan: { rata: 150, sunat: 320, sendiri: 220 },
  motor: { baik: 100, gelap: 400, polisi: .25 }, modal: 100, timbangan: 250, saksi: { baik: 100, gelap: 500 }, tas: 600,
  bos: { peluang: .35, pasti: 3, batas: 5, muka: 100, antar: 350, polisi: .15, lapor: 150, isi: 900, sayembara: 500, coba: 3 },
};
// kena: ketahuan atau tidak. Kalau pemain mengerjakannya sendiri (tantangan.js), yang menentukan keterampilannya, bukan peluang
const J = JALAN, layar = (t) => ['layar', t], q = (g) => (g.s.cerita.q ??= {}), kena = (g, p) => (g.coba ? !g.coba.menang : g.acak() < p), di = (id) => [...TEMPAT[id].di], WARUNG = [2.3, -3.3], PASAR = [-46.5, 12.2];      // PASAR: menjauh dari tempat misi “Bukan aku”
const sakit = (g) => { g.s.sehat = Math.max(1, g.s.sehat - 1); g.kabar('Sehatmu turun', 'buruk'); };
const kotor = (g, n = 1) => { g.s.jejakKotor += n; }, tetap = (g, id) => { (g.s.cerita.tetap ??= {})[id] = g.s.hari; };

/** Jawaban yang condong ke salah satu jalan. Yang tidak disebut ada di tengah. */
const ARAH = {
  aman: { tolak: 1, perantara: -1 }, banjir: { bantu: 1, gerobak: -1 }, slot: { temani: 1, main: -1 }, dodi: { ketemu: 1, lunas: 1 }, adu: { bantah: 1, fitnah: -1 }, setoran: { telusuri: 1, kumpul: -1 }, jatah: { bayar: 1, warga: 1 }, rapat: { lawan: 1, jual: -1 },
  tawaran: { katering: 1, amplop: -1 }, gas: { antar: 1, borong: -1 }, bansos: { hitung: 1, jual: -1 }, agen: { temani: 1, antar: -1 }, dana: { bantu: 1, pungut: -1 }, borongan: { rata: 1, sunat: -1 }, motor: { lapor: 1, jual: -1 }, timbangan: { bareng: 1, kurangi: -1 }, saksi: { jujur: 1, bayaran: -1 }, tas: { foto: 1, simpan: -1 },
  bos: { tolak: 1, lapor: 1, keluar: 1, kerja: -1, kabur: -1, pegang: -1 },
};
export const NAMA_JALAN = { baik: 'Jalan warga', gelap: 'Jalan gelap' };
/** Dipanggil tiap kali cerita dijawab, supaya pemain tahu dia sedang berjalan ke mana. */
export function kabarArah(g, id, jawab) { const n = ARAH[id]?.[jawab]; if (n) g.kabar(n > 0 ? 'Kamu makin dekat ke jalan warga' : 'Kamu makin dekat ke jalan gelap', n > 0 ? 'baik' : 'buruk'); }
/** Jawabannya, dan hari berapa dijawab: judul dan catatan akhir hari mengikuti harinya. */
export const pilih = (g, id, jawab) => { q(g)[id] = jawab; (g.s.cerita.kapan ??= {})[id] = g.s.hari; kabarArah(g, id, jawab); };
/** Seberapa jauh di tiap jalan. Kejadian di jalan dihitung setengah. */
export function jalan(g) {
  const a = g.s.cerita.arah ?? {}, l = Object.entries(q(g)).map(([id, j]) => ARAH[id]?.[j] ?? 0), baik = l.filter((n) => n > 0).length + Math.floor((a.baik ?? 0) / 2), gelap = l.filter((n) => n < 0).length + Math.floor((a.gelap ?? 0) / 2);
  return { baik, gelap, condong: baik - gelap > 1 ? 'baik' : gelap - baik > 1 ? 'gelap' : null };
}
/** Arahan di menu Diriku: [judul, isi, keterangan]. perlu: syarat dari babak.js. */
export function arahan(g, { bukti, perlu, berikut }) {
  const s = g.s, a = jalan(g), kini = a.condong === 'baik' ? 'Kamu condong ke jalan warga' : a.condong === 'gelap' ? 'Kamu condong ke jalan gelap' : a.baik + a.gelap ? 'Kamu belum condong ke mana-mana' : 'Belum memilih jalan';
  return [
    [kini, '', 'Beberapa pilihan diberi tanda jalan warga atau jalan gelap. Kamu boleh berganti jalan kapan saja, tapi warga ingat perbuatanmu.'],
    [NAMA_JALAN.baik, `${a.baik} langkah`, `Uangnya sedikit, tapi banyak yang membantumu. Kumpulkan ${perlu.bukti} bukti (kamu ${bukti}) dan nama baik ${perlu.nama} (kamu ${s.nama}) untuk membongkar kecurangan Bang Rompal di hari ke-31.`],
    [NAMA_JALAN.gelap, `${a.gelap} langkah`, `Uangnya besar, tapi kamu bisa ditangkap polisi. Bang Rompal mengajakmu kalau kamu sudah ${perlu.jejak} kali berbuat curang (kamu ${Math.min(s.jejakKotor, 99)}). Tiga kali ditangkap, tamat.`],
    ['Pilihan berikutnya', '', berikut],
  ];
}

// ---- sepuluh hari yang tadinya kosong ----------------------------------------------------------------
const dua = (g) => ({
  baris: [layar('Bu Tini dan Bang Rompal menunggumu di warung. Dua-duanya mau menawarimu kerja.'), ['tini', 'Kantor di seberang pesan nasi kotak tiap hari. Saya yang masak, kamu yang antar. Untungnya kecil, tapi dapat tiap hari.'], ['rompal', 'Kerja sama Abang saja. Antar amplop tiap hari. Bayarannya dua kali lebih besar.'], ['tini', 'Hati-hati. Amplop itu surat tagihan utang. Kerjanya menakut-nakuti orang.'], layar('Kamu harus memilih: uang sedikit tapi jujur, atau uang banyak tapi merugikan tetangga.')],
  pilihan: [
    { main: 'katering', t: `Pegang katering Bu Tini, ${rp(J.katering)} sehari`, jalur: 'baik', aksi: () => { pilih(g, 'tawaran', 'katering'); tetap(g, 'katering'); g.namaBaik(1); g.dekat('tini', 1); return { baris: [['tini', 'Terima kasih. Tiap hari ada dua puluh kotak yang harus diantar, ya.'], ['rompal', 'Pilih nasi, ya? Ingat, usaha nasi juga harus bayar uang aman ke Abang.']] }; } },
    { main: 'antarAmplop', t: `Antar amplop, ${rp(J.amplop)} sekarang, lalu ${rp(J.setoran)} sehari`, jalur: 'gelap', aksi: () => { pilih(g, 'tawaran', 'amplop'); tetap(g, 'setoran'); g.dapat(J.amplop, 'Antar amplop'); g.namaBaik(-1); kotor(g); return { baris: [['rompal', 'Amplopnya jangan dibuka. Antar saja ke alamatnya, lalu pulang.'], layar('Bu Tini kecewa. Dia mengambil gelas tehmu, padahal belum habis.')] }; } },
    { t: 'Dua-duanya tidak', aksi: () => { pilih(g, 'tawaran', 'tidak'); return { baris: [layar('Kamu menolak dua-duanya. Bu Tini kecewa, dan Bang Rompal mencatat namamu.')] }; } }],
});
const gasLangka = (g) => ({
  baris: [layar('Orang mengantre panjang untuk membeli gas. Di pintu toko ada tulisan “KOSONG”. Padahal di dalam masih banyak tabung.'), ['agen', 'Saya bilang kosong supaya harganya naik. Kalau kamu punya uang, saya jual.'], ['sum', 'Dari kemarin saya enggak bisa masak. Anak saya cuma makan roti.']],
  pilihan: [
    { main: 'gas', t: 'Belikan gas untuk warga, lalu antar (2 jam)', jalur: 'baik', harga: J.gas.modal, aksi: () => { pilih(g, 'gas', 'antar'); g.bayar(J.gas.modal, 'Talangan gas warga'); g.lewat(120); g.lelah(15); g.dapat(J.gas.balik, 'Gas dan ongkos antar'); g.namaBaik(1); return { baris: [layar('Kamu mengantar tujuh tabung ke tujuh rumah. Warga membayar harga resmi, ditambah ongkos antar.'), ['sum', 'Kompor saya nyala lagi. Terima kasih, ya. Malam ini anak saya bisa makan nasi.']] }; } },
    { main: 'timbun', t: `Borong, jual ke warga dua kali harga, ${rp(J.gas.jual)}`, jalur: 'gelap', harga: J.gas.borong, aksi: () => { pilih(g, 'gas', 'borong'); g.bayar(J.gas.borong, 'Borong gas'); kotor(g); if (kena(g, .25)) { g.namaBaik(-2); return { baris: [layar('Petugas Satpol PP datang waktu kamu sedang menyusun tabung gas.'), ['satpol', 'Ini gas bantuan pemerintah. Tidak boleh ditimbun. Semuanya saya sita.'], layar('Semua tabungmu diambil. Uang modalmu hilang.')] }; } g.dapat(J.gas.jual, 'Jual gas dua kali harga'); g.namaBaik(-1); return { baris: [layar('Sorenya semua tabung habis terjual. Warga terpaksa membeli karena tidak bisa masak.'), ['sum', '(membayar) Mahal sekali. Padahal kamu tetangga saya sendiri.']] }; } },
    { t: 'Pulang, makan mi yang direndam', aksi: () => { pilih(g, 'gas', 'biar'); return { baris: [layar('Tanpa gas, kamu makan mi yang cuma direndam air. Warga masih antre di pasar.')] }; } }],
});
const kardusBansos = (g) => ({
  adegan: 'kisah-bansos',
  baris: [layar('Truk bantuan datang ke gang, membawa kardus berisi sembako untuk warga.'), ['rt', 'Harusnya ada empat puluh kardus. Ini cuma dua puluh enam. Empat belas kardus hilang.'], ['petugas', 'Yang empat belas menyusul, Pak. Katanya begitu juga tahun lalu.'], layar('Pak RT takut menegur petugas. Dia memintamu membagikan kardusnya.')],
  pilihan: [
    { main: 'bagiRata', t: 'Hitung di depan warga, lalu bagi rata', jalur: 'baik', kegiatan: 'kisah-bansos-rata', aksi: () => { pilih(g, 'bansos', 'hitung'); g.lewat(90); g.namaBaik(2); g.makan(20, 1); return { baris: [['kamu', 'Dua puluh enam kardus, empat puluh rumah. Dibuka semua, dibagi di sini.'], layar('Warga menghitung bersama-sama. Semua orang sekarang tahu ada kardus yang hilang.'), ['kakek', 'Baru kali ini semua rumah dapat bagian. Terima kasih, Nak.']] }; } },
    { main: 'sisihkan', t: `Sisihkan lima kardus, jual ${rp(J.bansos)}`, jalur: 'gelap', aksi: () => { pilih(g, 'bansos', 'jual'); g.dapat(J.bansos, 'Jual kardus bantuan'); kotor(g, 2); const akibat = { sesudah: 'kisah-bansos-jual', sesudahBaris: 0 }; if (kena(g, .35)) { g.namaBaik(-3); return { ...akibat, baris: [layar('Pembelinya membuka kardus itu di warung. Di dalamnya ada kertas dengan nama Kakek Darmo.'), ['tini', 'Ini jatah Kakek Darmo. Tega kamu menjual jatah orang tua?']] }; } return { ...akibat, baris: [layar('Kamu menjual lima kardus. Tidak ada yang tahu, tapi lima rumah tidak dapat bantuan.'), ['petugas', '(menepuk bahumu) Pintar juga kamu. Di kantor saya caranya juga begitu.']] }; } },
    { t: 'Ambil jatahmu, lalu pulang', aksi: () => { pilih(g, 'bansos', 'jatah'); g.makan(20, 1); return { sesudah: 'kisah-bansos-jatah', sesudahBaris: 0, baris: [layar('Isinya cuma beras dua kilo, dan sepuluh stiker bergambar wajah pejabat.')] }; } }],
});
const agenKerja = (g) => ({
  baris: [layar('Mbak Sum dan keponakannya duduk di halte bersama Mas Cepat, si calo surat. Sekarang dia jadi agen kerja.'), ['cepat', 'Kerja di luar negeri, gajinya sepuluh kali lipat. Paspornya nanti saya yang pegang.'], ['sum', 'Keponakan saya mau berangkat besok. Kamu lebih paham surat-surat. Ini aman, kan?'], layar('Kamu curiga. Alamat kantor agen itu tidak jelas, dan suratnya tidak punya nomor izin.')],
  pilihan: [
    { main: 'izinAgen', t: 'Temani periksa izinnya ke Layanan warga (3 jam)', jalur: 'baik', aksi: () => { pilih(g, 'agen', 'temani'); g.lewat(180); g.namaBaik(2); return { baris: [['petugas', 'Perusahaan ini tidak punya izin. Jangan berangkat. Ini penipuan.'], ['sum', '(memegang tangan keponakannya) Untung diperiksa dulu. Ayo kita pulang.'], layar('Waktu kalian kembali ke halte, Mas Cepat sudah kabur.')], pilihan: [{ t: 'Pulang bareng', aksi: () => { g.dapat(50, 'Terima kasih keluarga Mbak Sum'); return { baris: [['sum', 'Ini buat kamu. Jangan ditolak. Kamu sudah menyelamatkan keponakan saya.']] }; } }] }; } },
    { t: `Yakinkan dia berangkat, komisi ${rp(J.agen)}`, jalur: 'gelap', aksi: () => { pilih(g, 'agen', 'antar'); g.dapat(J.agen, 'Komisi agen'); kotor(g, 2); g.namaBaik(-1); return { baris: [['kamu', 'Bagus, Mbak. Sudah saya baca.'], ['sum', 'Alhamdulillah. Kalau kamu yang bilang, saya tenang.'], layar('Mas Cepat membayarmu. Kamu tahu surat-surat itu mencurigakan, tapi kamu tidak bilang ke Mbak Sum.')] }; } },
    { t: '“Saya kurang paham, Mbak.”', aksi: () => { pilih(g, 'agen', 'diam'); return { baris: [layar('Sebenarnya kamu tahu itu mencurigakan. Tapi kamu diam, lalu pergi naik bis.')] }; } }],
});
const danaBanjir = (g) => ({
  baris: [layar('Warga yang rumahnya kebanjiran bisa minta uang ganti rugi. Tapi formulirnya tebal, dua belas halaman.'), ['rt', 'Formulirnya harus ditulis empat kali, dan harus ada foto rumah sebelum banjir. Warga banyak yang bingung.'], ['warga', 'Kamu pintar menulis, kan? Tolong isikan punya saya, ya. Saya enggak paham.']],
  pilihan: [
    { main: 'formulir', t: 'Isikan formulir satu gang (3 jam)', jalur: 'baik', aksi: () => { pilih(g, 'dana', 'bantu'); g.lewat(180); g.lelah(8); g.namaBaik(2); g.dapat(J.dana.baik, 'Honor kas gang'); return { baris: [layar('Kamu mengisi dua puluh dua formulir. Tanganmu pegal, tapi semua warga bisa minta ganti rugi.'), ['rt', 'Ini sedikit uang dari kas gang, sebagai ucapan terima kasih.']] }; } },
    { t: `Minta bayaran dari warga, dapat ${rp(J.dana.gelap)}`, jalur: 'gelap', aksi: () => { pilih(g, 'dana', 'pungut'); g.dapat(J.dana.gelap, 'Biaya administrasi'); kotor(g); if (kena(g, .35)) { g.namaBaik(-3); return { baris: [layar('Siangnya Mas Yanto bertanya ke kantor Layanan warga, apa benar formulirnya harus bayar.'), ['petugas', 'Formulirnya gratis, Mas. Siapa yang minta bayar?'], layar('Sekarang satu gang tahu kamu menipu mereka.')] }; } g.namaBaik(-1); return { baris: [layar('Kamu meminta sepuluh ribu dari tiap rumah. Padahal formulirnya gratis. Mereka percaya dan membayar.'), ['warga', 'Cuma sepuluh ribu? Tahun lalu kami disuruh bayar dua puluh ribu.']] }; } },
    { t: 'Isi punyamu sendiri', aksi: () => { pilih(g, 'dana', 'sendiri'); g.lewat(20); return { baris: [layar('Pertanyaan terakhirnya aneh: “Apakah Anda puas dengan banjirnya?”')] }; } }],
});
const boronganPasar = (g) => ({
  baris: [['gino', 'Ada tiga truk yang harus dibongkar hari ini. Kamu yang memimpin kulinya. Bayarannya satu amplop untuk semua.'], ['kamu', 'Bayarannya?'], ['gino', 'Uangnya saya kasih ke kamu. Kamu yang bagi ke para kuli. Mau dibagi berapa, terserah kamu.'], layar('Dodi dan empat kuli lain sudah siap bekerja.')],
  pilihan: [
    { main: 'borongan', t: `Bagi rata, bagianmu ${rp(J.borongan.rata)}`, jalur: 'baik', kunci: g.s.tenaga < 25 && 'Kamu terlalu capek. Makan dulu', aksi: () => { pilih(g, 'borongan', 'rata'); g.lewat(180); g.lelah(25); g.dapat(J.borongan.rata, 'Borongan pasar'); g.namaBaik(1); g.dekat('dodi', 1); return { baris: [layar('Kamu membuka amplop itu di depan semua orang, dan membaginya sama rata.'), ['dodi', 'Banyak banget! Biasanya upah kami dipotong. Makasih, bro.']] }; } },
    { t: `Potong upah mereka, bagianmu ${rp(J.borongan.sunat)}`, jalur: 'gelap', kunci: g.s.tenaga < 12 && 'Kamu terlalu capek. Makan dulu', aksi: () => { pilih(g, 'borongan', 'sunat'); g.lewat(180); g.lelah(10); g.dapat(J.borongan.sunat, 'Potongan upah kuli'); g.namaBaik(-2); g.dekat('dodi', -1); kotor(g); return { baris: [['kamu', 'Dipotong uang kebersihan.'], ['dodi', 'Alasan lu sama kayak mandor yang dulu motong upah lu.']] }; } },
    { main: 'borongan', t: `Kerjakan berdua saja, ${rp(J.borongan.sendiri)}`, kunci: g.s.tenaga < 45 ? 'Tenagamu tidak cukup untuk ini' : g.s.sehat < 3 && 'Kamu sedang sakit', aksi: () => { pilih(g, 'borongan', 'sendiri'); g.lewat(300); g.lelah(45); sakit(g); g.dapat(J.borongan.sendiri, 'Borongan pasar'); return { baris: [layar('Kamu membongkar tiga truk cuma berdua. Uangnya banyak, tapi badanmu sakit semua.'), ['gino', 'Jangan dipaksa begitu. Kalau punggungmu rusak, kamu enggak bisa kerja lagi.']] }; } },
    { t: 'Tolak', aksi: () => { pilih(g, 'borongan', 'tidak'); return { baris: [['gino', 'Ya sudah, saya cari orang lain.']] }; } }],
});
const motorMurah = (g) => ({
  baris: [layar('Di Tepi kali ada empat motor tanpa pelat nomor. Sepertinya motor curian. Di salah satunya masih ada stiker sekolah anak pemiliknya.'), ['penadah', 'Kamu kenal banyak orang, kan? Bantu saya jual motor ini. Suratnya nyusul.'], ['kamu', 'Nyusul dari mana?'], ['penadah', 'Enggak usah tanya-tanya. Kamu mau uangnya atau enggak?']],
  pilihan: [
    { main: 'nomorMesin', t: 'Catat nomor mesinnya, lalu lapor', jalur: 'baik', aksi: () => { pilih(g, 'motor', 'lapor'); g.lewat(60); g.namaBaik(2); g.dapat(J.motor.baik, 'Hadiah pemilik motor'); return { baris: [layar('Kamu pura-pura menawar sambil mencatat nomor mesinnya, lalu melapor. Pemiliknya langsung datang.'), ['warga', 'Ini motor saya yang hilang! Terima kasih banyak! (memberimu uang) Tolong diterima.']] }; } },
    { t: `Carikan pembeli, komisi ${rp(J.motor.gelap)}`, jalur: 'gelap', aksi: () => { pilih(g, 'motor', 'jual'); kotor(g, 2); if (kena(g, J.motor.polisi)) { g.naikDicari(3); g.namaBaik(-2); return { baris: [layar('Ternyata calon pembelinya polisi yang sedang menyamar.'), ['polisi', 'Ini motor curian. Kamu ikut saya ke kantor!'], layar('Kamu kabur lewat jalan setapak. Tapi polisi sudah hafal wajahmu, dan sekarang mencarimu.')] }; } g.dapat(J.motor.gelap, 'Komisi motor tanpa surat'); return { baris: [layar('Motornya laku dalam dua jam. Pembelinya tahu itu motor curian, dan dia tidak peduli.'), ['pembeli', 'Stiker sekolahnya bisa dicabut, kan?']] }; } },
    { t: 'Pergi, kamu tidak lihat apa-apa', aksi: () => { pilih(g, 'motor', 'pergi'); return { baris: [layar('Kamu pergi dan tidak melapor. Tapi kamu terus teringat stiker sekolah di motor itu.')] }; } }],
});
const timbanganPasar = (g) => ({
  baris: [layar('Harga beras naik lagi. Bu Tini dan Bang Udin, penjual beras, masing-masing punya tawaran untukmu.'), ['tini', 'Kalau satu gang beli beras bersama-sama, harganya lebih murah. Kami butuh orang jujur untuk memegang uangnya. Kamu mau?'], ['udin', 'Bantu saya jualan saja. Timbangan saya sudah diubah. Pembeli bayar sekilo, tapi cuma dapat sembilan ons. Untungnya kita bagi.']],
  pilihan: [
    { main: 'timbangJujur', t: `Modali belanja bareng, untung ${rp(J.belanja)} sehari`, jalur: 'baik', harga: J.modal, kunci: g.s.nama < 3 && 'Nama baikmu belum cukup untuk dititipi uang', aksi: () => { pilih(g, 'timbangan', 'bareng'); g.bayar(J.modal, 'Modal belanja bareng'); tetap(g, 'belanja'); g.namaBaik(1); return { baris: [layar('Sebelas rumah ikut belanja bersama. Catatan uangnya kamu gantung di warung, supaya semua orang bisa memeriksa.'), ['tini', 'Kalau digantung di situ, semua orang bisa baca.'], ['kamu', 'Itu gunanya, Bu.']] }; } },
    { main: 'timbangCurang', t: `Bantu Bang Udin mencurangi pembeli, ${rp(J.timbangan)}`, jalur: 'gelap', aksi: () => { pilih(g, 'timbangan', 'kurangi'); kotor(g); g.lewat(120); g.dapat(J.timbangan, 'Timbangan sembilan ons'); if (kena(g, .3)) { g.namaBaik(-3); return { baris: [['sum', 'Berasnya saya timbang lagi di rumah. Kurang satu ons! Kamu menipu saya, ya?']] }; } g.namaBaik(-1); return { baris: [layar('Empat puluh pembeli tidak sadar berasnya dikurangi. Uangnya masuk ke kantongmu.'), ['udin', 'Kamu berbakat. Kapan-kapan bantu saya lagi, ya.']] }; } },
    { t: 'Beli sekilo, lalu pulang', aksi: () => { pilih(g, 'timbangan', 'biasa'); return { baris: [layar('Beras yang kamu beli terasa ringan. Sepertinya timbangannya curang.')] }; } }],
});
const saksiMata = (g) => ({
  adegan: 'kisah-saksi',
  baris: [layar('Tadi pagi kamu melihat sebuah mobil mewah menabrak motor Mas Yanto yang sedang berhenti. Sekarang mereka semua ada di kantor Layanan warga.'), ['pejabat', 'Motor dia yang menabrak mobil saya. Dia harus ganti rugi!'], ['yanto', 'Saya berhenti, Pak. Saya ditabrak waktu berhenti.'], ['polisi', 'Ada saksinya?'], layar('Sopir mobil itu diam-diam memberimu amplop tebal, supaya kamu berbohong. Mas Yanto melihatmu, berharap kamu jujur.')],
  pilihan: [
    { main: 'saksi', t: 'Katakan yang kamu lihat', jalur: 'baik', aksi: () => { pilih(g, 'saksi', 'jujur'); g.lewat(60); g.namaBaik(2); g.dekat('yanto', 2); g.dapat(J.saksi.baik, 'Patungan pangkalan ojol'); return { baris: [['kamu', 'Motornya berhenti. Mobilnya yang jalan.'], ['pejabat', 'Kamu tahu saya siapa?'], ['kamu', 'Yang nabrak, Pak.'], layar('Mas Yanto bebas dari tuduhan. Teman-teman ojolnya mengumpulkan uang untukmu, sebagai terima kasih.')] }; } },
    { t: `Ambil amplopnya, ${rp(J.saksi.gelap)}`, jalur: 'gelap', aksi: () => { pilih(g, 'saksi', 'bayaran'); g.dapat(J.saksi.gelap, 'Amplop dari sopir mobil'); g.namaBaik(-2); g.dekat('yanto', -3); kotor(g, 2); return { baris: [['kamu', 'Motornya yang nabrak, Pak.'], layar('Karena kesaksianmu, Mas Yanto yang disalahkan. Dia harus membayar ganti rugi.'), ['yanto', 'Gue kira lu teman gue.']] }; } },
    { t: '“Saya tidak lihat jelas.”', aksi: () => { pilih(g, 'saksi', 'kabur'); g.dekat('yanto', -1); return { baris: [['polisi', 'Kamu ada di sana, tapi tidak lihat? Matamu minus?'], ['kamu', 'Saya tidak pakai kacamata, Pak.'], layar('Mas Yanto tahu kamu melihat semuanya. Dia kecewa.')] }; } }],
});
const tasTitipan = (g) => ({
  baris: [layar(`Bang Rompal menunggumu di mulut gang. Dia membawa tas olahraga yang berat.`), ['rompal', 'Abang titip tas ini semalam di kamarmu. Jangan dibuka. Besok Abang ambil.'], ['kamu', 'Isinya apa, Bang?'], ['rompal', 'Kamu enggak perlu tahu. Simpan saja, nanti Abang bayar.'], layar('Dari suaranya, sepertinya tas itu penuh kertas.')],
  pilihan: [
    { main: 'fotoTas', t: 'Terima, lalu foto isinya diam-diam', jalur: 'baik', aksi: () => { pilih(g, 'tas', 'foto'); (g.s.cerita.bukti ??= []).push('tas'); g.kabar('Bukti baru untuk hari ke-31', 'baik'); if (kena(g, .25)) { sakit(g); return { sesudah: 'kisah-tas-foto', sesudahBaris: 0, baris: [layar('Isinya ratusan kuitansi kosong yang sudah ditandatangani warga. Bang Rompal bisa mengisi sendiri jumlah utangnya. Semuanya kamu foto.'), ['rompal', '(paginya) Kamu buka tasnya, ya?'], layar('Bang Rompal curiga dan memukulmu. Tapi dia tidak tahu kamu punya fotonya.')] }; } return { sesudah: 'kisah-tas-foto', sesudahBaris: 0, baris: [layar('Isinya ratusan kuitansi kosong yang sudah ditandatangani warga. Bang Rompal bisa mengisi sendiri jumlah utangnya.'), layar('Kamu memotret semuanya, lalu menutup tasnya seperti semula. Bang Rompal tidak curiga.')] }; } },
    { main: 'sembunyikanTas', t: `Simpan tasnya, dapat ${rp(J.tas)}`, jalur: 'gelap', aksi: () => { pilih(g, 'tas', 'simpan'); kotor(g, 2); if (kena(g, .2)) { g.naikDicari(3); g.bayar(200, 'Uang damai penggeledahan', 'wajib'); return { baris: [layar('Jam sebelas malam petugas memeriksa semua kamar di gang. Tas itu ditemukan di kamarmu.'), layar(`Tasnya disita, dan kamu harus membayar ${rp(200)}. Sekarang polisi mencurigaimu. Bang Rompal tidak mau mengganti.`)] }; } g.dapat(J.tas, 'Titipan tas'); return { baris: [layar('Bang Rompal mengambil tasnya sebelum subuh, dan membayarmu.'), ['rompal', 'Bagus, kamu enggak banyak tanya. Abang suka orang seperti kamu.']] }; } },
    { t: 'Tolak', aksi: () => { pilih(g, 'tas', 'tolak'); g.namaBaik(1); return { baris: [['rompal', 'Enggak apa-apa. Tapi nanti malam tanggal 31 Abang menagih semua utang. Pikirkan mau bela siapa.']] }; } }],
});

const titik = (nama, tempat, jam, orang = [], r = 2.8, hadir) => ({ nama, di: Array.isArray(tempat) ? tempat : di(tempat), r, jam, orang, hadir });
/** Bentuknya sama dengan QUEST di babak.js. orang: yang tampak berdiri di sana, [rupa, samping, depan, hadap]. */
export const QUEST_JALAN = [
  { id: 'tawaran', hari: 8, node: dua, titik: titik('Dua tawaran', WARUNG, [7, 20], [], 1.6), siapa: 'tini', tujuan: 'Bu Tini dan Bang Rompal sama-sama menawarkan kerja. Datang ke warung sebelum jam 20.00', diam: (g) => pilih(g, 'tawaran', 'tidak') },
  { id: 'gas', hari: 9, node: gasLangka, titik: titik('Antrean gas', PASAR, [7, 17], [[1, -1.2, 0, 0], [2, 1.2, .2, .4]]), siapa: 'agen', tujuan: 'Gas di gang habis. Datang ke antrean gas di pasar, sebelum jam 17.00', diam: (g) => pilih(g, 'gas', 'biar') },
  { id: 'bansos', hari: 11, node: kardusBansos, titik: titik('Truk bantuan', [-1.25, 1.75], [8, 17], [], 2.2, { rt: [-1.55, .55], heru: [-.75, 2.75] }), siapa: 'rt', tujuan: 'Truk bantuan datang di mulut gang, tapi jumlah kardusnya kurang. Datang sebelum jam 17.00', diam: (g) => pilih(g, 'bansos', 'jatah') },
  { id: 'agen', hari: 12, node: agenKerja, titik: titik('Keponakan Mbak Sum', 'halte', [9, 16], [[0, .9, 0, -.6]]), siapa: 'cepat', tujuan: 'Keponakan Mbak Sum mau dibawa kerja ke luar negeri. Temui di halte sebelum jam 16.00', diam: (g) => pilih(g, 'agen', 'diam') },
  { id: 'dana', hari: 14, node: danaBanjir, titik: titik('Formulir banjir', WARUNG, [8, 16], [], 1.6), siapa: 'rt', tujuan: 'Formulir ganti rugi banjir dibagikan di warung, sampai jam 16.00', diam: (g) => pilih(g, 'dana', 'sendiri') },
  { id: 'borongan', hari: 15, node: boronganPasar, titik: titik('Borongan tiga truk', PASAR, [13, 18], [[3, -1.1, 0, .3], [2, 1.2, 0, -.3]]), siapa: 'gino', tujuan: 'Mandor Gino butuh orang untuk memimpin bongkar truk di pasar, jam 13.00 sampai 18.00', diam: (g) => pilih(g, 'borongan', 'tidak') },
  { id: 'motor', hari: 17, node: motorMurah, titik: titik('Motor tanpa pelat', [-98, -113.8], [9, 18], [['l3', 0, -.65, 0]]), siapa: 'penadah', tujuan: 'Ada yang menjual motor tanpa surat di Tepi kali. Datang sebelum jam 18.00', diam: (g) => pilih(g, 'motor', 'pergi') },
  { id: 'timbangan', hari: 18, node: timbanganPasar, titik: titik('Harga beras', PASAR, [7, 17], [[1, 1.1, 0, -.4]]), siapa: 'tini', tujuan: 'Harga beras naik. Bu Tini dan Bang Udin menunggumu di pasar, sebelum jam 17.00', diam: (g) => pilih(g, 'timbangan', 'biasa') },
  { id: 'saksi', hari: 22, node: saksiMata, titik: titik('Kamu saksinya', 'layanan', [9, 17], [['polisi', -1.1, 0, .3]], 2.8, { heru: null }), siapa: 'polisi', tujuan: 'Mas Yanto ditabrak mobil, dan kamu saksinya. Temui dia di kantor Layanan warga, sebelum jam 17.00', diam: (g) => { pilih(g, 'saksi', 'kabur'); g.dekat('yanto', -1); } },
  { id: 'tas', hari: 26, node: tasTitipan, titik: titik('Titipan Bang Rompal', [-.4, 2.6], [16, 21], [], 2.2), siapa: 'rompal', tujuan: 'Bang Rompal mau menitipkan sesuatu. Dia di mulut gang, jam 16.00 sampai 21.00', diam: (g) => pilih(g, 'tas', 'lewat') },
];
export const PAGI_JALAN = {
  // Hari ke-8 sampai ke-22 di sini cuma untuk simpanan lama yang berhenti di hari yang sekarang dilewati.
  8: [layar('Hari ke-8. Bu Tini dan Bang Rompal sama-sama menunggumu di warung. Mereka mau menawarimu kerja.')],
  11: [layar('Hari ke-11. Ada spanduk baru di mulut gang: “Hari ini pembagian bantuan untuk warga.”')],
  15: [layar('Hari ke-15. Sudah setengah bulan kamu di sini.')],
  17: [layar('Hari ke-17. Ada kertas diselipkan di jemuran: “MOTOR MURAH, TANPA SURAT. DATANG KE TEPI KALI.”')],
  18: [layar('Hari ke-18. Harga bahan makanan naik. Nasi bungkus Bu Tini sekarang cuma pakai telur separuh.')],
  22: [layar('Hari ke-22. Di jalan raya kamu melihat mobil mewah menabrak motor Mas Yanto. Kamu satu-satunya saksi.')],
};
export const JUDUL_JALAN = {
  8: { katering: ['Kerja dengan Bu Tini', 'Untungnya kecil, tapi jujur, dan dapat tiap hari.'], amplop: ['Kerja dengan Bang Rompal', 'Uangnya besar, tapi kamu membantu menakut-nakuti tetangga.'], tidak: ['Menolak dua-duanya', 'Kamu tidak memihak Bu Tini, dan tidak memihak Bang Rompal.'] },
  9: { antar: ['Gas untuk warga', 'Tujuh keluarga bisa memasak lagi karena kamu.'], borong: ['Dua kali harga', 'Kamu untung besar, tapi tetangga jadi tidak suka padamu.'], biar: ['Tidak ada gas', 'Warga masih antre, dan kamu tidak ikut membantu.'] },
  11: { hitung: ['Bantuan dibagi rata', 'Kardusnya kurang, tapi semua rumah dapat bagian.'], jual: ['Menjual bantuan', 'Lima rumah tidak dapat bantuan karena kamu menjualnya.'], jatah: ['Jatah dua kilo', 'Kamu mengambil jatahmu, dan tidak bertanya soal kardus yang hilang.'] },
  12: { temani: ['Selamat dari penipu', 'Keponakan Mbak Sum tidak jadi berangkat dengan agen palsu.'], antar: ['Berbohong ke Mbak Sum', 'Mbak Sum percaya padamu, dan keponakannya berangkat dengan agen palsu.'], diam: ['Pura-pura tidak paham', 'Kamu tahu agen itu mencurigakan, tapi kamu diam.'] },
  14: { bantu: ['Bantu isi formulir', 'Dua puluh dua keluarga bisa minta ganti rugi karena kamu.'], pungut: ['Pungutan liar', 'Formulirnya gratis, tapi kamu meminta bayaran.'], sendiri: ['Formulirmu selesai', 'Tetanggamu masih bingung mengisi formulir mereka.'] },
  15: { rata: ['Dibagi rata', 'Semua kuli dapat upah yang sama, termasuk kamu.'], sunat: ['Memotong upah teman', 'Kamu melakukan hal yang dulu dilakukan padamu.'], sendiri: ['Kerja berdua', 'Uangnya banyak, tapi badanmu sakit.'] },
  17: { lapor: ['Motor kembali', 'Seorang anak bisa diantar sekolah naik motor lagi.'], jual: ['Menjual motor curian', 'Kamu dapat uang dari motor milik orang lain.'], pergi: ['Tidak melapor', 'Kamu melihat motor curian, dan memilih pergi.'] },
  18: { bareng: ['Belanja bersama', 'Warga dapat beras murah, dan percaya padamu.'], kurangi: ['Sembilan ons', 'Kamu membantu Bang Udin menipu pembeli beras.'], biasa: ['Beras mahal', 'Harga beras naik, dan kamu tetap membelinya.'] },
  22: { jujur: ['Saksi yang jujur', 'Mas Yanto selamat dari tuduhan karena kamu berkata jujur.'], bayaran: ['Saksi bayaran', 'Kamu dibayar untuk berbohong, dan Mas Yanto yang menanggung.'], kabur: ['Pura-pura tidak lihat', 'Kamu tidak membela Mas Yanto, padahal kamu melihatnya.'] },
  26: { foto: ['Bukti baru', 'Kamu punya foto kuitansi kosong milik Bang Rompal.'], simpan: ['Menyimpan tas', 'Kamu membantu Bang Rompal menyembunyikan tasnya.'], tolak: ['Menolak titipan', 'Kamu menolak Bang Rompal. Tanggal 31 dia menagih semua utang.'], lewat: ['Tidak datang', 'Bang Rompal menunggumu, tapi kamu tidak datang.'] },
};

// ---- penghasilan tetap ----------------------------------------------------------------------------------
const SUMBER = { katering: 'Katering Bu Tini', belanja: 'Belanja bareng', setoran: 'Setoran Bang Rompal', terminal: 'Jatah terminal' };
/** Hari ditutup: yang jujur perlu nama baik, yang gelap kadang kena razia. Tidak dibayar kalau hari ini dilewati dengan tidur. */
export function tetapMalam(g) {
  const s = g.s, t = s.cerita.tetap; if (!t || s.tanda.bolos || s.tanda.sel || s.tanda.serah || s.tanda.kabur) return;
  for (const id of Object.keys(t)) { if (t[id] >= s.hari) continue; const R = J.razia[id];
    if (!R) { if (s.nama >= 2) g.dapat(J[id], SUMBER[id]); } else if (kena(g, R[0])) { s.tanda.raziaSetoran = id; g.bayar(R[1], `Razia: ${SUMBER[id]}`, 'wajib'); g.namaBaik(-1); s.lirik.n = Math.max(3, s.lirik.n); } else g.dapat(J[id], SUMBER[id]); }
}

// ---- dilirik bos preman ------------------------------------------------------------------------------------
/** Sesudah menang melawan preman. Kemenangan ketiga pasti terlihat. */
export function dilirikBos(g) {
  const c = g.s.cerita; c.menang = (c.menang ?? 0) + 1; if (c.bos || !(kena(g, J.bos.peluang) || c.menang >= J.bos.pasti)) return false;
  c.bos = { tahap: 'undang', hari: g.s.hari }; g.kabar('Om Gun, bos preman terminal, melihat kamu menang berkelahi. Dia tertarik padamu'); return true;
}
/** Anak buahnya datang mencari sesudah kamu menolak, melapor, keluar, atau membawa lari tasnya. */
const musuhi = (g, tahap) => { const b = g.s.cerita.bos; b.tahap = tahap; b.coba = 0; g.dendam(); };
export function bosKalah(g) {
  const b = g.s.cerita.bos; if (!b || b.tahap !== 'lawan' && b.tahap !== 'dikejar') return; const bersih = b.tahap === 'lawan'; b.tahap = 'usai'; b.hasil = bersih ? 'menang' : 'lolos';
  if (bersih) { g.dapat(J.bos.sayembara, 'Sayembara pedagang terminal'); g.namaBaik(2); g.kabar('Om Gun pindah kota. Pedagang terminal patungan untukmu.', 'baik'); } else g.kabar('Anak buah Om Gun berhenti mencarimu.');
}
/** Pagi: masih mencarimu? Sesudah beberapa kali gagal mereka bosan. */
export const bosMencari = (g) => { const b = g.s.cerita.bos; if (!b || b.tahap !== 'lawan' && b.tahap !== 'dikejar') return false; if (g.melompat) return true;      // hari yang dilewati tidak dihitung sebagai pertemuan
  if (++b.coba > J.bos.coba) { b.tahap = 'usai'; b.hasil = 'bosan'; return false; } return true; };

const undangan = (g) => ({
  adegan: 'gun-undang',
  baris: [layar('Om Gun, bos preman terminal, duduk menunggumu. Bajunya rapi dan sepatunya bersih.'), ['gun', 'Jadi kamu yang mengalahkan anak buah saya? (tersenyum) Saya kira orangnya besar.'], ['gun', 'Saya yang menguasai terminal ini. Rompal juga bekerja untuk saya. Saya butuh orang yang berani seperti kamu.'], ['kamu', 'Bapak mau apa?'], ['gun', 'Panggil saya Om. Saya mau kamu bekerja untuk saya.']],
  pilihan: [
    { t: '“Tidak, Om. Yang dipalak itu tetangga saya.”', jalur: 'baik', aksi: () => { pilih(g, 'bos', 'tolak'); g.namaBaik(1); musuhi(g, 'lawan'); return { sesudah: 'gun-tolak', baris: [['gun', 'Sayang sekali. Kalau begitu, anak buah saya akan mencari kamu.'], layar('Anak buah Om Gun akan menyerangmu di jalan. Kalahkan mereka, dan terminal bebas dari Om Gun.')] }; } },
    { t: 'Pura-pura mau, untuk cari tahu rahasianya', jalur: 'baik', aksi: () => { q(g).bos = 'mata'; g.s.cerita.bos.tahap = 'tas'; return { baris: [['kamu', 'Boleh, Om.'], ['gun', 'Cepat sekali jawabnya. (menatapmu lama) Ambil tas saya di depan ruko, lalu antar ke Tepi kali. Jangan dibuka.']] }; } },
    { t: `Terima, uang muka ${rp(J.bos.muka)}`, jalur: 'gelap', aksi: () => { pilih(g, 'bos', 'kerja'); g.s.cerita.bos.tahap = 'tas'; g.dapat(J.bos.muka, 'Uang muka Om Gun'); kotor(g); return { baris: [['gun', 'Bagus. Tugas pertamamu gampang. Ambil tas saya di depan ruko, lalu antar ke Tepi kali. Jangan dibuka.']] }; } },
    { t: 'Minta waktu', aksi: () => ({ baris: [['gun', 'Boleh. Tapi jangan lama-lama. Saya tunggu di terminal ini.']] }) }],
});
const ambilTas = (g) => ({ baris: [layar('Tukang parkir menunjuk tas hitam milik Om Gun.'), layar('Sesudah kamu ambil, kamu bebas memilih mau membawa tas itu ke mana. Ada tiga pilihan.')], pilihan: [{ t: 'Ambil tasnya', aksi: () => { const b = g.s.cerita.bos; b.tahap = 'antar'; b.hari = g.s.hari; g.kabar('Bawa tasnya sebelum hari berakhir'); return { baris: [layar('Tasnya berat. Isinya uang yang dipalak dari para pedagang terminal.'), layar('Bawa ke Tepi kali untuk Om Gun, ke kantor Layanan warga untuk polisi, atau ke terminal untuk kamu ambil sendiri uangnya.')] }; } }, { t: 'Nanti' }] });
const serahOrangnya = (g) => ({ baris: [layar('Ada dua orang di Tepi kali. Yang satu anak buah Om Gun. Yang satu lagi sedang memancing.')], pilihan: [{ t: 'Serahkan tasnya', jalur: 'gelap', aksi: () => {
  const b = g.s.cerita.bos; b.tahap = 'setia'; b.hari = g.s.hari; kotor(g); q(g).bos = 'kerja'; if (kena(g, J.bos.polisi)) { g.naikDicari(3); return { baris: [layar('Ternyata yang memancing itu polisi yang menyamar.'), ['polisi', 'Polisi! Taruh tasnya, pelan-pelan!'], layar('Kamu kabur dan meninggalkan tasnya. Polisi sudah melihat wajahmu, dan sekarang mencarimu.'), ['gun', '(di telepon) Tasnya hilang, tidak apa-apa. Yang penting kamu tidak menyebut nama saya. Besok datang ke terminal.']] }; }
  g.dapat(J.bos.antar, 'Antar tas Om Gun'); return { baris: [layar('Anak buah Om Gun menerima tasnya, dan memberimu bayaran.'), ['preman', 'Besok Om Gun mau ketemu kamu di terminal. Jangan sampai enggak datang.']] }; } }, { t: 'Belum' }] });
const serahPolisi = (g) => ({ baris: [['polisi', 'Mau lapor kehilangan?'], ['kamu', 'Menemukan, Pak.']], pilihan: [{ t: 'Serahkan tasnya, sebut nama Om Gun', jalur: 'baik', aksi: () => { pilih(g, 'bos', 'lapor'); g.lewat(45); g.namaBaik(3); g.dapat(J.bos.lapor, 'Ongkos saksi'); (g.s.cerita.bukti ??= []).push('gun'); musuhi(g, 'lawan'); return { baris: [layar('Polisi membuka tasnya. Isinya uang dan daftar pedagang yang dipalak. Di daftar itu ada nama Bang Rompal sebagai anak buah Om Gun.'), ['polisi', 'Kamu simpan salinannya, ya. Kadang bukti di kantor ini suka hilang.'], layar('Om Gun pasti tahu kamu yang melapor. Anak buahnya akan mencarimu.')] }; } }, { t: 'Belum' }] });
const bukaTas = (g) => ({ baris: [layar('Di terminal ada tempat sepi untuk membuka tas itu. Kalau uangnya kamu ambil, Om Gun pasti marah.')], pilihan: [{ t: `Simpan isinya untuk dirimu, ${rp(J.bos.isi)}`, jalur: 'gelap', aksi: () => { pilih(g, 'bos', 'kabur'); kotor(g, 2); g.dapat(J.bos.isi, 'Isi tas Om Gun'); musuhi(g, 'dikejar'); return { baris: [layar('Kamu mengambil semua uangnya. Itu uang para pedagang kecil yang dipalak Om Gun.'), layar('Om Gun tidak akan lapor polisi. Dia akan menyuruh anak buahnya memburumu.')] }; } }, { t: 'Belum' }] });
const pegangTerminal = (g) => ({
  baris: [['gun', 'Duduk. Kamu mengerjakan tugasmu, dan tidak kabur. Saya bisa percaya sama kamu.'], ['gun', `Mulai besok kamu yang menjaga terminal ini untuk saya. Bayarannya ${rp(J.terminal)} sehari.`], layar('Artinya kamu yang akan memalak para pedagang. Seorang penjual tisu melihatmu, lalu menjauh karena takut.')],
  pilihan: [
    { t: `Jaga terminal untuk Om Gun, ${rp(J.terminal)} sehari`, jalur: 'gelap', aksi: () => { pilih(g, 'bos', 'pegang'); g.s.cerita.bos.tahap = 'usai'; g.s.cerita.bos.hasil = 'pegang'; tetap(g, 'terminal'); g.namaBaik(-2); kotor(g, 2); return { sesudah: 'gun-pegang', baris: [['gun', 'Bagus. Mulai besok semua pedagang akan takut sama kamu. Biarkan saja begitu.']] }; } },
    { t: 'Berhenti bekerja untuk Om Gun', jalur: 'baik', aksi: () => { pilih(g, 'bos', 'keluar'); g.namaBaik(1); musuhi(g, 'lawan'); return { sesudah: 'gun-tolak', baris: [['kamu', 'Sampai sini saja, Om.'], ['gun', 'Tidak ada yang boleh berhenti begitu saja. Anak buah saya akan mencari kamu.']] }; } }],
});
/** Titik cerita bos. Tidak mendahului cerita utama, kecuali waktu tasnya sedang dibawa. */
export function titikBos(g) {
  const b = g.s.cerita.bos, j = g.jam(), h = g.s.hari, T = (id, nama, tempat, node, tujuan, siapa, orang = [], wajib = false, tunggu = {}) => { const [x, z] = di(tempat); return { id, nama, di: [x, z], r: 2.8, siapa, node, wajib, tujuan, orang, hadir: Object.fromEntries(Object.entries(tunggu).map(([k, [a, b]]) => [k, [x + a, z + b]])) }; }, om = { gun: [1.1, .2] };      // yang bernama menunggu dengan tubuhnya sendiri (hadir), bukan cetakan (orang), supaya tidak jadi dua
  if (!b) return [];
  if (b.tahap === 'undang') return h > b.hari && h <= b.hari + J.bos.batas && j >= 10 && j < 21 ? [T('bos', 'Temui Om Gun', 'terminal', undangan, 'Bos preman terminal ingin bertemu denganmu. Jam 10.00 sampai 21.00.', 'gun', [], false, om)] : [];
  if (b.tahap === 'tas') return j >= 8 && j < 19 ? [T('bos', 'Ambil tas Om Gun', 'ruko', ambilTas, 'Ambil tas Om Gun di depan ruko, sebelum jam 19.00.', 'layar', [[3, 1, 0, -.4]])] : [];
  if (b.tahap === 'antar') { const t = 'Bawa tas Om Gun ke Tepi kali, ke polisi di Layanan warga, atau buka sendiri di terminal'; return [T('bos', 'Orang Om Gun', 'kali', serahOrangnya, t, 'preman', [[3, .8, 0, -.5]], true, { gino: [-.9, .2] }), T('bos2', 'Lapor polisi', 'layanan', serahPolisi, 'Serahkan tas Om Gun ke polisi. Anak buahnya akan mencarimu.', 'polisi', [['polisi', 1, 0, -.4]]), T('bos3', 'Loker terminal', 'terminal', bukaTas, 'Buka tasnya dan simpan isinya. Om Gun akan mencarimu.', 'layar')]; }
  if (b.tahap === 'setia') return h > b.hari && j >= 10 && j < 21 ? [T('bos', 'Meja Om Gun', 'terminal', pegangTerminal, 'Om Gun menunggumu di terminal. Jam 10.00 sampai 21.00.', 'gun', [], false, om)] : [];
  return [];
}
/** Tas yang masih dibawa waktu hari ditutup dianggap dibawa lari, tanpa isinya. */
export function tutupBos(g) { const b = g.s.cerita.bos; if (b?.tahap === 'antar') { musuhi(g, 'dikejar'); b.disita = g.s.hari; } }

/** Yang diingat di layar akhir hari. */
export function ingatJalan(g) {
  const s = g.s, a = q(g), h = s.hari, b = s.cerita.bos, c = jalan(g), jawab = (hari, id, isi) => h === (s.cerita.kapan?.[id] ?? hari) && isi[a[id]];
  return [
    s.tanda.bolos && 'Kamu tidur untuk melewati hari ini, jadi kamu tidak dapat penghasilan.',
    s.tanda.raziaSetoran && 'Kamu tertangkap razia waktu mengantar uang tagihan, dan harus membayar denda.',
    jawab(8, 'tawaran', { katering: 'Mulai besok kamu dapat uang tiap hari dari nasi kotak Bu Tini.', amplop: 'Mulai besok kamu dapat uang tiap hari dari mengantar amplop Bang Rompal.' }), jawab(9, 'gas', { antar: 'Tujuh keluarga bisa memasak malam ini.', borong: 'Mbak Sum mencatat kamu menjual gas dua kali harga.' }),
    jawab(11, 'bansos', { hitung: 'Warga sekarang tahu ada kardus bantuan yang hilang.', jual: 'Lima rumah tidak dapat bantuan, dan tidak tahu kamu yang menjualnya.' }), jawab(12, 'agen', { temani: 'Keponakan Mbak Sum selamat dari agen palsu.', antar: 'Keponakan Mbak Sum dibawa ke negara lain, bukan yang dijanjikan.' }),
    jawab(14, 'dana', { bantu: 'Dua puluh dua keluarga menunggu ganti rugi, berkat formulir yang kamu isi.', pungut: 'Mas Yanto curiga, karena kamu minta bayaran tanpa memberi kuitansi.' }), jawab(15, 'borongan', { rata: 'Dodi senang dapat upah penuh, lalu mentraktirmu gorengan.', sunat: 'Lima kuli marah karena kamu memotong upah mereka.' }),
    jawab(17, 'motor', { lapor: 'Motor curian itu kembali ke pemiliknya.', jual: 'Pemilik motor itu masih mencari motornya yang kamu jual.' }), jawab(18, 'timbangan', { bareng: 'Mulai besok kamu dapat untung tiap hari dari belanja bersama.', kurangi: 'Kamu untung dari beras yang timbangannya dikurangi.' }),
    jawab(22, 'saksi', { jujur: 'Mas Yanto tidak akan lupa kamu membelanya.', bayaran: 'Motor Mas Yanto rusak, dan dia yang harus membayar ganti rugi.' }), jawab(26, 'tas', { foto: 'Foto kuitansi kosong ada di ponselmu. Simpan untuk tanggal 31.', simpan: 'Bang Rompal makin percaya padamu.' }),
    b?.hari === h && b.tahap === 'undang' && 'Om Gun, bos preman terminal, ingin bertemu denganmu.', b?.tahap === 'lawan' && 'Anak buah Om Gun sedang mencarimu. Hati-hati di jalan.', b?.tahap === 'dikejar' && (b.disita === h ? 'Tas Om Gun hilang waktu kamu tidur. Dia mengira kamu yang mengambil isinya.' : 'Om Gun tahu kamu mengambil uangnya. Anak buahnya mencarimu.'),
    h % 7 === 0 && c.condong && (c.condong === 'baik' ? 'Warga percaya padamu. Ada yang menitipkan kunci rumahnya.' : 'Warga takut padamu. Mereka mengunci pintu waktu kamu lewat.'),
  ].filter(Boolean);
}
