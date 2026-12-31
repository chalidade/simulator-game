import { hariMainMulai } from './hari-main.js';
import { ORANG, rp } from './data.js';

// Nasib tujuh warga, dari rancangan "Kaya, miskin, nasib warga" (nasib_warga.json). Masalahnya datang di hari tertentu,
// tiga hari terbuka untuk dibantu, sesudah itu hidupnya berjalan ke salah satu arah dan ikut mengubah hidupmu.
export const TEMPO_BANTU = 3;
const layar = (t) => ['layar', t], N = (g) => (g.s.cerita.nasib ??= {});
/** kabar: pesan di ponsel waktu masalahnya datang; pilih: cara membantu; baik, biar: pesan waktu nasibnya jadi, dan catatan di layar tamat. */
export const NASIB = {
  rini: { hari: 8, dari: 'rini', kabar: 'Mas, uang kuliah saya naik, dan saya enggak sanggup bayar. Kalau ada lowongan kerja, kabari saya, ya. Saya jaga konter pulsa dekat halte.', tanya: ['rini', 'Uang kuliah saya kurang seratus lima puluh ribu. Kalau hari Jumat belum lunas, saya enggak boleh ikut kuliah lagi.'], pilih: [
    { t: 'Kenalkan ke bos stand es teh (2 jam)', menit: 120, lelah: 8, jawab: [['bos', 'Kamu bisa menghitung uang kembalian? Bisa ramah sama pembeli?'], ['rini', 'Bisa, Pak. Saya kuliah akuntansi. Terima kasih banyak!']] },
    { t: 'Patungan', harga: 75, jawab: [['rini', 'Terima kasih banyak, Mas. Bantuan ini enggak akan saya lupakan.']] }],
    baik: 'Mas! Saya bisa lanjut kuliah, dan nilai saya bagus. Sekarang tiap sore saya mengajari Ucup berhitung.', biar: 'Saya berhenti kuliah dulu, Mas. Uangnya enggak cukup. Sekarang saya jaga konter dari pagi sampai malam.', akhir: ['Rini bisa lanjut kuliah, dan mengajari Ucup berhitung.', 'Rini berhenti kuliah, dan menjaga konter dari pagi sampai malam.'] },
  udin: { hari: 12, dari: 'grup_rt', kabar: 'Mas Yanto: Lapak Bang Udin di pasar dirazia tadi pagi. Semua dagangannya diambil petugas.', tanya: ['udin', 'Dagangan saya diambil semua, Mas. Kata petugas, lapak saya mengganggu pemandangan.'], pilih: [
    { t: 'Patungan buat menebus dagangannya', harga: 80, jawab: [['udin', 'Terima kasih, Mas. Dagangan saya sudah kembali. Besok saya bisa jualan lagi.']] },
    { main: 'angkutDagangan', t: 'Bantu angkut sisa dagangannya (2 jam)', menit: 120, lelah: 22, jawab: [['udin', 'Terima kasih, Mas. Kita taruh di kios kosong di belakang pasar. Di situ aman dari razia.']] }],
    baik: 'Mas, ini Udin. Saya punya kios sekarang. Kecil, tapi aman dari razia. Kalau Mas beli baju, saya kasih murah.', biar: 'Mas Yanto: Bang Udin sekarang jualan di tepi kali. Dagangannya tinggal sedikit, jadi harganya lebih mahal.', akhir: ['Bang Udin punya kios sendiri, dan aman dari razia.', 'Bang Udin berjualan di tepi kali. Dagangannya tinggal sedikit.'] },
  sum: { hari: 14, dari: 'ucup', kabar: 'Bang, ini Ucup, pinjam HP. Langganan cucian Ibu beli mesin cuci sendiri. Sekarang Ibu sepi kerjaan, dan sedih terus.', tanya: ['sum', 'Langganan saya sekarang punya mesin cuci. Saya jadi enggak ada kerjaan. Anak saya mau makan apa?'], pilih: [
    { t: 'Jadi langganan, bayar di depan', harga: 50, jawab: [['sum', 'Kamu bayar untuk sebulan? Terima kasih banyak. Saya cuci sampai wangi.']] },
    { t: 'Temani mengurus bantuan pemerintah (3 jam)', menit: 180, lelah: 15, jawab: [['petugas', 'Ibu tidak dapat bantuan, karena di data kami Ibu punya mesin cuci.'], ['sum', 'Saya enggak punya mesin cuci, Pak. Saya tukang cuci.'], layar('Sesudah tiga jam, datanya diperbaiki. Mbak Sum sekarang bisa dapat bantuan.')] }],
    baik: 'Bang! Ibu buka usaha cuci baju sendiri! Papan namanya aku yang tulis!', biar: 'Ibu sekarang mencuci di tiga rumah, Bang. Ibu capek dan batuk terus.', akhir: ['Mbak Sum membuka usaha cuci baju sendiri.', 'Mbak Sum mencuci di tiga rumah tiap hari, dan mulai sakit-sakitan.'] },
  dodi: { hari: 16, cerita: true, baik: 'Bro, gue sudah berhenti main slot. Kalau gerobak lu butuh yang jaga, gue mau kerja. Uangnya boleh lu hitung tiap malam.', biar: 'Bu Ida: Dodi sudah pulang semalam. Tapi dia masih murung, dan kopernya belum dibuka. Sepertinya dia mau pindah.', akhir: ['Dodi berhenti main slot, dan masih tinggal di gang.', 'Dodi pergi dari gang, dan kamarnya kosong.'] },
  yanto: { hari: 18, dari: 'yanto', kabar: 'Mas, kalau ada penagih yang mencari motor saya, bilang saja motornya di bengkel. Cicilan saya telat.', tanya: ['yanto', 'Kalau cicilan saya telat lagi, motornya diambil. Padahal sudah tiga tahun saya bayar, dan hampir lunas.'], pilih: [
    { t: 'Pinjami uang cicilan', harga: 125, jawab: [['yanto', 'Terima kasih, Mas. Biasanya saya yang menolong orang. Baru kali ini ada yang menolong saya.']] },
    { t: 'Bantu narik setengah hari (4 jam)', menit: 240, lelah: 28, jawab: [layar('Kamu mengantar penumpang selama empat jam. Semua uangnya kamu berikan ke Mas Yanto untuk cicilan.')] }],
    baik: 'Cicilan saya aman sampai bulan depan! Mulai sekarang Mas pinjam motor saya bayarnya separuh saja.', biar: 'Motor saya diambil penagih tadi, Mas. Sekarang saya enggak bisa kerja.', akhir: ['Mas Yanto masih di pangkalan, di atas motornya sendiri.', 'Motor Mas Yanto diambil penagih, dan dia kehilangan pekerjaan.'] },
  tini: { hari: 20, dari: 'grup_rt', kabar: 'Pak RT Slamet: Minimarket dekat gang sekarang buka 24 jam, dan jual teh juga. Warung Bu Tini jadi sepi. Tolong tetap belanja di Bu Tini, ya.', tanya: ['tini', 'Orang-orang sekarang belanja di minimarket. Tempatnya dingin, dan buka terus. Warung saya sepi.'], pilih: [
    { t: 'Belanja sebulan di warungnya', harga: 90, jawab: [['tini', 'Banyak sekali belanjanya. Terima kasih, ya. Ini sangat membantu.']] },
    { t: 'Ajak pangkalan ojol makan di sini (2 jam)', menit: 120, lelah: 8, jawab: [layar('Sebelas orang ojol makan di warung Bu Tini. Mereka suka, dan janji akan datang tiap hari.')] }],
    baik: 'Warung ramai lagi. Terima kasih, ya. Mulai sekarang nasimu saya lebihkan. Jangan bilang yang lain.', biar: 'Mulai hari ini warung tutup jam enam. Pembelinya sepi. Kalau mau makan, datang sebelum itu, ya.', akhir: ['Warung Bu Tini ramai lagi, dan jadi tempat kumpul ojol dan warga.', 'Warung Bu Tini tutup jam enam sore.'] },
  ida: { hari: 22, dari: 'grup_rt', kabar: 'Bu Ida: Tadi orang dari Senyum Rakyat datang, mau membeli tanah kos ini. Saya belum jawab.', tanya: ['ida', 'Tawarannya besar. Kalau saya jual, kalian semua harus pindah. Kalau tidak saya jual, saya enggak punya uang buat memperbaiki atap.'], pilih: [
    { t: 'Ajak penghuni bicara bersama (2 jam)', menit: 120, lelah: 6, jawab: [layar('Kamu mengumpulkan tujuh penghuni kos. Semuanya janji membantu memperbaiki atap bersama-sama.'), ['ida', 'Ya sudah, tanahnya enggak saya jual. Atapnya kita perbaiki bareng, ya.']] },
    { t: 'Sumbang semen buat atapnya', harga: 100, jawab: [['ida', 'Baru kali ini ada penghuni yang membantu saya. Terima kasih, ya. Tanahnya enggak jadi saya jual.']] }],
    baik: 'Bu Ida: Tanahnya tidak saya jual. Sewa tetap. Atapnya mulai diperbaiki minggu ini.', biar: 'Bu Ida: Saya belum jual. Tapi pajaknya naik, jadi minggu depan sewanya naik juga, lima puluh ribu. Maaf, ya.', akhir: ['Kos Bu Ida tidak dijual.', 'Kos Bu Ida akan dijual ke Senyum Rakyat.'] },
};
/** 'baik', 'biar', atau undefined kalau belum jadi. */
export const nasibnya = (g, id) => g.s.cerita.nasib?.[id]?.jadi;
/** Masalahnya sedang terbuka, dan pemain masih bisa membantu. */
export const terbuka = (g, id) => { const K = NASIB[id], h = g.s.hari; return !!K?.pilih && !N(g)[id] && h >= K.hari && h < K.hari + TEMPO_BANTU; };

