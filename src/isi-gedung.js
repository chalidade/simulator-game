import { titikGedung, kursiGedung, GEDUNG, teras } from './gedung-data.js';
import { HP } from './perangkat.js';
import { SALAT } from './salat-data.js';

// Petugas dan pengunjung di dalam bangunan. Letaknya memakai denah aset, jadi ikut pindah kalau bangunannya dipindah.
const U = Math.PI, T = Math.PI / 2, layar = (t) => ['layar', t];
const LAYANAN = [[8, 15]], OBAT = [[8, 14]], KELAS = [[7, 12.2]], SPBU = [[5, 24]];
/** Jam buka tempat yang petugasnya bisa diajak bicara. */
export const BUKA = { kelurahan: LAYANAN[0], puskesmas: OBAT[0], sekolah: KELAS[0] };
/** Tempat bicara di depan petugasnya. */
export const MEJA = { kelurahan: titikGedung('kantor-lurah', .2, -4.05), puskesmas: titikGedung('puskesmas', .2, -4.15), sekolah: titikGedung('sekolah-sd', 6.2, -.75), rental: titikGedung('rental-mobil', -1.75, -1.35), sepeda: titikGedung('toko-sepeda-ruko', 1.75, 1.3), motor: titikGedung('dealer-motor-bekas', 1.3, -2.05) };

/**
 * rupa: id warga, nama berkas di RUPA_GEDUNG, 'murid', atau kosong untuk siapa saja. kursi: nomor kursi aset; di: [ke kanan, ke depan, hadap].
 * aman: tidak pernah dilibatkan dalam perkelahian atau dipalak. sedikit: di HP hanya sebanyak ini.
 */
const ISI = [
  { gedung: 'kantor-lurah', jam: LAYANAN, rupa: 'pemuda-pns', kursi: [7, 9] }, { gedung: 'kantor-lurah', jam: LAYANAN, rupa: 'sinta', kursi: [8] }, { gedung: 'kantor-lurah', jam: LAYANAN, rupa: 'pemuda-pns', kursi: [22] },
  { gedung: 'kantor-lurah', jam: LAYANAN, kursi: [10, 12, 14, 17, 19, 21, 4, 27], sedikit: 5 }, { gedung: 'kantor-lurah', jam: LAYANAN, di: [[-1, -4.05, U], [1.7, -4.1, U]] },
  { gedung: 'puskesmas', jam: OBAT, rupa: 'sinta', di: [[-1, -5.7, 0], [1.2, -5.7, 0]], aman: true }, { gedung: 'puskesmas', jam: OBAT, rupa: 'sinta', kursi: [15, 17], aman: true },
  { gedung: 'puskesmas', jam: OBAT, kursi: [0, 2, 4, 7, 9, 11, 12, 16, 18], sedikit: 5, aman: true },
  { gedung: 'sekolah-sd', jam: KELAS, rupa: 'murid', kursi: [3, 5, 6, 8, 9, 12, 13, 22, 23, 25, 26, 28, 29, 32], sedikit: 8, aman: true },
  { gedung: 'sekolah-sd', jam: KELAS, rupa: 'pemuda-pns', di: [[-6.95, -3.1, T]], aman: true }, { gedung: 'sekolah-sd', jam: KELAS, rupa: 'sinta', di: [[4.55, -3.1, -T]], aman: true }, { gedung: 'sekolah-sd', jam: [[6.5, 14]], rupa: 'pemuda-pns', kursi: [44], aman: true },
  { gedung: 'masjid-kampung', jam: SALAT, rupa: 'slamet', di: [[0, -6.9, U]], aman: true }, { gedung: 'masjid-kampung', jam: SALAT, rupa: 'pria', di: [[-1.1, -5.6, U], [-.35, -5.6, U], [.4, -5.6, U], [1.1, -5.6, U], [-.7, -4.2, U], [.1, -4.2, U]], sedikit: 4, aman: true },
  { gedung: 'masjid-kampung', jam: SALAT, rupa: 'wati', di: [[2.5, -1.1, U], [3.3, -1.1, U], [4.1, -1.1, U]], aman: true },
  { gedung: 'rental-mobil', jam: [[7, 20]], rupa: 'raka', kursi: [0] }, { gedung: 'rental-mobil', jam: [[9, 17]], kursi: [2, 4] },
  { gedung: 'toko-sepeda-ruko', jam: [[8, 20]], rupa: 'slamet', di: [[3.05, 1.3, -T]] }, { gedung: 'dealer-motor-bekas', jam: [[8, 20]], rupa: 'sinta', kursi: [0] },
  { gedung: 'spbu', jam: SPBU, rupa: 'raka', di: [[-1.45, 2.9, 0], [1.45, -2.9, U]] },
];
/** Berkas di karakter/ yang hanya dipakai di sini. */
export const RUPA_GEDUNG = ['pemuda-pns'];
/** Semua orang di dalam bangunan, dalam bentuk yang dipakai ramai.js. lantai: tinggi lantainya. */
export const ORANG_GEDUNG = ISI.flatMap(({ gedung, jam, rupa = null, kursi, di, aman = false, sedikit = 99 }) => {
  const putar = GEDUNG.find((g) => g.nama === gedung).putar, daftar = kursi ? kursi.map((i) => [...kursiGedung(gedung)[i], 10]) : di.map(([a, v, h]) => [...titikGedung(gedung, a, v), h + putar, 8]);
  return daftar.slice(0, HP ? sedikit : 99).map(([x, z, h, gaya]) => ({ gedung, jam, untuk: rupa, x, z, h, gaya, aman, lantai: teras(x, z, 1) }));
});

