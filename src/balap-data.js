import { rp } from './data.js';

// Misi "Balapan setoran": percakapan, syarat, dan akibatnya. Geraknya di balap.js.
// s.misi.balap: null | stnk (surat Mas Yanto kembali) | uang (ambil taruhannya) | bebas (setoran pangkalan dihapus) | lapor | bayar | biar
export const BALAP = {
  nama: 'Balapan setoran', jam: [18.5, 20.6], hari: 4, di: [-4.75, 1.7], jauh: 3, tebus: 120, taruhan: 60, hadiah: 150, percaya: 4, disegani: 7, kalahLagi: 1,
  // putaran: [indeks TEGAK, indeks DATAR]; Kenanga, Pasar Lama, Melati, lalu kembali lewat Jalan Raya. geser: jarak dari garis tengah
  putaran: [[2, 2], [2, 3], [1, 3], [1, 2]], geser: [2.2, 1.3], garis: -4, tikung: 4.9,
  lawan: [{ id: 'codet', rupa: ['motor-trail', '#b3262c'], laju: 8.7, sisi: -1.25 }, { id: 'gondrong', rupa: ['motor-matic', '#23262d'], laju: 8.2, sisi: 1.25 }],
};
export const TERIAK_BALAP = {
  mulai: 'Sampai mulut gang lagi. Yang kalah, diam!', disalip: ['Ayo, kejar kalau bisa!', 'Motor pinjaman mana bisa menang!'], menyalip: ['Woi! Jangan senang dulu!', 'Rem! Rem! Eh, dia tidak punya rem?'],
  warga: ['Ini jalan atau sirkuit?', 'Anak saya baru tidur, woi!', 'Rekam, rekam! Pelatnya kena!'], tertinggal: 'Lambat! STNK-nya buat kami saja!',
};
const layar = (t) => ['layar', t], q = (g) => g.s.misi, catat = (g, hasil) => { q(g).balap = hasil; q(g).hari.balap = g.s.hari; };

/** Bisa dimulai sekarang? Syarat umum misi sudah diperiksa di misi-data.js. */
export const balapTerbuka = (g) => { const s = g.s; return !q(g).balap && !!q(g).dodi && s.hari >= Math.max(BALAP.hari, q(g).balapLagi ?? 0) && g.jam() >= BALAP.jam[0] && g.jam() < BALAP.jam[1] && !s.antar && !s.sewaan && !s.musuh.yanto && (!s.ojek || s.ojek.tahap === 'tawar'); };
export function questBalap(g) {
  if (q(g).balap || !q(g).dodi || g.s.musuh.yanto || g.s.hari < Math.max(BALAP.hari, q(g).balapLagi ?? 0) || g.jam() >= BALAP.jam[1]) return null; const nanti = !balapTerbuka(g);
  return { id: 'balap', nama: BALAP.nama, ket: nanti ? g.s.sewaan ? 'Mas Yanto butuh bantuan malam ini. Kembalikan dulu sewaanmu.' : 'Preman menahan STNK (surat motor) Mas Yanto. Temui dia di pangkalan mulai jam 18.30.' : 'STNK (surat motor) Mas Yanto ditahan preman. Bantu dia mendapatkannya lagi.', di: BALAP.di, nanti };
}

