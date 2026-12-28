import { rp } from './data.js';
import { TEMPAT } from './peta.js';

// Dua jalan hidup di Season 1: jalan warga dan jalan gelap. Isinya cerita untuk hari-hari yang tadinya kosong, arahan di menu Diriku,
// penghasilan tetap dari kedua jalan, dan bos preman yang melirik pemain sesudah dia menang berkelahi. Uang dalam ribuan rupiah.
// Keadaannya di s.cerita: q (jawaban), arah (kejadian di jalan), tetap: { katering, setoran, belanja, terminal } hari mulainya, bos: { tahap, hari, ... }, menang.
export const JALAN = {
  katering: 25, belanja: 20, setoran: 60, terminal: 120, razia: { setoran: [.1, 150], terminal: [.15, 250] },
  amplop: 75, gas: { modal: 40, balik: 65, borong: 100, jual: 220 }, bansos: 150, agen: 200, dana: { baik: 60, gelap: 180 }, borongan: { rata: 150, sunat: 320, sendiri: 220 },
  motor: { baik: 100, gelap: 400, polisi: .25 }, modal: 100, timbangan: 250, saksi: { baik: 100, gelap: 500 }, tas: 600,
  bos: { peluang: .35, pasti: 3, batas: 5, muka: 100, antar: 350, polisi: .15, lapor: 150, isi: 900, sayembara: 500, coba: 3 },
};
const J = JALAN, layar = (t) => ['layar', t], q = (g) => (g.s.cerita.q ??= {}), kena = (g, p) => g.acak() < p, di = (id) => [...TEMPAT[id].di], WARUNG = [2.3, -3.3], PASAR = [-46.5, 12.2];      // PASAR: menjauh dari tempat misi “Bukan aku”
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
export function kabarArah(g, id, jawab) { const n = ARAH[id]?.[jawab]; if (n) g.kabar(n > 0 ? 'Selangkah di jalan warga' : 'Selangkah di jalan gelap', n > 0 ? 'baik' : 'buruk'); }
const pilih = (g, id, jawab) => { q(g)[id] = jawab; kabarArah(g, id, jawab); };
/** Seberapa jauh di tiap jalan. Kejadian di jalan dihitung setengah. */
export function jalan(g) {
  const a = g.s.cerita.arah ?? {}, l = Object.entries(q(g)).map(([id, j]) => ARAH[id]?.[j] ?? 0), baik = l.filter((n) => n > 0).length + Math.floor((a.baik ?? 0) / 2), gelap = l.filter((n) => n < 0).length + Math.floor((a.gelap ?? 0) / 2);
  return { baik, gelap, condong: baik - gelap > 1 ? 'baik' : gelap - baik > 1 ? 'gelap' : null };
}
/** Arahan di menu Diriku: [judul, isi, keterangan]. perlu: syarat dari babak.js. */
export function arahan(g, { bukti, perlu, berikut }) {
  const s = g.s, a = jalan(g), kini = a.condong === 'baik' ? 'Kamu condong ke jalan warga' : a.condong === 'gelap' ? 'Kamu condong ke jalan gelap' : a.baik + a.gelap ? 'Kamu masih di persimpangan' : 'Belum memilih jalan';
  return [
    [kini, '', 'Pilihan bertanda menunjukkan arahnya. Kamu boleh pindah jalan kapan saja, tapi yang sudah dilakukan tetap diingat orang.'],
    [NAMA_JALAN.baik, `${a.baik} langkah`, `Uangnya pelan, orangnya banyak. Kumpulkan ${perlu.bukti} bukti (kamu ${bukti}) dan nama baik ${perlu.nama} (kamu ${s.nama}) untuk membongkar buku Bang Rompal di hari ke-31.`],
    [NAMA_JALAN.gelap, `${a.gelap} langkah`, `Uangnya cepat, polisinya juga. Bang Rompal mengajak yang jejaknya ${perlu.jejak} atau lebih (kamu ${Math.min(s.jejakKotor, 99)}). Tiga kali ditangkap, tamat.`],
    ['Pilihan berikutnya', '', berikut],
  ];
}

