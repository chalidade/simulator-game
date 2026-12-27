import { ORANG, rp } from './data.js';

// Nasib tujuh warga, dari rancangan "Kaya, miskin, nasib warga" (nasib_warga.json). Masalahnya datang di hari tertentu,
// tiga hari terbuka untuk dibantu, sesudah itu hidupnya berjalan ke salah satu arah dan ikut mengubah hidupmu.
export const TEMPO_BANTU = 3;
const layar = (t) => ['layar', t], N = (g) => (g.s.cerita.nasib ??= {});
/** kabar: pesan di ponsel waktu masalahnya datang; pilih: cara membantu; baik, biar: pesan waktu nasibnya jadi, dan catatan di layar tamat. */
export const NASIB = {
  rini: { hari: 8, dari: 'rini', kabar: 'Mas, uang kuliah saya naik. Katanya demi kenyamanan mahasiswa. Yang nyaman mahasiswa yang mana, ya? Kalau tahu lowongan, kabari. Saya di konter dekat halte.', tanya: ['rini', 'Kurangnya seratus lima puluh. Kalau tidak masuk Jumat, namaku hilang dari absen. Orangnya masih ada, sih.'], pilih: [
    { t: 'Kenalkan ke bos stand es teh (2 jam)', menit: 120, lelah: 8, jawab: [['bos', 'Bisa senyum? Bisa ngitung? Dua-duanya sekaligus?'], ['rini', 'Bisa, Pak. Saya kuliah akuntansi. Senyumnya otodidak.']] },
    { t: 'Patungan', harga: 75, jawab: [['rini', '(menulis namamu di balik kartu mahasiswa) Ini bukan utang. Ini daftar hadir.']] }],
    baik: 'Mas! Lulus semester ini. Nilainya B semua. Sekarang tiap sore saya ngajari Ucup, dia minta bayarannya terbalik.', biar: 'Saya berhenti dulu, Mas. Berhenti itu kata mereka “cuti”. Konternya sekarang saya jaga dari buka sampai tutup.', akhir: ['Rini lulus semester, dan mengajari Ucup berhitung.', 'Rini menjaga konter dari buka sampai tutup. Bukunya jadi ganjal pintu.'] },
  udin: { hari: 12, dari: 'grup_rt', kabar: 'Mas Yanto: Lapak Bang Udin di pasar dirazia tadi pagi. Yang diangkut kipasnya. Yang ditinggal kabelnya.', tanya: ['udin', 'Diangkut semua, Mas. Katanya mengganggu pemandangan. Saya lihat pemandangannya, ya saya itu.'], pilih: [
    { t: 'Patungan buat menebus dagangannya', harga: 80, jawab: [['udin', 'Kipasnya balik. Sekarang malah muter. Mungkin di sana diservis.']] },
    { t: 'Bantu angkut sisa dagangannya (2 jam)', menit: 120, lelah: 22, jawab: [['udin', 'Di belakang pasar ada kios kosong. Bekas kios kosong juga. Kita taruh di situ.']] }],
    baik: 'Mas, ini Udin. Saya punya kios sekarang. Kecil, tapi ada pintunya. Baju buat Mas saya potong harganya, bukan bajunya.', biar: 'Mas Yanto: Bang Udin sekarang jualan di tepi kali. Dagangannya tinggal separuh. Harganya naik separuh.', akhir: ['Bang Udin punya kios kecil dengan pintu.', 'Bang Udin berjualan di tepi kali, separuh dari yang dulu.'] },
  sum: { hari: 14, dari: 'ucup', kabar: 'Bang ini Ucup pinjam HP. Bu Haji yang cuciannya banyak beli mesin cuci. Ibu bilang bagus, terus Ibu diam lama.', tanya: ['sum', 'Mesinnya bisa mengeringkan juga. Saya juga bisa, tapi butuh matahari. (memeras kain yang sudah kering)'], pilih: [
    { t: 'Jadi langganan, bayar di depan', harga: 50, jawab: [['sum', 'Sebulan? Saya belum pernah dibayar sebelum bajunya kotor.']] },
    { t: 'Temani mengurus sanggahan bantuan (3 jam)', menit: 180, lelah: 15, jawab: [['petugas', 'Di data kami Ibu punya mesin cuci.'], ['sum', 'Itu saya, Pak.'], layar('Petugasnya menghapus satu baris. Butuh tiga jam untuk satu baris.')] }],
    baik: 'Bang! Ibu buka penatu! Embernya dua, papan namanya satu. Papannya aku yang tulis, hurufnya hampir pas.', biar: 'Ibu sekarang nyuci di tiga rumah, Bang. Pulangnya batuk. Katanya bukan batuk, itu bunyi sabun.', akhir: ['Mbak Sum membuka penatu: dua ember, satu papan nama.', 'Mbak Sum mencuci di tiga rumah, dan batuk di rumah keempat, rumahnya.'] },
  dodi: { hari: 16, cerita: true, baik: 'Bro, gue butuh kerjaan yang kembaliannya bisa dihitung orang. Kalau gerobak lu butuh yang jaga, gue bisa. Hitung aja tiap malam. Gue malah minta dihitung.', biar: 'Bu Ida: Dodi sudah pulang semalam. Kopernya tidak dibuka. Saya tidak tanya, dia juga tidak.', akhir: ['Dodi masih di gang, dan jujur soal kembalian.', 'Kamar Dodi kosong. Kuncinya masih menggantung.'] },
  yanto: { hari: 18, dari: 'yanto', kabar: 'Mas, kalau ada yang nanya motor saya, bilang lagi di bengkel. Kalau yang nanya orang bengkel, bilang lagi di rumah.', tanya: ['yanto', 'Dua cicilan lagi telat, ditarik. Tiga tahun saya bayar. Yang belum lunas tinggal joknya.'], pilih: [
    { t: 'Pinjami uang cicilan', harga: 125, jawab: [['yanto', '(lama melihat uangnya) Saya biasa nganter orang. Belum biasa dianterin.']] },
    { t: 'Bantu narik setengah hari (4 jam)', menit: 240, lelah: 28, jawab: [layar('Kamu narik dengan akunnya. Pelanggan memanggilmu Mas Yanto, dan memberi bintang lima untuk pinggang yang bukan pinggangmu.')] }],
    baik: 'Lunas sampai bulan depan! Setoran buat Mas saya potong separuh. Pinggang saya juga bilang terima kasih, bunyinya krek.', biar: 'Motornya ditarik tadi, Mas. Petugasnya sopan. Saya diantar pulang. Naik motor saya.', akhir: ['Mas Yanto masih di pangkalan, di atas motornya sendiri.', 'Mas Yanto duduk di pangkalan sebagai penumpang.'] },
  tini: { hari: 20, dari: 'grup_rt', kabar: 'Pak RT Slamet: Minimarket dekat gang sekarang buka 24 jam dan jual teh manis botolan. Dimohon tetap rukun dengan kulkasnya.', tanya: ['tini', 'Di sana ada pendingin ruangan. Di sini ada saya. (menghitung gelas yang tidak dipakai)'], pilih: [
    { t: 'Belanja sebulan di warungnya', harga: 90, jawab: [['tini', 'Ini banyak. Kamu mau buka warung juga? Jangan. Capek, dan orangnya suka ngutang.']] },
    { t: 'Ajak pangkalan ojol makan di sini (2 jam)', menit: 120, lelah: 8, jawab: [layar('Sebelas orang ojol makan bersama. Sembilan bayar. Dua dicatat, dan itu alasan mereka datang lagi.')] }],
    baik: 'Warung ramai lagi. Ternyata di minimarket enggak bisa ngutang. Makanmu saya lebihkan nasinya. Jangan bilang-bilang, nanti pada minta.', biar: 'Mulai hari ini warung tutup jam enam. Sepi. Tehnya saya minum sendiri, jadi enggak rugi-rugi amat.', akhir: ['Warung Bu Tini ramai, karena di sana masih bisa berutang.', 'Warung Bu Tini tutup jam enam sore.'] },
  ida: { hari: 22, dari: 'grup_rt', kabar: 'Bu Ida: Tadi ada yang mau beli tanah kos. Orangnya senyum terus. Kartu namanya juga senyum. Saya belum jawab.', tanya: ['ida', 'Tawarannya besar. Kalau saya jual, yang di kamar pada ke mana? (menyapu lantai yang sudah bersih) Kalau tidak saya jual, atapnya pakai uang siapa?'], pilih: [
    { t: 'Ajak penghuni bicara bersama (2 jam)', menit: 120, lelah: 6, jawab: [layar('Tujuh penghuni duduk di lorong yang cukup untuk empat. Dodi membawa pisang goreng, dan bon pisang gorengnya.'), ['ida', 'Ya sudah. Tidak saya jual. Tapi yang bocor kita tambal bareng. Kalian kan tujuh, embernya cuma tiga.']] },
    { t: 'Sumbang semen buat atapnya', harga: 100, jawab: [['ida', 'Penghuni nyumbang ke yang punya kos. Baru kali ini saya bingung menulis kuitansinya.']] }],
    baik: 'Bu Ida: Tanahnya tidak saya jual. Sewa tetap. Atap diperbaiki, separuh. Separuhnya lagi menunggu hujan memilih tempat.', biar: 'Bu Ida: Saya belum jual. Tapi pajaknya naik, jadi minggu depan sewanya naik juga, lima puluh ribu. Saya juga tidak enak menulis ini.', akhir: ['Kos Bu Ida tidak dijual.', 'Di tembok kos Bu Ida ada papan kecil: “Tanah ini dalam pembicaraan.”'] },
};
/** 'baik', 'biar', atau undefined kalau belum jadi. */
export const nasibnya = (g, id) => g.s.cerita.nasib?.[id]?.jadi;
const terbuka = (g, id) => { const K = NASIB[id], h = g.s.hari; return !!K.pilih && !N(g)[id] && h >= K.hari && h < K.hari + TEMPO_BANTU; };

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
  if (!NASIB[id] || !terbuka(g, id) || g.s.buron || g.s.musuh[id] || !node) return node; const K = NASIB[id], sisa = K.hari + TEMPO_BANTU - g.s.hari;
  const bantu = { t: 'Kelihatannya ada masalah', aksi: () => ({ baris: [K.tanya, layar(sisa > 1 ? `Dia masih bisa menunggu ${sisa} hari.` : 'Besok sudah terlambat.')], pilihan: [
    ...K.pilih.map((p, i) => ({ t: p.t, harga: p.harga, kunci: p.menit && (g.s.tenaga < p.lelah + 5 ? 'Kamu terlalu capek' : g.jam() + p.menit / 60 > 22 && 'Sudah terlalu malam'), aksi: () => {
      N(g)[id] = { cara: i, hari: g.s.hari }; if (p.harga) g.bayar(p.harga, `Bantu ${ORANG[id].nama}`); if (p.menit) { g.lewat(p.menit); g.lelah(p.lelah); } g.namaBaik(1); g.dekat(id, 2); return { baris: p.jawab };
    } })), { t: 'Dengarkan saja', aksi: () => ({ baris: [layar('Kamu mendengarkan. Itu juga dihitung, tapi bukan oleh yang menagih.')] }) }] }) };
  const daftar = (node.pilihan ?? []).filter(Boolean); return { ...node, pilihan: daftar.length ? [bantu, ...daftar] : [bantu, { t: 'Pamit' }] };
}
/** Catatan di akhir hari dan di layar tamat. */
export function ingatNasib(g) {
  const s = g.s, n = N(g), nama = (id) => ORANG[id].nama; return Object.entries(NASIB).flatMap(([id, K]) => [
    s.ending && n[id]?.jadi && K.akhir[n[id].jadi === 'baik' ? 0 : 1], !s.ending && n[id]?.hari === s.hari && `${nama(id)} tidak menghadapinya sendirian hari ini.`, !s.ending && terbuka(g, id) && s.hari === K.hari + TEMPO_BANTU - 1 && `${nama(id)} sudah berhenti berharap ada yang bertanya.`]).filter(Boolean);
}
// ---- akibatnya untuk hidupmu ----
export const hargaCuci = (g, asal) => (nasibnya(g, 'sum') === 'baik' ? asal / 2 : nasibnya(g, 'sum') === 'biar' ? asal * 1.5 : asal);
export const hargaUdin = (g, asal) => Math.round(asal * (nasibnya(g, 'udin') === 'baik' ? .7 : nasibnya(g, 'udin') === 'biar' ? 1.5 : 1));
export const setoranYanto = (g, asal) => (nasibnya(g, 'yanto') === 'baik' ? asal / 2 : asal);
export const motorYantoDitarik = (g) => nasibnya(g, 'yanto') === 'biar';
export const warungTutup = (g) => nasibnya(g, 'tini') === 'biar' && g.jam() >= 18;
export const naikSewaIda = (g) => (nasibnya(g, 'ida') === 'biar' ? 50 : 0);
export const dodiJaga = (g) => nasibnya(g, 'dodi') === 'baik';
