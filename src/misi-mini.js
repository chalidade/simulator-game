import { rp } from './data.js';

// Tiga misi sampingan yang isinya mini game: kejar jambret naik motor, jebak begal pakai ketapel, dan lapak tembak kaleng.
// Permainannya di tantangan-data.js (kejarJambret, jebakBegal, tembakKaleng). Kalah tidak menutup misinya: orangnya muncul lagi di hari main berikutnya.
// s.misi.mini: { jambret: hasil, begal: hasil, lagi: { nama: hari paling cepat dicoba lagi }, kaleng: [hari, berapa kali main], menang: berapa kali menang di lapak }
export const MINI = {
  jambret: { nama: 'Kejar jambret', hari: [3, 27], bukan: [9, 12], jam: [8, 17], di: [-6.6, 3.1], hadir: { yanto: [-5.6, 3.9], wati: [-7.5, 3.8] }, isi: 90, hadiah: 30 },
  begal: { nama: 'Jebak begal', hari: [8, 30], jam: [19, 23], di: [117.2, 56.4], upah: 60, kabar: 150 },
  kaleng: { nama: 'Tembak kaleng', hari: [2, 31], jam: [17, 22], di: [-3, -57], taruhan: 5, hadiah: 15, maks: 3 },
};
const layar = (t) => ['layar', t], q = (g) => (g.s.misi.mini ??= {}), dalam = (v, [a, b]) => v >= a && v < b, D = MINI;
const nantiLagi = (g, id) => { (q(g).lagi ??= {})[id] = g.s.hari + 1; }, boleh = (g, id) => !q(g)[id] && g.s.hari >= D[id].hari[0] && g.s.hari <= D[id].hari[1] && g.s.hari >= (q(g).lagi?.[id] ?? 0) && !(D[id].bukan && dalam(g.s.hari, [D[id].bukan[0], D[id].bukan[1] + 1]));
const catat = (g, id, hasil) => { q(g)[id] = hasil; }, sisaKaleng = (g) => (q(g).kaleng?.[0] === g.s.hari ? D.kaleng.maks - q(g).kaleng[1] : D.kaleng.maks), kalah = (g) => g.coba && !g.coba.menang;

// ---- kejar jambret ----
const jambret = (g) => ({
  baris: [['wati', 'Tolong! Tas saya dijambret! Di dalamnya ada uang belanja dan obat anak saya!'], ['yanto', 'Orangnya naik motor hitam, baru saja lewat. Pakai motor saya, Mas! Masih sempat!']],
  pilihan: [
    { main: 'kejarJambret', t: 'Pinjam motornya, kejar!', aksi: () => {
      g.lewat(20); if (kalah(g)) { nantiLagi(g, 'jambret'); return { baris: [['yanto', 'Enggak apa-apa, Mas. Yang penting Mas selamat.'], ['wati', 'Orang itu sering lewat sini. Kalau dia muncul lagi, saya panggil kamu, ya.']] }; }
      return { adegan: 'kisah-mini-jambret', baris: [layar('Tas Bu Wati sudah di tanganmu.'), ['jambret', 'Ampun, Bang! Saya baru dua kali begini. Motor saya mau ditarik, cicilannya belum saya bayar.']], pilihan: [
        { jalur: 'baik', t: 'Serahkan dia ke polisi', aksi: () => { catat(g, 'jambret', 'polisi'); g.lewat(25); g.namaBaik(2); g.dekat('wati', 2); g.dapat(D.jambret.hadiah, 'Terima kasih Bu Wati'); return { baris: [layar('Polisi membawa dia pergi. Kamu mengembalikan tas Bu Wati. Isinya masih lengkap.'), ['wati', `Ini ${rp(D.jambret.hadiah)}, jangan ditolak. Obat anak saya jadi bisa diminum malam ini.`]] }; } },
        { jalur: 'baik', t: 'Kembalikan tasnya, lepaskan orangnya', aksi: () => { catat(g, 'jambret', 'lepas'); g.namaBaik(1); g.dekat('wati', 2); return { baris: [['kamu', 'Pulang. Jangan pernah lewat jalan ini lagi untuk mencuri.'], layar('Dia mengangguk, lalu mendorong motornya sampai tidak kelihatan. Kamu mengembalikan tas Bu Wati.'), ['wati', 'Isinya lengkap! Terima kasih, ya. Orangnya lolos? Ya sudah, yang penting obatnya ada.']] }; } },
        { jalur: 'gelap', t: `Ambil ${rp(D.jambret.isi)} dari dalam tas dulu`, aksi: () => { catat(g, 'jambret', 'ambil'); g.dapat(D.jambret.isi, 'Dari tas Bu Wati'); g.s.jejakKotor += 2; return { baris: [layar('Kamu mengambil uangnya, lalu mengembalikan tasnya. Kamu bilang uangnya sudah diambil jambret.'), ['wati', 'Untung obatnya masih ada. Uang belanjanya nanti saya cari lagi.'], ['yanto', '(melihatmu lama) Jambretnya sempat buka tas sambil naik motor, ya?']] }; } }] }; } },
    { t: 'Telepon polisi saja', aksi: () => { catat(g, 'jambret', 'lapor'); g.lewat(30); return { baris: [layar('Polisi datang setengah jam kemudian dan mencatat ciri-cirinya. Tasnya tidak pernah ketemu.'), ['wati', 'Terima kasih sudah menelepon. Obatnya nanti saya beli lagi, kalau sudah ada uang.']] }; } },
    { t: 'Nanti saja' }],
});

