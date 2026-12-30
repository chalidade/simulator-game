import { rumahSepi } from './gelap.js';
// Misteri Bapak: apa yang terjadi pada penghuni lama kamar nomor tiga. Jejaknya dibuka satu per satu, dan tidak pernah lengkap:
// di tiap persimpangan pemain hanya boleh memilih satu dari dua kesaksian, jadi dua pemain bisa memegang bukti yang berlawanan.
// Semua jejak benar. Yang bisa diperdebatkan artinya. Season 1 tidak pernah menjawab apakah Bapak masih hidup.
// Disimpan di s.cerita: jejak { id: hari ditemukan }, teori: tebakan pemain di hari ke-31. Keduanya ikut ke koper.
const layar = (t) => ['layar', t], J = (g) => (g.s.cerita.jejak ??= {});

/** Catatan di papan jejak: { judul, isi }. */
export const JEJAK = {
  kertas: { judul: 'Kertas petunjuk 31 hari', isi: 'Ditulis penghuni lama kamarmu. Petunjuk hari pertama sudah dicoret sebelum kamu datang.' },
  koper: { judul: 'Koper yang sama', isi: 'Penghuni lama kamarmu pernah menggendong Kakek Darmo. Koper orang itu sama dengan kopermu.' },
  ibu: { judul: 'Ibu kaget soal kamar 3', isi: 'Ibu bertanya nomor kamarmu. Waktu kamu jawab nomor tiga, Ibu tidak membalas lagi.' },
  tulisan: { judul: 'Tulisan di koper Bapak', isi: 'Tulisannya sama dengan tulisan di kertas petunjuk. Berarti penghuni lama kamarmu adalah Bapak.' },
  // persimpangan: hanya satu dari tiap pasangan
  sandal: { judul: 'Kuitansi sewa bulan depan', isi: 'Ada di sandal yang dia tinggalkan. Dia sudah membayar sewa bulan berikutnya, lalu hilang.' },
  rompi: { judul: 'Rompi nomor 1', isi: 'Penghuni lama punya rompi anak buah Bang Rompal, nomor satu. Mungkin dia anak buah pertamanya.' },
  surat: { judul: 'Penulis surat', isi: 'Kata Mbak Sum, dia membantu warga menulis surat, dan tidak mau dibayar.' },
  ketuk: { judul: 'Penagih yang sopan', isi: 'Kata Mas Yanto, dulu bapaknya ditagih utang oleh penghuni kamar nomor tiga.' },
  gambar: { judul: 'Gambar di balik cat', isi: 'Gambar anak memegang koper, dengan tulisan: “Kalau kamu sampai di sini, berarti aku gagal.”' },
  bibir: { judul: 'Pelukis logo', isi: 'Logo bibir tersenyum milik Senyum Rakyat dulu dilukis oleh orang yang tinggal di gang ini.' },
  lapor: { judul: 'Laporan tanggal 30', isi: 'Dia melaporkan penagihan paksa di gang ke pemerintah. Dia disuruh datang lagi tanggal 32, tanggal yang tidak ada.' },
  terima: { judul: 'Tanda terima tanggal 31', isi: 'Dia menerima banyak uang dari Senyum Rakyat. Alasannya ditulis: “untuk pulang”.' },
  tini: { judul: 'Cerita Bu Tini', isi: 'Malam itu dia memanggil nama Bu Tini. Bu Tini takut dan mengunci pintu. Mungkin dia minta tolong, mungkin dia menyuruh sembunyi.' },
  rompal: { judul: 'Cerita Bang Rompal', isi: 'Malam itu dia berdiri di depan gerobak penagih. Mungkin menghalangi, mungkin menunjukkan jalan. Dia menangis.' },
  lunas: { judul: 'Kuitansi satu gang', isi: 'Tulisannya: “Utang seluruh gang lunas. Syaratnya, dia harus pergi.” Bapak ikut menandatangani.' },
  kirim: { judul: 'Surat yang tidak dikirim', isi: 'Surat Bapak untuk Ibu: “Kalau aku pulang bawa uang, jangan tanya asalnya. Kalau aku tidak pulang, jangan cari aku.”' },
  // langka: tergantung jalan yang diambil pemain
  nomor: { judul: 'Nasabah nomor 000001', isi: 'Di data Senyum Rakyat, nasabah pertama tinggal di kamar 3. Catatannya: “jangan pernah ditagih”.' },
  gun: { judul: 'Kata Om Gun', isi: 'Dulu penghuni kamar tiga mengalahkan anak buah Om Gun, lalu ditawari kerja. Dia menerima.' },
  mobil: { judul: 'Suara dari mobil', isi: 'Bos Bang Rompal berkata tentang kamu: “Biarkan anaknya. Kita masih berutang sama bapaknya.”' },
  kontak: { judul: 'Kontak “Kamar 3”', isi: 'Ada nomor “Kamar 3” di ponselmu. Yang mengangkat tahu sudah berapa hari kamu di sini.' },
};
export const JUMLAH_JEJAK = Object.keys(JEJAK).length;
export const jejakku = (g) => Object.keys(J(g)).filter((id) => JEJAK[id]);
const temukan = (g, id) => { if (J(g)[id]) return; J(g)[id] = g.s.hari; g.kabar(`Jejak baru: ${JEJAK[id].judul}. ${jejakku(g).length} dari ${JUMLAH_JEJAK}, lihat di Diriku`, 'baik'); };

