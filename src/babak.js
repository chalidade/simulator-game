import { nilaiUsaha } from './usaha-besar.js';
import { ATUR, rp } from './data.js';
import { TEMPAT } from './peta.js';
import { rumahku } from './rumah.js';
import { JUDUL_JALAN, PAGI_JALAN, QUEST_JALAN, ingatJalan, kabarArah, tutupBos } from './jalan.js';

// Babak 2 (Terjepit) dan Babak 3 (Penagihan), dari Naskah Season 1. Uang dalam ribuan rupiah.
// Keputusannya disimpan di s.cerita.q: id ke jawaban, dan s.cerita.bukti: bukti selain kuitansi seragam yang ada di koper.
export const BABAK = {
  aman: 25, perantara: 50, pintu: 100, banjir: 150, gerobak: 100, slot: { pinjam: 200, menang: 300, kalah: 700, utang: 200 }, kampung: 500, dodi: 300,
  atap: 400, jual: 200, iuran: 100, pengumpul: 500, jatah: 200, kabar: 250, bukti: 4, nama: 8, jejak: 3,
  tamat: { bongkar: [300, 500], damai: [500, 750], ikut: [25000, 750] },      // [uang, utang yang hilang]
  ending: { terusir: 1250, sisa: 200, nama: 2, utang: 500, naik: 500, sehat: 3 }, koper: { sehat: 4, utang: 2000, uang: 1500 },
};
const B = BABAK, layar = (t) => ['layar', t], q = (g) => (g.s.cerita.q ??= {});
export const BUKTI = { kuitansi: 'Kuitansi seragam dari ruko', dodi: 'Catatan Dodi: nama, jam, dan nomor penagih', buku: 'Foto semua halaman buku kecil Bang Rompal', suara: 'Rekaman suara dari dalam mobil', warga: 'Kuitansi warga yang ditagih dua kali', data: 'Salinan data penagihan SenyumCash dari lantai 3', tas: 'Foto kuitansi kosong dari tas Bang Rompal', gun: 'Daftar lapak Om Gun, dengan nama Bang Rompal' };
export const buktiku = (g) => [...(g.punya('kuitansi') ? ['kuitansi'] : []), ...(g.s.cerita.bukti ?? [])];
export const dapatBukti = (g, ...id) => { const l = (g.s.cerita.bukti ??= []); for (const i of id) if (!l.includes(i)) l.push(i); g.kabar(`Bukti: ${buktiku(g).length} dari ${Object.keys(BUKTI).length}`, 'baik'); };
const sakit = (g, n = 1) => { g.s.sehat = Math.max(1, g.s.sehat - n); g.kabar('Sehatmu turun', 'buruk'); };
const pilih = (g, id, jawab) => { q(g)[id] = jawab; kabarArah(g, id, jawab); };
const diGang = (g) => g.s.rumah.id === 1;

/** Sambung satu percakapan dengan percakapan berikutnya. */
export function sambung(g, node, lalu) {
  if (!node) return lalu();
  if (node.pilihan) return { ...node, pilihan: node.pilihan.filter(Boolean).map((p) => ({ ...p, aksi: () => sambung(g, p.aksi?.(g), lalu) })) };
  const n = lalu(); return { ...n, adegan: node.adegan ?? n.adegan, sesudah: node.sesudah ?? n.sesudah, baris: [...node.baris, ...n.baris], selesai: () => { node.selesai?.(); n.selesai?.(); } };
}
/** Utang yang dihapus Bang Rompal: utang kepadanya dulu, lalu yang paling besar. Mengembalikan jumlah yang hilang. */
export function hapusUtang(g, n) {
  const awal = g.totalUtang(), urut = [...g.s.utang].sort((a, b) => /Rompal/.test(b[0]) - /Rompal/.test(a[0]) || b[1] - a[1]);
  for (const u of urut) { const k = Math.min(n, u[1]); u[1] -= k; n -= k; } g.s.utang = g.s.utang.filter((u) => u[1] > 0); return awal - g.totalUtang();
}

// ---- Babak 2: Terjepit ---------------------------------------------------------------------------
const uangAman = (g) => ({
  baris: [layar(diGang(g) ? 'Tiga ketukan di pintu, pelan dan sopan.' : 'Tiga ketukan, pelan dan sopan. Kamu belum pernah memberi tahu dia alamatmu.'), ...(g.s.musuh.rompal ? [['rompal', '(memegang pipinya) Yang kemarin abang anggap salam kenal.']] : []), ['rompal', 'Dua puluh lima ribu. Uang aman.'], ['kamu', 'Aman dari siapa, Bang?'], ['rompal', 'Nah. (tersenyum) Itu yang kita jaga supaya enggak usah dijawab.']],
  pilihan: [
    { t: 'Bayar', harga: B.aman, aksi: () => { pilih(g, 'aman', 'bayar'); g.bayar(B.aman, 'Uang aman'); return { baris: [layar('Dia mencentang bukunya.'), ['rompal', 'Tanggal 20 Abang mampir lagi. Kangen.']] }; } },
    { jalur: 'baik', t: 'Tolak', aksi: () => { pilih(g, 'aman', 'tolak'); sakit(g); g.namaBaik(1); return { baris: [['kamu', 'Saya belum punya apa-apa yang perlu dijaga, Bang.'], layar('Dia tertawa, lalu menulis sesuatu yang lebih panjang dari centang.'), layar('Malam itu kamu tidak tidur. Paginya Bu Tini sudah bercerita ke tiga rumah.')] }; } },
    { jalur: 'gelap', t: `Jadi perantara, dapat ${rp(B.perantara)}`, aksi: () => { pilih(g, 'aman', 'perantara'); g.dapat(B.perantara, 'Dari Bang Rompal'); g.namaBaik(-1); g.s.jejakKotor++; return { baris: [['rompal', 'Kamu saja yang kumpulkan dari lorong belakang. Mereka lebih enak sama yang mukanya baru.'], layar('Mbak Sum menyerahkan uangnya dalam receh. Dia menghitungnya dua kali, dan tidak menatapmu.')] }; } }],
});
const uangAmanLagi = (g) => {
  const a = q(g).aman; if (a === 'bayar') return { baris: [layar('Tanggal 20. Tiga ketukan, irama yang sama.'), ['rompal', 'Kangen, kan? Dua puluh lima ribu.']], pilihan: [
    { t: 'Bayar lagi', harga: B.aman, aksi: () => { pilih(g, 'aman2', 'bayar'); g.bayar(B.aman, 'Uang aman'); return { baris: [['rompal', 'Kamu itu langganan yang baik. Harganya enggak akan naik. Banyak.']] }; } },
    { t: 'Kali ini tidak', aksi: () => { pilih(g, 'aman2', 'tolak'); return rusak(g); } }] };
  if (a === 'tolak') { pilih(g, 'aman2', 'rusak'); return rusak(g); }
  pilih(g, 'aman2', 'lewat'); return a === 'perantara' ? { baris: [layar('Tanggal 20. Langkah Bang Rompal lewat di depan pintumu tanpa berhenti. Pintu sebelah diketuk tiga kali.')] } : null;
};
const rusak = (g) => { g.bayar(B.pintu, 'Memperbaiki pintu', 'wajib'); return { baris: [layar('Malam itu juga pintumu tidak dikunci lagi, karena kuncinya sudah tidak ada.'), ['rompal', '(lewat) Wah. Untung cuma pintu.'], layar(`Memperbaikinya ${rp(B.pintu)}.`)] }; };