// ---- jebak begal ----
const begal = (g) => ({
  baris: [['hansip', 'Sst, jangan keras-keras. Malam ini tiga begal mau mencuri motor di terminal. Sudah dua malam mereka datang.'], ['hansip', 'Begal itu perampok motor. Polisi baru bisa sampai sebentar lagi. Kita harus menahan mereka dulu.'], layar('Hansip memberimu ketapel kayu dan sekantong batu kecil. Di depanmu ada tumpukan karung untuk berlindung.')],
  pilihan: [
    { main: 'jebakBegal', t: 'Tahan mereka pakai ketapel', aksi: () => {
      g.lewat(30); if (kalah(g)) { nantiLagi(g, 'begal'); return { baris: [['hansip', 'Mereka kabur sebelum polisi datang. Tapi motornya tidak jadi dicuri.'], ['hansip', 'Mereka pasti datang lagi. Kalau kamu berani, temui saya di sini lain malam.']] }; }
      return { adegan: 'kisah-mini-begal', baris: [['begal', 'Sudah, Bang! Sakit! Kami menyerah!']], pilihan: [
        { jalur: 'baik', t: 'Serahkan mereka ke polisi', aksi: () => { catat(g, 'begal', 'polisi'); g.namaBaik(2); g.dapat(D.begal.upah, 'Patungan sopir terminal'); return { baris: [['polisi', 'Tiga orang ini sudah lama kami cari. Terima kasih, Mas.'], ['hansip', `Ini ${rp(D.begal.upah)}, patungan para sopir terminal. Malam ini mereka bisa tidur.`]] }; } },
        { jalur: 'baik', t: 'Tanya dulu di mana motor warga yang hilang', aksi: () => { catat(g, 'begal', 'motor'); g.lewat(30); g.lelah(6); g.namaBaik(3); return { baris: [['begal', 'Di gudang kosong belakang ruko, Bang. Masih ada dua. Belum sempat kami jual.'], layar('Kamu dan hansip mengambil dua motor itu, lalu mengantarnya ke pemiliknya. Begalnya dibawa polisi.'), ['hansip', 'Pemiliknya sampai menangis. Dua-duanya tukang ojek.']] }; } },
        { jalur: 'gelap', t: `Lepaskan mereka, minta ${rp(D.begal.kabar)}`, aksi: () => { catat(g, 'begal', 'lepas'); g.dapat(D.begal.kabar, 'Uang dari begal'); g.s.jejakKotor += 3; g.namaBaik(-1); return { baris: [layar('Mereka memberimu uang, lalu lari sebelum polisi sampai.'), ['hansip', 'Lho, orangnya mana? Tadi kan sudah kita tangkap.'], ['kamu', 'Lepas, Pak.']] }; } }] }; } },
    { jalur: 'gelap', t: `Diam-diam beri tahu begalnya, dapat ${rp(D.begal.kabar)}`, aksi: () => { catat(g, 'begal', 'khianat'); g.dapat(D.begal.kabar, 'Uang dari begal'); g.s.jejakKotor += 3; return { baris: [layar('Kamu mengirim pesan ke begalnya. Malam itu mereka tidak datang ke terminal.'), layar('Mereka mencuri di jalan lain. Besok paginya ada tukang ojek yang tidak bisa bekerja.')] }; } },
    { t: 'Nanti saja' }],
});

