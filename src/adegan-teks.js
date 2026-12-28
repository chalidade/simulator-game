// Kalimat di adegan dalam game: malam di rumah Ibu dan di sekitar misi. Geraknya di telepon-rumah.js, misi.js, markas.js, dan balap.js.
// [siapa, teks]. siapa null: tulisan saja. Mengubah kalimat yang diucapkan berarti merekam suaranya lagi.

/** Yang tidak diceritakan Ibu di telepon. Kuncinya malam, lalu jawaban pemain. */
export const RUMAH = {
  1: {
    kos: [null, 'Malam pertama. Kipas kamar sebelah terdengar lebih jelas daripada kipasmu sendiri.'],
    buka: [[null, 'Empat ratus kilometer dari situ, Ibu sedang menghabiskan batuknya dulu.'], ['sari', 'Bilang saja lagi sakit, Bu.'], ['ibu', 'Jangan. Nanti dia pulang.'], ['ibu', 'Halo, Nak. Ibu sehat.'], [null, 'Dia berlatih dua kali. Baru setelah itu dia menelepon.']],
    baik: [['sari', 'Kakak bilang apa?'], ['ibu', 'Kerjanya baik, katanya. Suaranya rapi sekali.'], [null, 'Malam itu dua orang berbohong. Dua-duanya supaya yang lain bisa tidur.']],
    jujur: [['sari', 'Kakak bilang apa?'], ['ibu', 'Dia mau cerita. Berarti dia masih kuat.'], [null, 'Tidak ada yang berubah malam itu. Cuma lebih ringan.']],
  },
  7: {
    kos: [null, 'Malam ketujuh. Ponselmu belum berbunyi. Biasanya jam segini.'],
    buka: [[null, 'Di kampung, Ibu memotong obat batuknya.'], ['sari', 'Kata Bu Bidan sehari tiga, Bu.'], ['ibu', 'Ini juga tiga. Cuma kecil-kecil.']],
    tutup: [['sari', 'Kenapa tidak bilang, Bu?'], ['ibu', 'Kalau Ibu bilang, dia kirim uang. Kalau dia kirim uang, dia makan apa?'], [null, 'Obatnya dibungkus lagi. Yang setengah untuk besok.']],
  },
  19: {
    kos: [null, 'Tanggal 19. Hujan turun di dua tempat.'],
    buka: [[null, 'Di rumah Ibu, hujannya sampai ke dalam.'], ['ibu', 'Geser embernya, Ri. Biar kedengarannya bocor sedikit.']],
    penuh: [['ibu', 'Kebanyakan ini. Dia makan apa, ya, hari ini?'], [null, 'Uangnya dimasukkan ke kaleng. Separuhnya diberi nama: ongkos dia pulang.']],
    separuh: [['ibu', 'Separuh. Berarti dia juga makan. Bagus.'], [null, 'Malam itu Ibu menambah nasinya sedikit.']],
    belum: [['sari', 'Ibu percaya?'], ['ibu', 'Percaya itu pekerjaan Ibu.'], [null, 'Embernya penuh jam dua malam. Ibu yang bangun.']],
  },
};

export const RANI = {
  buka: [[null, 'Seberang ruko. Ponsel Rani bergetar. Hari ini sudah empat puluh tiga kali.'], ['rani', 'Itu Mama. Setiap habis ditelepon mereka, Mama menelepon saya.'], ['rani', 'Dulu saya yang duduk di sana. Saya yang menelepon mamanya orang.']],
  salin: [['rani', 'Halo, Ma? Enggak, enggak ada apa-apa. Cuma mau menelepon duluan.']],
  hapus: [['rani', 'Sepuluh menit. Enggak bunyi sama sekali.'], [null, 'Untuk pertama kalinya hari ini, ponsel itu cuma ponsel.']],
  jual: [[null, 'Di jalan, ponselnya bergetar lagi. Tulisannya masih sama: Mama.']],
};

export const BAPAK = {
  buka: [[null, 'Pangkalan, habis magrib. Mas Yanto mengelap motor yang tidak boleh jalan.'], ['yanto', 'Anak saya lahir diantar motor ini. Lampu merahnya dua, saya terobos satu.'], ['yanto', 'Besok dia ujian. Saya sudah janji mengantar.']],
  antar: [['yanto', 'Besok jam enam, ya, Nak. Bapak antar.'], [null, 'Di seberang telepon ada yang bersorak. Kecil, tapi seluruh pangkalan mendengar.']],
  uang: [['yanto', 'Besok jam enam, ya, Nak. Bapak antar.'], [null, 'Dia mengelap spionnya sekali lagi. Yang terlihat di situ kamu.']],
  biar: [['yanto', 'Jalan kaki juga bisa, Nak. Kita berangkat jam lima.'], [null, 'Dia menutup teleponnya pelan-pelan. Lalu mengelap motornya lagi.']],
};

/** Bos preman terminal. Kuncinya nama adegan di jalan.js. */
export const GUN = {
  'gun-undang': [[null, 'Orang-orang di terminal lewat sambil menunduk. Yang tidak menunduk cuma satu.'], [null, 'Dia tahu namamu. Dia juga tahu nama ibumu.']],
  'gun-pegang': [[null, 'Penjual tisu yang dulu memberimu kembalian lebih, sekarang memberimu jalan.']],
  'gun-tolak': [[null, 'Tanganmu gemetar sampai ke halte. Kamu tidak menyesal. Kamu cuma takut.']],
};