const airMasuk = (g) => {
  const terendam = () => { if (!diGang(g)) return []; g.bayar(B.banjir, 'Barang terendam', 'wajib'); return [layar(`Waktu kamu kembali, air di kamarmu setinggi garis cokelat. Barangmu yang rusak ${rp(B.banjir)}.`), ['dodi', '(memegang spidol) Garis baru. Selamat, lu resmi warga.']]; };
  return {
    baris: [layar('Tanggal 13, jam dua pagi. Hujan sejak magrib. Seseorang memukul tiang listrik.'), ...(diGang(g) ? [] : [layar('Ponselmu berbunyi sebelas kali. Grup RT. Kamu berlari ke gang tanpa sempat memakai sandal yang sama.')]), ['ucup', 'Banjir! Banjir! (gembira) Besok libur!'], layar('Air sudah semata kaki. Kakek Darmo duduk di kursinya, kakinya diangkat, tetap menghadap jalan.'), ['rt', 'Tenang, semua tenang. Laporan saya sudah diterima. Nomor antreannya 88.']],
    pilihan: [
      { jalur: 'baik', t: 'Bantu tetangga mengungsi', aksi: () => { pilih(g, 'banjir', 'bantu'); sakit(g); g.namaBaik(2); g.dekat('kakek', 1); return { baris: [layar('Kamu menggendong Kakek Darmo ke lantai atas warung. Dia ringan sekali.'), ['kakek', 'Dulu ada yang menggendong saya juga. Kopernya sama. (diam) Turunkan di sini saja.'], ...terendam()] }; } },
      { t: 'Selamatkan barang sendiri', aksi: () => { pilih(g, 'banjir', 'sendiri'); return { baris: [layar('Koper naik ke lemari, sepatu masuk ke koper.'), layar('Di luar ada yang memanggil namamu. Hujannya deras. Mungkin kamu salah dengar.')] }; } },
      { jalur: 'gelap', t: `Sewakan gerobak, dapat ${rp(B.gerobak)}`, aksi: () => { pilih(g, 'banjir', 'gerobak'); g.dapat(B.gerobak, 'Sewa gerobak waktu banjir'); g.namaBaik(-2); return { baris: [layar('Sepuluh ribu sekali angkut.'), ['sum', 'Anak saya dihitung penumpang?'], ['kamu', 'Setengah.'], layar('Dia membayar penuh. Itu lebih tidak enak.'), ...terendam()] }; } }],
  };
};

const slotDodi = (g) => ({
  baris: [layar(diGang(g) ? 'Jam satu malam. Cahaya ponsel terlihat dari celah pintu Dodi. Musiknya riang sekali.' : 'Jam satu malam. Dodi menelepon, dan lupa bicara. Yang terdengar musiknya, riang sekali. Kamu berjalan ke kamarnya.'), ['dodi', 'Sekali lagi. Ini mesinnya lagi baik sama gue.'], ['kamu', 'Kalah berapa?'], ['dodi', 'Belum kalah. Belum selesai.'], layar('Di meja ada bekas kotak cincin. Kosong.'), ['dodi', 'Punya nyokap. Gue cuma pinjam. Besok gue tebus. (musik berhenti) Pinjamin gue, dong. Terakhir.']],
  pilihan: [
    { t: 'Pinjami uang', harga: B.slot.pinjam, aksi: () => { pilih(g, 'slot', 'pinjam'); g.bayar(B.slot.pinjam, 'Pinjaman untuk Dodi'); return { baris: [layar('Uangnya habis sebelum kamu sampai di pintu.'), ['dodi', 'Gue ganti.'], layar('Dia sungguh-sungguh waktu mengatakannya.')] }; } },
    { jalur: 'gelap', t: 'Ikut main sekali', aksi: () => { pilih(g, 'slot', 'main'); g.dapat(B.slot.menang, 'Menang slot'); return { baris: [layar('SELAMAT! Pemain baru selalu beruntung.'), ['dodi', 'Tuh, kan!'], layar('Dia lebih bahagia daripada kamu. Itu yang membuatmu tidak enak.')] }; } },
    { jalur: 'baik', t: 'Temani dia berhenti', aksi: () => { pilih(g, 'slot', 'temani'); sakit(g); g.namaBaik(1); g.dekat('dodi', 1); return { baris: [layar('Kamu duduk di lantai kamarnya sampai pagi. Jam tiga dia marah. Jam empat dia menangis. Jam lima dia menyerahkan ponselnya.'), ['dodi', 'Simpan. Kalau gue minta, jangan kasih. Kalau gue minta baik-baik, apalagi.'], layar('Ponselnya dititipkan di dalam kaleng beras Bu Tini.')] }; } }],
});

const teleponKampung = (g) => ({
  adegan: 'rumah-19',
  baris: [layar('Tanggal 19. Di papan harga warung, angka telur dicoret tiga kali. Ponsel bergetar.'), ['ibu', 'Sudah makan, Nak?'], ['kamu', 'Sudah, Bu.'], ['ibu', 'Makan apa?'], layar('Kamu melihat mi instan yang dibagi untuk siang dan malam.'), ['kamu', 'Lengkap, Bu.'], ['ibu', 'Bagus. Di sini juga baik. Atap bocor sedikit, tapi enak, jadi adem. Sari minta uang buku, sudah Ibu bilang bukunya dibayangkan dulu. (batuk)'], ...(g.s.ibu === 'jujur' ? [['ibu', 'Kalau berat, jangan dipaksa. Ibu cuma cerita.']] : []), ['kamu', 'Ibu butuh berapa?'], ['ibu', 'Enggak butuh. (diam) Kalau ada saja.']],
  pilihan: [
    { t: 'Kirim penuh', harga: B.kampung, aksi: () => { pilih(g, 'kampung', 'penuh'); g.bayar(B.kampung, 'Kiriman ke kampung'); g.dekat('ibu', 2); return { sesudah: 'rumah-19-penuh', baris: [layar('Transfer berhasil. Biaya transfer: harga makan malammu.'), ['ibu', 'Kebanyakan ini. Ya sudah, sekalian Ibu periksa batuknya.']] }; } },
    { t: 'Kirim separuh, dan jujur', harga: B.kampung / 2, aksi: () => { pilih(g, 'kampung', 'separuh'); g.bayar(B.kampung / 2, 'Kiriman ke kampung'); g.dekat('ibu', 2); return { sesudah: 'rumah-19-separuh', baris: [['kamu', 'Baru ada separuh, Bu. Di sini juga lagi seret.'], ['ibu', 'Nah, begitu. Ibu lebih suka uang separuh daripada cerita penuh.']] }; } },
    { t: 'Bilang belum gajian', aksi: () => { pilih(g, 'kampung', 'belum'); return { sesudah: 'rumah-19-belum', baris: [['kamu', 'Belum gajian, Bu.'], ['ibu', 'Oh, iya. Kantor besar memang lama hitungnya.'], layar('Dia tahu. Kamu tahu dia tahu. Telepon ditutup dengan sopan.')] }; } }],
});