// ---- lapak tembak kaleng ----
const kaleng = (g) => { const sisa = sisaKaleng(g), K = D.kaleng; return {
  baris: [['pedagang', sisa === K.maks ? `Tembak kaleng, Mas! Bayar ${rp(K.taruhan)}, dapat tiga belas peluru gabus. Delapan kaleng jatuh, pilih hadiahnya!` : 'Mau coba lagi, Mas? Kalengnya sudah saya susun.']],
  pilihan: [
    { main: 'tembakKaleng', t: 'Main', harga: K.taruhan, aksi: () => {
      g.bayar(K.taruhan, 'Main tembak kaleng'); q(g).kaleng = [g.s.hari, K.maks - sisa + 1]; g.lewat(10); if (kalah(g)) return { baris: [['pedagang', 'Sedikit lagi! Kalengnya memang tidak mau diam, Mas.']] };
      q(g).menang = (q(g).menang ?? 0) + 1; return { baris: [['pedagang', 'Wah, jago! Mau uangnya atau bonekanya?']], pilihan: [
        { t: `Uangnya, ${rp(K.hadiah)}`, aksi: () => { g.dapat(K.hadiah, 'Hadiah tembak kaleng'); return { baris: [['pedagang', 'Ini uangnya. Jangan sering-sering menang, ya, Mas. Saya bisa rugi.']] }; } },
        { t: 'Bonekanya, untuk Ucup', aksi: () => { g.dekat('ucup', 1); if (!q(g).boneka) { q(g).boneka = true; g.namaBaik(1); } return { baris: [layar('Kamu memberikan bonekanya kepada Ucup.'), ['ucup', 'Buat aku? Tapi jangan bilang teman-teman kalau aku suka boneka, ya, Bang.']] }; } }] };
    } },
    { t: 'Lihat-lihat saja' }],
}; };

/** Titik yang terbuka sekarang, untuk peta dan penanda di layar. */
export function titikMini(g) {
  const j = g.jam(), l = [], T = (id, siapa, node, tujuan, lain) => l.push({ id: `mini-${id}`, nama: D[id].nama, di: D[id].di, r: 1.9, siapa, node, wajib: false, tujuan, ...lain });
  if (boleh(g, 'jambret') && dalam(j, D.jambret.jam) && !g.s.motor.ada) T('jambret', 'wati', jambret, 'Tas Bu Wati dijambret orang naik motor. Mas Yanto meminjamkan motornya di pangkalan. Sampai jam 17.00', { hadir: D.jambret.hadir, orang: [] });
  if (boleh(g, 'begal') && dalam(j, D.begal.jam)) T('begal', 'hansip', begal, 'Hansip butuh teman untuk menahan tiga perampok motor di terminal. Sampai jam 23.00', { orang: [['hansip', -1.05, .5, 0]] });
  if (g.s.hari >= D.kaleng.hari[0] && dalam(j, D.kaleng.jam) && sisaKaleng(g) > 0) T('kaleng', 'pedagang', kaleng, `Lapak di depan lapangan masjid, belakang gang. Bayar ${rp(D.kaleng.taruhan)}, hadiahnya ${rp(D.kaleng.hadiah)}. Sampai jam 22.00`, { orang: [['l3', 2.35, -1.9, 0]] });
  return l;
}
/** Lapaknya tetap berdiri walaupun jatah mainnya habis. */
export const lapakBuka = (g) => g.s.hari >= D.kaleng.hari[0] && dalam(g.jam(), D.kaleng.jam);