// ---- persimpangan ------------------------------------------------------------------------------------------
/** hari: [mulai, sampai], jam, a dan b: [pilihan, jejak, baris]. */
export const SIMPANG = [
  { id: 'kardus', hari: [4, 7], jam: [11, 17], di: [-.6, -27.4], siapa: 'ida', nama: 'Kardus penghuni lama', tujuan: 'Bu Ida mau membuang kardus penghuni lama kamarmu. Dia ada di gang, sampai jam 17.00',
    baris: [['ida', 'Ini barang penghuni lama kamarmu. Kamu boleh ambil satu. Sisanya saya jual ke tukang loak.'], layar('Di dalam kardus ada sepasang sandal, dan kain oranye yang dilipat rapi.')],
    a: ['Ambil sandalnya', 'sandal', [layar('Di dalam sandal itu terselip kuitansi. Penghuni lama sudah membayar sewa untuk bulan berikutnya.'), ['ida', 'Lho, dia sudah bayar bulan depannya? Berarti dia enggak berniat pergi. Saya baru sadar sekarang.']]],
    b: ['Ambil kain oranyenya', 'rompi', [layar('Itu rompi parkir, seperti yang dipakai anak buah Bang Rompal. Di punggungnya ada angka 1.'), ['ida', 'Nomor satu? Berarti dia anak buah pertamanya Rompal. Atau dia cuma menyimpan rompinya. Saya juga enggak tahu.']]] },
  { id: 'orangnya', hari: [9, 12], jam: [8, 17], di: [-3.6, 3.2], siapa: 'yanto', orang: [], hadir: { sum: [-2.7, 3.9] }, nama: 'Dua orang yang ingat', tujuan: 'Mbak Sum dan Mas Yanto ingat penghuni lama kamarmu, tapi cerita mereka berbeda. Tanya di pangkalan ojol',
    baris: [['sum', 'Penghuni lama kamarmu? Dia orang paling baik di gang ini.'], ['yanto', 'Kata bapak saya enggak begitu, Mbak. Dia dulu tukang tagih utang.'], layar('Mereka berdua sebentar lagi harus kerja. Kamu cuma sempat mendengar cerita satu orang.')],
    a: ['Dengarkan Mbak Sum', 'surat', [['sum', 'Dulu banyak warga yang enggak bisa menulis. Dia yang menuliskan surat mereka, dan dia enggak mau dibayar.'], ['sum', 'Jadi dia tahu semua rahasia warga, termasuk utangnya. Saya baru berpikir sekarang: buat apa, ya?']]],
    b: ['Dengarkan Mas Yanto', 'ketuk', [['yanto', 'Tiap tanggal 10 bapak saya ditagih utang. Yang menagih penghuni kamar tiga itu. Orangnya sopan, enggak pernah teriak.'], ['yanto', 'Anehnya, tiap habis dia datang, utang bapak saya malah berkurang. Bapak enggak pernah berani tanya kenapa.']]] },
  { id: 'tembok', hari: [14, 18], jam: [8, 17.5], di: [-19, -56], siapa: null, orang: [[0, 1.2, .3, 0]], nama: 'Tembok yang mengelupas', tujuan: 'Sesudah banjir, cat tembok dekat masjid mengelupas. Ada gambar di baliknya',
    baris: [layar('Di balik cat tembok yang mengelupas ada dua gambar lama, dibuat orang yang sama. Seorang petugas mau mengecatnya jadi putih lagi.'), ['petugas', 'Sore ini tembok ini harus putih lagi. Kamu masih sempat melihat satu gambar sebelum saya cat.']],
    a: ['Lihat gambar anak', 'gambar', [layar('Gambar itu memperlihatkan seorang anak memegang koper besar. Di bawahnya ada tulisan tangan penghuni lama kamarmu.'), layar('“Kalau kamu sampai di sini, berarti aku gagal.”'), layar('Gambar itu sudah bertahun-tahun umurnya. Tapi baju anak itu mirip baju yang kamu pakai waktu pertama datang ke kota ini.')]],
    b: ['Lihat gambar bibir tersenyum', 'bibir', [layar('Gambar bibir merah tersenyum itu sama dengan logo Senyum Rakyat, perusahaan pinjaman yang menagih warga.'), ['petugas', 'Ini logo Senyum Rakyat yang pertama. Pelukisnya dulu tinggal di gang ini. Waktu itu Senyum Rakyat masih koperasi yang betul-betul menolong warga.']]] },
  { id: 'arsip', hari: [19, 21], jam: [8, 15], di: [-87.2, 14.2], siapa: 'petugas', orang: [], hadir: { heru: [-87.2, 16.25] }, nama: 'Arsip kamar nomor tiga', tujuan: 'Layanan warga membuang arsip lama. Ada map bertuliskan “Kamar 3”. Sampai jam 15.00',
    baris: [['petugas', 'Arsip lama ini mau dibuang. Kamu boleh membuka satu map saja. Itu aturannya.'], layar('Ada dua map tentang penghuni lama kamarmu. Satu berisi laporan yang dia buat. Satu lagi berisi bukti uang yang dia terima.')],
    a: ['Buka map laporan', 'lapor', [layar('Tanggal 30, dia melaporkan penagihan paksa di gang ini. Laporannya lengkap: nama penagih, jam, dan jumlah uangnya.'), layar('Di bawahnya petugas menulis: “Harap datang lagi tanggal 32.” Padahal tanggal 32 tidak ada.'), ['petugas', 'Oh, orang ini. Dia memang datang lagi. Tapi waktu itu kantor kami tutup.']]],
    b: ['Buka map bukti uang', 'terima', [layar('Tanggal 31, dia menerima uang dari Senyum Rakyat. Jumlahnya cukup untuk hidup satu keluarga selama setahun.'), layar('Di sebelahnya dia menulis alasannya: “untuk pulang”.'), ['petugas', 'Dulu banyak yang menerima uang seperti itu. Biasanya supaya mereka diam. Tapi yang ini menulis alasan lain.']]] },
  { id: 'malam31', hari: [24, 26], jam: [18.3, 21], di: [-.3, -6.6], siapa: 'tini',  nama: 'Cerita malam tanggal 31', tujuan: 'Bu Tini dan Bang Rompal melihat penghuni lama pada malam dia hilang. Tanya salah satu, sesudah magrib',
    baris: [layar('Bu Tini menyapu di depan warung. Bang Rompal sedang lewat. Kamu bertanya apa yang terjadi pada malam penghuni lama kamarmu hilang.'), ['rompal', 'Tanya Abang saja. Malam itu Abang ada di sana.'], ['tini', 'Saya juga ada. Saya melihat dari balik pintu.'], layar('Mereka tidak mau bercerita di depan satu sama lain. Kamu harus memilih satu orang.')],
    a: ['Tanya Bu Tini', 'tini', [['tini', 'Malam itu dia berdiri di mulut gang dan memanggil nama kami. Nama saya yang pertama dia panggil.'], ['tini', 'Saya takut, jadi saya kunci pintu. Mungkin dia minta tolong. Mungkin dia menyuruh kami sembunyi. Sampai sekarang saya enggak tahu.']]],
    b: ['Tanya Bang Rompal', 'rompal', [['rompal', 'Malam itu kami datang bawa gerobak, mau mengambil barang warga. Dia berdiri di depan kami. Ada yang bilang dia menghalangi, ada yang bilang dia menunjukkan jalan.'], ['rompal', 'Abang waktu itu masih muda, Abang yang mendorong gerobaknya. Dari dekat, Abang lihat dia menangis. Abang enggak tahu kenapa.']]] },
  { id: 'titipan', hari: [29, 30], jam: [11, 15], di: [11.4, -17.8], siapa: 'kakek', nama: 'Titipan Kakek Darmo', tujuan: 'Kakek Darmo menyimpan titipan dari penghuni lama kamarmu. Temui dia sebelum jam 15.00',
    baris: [['kakek', 'Penghuni lama kamarmu menitipkan dua amplop. Katanya, berikan ke orang yang kopernya sama dengan kopernya. Tapi kamu cuma boleh ambil satu.'], ['kamu', 'Yang satu lagi bagaimana, Kek?'], ['kakek', 'Harus saya bakar. Dia yang minta begitu. Katanya, orang yang membaca dua-duanya tidak akan bisa memaafkan siapa pun.'], layar('Satu amplop punya cap Senyum Rakyat. Satu lagi ditujukan ke alamat rumahmu di kampung.')],
    a: ['Ambil amplop bercap', 'lunas', [layar('Isinya kuitansi: “Utang seluruh Gang Sempit lunas. Syaratnya, dia harus pergi.” Yang tanda tangan ada dua: Senyum Rakyat, dan penghuni lama kamarmu.'), ['kakek', 'Sesudah dia hilang, setahun penuh kami enggak ditagih. Kami kira kami cuma beruntung.']]],
    b: ['Ambil surat ke rumahmu', 'kirim', [layar('Isinya surat untuk Ibu: “Kalau aku pulang bawa uang, jangan tanya asalnya. Kalau aku tidak pulang, jangan cari aku.”'), layar('Tidak ada nama pengirimnya. Perangkonya sudah ditempel, tapi suratnya tidak pernah dikirim.'), ['kakek', 'Lho. Jadi Ibumu enggak pernah tahu?']]] },
];
const simpangTerbuka = (g) => SIMPANG.find((k) => g.s.hari >= k.hari[0] && g.s.hari <= k.hari[1] && g.jam() >= k.jam[0] && g.jam() < k.jam[1] && !J(g)[k.a[1]] && !J(g)[k.b[1]]);
const simpang = (k) => (g) => ({ baris: k.baris, pilihan: [...[k.a, k.b].map(([t, id, isi]) => ({ t, aksi: () => { temukan(g, id); g.lewat(15); return { baris: [...isi, layar('Kamu sudah memilih satu. Pilihan yang lain tidak bisa dibuka lagi. Temanmu yang main game ini mungkin memilih yang lain.')] }; } })), { t: 'Nanti saja' }] });
/** Titik jejak yang terbuka hari ini, untuk peta dan penanda di layar. */
export function titikJejak(g) { const k = simpangTerbuka(g); return k ? [{ id: 'jejak', nama: k.nama, di: k.di, r: 1.7, siapa: k.siapa, orang: k.orang, hadir: k.hadir, node: simpang(k), wajib: false, tujuan: k.tujuan }] : []; }

