// Misteri Bapak: apa yang terjadi pada penghuni lama kamar nomor tiga. Jejaknya dibuka satu per satu, dan tidak pernah lengkap:
// di tiap persimpangan pemain hanya boleh memilih satu dari dua kesaksian, jadi dua pemain bisa memegang bukti yang berlawanan.
// Semua jejak benar. Yang bisa diperdebatkan artinya. Season 1 tidak pernah menjawab apakah Bapak masih hidup.
// Disimpan di s.cerita: jejak { id: hari ditemukan }, teori: tebakan pemain di hari ke-31. Keduanya ikut ke koper.
const layar = (t) => ['layar', t], J = (g) => (g.s.cerita.jejak ??= {});

/** Catatan di papan jejak: { judul, isi }. */
export const JEJAK = {
  kertas: { judul: 'Kertas 31 kotak', isi: 'Satu kata untuk tiap hari. Kotak pertama sudah dicoret waktu kamu datang.' },
  koper: { judul: 'Koper yang sama', isi: 'Kakek Darmo pernah digendong orang yang kopernya seperti kopermu. Stikernya juga dikerok.' },
  ibu: { judul: '“Nomor berapa?”', isi: 'Ibu bertanya nomor kamarmu. Kamu menjawab tiga. Ibu tidak membalas lagi.' },
  tulisan: { judul: 'Tulisan di koper Bapak', isi: 'Sama dengan tulisan di kertas itu. Penghuni lama kamar nomor tiga adalah Bapak.' },
  // persimpangan: hanya satu dari tiap pasangan
  sandal: { judul: 'Kuitansi sewa bulan depan', isi: 'Terselip di sandal yang ditinggal. Dia sudah membayar sewa untuk bulan sesudah dia hilang.' },
  rompi: { judul: 'Rompi nomor 1', isi: 'Rompi oranye tertua milik Bang Rompal ada di kardus barang penghuni lama.' },
  surat: { judul: 'Penulis surat', isi: 'Mbak Sum: dia menuliskan surat siapa saja di gang ini, dan tidak mau dibayar.' },
  ketuk: { judul: 'Pengetuk paling sopan', isi: 'Bapaknya Mas Yanto ditagih oleh penghuni kamar nomor tiga. Ketukannya tiga kali.' },
  gambar: { judul: 'Gambar di balik cat', isi: 'Seorang anak memegang koper. Di bawahnya: “Kalau kamu sampai di sini, berarti aku gagal.”' },
  bibir: { judul: 'Pelukis senyum', isi: 'Logo bibir tersenyum itu dulu digambar tangan. Pelukisnya tinggal di Gang Sempit.' },
  lapor: { judul: 'Laporan tanggal 30', isi: 'Dia melaporkan penagihan di gang. Capnya: “diproses”. Pelapor diminta datang lagi tanggal 32.' },
  terima: { judul: 'Tanda terima tanggal 31', isi: 'Dia menerima uang dari koperasi milik Senyum Rakyat. Di kolom keperluan tertulis: “pulang”.' },
  tini: { judul: 'Pintu pertama', isi: 'Bu Tini: malam itu dia memanggil nama saya. Pintu saya yang pertama dikunci.' },
  rompal: { judul: 'Di mulut gang', isi: 'Bang Rompal: dia berdiri di depan gerobak kami. Menghalangi, atau memberi jalan. Dari jauh sama saja.' },
  lunas: { judul: 'Kuitansi satu gang', isi: '“Lunas, semua pintu. Dibayar dengan kepergian.” Tanda tangannya tulisan Bapak.' },
  kirim: { judul: 'Surat yang tidak dikirim', isi: '“Kalau aku pulang, jangan tanya dari mana uangnya. Kalau aku tidak pulang, jangan tanya siapa yang membawanya.”' },
  // langka: tergantung jalan yang diambil pemain
  nomor: { judul: 'Nasabah nomor 000001', isi: 'Di data lantai 3 alamatnya Gang Sempit, kamar 3. Statusnya: “jangan pernah ditagih”.' },
  gun: { judul: 'Kata Om Gun', isi: 'Orang kamar tiga pernah menjatuhkan anak buahnya, lalu ditawari kerja. “Dia bilang iya.”' },
  mobil: { judul: 'Suara di mobil', isi: '“Anaknya? Biarkan. Kita masih berutang sama bapaknya.”' },
  kontak: { judul: 'Kontak “Kamar 3”', isi: 'Nomor itu tersambung. Seseorang menghitung hari, dan hitungannya benar.' },
};
export const JUMLAH_JEJAK = Object.keys(JEJAK).length;
export const jejakku = (g) => Object.keys(J(g)).filter((id) => JEJAK[id]);
const temukan = (g, id) => { if (J(g)[id]) return; J(g)[id] = g.s.hari; g.kabar(`Jejak baru: ${JEJAK[id].judul}. ${jejakku(g).length} dari ${JUMLAH_JEJAK}, lihat di Diriku`, 'baik'); };