const dodiHilang = (g) => ({
  baris: [layar('Kamar Dodi terbuka. Kasurnya rapi, dan itu yang membuat orang khawatir.'), ['tini', 'Dua orang datang semalam, nanya dia. Sepatunya bersih. Orang sini enggak ada yang sepatunya bersih.'], layar('Di dinding ada kertas: “Gue cari angin.”')],
  pilihan: [
    { jalur: 'baik', t: 'Cari sampai ketemu', aksi: () => { pilih(g, 'dodi', 'cari'); return { baris: [['tini', 'Pangkalan sudah ditanya. Warnet sudah. Yang belum terminal. Orang yang mau pergi tapi enggak punya ongkos, ujungnya di situ.']] }; } },
    { jalur: 'baik', t: 'Lunasi utangnya', harga: B.dodi, aksi: () => { pilih(g, 'dodi', 'lunas'); g.bayar(B.dodi, 'Utang Dodi'); g.namaBaik(1); g.dekat('dodi', 2); return { baris: [layar('Orang bersepatu bersih menghitung uangmu dan memberi kuitansi berlogo bibir tersenyum. Besoknya Dodi pulang.'), ['dodi', 'Siapa yang bayar?'], ['kamu', 'Enggak tahu.'], ['dodi', '(lama) Bilang ke dia, gue catat.']] }; } },
    { t: 'Biarkan', aksi: () => { biarkanDodi(g); return { baris: [['tini', 'Ya. Orang dewasa. (mengelap meja yang sudah bersih)']] }; } }],
});
const biarkanDodi = (g) => { pilih(g, 'dodi', 'biar'); g.namaBaik(-1); };
const dodiKetemu = (g) => ({ baris: [layar('Dodi duduk di bangku toilet dua ribuan. Sudah enam jam.'), ['dodi', 'Gue mau pulang, tapi bayar lagi kalau keluar masuk.']], pilihan: [{ t: 'Bayar dua ribu, ajak pulang', harga: 2, pokok: true, aksi: () => { pilih(g, 'dodi', 'ketemu'); g.bayar(2, 'Toilet terminal', 'pokok'); g.lewat(50); g.lelah(12); sakit(g); g.namaBaik(1); g.dekat('dodi', 2); return { baris: [layar('Kalian pulang jalan kaki. Dia tidak bercerita. Kamu tidak bertanya. Di mulut gang dia bilang terima kasih ke tiang listrik.')] }; } }, { t: 'Beri dia waktu' }] });

const aduDomba = (g) => {
  const berani = g.s.nama >= 5; return {
    baris: [layar('Warung ramai, lalu diam waktu kamu datang.'), ['rompal', '(sambil berdiri) Abang cuma dengar, ya. Katanya ada orang baru yang suka nyatet utang tetangga. Buat apa, coba?'], layar('Dia pergi tanpa menghabiskan kopinya. Kopinya juga tidak dibayar.')],
    pilihan: [
      { jalur: 'baik', t: 'Bantah terbuka', kunci: !berani && 'Nama baikmu belum cukup. “Yang nanya siapa?”', aksi: () => { pilih(g, 'adu', 'bantah'); g.namaBaik(1); return { baris: [['kamu', 'Yang punya buku catatan di gang ini siapa?'], layar('Sunyi. Semua orang pernah melihat buku itu.'), ['tini', 'Ukurannya kecil. Sampulnya hitam. (mengelap gelas) Saya cuma menyebut.']] }; } },
      { t: 'Diam', aksi: () => { diamDomba(g); return { baris: [layar('Kamu minum teh sampai habis. Pulangnya, dua pintu ditutup lebih cepat dari biasanya.')] }; } },
      { jalur: 'gelap', t: 'Balas dengan fitnah', aksi: () => { pilih(g, 'adu', 'fitnah'); g.s.jejakKotor++; g.dekat('yanto', -2); return { baris: [['kamu', 'Saya dengar malah Mas Yanto yang lapor-lapor.'], layar('Semua orang menoleh ke pangkalan. Mas Yanto melambaikan tangan. Dia belum tahu.'), layar('Di ujung gang Rompal mengangguk kepadamu, seperti guru kepada murid.')] }; } }],
  };
};
const diamDomba = (g) => { pilih(g, 'adu', 'diam'); g.namaBaik(-1); };

const cairLima = (g) => {
  const s = g.s, jalanan = !s.rumah.id, siapa = jalanan ? 'tini' : rumahku(g).siapa, i = ATUR.pinjol.pilihan.findIndex((p, n) => p[0] >= B.atap && g.cairPinjol(n) >= B.atap), P = ATUR.pinjol.pilihan[i];
  return {
    baris: jalanan ? [layar('Hujan. Atap warung Bu Tini bocor tepat di atas bangku tempat orang-orang biasa menunggumu.'), ['tini', `(malu) Tukangnya minta ${rp(B.atap)}. Malam ini. Saya enggak minta. Saya cuma cerita atapnya.`], layar('Ponsel berbunyi. SenyumCash. “Butuh dana? Kami tahu. Kami selalu tahu.”')] : [layar('Atap bocor, tepat di atas bantalmu. Harus diperbaiki sekarang.'), [siapa, `Patungan ${rp(B.atap)}. Malam ini.`], layar('Ponsel berbunyi. SenyumCash. “Butuh dana? Kami tahu. Kami selalu tahu.”')],
    pilihan: [
      { t: 'Uang sendiri', harga: B.atap, aksi: () => { pilih(g, 'atap', 'sendiri'); g.bayar(B.atap, 'Patungan atap'); return { baris: [layar('Kamu menghitung uangnya di depan pintu. Lembar terakhir agak susah dilepas.'), layar('Atapnya diperbaiki malam itu juga. Bocornya pindah ke kamar sebelah.')] }; } },
      P && { t: `SenyumCash: cair ${rp(P[0])}, kembali ${rp(P[1])}`, aksi: () => { pilih(g, 'atap', 'pinjol'); g.pinjol(i, 'hidup'); g.bayar(B.atap, 'Patungan atap'); return { baris: [layar('Aplikasi meminta izin satu per satu: kontak, kamera, galeri, lokasi. Kamu menekan “Setuju” sampai tombolnya terasa hangat.'), layar(`Selisihnya ${rp(P[1] - P[0])}, namanya biaya tersenyum. Penjelasan di halaman 48.`), layar('Seluruh kontakmu sekarang juga kontak mereka.')] }; } },
      { t: 'Pinjam kas gang', kunci: s.nama < 4 && 'Nama baikmu belum cukup. “Lagi kosong,” kata Pak RT. Kalengnya bergemerincing', aksi: () => { pilih(g, 'atap', 'kas'); g.utang(B.atap, 'Kas gang RT 03'); return { baris: [['rt', 'Bukan saya tidak percaya. Ini harus rapat dulu.'], layar('Rapatnya di warung, tiga orang, dua menit.'), ['tini', 'Kasih. Dia kalau minum teh gelasnya dibalikin.'], layar('Syaratnya satu: ikut kerja bakti hari Minggu.')] }; } },
      jalanan ? { t: 'Pegangi embernya semalaman', aksi: () => { pilih(g, 'atap', 'ember'); sakit(g); g.namaBaik(1); g.dekat('tini', 1); return { baris: [layar('Embernya penuh tiap dua puluh menit. Kalian bergantian, dan tidak ada yang menyebutnya menginap.'), ['tini', 'Besok saya cari terpal. Kamu cari sarapan. Sarapannya sudah di meja.']] }; } }
        : { t: `Jual barang, sisanya ${rp(B.atap - B.jual)} dari kantong`, aksi: () => { pilih(g, 'atap', 'jual'); g.dapat(B.jual, 'Jual barang'); g.bayar(B.atap, 'Patungan atap', 'wajib'); sakit(g); return { baris: [layar('Kamu menjual sepatu wawancara, selimut, dan satu barang yang kamu bawa dari kampung.'), ['pembeli', 'Sepatunya masih bagus. Jarang dipakai, ya?'], ['kamu', 'Sekali.'], layar('Kopernya tidak kamu jual.')] }; } }],
  };
};

