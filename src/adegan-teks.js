// Kalimat di adegan dalam game: malam di rumah Ibu dan di sekitar misi. Geraknya di telepon-rumah.js, misi.js, markas.js, dan balap.js.
// [siapa, teks]. siapa null: tulisan saja. Mengubah kalimat yang diucapkan berarti merekam suaranya lagi.

/** Yang tidak diceritakan Ibu di telepon. Kuncinya malam, lalu jawaban pemain. */
export const RUMAH = {
  1: {
    kos: [null, 'Malam pertama di Jakarta. Kamu tidur sendirian, jauh dari rumah.'],
    buka: [[null, 'Di kampung, Ibu batuk-batuk. Dia tidak mau kamu tahu.'], ['sari', 'Bilang saja lagi sakit, Bu.'], ['ibu', 'Jangan. Nanti dia pulang.'], ['ibu', 'Halo, Nak. Ibu sehat.'], [null, 'Ibu berlatih bicara dulu supaya terdengar sehat. Baru setelah itu dia menelepon.']],
    baik: [['sari', 'Kakak bilang apa?'], ['ibu', 'Kerjanya baik, katanya. Suaranya rapi sekali.'], [null, 'Kamu berbohong soal kerja, Ibu berbohong soal sakitnya. Dua-duanya supaya yang lain tidak khawatir.']],
    jujur: [['sari', 'Kakak bilang apa?'], ['ibu', 'Dia mau cerita. Berarti dia masih kuat.'], [null, 'Masalahnya belum selesai. Tapi sesudah bercerita, kalian merasa lebih lega.']],
  },
  7: {
    kos: [null, 'Malam ketujuh. Ibu belum menelepon, padahal biasanya jam segini.'],
    buka: [[null, 'Di kampung, Ibu memotong obat batuknya supaya tidak cepat habis.'], ['sari', 'Kata Bu Bidan sehari tiga, Bu.'], ['ibu', 'Ini juga tiga. Cuma kecil-kecil.']],
    tutup: [['sari', 'Kenapa tidak bilang, Bu?'], ['ibu', 'Kalau Ibu bilang, dia kirim uang. Kalau dia kirim uang, dia makan apa?'], [null, 'Ibu minum setengah obat saja. Setengahnya lagi disimpan untuk besok.']],
  },
  19: {
    kos: [null, 'Malam kesembilan belas. Di Jakarta dan di kampung sama-sama hujan.'],
    buka: [[null, 'Atap rumah Ibu bocor, dan air hujannya masuk.'], ['ibu', 'Geser embernya, Ri. Jangan sampai Kakak dengar rumah kita bocor.']],
    penuh: [['ibu', 'Kebanyakan ini. Dia makan apa, ya, hari ini?'], [null, 'Ibu tidak memakai semua uang kirimanmu. Separuhnya ditabung untuk ongkosmu pulang.']],
    separuh: [['ibu', 'Separuh. Berarti dia juga makan. Bagus.'], [null, 'Malam itu Ibu bisa makan lebih banyak.']],
    belum: [['sari', 'Ibu percaya?'], ['ibu', 'Ibu harus percaya sama anak sendiri.'], [null, 'Jam dua malam embernya penuh. Ibu bangun sendirian untuk membuang airnya.']],
  },
  25: {
    kos: [null, 'Malam ini tidak ada yang mencarimu. Kamu sendirian dengan ponselmu.'],
    buka: [[null, 'Di kampung, Ibu memegang ponselnya. Dia melihat pesan-pesan suara yang sudah dia kirim kepadamu.'], [null, 'Tiap pesan dia rekam berkali-kali. Yang ada batuknya dia hapus, supaya kamu tidak khawatir.']],
    telepon: [[null, 'Sesudah teleponnya ditutup, Ibu masih tersenyum. Dia bercerita ke Sari sampai dua kali.'], [null, 'Malam itu Ibu tidur nyenyak.']],
    dengar: [[null, 'Di ponsel Ibu ada tanda bahwa semua pesannya sudah kamu dengar.'], [null, 'Ibu senang. Dia menunggu sebentar, siapa tahu kamu menelepon.']],
    biar: [[null, 'Di ponsel Ibu ada tanda bahwa masih ada pesan yang belum kamu putar.'], [null, 'Ibu tidak marah. Tapi sejak malam itu, dia tidak mengirim pesan suara lagi.']],
  },
};

export const RANI = {
  buka: [[null, 'Rani menunggu di seberang ruko. Hari ini ponselnya sudah berbunyi empat puluh tiga kali.'], ['rani', 'Itu Mama. Tiap habis ditagih pinjol, Mama menelepon saya.'], ['rani', 'Dulu saya kerja di sana. Saya yang menagih mamanya orang lain.']],
  salin: [['rani', 'Halo, Ma? Enggak, enggak ada apa-apa. Cuma mau menelepon duluan.']],
  hapus: [['rani', 'Sepuluh menit. Enggak bunyi sama sekali.'], [null, 'Untuk pertama kalinya hari ini, tidak ada penagih yang menelepon.']],
  jual: [[null, 'Di jalan, ponsel Rani berbunyi lagi. Mamanya masih ditagih.']],
};

export const BAPAK = {
  buka: [[null, 'Habis magrib di pangkalan. Mas Yanto tidak bisa ngojek, karena surat motornya ditahan preman.'], ['yanto', 'Waktu anak saya mau lahir, istri saya diantar ke rumah sakit pakai motor ini.'], ['yanto', 'Besok dia ujian. Saya sudah janji mengantar.']],
  antar: [['yanto', 'Besok jam enam, ya, Nak. Bapak antar.'], [null, 'Anaknya bersorak di telepon. Semua orang di pangkalan ikut tersenyum.']],
  uang: [['yanto', 'Besok jam enam, ya, Nak. Bapak antar.'], [null, 'Mas Yanto senang. Tapi dia tahu uang teman-temannya ada di sakumu.']],
  biar: [['yanto', 'Jalan kaki juga bisa, Nak. Kita berangkat jam lima.'], [null, 'Dia menutup telepon pelan-pelan. Motornya tetap tidak bisa dipakai.']],
};

/** Bos preman terminal. Kuncinya nama adegan di jalan.js. */
export const TALI = [[null, 'Kaki Dodi diikat ke kursi dengan tali rafia. Simpulnya dua kali.'], [null, 'Talinya lepas. Kakinya kesemutan, tapi dia bisa berdiri.']];
export const GUN = {
  'gun-undang': [[null, 'Semua orang di terminal menunduk waktu lewat di depan Om Gun, bos preman di sini.'], [null, 'Om Gun tahu namamu. Dia juga tahu nama ibumu.']],
  'gun-pegang': [[null, 'Sekarang orang-orang di terminal takut padamu. Mereka minggir waktu kamu lewat.']],
  'gun-tolak': [[null, 'Kamu menolak bos preman. Kamu tidak menyesal, tapi tanganmu gemetar sampai ke halte.']],
};