// ---- sepuluh hari yang tadinya kosong ----------------------------------------------------------------
const dua = (g) => ({
  baris: [layar('Warung pagi menjelang siang. Bu Tini dan Bang Rompal duduk di dua ujung bangku yang sama. Dua-duanya menunggumu.'), ['tini', 'Ruko di seberang minta nasi kotak tiap hari. Saya yang masak, kamu yang pegang pesanannya. Untungnya kecil, tapi tiap hari.'], ['rompal', 'Abang juga ada titipan tiap hari. Amplop. Lebih ringan dari nasi, untungnya lebih berat.'], ['tini', '(tidak menoleh) Yang satu bikin kenyang. Yang satu bikin orang enggak berani bilang lapar.'], layar('Hari-hari sesudah ini akan sering bertanya hal yang sama dengan kalimat yang berbeda.')],
  pilihan: [
    { t: `Pegang katering Bu Tini, ${rp(J.katering)} sehari`, jalur: 'baik', aksi: () => { pilih(g, 'tawaran', 'katering'); tetap(g, 'katering'); g.namaBaik(1); g.dekat('tini', 1); return { baris: [['tini', 'Kotaknya dua puluh. Kalau yang makan dua puluh satu, bilang. Kita atur sendoknya.'], ['rompal', '(menulis sesuatu) Nasi, ya. Nasi juga ada uang amannya, lho.']] }; } },
    { t: `Antar amplop, ${rp(J.amplop)} sekarang, lalu ${rp(J.setoran)} sehari`, jalur: 'gelap', aksi: () => { pilih(g, 'tawaran', 'amplop'); tetap(g, 'setoran'); g.dapat(J.amplop, 'Antar amplop'); g.namaBaik(-1); kotor(g); return { baris: [['rompal', 'Jangan dibuka, jangan ditanya, jangan lari. Orang lari itu kelihatan.'], layar('Bu Tini mengangkat gelasmu sebelum tehnya habis.')] }; } },
    { t: 'Dua-duanya tidak', aksi: () => { pilih(g, 'tawaran', 'tidak'); return { baris: [layar('Dua ujung bangku itu mengangguk bersamaan. Yang satu kecewa, yang satu mencatat.')] }; } }],
});
const gasLangka = (g) => ({
  baris: [layar('Antrean tabung gas kecil sepanjang tiga toko. Di pintunya ada kertas: “KOSONG”. Di belakang kertas itu ada tabung.'), ['agen', 'Buat umum kosong. Buat kamu, saya lihat dulu dompetnya.'], ['sum', 'Saya masak pakai kipas angin dari kemarin. Enggak matang-matang.']],
  pilihan: [
    { t: 'Talangi dan antar tabung ke pintu warga (2 jam)', jalur: 'baik', harga: J.gas.modal, aksi: () => { pilih(g, 'gas', 'antar'); g.bayar(J.gas.modal, 'Talangan gas warga'); g.lewat(120); g.lelah(15); g.dapat(J.gas.balik, 'Gas dan ongkos antar'); g.namaBaik(1); return { baris: [layar('Tujuh pintu, tujuh tabung. Semua membayar harga di spanduk, ditambah seribu untuk punggungmu.'), ['sum', 'Kompornya nyala. Biru. Saya sampai lupa warnanya.']] }; } },
    { t: `Borong, jual lagi ${rp(J.gas.jual)}`, jalur: 'gelap', harga: J.gas.borong, aksi: () => { pilih(g, 'gas', 'borong'); g.bayar(J.gas.borong, 'Borong gas'); kotor(g); if (kena(g, .25)) { g.namaBaik(-2); return { baris: [layar('Petugas ketertiban datang waktu tabungnya sedang kamu susun.'), ['satpol', 'Punya siapa ini? Punya negara. Terima kasih sudah dikumpulkan.'], layar('Tabungnya diangkut. Modalmu juga.')] }; } g.dapat(J.gas.jual, 'Jual gas dua kali harga'); g.namaBaik(-1); return { baris: [layar('Sorenya semua tabung habis. Tidak ada yang menawar. Orang lapar menghitungnya cepat.'), ['sum', '(membayar) Kemarin harganya setengah ini. Kemarin yang jual juga bukan kamu.']] }; } },
    { t: 'Pulang, makan mi yang direndam', aksi: () => { pilih(g, 'gas', 'biar'); return { baris: [layar('Minya mengembang pelan. Kamu juga tidak buru-buru.')] }; } }],
});
const kardusBansos = (g) => ({
  baris: [layar('Truk bantuan datang. Spanduknya lebih besar dari truknya.'), ['rt', 'Harusnya empat puluh kardus. (menghitung) Dua puluh enam. Harusnya itu memang bukan angka.'], ['petugas', 'Yang empat belas dalam perjalanan. Perjalanannya dari tahun lalu.'], layar('Pak RT menyerahkan daftar nama kepadamu, seolah daftar itu panas.')],
  pilihan: [
    { t: 'Hitung keras-keras, bagi rata di depan semua orang', jalur: 'baik', aksi: () => { pilih(g, 'bansos', 'hitung'); g.lewat(90); g.namaBaik(2); g.makan(20, 1); return { baris: [['kamu', 'Dua puluh enam kardus, empat puluh rumah. Dibuka semua, dibagi di sini.'], layar('Petugas foto berhenti memotret. Orang-orang mulai menghitung bersama.'), ['kakek', 'Baru kali ini berasnya sampai sebelum pidatonya selesai.']] }; } },
    { t: `Sisihkan lima kardus, jual ${rp(J.bansos)}`, jalur: 'gelap', aksi: () => { pilih(g, 'bansos', 'jual'); g.dapat(J.bansos, 'Jual kardus bantuan'); kotor(g, 2); if (kena(g, .35)) { g.namaBaik(-3); return { baris: [layar('Pembelinya membuka kardus di warung. Di dalamnya ada kertas bertuliskan nama Kakek Darmo.'), ['tini', 'Ini nama orang. Kamu jual nama orang.']] }; } return { baris: [layar('Lima kardus hilang dari hitungan. Angkanya memang sudah terbiasa hilang.'), ['petugas', '(menepuk bahumu) Nah. Sudah pantas kerja di kantor saya.']] }; } },
    { t: 'Ambil jatahmu, lalu pulang', aksi: () => { pilih(g, 'bansos', 'jatah'); g.makan(20, 1); return { baris: [layar('Isinya beras dua kilo dan stiker wajah orang sepuluh lembar.')] }; } }],
});
const agenKerja = (g) => ({
  baris: [layar('Di halte, seorang lelaki bermap tebal duduk di sebelah keponakan Mbak Sum. Umurnya dua puluh, kopernya baru.'), ['cepat', 'Kerja di luar negeri. Gajinya sepuluh kali di sini. Paspor saya yang pegang, biar enggak repot.'], ['sum', 'Keponakan saya mau berangkat besok. Kamu yang sekolah, coba baca. Ini bagus, kan?'], layar('Alamat kantornya nomor 12. Di kota ini, kamu sudah belajar curiga pada nomor 12.')],
  pilihan: [
    { t: 'Temani periksa izinnya ke Layanan warga (3 jam)', jalur: 'baik', aksi: () => { pilih(g, 'agen', 'temani'); g.lewat(180); g.namaBaik(2); return { baris: [['petugas', 'Perusahaan ini... (mengetik lama) ada. Izinnya yang tidak ada.'], ['sum', '(memegang tangan keponakannya) Pulang. Kopernya dipakai buat lebaran saja.'], layar('Lelaki bermap itu tidak ada lagi di halte. Kursinya masih hangat.')], pilihan: [{ t: 'Pulang bareng', aksi: () => { g.dapat(50, 'Terima kasih keluarga Mbak Sum'); return { baris: [['sum', 'Jangan ditolak. Ini lebih murah dari tiket pulangnya.']] }; } }] }; } },
    { t: `Yakinkan dia berangkat, komisi ${rp(J.agen)}`, jalur: 'gelap', aksi: () => { pilih(g, 'agen', 'antar'); g.dapat(J.agen, 'Komisi agen'); kotor(g, 2); g.namaBaik(-1); return { baris: [['kamu', 'Bagus, Mbak. Sudah saya baca.'], ['sum', 'Alhamdulillah. Kalau kamu yang bilang, saya tenang.'], layar('Komisinya dibayar tunai. Lelaki itu tidak meminta kuitansi. Dia juga tidak memberi.')] }; } },
    { t: '“Saya kurang paham, Mbak.”', aksi: () => { pilih(g, 'agen', 'diam'); return { baris: [layar('Kamu paham. Bis datang, dan kamu punya alasan untuk berdiri.')] }; } }],
});
const danaBanjir = (g) => ({
  baris: [layar('Formulir ganti rugi banjir dibagikan. Tebalnya dua belas halaman. Halaman pertama basah.'), ['rt', 'Harus ditulis rapi, rangkap empat, dan dilampiri foto rumah sebelum banjir. Yang punya fotonya enggak ada. Fotonya kebanjiran.'], ['warga', 'Kamu bisa nulis, kan? Tolong, ya. Punya saya hurufnya berenang.']],
  pilihan: [
    { t: 'Isikan formulir satu gang (3 jam)', jalur: 'baik', aksi: () => { pilih(g, 'dana', 'bantu'); g.lewat(180); g.lelah(8); g.namaBaik(2); g.dapat(J.dana.baik, 'Honor kas gang'); return { baris: [layar('Dua puluh dua formulir. Tanganmu pegal di huruf yang sama: huruf R, untuk “rusak”.'), ['rt', 'Ini dari kas gang. Sedikit. Kalau ditanya, jangan bilang dari saya. Eh, bilang saja.']] }; } },
    { t: `Tarik “biaya administrasi”, terkumpul ${rp(J.dana.gelap)}`, jalur: 'gelap', aksi: () => { pilih(g, 'dana', 'pungut'); g.dapat(J.dana.gelap, 'Biaya administrasi'); kotor(g); if (kena(g, .35)) { g.namaBaik(-3); return { baris: [layar('Siangnya Mas Yanto bertanya di loket, berapa biaya administrasinya.'), ['petugas', 'Gratis. Kenapa?'], layar('Pertanyaan itu sampai di gang lebih dulu daripada kamu.')] }; } g.namaBaik(-1); return { baris: [layar('Sepuluh ribu per rumah. Mereka membayar tanpa bertanya, karena terbiasa.'), ['warga', 'Murah ini. Tahun lalu dua puluh.']] }; } },
    { t: 'Isi punyamu sendiri', aksi: () => { pilih(g, 'dana', 'sendiri'); g.lewat(20); return { baris: [layar('Kolom terakhir bertanya: “Apakah Anda puas dengan banjirnya?”')] }; } }],
});
const boronganPasar = (g) => ({
  baris: [['gino', 'Tiga truk, satu malam. Borongan. Kamu yang pegang orangnya, saya cuma mau lihat kosong sebelum subuh.'], ['kamu', 'Bayarannya?'], ['gino', 'Satu amplop. Isinya kamu yang bagi. Saya enggak ikut-ikut. Dosa kecil saya sudah penuh.'], layar('Dodi dan empat orang lain sudah melepas sandal.')],
  pilihan: [
    { t: `Bagi rata, bagianmu ${rp(J.borongan.rata)}`, jalur: 'baik', kunci: g.s.tenaga < 25 && 'Kamu terlalu capek. Makan dulu', aksi: () => { pilih(g, 'borongan', 'rata'); g.lewat(180); g.lelah(25); g.dapat(J.borongan.rata, 'Borongan pasar'); g.namaBaik(1); g.dekat('dodi', 1); return { baris: [layar('Amplopnya kamu buka di depan mereka. Tidak ada yang pernah melihat amplop dibuka di depan mereka.'), ['dodi', 'Serius segini? (menghitung lagi) Lu enggak salah ambil bagian gue?']] }; } },
    { t: `Potong upah mereka, bagianmu ${rp(J.borongan.sunat)}`, jalur: 'gelap', kunci: g.s.tenaga < 12 && 'Kamu terlalu capek. Makan dulu', aksi: () => { pilih(g, 'borongan', 'sunat'); g.lewat(180); g.lelah(10); g.dapat(J.borongan.sunat, 'Potongan upah kuli'); g.namaBaik(-2); g.dekat('dodi', -1); kotor(g); return { baris: [['kamu', 'Dipotong uang kebersihan.'], ['dodi', '(melihat lantai pasar) Kalimat itu gue kenal.']] }; } },
    { t: `Kerjakan berdua saja, ${rp(J.borongan.sendiri)}`, kunci: g.s.tenaga < 45 ? 'Tenagamu tidak cukup untuk ini' : g.s.sehat < 3 && 'Badanmu menolak', aksi: () => { pilih(g, 'borongan', 'sendiri'); g.lewat(300); g.lelah(45); sakit(g); g.dapat(J.borongan.sendiri, 'Borongan pasar'); return { baris: [layar('Truk kedua selesai jam berapa, kamu tidak ingat. Truk ketiga tidak kamu ingat sama sekali.'), ['gino', 'Punggung itu cuma satu, lho. Yang jual cadangannya belum ada.']] }; } },
    { t: 'Tolak', aksi: () => { pilih(g, 'borongan', 'tidak'); return { baris: [['gino', 'Ya sudah. Besok kalau saya butuh, saya butuh orang lain.']] }; } }],
});
const motorMurah = (g) => ({
  baris: [layar('Tepi kali. Empat motor berjajar, semuanya tanpa pelat. Satu masih ada stiker sekolah anaknya.'), ['penadah', 'Kamu kenal banyak orang di gang, kan? Tawarkan. Suratnya nyusul.'], ['kamu', 'Nyusul dari mana?'], ['penadah', 'Dari jauh.']],
  pilihan: [
    { t: 'Catat nomor rangkanya, laporkan', jalur: 'baik', aksi: () => { pilih(g, 'motor', 'lapor'); g.lewat(60); g.namaBaik(2); g.dapat(J.motor.baik, 'Hadiah pemilik motor'); return { baris: [layar('Nomornya kamu tulis di balik bungkus rokok, sambil pura-pura menawar.'), ['warga', 'Ini motor saya! Cicilannya masih jalan, motornya yang enggak ada. (menyodorkan uang) Ambil. Tadinya buat beli gembok.']] }; } },
    { t: `Carikan pembeli, komisi ${rp(J.motor.gelap)}`, jalur: 'gelap', aksi: () => { pilih(g, 'motor', 'jual'); kotor(g, 2); if (kena(g, J.motor.polisi)) { g.naikDicari(3); g.namaBaik(-2); return { baris: [layar('Calon pembelinya memeriksa motor itu terlalu teliti. Sepatunya hitam mengilat.'), ['polisi', 'Bagus motornya. Punya siapa?'], layar('Kamu lolos lewat jalan setapak. Jaketmu sudah dihafal.')] }; } g.dapat(J.motor.gelap, 'Komisi motor tanpa surat'); return { baris: [layar('Laku dalam dua jam. Pembelinya tidak bertanya soal surat. Dia bertanya soal stikernya.'), ['pembeli', 'Ini bisa dicabut, kan?']] }; } },
    { t: 'Pergi, kamu tidak lihat apa-apa', aksi: () => { pilih(g, 'motor', 'pergi'); return { baris: [layar('Kamu hafal stikernya. SD Kampung Kapuk, kelas dua.')] }; } }],
});
const timbanganPasar = (g) => ({
  baris: [layar('Harga beras naik lagi. Di papan, angka lamanya masih kelihatan di bawah yang baru.'), ['tini', 'Kalau belanjanya bareng satu gang, dapat harga grosir. Tapi harus ada yang pegang uangnya, dan orangnya harus dipercaya.'], ['udin', 'Atau pegang timbangan saya. Sekilonya sembilan ons. Yang satu ons itu buat kamu.']],
  pilihan: [
    { t: `Modali belanja bareng, untung ${rp(J.belanja)} sehari`, jalur: 'baik', harga: J.modal, kunci: g.s.nama < 3 && 'Nama baikmu belum cukup untuk dititipi uang', aksi: () => { pilih(g, 'timbangan', 'bareng'); g.bayar(J.modal, 'Modal belanja bareng'); tetap(g, 'belanja'); g.namaBaik(1); return { baris: [layar('Sebelas rumah, satu karung, satu buku catatan. Bukunya kamu gantung di warung, terbuka.'), ['tini', 'Digantung begitu nanti dibaca orang.'], ['kamu', 'Itu gunanya, Bu.']] }; } },
    { t: `Pegang timbangan Bang Udin, ${rp(J.timbangan)}`, jalur: 'gelap', aksi: () => { pilih(g, 'timbangan', 'kurangi'); kotor(g); g.lewat(120); g.dapat(J.timbangan, 'Timbangan sembilan ons'); if (kena(g, .3)) { g.namaBaik(-3); return { baris: [['sum', 'Saya timbang lagi di rumah. Kurang. Saya timbang anak saya, pas. Berarti bukan timbangan saya.']] }; } g.namaBaik(-1); return { baris: [layar('Satu ons tidak terasa. Empat puluh kali satu ons terasa di kantongmu.'), ['udin', 'Bakat kamu. Sayang kalau jujur.']] }; } },
    { t: 'Beli sekilo, lalu pulang', aksi: () => { pilih(g, 'timbangan', 'biasa'); return { baris: [layar('Sekilonya terasa ringan. Mungkin perasaanmu. Mungkin bukan.')] }; } }],
});
const saksiMata = (g) => ({
  baris: [layar('Pagi tadi, di depan matamu, sebuah mobil mengilat memotong jalan dan menyenggol motor Mas Yanto. Sekarang mereka semua di Layanan warga.'), ['pejabat', 'Dia yang nabrak saya. Mobil saya jarang salah.'], ['yanto', 'Saya berhenti, Pak. Saya ditabrak waktu berhenti.'], ['polisi', 'Ada saksinya?'], layar('Sopir mobil itu menyelipkan amplop tebal ke bawah mapmu. Mas Yanto melihatmu, bukan amplopnya.')],
  pilihan: [
    { t: 'Katakan yang kamu lihat', jalur: 'baik', aksi: () => { pilih(g, 'saksi', 'jujur'); g.lewat(60); g.namaBaik(2); g.dekat('yanto', 2); g.dapat(J.saksi.baik, 'Patungan pangkalan ojol'); return { baris: [['kamu', 'Motornya berhenti. Mobilnya yang jalan.'], ['pejabat', 'Kamu tahu saya siapa?'], ['kamu', 'Yang nabrak, Pak.'], layar('Di pangkalan, helm Mas Yanto diputar keliling. Isinya diserahkan kepadamu, receh semua.')] }; } },
    { t: `Ambil amplopnya, ${rp(J.saksi.gelap)}`, jalur: 'gelap', aksi: () => { pilih(g, 'saksi', 'bayaran'); g.dapat(J.saksi.gelap, 'Amplop dari sopir mobil'); g.namaBaik(-2); g.dekat('yanto', -3); kotor(g, 2); return { baris: [['kamu', 'Motornya yang nabrak, Pak.'], layar('Mas Yanto tidak membantah. Dia melepas helmnya, dan duduk.'), ['yanto', 'Kunci motor yang biasa lu pinjam, taruh di meja, ya.']] }; } },
    { t: '“Saya tidak lihat jelas.”', aksi: () => { pilih(g, 'saksi', 'kabur'); g.dekat('yanto', -1); return { baris: [['polisi', 'Kacamatamu berapa?'], ['kamu', 'Saya tidak pakai kacamata, Pak.'], layar('Mas Yanto tertawa sedikit. Itu yang paling tidak enak.')] }; } }],
});
const tasTitipan = (g) => ({
  baris: [layar(`Bang Rompal menunggu di mulut gang dengan tas olahraga. Tidak ada yang pernah melihatnya olahraga.`), ['rompal', 'Titip semalam. Jangan dibuka. Besok abang ambil.'], ['kamu', 'Isinya apa, Bang?'], ['rompal', 'Kalau abang jawab, namanya bukan titip.'], layar('Tasnya berat di satu sisi, dan berbunyi seperti kertas.')],
  pilihan: [
    { t: 'Terima, lalu foto isinya diam-diam', jalur: 'baik', aksi: () => { pilih(g, 'tas', 'foto'); (g.s.cerita.bukti ??= []).push('tas'); g.kabar('Bukti baru untuk hari ke-31', 'baik'); if (kena(g, .25)) { sakit(g); return { baris: [layar('Ratusan kuitansi kosong yang sudah ditandatangani. Tanda tangannya punya warga. Tanggalnya tahun depan.'), ['rompal', '(paginya) Ritsletingnya kok pindah satu gigi?'], layar('Dia tidak punya bukti. Dia punya siku.')] }; } return { baris: [layar('Ratusan kuitansi kosong yang sudah ditandatangani. Tanda tangannya punya warga. Tanggalnya tahun depan.'), layar('Semua kamu foto, lalu kamu susun lagi seperti semula. Ritsletingnya kamu tutup sampai gigi yang sama.')] }; } },
    { t: `Simpan, jangan tanya, ${rp(J.tas)}`, jalur: 'gelap', aksi: () => { pilih(g, 'tas', 'simpan'); kotor(g, 2); if (kena(g, .2)) { g.naikDicari(3); g.bayar(200, 'Uang damai penggeledahan', 'wajib'); return { baris: [layar('Jam sebelas malam ada yang menggeledah gang, dari pintu ke pintu. Kamu yang membuka pintu paling lambat.'), layar(`Mereka pergi membawa tas dan ${rp(200)}. Rompal bilang itu ongkos belajar.`)] }; } g.dapat(J.tas, 'Titipan tas'); return { baris: [layar('Tasnya diambil sebelum subuh. Bayarannya dihitung di telapak tanganmu, pelan, seperti pelajaran.'), ['rompal', 'Kamu enggak nanya. Itu kemampuan langka.']] }; } },
    { t: 'Tolak', aksi: () => { pilih(g, 'tas', 'tolak'); g.namaBaik(1); return { baris: [['rompal', 'Enggak apa-apa. (memindahkan tas ke bahu lain) Abang cuma mau tahu, malam ke-31 nanti kamu berdiri di mana.']] }; } }],
});

