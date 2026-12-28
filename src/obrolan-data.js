// Obrolan orang di jalan yang lebih panjang dari sapaan: nasihat, capek kerja, marah, dan yang tidak ke mana-mana.
// Kalau kalimatnya diubah, rekamannya harus dibuat lagi (kuncinya `suara|teks` di suara/daftar.json).

const DI = (...id) => (g, t) => id.includes(t), PUKUL = (a, b) => (g, t, j) => j >= a && j < b;
/** Suara orang lewat. Huruf depannya jenis tubuh yang boleh memakainya: l laki-laki, p perempuan. */
export const SUARA_JALAN = ['l1', 'l2', 'l3', 'p1', 'p2', 'p3'];

/** siapa: suara tiap pembicara, satu atau dua orang; baris: [pembicara, kalimat]; kasar: tidak muncul kalau kata kasar dimatikan. */
export const CERITA_JALAN = [
  // ---- bijak
  { nada: 'bijak', siapa: ['l3', 'l2'], baris: [[1, 'Pak, kapan sih hidup mulai enak?'], [0, 'Waktu kamu berhenti membandingkan. Sama waktu utangnya lunas.'], [1, 'Duluan yang mana?'], [0, 'Yang pertama. Yang kedua saya juga belum pernah.']] },
  { nada: 'bijak', siapa: ['p3', 'p2'], baris: [[1, 'Aku gagal lagi, Bu. Yang keenam.'], [0, 'Nasi juga gagal dulu jadi bubur. Tetap ada yang beli.'], [1, 'Aku bubur, dong?'], [0, 'Bubur itu sarapan orang banyak, Nak.']] },
  { nada: 'bijak', siapa: ['l3', 'l1'], baris: [[0, 'Anak saya bilang, Bapak kok tidak pernah kaya.'], [1, 'Terus dijawab apa?'], [0, 'Saya bilang, Bapak kaya waktu kamu masih mau dipeluk.'], [1, '(diam sebentar) Saya telepon rumah dulu, Pak.']] },
  { nada: 'bijak', siapa: ['p1', 'l1'], baris: [[0, 'Rezeki itu tidak tertukar, Mas.'], [1, 'Iya, Bu. Cuma sering salah alamat.'], [0, 'Makanya rumahnya jangan pindah-pindah. Sabar di satu tempat dulu.']] },
  { nada: 'bijak', siapa: ['l2', 'l3'], baris: [[0, 'Saya mau berhenti saja, Pak. Capek.'], [1, 'Capek itu tandanya jalan. Yang tidak capek itu yang duduk.'], [0, 'Terus istirahatnya kapan?'], [1, 'Sekarang. Istirahat itu beda sama berhenti.']] },
  { nada: 'bijak', siapa: ['p2', 'p1'], baris: [[0, 'Teman-temanku sudah pada punya rumah.'], [1, 'Kamu lihat rumahnya. Kamu lihat cicilannya tidak?'], [0, 'Tidak lihat, sih.'], [1, 'Nah. Orang kalau pamer memang begitu, belakangnya tidak ikut difoto.']] },
  { nada: 'bijak', siapa: ['l1', 'l3'], baris: [[0, 'Orang jujur sekarang susah, Pak.'], [1, 'Dari dulu. Bedanya, orang jujur tidurnya nyenyak.'], [0, 'Saya jujur, tapi tidak bisa tidur.'], [1, 'Itu nyamuk.']] },
  { nada: 'bijak', siapa: ['p3', 'l2'], baris: [[0, 'Ibumu sudah ditelepon belum?'], [1, 'Nanti saja, Bu, kalau sudah ada kabar baik.'], [0, 'Suaramu itu kabar baiknya.']] },
  { nada: 'bijak', siapa: ['l3', 'p1'], baris: [[0, 'Dulu saya marah kalau hujan. Dagangan basah.'], [1, 'Kalau sekarang, Pak?'], [0, 'Sekarang saya jual payung juga. Hujannya sama, sayanya yang pindah.']] },
  { nada: 'bijak', siapa: ['l1', 'p3'], baris: [[0, 'Kok Ibu masih mau senyum? Dagangannya sepi.'], [1, 'Senyum itu modal yang belum naik harganya.'], [0, 'Jangan keras-keras, Bu. Nanti dipajaki.']] },
  { nada: 'bijak', siapa: ['p2', 'l3'], baris: [[0, 'Pak, saya takut salah pilih kerjaan.'], [1, 'Salah pilih itu masih bisa belok. Yang tidak memilih, yang ditabrak dari belakang.']] },
  { nada: 'bijak', siapa: ['l2', 'p2'], baris: [[0, 'Kamu kok pinjami dia lagi? Yang kemarin saja belum balik.'], [1, 'Aku pinjami yang aku rela hilang. Kalau balik, anggap dapat bonus.'], [0, 'Kalau sama aku, kamu relanya berapa?'], [1, 'Dua puluh ribu. Kamu jangan mendekat.']] },
  { nada: 'bijak', siapa: ['l3'], baris: [[0, 'Pelan-pelan saja, Dik. Yang buru-buru dan yang santai ketemunya di lampu merah yang sama.']] },
  { nada: 'bijak', siapa: ['p3'], baris: [[0, 'Jangan lupa makan, Nak. Cita-cita itu berat, bawanya jangan perut kosong.']] },
  // ---- capek kerja
  { nada: 'capek', kasar: true, bila: PUKUL(15, 23), siapa: ['l1', 'l2'], baris: [[0, 'Kampret. Lembur lagi, dibayarnya pakai terima kasih.'], [1, 'Berapa terima kasihnya?'], [0, 'Dua. Satu dari bos, satu dari spanduk.'], [1, 'Anjir, bos gue pelit. Spanduknya saja tidak ada.']] },
  { nada: 'capek', kasar: true, siapa: ['l2', 'l1'], baris: [[0, 'Bangke. Dari pagi muter, dapatnya cuma buat bensin.'], [1, 'Bensinnya buat apa?'], [0, 'Buat muter.'], [1, '(tertawa) Goblok. Gue juga.']] },
  { nada: 'capek', siapa: ['p2', 'p1'], baris: [[0, 'Bos saya bilang kita ini keluarga.'], [1, 'Bagus, dong.'], [0, 'Iya. Keluarga yang kalau minta uang disuruh sabar.']] },
  { nada: 'capek', kasar: true, siapa: ['p1', 'p3'], baris: [[0, 'Capek banget, sumpah. Kaki rasanya bukan punya saya.'], [1, 'Bosmu masih yang itu?'], [0, 'Masih. Si brengsek itu nyuruh senyum sambil potong gaji.'], [1, 'Senyumi saja. Dalam hati, sikat.']] },
  { nada: 'capek', siapa: ['l1', 'p2'], baris: [[0, 'Senin ini rasanya sudah tiga hari.'], [1, 'Pak, ini baru jam segini.'], [0, 'Itu dia yang bikin sakit.']] },
  { nada: 'capek', kasar: true, siapa: ['l2'], baris: [[0, '(menelepon) Iya, Pak. Siap, Pak. Baik, Pak.'], [0, '(menutup telepon) Setan.']] },
  { nada: 'capek', siapa: ['p2'], baris: [[0, '(menelepon) Aku resign, Ma. Hari ini. Sudah bulat.'], [0, 'Oh. Listriknya belum dibayar? Ya sudah. Besok aku masuk.']] },
  { nada: 'capek', siapa: ['l1', 'l3'], baris: [[0, 'Punggung saya bunyi, Pak. Tiap bangun.'], [1, 'Itu absen. Punggung saya sudah tidak bunyi. Sudah resign.']] },
  { nada: 'capek', kasar: true, bila: DI('pasar', 'warteg', 'halte'), siapa: ['l1', 'p1'], baris: [[0, 'Angkat karung dari subuh, upahnya segitu. Sialan.'], [1, 'Minum dulu, Mas. Ini gratis.'], [0, '(minum) Maaf, Bu, mulut saya.'], [1, 'Mulut capek memang begitu. Yang penting tangannya tidak.']] },
  { nada: 'capek', siapa: ['l2', 'p2'], baris: [[0, 'Kerja dari rumah enak, ya?'], [1, 'Enak. Sekarang rumahku yang jadi kantor. Aku tidak punya tempat pulang.']] },
  { nada: 'capek', kasar: true, siapa: ['l2', 'l3'], baris: [[0, 'Umur segini masih disuruh-suruh. Anjrit, malu saya, Pak.'], [1, 'Saya lima puluh lebih, masih disuruh-suruh.'], [0, 'Bapak tidak marah?'], [1, 'Marah. Tapi habis gajian. Biar marahnya kenyang.']] },
  // ---- marah
  { nada: 'marah', kasar: true, siapa: ['l1', 'l2'], baris: [[0, 'Woi, duit gue mana? Janjinya minggu lalu, brengsek!'], [1, 'Sabar, Bang. Gue juga lagi nunggu orang.'], [0, 'Orangnya siapa?'], [1, 'Abang.']] },
  { nada: 'marah', siapa: ['p1', 'l2'], baris: [[0, 'Kamu parkir di depan pintu saya lagi!'], [1, 'Sebentar doang, Bu.'], [0, 'Sebentarmu itu sudah dari Lebaran!']] },
  { nada: 'marah', kasar: true, siapa: ['p1', 'p2'], baris: [[0, 'Paketku dilempar ke atap! Kurang ajar!'], [1, 'Isinya apa, Bu?'], [0, 'Piring!'], [1, 'Aduh. Sekarang isinya lebih banyak, ya.']] },
  { nada: 'marah', kasar: true, siapa: ['l1'], baris: [[0, '(menelepon) Potongan aplikasi dua puluh persen? Yang narik gue, yang kehujanan gue! Tolol!'], [0, 'Oh, maaf, Mbak. Iya, bukan salah Mbak. Mbak dipotong juga?']] },
  { nada: 'marah', kasar: true, siapa: ['l2', 'l1'], baris: [[0, 'Lu kalau nyalip lihat-lihat, goblok!'], [1, 'Lu yang belok tidak pakai sein!'], [0, 'Seinnya mati!'], [1, 'Bilang, dong. Sini, gue ada bohlam.']] },
  { nada: 'marah', siapa: ['p3', 'l1'], baris: [[0, 'Got mampet dari bulan puasa, yang datang cuma tukang foto!'], [1, 'Saya yang kemarin foto, Bu.'], [0, 'Mana hasilnya?'], [1, 'Gotnya bagus, Bu. Di foto.']] },
  { nada: 'marah', kasar: true, siapa: ['l2', 'p1'], baris: [[0, 'Motor gue ditarik di lampu merah. Bangsat, tinggal dua cicilan!'], [1, 'Ada suratnya tidak, yang narik?'], [0, 'Tidak ada.'], [1, 'Kalau tidak ada surat, itu bukan ditarik. Itu dirampok. Lapor.']] },
  { nada: 'marah', siapa: ['p2'], baris: [[0, '(menelepon) Kamu bilang di jalan. Aku dengar suara gayung.']] },
  { nada: 'marah', kasar: true, siapa: ['p1', 'l1'], baris: [[0, 'Harga naik, naik, naik. Yang mengatur makan apa, sih?'], [1, 'Makan rapat, Bu.'], [0, 'Sialan. Pantesan kenyang terus.']] },
  { nada: 'marah', siapa: ['p2', 'l2'], baris: [[0, 'Kamu marah sama aku?'], [1, 'Tidak. Sama keadaan.'], [0, 'Kok nadanya ke aku?'], [1, 'Keadaannya tidak bisa diajak ngomong. Maaf, ya.']] },
  // ---- tidak ke mana-mana
  { nada: 'acak', siapa: ['l2', 'l1'], baris: [[0, 'Menurut lu, ikan tahu tidak kalau dia basah?'], [1, 'Tidak. Kayak kita. Tidak tahu kalau lagi susah.'], [0, 'Gue tanya ikan, kenapa gue yang sedih.']] },
  { nada: 'acak', siapa: ['p1', 'p3'], baris: [[0, 'Itu anaknya siapa, sih?'], [1, 'Yang mana?'], [0, 'Yang barusan lewat.'], [1, 'Oh. Tidak tahu. Tapi kasihan ibunya.']] },
  { nada: 'acak', siapa: ['l2', 'p2'], baris: [[0, 'Aku lagi diet.'], [1, 'Diet yang model apa?'], [0, 'Diet tanggal tua.']] },
  { nada: 'acak', siapa: ['l1', 'l3'], baris: [[0, 'Kucing oranye itu jabatannya apa di sini, Pak?'], [1, 'Pengawas.'], [0, 'Pantesan tidur terus.']] },
  { nada: 'acak', siapa: ['p2', 'p3'], baris: [[0, 'Bu, jodoh saya kapan, ya?'], [1, 'Kamu keluar rumah jam berapa?'], [0, 'Tidak keluar.'], [1, 'Ya jodohmu tukang paket.']] },
  { nada: 'acak', siapa: ['l2'], baris: [[0, '(menelepon) Halo? Iya, saya sudah di lokasi. Bapak di mana? Oh. Lokasinya yang mana?']] },
  { nada: 'acak', siapa: ['l1', 'p1'], baris: [[0, 'Bu, ini jalan ke stasiun?'], [1, 'Di sini tidak ada stasiun, Mas.'], [0, 'Oh. Pantesan saya jalan terus.']] },
  { nada: 'acak', bila: PUKUL(18, 24), siapa: ['l2', 'l1'], baris: [[0, 'Katanya di pohon itu ada penunggunya.'], [1, 'Bayar sewa tidak?'], [0, 'Tidak bayar, Bang.'], [1, 'Enak banget. Gue mau jadi hantu.']] },
  { nada: 'acak', bila: PUKUL(5, 10), siapa: ['p3', 'p1'], baris: [[0, 'Semalam mimpi dapat uang sekoper.'], [1, 'Terus uangnya ke mana, Bu?'], [0, 'Dibangunkan ayam. Sudah saya masak.']] },
  { nada: 'acak', siapa: ['p2', 'l1'], baris: [[0, 'Pak, wifi di sini kata sandinya apa?'], [1, 'Belilah dulu.'], [0, 'Saya beli dulu, Pak. Terus kata sandinya?'], [1, 'Itu tadi. Belilah dulu. Disambung.']] },
];

