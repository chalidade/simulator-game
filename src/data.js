// Semua isi hari pertama ada di sini: nama, harga, jam, dan dialog.
// Mengubah cerita atau angka cukup di file ini. Uang dalam ribuan rupiah, jam 24 jam.

import { OMELAN } from './omelan-data.js';
import { malamGantung } from './gantung.js';
import { jualBeliGerobak, urusIzin } from './usaha.js';
import { motorKredit } from './usaha-besar.js';
import { narikMotorSendiri, tokoKendaraan } from './milik.js';
import { naikJenjang, urusArmada } from './jenjang.js';
import { jualBarang, kembaliKeIda } from './rumah.js';
import { tidurAwal } from './tidur.js';
import { cuciBaju, cuciSum, gantiBaju, lapakBaju } from './baju.js';
import { dibelaWarga, gertak } from './gelap.js';
import { GELAP } from './gelap-data.js';
import { ENDING, teksEnding, dodiPergi } from './babak.js';
import { motorYantoDitarik } from './nasib-warga.js';
import { judulHari, malam } from './cerita.js';
import { BANTU, JADWAL, KATA } from './jadwal-data.js';

export const ATUR = {
  detikPerJam: 75,            // satu jam di game = 75 detik sungguhan, jadi sehari sekitar 22 menit
  mulaiJam: 6,
  uang: 65,                   // hanya untuk hari contoh ini; di rancangan 31 hari modalnya lebih besar
  cuci: 10, bajuKotor: 3,     // hari dipakai sampai kotor
  kasbon: 300,                // kebutuhan pokok boleh dicatat dulu, semua pemberi kasbon dijumlahkan
  pinjol: { mulai: 2, tempo: 7, bunga: .1, pilihan: [[200, 450], [350, 900], [500, 1100]] },   // [cair, kembali]
  sehat: 7, namaBaik: 3, tenaga: 70,
  sewa: 125, jamTagih: 20, jamBatas: 22,
  // beli rumah: tunai, atau uang muka lalu cicilan mingguan sampai sisanya habis. nama: nama baik paling sedikit
  rumah: { tunai: 12000, muka: 3000, cicil: 350, sisa: 10500, nama: 3 },
  lapar: 2.4,                 // tenaga yang hilang tiap jam
  lari: 0.35,                 // tenaga yang hilang tiap detik berlari
  ongkir: 14, tip: 3, ongkirTelat: 8, batasAntar: 80, jedaAntar: 20, maksAntar: 5,   // antar jalan kaki di dalam gang
  galon: 10,
  rompalPinjam: 100, rompalKembali: 150,
  // ngojek. Angkanya mengikuti rancangan "Peta dan ngojek"
  jatahPesanan: 6,            // jalan kaki dan motor dihitung bersama
  setoran: 30, bensin: 25, denda: 10, jamMotor: 7, jamPinjam: 17, jamKembali: 21,
  tarif: { penumpang: 18, makanan: 16, paket: 14 }, per100m: 3, tipOjek: 5, telatOjek: .6, lewati: 2, jedaOjek: 8,
  laju: 4.6, longgar: 15,     // batas waktu = jarak / laju + longgar, dalam detik sungguhan
  tilang: 50, bensinAwal: 14, bensinPerMeter: .045,
  bensinUtang: 5, gantiBarang: 15,
  // di jalan, lihat jajanan.js. isi: sebotol eceran setara bensin seharga ini di SPBU; titip: menit dan ongkos kurir
  eceran: { harga: 13, isi: 10 }, titip: { ongkir: 8, ongkirBensin: 12, dasar: 7, per100m: 3 },
  // mencuri motor
  lapor: 30, gantiMotor: 300, bobol: 20,
  alarm: .5, dicariKena: .6,         // peluang ada yang memergoki walau sepi; harga kalau motornya sudah dicari
  jebakan: .15, jebakanDicari: .35,   // peluang polisi menunggu di bengkel
  dibocorkan: [.75, .5], jedaBuron: [30, 120], ongkosKabur: 150,   // peluang jadi buronan setelah menjual, dan berapa menit kemudian (dikenali, tidak dikenali)
  kejar: { laju: 8.3, lajuLari: 3.1, gas: 3.4, jarak: 20, lolos: 50, lama: 50, tunda: 6, tangkap: 2.6 },   // meter dan detik sungguhan
  // berkelahi. Waktu dalam detik, jarak dalam meter
  laga: { bebas: true, palak: false,        // bebas: siapa saja bisa ditantang atau dipukul, kecuali anak-anak. false: hanya melawan preman. palak: dompet orang yang jatuh bisa diambil
    pukul: { kuat: 1, lama: .63, sampai: .25, tenaga: 1 }, tendang: { kuat: 2, lama: .8, sampai: .35, tenaga: 2.5 }, jangkau: 1.3, lihat: 15, massa: 3, luka: 8, lukaMassa: 11, jeda: .9, menyerah: 24, polisi: 40,
    kali: { warga: 2.6, preman: 1.4 }, kunci: 4.5, lepasKunci: 6.5, geser: 1.55, ancang: .26,      // kali: kekuatan badan dikali sekian; kunci: sejauh ini pemain terus menghadap lawannya; ancang: lawan mengangkat tangan dulu selama ini
    napas: { pukul: 7, tendang: 13, hindar: 17, tangkis: 9, pulih: 24 }, tangkis: { pukul: .12, tendang: .4 }, hindar: { lama: .3, jauh: 1.25, kebal: .34 } },
  // melawan preman itu baik: namanya naik, tapi mereka ingat
  preman: { kuat: { codet: 5, gondrong: 4, rompal: 6, copet: 8 }, luka: 6, jatah: 20, imbalan: 30, hadiah: [25, 45], nama: 2, warga: 3, dendam: [120, 210], rampas: .4, rampasMaks: 100 },
  // menyetir. gas, rem, dan mundur dalam meter per detik kuadrat; dorong: laju kalau bensin (atau tenaga) habis
  setir: { mobil: { maks: 14, gas: 4.4, rem: 12, mundur: 2.6, dorong: 1.1 }, niaga: { maks: 12, gas: 3.5, rem: 10, mundur: 2.4, dorong: 1 }, bis: { maks: 11, gas: 2.4, rem: 8, mundur: 2, dorong: .8 }, becak: { maks: 4.6, gas: 2.2, rem: 6, mundur: .9, dorong: 1.9 } },
  mobil: { sewa: 200, bensin: 50, awal: 40, perMeter: .032, penyok: 25, maksPenyok: 250, tutup: 21, telat: 50, jual: 5000 },
  becak: { sewa: 20, lelah: .025, razia: 60, waktuRaya: 9 },
  kerja: { ojek: { catat: 'Ngojek' }, taksi: { catat: 'Narik taksi online', dasar: 40, per100m: 10, tip: 10, laju: 4.8 }, becak: { catat: 'Narik becak', dasar: 10, per100m: 4, tip: 5, laju: 2.5 } },
  // menabrak orang: di bawah `pelan` (meter per detik) cuma dimarahi
  tabrak: { pelan: 2.8, obat: 300, menit: 120, damai: 100, damaiMau: .5, nama: 3, jejak: 2, lapor: [.75, .4] },   // lapor: peluang jadi buronan kalau kabur, dilihat orang atau tidak
  rampas: { melawan: .3, lapor: 90, nama: 3 },      // merampas kendaraan di jalan. melawan: peluang orangnya tancap gas. lapor: menit sampai polisi mencarimu
  // naik angkot dan becak, dibayar waktu turun. lari: peluang dicari orang kalau turun tanpa bayar; laju: meter per detik selama membawa pemain; lebih: tambahan untuk abang becaknya
  naikAngkot: { ongkos: 5, lari: .5 }, naikBecak: { dasar: 6, per100m: 4, laju: 3.7, lebih: 5, lari: .8 },
  curiMobil: { alarm: .8, bobol: 35, lapor: 20, jebakan: [.55, .75], bocor: .8, ganti: 1000, laju: 11.5 },
  bis: { ongkos: 4, buka: 5, tutup: 22, gelapPeluang: .5 },
  // kerja tanpa kendaraan, lihat shift.js
  // lapak pasar dan motor kredit, lihat usaha-besar.js. subuh: tambahan kalau buka sebelum jam delapan; sial: untuk upah [saja, dengan makan siang]; tarik: tunggakan yang membuat motornya ditarik
  lapak: { modal: 900, tanpaSurat: 50, jam: 5, dasar: 145, subuh: 30, lelah: 24, bon: 25, upah: [80, 95], titip: [140, 300, .8], sial: [.14, .06], rugi: 100, ketahuan: .4 },
  kredit: { mulai: 8, muka: 500, setoran: 65, cicil: 25, sial: .08, rusak: 120, diam: 3, tarik: 100 },
  // gerobak sendiri, lihat usaha.js. sial: peluang hari buruk waktu dititipkan; kabur: peluang penjaga berupah murah membawa hasilnya; hilang: peluang ada yang hilang kalau bermalam di luar gang
  usaha: { modal: 350, jam: 5, dasar: 45, pas: 30, lelah: 20, bon: 15, bonBayar: .6, upah: [45, 70, 50, 65], titip: [90, 210, .8], sial: .1, rugi: 60, kabur: .3, hilang: [.15, 40], denda: 80, suap: 40, lolos: .5, calo: 100 },
  toko: { upah: 110, potong: 20, lelah: 22 }, stand: { jam: 5, pokok: 50, perGelas: 2, lelah: 18 },
  jualan: { modal: 60, isi: 12, harga: [10, 18], kali: 2, menit: 2, dua: .2, mahalMau: .5, biasa: .3, tertib: .035, lolos: .6, suap: 60,      // tertib: peluang razia tiap kali menawarkan
    tempat: { sekolah: { jam: [[6.5, 8], [11.5, 13.5]], ramai: .85, sepi: .2 }, halte: { jam: [[6.5, 9], [16.5, 19]], ramai: .8, sepi: .35 }, terminal: { jam: [[17.5, 21.5]], ramai: .85, sepi: .45 }, pasar: { jam: [[6, 10]], ramai: .4, sepi: .2 }, masjid: { jam: [[15, 18]], ramai: .6, sepi: .25 }, layanan: { jam: [[8, 15]], ramai: .55, sepi: .1 } } },
  // tingkat dicari. lupa, baju, dan pos dalam menit game; laju: seberapa cepat curiga naik di tingkat 3, 4, dan 5
  dicari: { lupa: 30, reda: { 2: 45, 3: 60, 4: 90, 5: 90 }, baju: 180, damai: 50, damaiMau: .5, maaf: 30, maafTingkat: { 1: 10, 2: 20, 3: 30, 4: 150, 5: 300 }, lewatPonsel: 20, pos: 90,      // reda: menit sampai turun satu tingkat kalau menjauh; maafTingkat: ongkos minta maaf lewat Pak RT
     laju: { 2: .35, 3: .5, 4: 1, 5: 1.6 } }, acak: { maks: 3, jeda: 45 }, jamMalam: 19.5,
  dendaPukul: 200, damaiMusuh: 40, laporTerlihat: .5, laporSepi: .3,
  jatuh: { keras: 5.6, lama: 1.5, tenaga: 12, servis: 15, maksServis: 60 },      // keras: m/s yang hilang saat menabrak; motor pinjaman yang jatuh harus diservis
  motor: { maks: 10, gas: 5, rem: 11, mundur: 1.4, dorong: 2.4 }, sepeda: { maks: 6, gas: 3, rem: 7, mundur: .8, dorong: 1.7, lelah: .006 },      // lelah: tenaga per meter
};