const iuranSehat = (g) => ({
  baris: [layar('Loket 3 akhirnya buka. Di atasnya ada spanduk aturan baru, lengkap dengan logo bibir tersenyum sebagai mitra.'), ['petugas', 'Iuran Sehat sekarang wajib. Kalau sakit, Bapak Ibu dilayani.'], ['kamu', 'Kalau tidak sakit?'], ['petugas', 'Iurannya tetap sehat.'], ['kamu', 'Kalau telat bayar?'], ['petugas', 'Kena denda. Dendanya diurus di loket 4.'], layar('Loket 4 adalah tembok yang digambar jendela.')],
  pilihan: [
    { t: 'Bayar', harga: B.iuran, kunci: !g.punya('domisili') && 'Perlu surat domisili. “Untuk ikut yang wajib, harus memenuhi syarat dulu.”', aksi: () => { pilih(g, 'iuran', 'bayar'); g.bayar(B.iuran, 'Iuran Sehat'); g.lewat(40); return { baris: [layar('Kamu menerima kartu. Fotonya bukan kamu, tetapi mirip kalau dilihat sambil jalan.')] }; } },
    { t: 'Tunda', aksi: () => { pilih(g, 'iuran', 'tunda'); return { baris: [layar('Uangnya kamu masukkan lagi ke kantong. Malam itu kamu makan pakai telur.')] }; } }],
});

// ---- Babak 3: Penagihan --------------------------------------------------------------------------
/** Tanggal 27: yang lama mulai menagih. Hanya yang sesuai pilihanmu. */
function menagih(g) {
  const a = q(g), s = g.s, baris = [layar('Tanggal 27. Hujan lagi. Yang lama mulai menagih.')]; if (a.tagih) return { baris }; pilih(g, 'tagih', true);
  if (a.atap === 'pinjol' && g.pinjaman()) { g.namaBaik(-2); baris.push(layar('Semua kontakmu menerima pesan: “Kenal orang ini? Dia tidak mau tersenyum bersama kami.”'), layar('Bu Tini menunjukkan ponselnya tanpa bicara.')); }
  if (a.slot === 'main') { const n = Math.min(s.uang, B.slot.kalah); if (n) g.bayar(n, 'Kalah slot'); g.utang(B.slot.utang, 'Aplikasi slot'); baris.push(layar('Semalam kamu membuka aplikasi yang dulu itu, “untuk lihat saja”.'), layar(`${n ? `${rp(n)} habis` : 'Uangmu memang sudah tidak ada'}, dan ada ${rp(B.slot.utang)} yang bukan uangmu ikut habis. Waktu kamu berhenti, sudah subuh. Musiknya masih riang.`)); }
  if (a.slot === 'temani' && a.dodi !== 'biar') { dapatBukti(g, 'dodi'); baris.push(layar('Ada yang mengetuk pintu pagi-pagi.'), ['dodi', 'Gue ingat semua yang nagih gue. Nama, jam, nomornya. Mau gue tulis?']); }
  if (baris.length === 1) baris.push(layar('Tidak ada yang mengetuk pintumu. Kamu menunggu sampai jam tujuh, untuk memastikan.')); return { baris };
}

const setoranMalam = (g) => ({
  baris: [layar('Jam sebelas malam. Tukang parkir menyerahkan uang ke Rompal. Rompal memasukkannya ke tas pinggang, lalu berjalan ke arah yang bukan rumahnya.'), ['tini', 'Jangan dilihatin. Nanti dia merasa diperhatikan, terus sayang.']],
  pilihan: [
    { jalur: 'baik', t: 'Telusuri', kunci: g.s.sehat < 2 && 'Badanmu menolak', aksi: () => { pilih(g, 'setoran', 'telusuri'); sakit(g); dapatBukti(g, 'buku', 'suara'); return { baris: [layar('Kamu mengikutinya di bawah hujan. Di belakang sebuah ruko, Rompal menyerahkan tas ke jendela mobil. Kacanya turun sedikit.'), ['mobil', 'Kurang.'], ['rompal', 'Lagi susah, Pak. Warganya juga susah.'], ['mobil', 'Justru waktu susah mereka butuh kita. (kaca naik) Senyum, Rompal.'], layar('Buku kecilnya jatuh saat dia berbalik. Isinya nama satu gang: Bu Tini, Dodi, Pak RT. Tiap utang dicatat tiga kali.'), layar('Kamu memotret semua halamannya dan pulang basah kuyup.')] }; } },
    { jalur: 'gelap', t: `Jadi pengumpulnya, dapat ${rp(B.pengumpul)}`, aksi: () => { pilih(g, 'setoran', 'kumpul'); g.dapat(B.pengumpul, 'Dari Bang Rompal'); g.namaBaik(-1); g.s.jejakKotor += 2; return { baris: [['rompal', 'Kamu rajin. Mulai besok kamu yang keliling. Gampang, kok. Ketuk, senyum, diam. Diamnya yang penting.'], layar('Pintu pertama adalah pintu Dodi.')] }; } },
    { t: 'Diam', aksi: () => { pilih(g, 'setoran', 'diam'); return { baris: [layar('Kamu mematikan lampu. Langkah kaki itu lewat. Malam ini bukan kamu.')] }; } }],
});

const jatahWarung = (g) => ({
  baris: [layar('Rompal duduk di bangku warung dan tidak memesan apa pun.'), ['rompal', 'Uang kebersihan, Bu.'], ['tini', 'Yang nyapu saya.'], ['rompal', 'Makanya bersih. Sayang kalau tiba-tiba kotor.'], layar('Dia menggeser satu stoples ke tepi meja. Tidak dijatuhkan. Belum.')],
  pilihan: [
    { jalur: 'baik', t: 'Bantu bayar', harga: B.jatah, aksi: () => { pilih(g, 'jatah', 'bayar'); g.bayar(B.jatah, 'Uang kebersihan warung'); g.namaBaik(2); g.dekat('tini', 2); return { baris: [layar('Kamu meletakkan uang di meja. Rompal menghitungnya di depan Bu Tini, pelan-pelan.'), ['tini', '(setelah dia pergi) Bodoh. (menuang teh) Ini, minum.']] }; } },
    { jalur: 'baik', t: 'Kumpulkan warga (4 jam)', kunci: g.s.sehat < 2 ? 'Badanmu menolak' : g.jam() > 19 && 'Sudah pada pulang', aksi: () => { pilih(g, 'jatah', 'warga'); g.lewat(240); sakit(g); g.namaBaik(1); dapatBukti(g, 'warga'); return { baris: [layar('Kamu mengetuk pintu satu per satu. Tiga tidak dibuka. Yang keempat membuka sambil membawa kuitansi.'), ['warga', 'Saya kira cuma saya yang ditagih dua kali.'], layar('Empat jam kemudian, meja warung penuh kertas.')] }; } },
    { t: 'Pura-pura tidak lihat', aksi: () => { lihatWarung(g); return { baris: [layar('Kamu lewat sambil menatap ponsel yang mati. Terdengar suara kaca pecah.')] }; } }],
});
const lihatWarung = (g) => { pilih(g, 'jatah', 'lewat'); g.namaBaik(-1); g.dekat('tini', -1); };

