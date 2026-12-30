// Omelan orang yang dibonceng dan yang seangkot atau sebis. Tiap kalimat punya rekaman, jadi mengubah kalimatnya berarti merekam ulang.
/** Suara penumpang tanpa nama di angkot, bis, dan penelepon radio: l laki-laki, p perempuan; makin besar angkanya makin tua, kecuali 1 dan 2. */
export const SUARA_NAIK = ['naik-l1', 'naik-l2', 'naik-l3', 'naik-p1', 'naik-p2', 'naik-p3'];

/**
 * Omelan penumpang pemain, menurut kejadiannya. Dipakai di motor, mobil, dan becak, jadi kendaraannya tidak disebut.
 * lubang, tembok: guncangan; rem: berhenti mendadak; ngebut; diam: lama tidak jalan; telat: lewat batas waktu; lawan: melawan arus; kasar: diucapkan waktu turun
 */
export const OMELAN = {
  wati: {
    lubang: ['Aduh! Pinggang saya, Mas!', 'Lubang segede itu masa tidak kelihatan?', 'Pelan sedikit kenapa, sih! Belanjaan saya loncat semua!'],
    tembok: ['Mas! Itu tembok, bukan jalan!', 'Astagfirullah! Mas ini punya SIM, tidak?'],
    rem: ['Eh, eh! Ngeremnya jangan mendadak begitu!', 'Aduh, jantung saya hampir ketinggalan di belakang!'],
    ngebut: ['Pelan-pelan, Mas! Saya masih mau lihat cucu saya nikah!', 'Mas, ini mengantar orang apa balapan? Pelan sedikit!'],
    diam: ['Loh, kok berhenti? Saya buru-buru, Mas.', 'Mas, ini kita nunggu siapa, ya?'],
    telat: ['Lama sekali, sih, Mas. Tadi mending saya jalan kaki.'], lawan: ['Mas, ini lawan arah! Saya tidak mau masuk berita!'],
    kasar: ['Mas, bawanya kasar sekali. Saya hampir jatuh.'],
  },
  sinta: {
    lubang: ['Aduh! Mas, lubangnya jangan dikoleksi semua, dong.', 'Mas, itu lubang ketiga hari ini. Sama ojek yang tadi pagi.', 'Aw! Laptop saya, Mas!'],
    tembok: ['Mas! Lihat depan, Mas! Depan!', 'Ya ampun, Mas. Temboknya diam saja, loh, dari tadi.'],
    rem: ['Mas, kalau mau ngerem bilang-bilang, dong!', 'Aduh! Kepala saya sampai duluan, Mas!'],
    ngebut: ['Mas, saya memang telat, tapi masih mau hidup.', 'Kecepatan, Mas! Rambut saya sudah ke mana-mana!'],
    diam: ['Mas, kok diam? Aplikasinya bilang jalan terus.', 'Halo, Mas? Ini masih narik, kan?'],
    telat: ['Mas, saya sudah telat. Nanti alasan saya ke bos apa, coba?'], lawan: ['Mas, kita melawan arah. Semua orang melotot ke saya!'],
    kasar: ['Mas, bawanya kasar banget. Tangan saya masih gemetar, nih.'],
  },
  slamet: {
    lubang: ['Aduh, Nak. Tulang saya sudah tua, jangan diguncang.', 'Pelan, Nak. Lubang itu lebih tua dari kamu.', 'Hati-hati, Nak. Gigi palsu saya hampir lepas.'],
    tembok: ['Astaga, Nak! Itu tembok orang!', 'Dulu saya nyetir tiga puluh tahun, tidak pernah cium tembok.'],
    rem: ['Waduh! Remnya jangan dikagetkan begitu, Nak.', 'Sabar, Nak. Ngerem itu dari jauh, bukan pas sudah dekat.'],
    ngebut: ['Jangan ngebut, Nak. Kuburan itu tidak pernah penuh.', 'Buru-buru mau ke mana, sih? Saya saja santai.'],
    diam: ['Kok berhenti, Nak? Mesinnya capek, atau kamunya?', 'Kalau mau istirahat, bilang saja. Saya temani.'],
    telat: ['Nak, ini lewat mana? Dulu dari sini cuma sebentar.'], lawan: ['Nak, orang-orang kok arahnya ke sini semua? Kita yang salah, itu.'],
    kasar: ['Nak, bawanya jangan kasar begitu. Saya hampir jatuh tadi.'],
  },
  raka: {
    lubang: ['Aduh, Bang! Pantat saya mati rasa!', 'Bang, jalanan Jakarta memang begini semua, ya?', 'Awas, Bang! Yah, sudah kena.'],
    tembok: ['Bang! Tembok, Bang! Tembok!', 'Bang, saya baru sampai Jakarta. Jangan sampai pulang pakai ambulans.'],
    rem: ['Woi, Bang! Kaget saya!', 'Bang, saya hampir terbang ke depan, Bang!'],
    ngebut: ['Bang, pelan, Bang! Saya belum sempat pamit ke Ibu!', 'Kencang banget, Bang! Saya sudah baca doa dua kali, nih!'],
    diam: ['Bang, ini sudah sampai, atau mogok?', 'Kok berhenti, Bang? Saya jadi deg-degan.'],
    telat: ['Bang, masih jauh, ya? Saya sudah ditelepon terus, nih.'], lawan: ['Bang, itu motornya kok pada ke arah kita semua?'],
    kasar: ['Bang, bawanya serem banget. Kaki saya masih lemas.'],
  },
};
/** Minta turun, sesudah tujuannya kelihatan. */
export const KIRI = { wati: ['Depan situ ya, Mas. Kiri.', 'Stop di situ saja. Jangan sampai kelewatan, ya!'], sinta: ['Kiri, Mas. Yang ada lingkarannya.', 'Depan situ, Mas. Pelan-pelan saja.'], slamet: ['Kiri depan, Nak. Saya jalan sedikit tidak apa-apa.', 'Nah, itu tempatnya. Berhenti di situ, Nak.'], raka: ['Situ, Bang! Situ! Kiri, Bang!', 'Kayaknya itu tempatnya, Bang. Semoga benar.'] };

