// Jadwal warga, dari rancangan cerita (jadwal_warga.json). jam: berangkat ke tempat itu; tempat null: pergi keluar peta; dalam: masuk rumah setelah sampai.
export const JADWAL = {
  rt: { gang: [-1.1, -18.6], jadwal: [{ jam: 6, tempat: 'sekolah', kerja: 'membuka gerbang' }, { jam: 13, tempat: 'layanan', kerja: 'mengantar surat warga' }, { jam: 15, tempat: 'gang', kerja: 'menerima tamu' }, { jam: 19, tempat: 'masjid', kerja: 'rapat yang belum jadi' }, { jam: 21, tempat: 'gang', kerja: 'di rumah', dalam: true }] },
  sum: { gang: [1.15, -28.6], jadwal: [{ jam: 5, tempat: 'gang', kerja: 'mencuci' }, { jam: 7, tempat: 'sekolah', kerja: 'mengantar Ucup' }, { jam: 8, tempat: 'gang', kerja: 'mencuci' }, { jam: 14, tempat: 'kenanga', kerja: 'mengantar cucian' }, { jam: 16, tempat: 'gang', kerja: 'menyetrika' }, { jam: 21, tempat: 'gang', kerja: 'tidur', dalam: true }] },
  ucup: { gang: [0.9, -31.2], jadwal: [{ jam: 6, tempat: 'gang', kerja: 'bersiap' }, { jam: 7, tempat: 'sekolah', kerja: 'belajar' }, { jam: 12, tempat: 'gang', kerja: 'makan' }, { jam: 14, tempat: 'masjid', kerja: 'main bola' }, { jam: 18, tempat: 'gang', kerja: 'mengerjakan tugas' }, { jam: 20, tempat: 'gang', kerja: 'tidur', dalam: true }] },
  gino: { jadwal: [{ jam: 3, tempat: 'pasar', kerja: 'membagi kerja' }, { jam: 11, tempat: 'warteg', kerja: 'makan' }, { jam: 12, tempat: 'pasar', kerja: 'menghitung karung' }, { jam: 16, tempat: 'kapuk', kerja: 'menunggu truk diperbaiki' }, { jam: 18, tempat: 'kamboja', kerja: 'di kontrakan', dalam: true }] },
  udin: { jadwal: [{ jam: 7, tempat: 'pasar', kerja: 'menata lapak' }, { jam: 17, tempat: 'kali', kerja: 'mencari barang' }, { jam: 19, tempat: 'warteg', kerja: 'makan' }, { jam: 20, tempat: 'kali', kerja: 'di rumah', dalam: true }] },
  rini: { jadwal: [{ jam: 8, tempat: null, kerja: 'kuliah lewat bis' }, { jam: 13, tempat: 'halte', kerja: 'jaga konter' }, { jam: 21, tempat: 'kos', kerja: 'di kos', dalam: true }] },
  lastri: { jadwal: [{ jam: 7, tempat: 'halte', kerja: 'turun dari bis' }, { jam: 8, tempat: 'puskesmas', kerja: 'melayani pasien' }, { jam: 12, tempat: 'warteg', kerja: 'makan' }, { jam: 13, tempat: 'kali', kerja: 'kunjungan rumah' }, { jam: 16, tempat: 'halte', kerja: 'menunggu bis pulang' }] },
  heru: { jadwal: [{ jam: 8, tempat: 'layanan', kerja: 'di loket' }, { jam: 12, tempat: 'warteg', kerja: 'istirahat sampai jam dua' }, { jam: 14, tempat: 'layanan', kerja: 'di loket' }, { jam: 15, tempat: 'masjid', kerja: 'duduk di teras' }, { jam: 17, tempat: 'terminal', kerja: 'menunggu bis' }] },
  cepat: { jadwal: [{ jam: 8, tempat: 'layanan', kerja: 'berdiri dekat pintu' }, { jam: 12, tempat: 'warteg', kerja: 'makan bareng Pak Heru' }, { jam: 14, tempat: 'layanan', kerja: 'berdiri dekat pintu' }, { jam: 16, tempat: 'terminal', kerja: 'mencari pelanggan' }] },
  wulan: { gang: [-1.05, -12.2], jadwal: [{ jam: 9, tempat: 'halte', kerja: 'turun dari bis' }, { jam: 10, tempat: 'gang', kerja: 'mendatangi yang menunggak' }, { jam: 13, tempat: 'kapuk', kerja: 'mendatangi bengkel' }, { jam: 15, tempat: 'kamboja', kerja: 'mendatangi kontrakan' }, { jam: 17, tempat: 'halte', kerja: 'menunggu bis' }] },
  rani: { jadwal: [{ jam: 9, tempat: 'halte', kerja: 'duduk membawa map' }, { jam: 12, tempat: 'layanan', kerja: 'mengadu' }, { jam: 15, tempat: 'ruko', kerja: 'berdiri di seberang' }, { jam: 17, tempat: 'halte', kerja: 'menunggu bis' }] },
};
/** Tokoh cerita yang sesekali keluar dari tempatnya. dalam: kembali ke urusannya di gang. */
export const KELUAR = {
  ida: [{ jam: 9, tempat: 'pasar', kata: 'Lagi belanja. Harga cabai naik terus.' }, { jam: 11, tempat: 'gang', dalam: true }],
  kakek: [{ jam: 9, tempat: 'puskesmas', kata: 'Mau ambil obat batuk, tapi obatnya habis.' }, { jam: 11, tempat: 'gang', dalam: true }, { jam: 15, tempat: 'masjid', kata: 'Lihat anak-anak main bola. Saya wasitnya, tapi mereka enggak tahu.' }, { jam: 17.5, tempat: 'gang', dalam: true }],
  rompal: [{ jam: 10, tempat: 'pasar' }, { jam: 13, tempat: 'ruko' }, { jam: 16, tempat: 'terminal' }, { jam: 18.2, tempat: 'gang', dalam: true }],
};
/** Jawaban untuk “lagi apa?”. */
export const KATA = {
  ida: ["Menyapu. Besok kotor lagi, besok saya sapu lagi.", "Mengurus pajak rumah. Tiap tahun naik terus."],
  kakek: ["Duduk. Capek juga, lama-lama.", "Lihat anak-anak main bola. Saya wasitnya, tapi mereka enggak tahu."],
  rompal: ["Keliling. Ada yang utangnya jatuh tempo hari ini.", "Ketemu teman. Kamu kalau butuh uang, bilang Abang, ya."],
  rt: ["Mau rapat warga. Yang datang biasanya cuma tiga orang.", "Mengantar surat warga ke kelurahan."],
  sum: ["Mencuci baju orang. Baju saya sendiri belum sempat.", "Antar cucian yang sudah disetrika."],
  ucup: ["Main bola. Bang ikut? Jadi gawang.", "Tugas sekolah. Disuruh gambar rumah. Rumahnya boleh tingkat, enggak?"],
  gino: ["Hitung karung. Yang angkut kurang orang.", "Nunggu truk saya dibetulkan."],
  udin: ["Menata barang dagangan. Semuanya barang bekas.", "Cari barang bekas di kali. Lumayan, bisa dijual lagi."],
  rini: ["Jaga konter sambil belajar. Dua-duanya nanggung.", "Nunggu bis. Saya sudah telat kuliah."],
  lastri: ["Mengunjungi pasien di rumah. Obat di puskesmas lagi habis.", "Mau pulang. Tadi pasiennya banyak sekali."],
  heru: ["Istirahat. Tadi sudah melayani satu orang.", "Mau pulang. Loketnya sudah tutup dari jam tiga."],
  cepat: ["Menunggu orang yang mau urus surat cepat. Saya bantu, tapi bayar.", "Cari orang yang capek antre. Lewat saya lebih cepat."],
  wulan: ["Keliling. Target saya dua belas rumah, yang buka pintu dua.", "Nunggu bis. Motor saya ditarik minggu lalu."],
  rani: ["Cari kerja. Sekarang saya lebih hati-hati sama lowongan palsu.", "Mau melapor soal lowongan palsu. Tapi formulirnya habis."],
};