const rapatWarga = (g) => ({
  baris: [['ucup', 'Bang Rompal pinjam gerobak besar buat besok! Yang besar! Aku tanya buat apa, dia bilang buat bantu-bantu.'], layar('Rapat diadakan di rumah Pak RT, dengan lampu dimatikan.'), ['rt', 'Rapat ini tidak pernah ada, ya. Yang tidak hadir harap tanda tangan.'], ['tini', 'Besok dia datang. Kita ngapain?'], layar('Semua orang menatap lantai. Lalu, satu per satu, menatapmu.')],
  pilihan: [
    { jalur: 'baik', t: 'Ajak semua melawan', aksi: () => { pilih(g, 'rapat', 'lawan'); g.namaBaik(1); return { baris: [['kamu', 'Saya enggak minta semuanya berani. Saya cuma minta besok pintunya dibuka.'], ['sum', 'Kalau cuma pintu, saya bisa.']] }; } },
    { t: 'Simpan rencana sendiri', aksi: () => { pilih(g, 'rapat', 'simpan'); return { baris: [['kamu', 'Saya belum tahu juga, Pak.'], layar(`Itu separuh benar. Buktimu ${buktiku(g).length}. Kopermu terasa berat waktu pulang.`)] }; } },
    { jalur: 'gelap', t: `Jual kabarnya ke Rompal, dapat ${rp(B.kabar)}`, aksi: () => { pilih(g, 'rapat', 'jual'); g.dapat(B.kabar, 'Dari Bang Rompal'); g.namaBaik(-2); g.s.jejakKotor += 2; return { baris: [['rompal', 'Siapa saja yang datang?'], layar('Kamu menyebut nama. Dia menghitung uang sambil mendengarkan, satu lembar untuk tiap nama.'), ['rompal', 'Yang terakhir gratis, ya. Itu nama kamu.']] }; } }],
});

const penagihan = (g) => {
  const s = g.s, n = buktiku(g).length, T = B.tamat; return {
    baris: [layar('Listrik gang padam. Lampu motor masuk satu per satu. Rompal datang dengan enam orang dan satu gerobak kosong.'), ['rompal', 'Selamat malam, keluarga. Malam ini kita beres-beres.'], layar('Orang-orangnya mulai mengangkat barang: tabung gas Bu Tini, televisi tetangga, kasur Dodi. Pak RT berdiri di depan rumahnya dengan senter yang tidak dinyalakan.'), ['rompal', s.musuh.rompal ? '(kepadamu) Kita pernah kenalan pakai tangan. Malam ini abang bawa enam pasang.' : '(kepadamu) Kamu orang baru. Kamu masih bisa pilih mau berdiri di mana.']],
    pilihan: [
      { jalur: 'baik', t: 'Bongkar di depan warga', kunci: q(g).rapat === 'jual' ? 'Semua nama sudah kamu jual kemarin' : n < B.bukti ? `Perlu ${B.bukti} bukti, kamu punya ${n}` : s.nama < B.nama && `Perlu nama baik ${B.nama}, namamu ${s.nama}`, aksi: () => {
        pilih(g, 'penagihan', 'bongkar'); g.dapat(T.bongkar[0], 'Uang yang dikembalikan'); const h = hapusUtang(g, T.bongkar[1]);
        return epilog(g, [layar('Kamu naik ke bangku warung dan membacakan catatannya. Nama, jumlah, tanggal. Lalu nama yang sama, jumlah yang sama, tanggal yang lain.'), ['warga', 'Itu utang saya. Itu sudah saya bayar.'], ['sum', 'Saya juga.'], layar('Pintu yang kemarin tidak dibuka, sekarang terbuka. Senter Pak RT menyala.'), ['rt', 'Saya ketua RT di sini. Kalau ada yang tanya siapa yang melapor, bilang saja saya.'], layar('Rompal melihat sekeliling. Untuk pertama kalinya dia tidak tersenyum.'), ['rompal', 'Abang cuma pegawai.'], layar(`Barang-barang diturunkan dari gerobak. Uang di dalam tas dibagikan kembali, ${rp(T.bongkar[0])} untukmu.${h ? ` Di bukunya, ${rp(h)} utangmu ternyata tidak pernah ada.` : ''}`), layar('Ponsel Rompal berdering terus dan dia tidak berani mengangkatnya.')]);
      } },
      { t: 'Bayar jalan damai', harga: T.damai[0], aksi: () => { pilih(g, 'penagihan', 'damai'); g.bayar(T.damai[0], 'Jalan damai'); hapusUtang(g, T.damai[1]); return epilog(g, [layar('Kamu menyerahkan amplop. Rompal mencoret namamu dan mempersilakanmu lewat, seperti penerima tamu.'), layar('Kasur Dodi tetap diangkat. Kalian berpapasan. Dia yang menunduk duluan.')]); } },
      { jalur: 'gelap', t: 'Ikut Bang Rompal', kunci: s.jejakKotor < B.jejak && 'Dia belum percaya padamu', aksi: () => { pilih(g, 'penagihan', 'ikut'); g.dapat(T.ikut[0], 'Dari Bang Rompal'); hapusUtang(g, T.ikut[1]); g.namaBaik(-3); s.jejakKotor += 2; return epilog(g, [['rompal', `Nah. Pegang ini. ${rp(T.ikut[0])}, uang muka. Mulai bulan depan pasar kamu yang pegang.`], layar('Amplopnya harus dipegang dua tangan. Kamu tidak bertanya itu uang siapa.'), layar('Kamu memegang ujung gerobak. Bu Tini melihatmu, lalu mengambil gelas teh yang biasa kamu pakai dan memasukkannya ke gerobak.'), ['tini', 'Bawa sekalian.']]); } },
      { t: 'Pergi sebelum subuh', aksi: () => { pilih(g, 'penagihan', 'pergi'); g.namaBaik(-2); return epilog(g, [layar('Kamu menunggu sampai semua sibuk, lalu menarik koper lewat belakang. Rodanya berbunyi di tiap sambungan ubin.'), layar('Satu lampu menyala. Lalu dimatikan lagi, pura-pura tidak mendengar.')]); } }],
  };
};