const titik = (nama, tempat, jam, orang = [], r = 2.8) => ({ nama, di: Array.isArray(tempat) ? tempat : di(tempat), r, jam, orang });
/** Bentuknya sama dengan QUEST di babak.js. orang: yang tampak berdiri di sana, [rupa, samping, depan, hadap]. */
export const QUEST_JALAN = [
  { id: 'tawaran', hari: 8, node: dua, titik: titik('Dua tawaran', WARUNG, [7, 20], [], 1.6), siapa: 'tini', tujuan: 'Bu Tini dan Bang Rompal sama-sama menawarkan kerja. Datang ke warung sebelum jam 20.00', diam: (g) => pilih(g, 'tawaran', 'tidak') },
  { id: 'gas', hari: 9, node: gasLangka, titik: titik('Antrean gas', PASAR, [7, 17], [[1, -1.2, 0, 0], [2, 1.2, .2, .4]]), siapa: 'agen', tujuan: 'Gas di gang habis. Ada antrean di pasar, sampai jam 17.00', diam: (g) => pilih(g, 'gas', 'biar') },
  { id: 'bansos', hari: 11, node: kardusBansos, titik: titik('Truk bantuan', [-.4, 2.6], [8, 17], [[2, 1, .6, .5], [0, 1.9, 1.2, .2]], 2.2), siapa: 'rt', tujuan: 'Truk bantuan datang di mulut gang. Jumlahnya aneh. Sampai jam 17.00', diam: (g) => pilih(g, 'bansos', 'jatah') },
  { id: 'agen', hari: 12, node: agenKerja, titik: titik('Keponakan Mbak Sum', 'halte', [9, 16], [[0, .9, 0, -.6]]), siapa: 'cepat', tujuan: 'Keponakan Mbak Sum mau dibawa kerja ke luar negeri. Temui di halte sebelum jam 16.00', diam: (g) => pilih(g, 'agen', 'diam') },
  { id: 'dana', hari: 14, node: danaBanjir, titik: titik('Formulir banjir', WARUNG, [8, 16], [], 1.6), siapa: 'rt', tujuan: 'Formulir ganti rugi banjir dibagikan di warung, sampai jam 16.00', diam: (g) => pilih(g, 'dana', 'sendiri') },
  { id: 'borongan', hari: 15, node: boronganPasar, titik: titik('Borongan tiga truk', PASAR, [13, 18], [[3, -1.1, 0, .3], [2, 1.2, 0, -.3]]), siapa: 'gino', tujuan: 'Mandor Gino mencari kepala borongan di pasar, jam 13.00 sampai 18.00', diam: (g) => pilih(g, 'borongan', 'tidak') },
  { id: 'motor', hari: 17, node: motorMurah, titik: titik('Motor tanpa pelat', 'kali', [9, 18], [[3, 1.2, 0, -.5]]), siapa: 'penadah', tujuan: 'Seseorang di Tepi kali menawarkan motor tanpa surat. Sampai jam 18.00', diam: (g) => pilih(g, 'motor', 'pergi') },
  { id: 'timbangan', hari: 18, node: timbanganPasar, titik: titik('Harga beras', PASAR, [7, 17], [[1, 1.1, 0, -.4]]), siapa: 'tini', tujuan: 'Harga beras naik. Bu Tini dan Bang Udin punya cara masing-masing, di pasar sebelum jam 17.00', diam: (g) => pilih(g, 'timbangan', 'biasa') },
  { id: 'saksi', hari: 22, node: saksiMata, titik: titik('Kamu saksinya', 'layanan', [9, 17], [['polisi', -1.1, 0, .3], ['heru', 1.2, 0, -.4]]), siapa: 'polisi', tujuan: 'Mas Yanto diserempet mobil, dan kamu melihatnya. Dia menunggu di Layanan warga sampai jam 17.00', diam: (g) => { pilih(g, 'saksi', 'kabur'); g.dekat('yanto', -1); } },
  { id: 'tas', hari: 26, node: tasTitipan, titik: titik('Titipan Bang Rompal', [-.4, 2.6], [16, 21], [], 2.2), siapa: 'rompal', tujuan: 'Bang Rompal mau menitipkan sesuatu. Dia di mulut gang, jam 16.00 sampai 21.00', diam: (g) => pilih(g, 'tas', 'lewat') },
];
export const PAGI_JALAN = {
  8: [layar('Hari ke-8. Minggu kedua. Dari warung terdengar dua orang menyebut namamu, dengan nada yang berbeda.')],
  11: [layar('Hari ke-11. Ada spanduk baru: “Bantuan untuk Warga”. Warganya diminta datang. Bantuannya diusahakan.')],
  15: [layar('Hari ke-15. Setengah bulan. Dompetmu lebih dulu tahu.')],
  17: [layar('Hari ke-17. Ada kertas diselipkan di jemuran: “MOTOR MURAH. SERIUS. TEPI KALI.” Kata seriusnya digarisbawahi.')],
  18: [layar('Hari ke-18. Bu Tini mengurangi telur di nasi bungkus jadi separuh, lalu minta maaf ke telurnya.')],
  22: [layar('Hari ke-22. Suara rem, lalu benturan pendek, lalu sunyi. Kamu sudah telanjur menoleh.')],
};
export const JUDUL_JALAN = {
  8: { katering: ['Dua puluh kotak', 'Untungnya kecil, baunya enak, dan besok ada lagi.'], amplop: ['Jangan dibuka', 'Amplopnya ringan. Kamu yang jadi berat.'], tidak: ['Dua ujung bangku', 'Kamu berdiri di tengahnya, dan bangku itu tidak panjang.'] },
  9: { antar: ['Api biru', 'Tujuh dapur menyala malam ini.'], borong: ['Dua kali harga', 'Besok orang akan tetap membeli. Mereka cuma berhenti menyapa.'], biar: ['Mi rendam', 'Mengembang pelan, seperti antrean itu.'] },
  11: { hitung: ['Dua puluh enam', 'Angkanya kurang. Suaranya cukup.'], jual: ['Empat belas tambah lima', 'Sekarang yang hilang sembilan belas.'], jatah: ['Dua kilo', 'Stikernya lebih banyak dari berasnya.'] },
  12: { temani: ['Koper untuk lebaran', 'Satu orang tidak jadi hilang. Koran tidak akan menulisnya.'], antar: ['Sudah saya baca', 'Dia tenang karena kamu yang bilang.'], diam: ['Alasan untuk berdiri', 'Bisnya datang tepat waktu. Sekali ini kamu tidak suka.'] },
  14: { bantu: ['Huruf R', 'Dua puluh dua kali kata rusak, dengan tulisan yang rapi.'], pungut: ['Biaya administrasi', 'Administrasinya kamu.'], sendiri: ['Rangkap empat', 'Formulirmu selesai. Tetangga sebelah masih di halaman dua.'] },
  15: { rata: ['Amplop yang dibuka', 'Bagianmu paling kecil sebulan ini, dan paling ringan dibawa.'], sunat: ['Uang kebersihan', 'Kalimatnya kamu pinjam dari orang yang dulu memotong upahmu.'], sendiri: ['Truk ketiga', 'Punggungmu mengingatnya untukmu.'] },
  17: { lapor: ['Stiker sekolah', 'Besok ada anak yang diantar naik motor lagi.'], jual: ['Suratnya nyusul', 'Dari jauh. Rasa bersalahnya lebih dekat.'], pergi: ['Kelas dua', 'Kamu tidak lihat apa-apa, dan hafal semuanya.'] },
  18: { bareng: ['Buku yang digantung', 'Semua orang bisa membacanya. Baru kali ini utang tidak berbisik.'], kurangi: ['Sembilan ons', 'Kurangnya sedikit. Dikali satu pasar.'], biasa: ['Sekilo', 'Kira-kira.'] },
  22: { jujur: ['Yang nabrak, Pak', 'Kalimat paling pendek dan paling mahal minggu ini.'], bayaran: ['Tidak dibantah', 'Mas Yanto cuma melepas helmnya.'], kabur: ['Tidak lihat jelas', 'Matamu baik-baik saja.'] },
  26: { foto: ['Gigi yang sama', 'Tasnya kembali seperti semula. Kamu tidak.'], simpan: ['Tidak bertanya', 'Kemampuan langka. Harganya sudah kamu tahu.'], tolak: ['Berdiri di mana', 'Dia bertanya sambil tersenyum. Lima hari lagi dia tidak akan bertanya.'], lewat: ['Tas olahraga', 'Dia menunggu, lalu menulis sesuatu, lalu pergi.'] },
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
  c.bos = { tahap: 'undang', hari: g.s.hari }; g.kabar('Dari seberang jalan, seorang lelaki bersepatu bersih bertepuk tangan. Sekali.'); return true;
}
/** Anak buahnya datang mencari sesudah kamu menolak, melapor, keluar, atau membawa lari tasnya. */
const musuhi = (g, tahap) => { const b = g.s.cerita.bos; b.tahap = tahap; b.coba = 0; g.dendam(); };
export function bosKalah(g) {
  const b = g.s.cerita.bos; if (!b || b.tahap !== 'lawan' && b.tahap !== 'dikejar') return; const bersih = b.tahap === 'lawan'; b.tahap = 'usai'; b.hasil = bersih ? 'menang' : 'lolos';
  if (bersih) { g.dapat(J.bos.sayembara, 'Sayembara pedagang terminal'); g.namaBaik(2); g.kabar('Om Gun pindah kota. Pedagang terminal patungan untukmu.', 'baik'); } else g.kabar('Mereka berhenti mencarimu. Uangnya tetap uang mereka.');
}
/** Pagi: masih mencarimu? Sesudah beberapa kali gagal mereka bosan. */
export const bosMencari = (g) => { const b = g.s.cerita.bos; if (!b || b.tahap !== 'lawan' && b.tahap !== 'dikejar') return false; if (++b.coba > J.bos.coba) { b.tahap = 'usai'; b.hasil = 'bosan'; return false; } return true; };