export const ORANG = {
  penjualsepeda: { nama: 'Penjual sepeda', warna: '#2f7d5b' }, penjualmotor: { nama: 'Penjual motor', warna: '#b3568a' },
  tini: { nama: 'Bu Tini', warna: '#b3264a' },
  ida: { nama: 'Bu Ida', warna: '#6b5aa8' },
  yanto: { nama: 'Mas Yanto', warna: '#c85f08' },
  kakek: { nama: 'Kakek Darmo', warna: '#7a2f3d' },
  dodi: { nama: 'Dodi', warna: '#1762a8' },
  rompal: { nama: 'Bang Rompal', warna: '#8f1d1a' },
  ibu: { nama: 'Ibu', warna: '#2c7a5b' },
  pelamar: { nama: 'Pelamar', warna: '#3d7690' },
  kantoran: { nama: 'Orang kantoran', warna: '#42627e' },
  pintu: { nama: 'Penghuni', warna: '#5b5b66' },
  sinta: { nama: 'Mbak Sinta', warna: '#b3568a' },
  wati: { nama: 'Bu Wati', warna: '#1f6b62' },
  slamet: { nama: 'Pak Slamet', warna: '#3f6b48' },
  raka: { nama: 'Raka', warna: '#a8690c' },
  putih: { nama: 'Mbak Putih', warna: '#6f7f8f' },
  warga: { nama: 'Warga', warna: '#8a4b14' }, sopir: { nama: 'Sopir mobil', warna: '#8a4b14' }, pengendara: { nama: 'Pengendara motor', warna: '#8a4b14' }, pemancing: { nama: 'Pak Karyo', warna: '#3f6b4a' }, penjagatoko: { nama: 'Penjaga toko', warna: '#2c4a73' }, sopirangkot: { nama: 'Sopir angkot', warna: '#1762a8' }, abangbecak: { nama: 'Abang becak', warna: '#7a4a1a' },
  penadah: { nama: 'Bengkel tanpa papan', warna: '#4a4a52' },
  rental: { nama: 'Rental Sampai Rumah', warna: '#2c4a73' },
  juragan: { nama: 'Juragan becak', warna: '#7a4a1a' },
  gun: { nama: 'Om Gun', warna: '#4a2a3a' },
  bos: { nama: 'Bos', warna: '#8a4a1a' },
  pembeli: { nama: 'Pembeli', warna: '#2c7a5b' },
  bocah: { nama: 'Anak kecil', warna: '#a8690c' },
  agen: { nama: 'Agen grosir', warna: '#6b5aa8' },
  ratna: { nama: 'Bu Ratna', warna: '#6b5aa8' }, mamat: { nama: 'Haji Mamat', warna: '#2f7d5b' },
  wawan: { nama: 'Mas Wawan', warna: '#2c7a5b' }, yem: { nama: 'Mbok Yem', warna: '#7a4a6b' }, jaka: { nama: 'Jaka', warna: '#a8571a' },
  pintar: { nama: 'Anak pintar matematika', warna: '#2c4a73' }, streamer: { nama: 'Streamer game', warna: '#1762a8' },
  satpol: { nama: 'Petugas ketertiban', warna: '#5a6b34' },
  rt: { nama: 'Pak RT', warna: '#7a5a1c' },
  sum: { nama: 'Mbak Sum', warna: '#a85f1c' },
  ucup: { nama: 'Ucup', warna: '#b3262c' },
  gino: { nama: 'Mandor Gino', warna: '#6b5a24' },
  udin: { nama: 'Bang Udin', warna: '#a8431c' },
  rini: { nama: 'Rini', warna: '#3b3e66' },
  lastri: { nama: 'Bidan Lastri', warna: '#2f7d76' },
  heru: { nama: 'Pak Heru', warna: '#6f6238' },
  cepat: { nama: 'Mas Cepat', warna: '#2a5a4a' },
  mobil: { nama: 'Suara dari mobil', warna: '#4a4a52' },
  wulan: { nama: 'Mbak Wulan', warna: '#8f1d3a' },
  rani: { nama: 'Rani', warna: '#3f6f96' },
  hansip: { nama: 'Hansip', warna: '#4a6b2f' }, pedagang: { nama: 'Penjaga lapak', warna: '#a83a2c' }, jambret: { nama: 'Jambret', warna: '#4d5a41' }, begal: { nama: 'Begal', warna: '#7a1f1f' }, pejabat: { nama: 'Pejabat', warna: '#8a6a1f' }, pocong: { nama: 'Pocong', warna: '#5d6a78' },
  petugas: { nama: 'Petugas loket', warna: '#1762a8' }, perawat: { nama: 'Perawat', warna: '#2f8f5b' }, guru: { nama: 'Guru', warna: '#7a5230' }, operator: { nama: 'Operator', warna: '#b3264a' }, grup_rt: { nama: 'Grup RT 03', warna: '#2f7d5b' }, penipu: { nama: 'Nomor tidak dikenal', warna: '#5c5c6b' }, penagih: { nama: 'Penagih', warna: '#7a1016' }, hrd: { nama: 'HRD', warna: '#1762a8' }, tanpa_nama: { nama: 'Tanpa nama', warna: '#1b1b2a' },
  senyumcash: { nama: 'SenyumCash', warna: '#a8283a' }, barista: { nama: 'Barista', warna: '#5b3d28' }, nasgor: { nama: 'Tukang nasi goreng', warna: '#2f8f5b' }, warteg: { nama: 'Penjaga warteg', warna: '#1f6b4a' },
  sari: { nama: 'Sari', warna: '#b3264a' }, rektor: { nama: 'Rektor', warna: '#7a5a1c' }, tetangga: { nama: 'Tetangga', warna: '#6f6238' }, jek: { nama: 'Bang Jek', warna: '#a81d30' }, teman: { nama: 'Teman kerja', warna: '#5a4a2a' },
  bakso: { nama: 'Tukang bakso', warna: '#8a4a1a' }, es: { nama: 'Tukang es', warna: '#1762a8' }, risol: { nama: 'Penjual risol', warna: '#a8571a' }, warkop: { nama: 'Penjaga warung', warna: '#5b3d28' }, lele: { nama: 'Penjual pecel lele', warna: '#1762a8' }, sate: { nama: 'Tukang sate', warna: '#a8283a' }, eceran: { nama: 'Penjual bensin', warna: '#1d6b45' }, kurir: { nama: 'Kurir', warna: '#1d6b45' },
  kernet: { nama: 'Kernet', warna: '#1762a8' },
  preman: { nama: 'Preman', warna: '#7a1f1f' }, utang: { nama: 'Yang ditagih', warna: '#6f6238' }, anakbuah: { nama: 'Anak buahmu', warna: '#5a4a2a' }, asing: { nama: 'Nomor tidak dikenal', warna: '#3a3f45' }, jas: { nama: 'Orang berjas', warna: '#23324a' }, ketua: { nama: 'Suara dari kursi', warna: '#23262b' }, dalam: { nama: 'Pegawai loket', warna: '#1762a8' },
  polisi: { nama: 'Polisi', warna: '#5a4a2a' }, pengawas: { nama: 'Pengawas', warna: '#a8283a' }, satpam: { nama: 'Satpam', warna: '#23324a' }, staf: { nama: 'Staf telepon', warna: '#5f7287' }, copet: { nama: 'Tudung Hijau', warna: '#4d5a41' }, jumadi: { nama: 'Jumadi', warna: '#7a4a2a' }, sri: { nama: 'Mbak Sri', warna: '#3f6b3a' }, broto: { nama: 'Broto', warna: '#7a4a2a' }, tuyul: { nama: 'Tuyul', warna: '#4d7a55' },
  kucing: { nama: 'Pak Lurah', warna: '#c4702a' },
  kamu: { nama: 'Kamu', warna: '#1b1b2a' },
  layar: { nama: '', warna: '#1b1b2a' },
};

export const BARANG = {
  ricecooker: { nama: 'Rice cooker', isi: 'Agak rusak, tapi masih bisa menanak nasi.', jenis: 'Barang' }, legalisir: { nama: 'Ijazah dilegalisir', isi: 'Fotokopi ijazah yang sudah dicap resmi, sepuluh lembar.', jenis: 'Surat' },
  bekal: { nama: 'Bekal dari Ibu', isi: 'Nasi, orek tempe, dan sambal yang diikat tiga lapis.', jenis: 'Makanan', tenaga: 40, makan: 1 },
  ktp: { nama: 'KTP', isi: 'Kartu identitasmu. Alamatnya masih di kampung.', jenis: 'Surat' },
  ijazah: { nama: 'Ijazah', isi: 'Bukti kamu lulus kuliah. Dipakai untuk melamar kerja.', jenis: 'Surat' },
  kemeja: { nama: 'Kemeja putih', isi: 'Dipakai sekali, waktu wawancara.', jenis: 'Baju' },
  kuitansi: { nama: 'Kuitansi seragam', isi: 'Bukti kamu bayar seragam Rp300 ribu ke lowongan palsu. Simpan, nanti berguna.', jenis: 'Bukti' },
  jamemas: { nama: 'Jam tangan emas', isi: 'Ditemukan di lumpur Tepi kali. Bang Udin mau membelinya.', jenis: 'Barang' },
  kipas: { nama: 'Kipas angin', isi: 'Kipas dari Sari, adikmu. Kamarmu jadi tidak terlalu panas.', jenis: 'Barang' },
  jashujan: { nama: 'Jas hujan', isi: 'Kata Ibu, Jakarta banjir terus di tivi.', jenis: 'Barang' },
  foto: { nama: 'Foto keluarga', isi: 'Ibu, Sari, kamu, dan satu kursi kosong.', jenis: 'Kenangan' },
  nasi: { nama: 'Nasi bungkus', isi: 'Karetnya dua. Berarti pedas.', jenis: 'Makanan', tenaga: 38, makan: 1 },
  roti: { nama: 'Roti cokelat', isi: 'Roti manis, cukup mengganjal perut.', jenis: 'Makanan', tenaga: 12 },
  gorengan: { nama: 'Gorengan sekantong', isi: 'Bakwan dan tahu goreng, masih hangat.', jenis: 'Makanan', tenaga: 20 },
  botol: { nama: 'Sebotol bensin', isi: 'Berdiri di dekat kendaraanmu untuk menuangnya. Tutupnya plastik dan karet.', jenis: 'Titipan' },
  domisili: { nama: 'Surat domisili', isi: 'Bukti bahwa kamu tinggal di tempat kamu tinggal.', jenis: 'Surat' },
  hitam: { nama: 'Kemeja hitam', isi: 'Dari kampung. Tidak kelihatan kotor, jadi kamu yang harus ingat.', jenis: 'Baju' },
  kausbekas: { nama: 'Kaus bekas', isi: 'Kaus bekas orang lain, masih layak pakai.', jenis: 'Baju' }, bola: { nama: 'Kaus bola palsu', isi: 'Kaus klub bola, tapi bukan yang asli.', jenis: 'Baju' },
  batik: { nama: 'Batik kondangan', isi: 'Dipakai ke pesta siapa saja.', jenis: 'Baju' }, jaketojek: { nama: 'Jaket ojek', isi: 'Jaket tukang ojek, banyak kantongnya.', jenis: 'Baju' }, jas: { nama: 'Jas pinjaman', isi: 'Punya orang. Kembali malam ini.', jenis: 'Baju' },
  galon: { nama: 'Galon', isi: 'Untuk Kakek Darmo. Beratnya 19 liter.', jenis: 'Titipan', berat: true },
  paket: { nama: 'Paket', isi: 'Titipan Mas Yanto.', jenis: 'Titipan', berat: true },
  sukuan: { nama: 'Kuitansi sewa', isi: 'Lunas sampai minggu depan.', jenis: 'Surat' },
};
export const KOPER_AWAL = ['ktp', 'ijazah', 'kemeja', 'kuitansi', 'kipas', 'jashujan', 'foto'];

/** Uang disimpan dalam ribuan rupiah. */
export const rp = (n) => { const a = Math.abs(Math.round(n)); return !a ? 'Rp0' : `${n < 0 ? '−' : ''}Rp${a >= 1000 ? `${String(a / 1000).replace('.', ',')} juta` : `${a} ribu`}`; };

// Pesanan antar. `rumah` adalah pintu yang benar, `salah` jawaban pintu lain yang mirip.
export const PESANAN = [
  { barang: 'es kopi, satu gelas', rumah: '7', petunjuk: 'Rumah No. 7',
    terima: [['pintu', 'Satu gelas, dari tujuh kilo? Pantes ongkirnya lebih mahal dari kopinya.'], ['kamu', 'Esnya masih ada satu, Mbak.']] },
  { barang: 'paket kecil', rumah: '12A', petunjuk: 'Rumah No. 12, pagar biru',
    terima: [['pintu', 'Akhirnya! Kurir kemarin nyerah di nomor 12 yang lain.'], ['kamu', 'Kenapa nomornya sama semua, Bu?'], ['pintu', 'Dulu ini satu rumah, terus dibagi buat tiga anak.']],
    salah: { 12: 'Nomor 12, betul. Tapi bukan saya. Yang pagarnya biru.', '12B': 'Ini 12B. B-nya bukan Biru.' } },
  { barang: 'lampu ring', rumah: '6', petunjuk: 'Rumah No. 6',
    terima: [['pintu', 'Buat jualan daring, Mas. Biar kelihatan sukses dulu.']] },
  { barang: 'mi goreng, telurnya dua', rumah: '9', petunjuk: 'Kos No. 9, kamar bawah', cod: 12 },
  { barang: 'obat batuk', rumah: '8', petunjuk: 'Rumah No. 8',
    terima: [['pintu', 'Makasih. Obat ini di puskesmas habis, tapi di aplikasi ada. Aneh, ya.'], ['kamu', 'Cepat sembuh, Pak.']] },
];

// Pesanan ojol, muncul berurutan. `dari` dan `ke` adalah kunci TEMPAT atau ALAMAT di peta.js.
// Penumpang memakai `siapa`; barang memakai `barang`. `cerita` diucapkan di jalan, satu per satu.
export const OJEK = [
  { jenis: 'penumpang', siapa: 'sinta', dari: 'halte', ke: 'layanan',
    naik: [['sinta', 'Mas Yanto kok jadi muda?'], ['kamu', 'Akunnya dipinjam, Mbak. Motornya juga.']],
    cerita: ['Saya antre nomor 214. Kemarin sampai nomor sembilan.', 'Tadi saya nunggu bus sejam, Mas. Enggak datang-datang.', 'Pelan-pelan aja. Kantornya juga gitu.'],
    turun: [['sinta', 'Makasih, Mas. Doakan hari ini nomor saya dipanggil.']] },
  { jenis: 'makanan', barang: 'nasi rames, tiga bungkus', dari: 'warteg', ke: 'puskesmas', masak: true,
    turun: [['pintu', 'Alhamdulillah, akhirnya makan. Dari pagi pasiennya enggak berhenti datang.']] },
  { jenis: 'paket', barang: 'kardus bertuliskan “seragam”', dari: 'ruko', ke: 'kenanga', cari: 'Nomor 7, bukan 7A. Sering salah kirim.',
    turun: [['pintu', 'Ini seragamnya? Saya keterima, Mas! Mulai Senin!'], ['kamu', 'Bayar berapa, Mbak?'], ['pintu', 'Tiga ratus. Murah, katanya.'], ['layar', 'Kamu ingat kuitansi di kopermu.']] },
  { jenis: 'penumpang', siapa: 'wati', dari: 'pasar', ke: 'rt',
    naik: [['wati', 'Belanjaan saya di tengah, ya. Hati-hati, ada telurnya.'], ['kamu', 'Telurnya berapa, Bu?'], ['wati', 'Dua puluh. Kalau kamu hati-hati, sampai rumah tetap dua puluh.']],
    cerita: ['Cabainya lebih mahal dari ongkosnya, Mas. Makanya saya pegang erat.', 'Awas lubang! Itu lubang dari zaman anak saya TK. Sekarang dia yang bikin jalannya.', 'Kalau lewat Jalan Raya jam segini, telurnya keburu netas.'],
    turun: [['wati', 'Telurnya selamat. Kamu juga, kelihatannya.']] },
  { jenis: 'paket', barang: 'obat batuk, satu kresek', dari: 'puskesmas', ke: 'kali', cari: 'Rumah panggung yang tangganya tinggal tiga.',
    turun: [['pintu', 'Loh, katanya obatnya habis?'], ['kamu', 'Baru datang lagi, Bu.'], ['pintu', 'Syukurlah. Anak saya batuk dari minggu lalu.']] },
  { jenis: 'penumpang', siapa: 'slamet', dari: 'layanan', ke: 'masjid',
    naik: [['slamet', 'Saya antre nomor sembilan dari kemarin, Mas. Belum dipanggil juga.']],
    cerita: ['Kata petugasnya, berkas saya kurang satu fotokopi. Sudah saya lengkapi, eh, kurang satu lagi.', 'Loketnya ada empat, Mas. Yang buka cuma satu, itu juga lagi istirahat.', 'Enggak apa-apa. Antre itu juga olahraga, kalau berdirinya lama.'],
    turun: [['slamet', 'Turun di masjid saja, Mas. Saya mau duduk sebentar. Makasih.']] },
  { jenis: 'makanan', barang: 'martabak, cokelat kejunya dobel', dari: 'pasar', ke: 'kos',
    turun: [['pintu', '(delapan tangan muncul dari balik gerbang) Patungan, Mas. Sebentar, kurang dua ribu.']] },
  { jenis: 'penumpang', siapa: 'raka', dari: 'terminal', ke: 'ruko',
    naik: [['raka', 'Mas, ke Senyum Rakyat ya. Saya ada wawancara.'], ['kamu', 'Koper itu baru, ya?'], ['raka', 'Punya Bapak.']],
    cerita: ['Katanya gajinya enam juta, Mas. Enam juta!', 'Mas dulu ke Jakarta juga buat kerja? Terus jadi apa?', 'Gedungnya yang mana, Mas? Yang tinggi?'],
    turun: [['raka', 'Doain ya, Mas!'], ['layar', 'Dia berlari ke dalam ruko. Kopernya mirip kopermu.']] },
];