// ---- Ending -----------------------------------------------------------------------------------------
export const ENDING = {
  naik: { judul: 'Naik Satu Anak Tangga', teks: 'Untuk pertama kalinya semua tumpukan uangmu punya nama, dan satu tumpukan kecil diberi nama “besok”.', nasib: 'semua tumpukan uangku akhirnya punya nama', lanjut: 'Kamu akan menyewa kamar di atas kios kerabat Bu Tini, di pasar.' },
  pas: { judul: 'Pas-pasan', teks: 'Kamu belum kalah. Kamu juga belum menang. Kamu berangkat kerja.', nasib: 'belum kalah, belum menang, tetap berangkat kerja', lanjut: 'Kamu akan menumpang di gudang pasar sambil mengangkut karung.' },
  berutang: { judul: 'Masih Berutang', teks: 'SenyumCash mengucapkan selamat pagi. Kami ikut ke mana pun Anda pergi.', nasib: 'pindah bawa koper, utangnya ikut tanpa diajak', lanjut: 'Kamu akan kerja malam di terminal. Penagihnya tahu jadwalmu.' },
  terusir: { judul: 'Terusir', teks: 'Gembok baru di pintumu. Kopermu sudah di luar, dikemas rapi oleh orang lain.', nasib: 'kopernya sudah di luar pintu', lanjut: 'Kamu akan tidur di emperan terminal, tanpa alamat untuk mengurus kartu.' },
  tangan: { judul: 'Tangan Kanan', teks: 'Kamarmu punya jendela, dan jendelanya menghadap langit. Ibu menelepon. Kamu membiarkannya berdering.', nasib: 'dapat rompi baru, tidak ada lagi yang menawari teh', lanjut: 'Kamu akan datang ke pasar sebagai penagih. Uang mukanya hampir habis untuk setoran pertama. Harga untukmu selalu “tidak usah bayar”.' },
  buronan: { judul: 'Buronan', teks: 'Fotomu ada di terminal, di sebelah lowongan kerja. Fotonya bagus. Itu masalahnya.', nasib: 'terkenal, dan itu masalahnya', lanjut: 'Kamu akan mulai tanpa alamat tetap, dan tidak berani memakai KTP.' },
};
/** Uang dan gerobak, dikurangi semua utang. */
export const sisaBersih = (g) => g.s.uang + nilaiUsaha(g) - g.totalUtang();
/** Diperiksa dari atas ke bawah. */
export function tentukan(g) {
  const s = g.s, E = B.ending, u = g.totalUtang(), bersih = sisaBersih(g);
  if (q(g).penagihan === 'ikut') return 'tangan';
  if (s.tanda.kabur || s.buron || s.buronPada !== null) return 'buronan';
  if (s.ditangkap >= 3 || !s.rumah.id && bersih < E.naik || u >= E.terusir && (s.uang < E.sisa || s.nama <= E.nama)) return 'terusir';
  if (u >= E.utang) return 'berutang';
  return bersih >= E.naik && s.sehat >= E.sehat && g.punya('domisili') ? 'naik' : 'pas';
}
const TUTUP = {
  naik: [layar('Kamu menghitung uang di lantai. Semua tumpukan punya nama, dan satu tumpukan kecil diberi nama “besok”.'), ['tini', 'Sepupu saya punya kios di pasar. Atasnya kosong. Bilang kamu dari saya, jangan bilang kamu baik. Nanti dia curiga.']],
  pas: [layar('Uangmu cukup untuk bulan ini. Bulan ini tinggal satu hari.'), ['kamu', '(ke telepon) Baik, Bu. (diam) Iya. Beneran baik.'], layar('Kamu belum kalah. Kamu juga belum menang. Kamu berangkat kerja.')],
  berutang: [layar('Ponselmu bergetar di dalam koper, di antara baju. Kamu bisa menghitung hari dari jumlah getarannya.')],
  terusir: [layar('Gembok baru di pintumu. Kopermu sudah di luar, dikemas rapi oleh orang lain. Hujan belum berhenti.'), layar('Suara roda koper, dan lampu terminal di kejauhan.')],
  tangan: [layar('Kamu punya kamar dengan jendela, dan jendelanya menghadap langit. Rompal melempar rompi baru ke pangkuanmu.'), ['rompal', 'Kamu pegang pasar sekarang. Ingat, ketuk, senyum, diam.'], layar('Ibu menelepon. Kamu membiarkannya berdering.')],
  buronan: [layar('Kamu mengemas koper dalam gelap, padahal listriknya sudah menyala lagi. Di terminal, fotomu ditempel di sebelah lowongan kerja.')],
};
function epilog(g, awal) {
  const s = g.s, a = q(g), pergi = a.penagihan === 'bongkar', e = (s.ending = tentukan(g)), barang = ['Foto keluarga', g.punya('domisili') && 'surat domisili', a.iuran === 'bayar' && 'kartu Iuran Sehat', buktiku(g).length && `${buktiku(g).length} bukti`, g.totalUtang() > 0 && 'surat tagihan'].filter(Boolean);
  return { baris: awal, pilihan: [{ t: 'Pagi berikutnya', aksi: () => ({
    baris: [...(pergi ? [layar('Rompal pergi. Gang ribut seperti biasa, tetapi lebih keras. Kaleng biskuit kas gang dibuka di tengah meja, tanpa ditutup-tutupi.'), ...(a.slot === 'temani' && a.dodi !== 'biar' ? [layar('Dodi sudah berdiri di depan warung, menyapu.')] : [])] : [layar('Gang sepi. Buku kecil itu kembali mencentang pintu. Kamar Dodi kosong, kuncinya masih menggantung.')]), ...TUTUP[e],
      ...(e === 'pas' && sisaBersih(g) >= B.ending.naik && !g.punya('domisili') ? [layar('Uangnya sebenarnya cukup untuk pindah ke kios di pasar. Yang tidak cukup suratnya.')] : [])],
    pilihan: [{ t: 'Kemasi koper', aksi: () => ({
      baris: [layar(`${barang.join(', ')}. Sisanya baju, dan sisa uang ${rp(s.uang)}.`), ...(pergi ? [layar('Roda keempat koper sudah terpasang. Tidak ada yang mengaku memasangnya.')] : []), layar('Di mulut gang, seorang petugas menempel pengumuman di atas spanduk lama. “Mulai bulan depan semua warga wajib memiliki Kartu Warga Tertib. Syarat pembuatan: Kartu Warga Tertib.”'), layar('Kamu berjalan ke jalan raya. Suara pasar dan terminal makin dekat.'), layar('Season 1 tamat. Kopermu disimpan.')],
      selesai: () => g.tamat() }) }] }) }] };
}
/** Dodi sedang tidak di kamarnya. */
export const dodiPergi = (g) => { const h = g.s.hari, d = q(g).dodi; return h === 21 && (!d || d === 'cari' || d === 'biar') || d === 'biar' && h < 24; };
/** Malam Penagihan sedang berlangsung di mulut gang. */
export const malamPenagihan = (g) => g.s.hari === 31 && g.jam() >= 19 && !q(g).penagihan && !g.s.tamat;
/** Koper: data yang dibawa ke season berikutnya. Yang terburuk pun tetap bisa dimainkan. */
export function isiKoper(g) {
  const s = g.s, K = B.koper, u = g.totalUtang(); return { jenis: 'koper-gang-sempit', versi: 1, season: 1, asal: s.asal, ending: s.ending, judul: ENDING[s.ending].judul, rompalPergi: q(g).penagihan === 'bongkar', hari: s.hari,
    status: { uang: Math.min(K.uang, s.uang), utang: Math.min(K.utang, u), sehat: Math.max(K.sehat, s.sehat), nama: s.nama, jejakKotor: s.jejakKotor }, barang: s.koper, baju: s.baju.pakai, bukti: buktiku(g), keputusan: { ...s.cerita.q, surat: s.cerita.surat ?? null, kerja: s.cerita.kerja ?? null, upah: s.cerita.upah ?? null, ibu: s.ibu }, dekat: s.dekat, musuh: Object.keys(s.musuh), usaha: s.usaha.jenis, lapak: s.lapak.jenis, motorKredit: !!s.kredit.ada, kantor: s.kantor.kerja?.id ?? null, rumah: s.rumah.id };
}

