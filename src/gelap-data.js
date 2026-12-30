import { rp } from './data.js';

// Jenjang jalan gelap: angka, orang yang ditagih, dan kalimatnya. Aturannya di gelap.js, misinya di gelap-misi.js.
// Semua angka, nama, dan kalimat di sini usulan Claude, dan sengaja dikumpulkan supaya gampang diubah. Uang dalam ribuan rupiah.
const layar = (t) => ['layar', t];
export const GELAP = {
  hansip: 150,                                         // menyuap hansip lewat Bang Rompal supaya berhenti mencarimu
  hari: 3, jam: [10, 21], sehari: 2,                   // tagihan paling banyak dalam sehari
  lunas: { balok: 2, setoran: 5 },                     // tagihan yang masuk sebelum dapat balok kayu, dan sebelum dipercaya membawa setoran
  bagian: [.2, .3],                                    // bagianmu dari tagihan: tukang tagih, lalu orang kepercayaan
  baik: .45, ancam: .75, sabar: 3,                     // peluang dibayar tanpa senjata; sabar: berapa kali boleh memberi waktu sebelum Bang Rompal marah
  senjata: {                                           // kali: kuat pukulan; gentar: peluang lawan langsung kabur; polisi: [peluang, tingkat dicari] waktu diperlihatkan; razia: peluang tiap malam kalau dibawa
    balok: { nama: 'balok kayu', harga: 60, kali: 1.5, gentar: .15, polisi: [.15, 2], razia: .05, denda: 100 },
    celurit: { nama: 'celurit', harga: 350, kali: 2, gentar: .4, polisi: [.35, 3], razia: .12, denda: 300 },
  },
  setoran: { upah: 400, ganti: 200 }, rebut: { upah: 300 },
  anak: { muka: 100, maks: [0, 0, 1, 3], hasil: 90, bagian: [15, 30, 45], kesal: [.55, .15, 0], habis: 3, ribut: .08, curi: [.25, 400] },
  khianat: { jeda: 2, hari: 4 },                       // jeda: hari sesudah jadi penguasa; hari: berapa lama kamu punya waktu menebak
  wilayah: { serang: .16, dijaga: .04, razia: [.08, .02], denda: 250 },
  pasar: { jam: [19.5, 24], motor: 500, alat: 150, lebih: 1.3, sita: .06 },
  pistol: { razia: .1, denda: 500, buang: 300 },
  dalam: { harga: 200, lama: 7, peras: 500, sabar: 2 },
  atas: { hari: 21, uang: 3000, jam: [19, 23] },
  berhenti: { bayar: [0, 0, 300, 500], bagian: .4, buru: 3 },
  nama: [99, 99, 5, 2],                                // nama baik paling tinggi di tiap jenjang; tiap malam turun satu sampai segini
  kuasai: 40000, bela: 6,                              // bela: nama baik supaya warga mau menyembunyikan dan membelamu di jalan warga
};
export const TINGKAT_GELAP = ['', 'Tukang tagih', 'Orang kepercayaan Rompal', 'Penguasa wilayah'];
export const JENJANG_GELAP = [
  { id: 'tagih', nama: 'Tukang tagih', cara: 'Terima kerja dari Bang Rompal di dekat ruko, lalu tagih satu orang.', hasil: 'Kamu dapat bagian dari tiap utang yang berhasil kamu tagih.' },
  { id: 'balok', nama: 'Pegang balok kayu', cara: `Tagih ${GELAP.lunas.balok} orang, lalu temui Bang Rompal.`, hasil: 'Orang lebih cepat menyerah. Tapi warga takut, dan polisi lebih cepat datang.' },
  { id: 'percaya', nama: 'Orang kepercayaan Rompal', cara: `Tagih ${GELAP.lunas.setoran} orang, lalu bawa uang setoran sampai terminal.`, hasil: 'Kamu dapat celurit, boleh masuk pasar gelap, dan boleh punya satu anak buah.' },
  { id: 'wilayah', nama: 'Penguasa wilayah', cara: 'Cari satu anak buah, lalu rebut pasar dari kelompok lain.', hasil: 'Pedagang menyetor tiap malam. Kamu boleh punya tiga anak buah dan orang dalam.' },
  { id: 'atas', nama: 'Naik ke lantai atas', cara: 'Jaga wilayahmu. Ada yang sedang memperhatikan kamu.', hasil: 'Sekarang kamu tahu siapa yang menyuruh Bang Rompal dan Om Gun.' },
];
/** Orangnya ganti-ganti, jadi suaranya juga: baris `siapa` di percakapan n, dan di semua lanjutannya, memakai rekaman `suara`. */
export const bersuara = (n, siapa, suara) => n && { ...n, baris: n.baris.map((b) => (b[0] === siapa ? [b[0], b[1], suara] : b)), ...(n.pilihan ? { pilihan: n.pilihan.map((o) => (o?.aksi ? { ...o, aksi: (g) => bersuara(o.aksi(g), siapa, suara) } : o)) } : {}) };
/** Yang ditagih: dari yang gampang sampai yang paling berat di hati. suara: rekaman siapa yang dipakai. utang: jumlah utangnya. rupa: l laki-laki, p perempuan. akibat: diingat di akhir hari kalau dia membayar. */
export const PENGUTANG = [
  { nama: 'Penjual koran', suara: 'naik-l1', di: [39.6, 4.2], rupa: 'l1', utang: 300, tempat: 'halte', kata: 'Utang saya tiga ratus, kenapa sekarang jadi enam ratus?', mohon: 'Koran sekarang tidak ada yang beli. Minggu depan, ya?', akibat: 'Penjual koran di halte membayar utangnya pakai uang belanja.' },
  { nama: 'Penjual pulsa', suara: 'naik-p1', di: [-30.4, 12.2], rupa: 'p1', utang: 350, tempat: 'dekat stand es teh', kata: 'Saya cuma telat dua hari. Kemarin yang datang orang lain.', mohon: 'Anak saya baru masuk sekolah. Tolong, sebentar lagi.', akibat: 'Penjual pulsa menjual ponselnya sendiri untuk membayar utang.' },
  { nama: 'Pelayan warteg', suara: 'naik-p2', di: [-18.6, 82.8], rupa: 'p2', utang: 400, tempat: 'warteg', kata: 'Jangan keras-keras. Nanti saya dipecat.', mohon: 'Gaji saya baru turun tanggal lima.', akibat: 'Pelayan warteg minta gajinya dibayar lebih dulu, dan sekarang dia tidak boleh libur.' },
  { nama: 'Tukang tambal ban', suara: 'naik-l2', di: [-80.4, 3.6], rupa: 'l2', utang: 500, tempat: 'SPBU', kata: 'Saya pinjam buat beli kompresor. Kompresornya sudah diambil kalian.', mohon: 'Tanpa kompresor, saya tidak bisa kerja.', akibat: 'Tukang tambal ban di dekat SPBU menutup lapaknya.' },
  { nama: 'Guru honorer', suara: 'naik-l3', di: [-102.4, -55.2], rupa: 'l3', utang: 600, tempat: 'depan sekolah', kata: 'Tolong jangan di depan sekolah. Ada murid saya.', mohon: 'Gaji saya tiga ratus sebulan. Saya mengajar sejak pagi sampai sore.', akibat: 'Guru honorer itu berhenti mengajar, karena malu ditagih di depan sekolah.' },
  { nama: 'Sopir angkot', suara: 'sopirangkot', di: [107.4, 83], rupa: 'l4', utang: 700, tempat: 'terminal', kata: 'Ambil saja kuncinya. Angkotnya juga masih kredit.', mohon: 'Kalau angkotnya diambil, saya bayar pakai apa?', akibat: 'Sopir angkot itu kehilangan angkotnya.' },
  { nama: 'Ibu penjual kue', suara: 'naik-p3', di: [59.2, -32], rupa: 'p3', utang: 800, tempat: 'puskesmas', kata: 'Uangnya buat obat suami saya. Dia di dalam, sedang diperiksa.', mohon: 'Tunggu sampai dia pulang dari sini. Saya mohon.', akibat: 'Suami penjual kue pulang dari puskesmas tanpa obat.' },
  { nama: 'Penjaga masjid', suara: 'marbot', di: [-10.4, -57], rupa: 'l5', utang: 900, tempat: 'masjid', kata: 'Yang pinjam anak saya, Mas. Dia sudah pergi. Saya yang ditinggali surat utangnya.', mohon: 'Saya cicil pakai apa saja yang ada di rumah. Ambil radionya.', akibat: 'Penjaga masjid menyerahkan radio satu-satunya di rumahnya.' },
];
/** Anak buah yang bisa diajak. badan: berkas karakternya waktu ikut ke misi. */
export const ANAK = [
  { nama: 'Jabrik', suara: 'jabrik', badan: 'preman-jalanan', kata: 'Saya berani, Bang. Yang penting bagiannya jelas.' },
  { nama: 'Ompong', suara: 'ompong', badan: 'maling-malam', kata: 'Saya tahu semua jalan tikus di kota ini. Dan semua tikusnya.' },
  { nama: 'Gepeng', suara: 'gepeng', badan: 'perampok-bandana', kata: 'Dulu saya ikut kelompok lain. Bagiannya kecil, jadi saya pergi.' },
  { nama: 'Kancil', suara: 'kancil', badan: 'maling-panjat', kata: 'Saya kecil, tapi saya cepat. Dan saya jarang bertanya.' },
  { nama: 'Codot', suara: 'codot', badan: 'perampok-topeng', kata: 'Saya tidak bisa tidur malam. Jadi lebih baik malamnya saya pakai kerja.' },
];
export const CIRI = { biasa: ['Dia datang tepat waktu.', 'Dia masih pakai sandal yang sama.', 'Dia menghitung bagiannya di depanmu.'], khianat: 'Sepatunya baru dan mahal.' };
export const WILAYAH = {
  pasar: { nama: 'Pasar', di: [-34, 12.2], hasil: 90, kata: 'Pedagang di sini setor ke kami. Sudah tiga tahun.' },
  halte: { nama: 'Trotoar halte', di: [33.2, 4.2], hasil: 70, kata: 'Halte ini punya kami. Kamu salah turun.' },
  kafe: { nama: 'Parkiran kafe', di: [30.4, 12.3], hasil: 110, kata: 'Yang parkir di sini bayar ke kami. Kamu mau parkir juga?' },
};
/** Tempat yang selalu dipakai. */
export const DI = { rompal: [81.2, 4.2], anak: [-26.4, 83], pasar: [-91.4, -112.6], dalam: [-84.4, 12.2], atas: [77.6, 4.2], terminal: [115.6, 83], korban: [33.8, 4.2] };