// ---- jejak yang datang sendiri, paling banyak satu tiap pagi ------------------------------------------------
const PAGI = [
  ['kertas', (g) => g.s.hari >= 2, () => []],
  ['tulisan', (g) => g.s.hari >= 31, () => []],
  ['koper', (g) => g.s.hari >= 14, (g) => (g.s.cerita.q?.banjir === 'bantu' ? [] : [['kakek', 'Kopermu itu sama dengan koper penghuni lama kamarmu. Waktu banjir dulu, dia yang menggendong saya.']])],
  ['ibu', (g) => g.s.hari >= 20 && !rumahSepi(g.s), () => [layar('Ada pesan dari Ibu, subuh tadi: “Kamar pertamamu di sana nomor berapa, Nak?” Kamu membalas: tiga.'), layar('Kamu melihat Ibu sedang mengetik balasan, lama sekali. Tapi balasannya tidak pernah datang.')]],
  ['kontak', (g) => g.s.hari >= 25 && g.s.cerita.q?.atap === 'pinjol', () => []],
  ['mobil', (g) => g.s.cerita.q?.setoran === 'telusuri', () => [layar('Kamu memutar lagi rekaman suara bos Bang Rompal semalam. Di akhir rekaman, dia membicarakan kamu.'), ['mobil', 'Anak itu? Biarkan. Kita masih berutang sama bapaknya.']]],
  ['nomor', (g) => !!g.s.misi.markas && g.s.misi.markas !== 'biar', () => [layar('Kamu teringat data nasabah di kantor penagih utang, lantai 3. Nasabah pertamanya beralamat di Gang Sempit, kamar 3. Itu kamarmu.'), layar('Di sebelahnya ada catatan: “jangan pernah ditagih”.')]],
  ['gun', (g) => !!g.s.cerita.q?.bos, () => [layar('Di bawah pintumu ada kartu dari Om Gun, bos preman terminal. Tulisannya:'), layar('“Dulu penghuni lama kamarmu juga mengalahkan anak buah saya. Saya tawari dia kerja, dan dia mau.”')]],
];
export function pagiJejak(g) { const l = PAGI.find(([id, syarat]) => !J(g)[id] && syarat(g)); if (!l) return []; const baris = l[2](g); temukan(g, l[0]); return baris; }

