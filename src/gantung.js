// Penutup menggantung: tiap malam meninggalkan satu pertanyaan, dan paginya dijawab. Pertanyaannya mengikuti pilihan pemain hari itu.
// Pengikatnya kertas petunjuk dari penghuni lama kamar nomor tiga: satu kalimat untuk tiap hari. Yang dipilih disimpan di s.cerita.gantung: [hari, nomor].
import { hariMainBerikut } from './hari-main.js';

const layar = (t) => ['layar', t];

/** Satu kalimat petunjuk untuk tiap hari, ditulis penghuni lama kamar nomor tiga. Hari ke-31 kosong. */
export const PETUNJUK = {
  2: 'Urus surat domisili di kantor Layanan warga', 3: 'Cari kerja di warung, tapi jangan jaga parkir', 4: 'Simpan barang peninggalan orang. Nanti berguna', 5: 'Ikut kerja bakti, supaya dikenal warga', 6: 'Hitung upahmu sebelum pulang',
  7: 'Hitung upahmu sebelum pulang, dan bayar sewa sebelum jam delapan malam', 8: 'Dua orang akan menawarimu kerja. Pilih satu', 9: 'Gas akan langka. Datang ke pasar pagi-pagi', 10: 'Dua orang akan menawarimu kerja. Malamnya ada yang mengetuk dan minta uang', 11: 'Hitung kardus bantuannya. Jumlahnya kurang',
  12: 'Jangan percaya agen kerja di halte', 13: 'Naikkan barangmu ke atas lemari. Akan banjir', 14: 'Bantu warga mengisi formulir ganti rugi', 15: 'Bagi upah dengan jujur', 16: 'Bagi upah dengan jujur, dan jangan ikut main judi di ponsel', 17: 'Jangan percaya motor murah tanpa surat',
  18: 'Timbang lagi beras yang kamu beli', 19: 'Timbang lagi beras yang kamu beli. Malamnya, angkat telepon Ibu', 20: 'Penagih itu datang lagi malam ini', 21: 'Cari orang yang hilang', 22: 'Katakan apa yang kamu lihat', 23: 'Akan ada cerita bohong tentangmu', 24: 'Akan ada cerita bohong tentangmu, dan atapmu akan bocor',
  25: 'Ada iuran baru, dan semua wajib bayar. Hati-hati kalau dititipi tas', 26: 'Hati-hati kalau dititipi tas', 27: 'Semua utangmu mulai ditagih', 28: 'Katakan apa yang kamu lihat. Malamnya, ikuti orang yang membawa uang tagihan', 29: 'Warung Bu Tini akan dimintai uang', 30: 'Datang ke rapat warga malam ini', 31: '',
};

const jawab = (id, ...isi) => (g) => isi.includes(g.s.cerita.q?.[id]);
/** hari: [syarat | null, malam, pertanyaan untuk besok, jawaban paginya][]. Dipakai yang pertama syaratnya cocok; yang null kalau tidak ada yang cocok.
 *  Isi kelima true: didahulukan dari yang lain.
 *  Nomornya tersimpan, jadi yang baru ditulis di akhir daftar. */
