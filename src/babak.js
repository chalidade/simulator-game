import { ambilAlih, bisaAmbilAlih, ibuTiada, koperGelap, orangRompal } from './gelap.js';
import { akhirBeban, bebanKoper, ibuSembuh } from './beban.js';
import { akhirSuara } from './pesan-suara.js';
import { nilaiUsaha } from './usaha-besar.js';
import { nilaiToko } from './toko-sendiri.js';
import { sisaModal } from './jenjang.js';
import { ATUR, rp } from './data.js';
import { TEMPAT, TOILET } from './peta.js';
import { rumahku } from './rumah.js';
import { akhirBapak, jejakku } from './bapak.js';
import { PINDAH, dimainkan } from './hari-main.js';
import { JUDUL_JALAN, PAGI_JALAN, QUEST_JALAN, ingatJalan, pilih, tutupBos } from './jalan.js';

// Babak 2 (Terjepit) dan Babak 3 (Penagihan), dari Naskah Season 1. Uang dalam ribuan rupiah.
// Keputusannya disimpan di s.cerita.q: id ke jawaban, dan s.cerita.bukti: bukti selain kuitansi seragam yang ada di koper.
export const BABAK = {
  aman: 25, perantara: 50, pintu: 100, banjir: 150, gerobak: 100, slot: { pinjam: 200, menang: 300, kalah: 700, utang: 200 }, kampung: 500, dodi: 300,
  atap: 400, jual: 200, iuran: 100, pengumpul: 500, jatah: 200, kabar: 250, bukti: 4, nama: 8, jejak: 3,
  tamat: { bongkar: [300, 500], damai: [500, 750], ikut: [25000, 750] },      // [uang, utang yang hilang]
  ending: { terusir: 1250, sisa: 200, nama: 2, utang: 500, naik: 500, sehat: 3 }, koper: { sehat: 4, utang: 2000, uang: 1500 },
};
const B = BABAK, layar = (t) => ['layar', t], q = (g) => (g.s.cerita.q ??= {});
export const BUKTI = { kuitansi: 'Kuitansi seragam dari ruko', dodi: 'Catatan Dodi: nama, jam, dan nomor penagih', buku: 'Foto semua halaman buku kecil Bang Rompal', suara: 'Rekaman suara dari dalam mobil', warga: 'Kuitansi warga yang ditagih dua kali', data: 'Salinan data penagihan SenyumCash dari lantai 3', tas: 'Foto kuitansi kosong dari tas Bang Rompal', gun: 'Daftar lapak Om Gun, dengan nama Bang Rompal', dalam: 'Rekaman pegawai loket yang minta uang', atas: 'Daftar rumah yang mau dikosongkan Senyum Rakyat' };
export const buktiku = (g) => [...(g.punya('kuitansi') ? ['kuitansi'] : []), ...(g.s.cerita.bukti ?? [])];
export const dapatBukti = (g, ...id) => { const l = (g.s.cerita.bukti ??= []); for (const i of id) if (!l.includes(i)) l.push(i); g.kabar(`Bukti: ${buktiku(g).length} dari ${Object.keys(BUKTI).length}`, 'baik'); };
const sakit = (g, n = 1) => { g.s.sehat = Math.max(1, g.s.sehat - n); g.kabar('Sehatmu turun', 'buruk'); };
const diGang = (g) => g.s.rumah.id === 1;

/** Sambung satu percakapan dengan percakapan berikutnya. */
export function sambung(g, node, lalu) {
  if (!node) return lalu();
  if (node.pilihan) return { ...node, pilihan: node.pilihan.filter(Boolean).map((p) => ({ ...p, aksi: () => sambung(g, p.aksi?.(g), lalu) })) };
  const n = lalu(); return { ...n, adegan: node.adegan ?? n.adegan, ...(node.sesudah ? { sesudah: node.sesudah, sesudahBaris: node.sesudahBaris ?? node.baris.length } : {}), baris: [...node.baris, ...n.baris], selesai: () => { node.selesai?.(); n.selesai?.(); } };
}
/** Utang yang dihapus Bang Rompal: utang kepadanya dulu, lalu yang paling besar. Mengembalikan jumlah yang hilang. */
export function hapusUtang(g, n) {
  const awal = g.totalUtang(), urut = [...g.s.utang].sort((a, b) => /Rompal/.test(b[0]) - /Rompal/.test(a[0]) || b[1] - a[1]);
  for (const u of urut) { const k = Math.min(n, u[1]); u[1] -= k; n -= k; } g.s.utang = g.s.utang.filter((u) => u[1] > 0); return awal - g.totalUtang();
}

// ---- Babak 2: Terjepit ---------------------------------------------------------------------------
const uangAman = (g) => ({
  adegan: g.s.rumah.id ? 'kisah-ketuk' : undefined,
  baris: [layar(diGang(g) ? 'Malam-malam Bang Rompal mengetuk pintumu.' : 'Malam-malam Bang Rompal mengetuk pintumu. Padahal kamu tidak pernah memberi tahu dia alamatmu.'), ...(g.s.musuh.rompal ? [['rompal', '(memegang pipinya) Pukulanmu waktu itu masih Abang ingat.']] : []), ['rompal', 'Bayar uang aman, dua puluh lima ribu. Semua rumah di gang ini bayar ke Abang.'], ['kamu', 'Aman dari siapa, Bang?'], ['rompal', '(tersenyum) Aman dari Abang. Kalau kamu enggak bayar, barangmu bisa rusak.']],
  pilihan: [
    { t: 'Bayar', harga: B.aman, aksi: () => { pilih(g, 'aman', 'bayar'); g.bayar(B.aman, 'Uang aman'); return { baris: [layar('Bang Rompal memberi tanda lunas di bukunya.'), ['rompal', 'Tanggal 20 Abang datang lagi. Siapkan uangnya.']] }; } },
    { main: 'tahanPintu', jalur: 'baik', t: 'Tolak', aksi: () => { pilih(g, 'aman', 'tolak'); sakit(g); g.namaBaik(1); return { baris: [['kamu', 'Saya belum punya apa-apa yang perlu dijaga, Bang.'], layar('Bang Rompal tertawa, lalu mencatat bahwa kamu menolak.'), layar('Kamu tidak bisa tidur semalaman karena takut. Tapi paginya warga memuji keberanianmu.')] }; } },
    { main: 'tagih', jalur: 'gelap', t: `Bantu dia menagih, dapat ${rp(B.perantara)}`, aksi: () => { pilih(g, 'aman', 'perantara'); g.dapat(B.perantara, 'Dari Bang Rompal'); g.namaBaik(-1); g.s.jejakKotor++; return { baris: [['rompal', 'Bagus. Kamu yang tagih rumah-rumah di lorong belakang. Mereka enggak takut sama orang baru.'], layar('Mbak Sum membayar pakai uang receh. Dia tidak mau melihat wajahmu.')] }; } }],
});
const uangAmanLagi = (g) => {
  const a = q(g).aman; if (a === 'bayar') return { adegan: g.s.rumah.id ? 'kisah-ketuk' : undefined, baris: [layar('Tanggal 20. Bang Rompal mengetuk pintumu lagi.'), ['rompal', 'Waktunya bayar uang aman lagi. Dua puluh lima ribu.']], pilihan: [
    { t: 'Bayar lagi', harga: B.aman, aksi: () => { pilih(g, 'aman2', 'bayar'); g.bayar(B.aman, 'Uang aman'); return { baris: [['rompal', 'Bagus, kamu selalu bayar. Bulan depan mungkin naik sedikit.']] }; } },
    { t: 'Kali ini tidak', aksi: () => { pilih(g, 'aman2', 'tolak'); return rusak(g); } }] };
  if (a === 'tolak') { pilih(g, 'aman2', 'rusak'); return rusak(g); }
  pilih(g, 'aman2', 'lewat'); return a === 'perantara' ? { baris: [layar('Tanggal 20. Bang Rompal menagih uang aman lagi. Dia melewati pintumu, karena kamu orangnya. Tetanggamu yang ditagih.')] } : null;
};
const rusak = (g) => { g.bayar(B.pintu, 'Memperbaiki pintu', 'wajib'); return { adegan: 'kisah-rusak', baris: [layar('Karena kamu tidak bayar uang aman, malam itu juga kunci pintumu dirusak orang.'), ['rompal', '(lewat) Wah, pintumu rusak, ya? Makanya, bayar uang aman.'], layar(`Kamu harus membayar ${rp(B.pintu)} untuk memperbaiki pintunya.`)] }; };