// ---- persimpangan ------------------------------------------------------------------------------------------
/** hari: [mulai, sampai], jam, a dan b: [pilihan, jejak, baris]. */
export const SIMPANG = [
  { id: 'kardus', hari: [4, 6], jam: [11, 17], di: [-.6, -27.4], siapa: 'ida', nama: 'Kardus penghuni lama', tujuan: 'Bu Ida mau membuang kardus penghuni lama kamarmu. Dia ada di gang, sampai jam 17.00',
    baris: [['ida', 'Ini punya yang dulu di kamar tiga. Tukang loak sudah nunggu. Ambil satu, sisanya saya jual.'], layar('Di dalam kardus ada sepasang sandal, dan kain oranye yang dilipat rapi.')],
    a: ['Ambil sandalnya', 'sandal', [layar('Ukurannya sama dengan kakimu. Di bawah solnya ada kertas: kuitansi sewa, untuk bulan depannya.'), ['ida', 'Bulan depan? (membaca lagi) Orang yang mau kabur enggak bayar di depan. Saya baru sadar sekarang.']]],
    b: ['Ambil kain oranyenya', 'rompi', [layar('Rompi. Di punggungnya ada angka 1, dijahit tangan.'), ['ida', 'Itu dari sebelum Rompal punya anak buah. (melipat tangan) Berarti yang ini anak buah pertamanya. Atau bukan. Saya cuma punya kos.']]] },
  { id: 'orangnya', hari: [9, 12], jam: [8, 17], di: [-3.6, 3.2], siapa: 'yanto', orang: [['sum', .9, .7, 0]], nama: 'Dua orang yang ingat', tujuan: 'Mbak Sum dan Mas Yanto sama-sama ingat penghuni lama kamarmu. Ingatannya beda. Tanya di pangkalan',
    baris: [['sum', 'Yang di kamar tiga dulu itu? Orang paling baik satu gang.'], ['yanto', 'Kata bapak saya, bukan begitu ceritanya, Mbak.'], layar('Dua-duanya menunggu kamu bertanya. Satu saja yang sempat bercerita, karena penumpang Mas Yanto sudah melambai.')],
    a: ['Dengarkan Mbak Sum', 'surat', [['sum', 'Waktu saya kecil, dia yang menulis surat orang-orang sini. Surat ke kampung, surat minta maaf, surat minta tempo. Enggak mau dibayar.'], ['sum', 'Jadi dia tahu utang semua orang. (diam) Baru kepikiran sekarang, buat apa.']]],
    b: ['Dengarkan Mas Yanto', 'ketuk', [['yanto', 'Bapak saya dulu ditagih tiap tanggal 10. Yang nagih orang kamar tiga. Tiga ketukan, sopan, enggak pernah teriak.'], ['yanto', 'Tapi tiap habis dia datang, utang Bapak malah berkurang. Bapak enggak pernah berani tanya kenapa.']]] },
  { id: 'tembok', hari: [14, 18], jam: [8, 17.5], di: [-19, -56], siapa: null, orang: [[0, 1.2, .3, 0]], nama: 'Tembok yang mengelupas', tujuan: 'Sesudah banjir, cat tembok dekat masjid mengelupas. Ada gambar di baliknya',
    baris: [layar('Banjir membuat cat temboknya mengelupas. Di baliknya ada dua gambar lama, dari kuas yang sama. Petugas cat sudah datang dengan rol dan ember.'), ['petugas', 'Harus putih lagi sebelum sore. Silakan kalau mau lihat. Satu sisi saja, sisi satunya sudah saya mulai.']],
    a: ['Lihat sisi yang bergambar anak', 'gambar', [layar('Seorang anak berdiri memegang koper yang lebih besar dari badannya. Di bawahnya ada tulisan yang kamu kenal.'), layar('“Kalau kamu sampai di sini, berarti aku gagal.”'), layar('Catnya baru dibuat orang itu dulu sekali. Tapi baju anak itu mirip baju yang kamu pakai waktu turun dari bis.')]],
    b: ['Lihat sisi yang bergambar bibir', 'bibir', [layar('Bibir merah tersenyum. Garisnya lebih lembut dari yang di spanduk. Yang ini masih kelihatan seperti senyum seseorang.'), ['petugas', 'Itu yang pertama. Kata mandor saya, pelukisnya orang gang sini. Dibayar tiga ratus perak, untuk koperasi. Koperasinya dulu betulan menolong.']]] },
  { id: 'arsip', hari: [19, 21], jam: [8, 15], di: [-83, 12.4], siapa: 'petugas', nama: 'Arsip kamar nomor tiga', tujuan: 'Layanan warga membuang arsip lama. Ada map bertuliskan “Kamar 3”. Sampai jam 15.00',
    baris: [['petugas', 'Arsip lama mau dihancurkan. Dilihat boleh, satu map per orang per seumur hidup. Itu aturan.'], layar('Ada dua map bertuliskan “Gang Sempit, kamar 3”. Yang satu berjudul LAPORAN. Yang satu berjudul PENERIMAAN.')],
    a: ['Buka map LAPORAN', 'lapor', [layar('Laporan penagihan paksa di Gang Sempit, tanggal 30. Lengkap: nama, jam, jumlah. Capnya biru: “diproses”.'), layar('Di bawahnya: “Pelapor harap datang kembali tanggal 32.”'), ['petugas', 'Oh, itu. Beliau datang, kok. Kami yang tutup.']]],
    b: ['Buka map PENERIMAAN', 'terima', [layar('Tanda terima uang dari koperasi milik Senyum Rakyat, tanggal 31. Jumlahnya cukup untuk satu keluarga hidup setahun.'), layar('Di kolom keperluan, dengan tulisan yang rapi: “pulang”.'), ['petugas', 'Banyak yang nerima begitu. Yang jarang, yang nulis alasannya.']]] },
  { id: 'malam31', hari: [24, 26], jam: [18.3, 21], di: [-.3, -6.6], siapa: 'tini',  nama: 'Cerita malam tanggal 31', tujuan: 'Bu Tini dan Bang Rompal ada di gang malam penghuni lama itu hilang. Tanya salah satu, sesudah magrib',
    baris: [layar('Bu Tini menyapu depan warung. Bang Rompal lewat, lalu berhenti. Kamu bertanya soal malam itu, dan dua-duanya berhenti bergerak.'), ['rompal', 'Tanya Abang saja. Abang di sana.'], ['tini', 'Saya juga di sana. Di balik pintu.'], layar('Yang satu tidak akan bicara di depan yang lain.')],
    a: ['Tanya Bu Tini', 'tini', [['tini', 'Dia berdiri di mulut gang, memanggil kami satu-satu. Nama saya yang pertama.'], ['tini', 'Pintu saya yang pertama dikunci. (menyapu tempat yang sudah bersih) Dia minta ditemani, atau menyuruh kami sembunyi. Sampai sekarang saya enggak tahu yang mana.']]],
    b: ['Tanya Bang Rompal', 'rompal', [['rompal', 'Dia berdiri di depan gerobak kami. Orang bilang menghalangi. Ada juga yang bilang memberi jalan.'], ['rompal', '(tersenyum, lalu tidak) Dari jauh sama saja. Dari dekat, dia menangis. Abang waktu itu masih muda, Abang yang dorong gerobaknya.']]] },
  { id: 'titipan', hari: [29, 30], jam: [11, 15], di: [11.4, -17.8], siapa: 'kakek', nama: 'Titipan Kakek Darmo', tujuan: 'Kakek Darmo memanggilmu. Ada titipan yang disimpannya lama sekali. Sampai jam 15.00',
    baris: [['kakek', 'Dia titip dua amplop. Katanya, kasih ke orang yang kopernya sama. Tapi cuma boleh satu.'], ['kamu', 'Yang satunya?'], ['kakek', 'Saya bakar. Dia yang minta. Katanya, kalau kamu baca dua-duanya, kamu enggak akan memaafkan siapa pun.'], layar('Satu amplop tebal dan bercap. Satu lagi tipis, dengan alamat rumahmu.')],
    a: ['Ambil yang bercap', 'lunas', [layar('Kuitansi. “Lunas, semua pintu, Gang Sempit. Dibayar dengan kepergian.” Ada dua tanda tangan. Satu berbentuk bibir. Satu lagi tulisan di kertasmu.'), ['kakek', 'Setahun sesudah itu enggak ada yang mengetuk. Kami kira kami beruntung.']]],
    b: ['Ambil yang beralamat rumahmu', 'kirim', [layar('“Kalau aku pulang, jangan tanya dari mana uangnya. Kalau aku tidak pulang, jangan tanya siapa yang membawanya.”'), layar('Tidak ada namanya. Perangkonya sudah ditempel. Suratnya tidak pernah dikirim.'), ['kakek', 'Lho. Jadi Ibumu enggak pernah tahu?']]] },
];
const simpangTerbuka = (g) => SIMPANG.find((k) => g.s.hari >= k.hari[0] && g.s.hari <= k.hari[1] && g.jam() >= k.jam[0] && g.jam() < k.jam[1] && !J(g)[k.a[1]] && !J(g)[k.b[1]]);
const simpang = (k) => (g) => ({ baris: k.baris, pilihan: [...[k.a, k.b].map(([t, id, isi]) => ({ t, aksi: () => { temukan(g, id); g.lewat(15); return { baris: [...isi, layar('Yang satunya tidak akan pernah kamu tahu. Barangkali ada orang lain yang tahu.')] }; } })), { t: 'Nanti saja' }] });
/** Titik jejak yang terbuka hari ini, untuk peta dan penanda di layar. */
export function titikJejak(g) { const k = simpangTerbuka(g); return k ? [{ id: 'jejak', nama: k.nama, di: k.di, r: 1.7, siapa: k.siapa, orang: k.orang, node: simpang(k), wajib: false, tujuan: k.tujuan }] : []; }