// ---- Kalender -----------------------------------------------------------------------------------------
const WARUNG = [2.3, -3.3];
/** titik: didatangi di jam itu. malam: dimainkan sebelum tidur kalau belum terjadi. diam: akibat kalau harinya lewat begitu saja. */
export const QUEST = [
  ...QUEST_JALAN,
  { id: 'aman', hari: 10, node: uangAman, malam: true, diam: (g) => pilih(g, 'aman', 'tolak') },
  { id: 'banjir', hari: 13, node: airMasuk, pagi: true, diam: (g) => pilih(g, 'banjir', 'sendiri') },
  { id: 'slot', hari: 16, node: slotDodi, malam: true, diam: (g) => pilih(g, 'slot', 'lewat') },
  { id: 'kampung', hari: 19, node: teleponKampung, malam: true, diam: (g) => pilih(g, 'kampung', 'belum') },
  { id: 'aman2', hari: 20, node: uangAmanLagi, malam: true, diam: (g) => { if (q(g).aman && q(g).aman !== 'perantara') { pilih(g, 'aman2', 'rusak'); g.bayar(B.pintu, 'Memperbaiki pintu', 'wajib'); } } },
  { id: 'dodi', hari: 21, node: dodiHilang, titik: { nama: 'Kabar Dodi', di: WARUNG, r: 1.6, jam: [6, 21] }, siapa: 'tini', tujuan: 'Kamar Dodi kosong sejak semalam. Tanya di warung Bu Tini', diam: biarkanDodi },
  { id: 'adu', hari: 23, node: aduDomba, titik: { nama: 'Warung mendadak diam', di: WARUNG, r: 1.6, jam: [6, 18] }, siapa: 'rompal', tujuan: 'Ada omongan tentang kamu di warung. Datang sebelum jam 18.00', diam: diamDomba },
  { id: 'atap', hari: 24, node: cairLima, malam: true, diam: (g) => { pilih(g, 'atap', 'absen'); if (g.s.rumah.id) g.utang(B.atap, 'Patungan atap'); } },
  { id: 'iuran', hari: 25, node: iuranSehat, titik: { nama: 'Loket Iuran Sehat', di: [TEMPAT.layanan.di[0], TEMPAT.layanan.di[1]], r: 3.2, jam: [8, 15] }, siapa: 'petugas', tujuan: 'Iuran Sehat wajib mulai hari ini. Loketnya di Layanan warga, sebelum jam 15.00', diam: (g) => pilih(g, 'iuran', 'tunda') },
  { id: 'setoran', hari: 28, node: setoranMalam, malam: true, diam: (g) => pilih(g, 'setoran', 'diam') },
  { id: 'jatah', hari: 29, node: jatahWarung, titik: { nama: 'Warung Bu Tini', di: WARUNG, r: 1.6, jam: [6, 20] }, siapa: 'rompal', tujuan: 'Bang Rompal duduk di warung Bu Tini, dan tidak memesan apa-apa', diam: lihatWarung },
  { id: 'rapat', hari: 30, node: rapatWarga, malam: true, titik: { nama: 'Rapat warga', di: [-.3, -18.6], r: 1.8, jam: [19, 24] }, siapa: 'rt', tujuan: 'Rapat warga di rumah Pak RT, mulai jam 19.00. Rapatnya tidak pernah ada', diam: (g) => pilih(g, 'rapat', 'simpan') },
  { id: 'penagihan', hari: 31, node: penagihan, malam: true, titik: { nama: 'Bang Rompal datang', di: [0, -3.2], r: 2.4, jam: [19, 24] }, siapa: 'rompal', tujuan: 'Bang Rompal datang malam ini, mulai jam 19.00, dengan gerobak kosong', diam: (g) => { pilih(g, 'penagihan', 'absen'); g.namaBaik(-2); } },
];
const hariIni = (g) => QUEST.find((k) => k.hari === g.s.hari && !q(g)[k.id]);
export function titikBabak(g) {
  const s = g.s, k = hariIni(g), j = g.jam();
  if (s.hari === 21 && q(g).dodi === 'cari' && j < 22) return [{ id: 'babak', nama: 'Dodi', di: [104.8, 79], r: 2.2, siapa: 'dodi', node: dodiKetemu, wajib: true, tujuan: 'Cari Dodi di bangku terminal. Bisa naik bis' }];
  const t = k?.titik; return t && j >= t.jam[0] && j < t.jam[1] ? [{ id: 'babak', nama: t.nama, di: t.di, r: t.r, siapa: k.siapa, node: k.node, wajib: true, tujuan: k.tujuan, orang: t.orang }] : [];
}
/** Cerita terdekat sesudah hari ini. */
export const ceritaBerikut = (hari) => QUEST.filter((k) => k.hari > hari).sort((a, b) => a.hari - b.hari)[0];
/** Tujuan sebelum jamnya mulai. */
export const menungguBabak = (g) => { const k = hariIni(g); return k?.titik && g.jam() < k.titik.jam[0] ? k.tujuan : null; };
/** Percakapan malam ini, atau null. */
export const malamBabak = (g) => { const k = hariIni(g); return k?.malam ? k.node(g) : null; };
/** Hari ditutup: yang tidak dijawab juga jawaban. */
export function tutupBabak(g) { const s = g.s, k = hariIni(g); tutupBos(g); if (k) k.diam(g); if (s.hari === 21 && q(g).dodi === 'cari') biarkanDodi(g); }