const airMasuk = (g) => {
  const terendam = () => { if (!diGang(g)) return []; g.bayar(B.banjir, 'Barang terendam', 'wajib'); return [layar(`Waktu kamu kembali, kamarmu sudah terendam. Kerugian barangmu ${rp(B.banjir)}.`), ['dodi', 'Kamar lu kebanjiran juga? Kamar gue juga. Tiap tahun begini.']]; };
  return {
    adegan: 'kisah-banjir',
    baris: [layar('Tanggal 13, jam dua pagi. Hujan sejak magrib. Seseorang memukul tiang listrik, tanda bahaya.'), ...(diGang(g) ? [] : [layar('Ponselmu berbunyi terus. Grup RT bilang gang kebanjiran. Kamu berlari ke sana.')]), ['ucup', 'Banjir! Banjir! (gembira) Besok libur!'], layar('Air sudah setinggi mata kaki, dan terus naik. Kakek Darmo masih duduk di kursinya. Dia tidak kuat berjalan sendiri.'), ['rt', 'Tenang, semuanya. Saya sudah lapor minta bantuan. Tapi antreannya masih nomor 88.']],
    pilihan: [
      { main: 'jemputBanjir', jalur: 'baik', t: 'Bantu tetangga mengungsi', aksi: () => { pilih(g, 'banjir', 'bantu'); sakit(g); g.namaBaik(2); g.dekat('kakek', 1); return { sesudah: 'kisah-banjir-bantu', sesudahBaris: 0, baris: [layar('Kamu menggendong Kakek Darmo ke lantai atas warung. Di sana aman dari banjir.'), ['kakek', 'Dulu waktu banjir, penghuni lama kamarmu juga menggendong saya. Kopernya sama dengan kopermu.'], ...terendam()] }; } },
      { main: 'barangBanjir', t: 'Selamatkan barang sendiri', aksi: () => { pilih(g, 'banjir', 'sendiri'); return { sesudah: 'kisah-banjir-sendiri', sesudahBaris: 0, baris: [layar('Kamu menaruh semua barangmu di atas lemari. Barangmu selamat.'), layar('Di luar ada yang memanggil namamu, minta tolong. Kamu tidak keluar.')] }; } },
      { main: 'gerobakBanjir', jalur: 'gelap', t: `Sewakan gerobak, dapat ${rp(B.gerobak)}`, aksi: () => { pilih(g, 'banjir', 'gerobak'); g.dapat(B.gerobak, 'Sewa gerobak waktu banjir'); g.namaBaik(-2); return { sesudah: 'kisah-banjir-gerobak', sesudahBaris: 0, baris: [layar('Kamu menyewakan gerobak untuk mengungsi. Sepuluh ribu sekali jalan.'), ['sum', 'Anak saya harus bayar juga?'], ['kamu', 'Setengah.'], layar('Mbak Sum tetap membayar penuh. Dia kelihatan kecewa padamu.'), ...terendam()] }; } }],
  };
};

const slotDodi = (g) => ({
  adegan: 'kisah-slot',
  baris: [layar(diGang(g) ? 'Jam satu malam. Dodi masih main slot di kamarnya. Slot itu judi di ponsel.' : 'Jam satu malam. Dodi menelepon, minta tolong. Kamu datang ke kamarnya. Dia sedang main slot, judi di ponsel.'), ['dodi', 'Sekali lagi. Habis ini gue pasti menang.'], ['kamu', 'Kalah berapa?'], ['dodi', 'Enggak kalah. Gue kan belum berhenti main.'], layar('Di meja ada kotak cincin yang sudah kosong.'), ['dodi', 'Cincin ibu gue. Gue gadaikan, besok gue tebus. Pinjami gue uang, dong. Ini yang terakhir.']],
  pilihan: [
    { t: 'Pinjami uang', harga: B.slot.pinjam, aksi: () => { pilih(g, 'slot', 'pinjam'); g.bayar(B.slot.pinjam, 'Pinjaman untuk Dodi'); return { baris: [layar('Dodi langsung memakai uangmu untuk main slot lagi. Uangnya habis dalam semenit.'), ['dodi', 'Gue ganti.'], layar('Dodi berjanji sungguh-sungguh. Tapi dia tidak punya uang.')] }; } },
    { jalur: 'gelap', t: 'Ikut main sekali', aksi: () => { pilih(g, 'slot', 'main'); g.dapat(B.slot.menang, 'Menang slot'); return { baris: [layar('Kamu menang! Aplikasi slot memang sering membiarkan pemain baru menang, supaya ketagihan.'), ['dodi', 'Tuh, kan!'], layar('Dodi jadi semakin yakin untuk terus main. Itu gara-gara kamu.')] }; } },
    { main: 'temaniDodi', jalur: 'baik', t: 'Temani dia berhenti', aksi: () => { pilih(g, 'slot', 'temani'); sakit(g); g.namaBaik(1); g.dekat('dodi', 1); return { sesudah: 'kisah-slot-temani', sesudahBaris: 0, baris: [layar('Kamu menemani Dodi sampai pagi supaya dia tidak main lagi. Dia sempat marah, lalu menangis. Jam lima pagi dia menyerahkan ponselnya.'), ['dodi', 'Simpan ponsel gue. Kalau gue minta lagi, jangan dikasih, ya.'], layar('Kamu menitipkan ponsel Dodi ke Bu Tini. Dia menyimpannya di kaleng beras.')] }; } }],
});

const teleponKampung = (g) => ({
  adegan: 'rumah-19',
  baris: [layar(`Tanggal 19. ${g.s.uang < 200 ? 'Uangmu tinggal sedikit. ' : ''}Ponselmu bergetar. Ibu menelepon.`), ['ibu', 'Sudah makan, Nak?'], ['kamu', 'Sudah, Bu.'], ['ibu', 'Makan apa?'], layar(g.s.uang < 200 ? 'Padahal kamu cuma punya satu mi instan, untuk makan siang dan malam.' : g.s.makan < 2 ? 'Padahal hari ini kamu belum sempat makan yang benar.' : 'Kamu tidak bilang kalau tadi kamu makan sambil berdiri, karena buru-buru kerja lagi.'), ['kamu', 'Lengkap, Bu.'], ['ibu', 'Bagus. Di sini juga baik. Cuma atapnya bocor, dan adikmu Sari butuh uang buku. (batuk)'], ...(g.s.ibu === 'jujur' ? [['ibu', 'Kalau berat, jangan dipaksa. Ibu cuma cerita.']] : []), ['kamu', 'Ibu butuh berapa?'], ['ibu', 'Enggak usah, Nak. (diam) Kalau ada saja.']],
  pilihan: [
    { t: 'Kirim penuh', harga: B.kampung, aksi: () => { pilih(g, 'kampung', 'penuh'); g.bayar(B.kampung, 'Kiriman ke kampung'); g.dekat('ibu', 2); return { sesudah: 'rumah-19-penuh', baris: [layar(g.s.uang < 200 ? 'Uangnya terkirim. Malam ini kamu harus berhemat makan.' : 'Uangnya terkirim. Kamu melihat sisa uangmu, lalu menutup ponsel.'), ['ibu', 'Banyak sekali, Nak. Terima kasih. Ibu pakai juga untuk periksa batuk ke dokter.']] }; } },
    { t: 'Kirim separuh, dan jujur', harga: B.kampung / 2, aksi: () => { pilih(g, 'kampung', 'separuh'); g.bayar(B.kampung / 2, 'Kiriman ke kampung'); g.dekat('ibu', 2); return { sesudah: 'rumah-19-separuh', baris: [['kamu', 'Baru ada separuh, Bu. Di sini juga lagi seret.'], ['ibu', 'Enggak apa-apa. Ibu lebih suka kamu jujur daripada kamu kirim banyak.']] }; } },
    { t: 'Bilang belum gajian', aksi: () => { pilih(g, 'kampung', 'belum'); return { sesudah: 'rumah-19-belum', baris: [['kamu', 'Belum gajian, Bu.'], ['ibu', 'Oh, ya sudah. Enggak apa-apa, Nak.'], layar('Dari suaranya, Ibu tahu kamu tidak jujur. Tapi Ibu tidak bertanya lagi.')] }; } }],
});

const dodiHilang = (g) => ({
  adegan: 'kisah-dodi-kosong',
  baris: [layar('Kamar Dodi terbuka dan kosong. Dia tidak pulang semalam, dan warga mulai khawatir.'), ['tini', 'Semalam ada dua penagih utang yang mencari Dodi. Sekarang Dodi menghilang.'], layar('Dodi meninggalkan kertas di dinding: “Gue pergi dulu. Jangan dicari.”')],
  pilihan: [
    { jalur: 'baik', t: 'Cari sampai ketemu', aksi: () => { pilih(g, 'dodi', 'cari'); return { baris: [['tini', 'Kami sudah cari di pangkalan ojol dan di warnet. Yang belum itu terminal. Coba kamu cari di sana.']] }; } },
    { jalur: 'baik', t: 'Lunasi utangnya', harga: B.dodi, aksi: () => { pilih(g, 'dodi', 'lunas'); g.bayar(B.dodi, 'Utang Dodi'); g.namaBaik(1); g.dekat('dodi', 2); return { baris: [layar('Kamu membayar utang Dodi ke penagihnya. Kuitansinya berlogo Senyum Rakyat. Besoknya Dodi pulang.'), ['dodi', 'Siapa yang bayar?'], ['kamu', 'Enggak tahu.'], ['dodi', '(lama diam) Bilang ke orangnya, gue enggak akan lupa.']] }; } },
    { t: 'Biarkan', aksi: () => { biarkanDodi(g); return { baris: [['tini', 'Ya sudah. Semoga dia baik-baik saja.']] }; } }],
});
const biarkanDodi = (g) => { pilih(g, 'dodi', 'biar'); g.namaBaik(-1); };
const dodiKetemu = (g) => ({ adegan: 'kisah-dodi-terminal', baris: [layar('Dodi duduk di bangku depan toilet umum terminal. Dia sudah enam jam di sana.'), ['dodi', 'Gue belum bayar toiletnya. Uang gue habis, dua ribu saja enggak punya.']], pilihan: [{ main: 'kejarDodi', t: 'Bayar dua ribu, ajak pulang', harga: 2, pokok: true, aksi: () => { pilih(g, 'dodi', 'ketemu'); g.bayar(2, 'Toilet terminal', 'pokok'); g.lewat(50); g.lelah(12); sakit(g); g.namaBaik(1); g.dekat('dodi', 2); return { baris: [layar('Kalian pulang berjalan kaki. Sampai di mulut gang, Dodi bilang terima kasih. Dia terlalu malu untuk melihatmu.')] }; } }, { t: 'Beri dia waktu' }] });