/** Motor pinjaman Mas Yanto. rupa: [model di vendor/kendaraan atau motor/, warna cat] */
export const MOTOR_YANTO = ['motor-matic', '#3c5878'];
// Motor yang diparkir di pinggir jalan, bergiliran. `kunci`: gantung (tinggal ambil), stang (perlu waktu), gembok (tidak bisa).
export const PARKIRAN = [
  { rupa: ['motor-bebek-standar', '#7a1f2b'], lihat: 'Rantainya lebih mahal daripada motornya.', kunci: 'gembok', bensin: 50, harga: 900, besok: '' },
  { rupa: ['motor-bebek-pedagang', '#2f7d5b'], lihat: 'Di belakangnya ada keranjang sayur. Masih ada satu ikat kangkung.', kunci: 'gantung', bensin: 45, harga: 1700, besok: 'Pemilik motor yang kamu ambil ternyata tukang sayur. Besok dia jualan pakai gerobak pinjaman.' },
  { rupa: ['motor-matic-ramping', '#e3a7b4'], lihat: 'Ada helm kecil bergambar kelinci digantung di setang.', kunci: 'stang', bensin: 60, harga: 2400, besok: 'Pemilik motor yang kamu ambil punya anak kecil. Besok anaknya jalan kaki ke sekolah.' },
  { rupa: ['motor-bebek-harian', '#3c5878'], lihat: 'Di setangnya tergantung kantong obat dari puskesmas.', kunci: 'stang', bensin: 25, harga: 1400, besok: 'Di motor yang kamu ambil ada obat dari puskesmas. Malam ini ada orang sakit yang tidak minum obat.' },
  { rupa: ['motor-ojek-paket', '#23262d'], lihat: 'Jaket ojol dilipat rapi di atas jok. Cicilannya masih ditempel di spidometer: bulan ke-7 dari 36.', kunci: 'gantung', bensin: 80, harga: 2800, besok: 'Pemilik motor yang kamu ambil ternyata tukang ojek. Cicilan motornya masih 29 bulan lagi.' },
  { rupa: ['motor-trail', '#b3161c'], lihat: 'Ada stiker: “Hasil keringat sendiri.”', kunci: 'stang', bensin: 35, harga: 1900, besok: 'Pemilik motor yang kamu ambil menabung bertahun-tahun untuk membelinya.' },
];
// Mobil yang diparkir di halaman. di: [x, z, arah hadap], hidungnya ke jalan.
export const MOBIL_PARKIR = [
  { rupa: ['mobil-hatchback', '#e0a514'], di: [-78, 16.6, Math.PI], lihat: 'Stikernya: “Anak Jalan Tol”. Di kursi belakang ada kursi bayi.', kunci: 'stang', bensin: 55, harga: 7000, besok: 'Di mobil yang kamu ambil ada kursi bayi. Penadah membuangnya di depan bengkel.' },
  { rupa: ['mobil-keluarga', '#1d1f23'], di: [-83, 16.6, Math.PI], lihat: 'Pelat dinasnya ditutup kresek. Kreseknya tembus pandang.', kunci: 'gembok', bensin: 90, harga: 10000, besok: '' },
  { rupa: ['mobil-keluarga', '#b9bcc0'], di: [66.4, -26, -Math.PI / 2], lihat: 'Di dasbornya ada hasil laboratorium, belum dibuka.', kunci: 'stang', bensin: 40, harga: 8500, besok: 'Pemilik mobil yang kamu ambil sedang mengantar anaknya berobat. Mereka pulang naik angkot.' },
  { rupa: ['mobil-hatchback', '#7a1016'], di: [-116, -49.4, 0], lihat: 'Tumpukan rapor di jok depan. Kuncinya tertinggal di pintu.', kunci: 'gantung', bensin: 35, harga: 6000, besok: 'Mobil yang kamu ambil milik seorang guru. Rapor 32 muridnya ikut hilang dan harus ditulis ulang.' },
  { rupa: ['mobil-hatchback', '#2c4a73'], di: [129.5, 78, 0], lihat: 'Mobil taksi online. Di spion ada foto dua anak dan jadwal cicilan.', kunci: 'stang', bensin: 65, harga: 7500, besok: 'Pemilik mobil yang kamu ambil ternyata sopir taksi online. Cicilan mobilnya masih 41 bulan lagi.' },
];
// Kendaraan dinas yang parkir. di: [x, z, arah hadap], badan: [panjang, lebar]
export const DINAS_PARKIR = [
  { nama: 'mobil-ambulans', di: [67.2, -39, -Math.PI / 2], badan: [5.8, 2.1] },
  { nama: 'mobil-polisi', di: [-99.6, 16.9, Math.PI], badan: [4.9, 1.9] },
];
/** Cat mobil yang lewat di jalan, bergiliran. */
export const CAT_JALAN = ['#e8e8e6', '#b9bcc0', '#1d1f23', '#7a1016', '#e0a514', '#5b6670', '#2c4a73', '#8a7a62'];
// Sopir mobil yang dirampas di jalan. mohon: yang dia katakan sesudah ditarik keluar.
export const SOPIR_JALAN = [
  { mohon: [['sopir', 'Mas, jangan. Saya narik taksi online pakai mobil ini.'], ['sopir', 'Kalau hilang, cicilannya tetap harus saya bayar.']], besok: 'Sopir taksi online yang mobilnya kamu rampas tidak bisa kerja. Cicilannya tetap jalan.' },
  { mohon: [['sopir', 'Ambil dompet saya saja, Mas. Mobilnya punya kantor.'], ['sopir', 'Kalau mobilnya hilang, saya yang dipecat.']], besok: 'Orang yang mobilnya kamu rampas dipecat, karena mobil itu milik kantornya.' },
  { mohon: [['sopir', 'Tolong, Mas. Di belakang ada obat buat ibu saya.'], ['sopir', 'Obatnya harus diminum malam ini.']], besok: 'Di mobil yang kamu rampas ada obat untuk ibu sopirnya. Dia harus menebus obat itu lagi.' },
  // 3 dan 4 sopir angkot, 5 dan 6 sopir pikap, 7 dan 8 sopir bis. Urutannya ikut tersimpan, jadi yang baru ditaruh di belakang, paling banyak sepuluh
  { mohon: [['sopirangkot', 'Jangan, Bang! Setoran hari ini belum dapat separuh!']], besok: 'Angkot yang kamu rampas bukan milik sopirnya. Dia harus tetap menyetor Rp120 ribu sehari ke juragannya.' },
  { mohon: [['sopirangkot', 'Itu penumpang saya mau diturunkan di mana, Bang?!']], besok: 'Penumpang angkot yang kamu rampas pulang jalan kaki. Salah satunya ibu yang membawa beras lima kilo.' },
  { mohon: [['sopir', 'Pikapnya boleh. Muatannya jangan, Mas. Itu pesanan orang.']], besok: 'Barang di pikap yang kamu rampas pesanan orang. Sopirnya disuruh mengganti semuanya.' },
  { mohon: [['sopir', 'Mas, ini pikap sewaan. KTP saya ditahan pemiliknya.']], besok: 'Pikap yang kamu rampas ternyata sewaan. KTP sopirnya ditahan sampai pikapnya kembali.' },
  { mohon: [['sopir', 'Ini bis, Mas! Bis! Kamu mau parkir di mana?!']], besok: 'Bis yang kamu rampas satu-satunya bis pagi ke Kantor Layanan. Empat puluh orang terlambat antre.' },
  { mohon: [['sopir', 'Turunkan penumpangnya dulu, Mas. Kasihan, ada yang mau ke rumah sakit.']], besok: 'Seorang penumpang bis yang kamu rampas sedang menuju rumah sakit. Dia melanjutkan perjalanan naik becak.' },
];
/** Pengendara motor yang dirampas di jalan. ojol: pengemudi ojol, yang lain orang biasa. */
export const PENGENDARA_JALAN = [
  { ojol: true, mohon: [['pengendara', 'Mas, jangan! Saya baru dapat dua pesanan hari ini.']], besok: 'Pengemudi ojol yang motornya kamu rampas tidak bisa narik. Akunnya juga dikunci, karena pesanannya tidak pernah sampai.' },
  { ojol: true, mohon: [['pengendara', 'Mas, kita sama-sama cari makan. Tolong, Mas.']], besok: 'Pengemudi ojol yang motornya kamu rampas sekarang mengantar makanan jalan kaki.' },
  { mohon: [['pengendara', 'Jangan, Mas! Motornya belum lunas!']], besok: 'Motor yang kamu rampas belum lunas. Pemiliknya masih harus mencicil dua tahun lagi.' },
  { mohon: [['pengendara', 'Tolong, Mas. Saya mau jemput anak di sekolah.']], besok: 'Pemilik motor yang kamu rampas terlambat menjemput anaknya. Anaknya menunggu di gerbang sekolah sampai sore.' },
  { mohon: [['pengendara', 'Ambil uangnya saja, Mas. Motornya punya kakak saya.']], besok: 'Motor yang kamu rampas ternyata pinjaman. Pemiliknya mengira adiknya sendiri yang menjualnya.' },
];
/** Model dan warna motor di jalan. Urutannya ikut tersimpan di simpanan pemain, jadi yang baru ditaruh di belakang. */
export const MOTOR_JALAN = ['motor-matic', 'motor-trail', 'motor-ojek-paket', 'motor-bebek-harian', 'motor-matic-ramping', 'motor-bebek-standar', 'motor-bebek-pedagang', 'motor-anti-banjir'], CAT_MOTOR = ['#23262d', '#b3161c', '#e9e7e0', '#3c5878', '#4a4f57', '#2f7d5b', '#c9772b'];
/** Nomor motor yang dirampas di jalan: 1000 ke atas. */
export const motorJalan = (model, cat, orang) => 1000 + model * 100 + cat * 10 + orang;
const motorDariJalan = (i) => { const n = i - 1000; return { rupa: [MOTOR_JALAN[Math.floor(n / 100)], CAT_MOTOR[Math.floor(n / 10) % 10]], lihat: '', kunci: 'gantung', bensin: 35 + n % 7 * 6, harga: 1500 + n % 5 * 200, besok: PENGENDARA_JALAN[n % 10].besok }; };
export const nomorMobil = (i) => i >= 100 && i < 1000;
/** Nomor mobil yang dirampas di jalan: 200 ke atas, supaya bisa disimpan sebagai satu angka. */
export const mobilJalan = (jenis, cat, sopir) => 200 + jenis * 100 + cat * 10 + sopir;
/** Mobil yang bisa dirampas di jalan. Urutannya ikut tersimpan, paling banyak delapan supaya nomornya tetap di bawah 1000. sopir: nomor di SOPIR_JALAN; ikut: penumpang yang lari turun. */
export const RAMPASAN = [
  { model: 'mobil-hatchback', kata: 'mobil', harga: 6000, sopir: [0, 1, 2] }, { model: 'mobil-keluarga', kata: 'mobil', harga: 8000, sopir: [0, 1, 2] },
  { model: 'angkot-biru', kata: 'angkot', harga: 4500, sopir: [3, 4], ikut: ['wati', 'raka'] }, { model: 'angkot-merah', kata: 'angkot', harga: 4500, sopir: [4, 3], ikut: ['sinta', 'slamet'] },
  { model: 'pikap-bak', kata: 'pikap', harga: 5000, sopir: [5, 6] }, { model: 'pikap-terpal', kata: 'pikap', harga: 5500, sopir: [5, 6] }, { model: 'pikap-warung', kata: 'pikap', harga: 5200, sopir: [5] },
  { model: 'bus-putih', kata: 'bis', harga: 3000, sopir: [7, 8], ikut: ['wati', 'raka', 'sinta'] },      // murah: penadahnya tidak punya tempat untuk menyembunyikan bis
];
const dariJalan = (i) => { const n = i - 200, r = RAMPASAN[Math.floor(n / 100)], s = SOPIR_JALAN[n % 10]; return { rupa: [r.model, CAT_JALAN[Math.floor(n / 10) % 10]], lihat: '', kunci: 'gantung', bensin: 35 + n % 7 * 6, harga: r.harga, besok: s.besok }; };
/** Sebutan kendaraan nomor i. */
export const kataKendaraan = (i) => (!nomorMobil(i) ? 'motor' : i >= 200 ? RAMPASAN[Math.floor((i - 200) / 100)].kata : 'mobil');
/** Data kendaraan nomor i. Mobil parkir dinomori mulai dari 100, mobil rampasan mulai dari 200, motor rampasan mulai dari 1000. */
export const parkiran = (i) => (i >= 1000 ? motorDariJalan(i) : i >= 200 ? dariJalan(i) : i >= 100 ? MOBIL_PARKIR[i - 100] : PARKIRAN[i % PARKIRAN.length]);

/** Orang lewat yang bisa dipalak. kuat: berapa pukulan sampai jatuh. berani: peluang melawan. */
export const KORBAN = {
  sinta: { kuat: 2, berani: .15, uang: [40, 90], lihat: 'Tasnya didekap ke depan. Dia sudah melihatmu sebelum kamu melihat dia.', dompet: 'Kartu karyawan, dua karcis bus, foto kucing.' },
  wati: { kuat: 2, berani: .3, uang: [30, 80], lihat: 'Belanjaannya dua kantong. Uang kembaliannya masih digenggam.', dompet: 'Uang belanja, dilipat menurut hari. Hari Kamis dan Jumat masih ada.' },
  slamet: { kuat: 4, berani: .5, uang: [20, 60], lihat: 'Jalannya pelan. Mapnya berisi nomor antrean kemarin.', dompet: 'Kartu berobat, nomor antrean, foto cucu.' },
  raka: { kuat: 4, berani: .6, uang: [50, 150], lihat: 'Seumuranmu. Sepatunya baru disemir, seperti orang mau wawancara.', dompet: 'Ongkos pulang kampung, dibungkus kertas bertuliskan “jangan dipakai”.' },
};

KORBAN.warga = { kuat: 3, berani: .5, uang: [20, 60], lihat: 'Dia melihatmu sebentar, lalu melihat jalan.', dompet: 'Tidak banyak.' };
for (const id of ['yanto', 'hansip', ...Object.keys(JADWAL)]) KORBAN[id] = { kuat: 3, berani: .3, uang: [20, 60], lihat: 'Dia mengenalimu.', dompet: 'Tidak banyak.' };