// ---- jejak yang datang sendiri, paling banyak satu tiap pagi ------------------------------------------------
const PAGI = [
  ['kertas', (g) => g.s.hari >= 2, () => []],
  ['tulisan', (g) => g.s.hari >= 31, () => []],
  ['koper', (g) => g.s.hari >= 14, (g) => (g.s.cerita.q?.banjir === 'bantu' ? [] : [['kakek', 'Koper yang kamu selamatkan semalam itu. (lama) Saya pernah digendong orang yang kopernya begitu. Stikernya juga dikerok.']])],
  ['ibu', (g) => g.s.hari >= 20, () => [layar('Ada pesan dari Ibu, subuh tadi: “Kamar pertamamu di sana nomor berapa, Nak?” Kamu membalas: tiga.'), layar('Tulisan “sedang mengetik” muncul, hilang, lalu muncul lagi. Pesannya tidak pernah datang.')]],
  ['kontak', (g) => g.s.hari >= 25 && g.s.cerita.q?.atap === 'pinjol', () => []],
  ['mobil', (g) => g.s.cerita.q?.setoran === 'telusuri', () => [layar('Kamu memutar lagi rekaman semalam. Sesudah kaca mobil naik, masih ada suaranya, pelan sekali.'), ['mobil', 'Anaknya? Biarkan. Kita masih berutang sama bapaknya.']]],
  ['nomor', (g) => !!g.s.misi.markas && g.s.misi.markas !== 'biar', () => [layar('Satu baris dari lantai 3 tertinggal di kepalamu. Nasabah nomor 000001. Alamat: Gang Sempit, kamar 3.'), layar('Di kolom statusnya: “jangan pernah ditagih”.')]],
  ['gun', (g) => !!g.s.cerita.q?.bos, () => [layar('Di bawah pintumu ada kartu dari Om Gun, tulisannya miring:'), layar('“Dulu ada orang kamar tiga yang juga menjatuhkan anak buah saya. Saya tawari kerja yang sama. Dia bilang iya.”')]],
];
export function pagiJejak(g) { const l = PAGI.find(([id, syarat]) => !J(g)[id] && syarat(g)); if (!l) return []; const baris = l[2](g); temukan(g, l[0]); return baris; }