const aduDomba = (g) => {
  const berani = g.s.nama >= 5; return {
    baris: [layar('Warung sedang ramai. Waktu kamu datang, semua orang langsung diam.'), ['rompal', '(kepada warga) Hati-hati sama orang baru ini. Katanya dia mencatat utang kalian untuk dilaporkan.'], layar('Itu bohong. Bang Rompal menyebarkannya supaya warga tidak percaya padamu. Sesudah itu dia pergi.')],
    pilihan: [
      { main: 'bantah', jalur: 'baik', t: 'Bantah terbuka', kunci: !berani && 'Nama baikmu belum cukup. Warga belum percaya padamu', aksi: () => { pilih(g, 'adu', 'bantah'); g.namaBaik(1); return { baris: [['kamu', 'Yang punya buku catatan di gang ini siapa?'], layar('Semua orang diam. Mereka tahu yang punya buku catatan itu Bang Rompal.'), ['tini', 'Betul. Yang mencatat utang kita itu Rompal sendiri. Bukunya kecil, sampulnya hitam.']] }; } },
      { t: 'Diam', aksi: () => { diamDomba(g); return { baris: [layar('Kamu diam saja. Sebagian warga jadi percaya omongan Bang Rompal. Waktu kamu pulang, dua tetangga menutup pintu.')] }; } },
      { jalur: 'gelap', t: 'Balas dengan fitnah', aksi: () => { pilih(g, 'adu', 'fitnah'); g.s.jejakKotor++; g.dekat('yanto', -2); return { baris: [['kamu', 'Saya dengar malah Mas Yanto yang lapor-lapor.'], layar('Warga sekarang curiga pada Mas Yanto. Padahal dia tidak salah apa-apa, dan dia belum tahu.'), layar('Di ujung gang, Bang Rompal mengangguk kepadamu. Dia senang kamu memakai caranya.')] }; } }],
  };
};
const diamDomba = (g) => { pilih(g, 'adu', 'diam'); g.namaBaik(-1); };

const cairLima = (g) => {
  const s = g.s, jalanan = !s.rumah.id, siapa = jalanan ? 'tini' : rumahku(g).siapa, i = ATUR.pinjol.pilihan.findIndex((p, n) => p[0] >= B.atap && g.cairPinjol(n) >= B.atap), P = ATUR.pinjol.pilihan[i];
  return {
    adegan: jalanan ? undefined : 'kisah-bocor',
    baris: jalanan ? [layar('Hujan. Atap warung Bu Tini bocor tepat di atas bangku tempat orang-orang biasa menunggumu.'), ['tini', `Tukangnya minta ${rp(B.atap)} malam ini juga. Saya malu minta tolong, tapi uang saya enggak cukup.`], layar('Ponsel berbunyi. SenyumCash. “Butuh dana? Kami tahu. Kami selalu tahu.”')] : [layar('Hujan deras. Atap kamarmu bocor, tepat di atas kasur. Atapnya harus diperbaiki malam ini.'), [siapa, `Ongkos tukangnya kita bagi. Bagianmu ${rp(B.atap)}, dibayar malam ini.`], layar('Ponsel berbunyi. SenyumCash. “Butuh dana? Kami tahu. Kami selalu tahu.”')],
    pilihan: [
      { main: 'atapPaku', t: 'Uang sendiri', harga: B.atap, aksi: () => { pilih(g, 'atap', 'sendiri'); g.bayar(B.atap, 'Patungan atap'); return { baris: [layar('Kamu membayar bagianmu. Uangmu berkurang banyak, tapi kamu tidak berutang.'), layar('Atapnya diperbaiki malam itu juga. Kamarmu tidak bocor lagi.')] }; } },
      P && { t: `SenyumCash: cair ${rp(P[0])}, kembali ${rp(P[1])}`, aksi: () => { pilih(g, 'atap', 'pinjol'); g.pinjol(i, 'hidup'); g.bayar(B.atap, 'Patungan atap'); return { baris: [layar('Aplikasinya minta izin melihat kontak, kamera, foto, dan lokasimu. Kamu menekan “Setuju” semuanya.'), layar(`Kamu harus mengembalikan ${rp(P[1] - P[0])} lebih banyak dari yang kamu terima. Itu bunganya.`), layar('Sekarang mereka punya semua nomor temanmu. Kalau kamu telat bayar, mereka akan menghubungi semuanya.')] }; } },
      { main: 'atapPaku', t: 'Pinjam kas gang', kunci: s.nama < 4 && 'Nama baikmu belum cukup. Pak RT belum percaya padamu', aksi: () => { pilih(g, 'atap', 'kas'); g.utang(B.atap, 'Kas gang RT 03'); return { baris: [['rt', 'Kas gang itu uang warga. Saya harus tanya warga dulu.'], layar('Pak RT bertanya ke warga di warung. Dua menit kemudian mereka setuju.'), ['tini', 'Kasih saja. Dia orangnya bisa dipercaya.'], layar('Kamu dapat pinjaman tanpa bunga. Uangnya tetap harus kamu kembalikan.')] }; } },
      jalanan ? { main: 'tadahAir', t: 'Pegangi embernya semalaman', aksi: () => { pilih(g, 'atap', 'ember'); sakit(g); g.namaBaik(1); g.dekat('tini', 1); return { baris: [layar('Kamu dan Bu Tini bergantian membuang air dari ember, semalaman.'), ['tini', 'Terima kasih, ya. Besok saya cari terpal. Sarapanmu sudah saya siapkan di meja.']] }; } }
        : { main: 'jualBarang', t: `Jual barang, sisanya ${rp(B.atap - B.jual)} dari kantong`, aksi: () => { pilih(g, 'atap', 'jual'); g.dapat(B.jual, 'Jual barang'); g.bayar(B.atap, 'Patungan atap', 'wajib'); sakit(g); return { baris: [layar('Kamu menjual sepatu wawancara, selimut, dan satu barang yang kamu bawa dari kampung.'), ['pembeli', 'Sepatunya masih bagus. Jarang dipakai, ya?'], ['kamu', 'Sekali.'], layar('Koper Bapak tidak kamu jual.')] }; } }],
  };
};

const iuranSehat = (g) => ({
  baris: [layar('Di kantor Layanan warga ada spanduk aturan baru: semua warga wajib membayar Iuran Sehat. Di pojoknya ada logo Senyum Rakyat.'), ['petugas', 'Iuran Sehat sekarang wajib untuk semua orang. Kalau sudah bayar dan sakit, berobatnya gratis.'], ['kamu', 'Kalau tidak sakit?'], ['petugas', 'Tetap harus bayar.'], ['kamu', 'Kalau telat bayar?'], ['petugas', 'Kena denda. Bayar dendanya di meja nomor 4.'], layar('Kamu mencari meja nomor 4. Ternyata meja itu tidak ada.')],
  pilihan: [
    { main: 'iuran', t: 'Bayar', harga: B.iuran, kunci: !g.punya('domisili') && 'Perlu surat domisili', aksi: () => { pilih(g, 'iuran', 'bayar'); g.bayar(B.iuran, 'Iuran Sehat'); g.lewat(40); return { baris: [layar('Kamu mendapat kartu Iuran Sehat. Fotonya salah, itu foto orang lain.')] }; } },
    { t: 'Tunda', aksi: () => { pilih(g, 'iuran', 'tunda'); return { baris: [layar('Kamu tidak jadi bayar. Uangmu utuh, tapi kamu belum punya kartu Iuran Sehat.')] }; } }],
});

