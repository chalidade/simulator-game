import { cuacaPada } from './cuaca.js';

// Naskah radio, dari rancangan "Kota yang hidup". id dipakai juga sebagai nama rekamannya; kapan: syarat siarnya, lihat bolehSiar di bawah. Siaran yang berupa percakapan memakai baris: [suara, kalimat][], bukan penyiar dan teks.
/** Rekaman musik tiap stasiun, di folder musik/. Hanya yang lisensinya membolehkan dipakai di game bersponsor; asalnya dicatat di musik/SUMBER.md. */
export const LAGU = {
  senggol: [{ berkas: 'naraina.mp3', judul: 'Naraina' }, { berkas: 'jalandhar.mp3', judul: 'Jalandhar' }, { berkas: 'montego.mp3', judul: 'Montego' }, { berkas: 'no-frills-cumbia.mp3', judul: 'No Frills Cumbia' }, { berkas: 'vadodora.mp3', judul: 'Vadodora' }, { berkas: 'del-rio-bravo.mp3', judul: 'Del Rio Bravo' }],
  kabar: [{ berkas: 'bossa-antigua.mp3', judul: 'Bossa Antigua' }, { berkas: 'airport-lounge.mp3', judul: 'Airport Lounge' }, { berkas: 'local-forecast.mp3', judul: 'Local Forecast - Slower' }, { berkas: 'cool-vibes.mp3', judul: 'Cool Vibes' }],
  senyum: [{ berkas: 'motivator.mp3', judul: 'Motivator' }, { berkas: 'carefree.mp3', judul: 'Carefree' }, { berkas: 'life-of-riley.mp3', judul: 'Life of Riley' }, { berkas: 'daily-beetle.mp3', judul: 'Daily Beetle' }],
  kenangan: [{ berkas: 'in-your-arms.mp3', judul: 'In Your Arms' }, { berkas: 'night-in-venice.mp3', judul: 'Night in Venice' }, { berkas: 'rains-will-fall.mp3', judul: 'Rains Will Fall' }],
};
export const STASIUN = [null, { id: 'senggol', nama: 'Senggol FM' }, { id: 'kabar', nama: 'Kabar Kapuk' }, { id: 'senyum', nama: 'Radio Senyum' }, { id: 'kenangan', nama: 'Radio Kenangan' }];      // nomornya ikut tersimpan, jadi yang baru ditaruh di belakang
/** Nama yang tampil waktu dua orang berbicara di radio. Selain mereka disebut menurut `tamu` di siarannya. */
export const PENYIAR = { jali: 'Bang Jali', ratna: 'Ratna', senyum: 'Radio Senyum', wiryo: 'Mbah Wiryo' };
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
  { id: 'kb-3', stasiun: 'kabar', jenis: 'berita', penyiar: 'ratna', kapan: 'tanggal tua', teks: 'Pemerintah kota mengumumkan Kartu Warga Tertib. Kartu ini wajib bagi yang belum tertib. Cara mendapatkannya, tunjukkan Kartu Warga Tertib.' },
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
  // ---- tambahan 30 Desember 2026: penelepon, wawancara, stasiun keempat ----
  { id: 'sg-buka-4', stasiun: 'senggol', jenis: 'pembuka', penyiar: 'jali', kapan: 'siang', teks: 'Siang bolong begini, aspal bisa buat goreng telur. Sayang telurnya mahal. Kita goreng lagunya saja. Senggol FM!' },
  { id: 'sg-buka-5', stasiun: 'senggol', jenis: 'pembuka', penyiar: 'jali', kapan: 'sore', teks: 'Jam pulang kerja! Yang di jalan, sabar. Yang di rumah, jangan pamer. Bang Jali temani sampai macetnya bosan sendiri.' },
  { id: 'sg-buka-6', stasiun: 'senggol', jenis: 'pembuka', penyiar: 'jali', teks: 'Masih di Senggol FM. Kalau suara saya putus-putus, itu bukan radionya. Itu saya belum makan.' },
  { id: 'sg-telepon-1', stasiun: 'senggol', jenis: 'curhat', baris: [['jali', 'Halo, Senggol FM! Dengan siapa, di mana?'], ['naik-l2', 'Dengan Anto, Bang, di jalan. Saya mau kirim lagu buat pacar saya.'], ['jali', 'Romantis! Siapa nama pacarnya?'], ['naik-l2', 'Belum tahu, Bang. Ini baru saya cari.']] },
  { id: 'sg-telepon-2', stasiun: 'senggol', jenis: 'curhat', baris: [['jali', 'Halo! Mau curhat apa hari ini?'], ['naik-p1', 'Bang Jali, suami saya katanya mancing. Tapi pulangnya bawa ikan yang sudah digoreng.'], ['jali', 'Bu, itu bukan mancing. Itu warung.'], ['naik-p1', 'Warungnya siapa, Bang? Itu yang saya mau tahu!']] },
  { id: 'sg-telepon-3', stasiun: 'senggol', jenis: 'kuis', baris: [['jali', 'Waktunya kuis! Pertanyaannya, apa yang naik terus dan tidak pernah turun?'], ['naik-p2', 'Harga, Bang!'], ['jali', 'Jawaban di kertas saya, umur. Tapi jawaban Mbak lebih benar.'], ['naik-p2', 'Hadiahnya apa, Bang?'], ['jali', 'Hadiahnya tepuk tangan. Hadiahnya juga ikut naik, jadi kami tidak sanggup.']] },
  { id: 'sg-telepon-4', stasiun: 'senggol', jenis: 'curhat', baris: [['naik-l1', 'Bang Jali, tolong bilang ke tetangga saya. Karaokenya sudah tiga malam.'], ['jali', 'Siap, Pak. Lagunya apa?'], ['naik-l1', 'Itu dia, Bang. Tiga malam, lagunya satu.'], ['jali', 'Tetangganya Bapak, kalau mendengar ini, tolong. Minimal ganti lagu.']] },
  { id: 'sg-telepon-5', stasiun: 'senggol', jenis: 'curhat', baris: [['jali', 'Halo, sudah masuk siaran. Mau titip salam?'], ['naik-p3', 'Nak Jali, ini Ibu. Kamu sudah makan belum?'], ['jali', 'Bu, ini sedang siaran, Bu. Didengar orang satu kota.'], ['naik-p3', 'Ya bagus. Biar satu kota tahu kamu belum makan.']] },
  { id: 'sg-curhat-4', stasiun: 'senggol', jenis: 'curhat', penyiar: 'jali', teks: 'Pesan dari tukang ojek. Bang, ada penumpang minta cepat, tapi takut ngebut. Saya bingung. Bang, saya juga bingung. Itu bukan penumpang, itu bos saya.' },
  { id: 'sg-curhat-5', stasiun: 'senggol', jenis: 'curhat', penyiar: 'jali', kapan: 'tanggal tua', teks: 'Tanggal tua, pesan yang masuk isinya sama semua. Bang Jali, ada lowongan? Ada. Lowong sekali dompet saya.' },
  { id: 'sg-hujan', stasiun: 'senggol', jenis: 'curhat', penyiar: 'jali', kapan: 'hujan', teks: 'Hujan turun! Yang jemurannya masih di luar, lari sekarang. Lagunya saya tahan dulu. Tidak jadi, saya juga punya jemuran.' },
  { id: 'sg-lagu-3', stasiun: 'senggol', jenis: 'pengantar lagu', penyiar: 'jali', judul: 'Janji Manis Penagih Utang', teks: 'Lagu berikutnya paling sering diminta tanggal dua puluh lima. Judulnya Janji Manis Penagih Utang. Setia sekali dia. Datang tiap hari.' },
  { id: 'sg-lagu-4', stasiun: 'senggol', jenis: 'pengantar lagu', penyiar: 'jali', judul: 'Mantanku Naik Mobil Baru', teks: 'Yang berikut ini jangan didengar sambil naik motor kehujanan. Judulnya, Mantanku Naik Mobil Baru.' },
  { id: 'sg-lagu-5', stasiun: 'senggol', jenis: 'pengantar lagu', penyiar: 'jali', judul: 'Digoyang Harga Beras', teks: 'Ayo digoyang! Judulnya Digoyang Harga Beras. Kalau kakinya tidak ikut goyang, cek dulu, mungkin kram.' },

  { id: 'kb-buka-2', stasiun: 'kabar', jenis: 'pembuka', penyiar: 'ratna', kapan: 'pagi', teks: 'Selamat pagi. Ini Kabar Kapuk. Berita hari ini hampir sama dengan kemarin, tetapi harganya sudah berubah.' },
  { id: 'kb-buka-3', stasiun: 'kabar', jenis: 'pembuka', penyiar: 'ratna', kapan: 'malam', teks: 'Selamat malam dari Kabar Kapuk. Saya Ratna, menemani Anda yang baru pulang, dan Anda yang baru berangkat.' },
  { id: 'kb-5', stasiun: 'kabar', jenis: 'berita', penyiar: 'ratna', teks: 'Trotoar baru di Jalan Raya selesai dibangun. Sejak pagi trotoar itu dipakai oleh sembilan gerobak, empat belas motor, dan satu pejalan kaki. Pejalan kakinya diminta minggir.' },
  { id: 'kb-6', stasiun: 'kabar', jenis: 'berita', penyiar: 'ratna', teks: 'Rapat tentang sampah di tepi kali berlangsung enam jam. Hasilnya satu kesepakatan, dan empat puluh kotak nasi bekas rapat.' },
  { id: 'kb-7', stasiun: 'kabar', jenis: 'berita', penyiar: 'ratna', teks: 'Sebuah lowongan untuk dua orang didatangi dua ribu pelamar. Panitia meminta semua pelamar bersabar. Lowongannya sudah terisi sejak minggu lalu.' },
  { id: 'kb-8', stasiun: 'kabar', jenis: 'berita', penyiar: 'ratna', teks: 'Seekor kucing tidur di atas mesin antrean puskesmas selama tiga jam. Pada jam yang sama, tercatat tidak ada warga yang mengeluh soal nomor antrean.' },
  { id: 'kb-9', stasiun: 'kabar', jenis: 'berita', penyiar: 'ratna', teks: 'Pertandingan bola antargang berakhir seri. Bolanya masuk ke rumah Haji Mamat, dan tidak ada yang berani mengambil.' },
  { id: 'kb-10', stasiun: 'kabar', jenis: 'berita', penyiar: 'ratna', kapan: 'tanggal tua', teks: 'Menjelang akhir bulan, warung di Gang Sempit melaporkan kenaikan pembeli mi rebus. Telurnya, menurut pemilik warung, kini dipesan setengah.' },
  { id: 'kb-hilang', stasiun: 'kabar', jenis: 'pengumuman', penyiar: 'ratna', teks: 'Berita kehilangan. Telah hilang sepasang sandal di teras masjid. Yang mengambil diminta mengembalikan. Yang kehilangan sudah pulang, memakai sandal orang lain.' },
  { id: 'kb-hujan', stasiun: 'kabar', jenis: 'peringatan', penyiar: 'ratna', kapan: 'hujan', teks: 'Hujan sedang turun di Kapuk. Kurangi kecepatan. Genangan di Jalan Raya kelihatannya dangkal. Lubang di bawahnya tidak.' },
  { id: 'kb-usai-banjir', stasiun: 'kabar', jenis: 'berita', penyiar: 'ratna', kapan: 'sesudah banjir', teks: 'Air di Gang Sempit sudah surut. Warga menjemur kasur, ijazah, dan foto keluarga di pagar yang sama.' },
  { id: 'kb-warga-1', stasiun: 'kabar', jenis: 'wawancara', tamu: 'Warga', baris: [['ratna', 'Kami bertanya kepada warga, apa harapan Anda untuk tahun depan?'], ['naik-l3', 'Harapan saya sama seperti tahun lalu, Mbak. Belum dipakai, masih bagus.'], ['ratna', 'Terima kasih, Pak.']] },
  { id: 'kb-warga-2', stasiun: 'kabar', jenis: 'wawancara', tamu: 'Warga', baris: [['ratna', 'Ibu, bagaimana pendapat Ibu tentang jalan yang baru diaspal?'], ['naik-p1', 'Bagus, Mbak! Halus! Minggu depan katanya mau digali lagi, jadi saya bolak-balik dulu sekarang.']] },
  { id: 'kb-warga-3', stasiun: 'kabar', jenis: 'wawancara', tamu: 'Warga', baris: [['ratna', 'Mas, sudah berapa lama mencari kerja?'], ['naik-l2', 'Setahun, Mbak. Syaratnya harus punya pengalaman. Pengalaman saya ya mencari kerja itu.'], ['ratna', 'Demikian laporan dari depan kantor yang sudah tutup.']] },

  { id: 'sn-buka-2', stasiun: 'senyum', jenis: 'pembuka', penyiar: 'senyum', teks: 'Selamat datang di Radio Senyum. Tarik napas. Buang napas. Kalau terasa berat, itu bukan paru-paru. Itu cicilan.' },
  { id: 'sn-buka-3', stasiun: 'senyum', jenis: 'pembuka', penyiar: 'senyum', teks: 'Radio Senyum, sahabat orang yang hampir sukses. Hampir itu sudah dekat. Sudah dekat dari dulu.' },
  { id: 'sn-4', stasiun: 'senyum', jenis: 'motivasi', penyiar: 'senyum', teks: 'Jangan bilang kamu lelah. Bilang, saya sedang memakai semua tenaga. Kedengarannya lebih mahal, dan upahnya tetap sama.' },
  { id: 'sn-5', stasiun: 'senyum', jenis: 'motivasi', penyiar: 'senyum', teks: 'Berhenti minum kopi di luar, dan dalam tiga ratus tahun kamu bisa membeli rumah. Mulailah hari ini. Tiga ratus tahun itu sebentar.' },
  { id: 'sn-6', stasiun: 'senyum', jenis: 'motivasi', penyiar: 'senyum', teks: 'Kegagalan adalah guru terbaik. Kalau kamu gagal terus, selamat, sekolahmu lengkap.' },
  { id: 'sn-7', stasiun: 'senyum', jenis: 'lowongan', penyiar: 'senyum', teks: 'Dicari, orang yang siap bekerja di bawah tekanan, di atas jam kerja, dan di luar perjanjian. Kirim lamaran sambil tersenyum.' },
  { id: 'sn-telepon-1', stasiun: 'senyum', jenis: 'testimoni', baris: [['senyum', 'Kita dengar cerita sukses dari pendengar. Silakan, Kak.'], ['naik-p2', 'Dulu saya karyawan biasa. Setelah ikut seminar Senyum, saya bukan karyawan lagi.'], ['senyum', 'Luar biasa! Sekarang usahanya apa?'], ['naik-p2', 'Bukan usaha, Kak. Saya diberhentikan. Seminarnya di jam kerja.']] },
  { id: 'sn-telepon-2', stasiun: 'senyum', jenis: 'testimoni', baris: [['senyum', 'Apa rahasia Bapak tetap tersenyum setiap hari?'], ['naik-l1', 'Gigi saya memang maju, Mbak.'], ['senyum', 'Sikap yang sangat positif. Kita lanjut ke musik.']] },

  { id: 'kn-buka-1', stasiun: 'kenangan', jenis: 'pembuka', penyiar: 'wiryo', teks: 'Radio Kenangan. Saya Mbah Wiryo. Lagunya lama, penyiarnya lama, listriknya baru dibayar tadi pagi.' },
  { id: 'kn-buka-2', stasiun: 'kenangan', jenis: 'pembuka', penyiar: 'wiryo', teks: 'Selamat datang di Radio Kenangan. Pelan-pelan saja mendengarkannya. Di sini tidak ada yang mengejar.' },
  { id: 'kn-buka-3', stasiun: 'kenangan', jenis: 'pembuka', penyiar: 'wiryo', kapan: 'malam', teks: 'Malam sudah turun. Matikan lampu yang tidak dipakai, kecilkan suara radionya sedikit. Mbah mau bercerita.' },
  { id: 'kn-1', stasiun: 'kenangan', jenis: 'cerita', penyiar: 'wiryo', teks: 'Dulu di sini sawah semua. Kalau mau ke pasar, jalan kaki satu jam. Sekarang naik mobil, satu jam juga. Bedanya, dulu tidak ada yang membunyikan klakson.' },
  { id: 'kn-2', stasiun: 'kenangan', jenis: 'cerita', penyiar: 'wiryo', teks: 'Waktu Mbah muda, kirim surat ke pacar sampainya dua minggu. Sekarang pesan sampai satu detik, dibalasnya dua minggu juga.' },
  { id: 'kn-3', stasiun: 'kenangan', jenis: 'cerita', penyiar: 'wiryo', teks: 'Bapak saya punya satu baju bagus. Dipakai ke pernikahan, ke pemakaman, dan ke bank. Katanya, di tiga tempat itu kita harus kelihatan kuat.' },
  { id: 'kn-4', stasiun: 'kenangan', jenis: 'cerita', penyiar: 'wiryo', teks: 'Buat yang sedang merantau. Kalau malam ini ingat rumah, telepon saja. Tidak perlu ada kabar baik dulu. Suaramu itu sudah kabar baik.' },
  { id: 'kn-5', stasiun: 'kenangan', jenis: 'cerita', penyiar: 'wiryo', teks: 'Istri saya dulu hafal semua lagu di radio ini. Sekarang saya yang putar lagunya. Biar kalau dia mampir, dia tahu rumahnya masih di sini.' },
  { id: 'kn-6', stasiun: 'kenangan', jenis: 'cerita', penyiar: 'wiryo', kapan: 'hujan', teks: 'Hujan begini, dulu kami taruh ember di bawah atap bocor. Bunyinya beda-beda. Anak-anak menari. Kami miskin, tapi punya musik.' },
  { id: 'kn-hantu-1', stasiun: 'kenangan', jenis: 'cerita', penyiar: 'wiryo', kapan: 'malam', teks: 'Penjaga makam pernah cerita. Tiap malam Jumat ada yang mengetuk gerbang dari dalam. Dia tidak takut. Dia cuma heran, gerbangnya tidak pernah dikunci.' },
  { id: 'kn-hantu-2', stasiun: 'kenangan', jenis: 'cerita', kapan: 'malam', baris: [['wiryo', 'Ada telepon masuk. Halo, dengan siapa?'], ['naik-p3', 'Mbah, saya mau minta lagu. Yang biasa saya dengar dari kamar belakang.'], ['wiryo', 'Rumahnya di mana, Bu?'], ['naik-p3', 'Yang kosong, Mbah. Yang di ujung jalan.'], ['wiryo', 'Baik, Bu. Lagunya Mbah putar. Pintunya jangan dibuka, ya, Bu.']] },
  { id: 'kn-telepon-1', stasiun: 'kenangan', jenis: 'cerita', baris: [['naik-l3', 'Mbah Wiryo, saya kirim lagu buat teman-teman pabrik angkatan delapan lima.'], ['wiryo', 'Masih sering kumpul, Pak?'], ['naik-l3', 'Masih, Mbah. Tahun ini tinggal berempat. Tapi pesan kopinya tetap tujuh.']] },
  { id: 'kn-lagu-1', stasiun: 'kenangan', jenis: 'pengantar lagu', penyiar: 'wiryo', judul: 'Dansa di Balai Desa', teks: 'Lagu ini dulu diputar di balai desa. Yang bisa dansa cuma dua orang. Yang lain memegangi lampunya. Judulnya, Dansa di Balai Desa.' },
  { id: 'kn-lagu-2', stasiun: 'kenangan', jenis: 'pengantar lagu', penyiar: 'wiryo', judul: 'Kereta Terakhir ke Kampung', teks: 'Yang ini buat semua yang belum bisa pulang. Judulnya, Kereta Terakhir ke Kampung. Keretanya boleh terlambat. Yang menunggu tidak ke mana-mana.' },

  { id: 'ik-helm', stasiun: 'semua', jenis: 'iklan', penyiar: 'jali', teks: 'Helm Aman Dikit! Kepala cuma satu, helmnya jangan nol. Tersedia ukuran besar, untuk yang banyak pikiran.' },
  { id: 'ik-sinyal', stasiun: 'semua', jenis: 'iklan', baris: [['naik-p1', 'Halo? Halo? Kamu di mana?'], ['naik-l2', 'Di dekat jendela, Bu!'], ['senyum', 'Sinyal Sebatang. Jernih, di dekat jendela.']] },
  { id: 'ik-sabun', stasiun: 'semua', jenis: 'iklan', penyiar: 'senyum', teks: 'Sabun Kinclong Tipis. Noda hilang, baju ikut tipis. Cocok untuk cuaca panas.' },
  { id: 'ik-kursus', stasiun: 'semua', jenis: 'iklan', penyiar: 'senyum', teks: 'Kursus Pasti Bisa. Bahasa Inggris, komputer, dan percaya diri. Kalau tidak bisa, ikut lagi. Pasti bisa ikut lagi.' },
  { id: 'ik-toko', stasiun: 'semua', jenis: 'iklan', penyiar: 'jali', teks: 'Toko Serba Hampir! Hampir lengkap, hampir murah. Datang sekarang, hampir ada diskon!' },
  { id: 'ik-bis', stasiun: 'semua', jenis: 'iklan', baris: [['naik-l1', 'Pak, busnya berangkat jam berapa?'], ['jali', 'Berangkat, Pak!'], ['naik-l1', 'Iya, jam berapa?'], ['jali', 'P O Sampai Juga. Jamnya tidak kami janjikan.']] },
];