// ---- teori: pertanyaan terakhir sebelum Malam Penagihan -----------------------------------------------------
/** pendek: untuk poster dan kartu. bantah: tiap teori punya lubangnya. kertas: yang dilakukan pemain dengan kertas itu di akhir. */
export const TEORI = {
  melawan: { t: 'Dia melawan mereka, sendirian', pendek: 'Bapak melawan sendirian', bantah: 'Bisa jadi. Tapi kalau dia melawan, kenapa namanya ada di surat-surat Senyum Rakyat?', kertas: 'Kamu menyelipkan lagi kertas petunjuk Bapak ke celah dinding, untuk penghuni kamar berikutnya.' },
  menjual: { t: 'Dia menerima uang, lalu meninggalkan warga', pendek: 'Bapak meninggalkan warga', bantah: 'Bisa jadi. Tapi kalau dia tidak peduli, kenapa dia repot-repot menulis petunjuk buat kamu?', kertas: 'Kamu menyobek kertas petunjuk Bapak jadi dua. Tapi separuhnya tetap kamu simpan.' },
  menukar: { t: 'Dia pergi supaya utang warga dihapus', pendek: 'Bapak pergi demi warga', bantah: 'Bisa jadi. Tapi sesudah dia pergi, kami cuma bebas setahun. Lalu ditagih lagi. Berarti dia ditipu.', kertas: 'Kamu melipat kertas petunjuk Bapak, dan menyimpannya di koper.' },
  masih: { t: 'Dia masih hidup, dan masih di dekat sini', pendek: 'Bapak masih di dekat sini', bantah: 'Bisa jadi. Waktu kamu datang, petunjuk hari pertama sudah dicoret. Tintanya masih baru. Tapi siapa pun bisa mencoretnya.', kertas: 'Kamu meninggalkan kertas petunjuk Bapak di meja, dengan pulpen di atasnya. Siapa tahu Bapak datang.' },
};
/** Disambung ke percakapan pagi hari ke-31. */
export const tanyaTeori = (g) => (g.s.hari !== 31 || g.s.cerita.teori ? null : {
  baris: [layar(`Kamu sudah menemukan ${jejakku(g).length} dari ${JUMLAH_JEJAK} jejak tentang Bapak. Sekarang kamu harus menebak apa yang terjadi padanya.`), ['kakek', 'Jadi menurutmu, apa yang dilakukan Bapakmu pada malam dia hilang?']],
  pilihan: Object.entries(TEORI).map(([id, k]) => ({ t: k.t, aksi: () => { g.s.cerita.teori = id; return { baris: [['kakek', k.bantah], ['kakek', 'Tapi itu tebakanmu, dan saya hargai.']] }; } })),
});
export const teoriku = (g) => (TEORI[g.s.cerita.teori] ? `Teoriku: ${TEORI[g.s.cerita.teori].pendek}. Jejak ${jejakku(g).length} dari ${JUMLAH_JEJAK}` : null);
/** Baris terakhir season, sesudah koper dikemas. */
export const akhirBapak = (g) => [...(TEORI[g.s.cerita.teori] ? [layar(TEORI[g.s.cerita.teori].kertas)] : []), layar('Ponselmu bergetar. Pesan dari nomor yang tidak kamu kenal. Isinya cuma satu angka.'), layar('“32.” Padahal petunjuk Bapak cuma sampai hari ke-31.')];