// ---- Babak 3: Penagihan --------------------------------------------------------------------------
/** Tanggal 27: yang lama mulai menagih. Hanya yang sesuai pilihanmu. */
function menagih(g) {
  const a = q(g), s = g.s, baris = [layar(`Tanggal ${s.hari}. Akibat dari keputusanmu yang dulu mulai terasa.`)]; if (a.tagih) return { baris }; pilih(g, 'tagih', true);
  if (a.atap === 'pinjol' && g.pinjaman()) { g.namaBaik(-2); baris.push(layar('Semua kontakmu menerima pesan: “Anda kenal orang ini? Dia belum membayar utangnya ke SenyumCash.”'), layar('Bu Tini juga menerimanya. Kamu malu sekali.')); }
  if (a.slot === 'main') { const n = Math.min(s.uang, B.slot.kalah); if (n) g.bayar(n, 'Kalah slot'); g.utang(B.slot.utang, 'Aplikasi slot'); baris.push(layar('Semalam kamu main slot lagi di ponsel. Awalnya cuma mau lihat-lihat.'), layar(`${n ? `Kamu kalah ${rp(n)}` : 'Kamu tidak punya uang lagi'}, dan sekarang kamu berutang ${rp(B.slot.utang)} ke aplikasinya. Waktu kamu berhenti, hari sudah subuh.`)); }
  if (a.slot === 'temani' && a.dodi !== 'biar') { dapatBukti(g, 'dodi'); baris.push(layar('Dodi mengetuk pintumu pagi-pagi. Dia mau membalas kebaikanmu.'), ['dodi', 'Gue catat semua orang yang menagih gue. Ada nama, jam, dan nomor teleponnya. Ini buat lu, bisa jadi bukti.']); }
  if (baris.length === 1) baris.push(layar('Untungnya, tidak ada yang menagihmu pagi ini.')); return { baris };
}

const setoranMalam = (g) => ({
  baris: [layar('Jam sebelas malam. Bang Rompal mengambil uang tagihan warga dari tukang parkir. Dia tidak pulang. Dia mau mengantar uang itu ke seseorang.'), ['tini', 'Hati-hati kalau mau mengikuti dia. Jangan sampai ketahuan.']],
  pilihan: [
    { main: 'ikutiRompal', jalur: 'baik', t: 'Ikuti dia diam-diam', kunci: g.s.sehat < 2 && 'Kamu terlalu sakit', aksi: () => { pilih(g, 'setoran', 'telusuri'); sakit(g); dapatBukti(g, 'buku', 'suara'); return { sesudah: 'kisah-setoran', sesudahBaris: 0, baris: [layar('Kamu mengikutinya di bawah hujan. Di belakang ruko, Bang Rompal memberikan tas uang itu ke seorang bos di dalam mobil. Kamu merekam suaranya.'), ['mobil', 'Uangnya kurang, Rompal.'], ['rompal', 'Warganya lagi susah, Pak.'], ['mobil', 'Bagus kalau susah. Orang susah pasti pinjam uang ke kita.'], layar('Buku kecil Bang Rompal jatuh. Isinya daftar utang warga: Bu Tini, Dodi, Pak RT. Tiap utang dicatat tiga kali, supaya bisa ditagih tiga kali.'), layar('Kamu memotret semua halamannya. Sekarang kamu punya bukti kuat.')] }; } },
    { main: 'tagih', jalur: 'gelap', t: `Jadi penagih, dapat ${rp(B.pengumpul)}`, aksi: () => { pilih(g, 'setoran', 'kumpul'); g.dapat(B.pengumpul, 'Dari Bang Rompal'); g.namaBaik(-1); g.s.jejakKotor += 2; return { baris: [['rompal', g.s.gelap.tahap ? 'Orang luar sudah bisa kamu tagih. Mulai besok gangmu sendiri. Ketuk pintunya, senyum, lalu tunggu sampai mereka bayar.' : 'Bagus. Mulai besok kamu yang menagih warga. Ketuk pintunya, senyum, lalu tunggu sampai mereka bayar.'], layar('Sekarang kamu harus menagih tetanggamu sendiri.')] }; } },
    { t: 'Diam', aksi: () => { pilih(g, 'setoran', 'diam'); return { baris: [layar('Kamu mematikan lampu dan tidur. Kamu tidak tahu ke mana uang warga dibawa.')] }; } }],
});

const jatahWarung = (g) => ({
  sesudah: 'kisah-stoples', sesudahBaris: 4,
  baris: [layar('Bang Rompal datang ke warung Bu Tini. Dia mau minta uang.'), ['rompal', 'Uang kebersihan, Bu.'], ['tini', 'Yang membersihkan warung ini saya sendiri. Kenapa harus bayar?'], ['rompal', 'Kalau enggak bayar, warungnya bisa rusak, Bu.'], layar('Bang Rompal menggeser stoples ke pinggir meja. Dia mengancam akan memecahkannya.')],
  pilihan: [
    { jalur: 'baik', t: 'Bantu bayar', harga: B.jatah, aksi: () => { pilih(g, 'jatah', 'bayar'); g.bayar(B.jatah, 'Uang kebersihan warung'); g.namaBaik(2); g.dekat('tini', 2); return { baris: [layar('Kamu membayarkan uangnya. Bang Rompal menghitungnya, lalu pergi.'), ['tini', 'Kenapa kamu yang bayar? Itu uangmu. (menuang teh) Terima kasih, ya. Ini, minum.']] }; } },
    { main: 'kuitansi', jalur: 'baik', t: 'Kumpulkan warga dan kuitansinya (4 jam)', kunci: g.s.sehat < 2 ? 'Kamu terlalu sakit' : g.jam() > 19 && 'Orang-orang sudah pulang', aksi: () => { pilih(g, 'jatah', 'warga'); g.lewat(240); sakit(g); g.namaBaik(1); dapatBukti(g, 'warga'); return { baris: [layar('Kamu mendatangi rumah warga satu per satu, dan bertanya soal kuitansi dari Bang Rompal.'), ['warga', 'Saya kira cuma saya yang ditagih dua kali.'], layar('Ternyata banyak warga ditagih dua kali. Kuitansi mereka kamu kumpulkan untuk bukti.')] }; } },
    { t: 'Pura-pura tidak lihat', aksi: () => { lihatWarung(g); return { sesudah: 'kisah-pecah', sesudahBaris: 0, baris: [layar('Kamu pura-pura melihat ponsel, dan berjalan terus. Di belakangmu terdengar stoples Bu Tini dipecahkan.')] }; } }],
});
const lihatWarung = (g) => { pilih(g, 'jatah', 'lewat'); g.namaBaik(-1); g.dekat('tini', -1); };

const rapatWarga = (g) => ({
  sesudah: 'kisah-rapat', sesudahBaris: 1,
  baris: [['ucup', 'Besok malam Bang Rompal mau datang bawa gerobak besar! Katanya mau mengambil barang orang yang belum bayar utang!'], layar('Warga rapat diam-diam di rumah Pak RT. Lampunya dimatikan supaya tidak ketahuan Bang Rompal.'), ['rt', 'Jangan bilang siapa-siapa kalau kita rapat, ya. Saya takut Rompal tahu.'], ['tini', 'Besok malam dia datang. Kita harus bagaimana?'], layar('Tidak ada yang berani menjawab. Lalu semua orang melihat ke arahmu.')],
  pilihan: [
    { main: 'ajakLawan', jalur: 'baik', t: 'Ajak semua melawan', aksi: () => { pilih(g, 'rapat', 'lawan'); g.namaBaik(1); return { baris: [['kamu', 'Saya enggak minta semuanya berani. Saya cuma minta besok pintunya dibuka.'], ['sum', 'Kalau cuma membuka pintu, saya berani.']] }; } },
    { t: 'Simpan rencana sendiri', aksi: () => { pilih(g, 'rapat', 'simpan'); return { baris: [['kamu', 'Saya belum tahu juga, Pak.'], layar(`Kamu tidak bilang ke warga bahwa kamu punya rencana. Buktimu sekarang ada ${buktiku(g).length}.`)] }; } },
    { jalur: 'gelap', t: `Laporkan rapat ini ke Rompal, dapat ${rp(B.kabar)}`, aksi: () => { pilih(g, 'rapat', 'jual'); g.dapat(B.kabar, 'Dari Bang Rompal'); g.namaBaik(-2); g.s.jejakKotor += 2; return { baris: [['rompal', 'Siapa saja yang datang ke rapat itu?'], layar('Kamu menyebut nama tetanggamu satu per satu. Bang Rompal membayarmu untuk tiap nama.'), ['rompal', g.s.gelap.tahap ? 'Bagus. Tapi orang yang gampang menjual nama tetangga, gampang juga menjual nama Abang.' : 'Kamu juga ikut rapat, kan? Nama kamu Abang catat juga.']] }; } }],
});