/** Baris yang diucapkan di satu siaran: [suara, kalimat][] */
export const barisSiaran = (r) => r.baris ?? [[r.penyiar, r.teks]];
/** Apakah siaran ini cocok dengan jam dan perbuatan pemain. */
export function bolehSiar(siaran, g) {
  const s = g.s, j = g.jam();
  switch (siaran.kapan) {
    case undefined: return true;
    case 'pagi': return j < 10;
    case 'malam': return j >= 19;
    case 'siang': return j >= 10 && j < 15;
    case 'sore': return j >= 15.5 && j < 19;
    case 'tengah malam': return j >= 23;
    case 'hujan': return cuacaPada(s.hari, j).hujan > .15;
    case 'banjir': return s.hari === 12 && j >= 15;      // airnya masuk gang jam dua pagi tanggal 13, lihat babak.js
    case 'sesudah banjir': return s.hari >= 13 && s.hari < 17;
    case 'tanggal tua': return s.hari >= 22;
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
    default: return false;
  }
}
/** Pilih siaran berikutnya: reaksi atas perbuatan pemain dan kabar hujan didahulukan, iklan tiap siaran ketiga. sudah: id yang sudah diputar, yang paling lama di depan; kalau semua sudah, yang itu diulang. */
export function pilihSiaran(stasiun, g, sudah, ke, acak = Math.random) {
  const cocok = SIARAN.filter((r) => (r.stasiun === stasiun || r.stasiun === 'semua') && bolehSiar(r, g)), baru = (l) => { const b = l.filter((r) => !sudah.has(r.id)); return b.length || !l.length ? b : [l.find((r) => r.id === [...sudah].find((id) => l.some((q) => q.id === id)))]; }, satu = (l) => l[Math.floor(acak() * l.length)];
  if (ke === 0) return satu(baru(cocok.filter((r) => r.jenis === 'pembuka')));
  const penting = cocok.find((r) => (['reaksi', 'rahasia'].includes(r.jenis) || ['hujan', 'banjir'].includes(r.kapan)) && !sudah.has(r.id)); if (penting) return penting;
  return satu(baru(cocok.filter((r) => (ke % 3 === 2 ? r.jenis === 'iklan' : !['iklan', 'pembuka'].includes(r.jenis)))));
}