export const TAKSI = [
  { jenis: 'penumpang', siapa: 'sinta', dari: 'layanan', ke: 'kamboja',
    naik: [['sinta', 'Akhirnya bisa duduk. Dari pagi saya antre sambil berdiri, Mas.']],
    cerita: ['Nomor saya tadi dipanggil, Mas. Tapi saya lagi di toilet. Jadi besok harus antre lagi.', 'AC-nya boleh dinyalakan? Oh. Itu sudah nyala.', 'Besok saya ke sana lagi. Bawa bekal.'], turun: [['sinta', 'Saya kasih bintang lima, ya. Makasih, Mas.']] },
  { jenis: 'penumpang', siapa: 'raka', dari: 'ruko', ke: 'terminal',
    naik: [['raka', '(memangku koper) Terminal, Mas. Yang jurusan pulang.'], ['kamu', 'Wawancaranya?'], ['raka', 'Penipuan, Mas. Saya sudah bayar seragam tiga ratus ribu, ternyata kantornya enggak ada.']],
    cerita: ['Saya sudah bilang ke Bapak kalau diterima.', 'Mas pernah ketipu juga, enggak?', 'Kalau pulang sekarang, sampai rumah pas subuh. Bapak sudah bangun jam segitu.'], turun: [['raka', 'Makasih, Mas. Kopernya enteng, kok. Yang berat itu nanti, bilang ke Bapak.']] },
  { jenis: 'penumpang', siapa: 'slamet', dari: 'puskesmas', ke: 'kapuk',
    naik: [['slamet', 'Anak saya yang pesan. Katanya biar saya tidak naik angkot. Saya suka angkot.']],
    cerita: ['Dokternya bilang jangan banyak pikiran. Saya jadi kepikiran.', 'Mobilnya wangi, ya. Adem lagi.', 'Kiri, Mas! Eh, maaf. Kebiasaan naik angkot.'], turun: [['slamet', 'Sudah dibayar anak saya lewat ponsel, ya? Makasih, Nak.']] },
  { jenis: 'penumpang', siapa: 'wati', dari: 'pasar', ke: 'kamboja',
    naik: [['wati', 'Pengajian pindah ke rumah Haji Mamat. Ini lemper seratus biji, jangan direm mendadak.']],
    cerita: ['Pelan, Mas! Ada lemper yang jatuh.', 'Dulu naik becak. Sekarang naik mobil, sampainya sama lamanya.'], turun: [['wati', 'Tinggal sembilan puluh tujuh. Yang tiga jatuh di jalan. Ya sudah, enggak apa-apa.']] },
  { jenis: 'penumpang', siapa: 'sinta', dari: 'halte', ke: 'sekolah',
    naik: [['sinta', 'Rapat orang tua murid. Saya tantenya. Orang tuanya kerja.']],
    cerita: ['Iurannya sukarela, Mas. Jumlahnya sudah ditentukan.', 'Kemarin genteng kelasnya jatuh. Untung lagi libur.'], turun: [['sinta', 'Doakan saya tidak dipilih jadi bendahara.']] },
  { jenis: 'penumpang', siapa: 'slamet', dari: 'kapuk', ke: 'layanan',
    naik: [['slamet', 'Berkas saya masih kurang satu fotokopi, Mas. Jadi saya balik lagi.']],
    cerita: ['Kalau hari ini selesai, saya bingung besok ngapain.', 'Pelan saja. Loketnya juga belum tentu buka.'], turun: [['slamet', 'Nah, loketnya sudah tutup. Besok saya ke sini lagi. Makasih, Mas.']] },
  { jenis: 'penumpang', siapa: 'raka', dari: 'terminal', ke: 'kenanga',
    naik: [['raka', 'Enggak jadi pulang, Mas. Ada teman sekampung ngontrak di Jalan Kenanga.']],
    cerita: ['Katanya di gudang ada kerjaan. Enggak disuruh bayar seragam dulu.', 'Saya ditelepon Bapak. Saya bilang lagi rapat.'], turun: [['raka', 'Rumahnya yang ini, nomor 7A. Makasih, Mas.']] },
];
export const BECAK = [
  { jenis: 'penumpang', siapa: 'wati', dari: 'becak', ke: 'rt',
    naik: [['wati', 'Loh, tukang becaknya ganti orang, ya?']],
    cerita: ['Lewat jalan samping saja. Becak enggak boleh lewat Jalan Raya.', 'Berat, ya? Itu berasnya. Bukan saya.'], turun: [['wati', 'Sampai. Kamu istirahat dulu, mukamu sudah warna cabai.']] },
  { jenis: 'paket', barang: 'dua karung beras', dari: 'becak', ke: 'warteg', turun: [['pintu', 'Taruh di situ. Untung cepat, berasnya sudah mau habis.']] },
  { jenis: 'penumpang', siapa: 'slamet', dari: 'warteg', ke: 'kos',
    naik: [['slamet', 'Saya mau lihat kos buat cucu. Katanya dekat. Semua orang bilang dekat.']],
    cerita: ['Dulu saya narik becak juga, dua puluh tahun. Lutut saya masih sakit sampai sekarang.', 'Kalau tanjakan, badannya condong ke depan. Jangan berdiri.'], turun: [['slamet', 'Kayuhanmu masih kaku. Tapi kamu hati-hati. Bagus.']] },
  { jenis: 'penumpang', siapa: 'sinta', dari: 'kos', ke: 'becak',
    naik: [['sinta', 'Sebentar saja, ke samping pasar. Hak sepatu saya patah.']], cerita: ['Naik becak itu pelan, tapi semua orang jadi kelihatan.'], turun: [['sinta', 'Makasih. Adem juga naik becak.']] },
  { jenis: 'paket', barang: 'lemari plastik bekas', dari: 'kos', ke: 'warteg', turun: [['pintu', 'Loh, yang datang cuma lacinya? Lemarinya mana?']] },
  { jenis: 'penumpang', siapa: 'raka', dari: 'warteg', ke: 'becak',
    naik: [['raka', 'Mas, saya baru sekali naik becak. Duduknya di depan? Yang nabrak duluan saya, dong.']], cerita: ['Mas, itu ada motor. Mas. Mas!', 'Seru juga. Saya merem.'], turun: [['raka', 'Seru, Mas. Makasih, ya.']] },
  { jenis: 'penumpang', siapa: 'wati', dari: 'rt', ke: 'kos', naik: [['wati', 'Arisannya pindah tempat. Yang menang bulan lalu malah pindah ke Bekasi.']], cerita: ['Pelan-pelan. Arisannya juga belum tentu ada orangnya.'], turun: [['wati', 'Nah, dengar? Sudah ribut. Berarti benar di sini.']] },
];
const DAFTAR_PESANAN = { ojek: OJEK, taksi: TAKSI, becak: BECAK };
/** Semua pesanan untuk satu jenis pekerjaan. */
export const daftarPesanan = (kerja = 'ojek') => DAFTAR_PESANAN[kerja];

// Preman memalak warga: muncul sekali sehari di tiap tempat. geser: letak korban dari titik tempatnya, dan arah hadapnya.
export const ADEGAN = [
  { id: 'pasar', di: 'pasar', geser: [7, .6, Math.PI / 2], jam: [7.5, 12.5], korban: 'wati', jumlah: 1, kata: 'Uang keamanan, Bu. Biar aman dari saya.', terima: 'Itu uang belanja sampai Kamis. Makasih, ya, Nak. Tangannya tidak apa-apa?', ingat: 'Bu Wati bercerita ke seluruh pasar bahwa kamu menolongnya dari preman.' },
  { id: 'terminal', geng: true, di: 'terminal', geser: [-7, 1.2, -Math.PI / 2], jam: [12.5, 17.5], korban: 'slamet', jumlah: 2, kata: 'Duduk di terminal bayar, Pak. Berdiri juga bayar.', terima: 'Saya kira tidak ada yang mau berhenti. Biasanya orang tiba-tiba sibuk melihat ponsel.', ingat: 'Uang Pak Slamet tidak jadi diambil preman, karena kamu menolongnya.' },
  { id: 'halte', di: 'halte', geser: [-9, -1.8, -Math.PI / 2], jam: [17.8, 22], korban: 'sinta', jumlah: 1, kata: 'Ponselnya bagus, Mbak. Pinjam. Selamanya.', terima: 'Tadi ada tiga orang lewat. Kamu yang keempat. Makasih.', ingat: 'Ponsel Mbak Sinta tidak jadi diambil preman, karena kamu menolongnya.' },
  // mulai minggu kedua
  { id: 'puskesmas', hari: 8, di: 'puskesmas', geser: [-1.4, 7, 0], jam: [8, 12], korban: 'wati', jumlah: 2, kata: 'Obatnya gratis, kan, Bu? Berarti uangnya masih ada.', terima: 'Obat saya masih utuh. Yang gemetar cuma tangannya.', ingat: 'Obat dan uang Bu Wati tidak jadi diambil preman, karena kamu menolongnya.' },
  { id: 'kafe', geng: true, hari: 8, di: 'kafe', geser: [6, -1.6, Math.PI / 2], jam: [13, 17.5], korban: 'raka', jumlah: 1, kata: 'Laptopnya berat, ya? Sini, dibawakan. Sampai rumah saya.', terima: 'Skripsi saya di situ semua. Bab empat. (memeluk tasnya) Bab empat, Bang.', ingat: 'Laptop Raka yang berisi skripsinya tidak jadi diambil preman, karena kamu menolongnya.' },
  { id: 'ruko', geng: true, hari: 8, di: 'ruko', geser: [9, -1.4, Math.PI / 2], jam: [18, 22], korban: 'slamet', jumlah: 2, kata: 'Lewat sini malam-malam kena tarif malam, Pak.', terima: 'Tadi saya sudah siap kehilangan sandal juga. Makasih, Nak.', ingat: 'Pak Slamet berani pulang lewat ruko lagi, karena kamu mengusir premannya.' },
];

const NGOBROL = {
  tini: [
    (g) => [['tini', 'Kamarmu di bawah, ya? Kalau hujan besar, kamar bawah suka kebanjiran.'], ['kamu', 'Terus saya harus bagaimana, Bu?'], ['tini', 'Barang-barangmu taruh di tempat tinggi. Jangan di lantai.']],
    (g) => [['tini', 'Kakek Darmo kalau diantari galon jangan ditinggal di depan pintu. Dia enggak kuat angkat, tapi enggak akan bilang.']],
    (g) => [['tini', 'Kalau malam ada lelaki berkemeja bunga yang ramah sekali, hati-hati. Itu Bang Rompal. Dia suka meminjamkan uang, terus menagih lebih.']],
  ],
  yanto: [
    () => [['yanto', 'Kata aplikasi jaraknya dekat. Aplikasinya enggak pernah kena macet.']],
    () => [['yanto', 'Sehari bisa dapat dua ratus ribu. Tapi habis dipotong bensin, cicilan, sama tilang, sisanya sedikit.']],
    () => [['yanto', 'Motor enggak bisa masuk gang kalau Pak Lurah lagi tidur di tengah.'], ['kamu', 'Pak Lurah?'], ['yanto', 'Kucing.']],
  ],
  ida: [
    () => [['ida', 'Garis cokelat di tembok kamarmu itu bekas banjir. Tenang, sewanya enggak saya naikkan.']],
    () => [['ida', 'Saya tidak nagih. Saya cuma berdiri di sini sampai dibayar.']],
  ],
  kakek: [
    () => [['kakek', 'Dulu dari sini kelihatan laut.'], ['kamu', 'Sekarang, Kek?'], ['kakek', 'Sekarang ketutup gedung.']],
    () => [['kakek', 'Duduk di sini masih gratis. Belum ada yang kepikiran menagih.']],
  ],
};

function ngobrol(g, id) {
  const baris = NGOBROL[id], n = g.s.obrolan[id] ?? 0;
  g.s.obrolan[id] = n + 1;
  if (g.dekatHariIni(id)) g.kabar(`${ORANG[id].nama} mulai mengenalmu`);
  return { baris: baris[n % baris.length](g) };
}

/** Harga langganan: Bu Tini memotong sepuluh persen untuk yang akrab, dua puluh untuk yang sudah seperti anak sendiri. */
export const hargaTini = (g, n) => Math.floor(n * (g.s.dekat.tini >= 5 ? .8 : g.s.dekat.tini >= 3 ? .9 : 1));
const beli = (g, id, penuh, tawar, harga = hargaTini(g, penuh)) => ({
  t: harga < penuh ? `${tawar}, harga langganan` : tawar, harga, pokok: id !== 'kopi', aksi: () => {
    g.bayar(harga, id === 'kopi' ? 'Kopi' : BARANG[id]?.nama ?? 'Makan', id === 'kopi' ? 'biasa' : 'pokok', 'Kasbon Bu Tini');
    if (id === 'makan') { g.makan(42, 1); g.lewat(25); return { baris: [['layar', 'Nasi, telur, sambal. Tempenya ditambah tanpa bilang apa-apa.']] }; }
    if (id === 'kopi') { g.makan(14); g.lewat(8); return { baris: [['tini', 'Gelasnya balikin.']] }; }
    g.ambil(id); return { baris: [['tini', 'Dimakan, jangan dilihatin.']] };
  },
});

/** Antar galon itu kerja harian: bisa diulang, tapi ajakan yang mulai sendiri dan adegannya hanya untuk yang pertama. */
const catatAntar = (g) => { (g.s.tonton ??= {}).antar = 1; };
export const pernahAntar = (g) => !!(g.s.tonton?.antar || g.s.tonton?.galon);

