import { ATUR, rp } from './data.js';
import { TEMPAT } from './peta.js';

// Kerja yang tidak pakai kendaraan: jaga toko, jaga stand es teh, dan jualan keliling. Angkanya di ATUR.

export const kocok = (g, a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(g.acak() * (i + 1)) % (i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };
/** Alasan tidak bisa mulai kerja di tempat sampai jam sekian, atau false. */
export function tidakBisa(g, selesai, apa) {
  if (apa === 'toko' && g.bajuKotor()) return 'Bajumu kotor. Bosnya menunjuk pengharum ruangan';
  const s = g.s;
  return s.buron ? 'Wajahmu ada di grup warga' : apa !== 'gerobak' && s.nama < 2 ? 'Namamu belum cukup baik untuk pegang uang orang' : s.antar || s.ojek ? 'Selesaikan dulu pesananmu' : s.motor.ada || s.sewaan ? 'Kembalikan dulu kendaraannya' : s.curian ? 'Kamu masih pegang milik orang' : s.jualan ? 'Daganganmu mau ditaruh di mana'
    : s.tenaga < 20 ? 'Kamu sudah terlalu capek' : s.shift[apa] ? 'Hari ini sudah' : apa !== 'gerobak' && g.jam() < 6.5 ? 'Belum buka' : selesai > 19.5 && 'Sudah kesorean';
}
/** Jalankan langkah satu per satu. Tiap langkah menerima lanjut(baris): isi yang dibaca sebelum langkah berikutnya. */
export function rangkai(g, menit, langkah, akhir) {
  const ke = (i, awal) => { if (i) g.lewat(menit); const n = i < langkah.length ? langkah[i]((baris = []) => ke(i + 1, baris)) : akhir(); return { ...n, baris: [...awal, ...n.baris] }; };
  return ke(0, []);
}

// ---- jaga toko -----------------------------------------------------------------------
const BELANJA = [['sabun, sampo, dan satu lagi yang disembunyikan di bawah sabun', 17, 50], ['beras dua kilo', 28, 100], ['mi lima dan telur setengah', 26, 50], ['kopi sachet satu renceng', 13, 20], ['popok ukuran besar', 47, 100], ['lampu, karena yang lama sudah pasrah', 34, 50], ['minyak goreng satu liter', 19, 100]];
const kembalian = ([apa, harga, uang]) => (g, k, lanjut) => {
  const benar = uang - harga, pilih = kocok(g, [benar, benar + 10, benar > 10 ? benar - 10 : benar + 1]);
  return { baris: [['pembeli', `(menaruh ${apa})`], ['layar', `Belanjanya ${rp(harga)}. Uangnya ${rp(uang)}. Mesin kasirnya sedang diperbaiki sejak Lebaran.`]], pilihan: pilih.map((n) => ({ t: `Kembalikan ${rp(n)}`, aksi: () => {
    if (n === benar) return lanjut([['pembeli', 'Pas. Tumben ada yang pas.']]);
    k.potong += ATUR.toko.potong; return lanjut(n > benar ? [['pembeli', '(menghitung, lalu berjalan lebih cepat)'], ['layar', `Kembaliannya kelebihan. Nanti dipotong ${rp(ATUR.toko.potong)}.`]] : [['pembeli', 'Kurang ini. Saya bilang ke bosnya, ya. Bukan ngadu, laporan.'], ['layar', `Kembaliannya kurang. Nanti dipotong ${rp(ATUR.toko.potong)}.`]]);
  } })) };
};
const URUSAN = [
  (g, k, lanjut) => ({ baris: [['pembeli', 'Susu buat anak saya. Uangnya kurang tiga ribu. Boleh besok?'], ['layar', 'Di dinding ada tulisan: “Hari ini bayar, besok boleh utang.”']], pilihan: [
    { t: 'Tutup kurangnya dari uangmu', harga: 3, aksi: () => { g.bayar(3, 'Menutup kurangnya pembeli'); g.s.tanda.susu = true; g.namaBaik(1); return lanjut([['pembeli', 'Nanti saya ganti. Muka saya diingat, ya, jangan nominalnya.']]); } },
    { t: 'Biarkan, tidak dicatat', aksi: () => { g.s.tanda.susu = true; if (g.acak() < .5) { k.potong += ATUR.toko.potong; k.ketahuan = true; } else g.s.jejakKotor++; return lanjut([['pembeli', 'Makasih. (susunya dimasukkan ke dalam jaket, bukan ke tas)']]); } },
    { t: 'Tidak bisa, maaf', aksi: () => lanjut([['pembeli', 'Enggak apa-apa. Dia sudah biasa teh.'], ['layar', 'Susunya kamu kembalikan ke rak. Rasanya lebih berat dari waktu diambil.']]) }] }),
  (g, k, lanjut) => ({ baris: [['layar', 'Seorang anak memasukkan roti ke dalam bajunya. Rotinya ikut bernapas.']], pilihan: [
    { t: 'Tegur pelan, suruh taruh lagi', aksi: () => lanjut([['bocah', '(menaruh roti) Saya cuma ngecek, Bang. Muat apa enggak.']]) },
    { t: 'Bayarkan rotinya', harga: 8, aksi: () => { g.bayar(8, 'Roti buat anak kecil'); g.s.tanda.roti = 'bayar'; g.namaBaik(1); return lanjut([['bocah', 'Ini dua, Bang. Adik saya juga ngecek.'], ['layar', 'Kamu bayar satu. Yang satu lagi dia taruh sendiri.']]); } },
    { t: 'Teriak maling', aksi: () => { g.s.tanda.roti = 'teriak'; g.s.jejakKotor++; g.namaBaik(-1); return lanjut([['layar', 'Enam orang datang dalam sepuluh detik. Untuk banjir kemarin, mereka datang dua hari.'], ['bocah', '(tidak bilang apa-apa)']]); } },
    { t: 'Pura-pura tidak lihat', aksi: () => { k.potong += 8; return lanjut([['layar', 'Dia melihat kamu tidak melihat. Rotinya dipotong dari upahmu.']]); } }] }),
  (g, k, lanjut) => ({ baris: [['bos', '(lewat telepon) Roti di rak bawah itu tanggalnya kemarin. Labelnya ada di laci. Tempel yang baru, saya tambah lima belas.']], pilihan: [
    { t: 'Tempel label baru', aksi: () => { k.tambah += 15; g.s.jejakKotor++; g.s.tanda.label = true; return lanjut([['layar', 'Tanggalnya jadi minggu depan. Rotinya tidak tahu.']]); } },
    { t: 'Buang rotinya', aksi: () => { k.potong += 10; g.namaBaik(1); return lanjut([['bos', 'Kamu ini jaga toko apa jaga hati nurani? Potong sepuluh.'], ['layar', 'Ibu-ibu di antrean mendengar semuanya.']]); } },
    { t: 'Taruh di keranjang “murah, makan hari ini”', aksi: () => lanjut([['bos', 'Kejujuran kok dijual. (diam) Laku?'], ['layar', 'Laku. Habis dalam sejam.']]) }] }),
  (g, k, lanjut) => ({ baris: [['preman', 'Kopi dua. Ditulis saja.'], ['kamu', 'Ditulis atas nama siapa?'], ['preman', 'Atas nama keamanan.']], pilihan: [
    { t: 'Minta dibayar', aksi: () => { if (g.acak() < Math.min(.85, .25 + g.s.nama * .1)) { g.namaBaik(1); return lanjut([['layar', 'Dua orang di antrean berhenti memilih dan ikut melihat.'], ['preman', '(menaruh uang) Bercanda. Sama orang baru memang begitu.']]); } k.potong += ATUR.toko.potong; return lanjut([['preman', '(menjatuhkan satu rak permen) Aduh. Licin.'], ['layar', `Rak yang jatuh dipotong ${rp(ATUR.toko.potong)}.`]]); } },
    { t: 'Kasih saja', aksi: () => { k.potong += 10; return lanjut([['preman', 'Nah. Tokonya aman. Sampai besok.'], ['layar', 'Kopinya dipotong dari upahmu.']]); } }] }),
];
/** Berdiri di depan minimarket. */
export function toko(g) {
  const T = ATUR.toko, mulai = (jam) => () => {
    g.s.shift.toko = true; const k = { potong: 0, tambah: 0, ketahuan: false }, n = jam / 4, hitung = kocok(g, BELANJA).slice(0, n * 2).map(kembalian), urus = kocok(g, URUSAN).slice(0, n + (n > 1 ? 1 : 0)), isi = []; while (hitung.length || urus.length) isi.push(...hitung.splice(0, 1), ...urus.splice(0, 1));
    const upah = T.upah * jam / 8;
    return rangkai(g, jam * 60 / isi.length, isi.map((f) => (lanjut) => f(g, k, lanjut)), () => {
      g.lelah(T.lelah * jam / 8); const bersih = Math.max(0, upah - k.potong + k.tambah); if (bersih) g.dapat(bersih, 'Jaga toko');
      return { baris: [...(k.ketahuan ? [['bos', 'Susunya berkurang satu. Uangnya tidak bertambah satu. Saya pandai matematika.']] : []), ['bos', k.potong ? `Upahmu ${rp(upah)}, potongannya ${rp(k.potong)}.${k.tambah ? ` Labelnya ${rp(k.tambah)}.` : ''} Ini ${rp(bersih)}. Belajar itu memang bayar.` : `Lengkap, ${rp(bersih)}. Uangnya pas semua. Saya jadi curiga, tapi senang.`]] };
    });
  };
  return { baris: [['bos', 'Penjaga saya izin. Neneknya meninggal lagi, yang keempat. Kamu bisa menghitung kembalian?'], ['bos', `Delapan jam ${rp(T.upah)}, setengah hari ${rp(T.upah / 2)}. Salah kembalian, potong ${rp(T.potong)}.`]], pilihan: [
    { t: 'Jaga delapan jam', kunci: tidakBisa(g, g.jam() + 8, 'toko'), aksi: mulai(8) }, { t: 'Jaga empat jam', kunci: tidakBisa(g, g.jam() + 4, 'toko'), aksi: mulai(4) },
    ...[['Roti cokelat', 6, 'roti', 'Sensornya berbunyi waktu kamu lewat. Kamu sudah bayar, tapi tetap merasa bersalah.'], ['Nasi kepal, dimakan di teras', 9, null, 'Isinya ayam, kata bungkusnya. Bungkusnya dibuat jauh dari ayam.']].map(([t, harga, bawa, kata]) => ({ t, harga, pokok: true, kunci: bawa && g.s.koper.length >= 12 && 'Tasmu penuh', aksi: () => { g.bayar(harga, 'Minimarket', 'pokok'); if (bawa) g.ambil(bawa); else { g.lewat(5); g.makan(20); } return { baris: [['layar', kata]] }; } })),
    { t: 'Lihat-lihat saja' }] };
}

// ---- jaga stand es teh ---------------------------------------------------------------
const JENIS = ['teh manis', 'teh tawar', 'teh susu', 'es jeruk'], JEDA = ['Sebuah truk lewat dan ikut mengobrol selama setengah menit.', 'Orang di belakangnya menawar harga plastik.', 'Lalat datang. Kamu mengusirnya. Dia mengajak saudaranya.', 'Ada yang bertanya jalan ke terminal, lalu bertanya lagi, lalu pulang.'];
const pesanan = (jeda) => (g, k, lanjut) => {
  const [a, b, c] = kocok(g, JENIS), n = 2 + Math.floor(g.acak() * 2), m = 1 + Math.floor(g.acak() * 2), tulis = (x, y, p, q) => `${x} ${p}, ${y} ${q}`, benar = tulis(n, m, a, b), salah = [tulis(m === n ? n + 1 : m, n, a, b), tulis(n, m, a, c)];
  return { baris: [['pembeli', `Bang, ${benar}. Yang satu jangan pakai sedotan, orangnya belum datang.`], ['layar', jeda], ['pembeli', 'Mana, Bang? Yang saya pesan tadi.']], pilihan: kocok(g, [benar, ...salah]).map((t) => ({ t: t[0].toUpperCase() + t.slice(1), aksi: () => {
    if (t === benar) { k.gelas += 9; return lanjut([['pembeli', 'Betul! Saya sendiri sudah lupa. (memanggil teman-temannya)']]); } k.gelas += 3; return lanjut([['pembeli', 'Bukan ini. Ya sudah, haus.'], ['layar', 'Yang antre di belakangnya pindah ke sebelah.']]);
  } })) };
};
const ES = (g, k, lanjut) => ({ baris: [['layar', 'Es tinggal separuh, mataharinya masih penuh.']], pilihan: [
  { t: 'Beli es balok lagi', harga: 10, aksi: () => { g.bayar(10, 'Es balok'); k.gelas += 6; return lanjut([['pembeli', 'Nah, ini baru dingin. Tadi cuma niatnya.']]); } },
  { t: 'Encerkan tehnya biar cukup', aksi: () => { k.gelas += 6; g.s.jejakKotor++; if (g.acak() < .5) g.namaBaik(-1); return lanjut([['pembeli', '(menatap gelas) Ini teh, atau pernah kenal teh?']]); } },
  { t: 'Bilang esnya habis', aksi: () => lanjut([['pembeli', 'Jujur amat. Besok saya balik.'], ['layar', 'Beberapa orang pergi. Tidak ada yang marah.']]) }] });
const HAUS = (g, k, lanjut) => ({ baris: [['bocah', 'Bang, air putih gratis, enggak?'], ['layar', 'Dia membawa karung botol bekas. Karungnya lebih besar dari dia.']], pilihan: [
  { t: 'Kasih es teh, kamu yang bayar', harga: 4, aksi: () => { g.bayar(4, 'Es teh buat anak kecil'); g.s.tanda.haus = 'kasih'; g.namaBaik(1); return lanjut([['bocah', '(minum tanpa berhenti) Gelasnya boleh buat saya? Ini laku.']]); } },
  { t: 'Kasih air putih', aksi: () => { k.gelas = Math.max(0, k.gelas - 1); return lanjut([['bocah', 'Makasih, Bang. Dingin. Beneran gratis?']]); } },
  { t: 'Bukan tempat minta-minta', aksi: () => { g.s.tanda.haus = 'tolak'; g.namaBaik(-1); return lanjut([['bocah', 'Iya, Bang. (mengambil gelas bekas di dekat kakimu) Ini boleh?']]); } }] });
/** Stand es teh di depan pasar. */
export function stand(g) {
  const T = ATUR.stand;
  const mulai = () => {
    g.s.shift.stand = true; const k = { gelas: 4 }, isi = [pesanan(JEDA[0]), ES, pesanan(JEDA[1]), HAUS, pesanan(JEDA[2])], menit = T.jam * 60 / isi.length;
    return rangkai(g, menit, isi.map((f) => (lanjut) => f(g, k, lanjut)), () => { g.lelah(T.lelah); const uang = T.pokok + T.perGelas * k.gelas; g.dapat(uang, 'Jaga stand es teh'); return { baris: [['bos', `${k.gelas} gelas. Pokoknya ${rp(T.pokok)}, komisinya ${rp(T.perGelas * k.gelas)}. ${k.gelas > 30 ? 'Besok datang lagi. Yang biasa jaga di sini malah minum sendiri.' : 'Lumayan. Kemarin yang jaga malah jual gelasnya.'}`]] }; });
  };
  return { baris: [['bos', `Jaga stand es teh, ${T.jam} jam. Pokoknya ${rp(T.pokok)}, tambah ${rp(T.perGelas)} tiap gelas.`], ['bos', 'Yang penting ingat pesanan orang. Mereka sendiri suka lupa.']], pilihan: [
    { t: 'Jaga stand', kunci: tidakBisa(g, g.jam() + T.jam, 'stand'), aksi: mulai },
    { t: 'Beli es teh', harga: 4, pokok: true, aksi: () => { g.bayar(4, 'Es teh', 'pokok'); g.lewat(3); g.makan(9); return { baris: [['bos', 'Manis, kan? Gulanya yang mahal. Tehnya cuma saksi.']] }; } }, { t: 'Tidak dulu' }] };
}

// ---- jualan keliling -----------------------------------------------------------------
export function agen(g) {
  const s = g.s, J = ATUR.jualan, j = s.jualan;
  if (j) { const balik = Math.floor(j.sisa * J.modal / J.isi / 2); return { baris: [['agen', `Laku ${j.laku}, sisa ${j.sisa}. ${j.laku > j.sisa ? 'Kakimu bagus.' : 'Jangan berdiri di sini terus. Di sini semua orang jualan.'}`]], pilihan: [
    { t: `Kembalikan sisanya, terima ${rp(balik)}`, aksi: () => { g.kembaliDagangan(balik); return { baris: [['agen', 'Barang kembali, harganya separuh. Yang separuh lagi pengalaman.']] }; } },
    { t: j.mahal ? `Turunkan harga jadi ${rp(J.harga[0])}` : `Naikkan harga jadi ${rp(J.harga[1])}`, aksi: () => { j.mahal = !j.mahal; return { baris: [['agen', j.mahal ? 'Berani. Cari yang buru-buru, jangan yang bawa kalkulator.' : 'Nah, itu harga manusia.']] }; } }, { t: 'Jualan lagi' }] }; }
  const tidak = s.buron ? 'Wajahmu ada di grup warga' : s.shift.jualan >= J.kali ? 'Stoknya habis untuk hari ini' : s.antar || s.ojek && s.ojek.tahap !== 'tawar' ? 'Selesaikan dulu pesananmu' : g.penuh() ? 'Tanganmu penuh' : g.jam() >= 20 && 'Sudah tutup buku';
  const ambil = (mahal) => () => ({ baris: [['agen', 'Tisu dan air. Orang Jakarta selalu keringetan atau nangis.'], ['layar', `${J.isi} barang. Dekati orang lewat, lalu tawarkan. Sekolah ramai pagi dan siang, halte waktu berangkat dan pulang kerja, terminal malam.`]], selesai: () => g.ambilDagangan(mahal) });
  return { baris: [['agen', `Modal ${rp(J.modal)}, isinya ${J.isi}. Mau dijual berapa, urusanmu sama Tuhan.`]], pilihan: [
    { t: `Ambil, jual ${rp(J.harga[0])} satu`, harga: J.modal, kunci: tidak, aksi: ambil(false) }, { t: `Ambil, jual ${rp(J.harga[1])} satu`, harga: J.modal, kunci: tidak, aksi: ambil(true) }, { t: 'Tidak dulu' }] };
}
/** Peluang orang mau membeli di titik ini pada jam ini. */
export function ramaiPembeli(x, z, jam) {
  let d = 50, id = ''; for (const [k, t] of Object.entries(TEMPAT)) { const l = t.lahan, a = l ? Math.hypot(Math.max(l[0] - x, 0, x - l[1]), Math.max(l[2] - z, 0, z - l[3])) : Math.hypot(t.di[0] - x, t.di[1] - z); if (a < d && ATUR.jualan.tempat[k]) { d = a; id = k; } }
  const t = ATUR.jualan.tempat[id]; if (!t) return ATUR.jualan.biasa; const puncak = t.jam.some(([a, b]) => jam >= a && jam < b); return puncak ? t.ramai : t.sepi;
}
const BELI = ['Satu. Buat jaga-jaga.', 'Tisunya. Bukan buat nangis.', 'Air. Yang dingin? Ya sudah, yang ada.', 'Kembaliannya ambil. Bercanda, sini.'], TOLAK = ['Enggak dulu, Mas.', 'Saya juga jualan.', '(mengangkat tangan sebelum kamu bicara)', 'Sudah punya. Dari orang yang tadi.'], MAHAL = ['Segitu? Di warung separuhnya.', 'Itu air apa parfum?'];
/** Tawarkan ke satu orang. Mengembalikan kalimat orangnya. */
export function tawarkan(g, x, z) {
  const j = g.s.jualan, J = ATUR.jualan, p = ramaiPembeli(x, z, g.jam()) * (j.mahal ? J.mahalMau : 1), pilih = (a) => a[Math.floor(g.acak() * a.length) % a.length]; g.lewat(J.menit);
  if (g.acak() < p) { g.laku(1 + (g.acak() < J.dua && j.sisa > 1 ? 1 : 0)); return pilih(BELI); }
  return pilih(j.mahal && g.acak() < .6 ? MAHAL : TOLAK);
}
export function razia(g, kena = () => {}) {
  const J = ATUR.jualan; return { baris: [['satpol', 'Selamat siang. Dilarang berjualan di sini.'], ['kamu', 'Yang di sebelah sana juga jualan, Pak.'], ['satpol', 'Yang di sana sudah kenal.']], pilihan: [
    { t: 'Lari', aksi: () => { g.lelah(12); if (g.acak() < J.lolos) return { baris: [['layar', 'Kamu lari dua blok. Petugasnya berhenti di blok pertama, sepatunya baru.']] }; g.s.jejakKotor++; g.hilangDagangan(); g.namaBaik(-1); return { baris: [['satpol', 'Lari bawa air satu kardus. Semangatnya saya catat, barangnya saya bawa.']], selesai: kena }; } },
    { t: 'Serahkan dagangannya', aksi: () => { g.hilangDagangan(); return { baris: [['satpol', 'Barang bukti. (membuka satu botol) Barang buktinya dingin.']], selesai: kena }; } },
    { t: 'Bayar “uang ketertiban”', harga: J.suap, aksi: () => { g.bayar(J.suap, 'Uang ketertiban'); g.s.jejakKotor++; return { baris: [['satpol', 'Nah, sekarang kita sudah kenal.']] }; } }] };
}
