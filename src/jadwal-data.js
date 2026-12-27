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
  ida: [{ jam: 9, tempat: 'pasar', kata: 'Belanja. Harga cabai naik, sewa kamar saya belum. Belum.' }, { jam: 11, tempat: 'gang', dalam: true }],
  kakek: [{ jam: 9, tempat: 'puskesmas', kata: 'Ambil obat batuk. Obatnya kosong, jadi batuknya saya bawa pulang lagi.' }, { jam: 11, tempat: 'gang', dalam: true }, { jam: 15, tempat: 'masjid', kata: 'Lihat anak-anak main bola. Saya wasitnya, tapi mereka enggak tahu.' }, { jam: 17.5, tempat: 'gang', dalam: true }],
  rompal: [{ jam: 10, tempat: 'pasar' }, { jam: 13, tempat: 'ruko' }, { jam: 16, tempat: 'terminal' }, { jam: 18.2, tempat: 'gang', dalam: true }],
};
/** Jawaban untuk “lagi apa?”. */
export const KATA = {
  ida: ["Menyapu. Besok kotor lagi, besok saya sapu lagi.", "Mengurus pajak. Rumahnya bocor, pajaknya enggak."],
  kakek: ["Duduk. Capek juga, lama-lama.", "Lihat anak-anak main bola. Saya wasitnya, tapi mereka enggak tahu."],
  rompal: ["Jalan-jalan. Gang ini kalau enggak dijalani, kangen.", "Ketemu teman. Kamu punya teman juga, kan? Dijaga."],
  rt: ["Mau rapat. Bahasannya kapan rapat.", "Mengantar surat. Suratnya kurang satu surat."],
  sum: ["Mencuci. Baju orang wangi, baju saya nanti.", "Antar cucian. Yang dibayar cuma yang licin."],
  ucup: ["Main bola. Bang ikut? Jadi gawang.", "Tugas sekolah. Disuruh gambar rumah. Rumahnya boleh tingkat, enggak?"],
  gino: ["Hitung karung. Karungnya pas, orangnya kurang.", "Nunggu truk. Truknya nunggu onderdil."],
  udin: ["Menata barang. Yang rusak di depan, yang rusak sekali di belakang.", "Cari barang di kali. Orang membuang, saya menemukan."],
  rini: ["Jaga konter sambil belajar. Dua-duanya nanggung.", "Nunggu bis. Dosen saya juga nunggu, tapi nunggu saya."],
  lastri: ["Kunjungan rumah. Obatnya enggak ada, jadi saya bawa nasihat.", "Pulang. Besok pasiennya sama, antreannya beda."],
  heru: ["Istirahat. Tadi sudah melayani satu orang.", "Loket tutup jam tiga. Dari jam dua juga sudah siap-siap."],
  cepat: ["Berdiri. Kelihatannya santai, padahal kantor saya ini.", "Nunggu orang yang capek nunggu."],
  wulan: ["Keliling. Target saya dua belas rumah, yang buka pintu dua.", "Nunggu bis. Motor saya ditarik minggu lalu."],
  rani: ["Cari kerja. Sekarang saya baca lowongannya dua kali.", "Mengadu. Disuruh isi formulir, formulirnya habis."],
};

/**
 * Minta tolong, sekali sehari tiap orang. Tiap pilihan punya akibat.
 * akibat: { menit, lelah, uang, nama, jejak, dekat }; uang negatif berarti kamu yang keluar uang; sebut: catatan di akhir hari.
 */