const tampil = (nama, g, baris) => ({ ...epilog(g, baris), sesudah: `kisah-${nama}`, sesudahBaris: 0 });
const penagihan = (g) => {
  const s = g.s, n = buktiku(g).length, T = B.tamat; return {
    adegan: 'kisah-penagihan',
    baris: [layar('Listrik gang padam. Bang Rompal datang dengan enam anak buah dan satu gerobak kosong.'), ['rompal', 'Selamat malam, semua. Yang belum lunas utangnya, barangnya Abang ambil malam ini.'], layar('Anak buahnya mulai mengangkut barang: tabung gas Bu Tini, televisi tetangga, kasur Dodi. Pak RT cuma berdiri di depan rumahnya. Dia takut.'), ['rompal', s.musuh.rompal ? '(kepadamu) Dulu kamu pernah memukul Abang. Malam ini Abang bawa enam orang.' : s.gelap.tahap ? '(kepadamu) Kamu sudah makan uang Abang. Malam ini kelihatan: kamu ikut Abang, atau bela mereka?' : '(kepadamu) Kamu orang baru di sini. Pilih: ikut Abang, atau bela mereka?']],
    pilihan: [
      { main: 'bongkar', jalur: 'baik', t: 'Bongkar kecurangannya di depan warga', kunci: orangRompal(g) ? 'Warga tidak percaya padamu, karena kamu orangnya Bang Rompal' : q(g).rapat === 'jual' ? 'Warga tidak percaya padamu, karena kamu melaporkan rapat mereka' : n < B.bukti ? `Perlu ${B.bukti} bukti, kamu punya ${n}` : s.nama < B.nama && `Perlu nama baik ${B.nama}, namamu ${s.nama}`, aksi: () => {
        pilih(g, 'penagihan', 'bongkar'); g.dapat(T.bongkar[0], 'Uang yang dikembalikan'); const h = hapusUtang(g, T.bongkar[1]);
        return tampil('tagih-bongkar', g, [layar('Kamu naik ke bangku warung dan membacakan semua bukti. Ternyata Bang Rompal menagih utang yang sama berkali-kali.'), ['warga', 'Itu utang saya! Padahal sudah saya bayar lunas!'], ['sum', 'Saya juga.'], layar('Warga keluar dari rumah satu per satu, dan berdiri di belakangmu. Pak RT menyalakan senternya.'), ['rt', 'Saya ketua RT di sini. Saya yang akan melapor ke polisi. Sebut saja nama saya.'], layar('Bang Rompal kalah banyak. Untuk pertama kalinya dia kelihatan takut.'), ['rompal', 'Abang cuma disuruh. Bosnya bukan Abang.'], layar(`Barang-barang diturunkan dari gerobak. Uang di dalam tas dibagikan kembali, ${rp(T.bongkar[0])} untukmu.${h ? ` Utangmu ${rp(h)} juga dihapus, karena ternyata itu tagihan palsu.` : ''}`), layar('Ponsel Bang Rompal berdering terus. Yang menelepon bosnya. Dia tidak berani mengangkat.')]);
      } },
      bisaAmbilAlih(g) && { jalur: 'gelap', t: 'Rebut kursi Bang Rompal malam ini', aksi: () => {
        s.jejakKotor += 3; g.namaBaik(-3); const pistol = s.gelap.pistol === 'simpan', awal = [['kamu', 'Malam ini gerobaknya saya yang bawa, Bang.'], ['rompal', '(tertawa) Kamu? Anak kemarin sore?'], ...(pistol ? [layar('Kamu membuka jaketmu sedikit. Dia melihat benda yang dulu dia titipkan. Kamu tidak perlu memegangnya.')] : [])];
        if (ambilAlih(g)) { pilih(g, 'penagihan', 'rebut'); g.dapat(T.ikut[0], 'Uang di tas Bang Rompal'); hapusUtang(g, T.ikut[1]); return tampil('gelap-rebut', g, [...awal, layar('Satu per satu, anak buahnya pindah berdiri di belakangmu. Bang Rompal menghitung mereka, lalu melepas tasnya.'), ['rompal', 'Kursinya panas. Nanti kamu juga tahu.'], layar(s.gelap.atas?.pilih === 'jual' ? 'Besok paginya warga mulai mengosongkan rumah. Kamu yang memegang daftarnya.' : 'Warga menunggu apa yang akan kamu lakukan. Kamu menyuruh gerobaknya jalan terus.'), layar('Ponsel Bang Rompal berdering di tanganmu. Nama di layarnya cuma satu huruf. Kamu mengangkatnya.'), ['ketua', 'Akhirnya. Kita mulai lagi dari awal.']]); }
        pilih(g, 'penagihan', 'gagal'); const n = Math.round(Math.max(0, s.uang) * .5 / 10) * 10; if (n) g.bayar(n, 'Diambil Bang Rompal'); s.sehat = Math.max(1, s.sehat - 3); s.gelap.wilayah = {}; s.gelap.anak = []; return epilog(g, [...awal, layar('Kamu menunggu orang-orangmu bergerak. Tidak ada yang bergerak. Mereka lebih takut kepada Bang Rompal daripada setia kepadamu.'), ['rompal', 'Anak buah itu dibayar, bukan diteriaki.'], layar('Mereka mengambil separuh uangmu dan meninggalkanmu di depan warung. Bu Tini membukakan pintu. Dia tidak bilang apa-apa.')]);
      } },
      { t: 'Bayar supaya kamu dilepaskan', harga: T.damai[0], aksi: () => { pilih(g, 'penagihan', 'damai'); g.bayar(T.damai[0], 'Jalan damai'); hapusUtang(g, T.damai[1]); return epilog(g, [layar('Kamu membayar Bang Rompal. Dia mencoret namamu dari daftar, dan barangmu tidak diambil.'), layar('Tapi barang tetanggamu tetap diambil. Dodi melihatmu, lalu menunduk.')]); } },
      { main: 'dorongGerobak', jalur: 'gelap', t: 'Ikut Bang Rompal', kunci: s.jejakKotor < B.jejak && 'Bang Rompal belum percaya padamu', aksi: () => { pilih(g, 'penagihan', 'ikut'); g.dapat(T.ikut[0], 'Dari Bang Rompal'); hapusUtang(g, T.ikut[1]); g.namaBaik(-3); s.jejakKotor += 2; return tampil('tagih-ikut', g, [['rompal', `Bagus. Ini ${rp(T.ikut[0])}, uang muka buat kamu. Mulai bulan depan kamu yang menagih orang-orang pasar.`], layar('Belum pernah kamu memegang uang sebanyak itu. Kamu tahu itu uang warga.'), layar('Kamu ikut mendorong gerobaknya. Bu Tini melihatmu, lalu menaruh gelas teh yang biasa kamu pakai ke dalam gerobak.'), ['tini', 'Ini gelasmu. Ambil saja sekalian. Jangan datang ke warung saya lagi.']]); } },
      { main: 'kabur', t: 'Pergi sebelum subuh', aksi: () => { pilih(g, 'penagihan', 'pergi'); g.namaBaik(-2); return tampil('tagih-pergi', g, [layar('Waktu semua orang sibuk, kamu membawa kopermu lewat jalan belakang, dan pergi dari gang.'), layar('Seorang tetangga melihatmu pergi. Dia tidak bilang apa-apa.')]); } }],
  };
};