/**
 * Minta tolong, sekali saja tiap orang selama satu permainan. Tiap pilihan punya akibat.
 * akibat: { menit, lelah, uang, nama, jejak, dekat }; uang negatif berarti kamu yang keluar uang; sebut: catatan di akhir hari.
 */
export const BANTU = {
  rt: { minta: 'Tolong tempelkan pengumuman ini. Isinya undangan rapat warga.', pilih: [
    { main: 'tempelRT', t: 'Tempelkan semuanya', akibat: { menit: 30, lelah: 5, nama: 1, dekat: 1 }, jawab: 'Rapi sekali. Terima kasih, Mas.' },
    { t: 'Terima, lalu buang di tikungan', akibat: { jejak: 1 }, jawab: 'Cepat sekali kamu! Anak muda memang beda.', sebut: 'Pak RT menunggu warga datang ke rapat yang pengumumannya kamu buang.' }] },
  sum: { minta: 'Bisa bantu angkat ember ini? Isinya cucian orang, berat sekali.', pilih: [
    { main: 'emberSum', t: 'Angkatkan', akibat: { menit: 20, lelah: 8, uang: 8, dekat: 1 }, jawab: 'Makasih, ya. Ini delapan ribu, jangan ditolak.' },
    { main: 'emberSum', t: 'Angkatkan, uangnya jangan', akibat: { menit: 20, lelah: 8, nama: 1, dekat: 1 }, jawab: '(lama tidak menjawab) Bajumu yang itu, sini, sekalian saya cuci.', sebut: 'Mbak Sum mencuci satu baju tanpa ditagih.' }] },
  ucup: { minta: 'Bang, dua puluh tiga kali empat berapa? Jangan dihitung pakai HP, HP-nya enggak ada.', pilih: [
    { t: '“Sembilan puluh dua.”', akibat: { menit: 10, dekat: 1, nama: 1 }, jawab: 'Kok cepat? Abang dulu sekolah sampai habis, ya?' },
    { t: '“Delapan puluh dua. Kayaknya.”', akibat: { menit: 5, dekat: 1 }, jawab: 'Oke. Kalau salah, saya tulis nama Abang.', sebut: 'Di buku tugas Ucup ada nama kamu, dilingkari merah.' }] },
  gino: { minta: 'Satu orang enggak datang. Lima karung, dua puluh lima ribu, ototnya bawa sendiri.', pilih: [
    { main: 'karungGino', t: 'Angkut kelimanya', akibat: { menit: 60, lelah: 20, uang: 25, dekat: 1 }, jawab: 'Nah. Punggungnya dilurusin sendiri, itu enggak ditanggung.' },
    { main: 'karungGino', t: 'Angkut empat, bilang lima', akibat: { menit: 45, lelah: 15, uang: 25, jejak: 1 }, jawab: 'Lima, ya? Saya percaya. Saya hitungnya sore.', sebut: 'Mandor Gino menghitung karung dua kali. Hasilnya tetap kurang satu.' }] },
  udin: { minta: 'Lihat kipas ini? Tinggal diputar pakai tangan. Bantu saya teriak-teriak, bagi hasil.', pilih: [
    { main: 'teriakUdin', t: 'Teriak jujur: “Kipas! Setengah hidup!”', akibat: { menit: 40, lelah: 6, uang: 12, dekat: 1 }, jawab: 'Laku! Dibeli tukang servis. Dia tahu kipasnya rusak, tapi bisa membetulkan.' },
    { main: 'teriakUdin', t: 'Teriak: “Kipas! Baru keluar pabrik!”', akibat: { menit: 40, lelah: 6, uang: 30, jejak: 1, nama: -1 }, jawab: 'Laku mahal. Kita pindah lapak dulu, sebentar.', sebut: 'Seseorang membeli kipas rusak karena kamu bilang itu baru.' }] },
  rini: { minta: 'Jagain konter lima menit, dong. Dosen saya minta ketemu lewat video sekarang.', pilih: [
    { main: 'konterRini', t: 'Jagakan sampai selesai', akibat: { menit: 30, lelah: 2, uang: 5, dekat: 1, nama: 1 }, jawab: 'Maaf, ya, jadi setengah jam. Ini buat beli es.' },
    { main: 'konterRini', t: 'Jagakan, sambil isi pulsa sendiri', akibat: { menit: 30, uang: 15, jejak: 1 }, jawab: 'Makasih! Enggak ada yang beli, kan? (membuka catatan)', sebut: 'Rini mengganti lima belas ribu dari uang makannya.' }] },
  lastri: { minta: 'Tas saya isinya timbangan bayi, talinya putus. Bawakan sampai depan, ya.', pilih: [
    { main: 'tasLastri', t: 'Bawakan', akibat: { menit: 25, lelah: 6, nama: 1, dekat: 1 }, jawab: 'Makasih, ya. Kamu kelihatan pucat. Jangan lupa makan.' },
    { main: 'tasLastri', t: 'Bawakan, minta sepuluh ribu', akibat: { menit: 25, lelah: 6, uang: 10 }, jawab: 'Boleh. Ini, uang ongkos saya memang tinggal sepuluh ribu.', sebut: 'Bidan Lastri pulang jalan kaki, karena uang ongkosnya kamu minta.' }] },
  heru: { minta: 'Kamu bisa tolong ambilkan kopi saya? Saya tidak bisa meninggalkan meja. Meja saya di sana.', pilih: [
    { t: 'Ambilkan, sekalian tanya nomor antrean', akibat: { menit: 20, uang: -3, dekat: 1 }, jawab: 'Nomormu belum dipanggil hari ini. Tapi nanti saya ingat kamu.', sebut: 'Pak Heru tahu namamu. Loketnya tetap tutup jam tiga.' },
    { t: '“Antreannya panjang, Pak.”', akibat: { nama: 1, dekat: -1 }, jawab: 'Ya, sabar. Semua orang juga antre.' }] },
  cepat: { minta: 'Ada ibu-ibu mau urus surat. Kamu bilang saja loketnya pindah ke saya. Dua puluh ribu.', pilih: [
    { t: '“Bu, loketnya di dalam. Gratis.”', akibat: { menit: 10, nama: 1, dekat: -1 }, jawab: 'Ah, kamu merusak rezeki saya!', sebut: 'Seorang ibu mengurus suratnya sendiri. Selesainya tiga minggu, tapi gratis.' },
    { t: 'Bilang loketnya pindah', akibat: { menit: 10, uang: 20, nama: -1, jejak: 1, dekat: 1 }, jawab: 'Bagus. Kamu pintar juga menipu orang.', sebut: 'Seorang ibu membayar seratus lima puluh untuk surat yang gratis.' }] },
  wulan: { minta: 'Rumah Bu Siti yang mana, ya? Saya mau menagih utangnya.', pilih: [
    { t: 'Tunjukkan rumahnya', akibat: { uang: 10, nama: -1, jejak: 1 }, jawab: 'Makasih. Ini sepuluh ribu buat kamu.', sebut: 'Bu Siti mematikan lampu jam tujuh, supaya dikira tidak ada orang.' },
    { t: '“Setahu saya sudah pindah.”', akibat: { nama: 1 }, jawab: '(mencatat) Oh, sudah pindah. Ya sudah, saya coret dari daftar.' }] },
  rani: { minta: 'Kamu juga kena tipu lowongan di ruko Senyum Rakyat, kan? Dulu saya kerja di sana. Boleh saya catat ceritamu?', pilih: [
    { t: 'Ceritakan semuanya', akibat: { menit: 30, nama: 1, dekat: 1 }, jawab: 'Saya catat. Kamu korban kesebelas. Kalau sudah dua belas, laporannya bisa diproses.', sebut: 'Rani mencatat ceritamu untuk melaporkan penipuan lowongan kerja.' },
    { t: '“Kamu yang nipu saya, dong?”', akibat: { dekat: -1 }, jawab: 'Iya. Saya menyesal. Makanya sekarang saya bantu melaporkan mereka.' }] },
};