const undangan = (g) => ({
  adegan: 'gun-undang',
  baris: [layar('Lelaki itu memakai kemeja yang disetrika dua kali dan sepatu yang tidak pernah menginjak genangan. Di mejanya ada segelas susu.'), ['gun', 'Anak buah saya pulang pincang. Dua hari ini saya tanya terus, siapa orangnya. (tersenyum) Ternyata kurus.'], ['gun', 'Rompal itu cabang. Saya yang punya terminal. Orang yang berani mukul itu banyak. Yang tahu kapan berhenti, jarang.'], ['kamu', 'Bapak mau apa?'], ['gun', 'Panggil Om. Saya mau kamu, sebelum ada orang lain yang mau.']],
  pilihan: [
    { t: '“Tidak, Om. Yang dipalak itu tetangga saya.”', jalur: 'baik', aksi: () => { pilih(g, 'bos', 'tolak'); g.namaBaik(1); musuhi(g, 'lawan'); return { sesudah: 'gun-tolak', baris: [['gun', '(menghabiskan susunya) Sayang. Berarti kita ketemu lagi, tapi bukan saya yang datang.'], layar('Kalahkan orang-orangnya, dan terminal ini bebas dari dia.')] }; } },
    { t: 'Pura-pura mau, supaya tahu isinya', jalur: 'baik', aksi: () => { q(g).bos = 'mata'; g.s.cerita.bos.tahap = 'tas'; return { baris: [['kamu', 'Boleh, Om.'], ['gun', 'Cepat sekali. Biasanya orang mikir dulu. (menatapmu lama) Ambil tas saya di depan ruko. Antar ke Tepi kali.']] }; } },
    { t: `Terima, uang muka ${rp(J.bos.muka)}`, jalur: 'gelap', aksi: () => { pilih(g, 'bos', 'kerja'); g.s.cerita.bos.tahap = 'tas'; g.dapat(J.bos.muka, 'Uang muka Om Gun'); kotor(g); return { baris: [['gun', 'Bagus. Yang pertama gampang. Tas, dari depan ruko ke Tepi kali. Jangan dibuka. Bukan karena rahasia, karena nanti kamu susah tidur.']] }; } },
    { t: 'Minta waktu', aksi: () => ({ baris: [['gun', 'Waktu itu mahal. Tapi yang pertama saya kasih gratis.']] }) }],
});
const ambilTas = (g) => ({ baris: [layar('Seorang tukang parkir menunjuk tas hitam di kakinya tanpa menurunkan peluit.'), layar('Sesudah ini tasnya di tanganmu, dan ada tiga tempat untuk membawanya.')], pilihan: [{ t: 'Ambil tasnya', aksi: () => { const b = g.s.cerita.bos; b.tahap = 'antar'; b.hari = g.s.hari; g.kabar('Bawa tasnya sebelum hari berakhir'); return { baris: [layar('Berat, dan berbunyi receh. Ini uang dari ratusan lapak.'), layar('Tepi kali: serahkan ke orang Om Gun. Layanan warga: serahkan ke polisi. Terminal: buka, dan simpan sendiri.')] }; } }, { t: 'Nanti' }] });
const serahOrangnya = (g) => ({ baris: [layar('Dua orang di Tepi kali. Yang satu memancing tanpa umpan.')], pilihan: [{ t: 'Serahkan tasnya', jalur: 'gelap', aksi: () => {
  const b = g.s.cerita.bos; b.tahap = 'setia'; b.hari = g.s.hari; kotor(g); q(g).bos = 'kerja'; if (kena(g, J.bos.polisi)) { g.naikDicari(3); return { baris: [layar('Yang memancing itu ternyata bukan pemancing.'), ['polisi', 'Tasnya taruh. Pelan.'], layar('Kamu melompat ke jalan setapak. Tasnya tertinggal, wajahmu juga.'), ['gun', '(di telepon) Tas bisa dicari. Orang yang tidak menyebut nama saya, susah. Besok ke terminal.']] }; }
  g.dapat(J.bos.antar, 'Antar tas Om Gun'); return { baris: [layar('Tasnya ditimbang dengan tangan. Tidak dibuka. Bayaranmu sudah disiapkan, pas.'), ['preman', 'Besok Om mau ketemu. Di terminal. Pakai baju yang ada kerahnya.']] }; } }, { t: 'Belum' }] });