const jam = (j) => `${String(j).padStart(2, '0')}.00`, tutup = (nama, [a, b]) => ({ baris: [layar(`${nama} sedang tutup. Bukanya jam ${jam(a)} sampai ${jam(b)}.`)] });
const buka = (g, tempat) => g.jam() >= BUKA[tempat][0] && g.jam() < BUKA[tempat][1];
/** Sekali sehari: `kunci` di catatan hari ini. */
const sekali = (g, kunci, aksi) => () => { g.s.tanda[kunci] = true; return { baris: aksi() }; };

export function kelurahan(g) {
  if (!buka(g, 'kelurahan')) return tutup('Kantor kelurahan', BUKA.kelurahan); const T = g.s.tanda;
  return { baris: [['petugas', 'Selamat datang. Ada yang bisa saya bantu?']], pilihan: [
    { t: 'Bantu warga mengisi formulir (45 menit)', kunci: T.formulir && 'Kamu sudah membantu hari ini', aksi: sekali(g, 'formulir', () => { g.lewat(45); g.lelah(4); g.namaBaik(1); return [['warga', 'Tulisannya kecil sekali, saya tidak bisa baca. Terima kasih, Nak.'], ['petugas', 'Wah, antreannya jadi cepat. Besok datang lagi, ya.']]; }) },
    { t: 'Tanya soal bantuan sembako (15 menit)', aksi: () => { g.lewat(15); return { baris: [['petugas', 'Nama Mas belum ada di daftar penerima. Daftarnya baru diperbarui tahun depan.'], ['kamu', 'Kalau saya butuhnya sekarang?'], ['petugas', 'Bisa isi formulir. Tapi formulirnya sedang habis.']] }; } },
    { t: 'Tidak jadi' }] };
}
export function puskesmas(g) {
  if (!buka(g, 'puskesmas')) return tutup('Puskesmas', BUKA.puskesmas); const s = g.s, T = s.tanda, biaya = 15;
  return { baris: [['perawat', 'Silakan. Sakit apa, Mas?']], pilihan: [
    { t: 'Periksa badan (60 menit)', harga: biaya, kunci: T.periksa ? 'Kamu sudah diperiksa hari ini' : s.sehat >= 8 && 'Badanmu sedang sehat', aksi: sekali(g, 'periksa', () => { g.bayar(biaya, 'Puskesmas'); g.lewat(60); g.sembuh(1); return [['perawat', 'Kamu kurang tidur dan kurang makan. Ini vitaminnya, diminum sesudah makan.'], ['perawat', 'Usahakan makan dua kali sehari, ya.']]; }) },
    { t: 'Minta obat batuk untuk Ibu', aksi: () => { g.lewat(10); return { baris: [['perawat', 'Obat batuknya masih kosong, Mas. Kiriman berikutnya belum tahu kapan.'], ['perawat', 'Kalau batuknya sudah lebih dari dua minggu, Ibu harus diperiksa langsung.']] }; } },
    { t: 'Tidak jadi' }] };
}
export function sekolah(g) {
  if (!buka(g, 'sekolah')) return tutup('Sekolah', [7, 12]); const T = g.s.tanda;
  return { baris: [['guru', 'Maaf, Mas, jangan berisik. Anak-anak sedang belajar.']], pilihan: [
    { t: 'Bantu mengajar berhitung (60 menit)', kunci: T.mengajar && 'Kamu sudah mengajar hari ini', aksi: sekali(g, 'mengajar', () => { g.lewat(60); g.lelah(6); g.namaBaik(1); g.dapat(10, 'Uang makan guru bantu'); return [['guru', 'Terima kasih, Mas. Ini uang makannya, sepuluh ribu.'], ['guru', 'Gaji saya sebagai guru honorer juga tidak jauh dari itu.']]; }) },
    { t: 'Tanya apa mereka butuh guru', aksi: () => ({ baris: [['guru', 'Butuh sekali. Satu guru di sini mengajar dua kelas.'], ['guru', 'Tapi uang untuk menggaji guru baru belum ada.']] }) },
    { t: 'Pergi pelan-pelan' }] };
}