const PAGI = {
  ...Object.fromEntries(Object.entries(PAGI_JALAN).map(([h, l]) => [h, () => l])),
  9: () => [layar('Hari ke-9. Bang Rompal lewat di gang sambil menghitung pintu. Dia berhenti di hitungan pintumu, lalu menulis angka sepuluh.')],
  10: () => [layar('Tanggal 10. Di grup RT ada pesan tanpa nama: “Malam ini siapkan uang aman, ya.” Sebelas orang membalas dengan jempol.')],
  12: () => [layar('Hari ke-12. Langitnya rendah. Kakek Darmo menaikkan radionya ke atas lemari, tanpa ditanya.')],
  14: () => [layar('Hari ke-14. Lumpurnya disapu, garis cokelatnya tinggal. Spanduk “hunian impian” tidak kena air sama sekali.')],
  16: () => [layar('Hari ke-16. Dodi lewat dengan mata merah dan senyum lebar. Dua-duanya dari ponsel yang sama.')],
  19: () => [layar('Tanggal 19. Telur naik lagi. Bu Tini mencoret harganya pelan-pelan, seperti takut membangunkannya.')],
  20: () => [layar('Tanggal 20. Kalender Bu Tini punya dua lingkaran merah. Yang satu tanggal 10. Yang satu hari ini.')],
  21: () => [['tini', '(dari ujung gang) Ada yang lihat Dodi?']],
  23: () => [layar('Hari ke-23. Dua orang berhenti bicara waktu kamu keluar kamar. Mereka belum pernah serapi itu berhenti.')],
  24: () => [layar('Tanggal 24. Tanggal tua. Awan juga tampaknya belum gajian: berat, dan menahan sesuatu.')],
  25: () => [layar('Tanggal 25. Ada pengumuman di mulut gang: “Mulai hari ini Iuran Sehat wajib. Yang sakit harap sehat dulu untuk mendaftar.”')],
  26: () => [layar('Hari ke-26. Kamu menghitung uang lagi. Kali ini lebih cepat, karena lebih sedikit yang perlu ditebak.')],
  28: () => [layar('Hari ke-28. Hujan reda. Di depan ruko, tukang parkir menghitung setoran dan salah dua kali.')],
  29: () => [layar('Tanggal 29. Warung buka seperti biasa. Bangkunya sudah ada yang duduki.')],
  30: (g) => [layar('Tanggal 30. Selembar kertas diselipkan di bawah pintumu: “Rapat. Nanti malam. Jangan bilang ada rapat.”'), layar(`Buktimu ${buktiku(g).length} dari ${Object.keys(BUKTI).length}. Nama baikmu ${g.s.nama}.`)],
  31: (g) => [layar('Tanggal 31. Gerobak besar diparkir di mulut gang sejak subuh. Kosong.'), layar(g.totalUtang() ? `Utangmu ${rp(g.totalUtang())}. Yang bisa dilunasi, lunasi hari ini. Besok bukunya ditutup.` : 'Tidak ada namamu di buku siapa pun. Itu jarang, di sini.'), ['tini', 'Makan dulu. Apa pun nanti malam, jangan perut kosong.']],
};
/** Percakapan pagi dari Babak 2 dan 3, atau null. Banjir dimainkan di pagi hari. */
export function pagiBabak(g) { const h = g.s.hari, k = hariIni(g); if (k?.pagi) return k.node(g); if (h === 27) return menagih(g); return PAGI[h] ? { baris: PAGI[h](g) } : null; }
export const MALAM = {
  8: [layar('Dari jauh, tiga ketukan. Pelan. Bukan pintumu. Belum.')],
  9: [layar('Tiga ketukan di pintu seberang, pelan dan sopan. Besok tanggal 10.')],
  12: [layar('Hujan sejak magrib. Selokan mulai bersuara seperti orang yang mau mengatakan sesuatu.')],
  15: [layar('Dari kamar Dodi terdengar musik riang, lalu sunyi, lalu musik riang lagi.')],
  18: [layar('Bu Tini mencoret angka di papan harga. Kapurnya patah.')],
  22: [layar('Bang Rompal minum kopi di warung sampai larut. Dia bicara pelan. Yang mendengar banyak.')],
  25: [layar('Di luar, Bang Rompal berjalan pelan sambil menulis di buku kecil. Di depan tiap pintu dia berhenti sebentar, lalu mencentang.')],
  26: [layar('Kamu mendengar langkah berhenti di depan pintumu. Lebih lama dari di pintu lain.'), layar('Babak 2 selesai. Tagihan berikutnya: semuanya.')],
  29: [layar('Ucup melihat Bang Rompal mengukur lebar gang dengan langkah kaki. Lebar gangnya satu gerobak.')],
};
export const JUDUL = {
  ...JUDUL_JALAN,
  10: { bayar: ['Aman', 'Rasanya seperti sebelum bayar, dikurangi dua puluh lima ribu.'], tolak: ['Belum ada yang dijaga', 'Di buku kecil itu, namamu sekarang punya keterangan.'], perantara: ['Muka baru', 'Uangnya receh semua. Bunyinya ikut sampai kamar.'] },
  13: { bantu: ['Garis baru', 'Kamu basah sampai lutut, dan hafal berat badan semua orang tua di gang ini.'], sendiri: ['Sepatu kering', 'Semua barangmu selamat. Kamu menghitungnya dua kali, dalam kamar yang sunyi.'], gerobak: ['Sepuluh ribu sekali angkut', 'Uangnya kering. Hanya itu yang kering malam ini.'] },
  16: { temani: ['Jam lima pagi', 'Dia menyerahkan ponselnya. Tangannya butuh sebentar untuk percaya.'], main: ['Pemain baru', 'Uangnya di tanganmu. Musiknya masih di kepalamu.'], pinjam: ['Terakhir', 'Dia bilang terakhir. Kamu juga pernah bilang begitu ke orang lain.'] },
  19: { penuh: ['Kiriman', 'Di kampung, seseorang akhirnya memeriksakan batuknya.'], separuh: ['Separuh, dan jujur', 'Teleponnya lebih pendek dari biasanya, dan lebih lama kamu ingat.'], belum: ['Belum gajian', 'Dia tahu. Kamu tahu dia tahu.'] },
  21: { ketemu: ['Pulang jalan kaki', 'Dua orang, satu koper pinjaman, dan angin yang katanya dicari.'], lunas: ['Enggak tahu siapa', 'Ada yang membayar utang Dodi. Orangnya sedang membaca kalimat ini.'], biar: ['Kasur yang rapi', 'Pintu kamarnya tetap terbuka. Tidak ada yang menutupnya.'] },
  23: { bantah: ['Sampulnya hitam', 'Semua orang pernah melihat buku itu. Baru hari ini ada yang menyebut warnanya.'], diam: ['Dua pintu', 'Ditutup lebih cepat dari biasanya. Kamu mendengar kuncinya.'], fitnah: ['Murid', 'Ada yang mengangguk kepadamu dari ujung gang. Kamu tidak minta dianggukkan.'] },
  24: { sendiri: ['Lembar terakhir', 'Agak susah dilepas.'], pinjol: ['Setuju, setuju, setuju', 'Atapnya selesai. Kontakmu sekarang kontak mereka juga.'], kas: ['Dua menit', 'Rapat paling pendek dalam sejarah RT 03, dan isinya kamu.'], jual: ['Dipakai sekali', 'Kopernya jadi ringan. Itu bukan kabar baik.'], ember: ['Tiap dua puluh menit', 'Tidak ada yang menyebutnya menginap.'] },
  28: { telusuri: ['Senyum, Rompal', 'Bajumu basah. Fotonya jelas.'], kumpul: ['Ketuk, senyum, diam', 'Diamnya yang penting.'], diam: ['Malam ini bukan kamu', 'Lampunya kamu matikan. Langkahnya lewat.'] },
  29: { bayar: ['Bodoh', 'Tehnya dituang penuh, sampai ke bibir gelas.'], warga: ['Meja penuh kertas', 'Ternyata semua orang mengira cuma dia.'], lewat: ['Kaca pecah', 'Besok tehnya ada, tetapi tidak disodorkan.'] },
  30: { lawan: ['Cuma pintu', 'Tidak semua orang harus berani. Cukup tidak mengunci.'], simpan: ['Separuh benar', 'Kopermu terasa berat waktu pulang.'], jual: ['Yang terakhir gratis', 'Satu lembar untuk tiap nama. Kamu ikut disebut.'] },
};
const JUDUL_ID = Object.fromEntries(QUEST.map((k) => [k.hari, k.id]));
export const judulBabak = (g) => JUDUL[g.s.hari]?.[q(g)[JUDUL_ID[g.s.hari]]] ?? null;
export function ingatBabak(g) {
  const a = q(g), h = g.s.hari; return [
    ...ingatJalan(g),
    h === 10 && { bayar: 'Bang Rompal akan kangen lagi tanggal 20.', tolak: 'Bang Rompal menulis sesuatu yang lebih panjang dari centang.', perantara: 'Mbak Sum menghitung recehnya dua kali.' }[a.aman],
    h === 13 && { bantu: 'Kakek Darmo bercerita ada yang menggendongnya. Lagi.', sendiri: 'Seseorang memanggil namamu semalam. Dia tidak akan memanggil lagi.', gerobak: 'Satu gang hafal tarif gerobakmu.' }[a.banjir],
    h === 16 && { pinjam: 'Dodi mencatat pinjamannya di kepala. Kepalanya penuh.', main: 'Aplikasi itu masih ada di ponselmu.', temani: 'Ponsel Dodi ada di kaleng beras Bu Tini.' }[a.slot],
    h === 19 && { penuh: 'Ibu akan ke puskesmas hari Senin.', separuh: 'Ibu menyimpan ceritamu, bukan cuma uangnya.', belum: 'Ibu batuk, lalu bilang debu.' }[a.kampung],
    h === 21 && a.dodi === 'biar' && 'Tiga hari lagi Dodi pulang sendiri. Dia tidak mengetuk pintumu lagi.', h === 21 && a.dodi === 'ketemu' && 'Dodi berutang dua ribu padamu. Yang ini pasti dia bayar.',
    h === 24 && a.atap === 'pinjol' && 'SenyumCash menyalin seluruh kontakmu.', h === 25 && (a.iuran === 'bayar' ? 'Kartu Iuran Sehat ada di koper. Wajahnya hampir kamu.' : 'Kamu belum ikut yang wajib.'),
    h >= 27 && h < 31 && `Buktimu ${buktiku(g).length} dari ${Object.keys(BUKTI).length}.`, h === 30 && a.rapat === 'jual' && 'Semua nama di rapat itu sekarang ada harganya.',
    h === 31 && a.penagihan === 'bongkar' && 'Gang Sempit tidak punya penagih lagi.', h === 31 && a.penagihan && a.penagihan !== 'bongkar' && 'Buku kecil itu masih mencentang pintu.', h === 31 && a.penagihan === 'absen' && 'Malam itu mereka mencarimu. Kamu tidak ada.',
  ].filter(Boolean);
}