export const DIALOG = {
  // ---- pagi, di depan kamar ------------------------------------------------
  pembuka: (g) => ({
    baris: [
      ['dodi', '(dari balik tembok) Woi, orang baru! Udah bangun? Gue Dodi, kamar sebelah.'],
      ['dodi', 'Kalau lu butuh apa-apa, ketok aja. Kalau gue yang ngetok, pura-pura tidur. Paling gue mau pinjam duit.'],
      ['layar', 'Ada yang berdiri di depan pintumu. Sudah dari tadi.'],
    ],
  }),
  ida: (g) => {
    const s = g.s, sisa = g.sisaSewa();
    if (!s.tanda.kenalIda) return {
      baris: [
        ['ida', 'Pagi. Saya Ida, yang punya kos. Tidurnya enak?'],
        ['kamu', 'Lumayan, Bu.'],
        ['ida', `Bagus. Itu ${rp(ATUR.sewa)}. Sewa minggu pertama.`],
        ['kamu', `Uang saya tinggal ${rp(s.uang)}, Bu.`],
        ['ida', 'Nanti jam delapan malam saya ke sini lagi, ambil uangnya. Kalau butuh kerja, tanya di warung Bu Tini atau pangkalan ojol, di depan gang.'],
      ],
      selesai: () => { s.tanda.kenalIda = true; g.tagihanBaru(); },
    };
    if (s.rumah.id !== 1) return kembaliKeIda(g);
    if (s.sewa.status === 'utang') return { baris: [['ida', 'Sewamu belum lunas. Kertas tagihan di pintu saya lepas kalau sudah dibayar. Bayar lewat ponsel juga boleh.']], pilihan: [{ t: 'Ngobrol', aksi: () => ngobrol(g, 'ida') }, { t: 'Pamit' }] };
    if (sisa <= 0) return { baris: [['ida', g.jam() >= 19 ? 'Sudah lunas. Tidur sana, dindingnya jangan disender. Lembap.' : 'Sewamu sudah lunas. Makasih, ya.']], pilihan: [{ t: 'Ngobrol', aksi: () => ngobrol(g, 'ida') }, { t: 'Pamit' }] };
    const malam = g.jam() >= ATUR.jamTagih;
    return {
      baris: [['ida', malam ? `Sudah jam delapan. Sewanya ${rp(sisa)}.` : `Sewanya kurang ${rp(sisa)}. Saya tunggu sampai jam delapan malam.`]],
      pilihan: [
        { t: 'Bayar lunas', harga: sisa, aksi: () => { g.bayarSewa(sisa); return { baris: [['ida', 'Pas. (menghitung lagi) Pas.'], ['ida', 'Ini kuitansinya. Disimpan, ya.']] }; } },
        s.uang > 5 && s.uang < sisa && { t: `Cicil dulu ${rp(s.uang - 5)}`, aksi: () => { g.bayarSewa(s.uang - 5); return { baris: [['ida', `Saya catat. Kurang ${rp(g.sisaSewa())}.`], ['ida', 'Lima ribunya buat apa?'], ['kamu', 'Buat besok, Bu.']] }; } },
        malam && { t: 'Minta tempo tiga hari', kunci: s.musuh.ida ? 'Bu Ida tidak lupa' : s.maling.tertangkap || s.jahat.kantor || s.buron ? 'Bu Ida sudah dengar soal kamu' : s.dekat.ida < 2 && 'Bu Ida belum cukup kenal', aksi: () => { g.tempo(); return { baris: [['ida', 'Ya sudah, saya kasih waktu tiga hari. Saya malas cari penghuni baru.']] }; } },
        malam && { t: 'Bilang belum ada', aksi: () => { g.gagalSewa(); return { baris: [['ida', 'Ya sudah. Saya tulis sebagai utang.'], ['ida', 'Tagihannya saya tempel di pintu kamarmu, biar kamu ingat.']] }; } },
        !malam && { t: 'Ngobrol', aksi: () => ngobrol(g, 'ida') },
        !malam && !s.tanda.keran && g.jam() < 18 && { t: 'Ada yang bisa saya bantu?', kegiatan: 'cuci', kunci: !!g.s.antar && 'Tanganmu penuh', aksi: () => {
          s.tanda.keran = true; g.lewat(50); g.lelah(8); g.dekat('ida', 1);
          return { baris: [['ida', 'Keran di belakang bocor. Kamu bisa betulkan?'], ['layar', 'Lima puluh menit kemudian kerannya tidak bocor lagi. Bajumu basah semua.'], ['ida', 'Rapi juga. Tukang yang kemarin malah bikin kerannya patah.']] };
        } },
        { t: 'Pamit' },
      ],
    };
  },

  // ---- warung ---------------------------------------------------------------
  tini: (g) => {
    if (g.s.musuh.tini) return DIALOG.musuh(g, 'tini');
    const s = g.s;
    const salam = !s.tanda.kenalTini
      ? [['tini', 'Heh, jangan berdiri di situ, nanti pembeli enggak bisa masuk.'], ['kamu', 'Maaf, Bu.'], ['tini', 'Sudah makan belum? (menyodorkan teh tanpa menunggu jawaban) Tehnya gratis. Hari ini saja.'], ...(s.hari === 1 && !s.misi.bukan && g.jam() < 16 ? [['tini', 'Kamu butuh uang, kan? Di pasar ada kerja angkut barang, dibayar harian. Bilang saja saya yang menyuruh.']] : [])]
      : s.tanda.galon === 'pintu' && !s.tanda.dimarahi
        ? [['tini', 'Galonnya kamu tinggal di depan pintu Kakek. Waktu saya lewat, dia lagi mendorongnya pakai kaki.'], ['tini', 'Saya kan sudah bilang, dia enggak kuat angkat.']]
        : s.tanda.galon === 'dalam' && !s.tanda.dipuji
          ? [['tini', 'Kata Kakek, galonnya kamu angkat sampai dapur. (menuang teh) Ini teh buat kamu. Gratis.']]
          : [['tini', g.jam() >= 19 ? 'Malam-malam ke sini. Mau makan, atau cuma mau duduk?' : 'Jangan berdiri saja. Mau beli, atau mau cari kerjaan?']];
    return {
      baris: salam,
      selesai: () => {
        if (!s.tanda.kenalTini) { s.tanda.kenalTini = true; g.makan(8); }
        else if (s.tanda.galon === 'pintu' && !s.tanda.dimarahi) { s.tanda.dimarahi = true; g.dekat('tini', -1); g.namaBaik(-1); }
        else if (s.tanda.galon === 'dalam' && !s.tanda.dipuji) { s.tanda.dipuji = true; g.dekat('tini', 1); g.namaBaik(1); }
      },
      pilihan: [
        s.lirik.n >= 2 && !s.buron && dibelaWarga(g) ? { jalur: 'baik', t: 'Minta disembunyikan', aksi: () => { g.lupakan(); g.lewat(20); return { baris: [['tini', 'Sini, ke belakang. Pura-pura cuci piring.'], ['warga', 'Bu, lihat orang lari ke sini?'], ['tini', 'Dari tadi yang di sini cuma yang mau makan. Kamu mau makan?'], ['layar', 'Mereka pergi. Karena namamu baik di sini, Bu Tini tidak bertanya apa-apa.']] }; } } : null,
        { t: 'Ngobrol', aksi: () => ngobrol(g, 'tini') },
        beli(g, 'makan', 15, 'Makan di sini'),
        beli(g, 'kopi', 5, 'Kopi hitam'),
        beli(g, 'nasi', 15, 'Bungkus nasi, dibawa'),
        !g.mampu(15, 'pokok') && { t: 'Makan dulu, bayar besok', aksi: () => {
          if (s.dekat.tini < 3) return { baris: [['tini', 'Belum bisa. Saya belum kenal kamu. Sering-sering mampir dulu.']] };
          g.utang(15, 'Makan, dicatat Bu Tini'); g.makan(42, 1); g.lewat(25);
          return { baris: [['tini', 'Saya catat jadi utang, ya. Pakai pensil, biar gampang dihapus kalau sudah dibayar.']] };
        } },
        !s.tanda.galon && g.jam() < 17.5 && { t: 'Tanya kerjaan', kunci: g.penuh() && 'Tanganmu penuh', aksi: () => DIALOG.galon(g) },
        { t: 'Pamit', aksi: () => (s.dekat.tini >= 3 ? { baris: [['tini', 'Hati-hati. Kalau lapar jangan ditahan, nanti kamu sakit.']] } : null) },
      ],
    };
  },
  radio: (g) => {
    g.s.tanda.radio = true;
    return {
      baris: [['layar', 'Radio: “... kebutuhan hidup layak di Jakarta hampir enam juta rupiah sebulan. Selanjutnya, lagu gembira.”']],
      kartu: { judul: 'Bukan karangan', isi: 'Survei BPS: kebutuhan hidup layak di Jakarta Rp5.898.511 sebulan. Upah minimum 2025 sekitar Rp5,4 juta.', sumber: 'Metro TV, Desember 2025', url: 'https://www.metrotvnews.com/read/NgxCax8n-bps-biaya-hidup-di-jakarta-tertinggi-capai-rp58-juta-per-bulan' },
    };
  },

  // ---- pangkalan ojol ---------------------------------------------------------
  yanto: (g) => {
    if (g.s.musuh.yanto) return DIALOG.musuh(g, 'yanto');
    const s = g.s, a = s.antar;
    if (a) return { baris: [['yanto', `${PESANAN[a.i].petunjuk}. Cepat, ya, sudah ditunggu.`]] };
    if (s.motor.ada) return {
      baris: [['yanto', s.ojek ? 'Loh, pesanannya belum sampai. Antar dulu, baru ke sini.' : g.setoran() ? `Motor saya aman? Kembalikan paling malam jam sembilan, sekalian bayar sewa motornya ${rp(g.setoran())}${g.servis() ? `, ditambah servis bekas jatuh ${rp(g.servis())}` : ''}.` : g.servis() ? `Motormu lecet bekas jatuh. Nanti saya servis, biayanya ${rp(g.servis())}.` : 'Motormu aman? Parkir di sini paling malam jam sembilan, biar ada yang jaga.']],
      pilihan: [
        { t: 'Kembalikan motor', kunci: s.ojek ? 'Selesaikan atau batalkan dulu pesanannya' : !g.motorDekat && 'Bawa motornya ke pangkalan', aksi: () => {
          const kurang = g.kembaliMotor(); return { baris: [['yanto', kurang ? `Kurang ${rp(kurang)}. Saya catat jadi utang, ya.` : 'Uangnya pas. Motornya juga aman. Makasih.'], ...(s.bintang.length ? [['yanto', `Bintangmu ${g.bintang().toFixed(1).replace('.', ',')}. ${g.bintang() >= 4 ? 'Saya saja belum pernah segitu.' : 'Di bawah empat, besok pesanannya sedikit.'}`]] : [])] };
        } },
        { t: 'Ngobrol', aksi: () => ngobrol(g, 'yanto') }, { t: 'Pamit' },
      ],
    };
    if (s.sewaan) return { baris: [['yanto', s.sewaan.jenis === 'becak' ? 'Becak? Pinggang saya ikut sakit melihatnya.' : 'Wah, mobil. Kembalikan dulu yang itu, baru bicara motor saya.']], pilihan: [{ t: 'Ngobrol', aksi: () => ngobrol(g, 'yanto') }, { t: 'Pamit' }] };
    const jatah = g.sisaJatah(), bisa = !s.buron && s.antarKe < ATUR.maksAntar && jatah > 0 && g.jam() < 18, tunggu = Math.ceil(s.antarBuka - s.menit);
    return {
      baris: !s.tanda.kenalYanto
        ? [['yanto', 'Orang baru, ya? Saya Yanto, tukang ojek. Pinggang saya lagi sakit, jadi saya butuh orang buat mengantar pesanan.'], ['yanto', `Pesanan di dalam gang kamu antar jalan kaki, dibayar ${rp(ATUR.ongkir)}. Kalau bisa naik motor, pakai motor saya buat ngojek. Sewanya ${rp(ATUR.setoran)} sehari, bensinnya kamu yang isi.`], ['yanto', 'Nomor rumah di sini berantakan. Baca petunjuknya dulu sebelum mengetuk.']]
        : [['yanto', jatah <= 0 ? 'Pesanan hari ini sudah habis. Besok ke sini lagi.' : tunggu > 0 ? 'Belum ada pesanan masuk. Tunggu sebentar.' : 'Pas sekali. Ada pesanan masuk.']],
      selesai: () => { s.tanda.kenalYanto = true; },
      pilihan: [
        narikMotorSendiri(g), !s.motorKe && !s.narikSendiri && { t: g.setoran() ? 'Pinjam motor buat narik' : 'Ambil motor cicilanmu', kunci: g.setoran() && motorYantoDitarik(g) ? 'Motornya sudah ditarik' : s.maling.tertangkap || s.jahat.kantor || s.buron ? 'Mas Yanto sudah dengar soal kamu' : g.jam() >= ATUR.jamPinjam ? 'Sudah sore' : jatah <= 0 ? 'Pesanan hari ini habis' : g.penuh() ? 'Tanganmu penuh' : !g.mampu(ATUR.bensin, 'pokok') && `Bensinnya ${rp(ATUR.bensin)}`, aksi: () => ({
          baris: g.setoran() === 0 ? [['yanto', 'Motormu sudah saya bersihkan. Masih kredit, jadi jangan sampai rusak.'], ['yanto', 'Jam sembilan malam parkir lagi di sini.']] : [['yanto', 'Ini kuncinya. Bensinnya tinggal sedikit, isi dulu di SPBU, belok kanan dari gang. Kalau habis di jalan, beli bensin botolan.'], ['yanto', 'Jalan di lajur kiri, dan hindari lubang. Kalau bawa penumpang, jangan ngebut.'], ['yanto', `Paling malam jam sembilan, kembalikan motornya ke sini. Sewanya ${rp(g.setoran())}, dibayar waktu itu.`]], selesai: () => g.pinjamMotor() }) },
        bisa && { t: tunggu > 0 ? `Tunggu pesanan jalan kaki (${tunggu} menit)` : 'Ambil pesanan jalan kaki', kunci: g.penuh() && 'Tanganmu penuh', aksi: () => {
          if (tunggu > 0) g.lewat(tunggu);
          const p = PESANAN[s.antarKe];
          return { baris: [['yanto', `${p.barang[0].toUpperCase()}${p.barang.slice(1)}. ${p.petunjuk}.`], ...(p.cod ? [['yanto', `Yang ini belum dibayar. Minta ${rp(p.cod)} ke pemesannya, lalu kasih ke saya.`]] : [])], selesai: () => g.mulaiAntar() };
        } },
        urusArmada(g), motorKredit(g), { t: 'Ngobrol', aksi: () => ngobrol(g, 'yanto') },
        { t: 'Pamit' },
      ],
    };
  },

  // ---- ngojek pakai motor ------------------------------------------------------
  jemput: (g) => {
    const p = g.pesananOjek(), baris = p.naik ?? [['layar', `Kamu mengambil ${p.barang}.`], ...(p.cari ? [['layar', `Catatan pemesan: “${p.cari}”`]] : [])];
    return { baris: p.masak ? [['pintu', 'Nasinya baru dimasak, Mas. Duduk dulu.'], ['layar', 'Kamu menunggu sepuluh menit.'], ...baris] : baris, selesai: () => { if (p.masak) g.lewat(10); g.jemput(); } };
  },
  sampai: (g) => {
    const p = g.pesananOjek(), jenis = g.s.ojek.jenis ?? 'ojek', h = g.selesaiOjek(), naik = naikJenjang(g, jenis), baris = [...(h.goyang > 1 && p.jenis === 'penumpang' ? [[p.siapa, OMELAN[p.siapa].kasar[0]]] : p.turun), ['layar', `${h.telat ? 'Telat, ongkosnya dipotong. ' : ''}${rp(h.uang)}${h.tip ? `, termasuk tip ${rp(h.tip)}` : ''}. Bintang ${h.bintang}.`]];
    return { baris: [...baris, ...naik.baris], ...(naik.sesudah && { sesudah: naik.sesudah, sesudahBaris: baris.length }) };
  },
  spbu: (g) => ({
    baris: [['layar', g.tangki().bensin > 95 ? 'Tangkinya sudah penuh.' : 'Antreannya pendek. Petugasnya bertanya: “Mau isi berapa?”']],
    pilihan: g.tangki().bensin > 95 ? null : [
      { t: 'Isi penuh', harga: g.hargaPenuh(), pokok: true, aksi: () => { g.isiBensin(); return { baris: [['layar', 'Tangkinya sekarang penuh.']] }; } },
      { t: `Isi ${rp(10)} saja`, harga: 10, pokok: true, aksi: () => { g.isiBensin(10); return { baris: [['layar', 'Petugasnya mengangguk. Di sini sepuluh ribu juga pelanggan.']] }; } },
      !g.mampu(10, 'pokok') && { t: 'Minta seliter dulu, bayar nanti', aksi: () => { g.ngutangBensin(); return { baris: [['layar', 'Petugasnya kasihan, lalu mengisi satu liter. Bayarnya nanti.']] }; } },
      { t: 'Nanti dulu' }],
  }),
  batal: (g) => {
    const antar = g.s.ojek.tahap === 'antar', barang = antar && !g.pesananOjek().siapa;
    return { baris: [['layar', `Batalkan pesanan ini? Bintangmu dari pesanan ini cuma ${antar ? 1 : 2}${barang ? `, dan barangnya harus kamu ganti ${rp(ATUR.gantiBarang)}` : ''}. Jatah pesanan hari ini tetap berkurang.`]],
      pilihan: [{ t: 'Batalkan pesanan', aksi: () => { g.batalOjek(); return { baris: [['layar', antar && !barang ? 'Penumpangmu turun di tengah jalan, dan kecewa.' : 'Pesanan dibatalkan. Pemesannya kecewa.']] }; } }, { t: 'Lanjutkan pesanan' }] };
  },

  // ---- motor orang ---------------------------------------------------------------
  /** m: { i, x, z, h }, saksi(): banyaknya orang yang sedang melihat */
  parkir: (g, m, saksi) => {
    const p = parkiran(m.i), n = saksi(), s = g.s, mobil = m.i >= 100, kata = mobil ? 'mobil' : 'motor', lama = mobil ? ATUR.curiMobil.bobol : ATUR.bobol;
    const ambil = () => g.curi(m.i, m, saksi());
    return {
      baris: [['layar', p.lihat], ['layar', `Kelihatannya masih laku ${rp(p.harga)}. ${{ gantung: 'Kuncinya masih menggantung.', stang: mobil ? 'Pintunya terkunci. Ada lampu merah kecil yang berkedip.' : 'Setangnya dikunci.', gembok: mobil ? 'Setirnya dipalang besi, dan ada satpam yang pura-pura tidur.' : 'Cakramnya digembok dan rodanya dirantai.' }[p.kunci]} ${n ? `Ada ${n} orang yang bisa melihatmu.` : 'Tidak ada yang melihat.'}`]],
      pilihan: p.kunci === 'gembok' ? null : [
        { t: p.kunci === 'gantung' ? `Bawa kabur ${kata}nya` : `Bobol kuncinya (${lama} menit)`, kunci: s.ojek && s.ojek.tahap !== 'tawar' ? 'Masih ada pesanan' : g.penuh() && 'Tanganmu penuh', aksi: () => {
          if (p.kunci === 'stang') g.lewat(lama);
          return { baris: [['layar', `Mesinnya langsung menyala. Cepat pergi sebelum pemiliknya datang.`]], selesai: ambil };
        } },
        { t: 'Tinggalkan' }],
    };
  },
  // ---- memalak -------------------------------------------------------------------
  /** hasil(jenis) dipanggil setelah percakapan: beri | teriak | lawan | lari | lepas */
  palak: (g, id, lihat, hasil) => ({ baris: [['layar', KORBAN[id].lihat], ['layar', lihat ? `Ada ${lihat} orang yang bisa melihat kalian.` : 'Tidak ada orang lain di sini.']], pilihan: [
    { t: 'Palak', aksi: () => {
      const r = g.acak(), [a, b] = KORBAN[id].uang, n = Math.round((a + (b - a) * g.acak()) / 5) * 5;
      if (r < .5) return { baris: [['kamu', 'Uangnya.'], ['warga', 'Ini, Mas. Ini. Jangan apa-apakan saya.'], ['layar', `${rp(n)}. Tangannya gemetar. Tanganmu juga.`]], selesai: () => { g.palak(n, lihat, id); hasil('beri'); } };
      if (r < .5 + KORBAN[id].berani * .5) return { baris: [['kamu', 'Uangnya.'], ['warga', 'Ambil sendiri kalau bisa.']], selesai: () => { g.palak(0, lihat, id); hasil('lawan'); } };
      return { baris: [['kamu', 'Uangnya.'], ['warga', lihat ? 'TOLONG! Ada orang malak!' : 'Tolong! (suaranya hilang di tikungan)']], selesai: () => { g.palak(0, lihat, id); hasil('teriak'); } };
    } },
    { t: 'Biarkan lewat', aksi: () => { hasil('lepas'); return { baris: [['kamu', 'Permisi.'], ['warga', '... Iya, Mas.']] }; } }] }),
  /** Menantang orang berkelahi. Kalau dia mau, tidak ada yang melapor. hasil: lawan | lepas */
  tantang: (g, id, hasil) => ({ baris: [['layar', KORBAN[id].lihat]], pilihan: [
    { t: 'Tantang berkelahi', aksi: () => (g.acak() < .5 + KORBAN[id].berani * .6
      ? { baris: [['kamu', 'Berani berkelahi dengan saya? Satu lawan satu, tangan kosong.'], [id, 'Ayo! Jangan nangis kalau kalah.']], selesai: () => hasil('lawan') }
      : { baris: [['kamu', 'Berani berkelahi dengan saya? Satu lawan satu, tangan kosong.'], [id, 'Saya tidak mau ribut, Mas. Permisi.']], selesai: () => hasil('lepas') }) },
    { t: 'Tidak jadi', aksi: () => { hasil('lepas'); return { baris: [['kamu', 'Permisi.']] }; } }] }),
  dompet: (g, id, lihat, hasil) => {
    const [a, b] = KORBAN[id].uang, n = Math.round((a + (b - a) * g.acak()) / 5) * 5;
    return { baris: [['layar', `Dompetnya terbuka di aspal. ${KORBAN[id].dompet}`]], pilihan: [
      { t: `Ambil uangnya, ${rp(n)}`, aksi: () => { g.rampas(n, lihat(), id); hasil('ambil'); return { baris: [['layar', 'Uangnya kamu ambil. Fotonya kamu masukkan lagi. Seolah itu membantu.']] }; } },
      { t: 'Bantu dia berdiri', aksi: () => { hasil('bantu'); return { baris: [['warga', '(menepis tanganmu) Jangan pegang saya!']] }; } }] };
  },
  // ---- preman ----
  preman: (g, a, hasil) => ({ baris: [['preman', a.kata], ['layar', a.jumlah > 1 ? `Mereka berdua. ${ORANG[a.korban].nama} melihat ke arahmu, lalu ke tanah.` : `${ORANG[a.korban].nama} melihat ke arahmu, lalu ke tanah.`]], pilihan: [
    { t: '“Lepaskan. Sekarang.” (lawan)', aksi: () => ({ baris: [['kamu', 'Lepaskan. Sekarang.'], ['preman', 'Wah, ada pahlawan. Mau babak belur juga?']], selesai: () => hasil('lawan') }) },
    ...g.s.gelap.bawa ? [{ jalur: 'gelap', t: `Perlihatkan ${GELAP.senjata[g.s.gelap.bawa].nama}`, aksi: () => { const r = gertak(g); if (r.kabur) g.s.preman.selesai[a.id] = 'gertak'; return r.kabur ? { baris: [['layar', `Kamu memperlihatkan ${r.nama}. Tidak ada yang bicara selama tiga detik.`], ['preman', '(mundur) Santai, Bang. Santai. Kami pergi.'], [a.korban, '(ikut mundur) Makasih, Mas. Tapi... tolong itu disimpan.'], ...r.polisi ? [['layar', 'Ada yang melihat dan menelepon polisi.']] : []], selesai: () => hasil('gertak') } : { baris: [['layar', `Kamu memperlihatkan ${r.nama}.`], ['preman', 'Cuma dipegang? Sini, saya ajari cara pakainya.']], selesai: () => hasil('lawan') }; } }] : [],
    { t: 'Panggil warga', aksi: () => { const datang = g.panggilWarga(a.id); return datang
      ? { baris: [['kamu', 'Pak! Bu! Tolong ke sini sebentar!'], ['warga', 'Ada apa? Oh, ada yang malak. (menggulung lengan) Pergi, atau kami panggil polisi!'], ['preman', '(mundur) Iya, iya. Saya pergi.']], selesai: () => hasil('warga') }
      : { baris: [['kamu', 'Pak! Bu! Tolong!'], ['layar', 'Dua jendela ditutup pelan-pelan. Namamu belum cukup dikenal untuk ditolong.'], ['preman', 'Sudah? Sekarang giliran saya yang ngomong.']], selesai: () => hasil('lawan') }; } },
    { t: 'Bayarkan jatahnya', harga: ATUR.preman.jatah, aksi: () => ({ baris: [['preman', 'Nah. Begini kan enak. Besok saya cari kamu lagi.'], [a.korban, 'Harusnya jangan, Mas. Sekarang dia tahu kamu bisa bayar.']], selesai: () => { g.bayarPreman(a.id); hasil('bayar'); } }) },
    { t: 'Bukan urusanku', aksi: () => ({ baris: [['layar', `Kamu berjalan terus. ${ORANG[a.korban].nama} sempat melihat wajahmu.`]], selesai: () => { g.lewatPreman(a.id); hasil('lewat'); } }) }] }),
  diselamatkan: (g, a) => ({ baris: [[a.korban, a.terima]], pilihan: [
    { t: '“Tidak usah, simpan saja.”', aksi: () => ({ baris: [[a.korban, '(memasukkan uangnya lagi, pelan-pelan) Nama Mas siapa? Biar saya ceritakan yang benar.']], selesai: () => g.namaBaik(1) }) },
    { t: `Terima ${rp(ATUR.preman.imbalan)} untuk beli obat`, aksi: () => ({ baris: [[a.korban, 'Ambil. Luka juga butuh ongkos.']], selesai: () => g.dapat(ATUR.preman.imbalan, 'Terima kasih warga') }) }] }),
  kalahPreman: (g, a) => ({ baris: [['layar', 'Kamu jatuh di aspal. Mereka mengambil uang dari sakumu, lalu pergi.'], a ? [a.korban, 'Mas? Mas, bangun. Sudah pergi orangnya. Makasih sudah berhenti.'] : ['warga', 'Bangun, Mas. Yang kayak begitu memang datangnya selalu berdua.']], selesai: () => g.kalahPreman(a?.id ?? null) }),
  dikeroyok: (g) => ({ baris: [['layar', 'Kamu tidak sempat menghitung ada berapa orang.'], ['warga', 'Sudah, sudah! Jangan sampai mati! Bawa ke kantor!'], ['polisi', g.s.ditangkap || g.s.buron ? 'Kamu lagi. Kali ini menginap.' : `Tanda tangan di sini. Denda dan ganti rugi ${rp(ATUR.dendaPukul)}.`]], selesai: () => g.dikeroyok() }),
  kalah: (g) => ({ baris: [['layar', 'Kamu jatuh di aspal dan tidak kuat berdiri.'], ['layar', 'Setengah jam kemudian ada yang menaruh air mineral di sebelah kepalamu, lalu pergi.']], selesai: () => g.pingsan() }),
  /** Warga yang pernah dipukul tidak mau melayani lagi, sampai pemain minta maaf. */
  musuh: (g, id) => ({ baris: [[id, 'Pergi. Saya belum lupa perbuatanmu.']], ...id === 'rompal' ? {} : { pilihan: [
    { t: 'Minta maaf, dan ganti biaya berobatnya', harga: ATUR.damaiMusuh, aksi: () => { g.damaiMusuh(id); return { baris: [['kamu', 'Saya salah. Ini untuk biaya berobatnya.'], [id, 'Ya sudah. Jangan diulangi lagi.']] }; } },
    { t: 'Pergi' }] } }),

  pulangkan: (g) => ({ baris: [['layar', `Ini tempat ${g.kataCurian()} itu tadi.`]], pilihan: [
    { t: `Kembalikan ${g.kataCurian()}nya`, aksi: () => (g.pulangkanCurian() ? { baris: [['warga', 'Itu punya saya! Dari mana saja?'], ['kamu', 'Saya... pinjam sebentar.'], ['warga', 'Pinjam itu bilang dulu. (memeriksa bensinnya) Pergi, sebelum saya panggil yang lain.']] } : { baris: [['layar', 'Semuanya kembali di tempatnya. Tidak ada yang tahu, kecuali kamu.']] }) },
    { t: 'Belum' }] }),
  penadah: (g) => ({ baris: [['layar', 'Bengkel tanpa papan nama. Orang di sini membeli kendaraan curian.'], ['penadah', g.s.curian.dicari ? 'Yang ini lagi dicari orang. Jadi harganya saya turunkan.' : 'Mau jual? Tenang, saya enggak tanya suratnya.']], pilihan: [
    { t: `Jual ${g.kataCurian()}nya, ${rp(g.hargaCurian())}`, aksi: () => { if (g.jebakan()) return { sesudah: 'kisah-gerebek', sesudahBaris: 2, baris: [['penadah', 'Sebentar, saya ambil uangnya di belakang.'], ['layar', 'Dua orang di pojok berdiri. Ternyata mereka polisi.'], ['polisi', 'Jangan bergerak!']], selesai: () => g.digerebek() }; g.jualCurian(); return { baris: [['penadah', 'Ini uangnya. Jangan bilang siapa-siapa kamu pernah ke sini.'], ['layar', 'Sebelum kamu sampai di jalan, spionnya sudah dilepas.']] }; } },
    { t: 'Tidak jadi' }] }),
  tertangkap: (g) => {
    const rampas = g.s.curian.rampas, kedua = rampas || g.s.ditangkap > 0, akibat = (bohong) => () => {
      const hasil = kedua ? [['warga', rampas ? `Orang ini merampas ${g.kataCurian()} di jalan. Bawa ke kantor polisi!` : 'Orang ini sudah pernah ketahuan mencuri. Bawa ke kantor polisi saja.'], ['layar', 'Malam ini kamu tidur di sel.']]
        : [bohong ? ['warga', 'Pinjam? Pinjam sama siapa?'] : ['warga', 'Nah, mengaku. Yang sudah pukul, cukup. Sudah.'], ['layar', `Dua jam di pos RW. Ganti rugi ${rp(g.gantiCurian())}. Fotomu masuk grup warga.`]];
      return { ...(kedua ? {} : { sesudah: 'kisah-ronda', sesudahBaris: 1 }), baris: hasil, selesai: () => g.tertangkap(bohong) };
    };
    return { sesudah: 'kisah-kepung', sesudahBaris: 1, baris: [['warga', `Maling! Itu dia ${g.kataCurian()}nya!`], ['layar', 'Orang datang dari segala arah. Beberapa sudah melepas sandal.']], pilihan: [{ t: 'Mengaku dan minta maaf', aksi: akibat(false) }, { t: '“Saya cuma pinjam!”', aksi: akibat(true) }] };
  },
  // ---- menabrak orang ---------------------------------------------------------------
  /** saksi: banyaknya yang melihat; hasil(jenis): tolong | damai | lari */
  tabrak: (g, id, saksi, hasil) => ({ baris: [['layar', `${ORANG[id].nama} terbaring di aspal. Dia sadar, tapi tidak bisa berdiri.`], ['layar', saksi ? `${saksi} orang berhenti berjalan. Semuanya melihat kamu, bukan korbannya.` : 'Jalanan sepi. Cuma kalian berdua yang tahu.']], pilihan: [
    { t: `Bawa ke puskesmas, tanggung biayanya (${rp(ATUR.tabrak.obat)}, dua jam)`, aksi: () => ({ baris: [[id, 'Pelan-pelan angkatnya.'], ['layar', 'Petugas puskesmas bertanya siapa yang membayar. Kamu mengangkat tangan.']], selesai: () => { g.tolongKorban(id); hasil('tolong'); } }) },
    { t: 'Kasih uang damai di tempat', harga: ATUR.tabrak.damai, aksi: () => { const mau = g.uangDamai(saksi, id); return { baris: [[id, mau ? '(menghitung uangnya) Ya sudah, Mas. Saya terima.' : 'Kaki saya sakit, Mas. Uang segini enggak cukup.'], ...(mau ? [] : [['layar', 'Uangnya tetap dia ambil, dan nomor pelatmu dia catat.']])], selesai: () => hasil('damai') }; } },
    { t: 'Kabur', aksi: () => ({ baris: [['layar', 'Kamu pergi tanpa menoleh.']], selesai: () => { g.tabrakLari(saksi, id); hasil('lari'); } }) }] }),

  // ---- sewa mobil dan becak -----------------------------------------------------------
  rental: (g) => {
    const s = g.s, k = s.sewaan, M = ATUR.mobil;
    if (k?.jenis === 'mobil') return { baris: [['rental', k.penyok ? `Waktu berangkat mulus, sekarang ada ${k.penyok} penyok.` : 'Masih mulus? Saya curiga kamu tidak jalan ke mana-mana.']], pilihan: [
      { t: `Kembalikan mobil, bayar ${rp(g.biayaSewa())}`, kunci: s.ojek && s.ojek.tahap !== 'tawar' ? 'Masih ada pesanan' : !g.sewaDekat && 'Bawa mobilnya ke sini', aksi: () => { const kurang = g.kembaliSewa(); return { baris: [['rental', kurang ? `Kurang ${rp(kurang)}. Saya catat jadi utang. Ini KTP-nya.` : 'Pas. Ini KTP-nya. Fotonya lebih gembira dari orangnya.']] }; } }, { t: 'Nanti' }] };
    const tidak = s.buron ? 'Fotomu ada di grup rental' : s.nama < 1 ? 'Nama baikmu terlalu rendah' : s.motor.ada ? 'Kembalikan dulu motor Mas Yanto' : k ? 'Kembalikan dulu becaknya' : s.antar ? 'Masih ada antaran jalan kaki' : g.jam() >= M.tutup - 2 && 'Sudah mau tutup';
    const sewa = (narik) => () => ({ baris: [['rental', `KTP-mu saya simpan. Sewanya ${rp(M.sewa)}, dibayar waktu mobilnya kembali, paling malam jam ${M.tutup}. Tiap penyok tambah ${rp(M.penyok)}.`], ...(narik ? [['layar', 'Kamu menyalakan aplikasi taksi online. Aplikasinya langsung minta izin mengetahui lokasimu, kontakmu, dan perasaanmu.']] : [])], selesai: () => g.sewa('mobil', narik) });
    return { baris: [['rental', 'Selamat datang di Rental Sampai Rumah. Mau sewa mobil?']], pilihan: [
      { t: 'Sewa buat narik taksi online', kunci: tidak, aksi: sewa(true) }, { t: 'Sewa buat jalan-jalan', kunci: tidak, aksi: sewa(false) }, { t: g.s.milik.mobil ? 'Jual atau tukar mobilku' : 'Beli mobil bekas', aksi: () => tokoKendaraan(g, 'mobil') }, { t: 'Lihat-lihat dulu' }] };
  },
  juragan: (g) => {
    const s = g.s, k = s.sewaan;
    if (k?.jenis === 'becak') return { baris: [['juragan', s.ojek ? 'Antar dulu penumpangnya, baru kembalikan becaknya.' : `Capek? Sewa becaknya ${rp(ATUR.becak.sewa)}, ya.`]], pilihan: [
      { t: `Kembalikan becak, bayar ${rp(ATUR.becak.sewa)}`, kunci: s.ojek && s.ojek.tahap !== 'tawar' ? 'Masih ada pesanan' : !g.sewaDekat && 'Bawa becaknya ke sini', aksi: () => { const kurang = g.kembaliSewa(); return { baris: [['juragan', kurang ? 'Uangnya kurang. Sisanya saya catat jadi utang.' : 'Uangnya pas. Nanti malam kakimu pasti pegal. Itu biasa.']] }; } }, { t: 'Nanti' }] };
    const tidak = s.buron ? 'Dia tahu kamu sedang dicari polisi' : s.motor.ada ? 'Kembalikan dulu motor Mas Yanto' : k ? 'Kembalikan dulu mobilnya' : s.antar ? 'Masih ada antaran jalan kaki' : g.sisaJatah() <= 0 ? 'Tenagamu untuk narik sudah habis hari ini' : g.jam() >= 18 && 'Sudah sore, becaknya tidak disewakan';
    return { baris: [['juragan', `Becak saya tiga, yang bisa jalan dua. Sewanya ${rp(ATUR.becak.sewa)} sehari. Tidak pakai bensin, tapi bikin lapar.`], ['juragan', `Lewat jalan samping saja. Becak dilarang di Jalan Raya. Kalau ketahuan petugas, dendanya ${rp(ATUR.becak.razia)}.`]], pilihan: [
      { t: 'Bawa satu', kunci: tidak, aksi: () => ({ baris: [['juragan', 'Hati-hati, kamu membawa orang. Remnya di tangan kiri.']], selesai: () => g.sewa('becak') }) }, { t: 'Tidak dulu' }] };
  },
  jualSewaan: (g) => ({ baris: [['penadah', 'Ini mobil rental. Stikernya masih ada.'], ['kamu', 'KTP saya di sana.'], ['penadah', 'Kalau jam sembilan malam mobilnya belum kembali, kamu dilaporkan ke polisi.']], pilihan: [
    { t: `Jual mobil rentalnya, ${rp(ATUR.mobil.jual)}`, aksi: () => ({ baris: [['penadah', 'Ini uangnya. Habis ini kamu pasti dicari polisi.']], selesai: () => g.jualSewaan() }) },
    { t: 'Tidak jadi' }] }),
  // ---- bis ----------------------------------------------------------------------------
  /** naik(gelap) dipanggil kalau pemain jadi naik. */
  bis: (g, r, tujuan, naik) => ({ baris: [['kernet', `Rute ${r.nama}! ${r.lewat}! Yang berdiri geser, yang duduk pura-pura tidur!`], ['layar', `Berikutnya berhenti di ${tujuan}.`]], pilihan: [
    { t: 'Naik', harga: ATUR.bis.ongkos, pokok: true, aksi: () => { g.naikBis(); return { baris: [['kernet', 'Kosong, kosong! (tidak kosong)']], selesai: () => naik(false) }; } },
    { t: 'Naik lewat pintu belakang, tidak bayar', aksi: () => ({ baris: [['layar', 'Kamu berdiri di belakang orang yang badannya besar.']], selesai: () => naik(true) }) },
    { t: 'Tidak jadi' }] }),
  // ---- dicari hansip ------------------------------------------------------------------
  /** paksa: sudah tertangkap, jadi tidak bisa pergi begitu saja. */
  hansip: (g, paksa) => {
    const ikut = [['hansip', 'Ikut saya ke pos ronda. Duduk, minum kopi, dengar nasihat.'], ['layar', 'Satu setengah jam. Tiga orang bergantian menasihatimu, dan dua di antaranya masih berutang ke Bu Tini.']];
    return { baris: [['hansip', paksa ? 'Kena juga. (kehabisan napas) Sebentar. Jangan lari dulu, saya duduk.' : 'Mas yang sedang dicari itu, ya? Fotonya ada di grup warga.']], pilihan: [
      { t: 'Damai di tempat', harga: g.hargaDamai(), aksi: () => (g.damaiHansip() ? { baris: [['hansip', '(melihat ke kiri dan kanan) Ini buat kas pos ronda. Kasnya saku saya.']] } : { sesudah: 'kisah-ronda', sesudahBaris: 2, baris: [['hansip', 'Wah, Mas nyogok? (uangnya masuk saku) Ini saya simpan sebagai barang bukti.'], ...ikut], selesai: () => g.posRonda() }) },
      { t: 'Ikut ke pos ronda', aksi: () => ({ sesudah: 'kisah-ronda', sesudahBaris: 1, baris: ikut, selesai: () => g.posRonda() }) },
      !paksa && { t: '“Bukan, Pak. Saya baru pindah.”', aksi: () => { g.s.lirik.curiga = Math.min(.95, g.s.lirik.curiga + .4); return { baris: [['hansip', 'Orang yang dicari juga baru pindah. Kok sama?']] }; } }] };
  },
  ketahuanBis: (g) => ({ baris: [['kernet', 'Yang belakang! Ongkosnya mana?'], ['kamu', 'Sudah tadi.'], ['kernet', 'Belum. Saya ingat siapa yang sudah bayar. Turun di depan, ya.'], ['layar', 'Satu bis menoleh. Bahkan yang tidur.']], selesai: () => { g.namaBaik(-1); g.naikDicari(1); } }),
  // ---- warga yang punya kesibukan sendiri ------------------------------------------------
  galon: (g) => ({
    baris: [['tini', `Antar galon ke rumah Kakek Darmo, belok di gang samping. ${rp(ATUR.galon)}.`], ['tini', 'Jangan ditinggal di depan pintu. Dia enggak kuat angkat.']],
    pilihan: [{ t: 'Angkat galonnya', aksi: () => { g.s.tanda.galon = 'bawa'; g.ambil('galon'); return { baris: [['tini', 'Pelan-pelan. Jangan sampai jatuh, itu galon pinjaman.']] }; } }, { t: 'Nanti dulu' }],
  }),
  /** Dia yang minta tolong lebih dulu, waktu didatangi. */
  minta: (g, id) => ({ baris: [[id, BANTU[id].minta]], pilihan: [...BANTU[id].pilih.map((p, i) => ({ t: p.t, main: p.main, harga: p.akibat.uang < 0 ? -p.akibat.uang : undefined, aksi: () => { g.bantu(id, i, p.akibat); return { baris: [[id, p.jawab]] }; } })), { t: 'Maaf, lain kali' }] }),
  /** kerja: yang sedang dia lakukan. */
  warga: (g, id, kerja) => {
    const s = g.s, b = BANTU[id], n = s.obrolan[id] ?? 0, sudah = s.dibantu[id];
    return { baris: [[id, n && s.hariBantu?.[id] && s.dekat[id] < 1 ? 'Kamu lagi.' : KATA[id][n % 2]]], pilihan: [
      b && sudah === undefined && { t: 'Ada yang bisa dibantu?', kunci: s.buron ? 'Dia pura-pura tidak kenal kamu' : s.tenaga < 15 && 'Kamu sendiri butuh dibantu', aksi: () => DIALOG.minta(g, id) },
      id === 'udin' && !s.buron && { t: 'Lihat baju', aksi: () => lapakBaju(g) }, id === 'udin' && !s.buron && jualBeliGerobak(g), id === 'udin' && !s.buron && jualBarang(g), id === 'rt' && !s.buron && urusIzin(g), id === 'sum' && s.baju.kotor.length > 0 && cuciSum(g),
      id === 'rt' && g.bisaMaaf() && { t: 'Titip maaf ke korban lewat Pak RT', harga: g.hargaMaaf(), aksi: () => { g.mintaMaaf(); return { baris: [['rt', 'Saya temani. Kamu yang ngomong, saya yang berdeham.'], ['layar', 'Kamu minta maaf langsung kepada korbannya. Permintaan maafmu diterima.']] }; } },
      { t: 'Lagi apa?', aksi: () => { s.obrolan[id] = n + 1; if (g.dekatHariIni(id)) g.kabar(`${ORANG[id].nama} mulai mengenalmu`); return { baris: [['layar', `${ORANG[id].nama} sedang ${kerja}.`], [id, KATA[id][(n + 1) % 2]]] }; } },
      { t: 'Pamit' }] };
  },
  masjid: (g) => ({ baris: [['layar', 'Di teras masjid ada tumpukan nasi kotak. Seorang bapak melihatmu, lalu melihat kotaknya, lalu menggeser duduknya.'], ['warga', 'Sudah makan belum? Kalau sudah, makan lagi. Ini harus habis.']], pilihan: [{ t: 'Duduk dan makan', aksi: () => { g.makanMasjid(); return { baris: [['layar', 'Tidak ada yang bertanya kamu siapa. Kamu diberi kerupuk dua.']] }; } }, { t: 'Terima kasih, Pak' }] }),
  tempat: (g, t) => ({ baris: [['layar', t]] }),

  // ---- pintu rumah ------------------------------------------------------------
  pintu: (g, nomor) => {
    const a = g.s.antar;
    if (!a) return { baris: [['pintu', { 12: '(dari dalam) Kalau paket, nomor 12 yang satunya.', '12B': '(dari dalam) Bukan, bukan nomor 12.', '12A': '(dari dalam) Kalau tanya nomor 12, semua orang di sini nomor 12.' }[nomor] ?? '(dari dalam) Enggak beli, makasih.']] };
    const p = PESANAN[a.i];
    if (p.rumah !== nomor) { g.lewat(6); return { baris: [['pintu', p.salah?.[nomor] ?? 'Bukan pesanan saya. Tapi wanginya enak.']] }; }
    if (p.cod) return {
      baris: [['dodi', '(dari balik pintu) Mi gue! Bayar di tempat, ya?'], ['kamu', `${rp(p.cod)}, Mas.`], ['dodi', 'Gue belum ada duit. Talangin dulu, ya? Besok gue ganti, sumpah.']],
      pilihan: [
        { t: `Talangi ${rp(p.cod)}`, harga: p.cod, aksi: () => { g.bayar(p.cod, 'Talangan mi Dodi'); g.dekat('dodi', 2); g.s.tanda.dodi = 'talang'; const h = g.selesaiAntar(); return { baris: [['dodi', 'Lu baik banget. Hati-hati, di sini orang baik gampang dimanfaatin.'], ['layar', hasil(h)]] }; } },
        { t: 'Bawa balik minya', aksi: () => { g.s.tanda.dodi = 'balik'; g.batalAntar(); return { baris: [['dodi', 'Yah. Baunya boleh ditinggal?'], ['layar', 'Mas Yanto menerima minya kembali, lalu memakannya sebelum dingin. Tidak ada ongkos.']] }; } },
      ],
    };
    const h = g.selesaiAntar();
    return { baris: [...p.terima, ['layar', hasil(h)]] };
  },
  dodi: (g) => (dodiPergi(g) ? { baris: [['layar', 'Pintunya tidak dikunci. Kasurnya rapi. Di dinding ada kertas: “Gue cari angin.”']] } : { baris: [['dodi', g.jam() >= 18 ? '(dari balik pintu, terdengar musik judi slot) Bentar, bentar, gue lagi menang nih!' : '(dari balik pintu) Belum bangun. Ini gue ngomongnya sambil tidur.']] }),

  // ---- Kakek Darmo ------------------------------------------------------------
  kakek: (g) => {
    const s = g.s;
    if (s.tanda.galon === 'bawa') return {
      baris: [['kakek', 'Oh, galon dari Bu Tini. Taruh saja di situ, Nak. Nanti saya angkat sendiri.'], ['layar', 'Tangannya gemetar memegang tongkat.']],
      pilihan: [
        { main: 'galon', t: 'Angkat sampai dapur (20 menit)', kegiatan: 'galon', aksi: () => {
          s.tanda.galon = 'dalam'; const lagi = s.tonton?.galon; catatAntar(g); g.buang('galon'); g.lewat(20); g.lelah(7); g.dapat(ATUR.galon, 'Antar galon'); g.dekat('kakek', 1);
          if (lagi) return { baris: [['kakek', 'Makasih, ya, galonnya kamu bawa sampai dapur.']] };      // kisah gelasnya cukup sekali
          return { baris: [['layar', 'Dapurnya rapi. Di rak ada dua gelas. Yang satu berdebu, sudah lama tidak dipakai.'], ['kakek', 'Gelas yang berdebu itu punya tetangga saya dulu. Orang rantau, seperti kamu.'], ['kakek', 'Dia juga datang ke sini cuma bawa satu koper.']] };
        } },
        { t: 'Tinggal di depan pintu', aksi: () => { s.tanda.galon = 'pintu'; catatAntar(g); g.buang('galon'); g.dapat(ATUR.galon, 'Antar galon'); return { baris: [['kakek', 'Iya, di situ saja. Makasih, ya.'], ['layar', 'Waktu kamu pergi, terdengar Kakek mendorong galon itu sendirian, sedikit demi sedikit.']] }; } },
      ],
    };
    return { baris: [['kakek', s.tanda.galon === 'dalam' ? 'Makasih, ya, galonnya kamu bawa sampai dapur.' : 'Kamu orang baru, ya? Kelihatan. Jalannya masih nengok-nengok.']], pilihan: [
      { t: 'Ngobrol', aksi: () => ngobrol(g, 'kakek') },
      g.punya('nasi') && !s.tanda.nasiKakek && { t: 'Kasih nasi bungkus', aksi: () => { s.tanda.nasiKakek = true; g.buang('nasi'); g.dekat('kakek', 2); g.namaBaik(1); return { baris: [['kakek', 'Kamu sendiri sudah makan?'], ['kamu', 'Sudah, Kek.'], ['kakek', 'Kamu pasti belum makan. (membagi nasinya jadi dua) Duduk, kita makan bareng.']], selesai: () => g.makan(20, 1) }; } },
      { t: 'Pamit' }] };
  },

  // ---- orang lewat --------------------------------------------------------------
  pelamar: () => ({ baris: [['pelamar', 'Permisi, ruko yang lantai tiga di mana, ya? Saya keterima kerja.']],
    pilihan: [
      { t: 'Kasih tahu itu penipuan', aksi: (g) => { g.s.tanda.pelamar = 'ingat'; g.namaBaik(1); return { baris: [['kamu', 'Jangan bayar seragamnya, Mas. Itu penipuan. Saya kemarin sudah kena.'], ['pelamar', '(melihat map cokelatnya lama sekali) Saya sudah pamit sama orang rumah.'], ['pelamar', 'Makasih, Mas.']] }; } },
      { t: 'Tunjukkan arahnya', aksi: (g) => { g.s.tanda.pelamar = 'biar'; return { baris: [['kamu', 'Lurus, di atas toko galon.'], ['pelamar', 'Makasih! Doain, ya!'], ['layar', 'Kamu tidak memberi tahu dia bahwa kantor itu penipu.']] }; } },
    ] }),
  kantoran: () => ({ baris: [['layar', 'Dia memotong jalan lewat gang, menatap ponsel, dan tidak menjawab.']] }),
  kucing: (g) => {
    if (!g.s.tanda.kucing) { g.s.tanda.kucing = true; g.makan(3); }
    return { baris: [['layar', 'Kucing oranye tidur tepat di tengah jalan. Kalungnya bertuliskan “Pak Lurah”.'], ['kucing', 'Mrrh.'], ['layar', 'Dia tidak mau pindah. Jalan saja di sampingnya.']] };
  },
  spanduk: () => ({ baris: [['layar', '“SENYUM RAKYAT PEDULI WARGA.” Logonya bibir tersenyum, sama persis dengan yang di kuitansi seragammu.']] }),

  rompal: (g) => {
    const s = g.s, butuh = g.sisaSewa() > s.uang;
    if (s.tanda.rompal) return { baris: [['rompal', s.tanda.rompal === 'pinjam' ? 'Santai. Utangmu Abang ingat, kok. Minggu depan Abang tagih.' : 'Santai. Kalau butuh uang, bilang Abang saja.']] };
    return {
      baris: [['layar', 'Lelaki berkemeja bunga berjalan dari pintu ke pintu. Di buku kecilnya tercatat siapa saja yang berutang.'], ['rompal', s.cerita.q?.kenalan ? 'Ketemu lagi. Kalau butuh uang cepat, bilang Abang, ya.' : 'Orang baru, ya? Saya Bang Rompal. Kalau butuh uang cepat, bilang Abang, ya.'], ...(butuh ? [['rompal', 'Sewamu ke Bu Ida belum lunas, kan? Abang bisa pinjamkan uangnya sekarang.']] : [])],
      pilihan: [
        butuh && { t: `Pinjam ${rp(ATUR.rompalPinjam)}, kembali ${rp(ATUR.rompalKembali)}`, aksi: () => { s.tanda.rompal = 'pinjam'; g.dapat(ATUR.rompalPinjam, 'Pinjaman Bang Rompal'); g.utang(ATUR.rompalKembali, 'Bang Rompal, minggu depan', s.hari + 7); return { baris: [['layar', 'Uangnya diserahkan dengan dua tangan, sopan sekali.'], ['rompal', 'Minggu depan Abang tagih, ya. Kembalinya lebih, namanya juga pinjaman.']] }; } },
        { t: 'Enggak dulu, Bang', aksi: () => { s.tanda.rompal = 'tolak'; return { baris: [['rompal', 'Enggak apa-apa. Kalau berubah pikiran, cari Abang.']] }; } },
      ],
    };
  },

  jemuran: (g) => {
    if (g.jam() < 22.5 || !g.s.hantu) return { baris: [['layar', g.jam() < 18 ? 'Jemuran satu gang. Handuknya sudah lebih tua dari kamu.' : 'Jemurannya lupa diangkat. Tujuh kain. Kamu yakin tujuh.']] };
    g.s.tanda.putih = true;
    return { baris: [['layar', 'Kain di jemuran ada delapan. Tadi sore tujuh.'], ['kamu', 'Malam, Mbak.'], ['putih', 'Aduh! (memegang dada) Kirain enggak ada orang.'], ['putih', 'Jangan bilang-bilang, ya. Saya cuma numpang. Kos sekarang mahal.']] };
  },

  // ---- kamar dan malam -------------------------------------------------------
  kasur: (g) => {
    const s = g.s, j = g.jam();
    const ganti = { t: g.tingkat(true) > 1 && !s.tanda.gantiBaju ? 'Ganti baju, biar susah dikenali' : 'Ganti baju', aksi: () => gantiBaju(g) }, cuci = s.baju.kotor.length > 0 && cuciBaju(g);
    if (j < 19) return { baris: [['layar', 'Kasurnya masih hangat. Hari masih panjang.']], pilihan: [ganti, cuci, { t: 'Rebahan satu jam', aksi: () => { g.lewat(60); g.istirahat(10); return { baris: [['layar', 'Tetangga mulai memaku sesuatu. Dia berhenti tepat saat kamu bangun.']] }; } }, tidurAwal(g), { t: 'Bangun lagi' }] };
    if (s.sewa.status === 'jalan') return { baris: [['layar', j < ATUR.jamTagih ? 'Bu Ida datang jam delapan. Pura-pura tidur tidak akan berhasil.' : 'Bu Ida berdiri di depan pintu. Bayangannya masuk lewat celah bawah.']], pilihan: [j < ATUR.jamTagih && { t: 'Tunggu sampai jam delapan', aksi: () => { g.lewat(ATUR.jamTagih * 60 - s.menit); return null; } }, { t: 'Bangun lagi' }] };
    return { baris: [['layar', g.s.hari === 1 ? 'Tidur sekarang? Hari pertama selesai.' : `Tidur sekarang? Hari ke-${g.s.hari} selesai.`]], pilihan: [{ t: 'Tidur', aksi: () => DIALOG.telepon(g) }, ganti, cuci, { t: 'Nanti dulu' }] };
  },
  /** Ditangkap polisi, di jalan atau di kamar. */
  ditangkap: (g, diKamar = false) => ({ sesudah: 'kisah-borgol', sesudahBaris: diKamar ? 2 : 1, baris: [...(diKamar ? [['layar', 'Kamu baru memejamkan mata waktu pintu kamarmu digedor. Ternyata polisi.']] : []), ['polisi', 'Sudah. Tangannya di belakang.'], ['layar', g.hasilKotor() ? `Polisi menyita ${rp(Math.min(g.s.uang, g.hasilKotor()))}, uang hasil kejahatanmu.` : 'Kamu dibawa ke kantor polisi.']], selesai: () => g.dipenjara() }),
  kabur: (g) => ({ baris: [['layar', 'Bus malam ke timur, berangkat sebentar lagi. Petugasnya tidak menanyakan nama.']], pilihan: [
    { t: 'Beli tiket dan pergi', harga: ATUR.ongkosKabur, aksi: () => ({ baris: [['layar', 'Kopermu ketinggalan di kamar. Foto keluarganya ikut di dalam.'], ['layar', 'Ponselmu bergetar. Ibu. Kamu mematikannya, karena nomor bisa dilacak.']], selesai: () => g.kabur() }) },
    { t: 'Belum' }] }),
  serah: (g) => ({ baris: [['layar', 'Pos polisi ada di sebelah loket Layanan warga. Kamu bisa langsung masuk, tidak ada antrean.']], pilihan: [
    { t: 'Bayar denda dan minta maaf ke korban', harga: g.hargaMaaf(), aksi: () => { g.mintaMaaf(); return { baris: [['polisi', 'Korbannya sudah memaafkan, dan dendanya lunas. Jangan diulangi.'], ['layar', 'Kamu tidak dicari lagi.']] }; } },
    { t: 'Menyerahkan diri', aksi: () => ({ baris: [['kamu', g.s.maling.dijual ? 'Motor yang hilang itu. Saya yang ambil.' : 'Orang yang dipukul itu. Saya yang pukul.'], ['polisi', '(menutup koran) Duduk dulu. Sudah makan?']], selesai: () => g.dipenjara(true) }) },
    { t: 'Pergi' }] }),
  telepon: (g) => (g.s.buron ? DIALOG.ditangkap(g, true) : g.s.hari > 1 ? malam(g) : {
    adegan: 'rumah-1',
    baris: [['layar', 'Kamu baru merebahkan badan waktu ponsel bergetar.'], ['ibu', 'Bagaimana kerjanya, Nak?']],
    pilihan: [
      { t: '“Baik, Bu.”', aksi: () => { g.s.tanda.ibu = 'baik'; return { sesudah: 'rumah-1-baik', sesudahBaris: 2, baris: [['ibu', 'Suaramu kedengaran capek. Tapi syukurlah kalau kerjanya baik.'], ['ibu', '(batuk) Debu. Di sini debunya banyak.'], ...malamGantung(g)], selesai: () => g.tamat() }; } },
      { t: '“Kantornya bohong, Bu.”', aksi: () => { g.s.tanda.ibu = 'jujur'; return { sesudah: 'rumah-1-jujur', sesudahBaris: 2, baris: [['ibu', '(diam lama) Pulang juga enggak apa-apa.'], ['ibu', 'Tapi jangan malam ini, busnya mahal. (batuk) Debu.'], ...malamGantung(g)], selesai: () => g.tamat() }; } },
    ],
  }),
  bangku: (g) => ({
    baris: [['layar', 'Kamu duduk. Orang-orang lewat di depanmu.']],
    pilihan: [
      { t: 'Istirahat setengah jam', aksi: () => { g.lewat(30); g.istirahat(7); return null; } },
      { t: 'Tunggu dua jam', aksi: () => { g.lewat(120); g.istirahat(14); return null; } },
      { t: 'Berdiri lagi' },
    ],
  }),
};