export const BANTU = {
  rt: { minta: 'Tolong tempelkan pengumuman ini. Isinya pengumuman akan ada pengumuman.', pilih: [
    { t: 'Tempelkan semuanya', akibat: { menit: 30, lelah: 5, nama: 1, dekat: 1 }, jawab: 'Lurus. Yang kemarin nempelnya miring, rapatnya ikut miring.' },
    { t: 'Terima, lalu buang di tikungan', akibat: { jejak: 1 }, jawab: 'Cepat sekali kamu! Anak muda memang beda.', sebut: 'Pak RT menunggu warga datang ke rapat yang pengumumannya kamu buang.' }] },
  sum: { minta: 'Bisa bantu angkat ember ini? Isinya baju orang, beratnya baju saya.', pilih: [
    { t: 'Angkatkan', akibat: { menit: 20, lelah: 8, uang: 8, dekat: 1 }, jawab: 'Ini delapan ribu. Jangan ditolak, saya sudah ikhlas dari tadi pagi.' },
    { t: 'Angkatkan, uangnya jangan', akibat: { menit: 20, lelah: 8, nama: 1, dekat: 1 }, jawab: '(lama tidak menjawab) Bajumu yang itu, sini, sekalian saya cuci.', sebut: 'Mbak Sum mencuci satu baju tanpa ditagih.' }] },
  ucup: { minta: 'Bang, dua puluh tiga kali empat berapa? Jangan dihitung pakai HP, HP-nya enggak ada.', pilih: [
    { t: '“Sembilan puluh dua.”', akibat: { menit: 10, dekat: 1, nama: 1 }, jawab: 'Kok cepat? Abang dulu sekolah sampai habis, ya?' },
    { t: '“Delapan puluh dua. Kayaknya.”', akibat: { menit: 5, dekat: 1 }, jawab: 'Oke. Kalau salah, saya tulis nama Abang.', sebut: 'Di buku tugas Ucup ada nama kamu, dilingkari merah.' }] },
  gino: { minta: 'Satu orang enggak datang. Lima karung, dua puluh lima ribu, ototnya bawa sendiri.', pilih: [
    { t: 'Angkut kelimanya', akibat: { menit: 60, lelah: 20, uang: 25, dekat: 1 }, jawab: 'Nah. Punggungnya dilurusin sendiri, itu enggak ditanggung.' },
    { t: 'Angkut empat, bilang lima', akibat: { menit: 45, lelah: 15, uang: 25, jejak: 1 }, jawab: 'Lima, ya? Saya percaya. Saya hitungnya sore.', sebut: 'Mandor Gino menghitung karung dua kali. Hasilnya tetap kurang satu.' }] },
  udin: { minta: 'Lihat kipas ini? Tinggal diputar pakai tangan. Bantu saya teriak-teriak, bagi hasil.', pilih: [
    { t: 'Teriak jujur: “Kipas! Setengah hidup!”', akibat: { menit: 40, lelah: 6, uang: 12, dekat: 1 }, jawab: 'Laku! Dibeli tukang servis. Dia malah senang.' },
    { t: 'Teriak: “Kipas! Baru keluar pabrik!”', akibat: { menit: 40, lelah: 6, uang: 30, jejak: 1, nama: -1 }, jawab: 'Laku mahal. Kita pindah lapak dulu, sebentar.', sebut: 'Seseorang menekan tombol kipas barunya berkali-kali.' }] },
  rini: { minta: 'Jagain konter lima menit, dong. Dosennya minta ketemu lewat video, mukanya dosen bukan muka saya.', pilih: [
    { t: 'Jagakan sampai selesai', akibat: { menit: 30, lelah: 2, uang: 5, dekat: 1, nama: 1 }, jawab: 'Lima menitnya dosen itu setengah jam. Ini buat es.' },
    { t: 'Jagakan, sambil isi pulsa sendiri', akibat: { menit: 30, uang: 15, jejak: 1 }, jawab: 'Makasih! Enggak ada yang beli, kan? (membuka catatan)', sebut: 'Rini mengganti lima belas ribu dari uang makannya.' }] },
  lastri: { minta: 'Tas saya isinya timbangan bayi, talinya putus. Bawakan sampai depan, ya.', pilih: [
    { t: 'Bawakan', akibat: { menit: 25, lelah: 6, nama: 1, dekat: 1 }, jawab: 'Kamu pucat. Makan itu bukan pilihan, itu resep.' },
    { t: 'Bawakan, minta sepuluh ribu', akibat: { menit: 25, lelah: 6, uang: 10 }, jawab: 'Boleh. Uang transport saya memang sepuluh ribu. Pas.', sebut: 'Bidan Lastri pulang jalan kaki.' }] },
  heru: { minta: 'Kamu bisa tolong ambilkan kopi saya? Saya tidak bisa meninggalkan meja. Meja saya di sana.', pilih: [
    { t: 'Ambilkan, sekalian tanya nomor antrean', akibat: { menit: 20, uang: -3, dekat: 1 }, jawab: 'Nomormu? Belum hari ini. Tapi sekarang saya tahu orangnya.', sebut: 'Pak Heru tahu namamu. Loketnya tetap tutup jam tiga.' },
    { t: '“Antreannya panjang, Pak.”', akibat: { nama: 1, dekat: -1 }, jawab: 'Panjang itu tanda pelayanannya diminati.' }] },
  cepat: { minta: 'Ada ibu-ibu mau urus surat. Kamu bilang saja loketnya pindah ke saya. Dua puluh ribu.', pilih: [
    { t: '“Bu, loketnya di dalam. Gratis.”', akibat: { menit: 10, nama: 1, dekat: -1 }, jawab: 'Kamu ini merusak lapangan pekerjaan.', sebut: 'Seorang ibu mengurus suratnya sendiri. Selesainya tiga minggu, tapi gratis.' },
    { t: 'Bilang loketnya pindah', akibat: { menit: 10, uang: 20, nama: -1, jejak: 1, dekat: 1 }, jawab: 'Rapi. Kamu berbakat, dan itu bukan pujian.', sebut: 'Seorang ibu membayar seratus lima puluh untuk surat yang gratis.' }] },
  wulan: { minta: 'Rumah Bu Siti yang mana? Saya enggak nagih. Saya cuma mau bilang saya nagihnya besok.', pilih: [
    { t: 'Tunjukkan rumahnya', akibat: { uang: 10, nama: -1, jejak: 1 }, jawab: 'Makasih. Ini buat rokok. Buat permen, maksudnya.', sebut: 'Bu Siti mematikan lampu jam tujuh, supaya dikira tidak ada orang.' },
    { t: '“Setahu saya sudah pindah.”', akibat: { nama: 1 }, jawab: '(mencentang) Alhamdulillah. Satu rumah lagi bisa saya tulis pindah.' }] },
  rani: { minta: 'Boleh lihat lowonganmu yang kemarin? Ruko Senyum, kan? Saya dulu yang nelepon orang-orangnya.', pilih: [
    { t: 'Ceritakan semuanya', akibat: { menit: 30, nama: 1, dekat: 1 }, jawab: 'Saya catat. Kamu orang kesebelas. Dua belas baru mereka mau dengar.', sebut: 'Di map Rani, namamu ada di urutan sebelas.' },
    { t: '“Kamu yang nipu saya, dong?”', akibat: { dekat: -1 }, jawab: 'Iya. Makanya sekarang saya yang antre.' }] },
};