/** Satu kalimat dari orang yang terganggu. kasar seperti di atas. Dipilih menurut jenis tubuhnya. */
export const TERIAKAN = {
  /** pengendara yang tertahan oleh pemain */
  jalan: [['l1', 'Woi, minggir! Ini jalan, bukan ruang tamu!'], ['l2', 'Bang, kalau mau bengong di trotoar!'], ['l1', 'Minggir, goblok! Gue dikejar setoran!', true], ['l2', 'Ayo, dong! Nasi orang keburu dingin!'], ['l3', 'Sabar saya ada batasnya, Dik. Ini batasnya!'], ['l2', 'Anjir, malah berdiri. Bang!', true]],
  /** orang yang disenggol pemain waktu berlari */
  senggol: [['l1', 'Eh, jalan pakai mata, dong!'], ['p1', 'Aduh! Buru-buru mau ke mana, sih?'], ['l2', 'Kampret, kopi gue!', true], ['p2', 'Mas! Lihat-lihat, dong!'], ['p3', 'Astaga, Nak. Dunia tidak ke mana-mana.'], ['l3', 'Pelan, Dik. Yang dikejar juga capek.']],
};

/** Suara untuk obrolan dua kalimat di keseharian.js, tetap walau urutan daftarnya berubah. */
const PASANGAN = [['l1', 'p1'], ['p2', 'l2'], ['l2', 'l3'], ['p1', 'p3'], ['l3', 'p2'], ['p3', 'l1'], ['l1', 'l2'], ['p2', 'p1']];
export const suaraPasangan = (teks) => { let n = 0; for (const c of teks) n = (n * 31 + c.charCodeAt(0)) >>> 0; return PASANGAN[n % PASANGAN.length]; };
export const suaraSapaan = (teks) => suaraPasangan(teks)[0];