/** @param pilih('balap' | 'lapor' | 'bayar' | 'biar') */
export const diajakBalap = (g, pilih) => ({
  baris: [['yanto', 'STNK saya ditahan preman, Mas. Mereka minta uang keamanan lebih banyak, dan saya enggak sanggup bayar.'], ['yanto', 'Kata mereka, STNK-nya dikembalikan kalau ada yang bisa menang balapan. Satu putaran, lalu balik ke sini.'], ['kamu', 'Kenapa bukan Mas sendiri?'], ['yanto', 'Pinggang saya lagi sakit, Mas. Enggak kuat balapan.']],
  pilihan: [
    { t: 'Terima balapannya', aksi: () => ({ baris: [['yanto', g.s.motor.ada ? 'Rem sebelum tikungan, bukan di dalamnya. Hindari lubang di Jalan Raya.' : 'Pakai motor saya. Rem sebelum tikungan, bukan di dalamnya.'], ['yanto', 'Dan jangan sampai menabrak orang. STNK masih bisa dibuat lagi.']], selesai: () => pilih('balap') }) },
    { t: 'Kumpulkan tanda tangan, lapor Pak RT', kunci: g.s.nama < BALAP.percaya && 'Namamu belum cukup dipercaya', aksi: () => { catat(g, 'lapor'); g.lewat(90); g.namaBaik(1); g.dekat('yanto', 1); g.s.preman.dendam ??= g.s.menit + 240; return { baris: [layar('Dalam satu setengah jam kamu mengumpulkan tanda tangan dua puluh satu warga. Pak RT membawanya ke para preman.'), ['rt', 'STNK-nya sudah saya ambil. Mereka takut, karena warga kompak.'], ['yanto', 'Dua puluh satu orang mau bantu saya. Makasih banyak, Mas.']], selesai: () => pilih('lapor') }; } },
    { t: 'Tebus STNK-nya', harga: BALAP.tebus, aksi: () => { g.bayar(BALAP.tebus, 'Tebusan STNK Mas Yanto'); catat(g, 'bayar'); g.dekat('yanto', 2); return { baris: [['preman', 'Ini STNK-nya. Bulan depan bayar lagi, ya.'], ['yanto', 'Makasih, Mas. Nanti saya ganti, tapi pelan-pelan, ya.']], selesai: () => pilih('bayar') }; } },
    { t: 'Aku tidak bisa bantu', aksi: () => ({ baris: [['yanto', 'Enggak apa-apa, Mas. Saya cari cara lain.']], pilihan: [
      { t: 'Pikirkan dulu', aksi: () => ({ baris: [['yanto', 'Saya di sini sampai setengah sembilan lewat.']] }) },
      { t: 'Pulang saja', aksi: () => { catat(g, 'biar'); g.dekat('yanto', -1); g.namaBaik(-1); return { baris: [layar('Mas Yanto terpaksa ngojek tanpa STNK. Kalau ada polisi, dia bisa kena tilang.')], selesai: () => pilih('biar') }; } }] }) },
  ],
});
/** Sesudah menang. @param usai(isi) */
export const menangBalap = (g, usai) => ({
  baris: [['preman', '(melepas helm) Kok motormu bisa kencang begitu?'], ['yanto', 'Rajin diservis, Mas.'], ['preman', 'Ya sudah. Mau apa?']],
  pilihan: [
    { t: 'STNK Mas Yanto. Itu saja', aksi: () => { catat(g, 'stnk'); g.dekat('yanto', 2); g.namaBaik(1); return { baris: [layar('Preman itu mengembalikan STNK-nya. Mas Yanto senang sekali.'), ['yanto', 'Kalau butuh motor malam-malam, tidak usah tanya. Bawa.']], selesai: () => usai('Mas Yanto tidak akan lupa') }; } },
    { t: `STNK dan taruhannya, ${rp(BALAP.hadiah)}`, aksi: () => { catat(g, 'uang'); g.dapat(BALAP.hadiah, 'Taruhan balapan'); g.dekat('yanto', 1); g.s.jejakKotor += 1; g.s.preman.dendam ??= g.s.menit + 150; return { baris: [['preman', '(menghitung uangnya) Nih. Ini uang setoran para tukang ojek, lho.'], ['yanto', 'Itu uang kami, Mas. Setoran minggu lalu.'], layar('STNK Mas Yanto kembali. Tapi uang para tukang ojek sekarang ada di sakumu.')], selesai: () => usai('Para preman akan membalas') }; } },
    { t: '“Mulai besok, pangkalan ini tidak setor lagi.”', aksi: () => { if (g.s.nama >= BALAP.disegani) { catat(g, 'bebas'); g.dekat('yanto', 2); g.namaBaik(2); return { baris: [layar('Warga keluar dari rumah dan warung, lalu berdiri di belakangmu. Mereka percaya padamu.'), ['preman', '...Ya sudah. Kalian enggak usah setor lagi.'], ['yanto', 'Mereka takut karena warga membela Mas. Makasih, Mas.']], selesai: () => usai('Pangkalan ojol bebas setoran') }; }
      catat(g, 'stnk'); g.dekat('yanto', 2); g.s.preman.dendam ??= g.s.menit + 200; return { baris: [['preman', '(tertawa) Sama siapa? Kamu sendirian, Mas.'], layar('Belum ada warga yang membelamu. Tapi STNK-nya tetap dikembalikan, karena kamu menang.'), ['yanto', 'Belum bisa, Mas. Kalau nama baik Mas sudah tinggi, warga pasti ikut membela.']], selesai: () => usai('STNK kembali. Setorannya belum hilang') }; } },
  ],
});
/** Sesudah kalah atau berhenti: taruhannya melayang, boleh dicoba lagi besok malam. */
export function kalahBalap(g, berhenti) {
  const n = Math.min(g.s.uang, BALAP.taruhan); if (n) g.bayar(n, 'Kalah balapan'); q(g).balapLagi = g.s.hari + BALAP.kalahLagi; q(g).gagal++;
  return { baris: [['preman', berhenti ? 'Lho, kok jalan kaki? Balapannya pakai motor, Mas.' : 'Kalah, kan? Mana uang taruhannya?'], n ? layar(`Taruhannya ${rp(n)}. Uang itu diambil karena kamu kalah.`) : layar('Mereka menagih uang taruhan, tapi kamu tidak punya uang. Mereka pergi.'), ['yanto', 'Enggak apa-apa, Mas. Besok malam mereka di sini lagi. Kita coba lagi.']] };
}
export const ingatBalap = (g) => q(g).hari.balap === g.s.hari && { stnk: 'STNK Mas Yanto sudah kembali.', uang: 'STNK Mas Yanto kembali, tapi kamu ikut mengambil uang para tukang ojek.', bebas: 'Mulai malam ini, tukang ojek di pangkalan tidak perlu setor ke preman lagi.', lapor: 'STNK Mas Yanto kembali berkat tanda tangan dua puluh satu warga.', bayar: 'Kamu menebus STNK Mas Yanto. Bulan depan preman itu bisa menagih lagi.', biar: 'STNK Mas Yanto masih ditahan preman.' }[q(g).balap];
