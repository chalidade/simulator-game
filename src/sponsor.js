// Semua nama merek, papan, dan produk di game ada di file ini, terpisah dari cerita.
// Sebelum ada kerja sama, yang tampil nama parodi. Setelah ada sponsor, isi `sponsor` pada slotnya:
//
//   sponsor: { nama: 'Nama Merek', kalimat: 'tulisan kecil', gambar: 'merek.webp', tautan: 'https://...', mulai: '2027-01-01', selesai: '2027-01-31' }
//
// - gambar: file di folder iklan/. Kalau diisi, gambar menutup seluruh papan. Boleh dikosongkan.
// - Di luar tanggalnya, papan kembali ke nama parodi dengan sendirinya. Tanda "Sponsor" muncul otomatis.
// - Jangan menulis nama merek di dialog (src/data.js), supaya rekaman suara tidak perlu diulang.
// - Aplikasi ojek, tempat kredit motor, dan Senyum Rakyat selamanya karangan. Keduanya sengaja tidak ada di sini.
// Nama parodinya usulan dari tab "Sponsor" di dokumen rancangan, belum diperiksa di pangkalan data merek.

const parodi = (nama, kalimat, warna = '#1762a8', tulisan = '#ffffff') => ({ nama, kalimat, warna, tulisan });
export const SLOT = {
  // papan di jalan; `di` [x, y, z], ukuran dalam meter
  'papan-jalan-raya-barat': { jenis: 'papan', di: [-58, 0, 1.2], putar: Math.PI / 2, ukuran: [5.4, 2.7], parodi: parodi('Kopi Melek Sebentar', 'Kuat sampai jam sepuluh', '#3b2415', '#ffc914') },
  'papan-jalan-raya-timur': { jenis: 'papan', di: [54.6, 0, 14.6], putar: -Math.PI / 2, ukuran: [5.4, 2.7], parodi: parodi('Mi Tanggal Tua', 'Rasa ayam, katanya', '#c9302c', '#fff7cf') },
  'papan-jalan-tikus': { jenis: 'papan', di: [-64.2, 0, -50], putar: Math.PI / 2, ukuran: [4.4, 2.2], parodi: parodi('Dompet Tipis', 'Saldo Anda aman, karena kosong', '#6b5aa8') },
  'papan-pasar-lama': { jenis: 'papan', di: [64.4, 0, 80.6], putar: 0, ukuran: [4.4, 2.2], parodi: parodi('Sabun Kinclong Tipis', 'Noda hilang, baju ikut tipis') },
  'papan-tepi-kali': { jenis: 'papan', di: [30, 0, -114.6], putar: 0, ukuran: [4.4, 2.2], parodi: parodi('Kursus Pasti Bisa', 'Syarat dan ketentuan berlaku', '#2f7d76') },
  'poster-halte': { jenis: 'panel', di: [34.9, 2.195, -.16], putar: 0, ukuran: [1.94, 1.03], parodi: parodi('Sinyal Sebatang', 'Jernih di dekat jendela', '#b3264a') },
  'papan-spbu': { jenis: 'panel', di: [-84, 5.15, 2.6], putar: 0, ukuran: [7.2, 1.0], tiang: 4.7, parodi: parodi('SPBU Antre Jaya', 'Mulai dari nol, ya, sabarnya', '#1f6b4a', '#ffc914') },
  'spanduk-gang': { jenis: 'panel', di: [3.7, 2.35, -.12], putar: 0, ukuran: [2.8, .7], parodi: parodi('Jamu Besok Sembuh', 'Kalau belum, besoknya lagi', '#1d7d4c') },
  'papan-bus': { jenis: 'panel', di: [104, 3.55, 53.2], putar: 0, ukuran: [6.4, .85], parodi: parodi('PO Sampai Juga', 'Jamnya tidak kami janjikan', '#c9302c') },
  // kotak produk di meja dan rak warung Bu Tini
  'rak-warung-1': { jenis: 'produk', di: [2.98, 1.05, -3.95], jumlah: 5, ukuran: .15, parodi: parodi('Kopi Melek Sebentar', 'Kuat sampai jam sepuluh', '#3b2415', '#ffc914') },
  'rak-warung-2': { jenis: 'produk', di: [2.98, 1.05, -3.4], jumlah: 3, ukuran: .15, parodi: parodi('Mi Tanggal Tua', 'Rasa ayam, katanya', '#c9302c', '#fff7cf') },
  // kardus yang dibawa di motor saat mengantar paket dan makanan
  'paket-antaran': { jenis: 'paket', parodi: parodi('Keranjang Doang', 'Dilihat dulu, dibeli gajian', '#d9861c') },
  // toko yang selalu ada di deretan Jalan Raya
  'minimarket': { jenis: 'toko', parodi: parodi('Toko Serba Hampir', 'Hampir lengkap, hampir murah') },
  'toko-helm': { jenis: 'toko', parodi: parodi('Helm Aman Dikit', 'Kepala cuma satu', '#22262b', '#ffc914') },
  // layar mulai dan layar tamat: hanya tampil kalau ada sponsor
  'layar': { jenis: 'layar' },
  // jaket dan helm yang dipakai pemain saat narik; warnanya ikut sponsor
  'jaket-ojol': { jenis: 'jaket', parodi: parodi('OJOL', 'yang penting sampai', '#f07a13') },
};

/** Isi yang tampil sekarang di satu tempat: sponsor kalau tanggalnya berlaku, selain itu parodi. */
export function isiSlot(id, kini = new Date()) {
  const s = SLOT[id], p = s.sponsor, awal = (t) => new Date(`${t}T00:00:00+07:00`).getTime();
  const berlaku = p && (!p.mulai || kini >= awal(p.mulai)) && (!p.selesai || kini < awal(p.selesai) + 864e5);
  return berlaku ? { warna: '#ffffff', tulisan: '#1b1b2a', ...p, sponsor: true } : s.parodi ?? null;
}
/** Semua sponsor yang sedang berlaku, untuk layar kredit. */
export const sponsorAktif = (kini) => [...new Map(Object.keys(SLOT).map((id) => isiSlot(id, kini)).filter((s) => s?.sponsor).map((s) => [s.nama, s])).values()];