// ---- teori: pertanyaan terakhir sebelum Malam Penagihan -----------------------------------------------------
/** pendek: untuk poster dan kartu. bantah: tiap teori punya lubangnya. kertas: yang dilakukan pemain dengan kertas itu di akhir. */
export const TEORI = {
  melawan: { t: 'Dia melawan mereka, sendirian', pendek: 'Bapak melawan sendirian', bantah: 'Orang yang melawan biasanya meninggalkan darah, atau koran. Dia meninggalkan tanda tangan.', kertas: 'Kertas 31 kotak itu kamu selipkan lagi ke celah dinding, untuk orang berikutnya.' },
  menjual: { t: 'Dia menjual gang ini, lalu pulang', pendek: 'Bapak menjual gang ini', bantah: 'Kalau dijual, kenapa dia repot-repot menulis petunjuk buat kamu?', kertas: 'Kertas 31 kotak itu kamu sobek jadi dua. Separuhnya tetap kamu simpan.' },
  menukar: { t: 'Dia menukar dirinya dengan utang satu gang', pendek: 'Bapak menukar dirinya', bantah: 'Setahun, Nak. Cuma setahun enggak ada yang mengetuk. Kalau itu harganya, dia ditipu. Atau dia tahu.', kertas: 'Kertas 31 kotak itu kamu lipat kecil, dan kamu simpan bersama kuitansi.' },
  masih: { t: 'Dia belum selesai. Dia masih di sini', pendek: 'Bapak masih di sini', bantah: '(lama sekali) Waktu kamu datang, kotak pertamanya sudah dicoret. Tintanya masih baru.', kertas: 'Kertas 31 kotak itu kamu tinggal di meja, dengan pulpen di atasnya. Siapa tahu.' },
};
/** Disambung ke percakapan pagi hari ke-31. */
export const tanyaTeori = (g) => (g.s.hari !== 31 || g.s.cerita.teori ? null : {
  baris: [layar(`Jejak yang kamu pegang: ${jejakku(g).length} dari ${JUMLAH_JEJAK}. Sisanya dipegang orang lain, atau tidak dipegang siapa-siapa.`), ['kakek', 'Jadi menurutmu, apa yang dilakukan Bapakmu malam itu?']],
  pilihan: Object.entries(TEORI).map(([id, k]) => ({ t: k.t, aksi: () => { g.s.cerita.teori = id; return { baris: [['kakek', k.bantah], ['kakek', 'Tapi itu jawabanmu. Saya simpan.']] }; } })),
});
export const teoriku = (g) => (TEORI[g.s.cerita.teori] ? `Teoriku: ${TEORI[g.s.cerita.teori].pendek}. Jejak ${jejakku(g).length} dari ${JUMLAH_JEJAK}` : null);
/** Baris terakhir season, sesudah koper dikemas. */
export const akhirBapak = (g) => [...(TEORI[g.s.cerita.teori] ? [layar(TEORI[g.s.cerita.teori].kertas)] : []), layar('Ponselmu bergetar. Pesan dari nomor yang tidak kamu kenal. Isinya cuma satu angka.'), layar('“32.”')];