// Di dalam angkot dan bis: satu orang mengomel, yang lain menyahut. Tiap baris: [siapa, kalimat, suaranya kalau bukan suara siapa].
/** Omelan di angkot. jalan: bergiliran; rem dan macet: waktu itu terjadi. */
export const DI_ANGKOT = {
  jalan: [
    [['sopirangkot', 'Geser sedikit, Bu! Masih muat satu lagi!'], ['warga', 'Muat dari mana, Bang? Ini paha saya sudah di paha orang!', 'naik-p1'], ['sopirangkot', 'Penuh itu kalau sudah ada yang duduk di atap, Bu.']],
    [['warga', 'Dulu naik angkot masih dua ribu. Sekarang dua ribu cuma cukup buat parkir.', 'naik-l3'], ['warga', 'Gajinya yang masih kayak dulu, Pak.', 'naik-p2']],
    [['warga', 'Bang, jangan ngetem terus! Saya sudah telat, nih!', 'naik-p2'], ['sopirangkot', 'Setoran saya seratus dua puluh ribu sehari, Mbak. Hari ini baru dapat empat puluh.']],
    [['warga', 'Itu siapa yang bawa ayam? Ayamnya melihat saya terus.', 'naik-l2'], ['warga', 'Ayam saya itu. Jangan dilihat balik, nanti dia tersinggung.', 'naik-p3']],
    [['sopirangkot', 'Sekarang orang naik ojek semua. Pesan dari ponsel, saya yang disalip.'], ['warga', 'Ya makanya, Bang, jalannya jangan sambil tidur.', 'naik-l1']],
    [['warga', 'Mas, kalau mau turun bilang kiri. Yang keras. Sopirnya sedang menelepon istrinya.', 'naik-p1'], ['sopirangkot', 'Bukan istri, Bu. Yang nagih cicilan.']],
    [['warga', 'Bang, musiknya kecilkan sedikit. Kepala saya ikut goyang.', 'naik-p3'], ['sopirangkot', 'Kalau dikecilkan, nanti suara mesinnya kedengaran, Bu. Lebih seram.']],
    [['warga', 'Panas banget ini angkot. Jendelanya tidak bisa dibuka, ya?', 'naik-l1'], ['sopirangkot', 'Bisa, Pak. Nutupnya lagi yang tidak bisa.']],
    [['warga', 'Mbak, tasnya jangan di muka saya, dong.', 'naik-l2'], ['warga', 'Mukanya yang jangan di tas saya, Mas.', 'naik-p2']],
  ],
  rem: [
    [['sopirangkot', 'Woi, motor! Main potong saja! Punya nyawa berapa?'], ['warga', 'Bang, kita yang di belakang juga cuma punya satu!', 'naik-p1']],
    [['warga', 'Aduh! Ngeremnya pelan-pelan, Bang! Ini orang semua, bukan karung!', 'naik-p3'], ['sopirangkot', 'Maaf, Bu! Remnya memang cuma punya dua pilihan!']],
    [['warga', 'Bang, kaki saya keinjak, Bang!', 'naik-l2'], ['warga', 'Maaf, Mas. Saya kira tadi lantai.', 'naik-l1']],
  ],
  macet: [
    [['warga', 'Macet lagi, macet lagi. Dari zaman saya bujangan juga macet di sini.', 'naik-l3'], ['sopirangkot', 'Sabar, Pak. Yang depan juga tidak tahu kenapa macet.']],
    [['warga', 'Bang, ini maju, tidak? Telur saya keburu jadi ayam!', 'naik-p1'], ['sopirangkot', 'Kalau bisa terbang, saya sudah terbang dari tadi, Bu!']],
    [['sopirangkot', 'Itu yang depan ngapain, sih! Hijau, woi! Hijau!'], ['warga', 'Di sini tidak ada lampu merah, Bang.', 'naik-p2']],
  ],
};
/** Omelan di bis. */
export const DI_BIS = {
  jalan: [
    [['warga', 'Mas, geser sedikit. Geser sedikit lagi. Nah, sekarang itu tempat saya.', 'naik-p1'], ['warga', 'Terus saya di mana, Bu?', 'naik-l2']],
    [['kernet', 'Dompetnya ditaruh depan! Bukan nuduh, pengalaman!'], ['warga', 'Dompet saya memang di depan, Bang. Isinya yang di belakang.', 'naik-l1']],
    [['warga', 'Dulu ongkosnya seribu. Busnya juga yang ini.', 'naik-l3'], ['warga', 'Kursinya juga yang ini, Pak. Bolongnya masih sama.', 'naik-p2']],
    [['kernet', 'Pelan-pelan, Pir! Ini bukan bawa karung! Eh, ada karung juga.'], ['warga', 'Karungnya dapat duduk, saya yang bayar malah berdiri!', 'naik-p1']],
    [['warga', 'Saya turun di mana, ya? Tadi ketiduran sejak hari Kamis.', 'naik-l3'], ['kernet', 'Ini hari Sabtu, Pak. Bayar lagi, ya.']],
    [['kernet', 'Pintu belakang rusak! Yang mau turun, niatnya dari sekarang!'], ['warga', 'Dari bulan lalu rusaknya, Bang! Kapan dibetulkan?', 'naik-p2'], ['kernet', 'Kalau dibetulkan, nanti saya teriak apa?']],
    [['warga', 'Bang, AC-nya mati, ya? Saya sudah kayak lontong, nih.', 'naik-p3'], ['kernet', 'AC-nya hidup, Bu. Dinginnya yang belum datang.']],
    [['warga', 'Mas, tolong, ya. Itu kursi buat orang tua, bukan buat main ponsel.', 'naik-p3'], ['warga', 'Maaf, Bu. Saya kira kursinya buat yang capek.', 'naik-l2']],
    [['warga', 'Siapa yang bawa durian di dalam bis? Ngaku!', 'naik-l1'], ['warga', 'Bukan durian, Pak. Itu kaus kaki saya.', 'naik-l2']],
  ],
  rem: [
    [['warga', 'Aduh! Pir, ngerem jangan mendadak! Orang berdiri semua ini!', 'naik-p1'], ['kernet', 'Makanya pegangan, Bu! Pegangan sama besi, jangan sama saya!']],
    [['warga', 'Woi, Pir! Kopi saya tumpah ke baju orang!', 'naik-l1'], ['warga', 'Bajunya baju saya, Pak!', 'naik-p2']],
    [['kernet', 'Tahan! Tahan! Yang jatuh bangun sendiri, ya!'], ['warga', 'Belajar nyetir di mana, sih, sopirnya?', 'naik-p3']],
  ],
  macet: [
    [['warga', 'Ini bis apa parkiran, sih? Dari tadi tidak jalan-jalan.', 'naik-l1'], ['kernet', 'Kalau mau cepat, turun terus jalan kaki, Pak. Serius, lebih cepat.']],
    [['warga', 'Saya berangkat subuh, sampai kantor tetap saja dipotong gaji.', 'naik-p2'], ['warga', 'Saya malah sudah tidak dicari lagi sama kantor, Mbak.', 'naik-l2']],
    [['warga', 'Bang, kapan sampainya ini? Anak saya sudah pulang sekolah!', 'naik-p1'], ['kernet', 'Sebentar lagi, Bu! Sebentarnya orang Jakarta!']],
  ],
};