// ---- Ending -----------------------------------------------------------------------------------------
export const ENDING = {
  utuh: { judul: 'Masih Lengkap', teks: 'Tabunganmu habis untuk rumah sakit. Tapi Ibu sembuh, Sari ada di sebelahmu, dan satu gang mengantarmu pergi.', nasib: 'tabunganku habis, tapi keluargaku masih lengkap', lanjut: 'Kamu akan mulai lagi dari pasar. Kali ini banyak orang yang mau membantumu.' },
  naik: { judul: 'Naik Satu Anak Tangga', teks: 'Utangmu terkendali, dan untuk pertama kalinya kamu punya uang sisa untuk ditabung.', nasib: 'akhirnya aku punya tabungan', lanjut: 'Kamu akan menyewa kamar di atas kios kerabat Bu Tini, di pasar.' },
  pas: { judul: 'Pas-pasan', teks: 'Uangmu cukup untuk hidup, tapi tidak ada sisanya. Besok kamu berangkat kerja lagi.', nasib: 'uangku pas-pasan, besok kerja lagi', lanjut: 'Kamu akan menumpang di gudang pasar sambil mengangkut karung.' },
  berutang: { judul: 'Masih Berutang', teks: 'Kamu pindah, tapi utangmu ikut. Pesan SenyumCash datang tiap pagi.', nasib: 'pindah tempat, tapi utangnya tetap ikut', lanjut: 'Kamu akan kerja malam di terminal. Penagih utang tahu jam kerjamu.' },
  terusir: { judul: 'Terusir', teks: 'Gembok kamarmu sudah diganti, dan kopermu sudah ditaruh di luar.', nasib: 'diusir dari kamar, tinggal bawa koper', lanjut: 'Kamu akan tidur di emperan terminal, tanpa alamat tetap.' },
  tangan: { judul: 'Tangan Kanan', teks: 'Kamarmu sekarang bagus, dari uang hasil menagih tetangga. Ibu menelepon. Kamu tidak berani mengangkat.', nasib: 'jadi tangan kanan penagih, dan dijauhi satu gang', lanjut: 'Kamu akan jadi penagih di pasar. Uang mukamu hampir habis untuk setoran pertama ke bos.' },
  penguasa: { judul: 'Penguasa Wilayah', teks: 'Sekarang semua orang memanggilmu Bang. Tidak ada satu pun yang duduk di dekatmu.', nasib: 'merebut kursi penagih, dan tidak punya teman satu pun', lanjut: 'Kamu akan memegang pasar dan terminal. Tapi yang menelepon tiap malam tetap orang lain.' },
  buronan: { judul: 'Buronan', teks: 'Polisi mencarimu. Fotomu ditempel di terminal.', nasib: 'fotoku ditempel di terminal, dicari polisi', lanjut: 'Kamu akan mulai tanpa alamat tetap, dan tidak berani memakai KTP.' },
};
/** Uang dan gerobak, dikurangi semua utang. */
export const sisaBersih = (g) => g.s.uang + nilaiUsaha(g) + nilaiToko(g) + (g.s.rumah.milik?.dibayar ?? 0) - sisaModal(g) - g.totalUtang();
/** Diperiksa dari atas ke bawah. */
export function tentukan(g) {
  const s = g.s, E = B.ending, u = g.totalUtang(), bersih = sisaBersih(g);
  if (q(g).penagihan === 'rebut') return 'penguasa'; if (q(g).penagihan === 'ikut') return 'tangan';
  if (s.tanda.kabur || s.buron || s.buronPada !== null) return 'buronan';
  if (s.ditangkap >= 3 || !s.rumah.id && bersih < E.naik || u >= E.terusir && !s.rumah.milik && (s.uang < E.sisa || s.nama <= E.nama)) return 'terusir';
  const rs = s.utang.filter(([k]) => k === 'Cicilan rumah sakit').reduce((n, [, v]) => n + v, 0);      // cicilan rumah sakit tidak menghalangi naik, asal uangnya cukup untuk melunasinya
  if (u - rs < E.utang && bersih >= E.naik && s.sehat >= E.sehat && g.punya('domisili')) return 'naik'; if (ibuSembuh(s) && !s.gelap.tahap && s.nama > E.nama) return 'utuh';
  return u >= E.utang ? 'berutang' : 'pas';
}
const TUTUP = {
  utuh: [layar('Kamu menghitung uangmu. Hampir tidak ada sisanya. Semuanya habis untuk rumah sakit.'), ['tini', 'Uang bisa dicari lagi. Kalau ibumu tidak bisa.']],
  naik: [layar('Kamu menghitung uangmu. Untuk sewa cukup, untuk makan cukup, dan masih ada sisa untuk ditabung.'), ['tini', 'Sepupu saya punya kios di pasar, dan kamar di atasnya kosong. Kamu bisa sewa di sana. Bilang saja dari saya.']],
  pas: [layar('Kamu menghitung uangmu. Cukup untuk hidup, tapi tidak ada sisanya.'), ['kamu', '(ke telepon) Baik, Bu. (diam) Iya. Beneran baik.'], layar('Besok kamu berangkat kerja lagi.')],
  berutang: [layar('Ponselmu bergetar terus. Isinya pesan tagihan utang.')],
  terusir: [layar('Gembok kamarmu sudah diganti. Kopermu ditaruh di luar, kehujanan.'), layar('Kamu menarik kopermu ke terminal. Malam ini kamu tidur di sana.')],
  tangan: [layar('Kamu pindah ke kamar yang lebih bagus. Bang Rompal datang dan memberimu rompi baru.'), ['rompal', 'Mulai sekarang kamu yang menagih di pasar. Jangan kasihan sama siapa pun.'], layar('Ibu menelepon. Kamu tidak berani mengangkatnya.')],
  penguasa: [layar('Kamu duduk di kursi Bang Rompal. Buku kecilnya sekarang ada di tanganmu, dan namamu masih tertulis di halaman pertama.'), layar('Orang menyetor, menunduk, lalu cepat-cepat pergi.'), ['ibu', '(pesan suara) Nak, Ibu tanya kabarmu ke orang yang baru pulang dari sana. Begitu Ibu sebut namamu, mereka semua diam.']],
  buronan: [layar('Kamu mengemas koper diam-diam, supaya tidak ada yang melihat. Polisi mencarimu, dan fotomu sudah ditempel di terminal.')],
};
/** Kalimat penutup yang menyebut Ibu diganti kalau Ibu sudah tidak ada. */
const SEPI = {
  pas: [layar('Kamu menghitung uangmu. Cukup untuk hidup, tapi tidak ada sisanya.'), layar('Biasanya jam segini Ibu menelepon. Kamu tetap menaruh ponselmu di dekat piring.'), layar('Besok kamu berangkat kerja lagi.')],
  tangan: [layar('Kamu pindah ke kamar yang lebih bagus. Bang Rompal datang dan memberimu rompi baru.'), ['rompal', 'Mulai sekarang kamu yang menagih di pasar. Jangan kasihan sama siapa pun.'], layar('Uangmu sekarang cukup untuk memperbaiki atap rumah Ibu. Tapi rumah itu sudah kosong.')],
  penguasa: [layar('Kamu duduk di kursi Bang Rompal. Buku kecilnya sekarang ada di tanganmu, dan namamu masih tertulis di halaman pertama.'), layar('Orang menyetor, menunduk, lalu cepat-cepat pergi.'), layar('Kamu punya semua yang dulu mau kamu belikan untuk Ibu. Tidak ada lagi yang bisa kamu belikan.')],
};
const tutupnya = (g, e) => (ibuTiada(g.s) && SEPI[e]) || TUTUP[e];
/** Kalimat di layar tamat. */
export const teksEnding = (s) => (ibuTiada(s) ? { tangan: 'Kamarmu sekarang bagus, dari uang hasil menagih tetangga. Nomor Ibu masih kamu simpan. Tidak ada yang mengangkat.', penguasa: 'Sekarang semua orang memanggilmu Bang. Yang dulu memanggilmu Nak sudah tidak ada.' }[s.ending] : null) ?? ENDING[s.ending].teks;
function epilog(g, awal) {
  const s = g.s, a = q(g), pergi = a.penagihan === 'bongkar', e = (s.ending = tentukan(g)), barang = ['Foto keluarga', g.punya('domisili') && 'surat domisili', a.iuran === 'bayar' && 'kartu Iuran Sehat', buktiku(g).length && `${buktiku(g).length} bukti`, g.totalUtang() > 0 && 'surat tagihan'].filter(Boolean);
  return { baris: awal, pilihan: [{ t: 'Pagi berikutnya', aksi: () => ({ adegan: ['naik', 'utuh', 'pas', 'berutang'].includes(e) && akhirBeban(g) ? 'kisah-beban-datang' : undefined,
    baris: [...(pergi ? [layar('Bang Rompal pergi dari gang ini. Warga berkumpul di warung dan tertawa keras. Tidak ada lagi yang takut ditagih.'), ...(a.slot === 'temani' && a.dodi !== 'biar' ? [layar('Dodi sudah berhenti main slot. Sekarang dia bekerja di warung Bu Tini.')] : [])] : [layar('Gang sepi. Bang Rompal masih menagih warga seperti biasa. Kamar Dodi sudah kosong. Dia pergi karena barangnya habis diambil.')]), ...tutupnya(g, e), ...(s.rumah.milik ? [layar(`Rumahmu kamu kunci, dan kuncinya kamu titipkan ke Pak RT. ${s.rumah.milik.sisa ? 'Cicilannya belum lunas, tapi rumah itu' : 'Rumah itu'} tetap milikmu.`)] : []),
      ...(e === 'pas' && sisaBersih(g) >= B.ending.naik && !g.punya('domisili') ? [layar('Uangmu sebenarnya cukup untuk pindah ke tempat yang lebih baik. Tapi kamu tidak bisa, karena belum punya surat domisili.')] : []), ...akhirSuara(g, e)],
    pilihan: [{ t: 'Kemasi koper', aksi: () => ({
      baris: [layar(`Isi kopermu: ${barang.join(', ')}, baju, dan uang ${rp(s.uang)}.`), ...(pergi ? [layar('Roda kopermu yang rusak sudah diperbaiki warga, sebagai tanda terima kasih.')] : []), layar('Di mulut gang, petugas menempel pengumuman baru: “Semua warga wajib punya Kartu Warga Tertib. Syarat membuatnya: punya Kartu Warga Tertib.” Aturannya aneh lagi.'), layar('Kamu berjalan ke jalan raya, meninggalkan Gang Sempit.'), ...akhirBapak(g), layar('Season 1 tamat. Uang, barang, dan keputusanmu disimpan untuk Season 2.')],
      selesai: () => g.tamat() }) }] }) }] };
}
/** Dodi sedang tidak di kamarnya. */
export const dodiPergi = (g) => { const h = g.s.hari, d = q(g).dodi; return h === 21 && (!d || d === 'cari' || d === 'biar') || d === 'biar' && h < 24; };
/** Malam Penagihan sedang berlangsung di mulut gang. */
export const malamPenagihan = (g) => g.s.hari === 31 && g.jam() >= 19 && !q(g).penagihan && !g.s.tamat;
/** Koper: data yang dibawa ke season berikutnya. Yang terburuk pun tetap bisa dimainkan. */
export function isiKoper(g) {
  const s = g.s, K = B.koper, u = g.totalUtang(); return { jenis: 'koper-gang-sempit', versi: 1, season: 1, asal: s.asal, ending: s.ending, judul: ENDING[s.ending].judul, rompalPergi: q(g).penagihan === 'bongkar', hari: s.hari,
    status: { uang: Math.min(K.uang, s.uang), utang: Math.min(K.utang, u), sehat: Math.max(K.sehat, s.sehat), nama: s.nama, jejakKotor: s.jejakKotor }, barang: s.koper, baju: s.baju.pakai, bukti: buktiku(g), jejakBapak: jejakku(g), teori: s.cerita.teori ?? null, keputusan: { ...s.cerita.q, surat: s.cerita.surat ?? null, kerja: s.cerita.kerja ?? null, upah: s.cerita.upah ?? null, ibu: s.ibu }, dekat: s.dekat, musuh: Object.keys(s.musuh), usaha: s.usaha.jenis, usahaTingkat: s.usaha.jenis ? s.usaha.tingkat : 0, usahaMerek: s.usaha.merek, lapak: s.lapak.jenis, motorKredit: !!s.kredit.ada, kantor: s.kantor.kerja?.id ?? null, rumah: s.rumah.id, rumahMilik: s.rumah.milik, gelap: koperGelap(g), beban: bebanKoper(g) };
}