export const KATA_GELAP = {
  ajak: [['rompal', 'Kamu lagi butuh uang, kan? Abang butuh orang buat menagih utang.'], ['rompal', 'Kamu datangi orangnya, bawa pulang uangnya. Seperlimanya buat kamu.'], layar('Bayarannya besar dan cepat. Tapi yang kamu tagih orang-orang yang juga sedang susah, dan tetanggamu akan dengar.')],
  balok: [['rompal', 'Dua orang sudah bayar. Kerjamu bagus.'], ['rompal', 'Ini, bawa. Tidak usah dipukulkan. Dipegang saja sudah cukup.'], layar('Kamu dapat balok kayu. Orang akan lebih cepat menyerah, tapi warga ikut takut dan polisi lebih cepat datang.')],
  setoran: [['rompal', 'Sekarang yang lebih penting. Tas ini isinya setoran semua orang selama seminggu.'], ['rompal', 'Bawa ke anak buah Om Gun di terminal. Ada kelompok lain yang mengincar tas ini, jadi jangan melamun.']],
  setoranMenang: [['preman', 'Tasnya utuh. Rompal bilang kamu bisa dipercaya. Ternyata betul.'], layar('Dia membuka bungkusan koran di atas meja. Isinya celurit.'), ['preman', 'Dari Om Gun, buat kamu. Mulai malam ini, orang di Tepi kali juga mau bicara dengan kamu.']],
  takut: [layar('Malam itu kabarnya sudah sampai ke gang. Waktu kamu lewat, pintu-pintu ditutup.'), layar('Mulai sekarang warga sulit percaya padamu. Nama baikmu akan terus turun.')],
  wilayahMenang: [layar('Kelompok itu pergi. Pedagang di sekitarmu berdiri diam, dan tidak ada yang bertepuk tangan.'), ['warga', '(menyodorkan uang) Ini untuk minggu ini, Bang. Sama seperti ke yang dulu, kan?'], layar('Dulu kamu yang dimintai uang. Sekarang mereka memanggilmu Bang.')],
  pistol: [['rompal', 'Titip ini. Jangan dibuka di jalan.'], layar('Kamu membuka kainnya sedikit. Isinya pistol.'), ['rompal', 'Simpan saja. Siapa tahu kamu butuh. Abang tidak pernah kasih kamu ini, ya.'], layar('Kalau kamu simpan, polisi bisa menemukannya. Kalau kamu buang, Bang Rompal akan marah.')],
};
/** Pesan yang datang sendiri. asing: nomor yang tidak dikenal, dan dia tahu apa yang kamu lakukan. */
export const PESAN_GELAP = {
  undang: ['rompal', 'Kamu butuh uang cepat, kan? Abang ada kerjaan. Temui Abang di dekat ruko, jam sepuluh pagi sampai sembilan malam.'],
  asing: [
    (n) => `Tadi kamu menagih ${n}. Aku lihat dari seberang jalan.`,
    () => 'Tasnya berat, ya? Kamu kira isinya buat Om Gun. Om Gun juga cuma mengantar.',
    () => 'Sekarang pasar itu punyamu. Coba baca nama pemilik rukonya. Pelan-pelan.',
    () => 'Tidak usah cari aku. Aku pernah menyapu ruangan yang akan kamu masuki.',
  ],
  ibu: [
    'Nak, tetangga Ibu ditelepon penagih utang. Suaranya mirip sekali dengan suaramu. Ibu bilang pasti bukan kamu.',
    'Nak, kamu kerja apa sebenarnya? Tiap Ibu tanya, kamu ganti cerita. Ibu tidak marah. Ibu cuma mau tahu.',
    'Ibu mimpi kamu pulang membawa koper besar, tapi tidak mau masuk rumah. Kamu baik-baik saja, kan?',
  ],
  jas: ['jas', 'Selamat malam. Pimpinan kami ingin bertemu dengan Anda. Ruko Senyum Rakyat, lantai atas, jam tujuh sampai sebelas malam. Datang sendiri.'],
  khianat: ['rompal', 'Polisi tahu jadwal setoranmu. Yang tahu jadwal itu cuma orang-orangmu. Salah satu dari mereka bicara. Kumpulkan mereka di dekat warteg.'],
  dalam: ['dalam', 'Pekerjaan saya makin berisiko. Lima ratus ribu, bawa ke kantor. Kalau tidak, berkasmu saya taruh lagi di meja polisi.'],
};
/** Harga yang dibayar keluarga di kampung. Selalu ada peringatannya dulu, dan selalu masih bisa dicegah.
 *  mulai: tanggal paling awal, supaya telepon Ibu di tanggal 19 tidak terlewat; jeda: hari antara peringatan dan kejadiannya. Sari dan Ibu tidak pernah diperlihatkan disakiti. */
