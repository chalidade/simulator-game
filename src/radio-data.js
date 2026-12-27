// Naskah radio, dari rancangan "Kota yang hidup". id dipakai juga sebagai nama rekamannya; kapan: syarat siarnya, lihat bolehSiar di bawah.
/** Rekaman musik tiap stasiun, di folder musik/. Hanya yang lisensinya membolehkan dipakai di game bersponsor; asalnya dicatat di musik/SUMBER.md. */
export const LAGU = {
  senggol: [{ berkas: 'naraina.mp3', judul: 'Naraina' }, { berkas: 'jalandhar.mp3', judul: 'Jalandhar' }, { berkas: 'montego.mp3', judul: 'Montego' }],
  kabar: [{ berkas: 'bossa-antigua.mp3', judul: 'Bossa Antigua' }, { berkas: 'airport-lounge.mp3', judul: 'Airport Lounge' }],
  senyum: [{ berkas: 'motivator.mp3', judul: 'Motivator' }, { berkas: 'carefree.mp3', judul: 'Carefree' }],
};
export const STASIUN = [null, { id: 'senggol', nama: 'Senggol FM' }, { id: 'kabar', nama: 'Kabar Kapuk' }, { id: 'senyum', nama: 'Radio Senyum' }];
export const SIARAN = [
  { id: 'sg-buka-1', stasiun: 'senggol', jenis: 'pembuka', penyiar: 'jali', teks: 'Senggol FM! Radio yang kalau dipencet, goyang. Sama Bang Jali di sini, menemani yang lagi macet, yang lagi nunggu, dan yang lagi pura-pura kerja.' },
  { id: 'sg-buka-2', stasiun: 'senggol', jenis: 'pembuka', penyiar: 'jali', kapan: 'pagi', teks: 'Selamat pagi, warga Kapuk! Matahari sudah naik. Harga juga. Mari kita goyang dua-duanya.' },
  { id: 'sg-buka-3', stasiun: 'senggol', jenis: 'pembuka', penyiar: 'jali', kapan: 'malam', teks: 'Malam-malam begini masih di jalan? Hati-hati. Kalau ada yang numpang pakai baju putih, tanya dulu, putihnya merek apa.' },
  { id: 'sg-curhat-1', stasiun: 'senggol', jenis: 'curhat', penyiar: 'jali', teks: 'Ada pesan dari Bunga, bukan nama sebenarnya, nama sebenarnya Bunga juga. Katanya, Bang Jali, suami saya bilang lembur, tapi pulangnya bawa cucian kering. Bunga, itu bukan lembur. Itu jemuran.' },
  { id: 'sg-curhat-2', stasiun: 'senggol', jenis: 'curhat', penyiar: 'jali', teks: 'Pesan dari Hamba Allah di kontrakan. Bang, saya sudah melamar ke empat puluh tempat, yang membalas cuma satu, itu pun menawarkan pinjaman. Sabar, Hamba. Minimal ada yang percaya kamu bisa bayar.' },
  { id: 'sg-curhat-3', stasiun: 'senggol', jenis: 'curhat', penyiar: 'jali', teks: 'Dari Udin di pasar. Bang, titip salam buat pembeli yang bilang nanti balik lagi. Sudah tiga tahun, Bang. Saya masih di sini.' },
  { id: 'sg-lagu-1', stasiun: 'senggol', jenis: 'pengantar lagu', penyiar: 'jali', judul: 'Cinta Tanpa Uang Muka', teks: 'Kita putar satu lagu, judulnya Cinta Tanpa Uang Muka. Cocok buat yang sayangnya lunas, motornya belum.' },
  { id: 'sg-lagu-2', stasiun: 'senggol', jenis: 'pengantar lagu', penyiar: 'jali', judul: 'Kau Batalkan Setelah Kujemput', teks: 'Yang ini permintaan pangkalan ojek, judulnya Kau Batalkan Setelah Kujemput. Ini bukan lagu cinta. Ini laporan kerja.' },
  { id: 'kb-buka', stasiun: 'kabar', jenis: 'pembuka', penyiar: 'ratna', teks: 'Kabar Kapuk, berita dari yang dekat. Saya Ratna. Kami tidak selalu cepat, tetapi kami masih di sini.' },
  { id: 'kb-1', stasiun: 'kabar', jenis: 'berita', penyiar: 'ratna', teks: 'Jalan berlubang di depan pasar akhirnya mendapat perhatian. Petugas datang kemarin, memotret lubangnya, lalu jatuh ke dalamnya. Perbaikan dijadwalkan setelah fotonya disetujui.' },
  { id: 'kb-2', stasiun: 'kabar', jenis: 'berita', penyiar: 'ratna', teks: 'Layanan warga memperkenalkan antrean digital. Warga kini mengambil nomor lewat ponsel, lalu datang untuk mengantre mengambil kertasnya.' },
  { id: 'kb-3', stasiun: 'kabar', jenis: 'berita', penyiar: 'ratna', kapan: 'minggu 4', teks: 'Pemerintah kota mengumumkan Kartu Warga Tertib. Kartu ini wajib bagi yang belum tertib. Cara mendapatkannya, tunjukkan Kartu Warga Tertib.' },
  { id: 'kb-4', stasiun: 'kabar', jenis: 'berita', penyiar: 'ratna', teks: 'Harga cabai naik lagi. Seorang ibu di Gang Sempit mengaku sudah mengganti cabai dengan omelan. Pedasnya sama.' },
  { id: 'kb-macet', stasiun: 'kabar', jenis: 'lalu lintas', penyiar: 'ratna', kapan: 'macet', teks: 'Lalu lintas. Jalan Raya padat di kedua arah. Pengendara disarankan lewat Jalan Tikus, yang juga padat karena saran ini.' },
  { id: 'kb-banjir', stasiun: 'kabar', jenis: 'peringatan', penyiar: 'ratna', kapan: 'banjir', teks: 'Peringatan air. Kali naik malam ini. Warga bantaran diminta mengangkat barang, lalu mengangkat yang lebih penting daripada barang.' },
  { id: 'kb-motor', stasiun: 'kabar', jenis: 'reaksi', penyiar: 'ratna', kapan: 'curi_motor', teks: 'Sebuah motor dilaporkan hilang dari pinggir jalan. Pemiliknya tidak marah. Ia hanya bertanya, besok berangkat kerja naik apa.' },
  { id: 'kb-tabrak', stasiun: 'kabar', jenis: 'reaksi', penyiar: 'ratna', kapan: 'tabrak_lari', teks: 'Seorang pejalan kaki terluka ditabrak kendaraan yang tidak berhenti. Kalau pengemudinya sedang mendengarkan siaran ini, puskesmas buka sampai siang. Beliau menunggu di sana.' },
  { id: 'kb-tolong', stasiun: 'kabar', jenis: 'reaksi', penyiar: 'ratna', kapan: 'tolong_korban', teks: 'Ada yang jarang terjadi kemarin. Seorang pengemudi menabrak orang, lalu berhenti dan mengantarnya berobat. Kami memeriksa dua kali sebelum menyiarkannya.' },
  { id: 'kb-buron', stasiun: 'kabar', jenis: 'reaksi', penyiar: 'ratna', kapan: 'buron', teks: 'Polisi mencari seorang pendatang baru. Ciri-cirinya, membawa koper, beroda tiga. Yang keempat tidak diketahui.' },
  { id: 'kb-preman', stasiun: 'kabar', jenis: 'reaksi', penyiar: 'ratna', kapan: 'lawan_preman', teks: 'Seorang warga baru dikabarkan menghentikan pemalakan di jalan. Para tetangga tidak melihat apa-apa, tetapi semuanya tersenyum.' },
  { id: 'sn-buka', stasiun: 'senyum', jenis: 'pembuka', penyiar: 'senyum', teks: 'Radio Senyum. Hidup berat? Tersenyumlah. Beratnya tetap, tetapi fotonya bagus.' },
  { id: 'sn-1', stasiun: 'senyum', jenis: 'motivasi', penyiar: 'senyum', teks: 'Orang sukses bangun jam empat pagi. Kalau kamu bangun jam empat dan belum sukses, coba jam tiga. Teruslah mencoba. Kami tidur sampai jam sembilan.' },
  { id: 'sn-2', stasiun: 'senyum', jenis: 'motivasi', penyiar: 'senyum', teks: 'Miskin itu pola pikir. Pikirkan uang yang banyak, lalu buka mata. Kalau uangnya belum ada, berarti pikiranmu kurang sopan.' },
  { id: 'sn-3', stasiun: 'senyum', jenis: 'lowongan', penyiar: 'senyum', teks: 'Senyum Rakyat membuka lowongan untuk semua lulusan. Gaji menarik. Seragam ditanggung pelamar. Senyum ditanggung bersama.' },
  { id: 'kb-misi-kejar', stasiun: 'kabar', jenis: 'reaksi', penyiar: 'ratna', kapan: 'misi_kejar', teks: 'Video seorang pemuda dikejar polisi pasar sudah ditonton dua ratus ribu kali. Dari sepuluh perekam, yang bertanya ada apa berjumlah nol.' },
  { id: 'kb-misi-serah', stasiun: 'kabar', jenis: 'reaksi', penyiar: 'ratna', kapan: 'misi_serah', teks: 'Ralat. Pemuda dalam video pasar ternyata bukan pencopet, melainkan yang menangkapnya. Ralat ini diperkirakan akan ditonton empat puluh orang.' },
  { id: 'kb-misi-lepas', stasiun: 'kabar', jenis: 'reaksi', penyiar: 'ratna', kapan: 'misi_lepas', teks: 'Sebuah dompet kembali kepada pemiliknya di pasar, lengkap dengan isinya. Pemiliknya menghitung tiga kali, lalu menangis sekali.' },
  { id: 'kb-misi-dodi', stasiun: 'kabar', jenis: 'reaksi', penyiar: 'ratna', kapan: 'misi_dodi', teks: 'Dua penagih utang melapor kehilangan seorang peminjam dan satu buah kursi. Kursinya sudah ditemukan.' },
  { id: 'kb-markas-salin', stasiun: 'kabar', jenis: 'reaksi', penyiar: 'ratna', kapan: 'markas_salin', teks: 'Sebuah kantor di lantai tiga ruko melaporkan kebocoran data. Pelapor menolak menjelaskan mengapa data itu ada di sana sejak awal.' },
  { id: 'kb-markas-hapus', stasiun: 'kabar', jenis: 'reaksi', penyiar: 'ratna', kapan: 'markas_hapus', teks: 'Ratusan warga melaporkan hal aneh: hari ini tidak ada yang menagih mereka. Sebagian mengecek apakah ponselnya rusak.' },
  { id: 'kb-markas-jual', stasiun: 'kabar', jenis: 'reaksi', penyiar: 'ratna', kapan: 'markas_jual', teks: 'Warga mulai menerima tawaran pinjaman dari perusahaan yang belum pernah mereka dengar. Perusahaan itu sudah mendengar tentang mereka.' },
  { id: 'sn-aneh', stasiun: 'senyum', jenis: 'rahasia', penyiar: 'senyum', kapan: 'tengah malam', teks: 'Untuk petugas lapangan. Buku kecil disetor sebelum jam dua belas. Gang nomor tiga masih kurang. Ulangi, masih kurang. Selamat malam, dan tetap tersenyum.' },
  { id: 'ik-kopi', stasiun: 'semua', jenis: 'iklan', penyiar: 'jali', teks: 'Ngantuk? Kopi Melek Sebentar! Kuat sampai jam sepuluh. Lewat jam sepuluh, itu urusan Anda.' },
  { id: 'ik-mi', stasiun: 'semua', jenis: 'iklan', penyiar: 'jali', teks: 'Tanggal muda makan enak, tanggal tua makan Mi Tanggal Tua. Rasa ayam, katanya.' },
  { id: 'ik-jamu', stasiun: 'semua', jenis: 'iklan', penyiar: 'senyum', teks: 'Jamu Besok Sembuh. Minum hari ini, sembuh besok. Kalau belum, besoknya lagi.' },
  { id: 'ik-dompet', stasiun: 'semua', jenis: 'iklan', penyiar: 'senyum', teks: 'Dompet Tipis. Aman, karena tidak ada yang bisa diambil.' },
];

