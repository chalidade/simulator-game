import { rp } from './data.js';

// Sepuluh rahasia yang tersembunyi di kota, dan uang receh yang jatuh di jalan. Tiap rahasia hanya sekali; yang sudah ketemu ada di s.rahasia: { id: { hari, pilih } }.
// Yang menyangkut penghuni lama kamar 3 mengikuti aturan bapak.js: semuanya benar, artinya boleh diperdebatkan, dan tidak pernah dijawab apakah dia masih hidup.
const layar = (t) => ['layar', t], B = Math.PI / 2, isi = (g) => (g.s.rahasia ??= {});
export const HARGA = { jam: 420, amplop: 350, resep: 100, ponsel: 150, tolong: 40 };

/**
 * di: [x, tinggi, z]; h: arah mukanya, untuk yang menempel di dinding (`dinding`); r: jarak mulai; jam: [dari, sampai], boleh lewat tengah malam.
 * hilang: bendanya tidak ada lagi sesudah dipilih. judul dan isi: catatan di menu Diriku. petunjuk: kalimat di menu itu selama belum ketemu.
 * node(g, temu): percakapannya. temu(pilih) mencatat bahwa rahasianya sudah terbuka.
 */
export const RAHASIA = [
  { id: 'tinggi', di: [1, 0, -35.93], h: 0, dinding: true, r: 1.3, judul: 'Garis tinggi badan', isi: 'Di tembok ujung gang ada garis tinggi badan seorang anak. Yang menggaris tidak pernah melihat anaknya, jadi tingginya cuma ditebak.', petunjuk: 'Ada coretan di tembok paling ujung Gang Sempit.',
    node: (g, temu) => ({ baris: [layar('Di tembok ini ada garis-garis tinggi badan seorang anak. Di tiap garis tertulis umurnya.'), layar('Di sebelah semua angka itu ada tulisan yang sama: “kira-kira”. Orang yang menggaris tidak pernah melihat anaknya. Dia menebak.')], pilihan: [
      { t: 'Berdiri di sebelah garis terakhir', aksi: () => { temu('ukur'); return { baris: [layar('Garis terakhir tepat setinggi kepalamu.'), layar('Kamu berdiri di situ lebih lama daripada yang kamu rencanakan.')] }; } },
      { t: 'Hapus garisnya, temboknya jadi bersih', aksi: () => { temu('hapus'); g.namaBaik(1); return { baris: [layar('Temboknya bersih lagi. Pak RT berterima kasih.'), layar('Kakek Darmo lewat, lalu berhenti. Dia bertanya siapa yang menghapus garis itu. Kamu diam.')], selesai: () => g.dekat('kakek', -1) }; } }, { t: 'Nanti saja' }] }) },
  { id: 'jam', di: [-101.2, 0, -115.2], r: 1.6, hilang: true, judul: 'Jam emas di lumpur', isi: 'Di belakangnya ada ukiran: “Untuk penghuni kamar 3. Terima kasih sudah diam. Senyum Rakyat.” Entah jatuh, entah sengaja dibuang.', petunjuk: 'Ada yang berkilau di trotoar Tepi kali, tidak jauh dari bengkel tanpa papan.',
    node: (g, temu) => ({ baris: [layar('Sebuah jam tangan emas terjepit di celah trotoar, tertutup lumpur kali. Jarumnya berhenti di 23.31.'), layar('Di belakangnya ada ukiran: “Untuk penghuni kamar 3. Terima kasih sudah diam. Senyum Rakyat.”'), layar('Kamar 3 adalah kamarmu sekarang. Jam semahal ini jatuh sendiri ke kali, atau sengaja dibuang?')], pilihan: [
      { t: `Jual di bengkel tanpa papan, ${rp(HARGA.jam)}`, jalur: 'gelap', kegiatan: null, aksi: () => { temu('jual'); g.dapat(HARGA.jam, 'Jual jam tangan emas'); g.s.jejakKotor += 2; g.s.preman.dendam ??= g.s.menit + 240; return { baris: [['penadah', 'Jam ini? Saya kira cuma cerita. Ada orang yang sudah lama mencarinya.'], layar('Dia membayar terlalu cepat. Waktu kamu pergi, dia sudah menelepon seseorang.')] }; } },
      { t: 'Serahkan ke polisi (40 menit)', jalur: 'baik', kegiatan: 'jalan', aksi: () => { temu('polisi'); g.lewat(40); g.namaBaik(2); return { baris: [['polisi', 'Barang temuan, ya? Saya catat dulu.'], layar('Dia membaca ukiran di belakang jam itu, lalu menutup bukunya.'), ['polisi', 'Yang ini tidak usah dicatat. Terima kasih sudah jujur. Tolong jangan cerita ke siapa-siapa.']] }; } },
      { t: 'Simpan jamnya', aksi: () => { if (!g.ambil('jamemas')) return { baris: [layar('Tasmu penuh. Jamnya kamu tinggal dulu di sini.')] }; temu('simpan'); return { baris: [layar('Kamu membersihkan jam itu dan memutar tombolnya. Jarumnya bergerak lagi, mulai dari 23.31.')] }; } }, { t: 'Biarkan saja' }] }) },
  { id: 'kunci', di: [-30.5, 0, -57.6], r: 1.4, hilang: true, judul: 'Kunci nomor 31', isi: 'Kunci kecil dengan pita merah, disembunyikan di dekat masjid. Di pitanya tertulis: “Loker terminal”.', petunjuk: 'Sebuah kunci disembunyikan di dekat masjid.',
    node: (g, temu) => ({ baris: [layar('Di balik batu ada kunci kecil dengan pita merah. Di pitanya tertulis: “Loker terminal, nomor 31”.')], pilihan: [
      { t: 'Ambil kuncinya', aksi: () => { temu('ambil'); return { baris: [layar('Kamu memasukkan kunci itu ke saku. Lokernya ada di terminal.')] }; } }, { t: 'Biarkan saja' }] }) },
  { id: 'loker', di: [92.9, 0, 64], h: B, dinding: true, r: 1.7, judul: 'Loker nomor 31', isi: 'Isinya sandal anak kecil yang belum pernah dipakai. Ada kertas di dalamnya: “Ukuran tahun depan”.', petunjuk: 'Sebuah loker tua di terminal, tapi kuncinya harus ditemukan dulu.', syarat: (g) => !!isi(g).kunci, tutup: 'Loker tua ini terkunci. Di pintunya tertulis nomor 31. Kamu belum punya kuncinya.',
    node: (g, temu) => ({ baris: [layar('Kunci berpita merah itu cocok. Pintu lokernya berat, seperti sudah lama tidak dibuka.'), layar('Isinya sepasang sandal anak kecil yang masih baru. Ada kertas terselip di dalamnya: “Ukuran tahun depan”.'), layar('Label harganya belum dilepas. Orang yang membelinya tidak sempat memberikannya.')], pilihan: [
      { t: 'Tutup lagi, biarkan di sana', aksi: () => { temu('biar'); return { baris: [layar('Kamu mengunci loker itu lagi. Kuncinya kamu simpan.'), layar('Penjaga terminal bilang, sewa loker itu selalu dibayar tepat waktu. Dia tidak pernah melihat siapa yang membayar.')] }; } },
      { t: 'Berikan ke anak yang butuh', jalur: 'baik', aksi: () => { temu('beri'); g.namaBaik(1); return { baris: [layar('Seorang ibu di terminal menerimanya untuk anaknya. Ukurannya pas.'), ['warga', 'Baru, ya? Makasih, Mas. Yang beli pasti sayang sekali sama anaknya.']] }; } }, { t: 'Nanti saja' }] }) },
  { id: 'goresan', di: [.62, 5.98, 22.9], h: B, dinding: true, r: 1.5, judul: 'Tiga puluh satu goresan', isi: 'Di atap depan gang ada tiga puluh satu goresan. Dari tempat itu, orang bisa mengawasi Gang Sempit tanpa kelihatan.', petunjuk: 'Ada coretan di atap seberang gang. Naiknya lewat tumpukan peti.',
    node: (g, temu) => ({ baris: [layar('Di dinding ini ada tiga puluh satu goresan. Satu goresan untuk satu hari. Goresan terakhir paling dalam.'), layar('Dari sini seluruh Gang Sempit kelihatan, tapi orang di gang tidak bisa melihat ke sini.')], pilihan: [
      { t: 'Duduk di tempat dia biasa duduk', aksi: () => { temu('duduk'); g.lewat(10); return { baris: [layar('Dari sini kelihatan siapa yang keluar masuk gang, dan jam berapa. Pintu kamar 3 kelihatan paling jelas.'), layar('Entah dia menjaga gang ini, atau mencatat warganya untuk orang lain.')] }; } },
      { t: 'Tambahkan satu goresan', aksi: () => { temu('gores'); return { baris: [layar('Sekarang ada tiga puluh dua goresan.'), layar('Dari bawah terdengar pintu ditutup. Kamu menunggu, tapi tidak ada yang keluar.')] }; } }, { t: 'Nanti saja' }] }) },
  { id: 'radio', di: [-7.4, 5.87, 30.4], r: 1.5, jam: [19.5, 4], judul: 'Suara di radio tua', isi: 'Radio di atap itu membacakan nama warga gang dan utang mereka. Namamu ada di daftar terakhir. Utangmu ditulis: lunas.', petunjuk: 'Kalau malam, ada suara dari atap di seberang gang.',
    node: (g, temu) => ({ baris: [layar('Sebuah radio tua menyala sendiri di atap. Seorang perempuan membacakan nama-nama dan angka.'), ['senyumcash', 'Gang Sempit nomor satu, utang tiga juta. Nomor dua, utang satu juta. Nomor empat, utang lima juta.'], layar('Itu daftar utang warga gang. Nomor tiga dilewati.')], pilihan: [
      { t: 'Dengarkan sampai habis', aksi: () => { temu('dengar'); g.lewat(15); return { baris: [layar('Nama terakhir yang dibacakan adalah namamu.'), ['senyumcash', 'Gang Sempit nomor tiga, lunas. Sudah dibayar di depan.'], layar('Lalu radionya mati. Kamu tidak pernah membayar apa pun ke mereka.')] }; } },
      { t: 'Cabut baterainya', aksi: () => { temu('cabut'); g.namaBaik(1); return { baris: [layar('Tempat baterainya kosong. Dari tadi memang tidak ada baterainya.'), layar('Suaranya berhenti. Besoknya beberapa warga heran, karena penagih salah menyebut angka utang mereka.')] }; } }, { t: 'Nanti saja' }] }) },
  { id: 'amplop', di: [118.9, 4.68, -5.5], r: 1.4, hilang: true, judul: 'Amplop di atas atap', isi: `Amplop berisi ${rp(HARGA.amplop)}, bertuliskan: “Untuk Bapak yang di Layanan warga. Suratnya tolong dihilangkan.”`, petunjuk: 'Ada yang menyembunyikan amplop di atap toko dekat halte dan terminal, di timur Jalan Raya.',
    node: (g, temu) => ({ baris: [layar(`Sebuah amplop cokelat ditindih batu bata. Isinya ${rp(HARGA.amplop)}.`), layar('Di amplopnya tertulis: “Untuk Bapak yang di Layanan warga. Suratnya tolong dihilangkan.” Ini uang suap.')], pilihan: [
      { t: `Ambil uangnya, ${rp(HARGA.amplop)}`, jalur: 'gelap', aksi: () => { temu('ambil'); g.dapat(HARGA.amplop, 'Amplop di atas atap'); g.s.jejakKotor += 2; if (g.acak() < .5) g.naikDicari(1); return { baris: [layar('Uang suap itu sekarang jadi uangmu. Pemiliknya tidak mungkin lapor polisi.'), layar('Tapi dia pasti bertanya ke orang sekitar, siapa yang tadi naik ke atap.')] }; } },
      { t: 'Bawa ke Rani sebagai bukti (30 menit)', jalur: 'baik', kegiatan: 'jalan', aksi: () => { temu('rani'); g.lewat(30); g.namaBaik(2); g.dekat('rani', 1); return { baris: [['rani', 'Tulisan ini saya kenal. Orangnya sering datang ke kantor lama saya.'], ['rani', 'Uangnya saya simpan utuh, dan saya foto dulu. Kalau dipakai sepeser saja, ini bukan bukti lagi.']] }; } }, { t: 'Biarkan saja' }] }) },
  { id: 'resep', di: [56.1, 0, -29.6], r: 1.4, hilang: true, judul: 'Uang di dalam resep', isi: 'Uang Rp100 ribu yang dilipat di dalam kertas resep obat anak.', petunjuk: 'Ada uang terlipat di trotoar Jalan Kenanga, dekat puskesmas.',
    node: (g, temu) => ({ baris: [layar(`Kertas terlipat di trotoar. Di dalamnya ada uang ${rp(HARGA.resep)}.`), layar('Kertasnya resep obat batuk untuk anak umur tiga tahun. Obatnya belum ditebus.')], pilihan: [
      { t: 'Cari pemiliknya di puskesmas (20 menit)', jalur: 'baik', kegiatan: 'jalan', aksi: () => { temu('balik'); g.lewat(20); g.namaBaik(2); return { baris: [layar('Seorang bapak sedang mencari di bawah semua kursi tunggu. Tangannya gemetar.'), ['warga', 'Ya Allah, ini dia. Saya sudah pinjam ke tiga orang untuk uang itu, Mas. Terima kasih.']] }; } },
      { t: `Ambil, ${rp(HARGA.resep)}`, jalur: 'gelap', aksi: () => { temu('ambil'); g.dapat(HARGA.resep, 'Uang di dalam resep'); g.s.jejakKotor += 2; return { baris: [layar('Uangnya kamu ambil. Resepnya kamu lipat lagi dan kamu taruh di tempat semula.'), layar('Malam itu, dari sebuah rumah di Jalan Kenanga, terdengar anak batuk sampai pagi.')] }; } }, { t: 'Biarkan saja' }] }) },
  { id: 'ponsel', di: [-20.5, 0, 81.6], r: 1.4, jam: [17, 24], hilang: true, judul: 'Panggilan tiap malam', isi: 'Ponsel yang ditelepon tiap malam oleh anak pemiliknya, walaupun pemiliknya sudah meninggal.', petunjuk: 'Sore sampai malam, ada ponsel yang berbunyi di Jalan Pasar Lama.',
    node: (g, temu) => ({ baris: [layar('Sebuah ponsel retak bergetar di trotoar. Di layarnya tertulis: “Anak Bapak”.')], pilihan: [
      { t: 'Angkat teleponnya', aksi: () => { temu('angkat'); return { baris: [['warga', 'Halo? Pak? (lama diam) Maaf. Saya kira tidak akan ada yang mengangkat.'], ['warga', 'Ini nomor bapak saya. Beliau sudah meninggal dua tahun lalu. Saya telepon tiap malam, cuma supaya bisa bilang saya sudah sampai rumah.']], pilihan: [
        { t: 'Kembalikan ponselnya (25 menit)', jalur: 'baik', kegiatan: 'jalan', aksi: () => { g.lewat(25); g.namaBaik(2); g.dapat(HARGA.tolong, 'Ongkos dari pemilik ponsel'); return { baris: [layar('Dia menerima ponsel itu dengan dua tangan, lalu memaksamu menerima ongkos.'), ['warga', 'Kalau kamu masih punya bapak, telepon dia malam ini, ya.']] }; } },
        { t: '“Bapakmu pasti dengar.”', aksi: () => { g.namaBaik(1); return { baris: [layar('Dia menangis pelan, lalu mengucapkan terima kasih.'), layar('Ponselnya kamu taruh lagi di tempat yang teduh. Besok malam dia akan berbunyi lagi.')] }; } }] }; } },
      { t: `Matikan, lalu jual ${rp(HARGA.ponsel)}`, jalur: 'gelap', aksi: () => { temu('jual'); g.dapat(HARGA.ponsel, 'Jual ponsel temuan'); g.s.jejakKotor += 2; return { baris: [layar('Ponselnya laku. Pembelinya menghapus semua isinya di depanmu, termasuk 731 panggilan dari “Anak Bapak”.')] }; } }, { t: 'Biarkan saja' }] }) },
  { id: 'koran', di: [30.3, 0, 2.5], r: 1.3, judul: 'Koran lama', isi: 'Judulnya: “Satu gang bebas utang”. Di fotonya semua warga tersenyum. Wajah satu orang digunting rapi.', petunjuk: 'Ada koran lama di dekat halte Jalan Raya.',
    node: (g, temu) => ({ baris: [layar('Koran lama tertindih batu. Judul beritanya: “Satu gang bebas utang”.'), layar('Fotonya memperlihatkan warga Gang Sempit yang tersenyum. Wajah satu orang di ujung kanan sudah digunting, rapi sekali.')], pilihan: [
      { t: 'Baca beritanya sampai habis', aksi: () => { temu('baca'); g.lewat(5); return { baris: [layar('Kata koran itu, utang satu gang dilunasi dalam semalam. Warga tidak mau bilang siapa yang membayar.'), layar('Di pinggirnya ada tulisan tangan: “Bukan aku yang menggunting.”')] }; } },
      { t: 'Tunjukkan ke Bu Tini (10 menit)', kegiatan: 'jalan', aksi: () => { temu('tini'); g.lewat(10); g.dekat('tini', 1); return { baris: [layar('Bu Tini melihat foto itu lama sekali.'), ['tini', 'Dulu saya punya koran yang sama. Punya saya juga digunting. Semua koran di gang ini digunting.']] }; } }, { t: 'Nanti saja' }] }) },
];
const berlaku = (g, r) => { if (!r.jam) return true; const j = g.jam(), [a, b] = r.jam; return a < b ? j >= a && j < b : j >= a || j < b; };
export const jumlahRahasia = (g) => Object.keys(isi(g)).length;
export const sudahKetemu = (g, id) => !!isi(g)[id];
/** Bisa dibuka sekarang. */
export const rahasiaBuka = (g, r) => !isi(g)[r.id] && berlaku(g, r);
/** Percakapannya, termasuk mencatat temuannya. */
export function bukaRahasia(g, r) {
  if (r.syarat && !r.syarat(g)) return { baris: [layar(r.tutup)] };
  return r.node(g, (pilih) => { isi(g)[r.id] = { hari: g.s.hari, pilih }; g.kabar(`Rahasia ketemu: ${r.judul}. ${jumlahRahasia(g)} dari ${RAHASIA.length}, lihat di Diriku`, 'baik'); });
}
/** Untuk menu Diriku: [judul, nilai, keterangan][]. Yang belum ketemu hanya diberi satu petunjuk. */
export function catatanRahasia(g) {
  const ada = RAHASIA.filter((r) => isi(g)[r.id]), sisa = RAHASIA.find((r) => !isi(g)[r.id]);
  return [['Rahasia kota', `${ada.length} dari ${RAHASIA.length}`, sisa ? sisa.petunjuk : 'Semua rahasia di Season 1 sudah kamu temukan.'], ...ada.map((r) => [r.judul, '', r.isi]).reverse()];
}