const serahPolisi = (g) => ({ baris: [['polisi', 'Mau lapor kehilangan?'], ['kamu', 'Menemukan, Pak.']], pilihan: [{ t: 'Serahkan tasnya, sebut nama Om Gun', jalur: 'baik', aksi: () => { pilih(g, 'bos', 'lapor'); g.lewat(45); g.namaBaik(3); g.dapat(J.bos.lapor, 'Ongkos saksi'); (g.s.cerita.bukti ??= []).push('gun'); musuhi(g, 'lawan'); return { baris: [layar('Isinya uang receh dan daftar lapak. Nama Bang Rompal ada di halaman dua, di bawah kata “cabang”.'), ['polisi', 'Salinannya kamu pegang satu. Kalau yang di sini hilang. (berdeham) Kadang di sini suka hilang.'], layar('Om Gun akan tahu sebelum malam. Orang-orangnya akan mencarimu.')] }; } }, { t: 'Belum' }] });
const bukaTas = (g) => ({ baris: [layar('Loker terminal, dua ribu sehari. Tidak ada yang bertanya kenapa tanganmu gemetar.')], pilihan: [{ t: `Simpan isinya untuk dirimu, ${rp(J.bos.isi)}`, jalur: 'gelap', aksi: () => { pilih(g, 'bos', 'kabur'); kotor(g, 2); g.dapat(J.bos.isi, 'Isi tas Om Gun'); musuhi(g, 'dikejar'); return { baris: [layar('Receh semua. Uang dari ratusan lapak, sekarang dari satu orang ke satu orang.'), layar('Om Gun tidak lapor polisi. Itu bukan kabar baik.')] }; } }, { t: 'Belum' }] });
const pegangTerminal = (g) => ({
  baris: [['gun', 'Duduk. Kamu tidak buka tasnya. Kamu juga tidak kabur. Dua-duanya sudah saya siapkan orangnya.'], ['gun', `Terminal ini kamu yang pegang. ${rp(J.terminal)} sehari, kamu cukup kelihatan.`], layar('Seorang penjual tisu lewat, dan memindahkan jalannya supaya tidak dekat meja itu.')],
  pilihan: [
    { t: `Pegang terminal, ${rp(J.terminal)} sehari`, jalur: 'gelap', aksi: () => { pilih(g, 'bos', 'pegang'); g.s.cerita.bos.tahap = 'usai'; g.s.cerita.bos.hasil = 'pegang'; tetap(g, 'terminal'); g.namaBaik(-2); kotor(g, 2); return { sesudah: 'gun-pegang', baris: [['gun', 'Selamat. Mulai besok semua orang akan ramah sama kamu. Jangan dibalas, nanti mereka bingung.']] }; } },
    { t: 'Keluar sekarang', jalur: 'baik', aksi: () => { pilih(g, 'bos', 'keluar'); g.namaBaik(1); musuhi(g, 'lawan'); return { sesudah: 'gun-tolak', baris: [['kamu', 'Sampai sini saja, Om.'], ['gun', 'Pintu keluarnya sama dengan pintu masuk. Bedanya, yang jaga sekarang menghadap ke dalam.']] }; } }],
});
/** Titik cerita bos. Tidak mendahului cerita utama, kecuali waktu tasnya sedang dibawa. */
export function titikBos(g) {
  const b = g.s.cerita.bos, j = g.jam(), h = g.s.hari, om = [['heru', 1.1, .2, 0]], T = (id, nama, tempat, node, tujuan, siapa, orang = [], wajib = false) => ({ id, nama, di: di(tempat), r: 2.8, siapa, node, wajib, tujuan, orang }); if (!b) return [];
  if (b.tahap === 'undang') return h > b.hari && h <= b.hari + J.bos.batas && j >= 10 && j < 21 ? [T('bos', 'Lelaki bersepatu bersih', 'terminal', undangan, 'Bos preman terminal ingin bertemu denganmu. Jam 10.00 sampai 21.00.', 'gun', om)] : [];
  if (b.tahap === 'tas') return j >= 8 && j < 19 ? [T('bos', 'Ambil tas Om Gun', 'ruko', ambilTas, 'Tas hitam menunggu di depan ruko, sampai jam 19.00.', 'layar', [[3, 1, 0, -.4]])] : [];
  if (b.tahap === 'antar') { const t = 'Tas Om Gun ada padamu. Tepi kali, Layanan warga, atau terminal'; return [T('bos', 'Orang Om Gun', 'kali', serahOrangnya, t, 'preman', [[3, .8, 0, -.5], ['gino', -.9, .2, .5]], true), T('bos2', 'Lapor polisi', 'layanan', serahPolisi, 'Serahkan tas Om Gun ke polisi. Orangnya akan mencarimu.', 'polisi', [['polisi', 1, 0, -.4]]), T('bos3', 'Loker terminal', 'terminal', bukaTas, 'Buka tasnya dan simpan isinya. Om Gun akan mencarimu.', 'layar')]; }
  if (b.tahap === 'setia') return h > b.hari && j >= 10 && j < 21 ? [T('bos', 'Meja Om Gun', 'terminal', pegangTerminal, 'Om Gun menunggumu di terminal. Jam 10.00 sampai 21.00.', 'gun', om)] : [];
  return [];
}
/** Tas yang masih dibawa waktu hari ditutup dianggap dibawa lari, tanpa isinya. */
export function tutupBos(g) { const b = g.s.cerita.bos; if (b?.tahap === 'antar') { musuhi(g, 'dikejar'); b.disita = g.s.hari; } }