// ---- Kalender -----------------------------------------------------------------------------------------
const WARUNG = [2.3, -3.3];
/** titik: didatangi di jam itu. malam: dimainkan sebelum tidur kalau belum terjadi. diam: akibat kalau harinya lewat begitu saja.
 *  Satu hari main bisa berisi dua cerita, siang dan malam. Yang harinya tidak ada di HARI_MAIN tampil di ringkasan hari yang dilewati. dulu: hari aslinya, untuk simpanan lama. */
export const QUEST = [
  ...QUEST_JALAN,
  { id: 'aman', hari: 10, node: uangAman, malam: true, diam: (g) => pilih(g, 'aman', 'tolak') },
  { id: 'banjir', hari: 13, node: airMasuk, pagi: true, diam: (g) => pilih(g, 'banjir', 'sendiri') },
  { id: 'slot', hari: 16, node: slotDodi, malam: true, diam: (g) => pilih(g, 'slot', 'lewat') },
  { id: 'kampung', hari: 19, node: teleponKampung, malam: true, diam: (g) => pilih(g, 'kampung', 'belum') },
  { id: 'aman2', hari: 20, node: uangAmanLagi, malam: true, diam: (g) => { if (q(g).aman && q(g).aman !== 'perantara') { pilih(g, 'aman2', 'rusak'); g.bayar(B.pintu, 'Memperbaiki pintu', 'wajib'); } } },
  { id: 'dodi', hari: 21, node: dodiHilang, titik: { nama: 'Kabar Dodi', di: WARUNG, r: 1.6, jam: [6, 21] }, siapa: 'tini', tujuan: 'Kamar Dodi kosong sejak semalam. Tanya di warung Bu Tini', diam: biarkanDodi },
  { id: 'adu', hari: 23, node: aduDomba, titik: { nama: 'Omongan tentang kamu', di: WARUNG, r: 1.6, jam: [6, 18] }, siapa: 'rompal', tujuan: 'Bang Rompal membicarakan kamu di warung. Datang sebelum jam 18.00', diam: diamDomba },
  { id: 'atap', hari: 24, node: cairLima, malam: true, diam: (g) => { pilih(g, 'atap', 'absen'); if (g.s.rumah.id) g.utang(B.atap, 'Patungan atap'); } },
  { id: 'iuran', hari: 25, node: iuranSehat, titik: { nama: 'Bayar Iuran Sehat', di: [TEMPAT.layanan.di[0], TEMPAT.layanan.di[1]], r: 3.2, jam: [8, 15] }, siapa: 'petugas', tujuan: 'Mulai hari ini semua warga wajib bayar Iuran Sehat. Bayar di kantor Layanan warga, sebelum jam 15.00', diam: (g) => pilih(g, 'iuran', 'tunda') },
  { id: 'setoran', hari: 28, node: setoranMalam, malam: true, diam: (g) => pilih(g, 'setoran', 'diam') },
  { id: 'jatah', hari: 29, node: jatahWarung, titik: { nama: 'Warung Bu Tini', di: WARUNG, r: 1.6, jam: [6, 20] }, siapa: 'rompal', tujuan: 'Bang Rompal minta uang ke Bu Tini. Datang ke warung', diam: lihatWarung },
  { id: 'rapat', hari: 30, node: rapatWarga, malam: true, titik: { nama: 'Rapat warga', di: [-.3, -18.6], r: 1.8, jam: [19, 24] }, siapa: 'rt', tujuan: 'Warga rapat diam-diam di rumah Pak RT, mulai jam 19.00', diam: (g) => pilih(g, 'rapat', 'simpan') },
  { id: 'penagihan', hari: 31, node: penagihan, malam: true, titik: { nama: 'Bang Rompal datang', di: [0, -3.2], r: 2.4, jam: [19, 24] }, siapa: 'rompal', tujuan: 'Malam ini jam 19.00 Bang Rompal datang mengambil barang warga. Tunggu di gang', diam: (g) => { pilih(g, 'penagihan', 'absen'); g.namaBaik(-2); } },
].map((k) => (PINDAH[k.id] ? { ...k, dulu: k.hari, hari: PINDAH[k.id] } : k));
/** Cerita hari ini yang belum dijawab. Selama hari-hari dilewati, cerita yang sudah pindah menunggu harinya yang baru. */
export const ceritaHari = (g) => QUEST.filter((k) => (k.hari === g.s.hari || k.dulu === g.s.hari && !g.melompat) && !q(g)[k.id]);
export function titikBabak(g) {
  const s = g.s, j = g.jam();
  if (s.hari === 21 && q(g).dodi === 'cari' && j < 22) return [{ id: 'babak', nama: 'Dodi', di: [TOILET.bangku[0] + .4, TOILET.bangku[1] + 1.5], r: 2.4, siapa: 'dodi', hadir: { dodi: [...TOILET.bangku, 0] }, node: dodiKetemu, wajib: true, tujuan: 'Cari Dodi di depan toilet umum terminal. Bisa naik bis' }];
  return ceritaHari(g).filter(({ titik: t }) => t && j >= t.jam[0] && j < t.jam[1]).sort((a, b) => a.titik.jam[1] - b.titik.jam[1]).map((k) => { const t = k.titik; return { id: 'babak', nama: t.nama, di: t.di, r: t.r, siapa: k.siapa, node: k.node, wajib: true, tujuan: k.tujuan, orang: t.orang, hadir: t.hadir }; });
}
/** Cerita terdekat sesudah hari ini, di hari yang dimainkan. */
export const ceritaBerikut = (hari) => QUEST.filter((k) => k.hari > hari && dimainkan(k.hari)).sort((a, b) => a.hari - b.hari)[0];
/** Tujuan sebelum jamnya mulai. */
export const menungguBabak = (g) => ceritaHari(g).filter((k) => k.titik && g.jam() < k.titik.jam[0]).sort((a, b) => a.titik.jam[0] - b.titik.jam[0])[0]?.tujuan ?? null;
/** Percakapan malam ini, atau null. */
export const malamBabak = (g) => ceritaHari(g).find((k) => k.malam)?.node(g) ?? null;
/** Hari ditutup: yang tidak dijawab juga jawaban. */
export function tutupBabak(g) { const s = g.s; tutupBos(g); for (const k of ceritaHari(g)) k.diam(g); if (s.hari === 21 && q(g).dodi === 'cari') biarkanDodi(g); }