// ---- uang receh yang jatuh di jalan: tiga tempat, ganti tiap hari
/** [x, z] di trotoar dan di gang. */
export const TEMPAT_RECEH = [[.9, -14.5], [-.9, -29], [9.6, 1.6], [-9.5, 1.8], [20, 1.2], [-24, 1.6], [-31, 13.6], [27, 14.6], [46, 13.8], [-56.2, -20], [-56.2, 22], [55.6, -14], [55.6, 24], [-46, 14.4], [12, -52.8], [-22, -53.2], [72, 2.4], [-70, 1.8]];
const NILAI = [2, 5, 5, 10, 10, 20];
const acakHari = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
/** Uang yang jatuh hari itu: { i, di, n }[]. Selalu sama untuk hari yang sama. */
export function recehHari(hari) { const sisa = TEMPAT_RECEH.map((di, i) => ({ di, i })), l = []; for (let k = 0; k < 4; k++) { const [q] = sisa.splice(Math.floor(acakHari(hari * 7 + k) * sisa.length), 1); l.push({ ...q, n: NILAI[Math.floor(acakHari(hari * 13 + k + .5) * NILAI.length)] }); } return l; }
export const recehAda = (g) => recehHari(g.s.hari).filter((q) => !(g.s.tanda.receh ?? []).includes(q.i));
export function pungutReceh(g, q) { (g.s.tanda.receh ??= []).push(q.i); g.dapat(q.n, 'Uang jatuh di jalan'); g.kabar(`Kamu menemukan uang ${rp(q.n)} di jalan`, 'baik'); }