/** Yang diingat di layar akhir hari. */
export function ingatJalan(g) {
  const s = g.s, a = q(g), h = s.hari, b = s.cerita.bos, c = jalan(g), jawab = (hari, id, isi) => h === hari && isi[a[id]];
  return [
    s.tanda.bolos && 'Hari ini lewat sambil kamu tidur. Tidak ada yang membangunkanmu, dan tidak ada yang membayarmu.',
    s.tanda.raziaSetoran && 'Setoran hari ini kena razia. Hansip mencatat jaketmu.',
    jawab(8, 'tawaran', { katering: 'Dua puluh kotak nasi menunggu tanganmu tiap hari.', amplop: 'Bang Rompal menyimpan nomormu dengan nama “Cepat”.' }), jawab(9, 'gas', { antar: 'Tujuh rumah masak malam ini.', borong: 'Mbak Sum menulis harga gasmu di dinding dapurnya.' }),
    jawab(11, 'bansos', { hitung: 'Satu gang ikut menghitung kardus. Tahun depan mereka akan menghitung lagi.', jual: 'Lima rumah menunggu kardus yang katanya masih di jalan.' }), jawab(12, 'agen', { temani: 'Keponakan Mbak Sum tidur di rumah malam ini.', antar: 'Keponakan Mbak Sum mengirim foto bandara. Bandaranya bukan yang dijanjikan.' }),
    jawab(14, 'dana', { bantu: 'Dua puluh dua formulir memakai tulisan tanganmu.', pungut: 'Mas Yanto masih menyimpan kuitansi yang tidak kamu beri.' }), jawab(15, 'borongan', { rata: 'Dodi menghitung upahnya tiga kali, lalu mentraktir gorengan.', sunat: 'Lima orang kuli hafal nama barumu. Bukan nama aslimu.' }),
    jawab(17, 'motor', { lapor: 'Seorang anak kelas dua diantar naik motor lagi.', jual: 'Seseorang mencabut stiker sekolah dari motor yang bukan miliknya.' }), jawab(18, 'timbangan', { bareng: 'Buku belanja gang digantung di warung, terbuka.', kurangi: 'Satu ons dari tiap rumah ada di kantongmu.' }),
    jawab(22, 'saksi', { jujur: 'Mas Yanto menyisihkan helm terbaiknya untukmu.', bayaran: 'Mas Yanto mendorong motornya pulang, dua kilometer.' }), jawab(26, 'tas', { foto: 'Ratusan tanda tangan warga ada di ponselmu.', simpan: 'Bang Rompal bilang kamu orang yang bisa dipercaya. Tidak ada yang iri.' }),
    b?.hari === h && b.tahap === 'undang' && 'Seorang lelaki bersepatu bersih menanyakan namamu di terminal.', b?.tahap === 'lawan' && 'Orang-orang Om Gun menanyakan jalan ke kamarmu.', b?.tahap === 'dikejar' && (b.disita === h ? 'Tas Om Gun hilang waktu kamu tidur. Dia mengira kamu yang mengambil isinya.' : 'Om Gun menghitung tas yang tidak kembali.'),
    h % 7 === 0 && c.condong && (c.condong === 'baik' ? 'Orang mulai menitipkan kunci rumahnya kepadamu.' : 'Orang mulai mengunci pintu waktu kamu lewat.'),
  ].filter(Boolean);
}