export const KELUARGA = { mulai: 19, jeda: 3, tebus: 2000, tertipu: .45, serah: [500, .5], berobat: 1000, pulang: 300 };   // serah: uang di atas sekian ikut diserahkan, separuhnya
export const PESAN_KELUARGA = {
  ancam: ['sari', 'Kak, dari sore ada dua orang di depan rumah. Mereka tahu nama Kakak. Ibu sudah aku suruh masuk. Kakak kerja apa sebenarnya?'],
  hilang: ['ibu', 'Nak, Sari belum pulang dari tadi sore. Sandalnya masih di depan pintu. Tasnya juga. Kamu tahu dia di mana?'],
  jemput: ['preman', 'Adikmu baik-baik saja. Datang ke terminal, jam sepuluh pagi sampai sembilan malam. Sendirian.'],
  lenyap: ['ibu', 'Nak, Ibu sudah tanya ke semua orang. Tidak ada yang melihat Sari. Lampu depan Ibu nyalakan terus, supaya dia tahu jalan pulang.'],
  sakit: ['tetangga', 'Ini tetangga Ibumu di kampung. Ada yang mengirim fotomu waktu menagih orang. Ibumu langsung jatuh begitu melihatnya. Sekarang di rumah sakit, dan cuma menyebut namamu. Pulanglah. Bus berangkat dari terminal.'],
  tiada: ['tetangga', 'Nak, Ibumu sudah tidak ada. Tadi subuh. Semalam beliau minta pintunya jangan dikunci. Katanya kamu pasti pulang.'],
};
export const upahTagih = (n, kepercayaan) => Math.round(n * GELAP.bagian[+kepercayaan] / 5) * 5;
export const sebutUpah = (o, k) => `${rp(o.utang)}, bagianmu ${rp(upahTagih(o.utang, k))}`;