/** Apakah siaran ini cocok dengan jam dan perbuatan pemain. */
export function bolehSiar(siaran, g) {
  const s = g.s, j = g.jam();
  switch (siaran.kapan) {
    case undefined: return true;
    case 'pagi': return j < 10;
    case 'malam': return j >= 19;
    case 'tengah malam': return j >= 23;
    case 'macet': return (j > 7 && j < 9) || (j > 17 && j < 19);
    case 'curi_motor': return s.maling.dicuri > 0;
    case 'tabrak_lari': return s.tabrak.lari > 0;
    case 'tolong_korban': return s.tabrak.tolong > 0;
    case 'buron': return !!s.buron;
    case 'lawan_preman': return s.preman.menang > 0;
    case 'misi_kejar': return s.misi.bukan === 'copet';
    case 'misi_serah': return s.misi.bukan === 'serah';
    case 'misi_lepas': return s.misi.bukan === 'lepas';
    case 'markas_salin': case 'markas_hapus': case 'markas_jual': return s.misi.markas === siaran.kapan.slice(7);
    case 'misi_dodi': return s.misi.dodi === 'bebas';
    default: return false;      // banjir dan minggu keempat belum ada di hari pertama
  }
}
/** Pilih siaran berikutnya: reaksi atas perbuatan pemain didahulukan, iklan tiap siaran ketiga. sudah: id yang sudah diputar, yang paling lama di depan; kalau semua sudah, yang itu diulang. */
export function pilihSiaran(stasiun, g, sudah, ke, acak = Math.random) {
  const cocok = SIARAN.filter((r) => (r.stasiun === stasiun || r.stasiun === 'semua') && bolehSiar(r, g)), baru = (l) => { const b = l.filter((r) => !sudah.has(r.id)); return b.length || !l.length ? b : [l.find((r) => r.id === [...sudah].find((id) => l.some((q) => q.id === id)))]; }, satu = (l) => l[Math.floor(acak() * l.length)];
  if (ke === 0) return satu(cocok.filter((r) => r.jenis === 'pembuka'));
  const penting = cocok.find((r) => ['reaksi', 'rahasia'].includes(r.jenis) && !sudah.has(r.id)); if (penting) return penting;
  return satu(baru(cocok.filter((r) => (ke % 3 === 2 ? r.jenis === 'iklan' : !['iklan', 'pembuka'].includes(r.jenis)))));
}