export const GANTUNG = {
  1: [
    [jawab('kenalan', 'amplop'), [layar('Kamu menyimpan amplop titipan Bang Rompal di bawah bantal. Sebelum tidur, kamu melihat ada tulisan kecil di sudutnya.'), layar('Itu namamu, lengkap. Padahal kamu belum pernah memberi tahu Bang Rompal namamu.')], 'Kenapa namamu sudah tertulis di amplop Bang Rompal?', [['rompal', '(mengambil amplopnya) Enggak kamu buka. Bagus. Isinya daftar warga baru yang nanti Abang tagih.'], ['kamu', 'Ada nama siapa saja di situ, Bang?'], ['rompal', 'Baru satu. Nama kamu. Abang tanya ke Bu Ida.']]],
    [jawab('kenalan', 'piring'), [['tini', '(sebelum menutup warung) Kamu tinggal di kamar nomor tiga, ya? Orang yang dulu tinggal di situ hilang tiba-tiba.'], ['tini', 'Ceritanya besok saja. Sudah malam.']], 'Kenapa penghuni lama kamarmu tiba-tiba hilang?', [['tini', 'Soal penghuni lama kamarmu. Suatu malam dia pergi tanpa pamit. Kopernya dibawa, sandalnya ditinggal.'], ['tini', 'Orangnya perantau juga, seperti kamu. Rajin, dan semua hal dia catat. Sampai sekarang enggak ada yang tahu dia ke mana.']]],
    [null, [['dodi', '(tetanggamu, dari balik tembok) Lu yang baru di kamar tiga? Hati-hati, bro. Penghuni yang dulu hilang tiba-tiba.']], 'Ke mana hilangnya penghuni lama kamarmu?', [['dodi', '(dari balik tembok) Soal penghuni lama itu, gue enggak bercanda. Dia tinggal di sini tiga puluh satu hari, terus hilang. Enggak ada yang tahu ke mana.']]],
  ],
  2: [
    [(g) => g.s.cerita.surat === 'calo', [layar('Kamu melihat lagi surat domisili yang kamu beli dari Mas Cepat. Di bawah namamu ada nama lain yang dihapus kurang bersih.'), layar('Alamat orang itu sama dengan alamatmu: kamar nomor tiga.')], 'Nama siapa yang dihapus dari suratmu?', [layar('Pagi ini kamu melihat suratnya di dekat jendela. Nama yang dihapus itu tidak terbaca lagi. Tapi tanggalnya terbaca: tanggal 31, bertahun-tahun yang lalu.')]],
    [(g) => !!g.s.misi.bukan && g.s.misi.bukan !== 'copet' && !g.s.misi.dodi, [layar('Kamar Dodi gelap dan pintunya terbuka. Dodi tidak ada. Ponselnya bergetar di lantai. Ada pesan: “Jam berapa bisa bayar utang?”')], 'Siapa yang menagih utang ke Dodi malam-malam?', [['tini', 'Dodi pulang subuh tadi, lalu pergi lagi. Ada dua orang yang mencari dia. Nanti sesudah magrib, tanya saya lagi.']]],
    [null, [layar('Seseorang mengetuk kamar Dodi, tetanggamu. Dodi mematikan lampu dan pura-pura tidak ada.'), ['dodi', '(berbisik, dari balik tembok) Kalau ada yang tanya, bilang gue enggak ada.']], 'Kenapa Dodi bersembunyi dari tamunya?', [['dodi', 'Yang semalam itu penagih utang. Gue pinjam uang buat main slot, dan belum bisa bayar. Jangan bilang siapa-siapa, ya.']]],
  ],
  3: [
    [(g) => g.s.cerita.kerja === 'parkir', [layar('Kamu menggantung rompi parkir dari Bang Rompal. Di saku dalamnya ada karcis lama yang penuh tulisan tangan.'), layar('Tulisannya sama dengan tulisan di kertas petunjuk dari penghuni lama kamarmu.')], 'Apakah penghuni lama itu dulu juga kerja jaga parkir?', [['rompal', 'Rompi itu dulu dipakai penghuni lama kamarmu. Orangnya rajin. Terlalu rajin. Semua uang yang Abang terima dia hitung dan dia catat.']]],
    [null, [layar('Malam ini Bang Rompal berjalan di gang dan mencentang nama warga di buku kecilnya, satu tanda untuk tiap pintu.'), layar('Dia berhenti lama di depan pintumu, lalu pergi tanpa mengetuk.')], 'Apa yang ditulis Bang Rompal tentang kamarmu?', [['tini', 'Bang Rompal itu mencatat siapa saja yang bisa dia mintai uang tiap bulan. Namanya uang aman. Kamu belum ditagih karena dia masih mencari tahu uangmu berapa.']]],
  ],
  4: [
    [(g) => ['stnk', 'uang', 'bebas'].includes(g.s.misi.balap), [layar('Kamu sudah di kamar waktu terdengar motor berhenti di mulut gang. Pengendaranya mematikan lampu, dan tidak turun.')], 'Siapa yang mengikutimu pulang dari balapan?', [['yanto', 'Yang semalam di mulut gang itu lawan balapan lu. Dia mau tahu lu tinggal di mana. Hati-hati kalau pulang malam.']]],
    [null, [layar('Ponselmu bergetar. Nomor yang tidak kamu kenal mengirim foto pintu kamarmu. Fotonya baru diambil malam ini.')], 'Siapa yang memotret pintu kamarmu?', [['ida', 'Foto semalam itu saya yang kirim. Kalau kamu enggak bayar sewa, kamarnya saya iklankan. Fotonya sudah siap.']]],
  ],
  5: [
    [(g) => g.s.tanda.nebeng, [layar('Kamu masih tersambung ke wifi warung Bu Tini. Di daftar ponsel yang tersambung ada tiga nama: punyamu, punya Dodi, dan “Kamar Tiga Lama”.')], 'Apakah penghuni lama kamarmu masih ada di dekat sini?', [layar('Pagi ini nama “Kamar Tiga Lama” sudah hilang dari daftar. Bu Tini baru mengganti sandi wifinya semalam. Berarti kemarin ponsel itu masih ada di dekat warung.')]],
    [null, [layar('Mas Yanto duduk sendirian di pangkalan ojol. Dia menulis enam nama di kertas, lalu mencoret satu. Sesudah itu dia melihat ke kamarmu.')], 'Nama siapa yang dicoret Mas Yanto?', [['yanto', 'Itu daftar orang yang upahnya dipotong. Yang gue coret nama gue sendiri, soalnya sudah pasti. Hari ini bayaran. Hitung punya lu baik-baik.']]],
  ],
  6: [
    [(g) => g.s.cerita.upah === 'protes', [layar('Hari ini kamu dan lima orang lain protes soal upah. Malam ini Bang Rompal mendatangi rumah lima orang itu.'), layar('Cuma pintumu yang tidak dia ketuk.')], 'Kenapa Bang Rompal tidak mengetuk pintumu?', [['tini', 'Lima orang itu semalam disuruh minta maaf. Kamu tidak, karena Rompal mau bicara langsung sama kamu. Siap-siap saja.']]],
    [null, [['ida', '(lewat di depan pintu) Jangan lupa, besok malam jam delapan bayar sewa.'], ['ida', 'Tadi ada orang yang mau menyewa kamarmu. Dia berani bayar dua kali lipat.']], 'Siapa yang mau menyewa kamarmu dua kali lipat?', [['ida', 'Yang mau menyewa kamarmu itu Bang Rompal. Buat menyimpan barang, katanya. Saya tolak, selama kamu masih bayar sewa.']]],
  ],
  7: [
    [null, [layar('Dari jendela kamu melihat Bu Tini dan Bang Rompal berdiri berdua di ujung gang. Biasanya mereka tidak pernah mau bicara.'), layar('Mereka menyebut namamu, lalu sama-sama melihat ke arahmu.')], 'Apa yang dibicarakan Bu Tini dan Bang Rompal soal kamu?', [['tini', 'Semalam Rompal bilang mau mengajak kamu kerja. Saya bilang, saya juga mau. Datang saja ke warung tanggal 10, dan pilih sendiri.']]],
  ],
  8: [
    [jawab('tawaran', 'amplop'), [layar('Kamu memeriksa amplop-amplop Bang Rompal yang harus kamu antar. Satu amplop terbuka sedikit. Isinya bukan uang.'), layar('Isinya foto dapur rumah orang.')], 'Untuk apa Bang Rompal mengirim foto dapur orang?', [['rompal', 'Foto itu buat orang yang belum bayar utang. Biar dia tahu Abang pernah masuk ke rumahnya. Biasanya besoknya langsung bayar.']]],
    [jawab('tawaran', 'katering'), [layar('Pesanan nasi kotak cuma dua puluh. Tapi Bu Tini menyiapkan satu kotak lagi, dan menulis “kamar 3” di tutupnya.'), layar('Kamu sudah makan. Kotak itu bukan untukmu.')], 'Untuk siapa nasi kotak “kamar 3” itu?', [['tini', 'Oh, kotak itu. Dulu penghuni lama kamarmu selalu lupa makan, jadi saya sisihkan satu. Sudah bertahun-tahun, tangan saya masih kebiasaan.']]],
    [null, [layar('Malam ini banyak dapur di gang yang gelap. Beberapa tetangga memasak pakai kayu bakar di luar rumah.')], 'Kenapa warga satu gang memasak pakai kayu bakar?', [['sum', 'Gas di gang ini habis semua. Kata toko kosong, tapi kemarin saya lihat truk gasnya datang.']]],
  ],
  9: [
    [jawab('gas', 'borong'), [layar('Kamu lewat di depan dapur Mbak Sum. Di dindingnya tertulis namamu, dan harga gas yang kamu jual ke dia.')], 'Untuk apa Mbak Sum mencatat namamu di dinding?', [['sum', 'Saya tulis supaya ingat siapa yang jual gas dua kali harga waktu orang lagi susah. Tenang, saya enggak marah. Cuma ingat.']]],
    [null, [layar('Bang Rompal mengetuk pintu rumah seberang tiga kali. Pemiliknya keluar dan memberi dia uang, tanpa bicara.')], 'Kenapa warga memberi uang ke Bang Rompal?', [['tini', 'Itu uang aman. Tiap tanggal 10 dan 20, Rompal minta uang ke semua rumah supaya rumahnya “tidak diganggu”. Yang mengganggu ya dia sendiri. Malam ini giliranmu.']]],
  ],
  10: [
    [jawab('aman', 'tolak'), [layar('Sebelum pergi, Bang Rompal menulis sesuatu di sebelah namamu. Kamu sempat membacanya: “Kamar 3. Menolak lagi.”'), layar('Padahal baru kali ini kamu menolak dia.')], 'Siapa penghuni kamar 3 yang dulu juga menolak bayar?', [['tini', 'Yang dulu menolak bayar itu penghuni lama kamarmu. Dia satu-satunya orang yang berani, sebelum kamu.']]],
    [jawab('aman', 'perantara'), [layar('Kamu menghitung uang yang kamu kumpulkan untuk Bang Rompal. Di uang lima ribu dari Mbak Sum ada tulisan kecil: “Tolong kami.”')], 'Siapa yang menulis “Tolong kami” di uang itu?', [['sum', 'Saya yang menulis. Saya kira uangnya sampai ke polisi, atau ke siapa saja yang mau menolong. Ternyata sampainya ke kamu.']]],
    [null, [layar('Kamu teringat buku kecil Bang Rompal. Kamar nomor tiga punya dua tanda lunas. Padahal kamu baru bayar sekali.')], 'Siapa yang dulu membayar uang aman untuk kamar 3?', [['tini', 'Tanda lunas yang satunya punya penghuni lama kamarmu. Dia bayar terus. Lalu suatu hari dia berhenti bayar, dan mulai mencatat semua perbuatan Rompal.']]],
    [jawab('tawaran', 'amplop'), [layar('Kamu memeriksa amplop-amplop Bang Rompal yang harus kamu antar. Satu amplop terbuka sedikit. Isinya bukan uang.'), layar('Isinya foto dapur rumah orang.')], 'Untuk apa Bang Rompal mengirim foto dapur orang?', [['rompal', 'Foto itu buat orang yang belum bayar utang. Biar dia tahu Abang pernah masuk ke rumahnya. Biasanya besoknya langsung bayar.']]],
    [jawab('tawaran', 'katering'), [layar('Pesanan nasi kotak cuma dua puluh. Tapi Bu Tini menyiapkan satu kotak lagi, dan menulis “kamar 3” di tutupnya.'), layar('Kamu sudah makan. Kotak itu bukan untukmu.')], 'Untuk siapa nasi kotak “kamar 3” itu?', [['tini', 'Oh, kotak itu. Dulu penghuni lama kamarmu selalu lupa makan, jadi saya sisihkan satu. Sudah bertahun-tahun, tangan saya masih kebiasaan.']]],
  ],
  11: [
    [jawab('bansos', 'jual'), [layar('Kamu menemukan kertas nama dari kardus bantuan yang kamu jual. Tulisannya: “Untuk Kakek Darmo.”'), layar('Di luar, Kakek Darmo masih duduk menunggu truk bantuan yang berikutnya.')], 'Sampai kapan Kakek Darmo menunggu bantuannya?', [['kakek', 'Semalam saya tunggu sampai jam sebelas. Truknya enggak datang lagi. Enggak apa-apa. Mungkin jatah saya terselip.']]],
    [null, [layar('Mbak Sum bercerita keponakannya mau kerja di luar negeri. Besok dia bertemu seorang agen di halte.'), ['sum', 'Agennya baik sekali. Paspornya malah dia yang simpan.']], 'Bisakah agen kerja itu dipercaya?', [['sum', 'Keponakan saya sudah siap berangkat. Tapi alamat kantor agennya enggak bisa saya temukan. Kamu yang sekolah, tolong lihat, ya.']]],
  ],
  12: [
    [jawab('agen', 'antar'), [layar('Kamu menerima foto dari nomor luar negeri. Gambarnya kamar sempit dengan delapan kasur. Beberapa detik kemudian fotonya dihapus.')], 'Apa yang terjadi pada keponakan Mbak Sum?', [layar('Subuh tadi keponakan Mbak Sum mengirim pesan: “Bilang ke Bude, saya baik.” Tapi dia salah menulis nama Mbak Sum. Sepertinya pesan itu ditulis orang lain.')]],
    [null, [layar('Hujan deras sejak magrib. Kakek Darmo mengetuk pintumu.'), ['kakek', 'Taruh kopermu di atas lemari. Malam ini banjir. Dulu saya juga bilang begini ke penghuni lama kamarmu.']], 'Benarkah malam ini akan banjir?', [['kakek', '(kakinya terendam air) Tuh, kan. Kalau lutut saya sakit, pasti banjir.']]],
  ],
  13: [
    [jawab('banjir', 'bantu'), [['kakek', 'Dulu waktu banjir, penghuni lama kamarmu juga menggendong saya. Kopernya sama dengan kopermu.'], layar('Kamu melihat kopermu. Itu koper Bapak.')], 'Kenapa koper Bapak sama dengan koper penghuni lama?', [['kakek', 'Koper seperti itu saya cuma pernah lihat dua kali. Punya dia, dan punya kamu. Bekas stiker di tutupnya juga sama.']]],
    [null, [layar('Air sudah surut. Cat dinding kamarmu mengelupas, dan di baliknya ada tulisan tangan.'), layar('Tulisannya sama dengan tulisan di kertas petunjuk. Tapi masih tertutup cat.')], 'Apa yang ditulis penghuni lama di dinding kamarmu?', [layar('Kamu mengerok catnya pakai sendok. Tulisannya: “Bang Rompal menagih utang yang sama dua kali. Hitung sendiri utangmu.”')]],
    [jawab('bansos', 'jual'), [layar('Kamu menemukan kertas nama dari kardus bantuan yang kamu jual. Tulisannya: “Untuk Kakek Darmo.”'), layar('Di luar, Kakek Darmo masih duduk menunggu truk bantuan yang berikutnya.')], 'Sampai kapan Kakek Darmo menunggu bantuannya?', [['kakek', 'Semalam saya tunggu sampai jam sebelas. Truknya enggak datang lagi. Enggak apa-apa. Mungkin jatah saya terselip.']]],
  ],
  14: [
    [jawab('dana', 'pungut'), [['yanto', 'Besok gue mau ke Layanan warga. Gue mau tanya, benar enggak formulir banjir itu harus bayar.'], layar('Kamu yang memungut biaya itu. Sebenarnya formulirnya gratis.')], 'Apakah Mas Yanto akan tahu kamu memungut biaya?', [['yanto', 'Kantornya tutup hari ini. Untung lu. (menatapmu) Gue sudah tahu formulirnya gratis.']]],
    [null, [layar('Mandor Gino dari pasar datang ke gang sambil membawa amplop tebal. Dia bertanya di mana kamarmu.')], 'Untuk apa Mandor Gino mencarimu?', [['gino', 'Semalam saya cari kamu. Ada borongan bongkar tiga truk di pasar, mulai siang ini. Saya butuh orang yang bisa membagi upah.']]],
  ],
  15: [
    [jawab('borongan', 'sunat'), [layar('Ada kertas di bawah pintumu. Isinya lima cap jempol, dari lima kuli yang upahnya kamu potong.')], 'Apa maksud lima cap jempol itu?', [['dodi', 'Cap jempol itu tanda terima upah. Yang kami terima segitu, bukan yang lu janjikan. Kami mau lu ingat.']]],
    [null, [layar('Dari kamar Dodi terdengar musik permainan slot. Lalu Dodi menelepon seseorang.'), ['dodi', '(dari balik tembok) Cincinnya emas asli. Bisa dibayar malam ini?']], 'Cincin siapa yang mau dijual Dodi?', [layar('Pagi ini Dodi keluar kamar dengan mata merah. Waktu kamu bertanya soal cincin, dia menjawab terlalu cepat.'), ['dodi', 'Cincin? Bukan punya siapa-siapa. Lu salah dengar.']]],
  ],
  16: [
    [jawab('slot', 'main'), [layar('Aplikasi slot yang kamu mainkan tadi mengirim pesan: “Ada bonus untukmu. Berlaku malam ini saja.”'), layar('Kamu mematikan ponsel. Lima menit kemudian kamu menyalakannya lagi.')], 'Apakah kamu akan main slot lagi?', [layar('Kamu ketiduran sambil memegang ponsel. Aplikasi slotnya terbuka. Untungnya, uangmu belum kamu pasang.')]],
    [null, [layar('Dua orang mendorong motor lewat gang, tengah malam. Mesinnya mati dan pelat nomornya tidak ada.')], 'Motor siapa yang didorong lewat gang tadi malam?', [layar('Pagi ini seorang anak berangkat sekolah jalan kaki sambil membawa helm. Motor bapaknya hilang semalam.')]],
    [jawab('borongan', 'sunat'), [layar('Ada kertas di bawah pintumu. Isinya lima cap jempol, dari lima kuli yang upahnya kamu potong.')], 'Apa maksud lima cap jempol itu?', [['dodi', 'Cap jempol itu tanda terima upah. Yang kami terima segitu, bukan yang lu janjikan. Kami mau lu ingat.']]],
  ],
  17: [
    [jawab('motor', 'jual'), [layar('Kamu mendengar anak tetangga bertanya kapan motor mereka kembali. Bapaknya menjawab: “Sebentar lagi.”'), layar('Kamu tahu motor itu sudah kamu bantu jual.')], 'Apakah mereka akan tahu siapa yang menjual motornya?', [layar('Pagi ini ada selebaran di tiang listrik: “Dicari, penjual motor curian.” Ciri-cirinya baru sedikit yang cocok denganmu.')]],
    [null, [layar('Bu Tini membeli sekilo beras di pasar, lalu menimbangnya lagi di warung. Beratnya cuma sembilan ons.')], 'Siapa yang mengurangi timbangan di pasar?', [['tini', 'Sudah saya tanya-tanya. Yang timbangannya dikurangi itu kios Bang Udin. Hari ini saya ke pasar. Kamu ikut, ya.']]],
  ],
  18: [
    [jawab('timbangan', 'bareng'), [layar('Buku belanja warga digantung di warung Bu Tini. Malam ini satu halamannya disobek orang.')], 'Siapa yang menyobek buku belanja warga?', [['tini', 'Yang disobek halaman nama toko grosirnya. Pasti orang yang rugi kalau kita belanja murah. Kalau bukan Udin, ya Rompal.']]],
    [null, [layar('Ponselmu menunjukkan tiga panggilan tak terjawab dari Ibu. Biasanya Ibu cuma menelepon sekali.')], 'Kenapa Ibu menelepon sampai tiga kali?', [layar('Pagi ini kamu menelepon balik, tapi tidak diangkat. Lalu ada pesan dari Ibu: “Nanti malam Ibu telepon, Nak. Ada yang mau Ibu bicarakan.”')]],
  ],
  19: [
    [jawab('kampung', 'belum'), [layar('Adikmu, Sari, mengirim pesan: “Kak, Ibu melarang aku cerita. Tapi sebenarnya Ibu sakit.”')], 'Seberapa parah sakitnya Ibu?', [layar('Pesan dari Sari sudah dihapus. Kamu bertanya lagi, dan dia cuma membalas: “Kata Ibu, Kakak jangan khawatir.”')]],
    [null, [layar('Di kalender warung Bu Tini, tanggal besok dilingkari dengan spidol merah. Bu Tini bilang bukan dia yang melingkari.')], 'Siapa yang melingkari tanggal 20 di kalender Bu Tini?', [['tini', 'Rompal yang melingkari kalender saya. Tanggal 20 dia menagih uang aman lagi. Dia mau saya ingat tiap kali melihat kalender.']]],
    [jawab('timbangan', 'bareng'), [layar('Buku belanja warga digantung di warung Bu Tini. Malam ini satu halamannya disobek orang.')], 'Siapa yang menyobek buku belanja warga?', [['tini', 'Yang disobek halaman nama toko grosirnya. Pasti orang yang rugi kalau kita belanja murah. Kalau bukan Udin, ya Rompal.']]],
    [(g) => !!g.s.misi?.kebakaran && g.s.cerita.q?.kampung !== 'belum', [layar('Dari jendela kamu masih mencium bau asap. Di gang, orang-orang bertanya satu sama lain dari mana asal apinya.')], 'Dari mana asal api di rumah Bu Wati?', [['rt', 'Pemadam menemukan colokan yang meleleh di rumah Bu Wati. Empat alat listrik dipasang di satu colokan.'], ['rt', 'Kabel di gang ini memang sudah tua. Tiga kali saya minta diganti, dan belum pernah ada yang datang.']], true],
  ],
  20: [
    [null, [layar('Dodi berdiri di depan pintumu sambil membawa tas. Dia mau mengetuk, tapi tidak jadi.'), layar('Dodi lalu berjalan ke arah jalan raya, bukan ke kamarnya.')], 'Mau ke mana Dodi malam-malam membawa tas?', [layar('Pagi ini kamar Dodi sepi. Dodi tidak pulang semalaman.')]],
  ],
  21: [
    [jawab('dodi', 'biar'), [layar('Dodi belum pulang. Tapi jam sebelas malam lampu kamarnya menyala, lalu mati lagi.')], 'Siapa yang masuk ke kamar Dodi?', [layar('Laci kamar Dodi sudah kosong. Penagih utangnya masuk semalam, dan mengambil semua yang bisa dijual.')]],
    [null, [['yanto', 'Tadi ada mobil mewah ngebut di Jalan Raya. Hampir kena gue. Besok pagi gue harus lewat situ lagi.']], 'Apakah Mas Yanto akan selamat besok pagi?', [['yanto', '(menyalakan motor) Gue berangkat narik dulu. Doakan enggak ketemu mobil yang kemarin.']]],
  ],
  22: [
    [jawab('saksi', 'bayaran'), [layar('Kamu membuka amplop dari sopir mobil yang kamu bela. Selain uang, ada kartu nama dengan logo bibir tersenyum.'), layar('Itu logo Senyum Rakyat, perusahaan pinjaman yang menagih warga gang.')], 'Siapa pemilik mobil yang kamu bela?', [layar('Di balik kartunya ada tulisan: “Terima kasih sudah membantu. Kami akan menghubungi Anda lagi.” Pemilik mobil itu ternyata orang penting di Senyum Rakyat.')]],
    [null, [layar('Bang Rompal duduk di warung sampai malam, bercerita ke beberapa warga. Waktu kamu lewat, semuanya langsung diam.')], 'Apa yang diceritakan Bang Rompal tentangmu?', [layar('Pagi ini beberapa tetangga tidak membalas sapaanmu. Bang Rompal bilang ke mereka kamu mencatat utang tetangga untuk dilaporkan.')]],
  ],
  23: [
    [jawab('adu', 'fitnah'), [layar('Mas Yanto membaca pesan di grup warga. Isinya tuduhan yang kamu sebarkan tentang dia. Dia mematikan lampu pangkalan dan pulang.')], 'Apakah Mas Yanto tahu kamu yang memfitnahnya?', [['yanto', '(tidak mau melihatmu) Katanya yang menuduh gue itu orang yang sering pinjam motor gue. Yang pinjam motor gue cuma sedikit.']]],
    [null, [layar('Air menetes dari langit-langit kamarmu, tepat ke dahimu. Noda basah di atas makin lebar.')], 'Berapa lama lagi atapmu bertahan?', [layar('Pagi ini noda di langit-langit sudah sebesar piring. Kalau malam ini hujan, atapnya bisa jebol.')]],
  ],
  24: [
    [jawab('atap', 'pinjol'), [layar('Sesudah kamu meminjam uang, SenyumCash mengirim pesan ke semua kontak di ponselmu. Ke Ibu, ke Sari, dan ke kontak bernama “Kamar 3”.'), layar('Kamu tidak pernah menyimpan kontak “Kamar 3”.')], 'Siapa pemilik nomor “Kamar 3” di ponselmu?', [layar('Kamu menelepon nomor “Kamar 3”. Seseorang mengangkatnya, tapi tidak mau menyebut nama. Dia cuma bilang: “Hari kedua puluh lima.” Lalu teleponnya ditutup.')]],
    [null, [layar('Seorang petugas menempel pengumuman di mulut gang malam-malam. Kamu cuma sempat membaca satu kata: “WAJIB”.')], 'Apa yang diwajibkan pengumuman itu?', [layar('Pagi ini kamu membaca pengumumannya sampai selesai. Semua warga harus membayar Iuran Sehat. Yang terlambat kena denda.')]],
    [jawab('adu', 'fitnah'), [layar('Mas Yanto membaca pesan di grup warga. Isinya tuduhan yang kamu sebarkan tentang dia. Dia mematikan lampu pangkalan dan pulang.')], 'Apakah Mas Yanto tahu kamu yang memfitnahnya?', [['yanto', '(tidak mau melihatmu) Katanya yang menuduh gue itu orang yang sering pinjam motor gue. Yang pinjam motor gue cuma sedikit.']]],
  ],
  25: [
    [null, [layar('Seseorang berhenti di depan pintumu. Kamu mengenali suaranya.'), ['rompal', 'Tanggal 31 Abang datang lagi, ya. Semua utang di gang ini harus lunas.']], 'Apa yang akan dilakukan Bang Rompal tanggal 31?', [layar('Pagi ini di tiap pintu ada angka dari kapur: jumlah barang yang akan diambil Bang Rompal tanggal 31 kalau utangnya belum lunas. Di pintumu belum ada angkanya.')]],
    [jawab('tas', 'foto'), [layar('Kamu melihat lagi foto isi tas Bang Rompal. Isinya kuitansi kosong yang sudah ditandatangani warga.'), layar('Salah satu tulisannya sama dengan tulisan di kertas petunjuk. Itu tulisan penghuni lama kamarmu.')], 'Kenapa penghuni lama ikut menandatangani kuitansi itu?', [layar('Kamu memperbesar fotonya. Di pojok kuitansi itu penghuni lama menulis kecil: “Saya ikut tanda tangan supaya dipercaya Rompal. Salinannya saya simpan.”')]],
    [jawab('tas', 'simpan'), [layar('Kamu tidak membuka tas titipan Bang Rompal. Tapi ada kertas yang keluar dari ritsletingnya: kuitansi bertanda tangan Bu Tini. Jumlah uangnya masih kosong.')], 'Untuk apa Bang Rompal menyimpan kuitansi kosong?', [layar('Sekarang kamu paham. Bang Rompal bisa mengisi sendiri jumlah uang di kuitansi itu, lalu menagih Bu Tini sebanyak yang dia mau.')]],
  ],
  26: [
    [jawab('tas', 'foto'), [layar('Kamu melihat lagi foto isi tas Bang Rompal. Isinya kuitansi kosong yang sudah ditandatangani warga.'), layar('Salah satu tulisannya sama dengan tulisan di kertas petunjuk. Itu tulisan penghuni lama kamarmu.')], 'Kenapa penghuni lama ikut menandatangani kuitansi itu?', [layar('Kamu memperbesar fotonya. Di pojok kuitansi itu penghuni lama menulis kecil: “Saya ikut tanda tangan supaya dipercaya Rompal. Salinannya saya simpan.”')]],
    [jawab('tas', 'simpan'), [layar('Kamu tidak membuka tas titipan Bang Rompal. Tapi ada kertas yang keluar dari ritsletingnya: kuitansi bertanda tangan Bu Tini. Jumlah uangnya masih kosong.')], 'Untuk apa Bang Rompal menyimpan kuitansi kosong?', [layar('Sekarang kamu paham. Bang Rompal bisa mengisi sendiri jumlah uang di kuitansi itu, lalu menagih Bu Tini sebanyak yang dia mau.')]],
    [null, [layar('Seseorang berhenti di depan pintumu. Kamu mengenali suaranya.'), ['rompal', 'Tanggal 31 Abang datang lagi, ya. Semua utang di gang ini harus lunas.']], 'Apa yang akan dilakukan Bang Rompal tanggal 31?', [layar('Pagi ini di tiap pintu ada angka dari kapur: jumlah barang yang akan diambil Bang Rompal tanggal 31 kalau utangnya belum lunas. Di pintumu belum ada angkanya.')]],
  ],
  27: [
    [null, [layar('Tukang parkir di depan ruko belum pulang. Dia memegang kantong uang, dan terus melihat jam.'), ['tini', 'Itu uang yang ditagih Rompal dari satu gang. Tiap malam jam sebelas dia ambil.']], 'Dibawa ke mana uang yang ditagih dari warga?', [layar('Kamu bertanya ke tukang parkir ke mana uang itu dibawa. Dia takut menjawab. Dia cuma bilang: “Lihat sendiri saja, nanti malam jam sebelas.”')]],
  ],
  28: [
    [jawab('setoran', 'telusuri'), [layar('Kamu melihat foto-foto buku Bang Rompal. Di halaman terakhir ada gambar denah gang. Warung Bu Tini diberi tanda silang.')], 'Kenapa warung Bu Tini diberi tanda silang?', [layar('Kamu memperbesar foto denahnya. Di sebelah tanda silang itu ada tanggal hari ini. Berarti Bang Rompal akan mendatangi warung Bu Tini hari ini.')]],
    [jawab('setoran', 'kumpul'), [layar('Bang Rompal memberimu daftar orang yang harus kamu tagih besok. Nama pertamanya diganti gambar gelas teh.')], 'Siapa orang pertama yang harus kamu tagih?', [layar('Gelas teh itu berarti Bu Tini. Orang pertama yang memberimu minum di gang ini, dan orang pertama yang harus kamu tagih.')]],
    [null, [layar('Warung Bu Tini sudah tutup, tapi masih ada orang di dalam. Kamu mendengar suara Bang Rompal, dan suara Bu Tini yang ketakutan.')], 'Apa yang diminta Bang Rompal dari Bu Tini?', [layar('Pagi ini Bu Tini memindahkan semua stoples ke tempat yang aman. Bang Rompal minta uang kebersihan, dan hari ini dia datang mengambilnya.')]],
  ],
  29: [
    [jawab('jatah', 'warga'), [layar('Kamu menyusun kuitansi warga menurut tanggal. Hampir semuanya ada. Yang hilang satu: kuitansi tanggal 31, dari malam penghuni lama menghilang.')], 'Siapa yang menyimpan kuitansi yang hilang itu?', [['kakek', 'Kuitansi tanggal 31 itu? Penghuni lama kamarmu menitipkannya ke saya. Dia minta saya simpan baik-baik.']]],
    [null, [layar('Ucup melihat Bang Rompal mengukur lebar gang dengan langkah kaki.'), ['ucup', 'Dia bilang gerobak besar harus bisa masuk sampai ujung gang.']], 'Untuk apa Bang Rompal membawa gerobak besar?', [['ucup', 'Aku sudah tanya, gerobaknya buat apa. Katanya buat mengangkut barang orang yang belum bayar utang. Besok malam.']]],
  ],
  30: [
    [null, [layar('Kamu membaca lagi kertas petunjuk dari penghuni lama. Petunjuk untuk hari ke-31 kosong. Tapi di baliknya ada tulisan tipis.'), layar('“Kalau stiker di kopermu sudah dikerok, berarti kamu anakku.”'), layar('Kamu membuka koper Bapak. Stikernya memang sudah dikerok, dan di sebelahnya ada tulisan tangan yang sama.'), layar('Penghuni lama kamarmu, orang yang menulis semua petunjuk itu, adalah Bapakmu.')], 'Apa yang dilakukan Bapak pada malam tanggal 31?', [['kakek', 'Malam tanggal 31 itu Bapakmu berdiri sendirian di mulut gang. Semua orang mengunci pintu. Sesudah malam itu dia tidak pernah terlihat lagi di sini.']]],
  ],
};
const cocok = (g) => { const l = GANTUNG[g.s.hari]; if (!l) return null; const utama = l.findIndex(([syarat, , , , dulu]) => dulu && syarat(g)); if (utama >= 0) return utama; const i = l.findIndex(([syarat]) => syarat?.(g)), umum = l.findIndex(([syarat]) => !syarat); return i >= 0 ? i : umum < 0 ? null : umum; };
const kertas = (h) => { const n = hariMainBerikut(h), kapan = n === h + 1 ? 'besok' : `hari ke-${n}`; return h === 1 ? [layar('Di celah dinding kamarmu terselip selembar kertas tua. Isinya petunjuk untuk tiap hari, dari hari ke-1 sampai hari ke-31, ditulis tangan oleh penghuni lama.'), layar('Petunjuk hari ke-1 sudah dicoret. Bukan kamu yang mencoretnya.'), layar(`Petunjuk untuk besok: “${PETUNJUK[2]}.”`)] : h < 30 ? [layar(`Kamu membaca kertas dari penghuni lama. Petunjuk untuk ${kapan}: “${PETUNJUK[n]}.”`)] : []; };
/** Adegan terakhir sebelum tidur, sekaligus mencatat pertanyaan mana yang harus dijawab besok. */
export function malamGantung(g) { const i = cocok(g); if (i === null) return []; const h = g.s.hari; g.s.cerita.gantung = [h, i]; return [...GANTUNG[h][i][1], ...kertas(h)]; }
/** Hari berakhir tanpa adegan tidur, misalnya di kantor polisi: pertanyaannya tetap ada. Hari yang dilewati tidak bertanya apa-apa. */
export function siapkanGantung(g) { if (!g.melompat && g.s.cerita.gantung?.[0] !== g.s.hari) { const i = cocok(g); g.s.cerita.gantung = i === null ? null : [g.s.hari, i]; } }
/** Untuk layar akhir hari: { hari, petunjuk, tanya } atau null. hari: hari main berikutnya, yang petunjuknya dibaca. Pertanyaannya sendiri dijawab besok paginya. */
export function tanyaBesok(g) { const [h, i] = g.s.cerita.gantung ?? [], n = hariMainBerikut(g.s.hari); return h === g.s.hari && GANTUNG[h]?.[i] ? { hari: n, petunjuk: PETUNJUK[n], tanya: GANTUNG[h][i][2] } : null; }
/** Paginya: jawaban dari pertanyaan semalam. */
export function pagiGantung(g) { const [h, i] = g.s.cerita.gantung ?? []; return h === g.s.hari - 1 && GANTUNG[h]?.[i] ? GANTUNG[h][i][3] : []; }