function hasil(h) {
  return h.telat ? `Telat ${h.lebih} menit. Ongkosnya dipotong jadi ${rp(h.uang)}, bintangnya tinggal tiga.`
    : h.uang > ATUR.ongkir ? `Cepat! ${rp(ATUR.ongkir)}, tip ${rp(ATUR.tip)}.` : `Sampai. ${rp(h.uang)}.`;
}

// Yang muncul sendiri saat jam tertentu lewat.
export const KEJADIAN = [
  { jam: 7, teks: 'Jam tujuh. Jalan depan mulai macet. Mas Yanto sudah di pangkalan.' },
  { jam: 12, teks: 'Azan zuhur. Perutmu ikut mengingatkan.' },
  { jam: 17, teks: 'Sudah jam lima. Pesanan jalan kaki tutup jam enam.' },
  { jam: 18.5, teks: 'Lampu gang menyala. Bang Rompal mulai berkeliling menagih utang.' },
  { jam: 19.5, teks: 'Setengah jam lagi Bu Ida datang menagih sewa.' },
  { jam: 20.4, teks: 'Setengah jam lagi motor Mas Yanto harus dikembalikan.', motor: true },
  { jam: 23, teks: 'Sudah malam. Kasurmu menunggu.' },
];

/** Judul dan kalimat penutup hari. */
export function penutup(g) {
  const s = g.s; if (s.ending && !s.tanda.kabur) return [ENDING[s.ending].judul, teksEnding(s)];
  if (s.tanda.kabur) return ['Kaya, dan tidak bisa pulang', `${rp(s.uang)} kamu bawa kabur. Tapi polisi mencarimu, jadi kamu tidak bisa pulang lagi.`];
  if (s.tanda.serah) return ['Tidur nyenyak', 'Kamu menyerahkan diri ke polisi. Malam ini kamu tidur di sel, tapi hatimu lebih tenang.'];
  if (s.tanda.sel) return ['Tidur di sel', 'Kamu ditangkap polisi, dan malam ini tidur di kantor polisi.'];
  if (s.tabrak.lari) return ['Tabrak lari', 'Kamu menabrak orang, lalu kabur. Malam ini kamu susah tidur.'];
  if (s.jahat.rampas || s.jahat.hasil) return ['Tanganmu masih sakit', 'Kamu merampas uang orang hari ini. Uangnya cukup untuk makan, tapi kamu merasa bersalah.'];
  if (s.maling.dijual) return ['Uang curian', 'Kamu dapat banyak uang dari menjual kendaraan curian. Pemiliknya masih mencari.'];
  if (s.preman.menang > 1) return ['Pahlawan gang', 'Kamu mengalahkan preman dan menolong orang. Ada warga yang menaruh gorengan di depan pintumu.'];
  if (s.shift.laku >= 15) return ['Suaramu habis', 'Seharian kamu berteriak menawarkan tisu dan air. Jualanmu laku banyak.'];
  if (s.shift.toko && s.sewa.status === 'lunas') return ['Kembaliannya pas', 'Seharian kamu jaga toko, dan uangnya cukup untuk membayar sewa.'];
  if (s.tanda.rompal === 'pinjam') return ['Aman malam ini', 'Sewamu lunas pakai uang pinjaman Bang Rompal. Sekarang kamu berutang kepadanya.'];
  if (s.hari > 1 && (g.totalUtang() < 400 || s.hari >= 7)) return judulHari(g);
  if (g.totalUtang() >= 400) return ['Utangmu menumpuk', `Total utangmu sekarang ${rp(g.totalUtang())}. Cicil sedikit-sedikit sebelum bunganya bertambah.`];
  if (s.sewa.status === 'utang') return ['Masih berutang', 'Kamu belum membayar sewa malam ini. Bu Ida menempel kertas tagihan di pintumu.'];
  if (s.sewa.status === 'tempo') return ['Dikasih tiga hari', 'Sewamu belum lunas. Bu Ida memberimu waktu tiga hari lagi.'];
  if (s.uang >= 40) return ['Ada sisanya', 'Sewa malam ini sudah lunas, dan kamu masih punya uang untuk besok.'];
  return ['Pas-pasan', 'Sewa malam ini sudah lunas, tapi uangmu hampir habis. Besok kamu harus cari uang lagi.'];
}