/** Hari main berikutnya sudah lewat dari tenggatnya. */
const kesempatanTerakhir = (g, K) => { const n = hariMainMulai(g.s.hari + 1); return n === null || n >= K.hari + TEMPO_BANTU; };

/** Dipanggil tiap bangun pagi: masalah baru dikabarkan, dan yang sudah waktunya jadi. */
export function nasibPagi(g) {
  const s = g.s, n = N(g), kirim = (dari, teks, jam) => s.kantor.surat.push({ dari, hari: s.hari, jam, teks });
  for (const [id, K] of Object.entries(NASIB)) {
    if (K.hari === s.hari && K.kabar) kirim(K.dari, K.kabar, 7.5);
    if (n[id]?.jadi) continue; const q = s.cerita.q ?? {}, hariJadi = K.cerita ? 24 : K.hari + TEMPO_BANTU; if (s.hari !== hariJadi) continue;
    const baik = K.cerita ? q.slot === 'temani' && q.dodi !== 'biar' || q.dodi === 'lunas' : !!n[id]; n[id] = { ...n[id], jadi: baik ? 'baik' : 'biar' };
    kirim(id === 'sum' ? 'ucup' : id === 'dodi' && !baik || id === 'udin' && !baik || id === 'ida' ? 'grup_rt' : id, K[baik ? 'baik' : 'biar'], 8.2);
  }
}
/** Tambahkan pilihan membantu ke percakapan orang itu, selama masalahnya masih terbuka. */
export function denganNasib(g, id, node) {
  if (!NASIB[id] || !terbuka(g, id) || g.s.buron || g.s.musuh[id] || !node) return node; const K = NASIB[id], terakhir = kesempatanTerakhir(g, K);
  const bantu = { t: 'Kelihatannya ada masalah', aksi: () => ({ baris: [K.tanya, layar(terakhir ? 'Cuma hari ini kesempatanmu untuk membantunya.' : 'Kamu masih punya waktu untuk membantunya, tapi tidak banyak.')], pilihan: [
    ...K.pilih.map((p, i) => ({ main: p.main, t: p.t, harga: p.harga, kunci: p.menit && (g.s.tenaga < p.lelah + 5 ? 'Kamu terlalu capek' : g.jam() + p.menit / 60 > 22 && 'Sudah terlalu malam'), aksi: () => {
      N(g)[id] = { cara: i, hari: g.s.hari }; if (p.harga) g.bayar(p.harga, `Bantu ${ORANG[id].nama}`); if (p.menit) { g.lewat(p.menit); g.lelah(p.lelah); } g.namaBaik(1); g.dekat(id, 2); return { baris: p.jawab };
    } })), { t: 'Dengarkan saja', aksi: () => ({ baris: [layar('Kamu mendengarkan ceritanya. Dia sedikit lega, tapi masalahnya belum selesai.')] }) }] }) };
  const daftar = (node.pilihan ?? []).filter(Boolean); return { ...node, pilihan: daftar.length ? [bantu, ...daftar] : [bantu, { t: 'Pamit' }] };
}
/** Dia sendiri yang membuka pembicaraan soal masalahnya, waktu didatangi. */
export const bukaNasib = (g, id) => denganNasib(g, id, {}).pilihan[0].aksi();
/** Catatan di akhir hari dan di layar tamat. */
export function ingatNasib(g) {
  const s = g.s, n = N(g), nama = (id) => ORANG[id].nama; return Object.entries(NASIB).flatMap(([id, K]) => [
    s.ending && n[id]?.jadi && K.akhir[n[id].jadi === 'baik' ? 0 : 1], !s.ending && n[id]?.hari === s.hari && `${nama(id)} terbantu karena kamu hari ini.`, !s.ending && terbuka(g, id) && kesempatanTerakhir(g, K) && `${nama(id)} butuh bantuan, dan kamu tidak sempat membantunya.`]).filter(Boolean);
}
// ---- akibatnya untuk hidupmu ----
export const hargaCuci = (g, asal) => (nasibnya(g, 'sum') === 'baik' ? asal / 2 : nasibnya(g, 'sum') === 'biar' ? asal * 1.5 : asal);
export const hargaUdin = (g, asal) => Math.round(asal * (nasibnya(g, 'udin') === 'baik' ? .7 : nasibnya(g, 'udin') === 'biar' ? 1.5 : 1));
export const setoranYanto = (g, asal) => (nasibnya(g, 'yanto') === 'baik' ? asal / 2 : asal);
export const motorYantoDitarik = (g) => nasibnya(g, 'yanto') === 'biar';
export const warungTutup = (g) => nasibnya(g, 'tini') === 'biar' && g.jam() >= 18;
export const naikSewaIda = (g) => (nasibnya(g, 'ida') === 'biar' ? 50 : 0);
export const dodiJaga = (g) => nasibnya(g, 'dodi') === 'baik';