const belum = (g, id, ...isi) => (q(g)[id] ? [] : isi);
const PAGI = {
  ...Object.fromEntries(Object.entries(PAGI_JALAN).map(([h, l]) => [h, () => l])),
  9: () => [layar('Hari ke-9. Bang Rompal lewat di gang. Dia bilang besok, tanggal 10, dia akan datang ke pintumu.')],
  10: (g) => [...belum(g, 'tawaran', layar('Tanggal 10. Bu Tini dan Bang Rompal sama-sama menunggumu di warung. Mereka mau menawarimu kerja.')), layar('Di grup RT ada pesan tanpa nama: “Malam ini siapkan uang aman, ya.” Semua orang tahu itu dari Bang Rompal.'), layar('Di tembok gang ada tulisan kapur yang baru: “Tanggal 31, semua utang lunas.”')],
  12: () => [layar('Hari ke-12. Langitnya mendung. Kakek Darmo sudah menaruh radionya di atas lemari, takut banjir.')],
  14: () => [layar('Hari ke-14. Banjir sudah surut. Warga membersihkan lumpur dari rumah masing-masing.')],
  16: (g) => [layar('Hari ke-16. Sudah setengah bulan kamu di sini. Dodi lewat dengan mata merah. Dia tidak tidur semalaman karena main slot di ponsel.'), ...belum(g, 'borongan', ['dodi', 'Bro, Mandor Gino cari orang buat bongkar truk nanti siang. Gue ikut. Lu ikut juga, ya.'])],
  19: () => [layar('Tanggal 19. Harga beras dan telur naik lagi. Nasi bungkus Bu Tini sekarang cuma pakai telur separuh.'), layar('Listrik di gang mati dan menyala sejak subuh. Dari rumah Bu Wati tercium bau kabel gosong.')],
  20: () => [layar('Tanggal 20. Malam ini Bang Rompal menagih uang aman lagi.')],
  21: () => [['tini', '(dari ujung gang) Ada yang lihat Dodi?']],
  23: () => [layar('Hari ke-23. Dua tetangga sedang berbisik. Waktu kamu keluar kamar, mereka langsung diam.')],
  24: (g) => [...belum(g, 'adu', layar('Tanggal 24. Dua tetangga sedang berbisik. Waktu kamu keluar kamar, mereka langsung diam.')), layar('Sudah tanggal tua, uang semua orang menipis. Langit mendung, malam ini mungkin hujan deras.')],
  25: () => [layar('Tanggal 25. Ada pengumuman di mulut gang: “Mulai hari ini semua warga wajib membayar Iuran Sehat.”')],
  26: () => [layar('Hari ke-26. Lima hari lagi tanggal 31, hari Bang Rompal menagih semua utang.')],
  28: (g) => [...belum(g, 'saksi', layar('Di jalan raya kamu melihat mobil mewah menabrak motor Mas Yanto. Kamu satu-satunya saksi.')), layar('Malam ini jam sebelas, Bang Rompal mengantar uang tagihan warga ke seseorang.')],
  29: () => [layar('Tanggal 29. Bang Rompal sudah duduk di warung Bu Tini sejak pagi.')],
  30: (g) => [layar('Tanggal 30. Ada kertas di bawah pintumu: “Nanti malam warga rapat di rumah Pak RT. Jangan sampai Rompal tahu.”'), layar(`Buktimu ${buktiku(g).length} dari ${Object.keys(BUKTI).length}. Nama baikmu ${g.s.nama}.`)],
  31: (g) => [layar('Tanggal 31. Ada gerobak besar di mulut gang. Nanti malam Bang Rompal memakainya untuk mengambil barang warga yang belum lunas.'), layar(g.totalUtang() ? `Utangmu ${rp(g.totalUtang())}. Kalau bisa, lunasi hari ini.` : 'Kamu tidak punya utang. Barangmu aman.'), ['tini', 'Makan dulu. Nanti malam kita semua butuh tenaga.']],
};
/** Percakapan pagi dari Babak 2 dan 3, atau null. Banjir dimainkan di pagi hari. */
export function pagiBabak(g) { const h = g.s.hari, k = ceritaHari(g).find((c) => c.pagi); if (k) return k.node(g); const isi = PAGI[h]?.(g) ?? []; if (h === 27 || h === 28 && !q(g).tagih) { const n = menagih(g); return { ...n, baris: [...n.baris, ...isi] }; } return isi.length ? { baris: isi } : null; }
export const JUDUL = {
  ...JUDUL_JALAN,
  10: { bayar: ['Bayar uang aman', 'Kamu tidak diganggu malam ini. Tapi tanggal 20 kamu ditagih lagi.'], tolak: ['Menolak bayar', 'Kamu berani menolak Bang Rompal. Dia mencatat namamu.'], perantara: ['Jadi penagih', 'Kamu dapat uang dengan menagih tetangga sendiri.'] },
  13: { bantu: ['Malam banjir', 'Kamu menolong tetangga mengungsi. Warga tidak akan lupa.'], sendiri: ['Barang selamat', 'Semua barangmu selamat. Tapi ada tetangga yang tidak kamu tolong.'], gerobak: ['Sepuluh ribu sekali angkut', 'Kamu dapat uang dari tetangga yang kebanjiran.'] },
  16: { temani: ['Teman sampai pagi', 'Dodi mau berhenti main slot, karena kamu menemaninya.'], main: ['Menang slot', 'Kamu menang malam ini. Hati-hati, kamu bisa ketagihan.'], pinjam: ['Pinjaman untuk Dodi', 'Dodi memakai uangmu untuk main slot, dan kalah.'] },
  19: { penuh: ['Kiriman', 'Dengan uang darimu, Ibu bisa memeriksakan batuknya.'], separuh: ['Separuh, dan jujur', 'Kamu mengirim semampumu, dan Ibu senang kamu jujur.'], belum: ['Belum gajian', 'Ibu tahu kamu tidak jujur, tapi Ibu tidak marah.'] },
  21: { ketemu: ['Pulang jalan kaki', 'Kamu menemukan Dodi di terminal, dan mengajaknya pulang.'], lunas: ['Penolong rahasia', 'Kamu membayar utang Dodi, dan tidak bilang padanya.'], biar: ['Kamar kosong', 'Dodi belum pulang, dan kamu tidak mencarinya.'] },
  23: { bantah: ['Berani membantah', 'Kamu membantah Bang Rompal di depan warga, dan warga percaya.'], diam: ['Difitnah', 'Kamu diam saja, jadi sebagian warga percaya fitnah itu.'], fitnah: ['Memfitnah teman', 'Kamu menuduh Mas Yanto, padahal dia tidak salah.'] },
  24: { sendiri: ['Atap selesai', 'Kamu membayar pakai uang sendiri, tanpa utang.'], pinjol: ['Utang baru', 'Atapnya selesai, tapi sekarang kamu berutang ke SenyumCash.'], kas: ['Dipinjami warga', 'Warga percaya padamu, dan meminjamkan uang kas tanpa bunga.'], jual: ['Jual barang', 'Atapnya selesai, tapi kamu kehilangan barang dari kampung.'], ember: ['Menahan bocor', 'Kamu membantu Bu Tini semalaman, dan boleh tidur di warungnya.'] },
  28: { telusuri: ['Bukti penting', 'Kamu tahu ke mana uang warga dibawa, dan kamu punya buktinya.'], kumpul: ['Penagih baru', 'Mulai besok kamu menagih tetanggamu sendiri.'], diam: ['Pilih diam', 'Kamu tidak mencari tahu ke mana uang warga dibawa.'] },
  29: { bayar: ['Warung selamat', 'Kamu membayar supaya warung Bu Tini tidak dirusak.'], warga: ['Kuitansi warga', 'Ternyata banyak warga ditagih dua kali, dan kamu punya buktinya.'], lewat: ['Kaca pecah', 'Bang Rompal merusak warung Bu Tini, dan kamu tidak membantu.'] },
  30: { lawan: ['Warga bersatu', 'Besok malam warga akan membuka pintu dan mendukungmu.'], simpan: ['Rencana rahasia', 'Kamu tidak memberi tahu warga soal rencanamu.'], jual: ['Mengkhianati warga', 'Kamu melaporkan rapat warga ke Bang Rompal demi uang.'] },
};
const kapan = (g, k) => g.s.cerita.kapan?.[k.id] ?? k.dulu ?? k.hari, asal = (k) => k.dulu ?? k.hari;
/** Judul hari ini dari cerita yang dijawab hari ini. Kalau ada dua, yang malam. */
export const judulBabak = (g) => QUEST.filter((k) => kapan(g, k) === g.s.hari).sort((a, b) => !!a.malam - !!b.malam).map((k) => JUDUL[asal(k)]?.[q(g)[k.id]]).filter(Boolean).at(-1) ?? null;
export function ingatBabak(g) {
  const a = q(g), h = g.s.hari, pada = (id, asli) => h === (g.s.cerita.kapan?.[id] ?? asli); return [
    ...ingatJalan(g),
    pada('aman', 10) && { bayar: 'Tanggal 20 Bang Rompal akan menagih uang aman lagi.', tolak: 'Bang Rompal mencatat bahwa kamu menolak bayar.', perantara: 'Mbak Sum kecewa karena kamu ikut menagih.' }[a.aman],
    pada('banjir', 13) && { bantu: 'Kakek Darmo bercerita ke semua orang bahwa kamu menolongnya.', sendiri: 'Semalam ada tetangga yang minta tolong, dan kamu tidak keluar.', gerobak: 'Warga ingat kamu meminta bayaran waktu mereka kebanjiran.' }[a.banjir],
    pada('slot', 16) && { pinjam: 'Dodi berutang padamu, dan belum tentu bisa bayar.', main: 'Aplikasi slot masih ada di ponselmu.', temani: 'Ponsel Dodi ada di kaleng beras Bu Tini.' }[a.slot],
    pada('kampung', 19) && { penuh: 'Ibu akan berobat hari Senin.', separuh: 'Ibu senang kamu jujur soal uangmu.', belum: 'Ibu masih batuk, dan belum punya uang untuk berobat.' }[a.kampung],
    h === 21 && a.dodi === 'biar' && 'Dodi belum pulang, dan tidak ada yang mencarinya.', h === 21 && a.dodi === 'ketemu' && 'Dodi pulang dengan selamat karena kamu mencarinya.',
    h === 24 && a.atap === 'pinjol' && 'SenyumCash sekarang punya semua nomor di ponselmu.', h === 25 && (a.iuran === 'bayar' ? 'Kamu sudah punya kartu Iuran Sehat.' : 'Kamu belum membayar Iuran Sehat yang wajib.'),
    h >= 27 && h < 31 && `Buktimu ${buktiku(g).length} dari ${Object.keys(BUKTI).length}.`, h === 30 && a.rapat === 'jual' && 'Bang Rompal tahu siapa saja yang ikut rapat, karena kamu.',
    h === 31 && a.penagihan === 'bongkar' && 'Bang Rompal pergi. Warga Gang Sempit bebas dari penagihan.', h === 31 && a.penagihan && a.penagihan !== 'bongkar' && 'Bang Rompal masih menagih warga Gang Sempit.', h === 31 && a.penagihan === 'absen' && 'Malam itu warga butuh kamu, tapi kamu tidak ada.',
  ].filter(Boolean);
}
