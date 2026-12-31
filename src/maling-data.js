import { bersuara } from './gelap-data.js';
import { kaliPenadah } from './gelap.js';
// Masuk ke rumah orang diam-diam: barang yang bisa diambil, denahnya, dan akibatnya sesudah itu. Tidak tahu apa-apa soal tampilan.
// Korbannya selalu orang yang bisa ditemui lagi di pintu yang sama, dan yang hilang selalu ada artinya bagi mereka. Tidak ada anak-anak di dalam rumah.
import { rp } from './data.js';
import { catatRantai } from './rantai.js';
import { RUMAH_ORANG } from './rumah-orang-data.js';
import { huni } from './tetangga-data.js';
const layar = (t) => ['layar', t], daftar = (l) => (l.length < 3 ? l.join(' dan ') : `${l.slice(0, -1).join(', ')}, dan ${l.at(-1)}`);
/** harga: ribu rupiah waktu dijual ke penadah. uang: langsung jadi uang, [paling sedikit, paling banyak]. sulit: laju jarumnya. hilang: yang dikatakan pemiliknya kemudian. */
export const LOOT = {
  laptop: { nama: 'laptop', aksi: 'Ambil laptop', harga: 350, sulit: .95, hilang: 'Laptop keponakan saya hilang. Skripsinya di situ semua, dan sidangnya minggu depan.' },
  ponsel: { nama: 'ponsel', aksi: 'Ambil ponsel', harga: 220, sulit: .8, hilang: 'Ponsel saya hilang. Uangnya tidak seberapa. Tapi suara ibu saya cuma ada di situ.' },
  perhiasan: { nama: 'kotak perhiasan', aksi: 'Ambil kotak perhiasan', harga: 300, sulit: 1.05, hilang: 'Cincin kawin saya hilang. Suami saya mencicilnya dua tahun, lalu dia meninggal.' },
  uang: { nama: 'uang di lemari', aksi: 'Buka lemari', uang: [70, 160], sulit: .9, hilang: 'Uang di lemari itu untuk bayar listrik dan sekolah. Sekarang lampunya sudah diputus.' },
  toples: { nama: 'uang di toples dapur', aksi: 'Buka toples di dapur', uang: [20, 50], sulit: .65, hilang: 'Uang belanja di toples pun diambil. Berarti orangnya juga lapar, ya?' },
};
export const MUAT = 3;
/** Yang ditempel di dinding rumahnya. Satu di antaranya tentang penghuni lama kamar 3: catatannya asli, artinya tidak dijelaskan. */
export const SECARIK = [
  ['Selembar kertas ditempel di dinding: “Tabungan operasi Ibu. Terkumpul 412 ribu dari 9 juta.”', 'Tulisan paling bawah pakai pensil: “Pelan-pelan saja.”'],
  ['Foto keluarga di depan rumah ini, waktu catnya masih baru.', 'Di baliknya tertulis: “Rumah pertama kita. Cicilan ke-1 dari 180.”'],
  ['Kertas catatan: “Kalau aku pulang malam, lauknya di bawah tudung saji. Jangan menunggu.”', 'Di bawahnya, tulisan orang lain: “Tetap kutunggu.”'],
  ['Kuitansi lama dibingkai seperti ijazah. “Uang sekolah lunas. Dibayar oleh: kamar 3, Gang Sempit.”', 'Ada catatan kecil di pinggirnya: “Kembalikan kalau dia pulang.”'],
  ['Kalender dengan tanggal dilingkari merah: “Jatuh tempo SenyumCash”.', 'Lingkarannya ada di setiap bulan. Kalender ini untuk tahun depan.'],
  ['Poster kecil dari kelurahan: “Kampung Aman, Bebas Maling.”', 'Kamu membacanya dua kali.'],
];
/** Denah di RUANG 5 sampai 7. barang: [berdiri x, z, letak benda x, tinggi, z]; kamar dan sambung dari rumah-orang-data.js: ruangan sebuah titik, dan pintu di antaranya
 *  [ruang, ruang, titik di ruang pertama, titik di ruang kedua]; tidur: [x, tinggi, z kepala, arah]; secarik: berdiri di depan kertas di dinding. */
const denah = (id, isi) => ({ kamar: RUMAH_ORANG[id].kamar, sambung: RUMAH_ORANG[id].sambung, ...isi }), TOPLES = [4.3, 1.1, 4.1, .862, .3];
export const DENAH = {
  5: denah(5, { tidur: [7.0, .54, .35, 0], bangun: [5.8, 2.7], secarik: [3.75, 6.52], barang: { laptop: [1.15, 5.2, .45, .46, 5.85], ponsel: [2.3, 6.4, 1.6, .418, 6.4], perhiasan: [5.85, .85, 5.9, .499, .24], uang: [8.0, 2.62], toples: TOPLES } }),
  6: denah(6, { tidur: [.4, .54, 2.1, Math.PI / 2], bangun: [3.4, 3.3], secarik: [4.35, 6.3], barang: { laptop: [1.2, 7.5, .6, .46, 6.8], ponsel: [3.1, 6.17, 2.4, .386, 6.17], perhiasan: [3.5, 1.0, 3.5, .75, .24], uang: [2.6, 1.05], toples: [7.9, 7.0, 8.62, .862, 7.02] } }),
  7: denah(7, { tidur: [7.2, .54, .35, 0], bangun: [5.8, 2.7], secarik: [3.95, 6.72], barang: { laptop: [1.1, 5.4, .45, .435, 6.17], ponsel: [1.75, 5.35, 1.65, .418, 6.25], perhiasan: [8.35, 3.5, 9.08, .739, 3.5], uang: [8.4, 2.5], toples: TOPLES } }),
};
/** Titik berikutnya kalau berjalan dari a ke b tanpa menembus dinding. */
export function langkahKe(id, a, b) {
  const D = DENAH[id], dari = D.kamar(...a), ke = D.kamar(...b); if (dari === ke) return b;
  const cari = (k, lalu) => { for (const [p, q, tp, tq] of D.sambung) for (const [u, v, tu, tv] of [[p, q, tp, tq], [q, p, tq, tp]]) if (u === k && v !== lalu && (v === ke || cari(v, k))) return [tu, tv]; return null; };
  const [sini, sana] = cari(dari, null); return Math.hypot(a[0] - sini[0], a[1] - sini[1]) > .35 && Math.abs(Math.abs(sini[0] - sana[0]) > .4 ? a[1] - sini[1] : a[0] - sini[0]) > .3 ? sini : sana;
}
export const catatanMaling = (g) => (g.s.rampok ??= { barang: [], rumah: {}, jumlah: 0, ketahuan: 0 });      // barang: { id, i } yang belum dijual; rumah: nomor pintu ke { hari, ambil, dilihat }
/** Rumah yang sama tidak bisa dimasuki lagi: kuncinya sudah diganti. */
export const sudahDimasuki = (g, i) => !!catatanMaling(g).rumah[i];
export const hargaBarang = (g, kali = 1) => Math.round(catatanMaling(g).barang.reduce((a, b) => a + LOOT[b.id].harga, 0) * kali / 5) * 5;

/** Uang yang langsung didapat dari satu barang, atau 0. */
export const isiUang = (id, acak) => { const u = LOOT[id].uang; return u ? Math.round((u[0] + (u[1] - u[0]) * acak()) / 5) * 5 : 0; };
/** Sesudah keluar. ambil: daftar barang; dilihat: pemiliknya melihat wajah pemain. */
export function akibatMaling(g, i, ambil, uang, dilihat) {
  const c = catatanMaling(g), s = g.s; if (!ambil.length && !dilihat) return { baris: [layar('Kamu keluar tanpa mengambil apa-apa. Pintunya kamu tutup lagi pelan-pelan.')] };
  c.rumah[i] = { hari: s.hari, ambil: [...ambil], dilihat }; c.jumlah++; for (const id of ambil) if (LOOT[id].harga) c.barang.push({ id, i }); if (uang) { g.dapat(uang, 'Uang dari rumah orang'); s.maling.hasil += uang; }
  s.jejakKotor += 2; s.maling.dicuri++; if (!s.rantai?.maling_rumah) catatRantai(g, 'maling_rumah', dilihat ? 1 : 0);
  if (dilihat) { g.namaBaik(-3); s.maling.dikenali = true; (s.tetangga ??= {})[i] = { ...s.tetangga?.[i], kenal: 1, hari: s.hari, jasa: 0, marah: true }; g.naikDicari(2); if (!s.buron && s.buronPada === null) { s.buronPada = s.menit + 90; s.buronKarena = 'Pemilik rumah itu melapor, dan ingat wajahmu. Kamu buronan.'; } }
  const barang = ambil.filter((id) => LOOT[id].harga).map((id) => LOOT[id].nama), baris = [layar(ambil.length ? `Kamu membawa ${daftar([...barang, ...uang ? [`uang ${rp(uang)}`] : []])}.` : 'Kamu kabur dengan tangan kosong.')];
  if (barang.length) baris.push(layar('Barangnya bisa dijual di bengkel tanpa papan di Tepi kali, atau di Gadai Kilat. Pemiliknya mungkin akan mencarinya.')); if (dilihat) baris.push(layar('Pemiliknya melihat wajahmu. Sebentar lagi dia melapor ke polisi.')); return { baris };
}
/** Pemilik rumah menangkap pemain di dalam. keluar(dilihat, bawa): menutup adegannya. */
export const tertangkapDiRumah = (g, i, ambil, keluar) => bersuara(isiTertangkap(g, i, ambil, keluar), 'pintu', suaraPemilik(i));
function isiTertangkap(g, i, ambil, keluar) {
  const s = g.s, kedua = s.ditangkap > 0, ingat = () => { s.maling.dikenali = true; (s.tetangga ??= {})[i] = { kenal: 1, hari: s.hari, jasa: 0, marah: true }; catatanMaling(g).ketahuan++; catatanMaling(g).rumah[i] ??= { hari: s.hari, ambil: [], dilihat: true }; };
  return { baris: [['pintu', 'Maling! Ada maling di rumah saya!'], layar('Tangannya memegang bajumu kuat-kuat. Dari luar terdengar orang berlari.')], pilihan: [
    { t: 'Kembalikan semuanya, dan minta maaf', jalur: 'baik', aksi: () => { ingat(); if (!kedua && s.nama >= 6) { g.namaBaik(-2); return { baris: [['pintu', 'Kamu? Yang suka membantu orang di jalan ini?'], ['pintu', '(melepaskan bajumu) Pergi. Sebelum saya berubah pikiran.'], layar('Dia tidak melapor. Tapi dia tidak akan membukakan pintu lagi untukmu.')], selesai: () => keluar(false, false) }; }
      return { baris: [['warga', kedua ? 'Orang ini lagi! Yang dulu itu juga dia! Bawa ke kantor polisi!' : 'Minta maafnya di pos hansip saja.'], layar(kedua ? 'Kamu tidak sempat menjawab.' : `Kamu ditahan dua jam di pos hansip, dan membayar denda ${rp(150)}. Fotomu masuk grup warga.`)], selesai: () => { s.ditangkap++; g.namaBaik(-3); if (!kedua) { g.bayar(150, 'Denda pos hansip', 'wajib'); g.lewat(120); } keluar(false, false); if (kedua) g.dipenjara(false, true); } }; } },
    { t: '“Maaf, saya kira ini rumah teman saya.”', aksi: () => { if (!ambil.length && g.acak() < .5) return { baris: [['pintu', 'Teman? Lewat jendela, malam-malam begini?'], ['pintu', 'Keluar. Sekarang.'], layar('Dia tidak percaya, tapi barangnya utuh. Kamu dibiarkan pergi.')], selesai: () => { g.namaBaik(-1); keluar(false, false); } }; ingat(); return { baris: [['pintu', ambil.length ? `Teman mana yang membawa ${LOOT[ambil[0]].nama} saya?` : 'Bohong! Saya hafal semua teman keponakan saya!'], layar('Warga sudah sampai di depan pagar. Kamu mendorong pintu dan lari.')], selesai: () => { s.jejakKotor++; keluar(true, false); } }; } },
    { t: 'Dorong dia, lalu lari', jalur: 'gelap', aksi: () => { ingat(); return { baris: [layar('Dia jatuh menabrak meja. Kamu lari membawa barangnya.'), ['pintu', 'Tolong! Tolong!']], selesai: () => { s.jejakKotor += 3; s.jahat.pukul++; g.namaBaik(-2); keluar(true, true); } }; } }] };
}

// ---- menjual barangnya ----
export function jualBarang(g, tempat) {
  const c = catatanMaling(g), kali = tempat === 'gadai' ? .6 : kaliPenadah(g), n = hargaBarang(g, kali), nama = [...new Set(c.barang.map((b) => LOOT[b.id].nama))].join(', '), siapa = tempat === 'gadai' ? 'penjagatoko' : 'penadah';
  return { baris: [[siapa, tempat === 'gadai' ? `Ada kotak dan kuitansinya? Tidak ada? Kalau begitu ${rp(n)}, dan saya tidak pernah melihat kamu.` : `${nama[0].toUpperCase()}${nama.slice(1)}. Ini punya kamu? Bagus. Saya juga tidak tanya. ${rp(n)}.`]], pilihan: [
    { t: `Jual semuanya, ${rp(n)}`, jalur: 'gelap', aksi: () => { const l = c.barang.splice(0); g.dapat(n, 'Jual barang curian'); g.s.maling.hasil += n; g.s.maling.dijual++; g.s.jejakKotor++; const korban = [...new Set(l.map((b) => b.i))];
      if (g.acak() < (tempat === 'gadai' ? .4 : .15)) { const i = korban[0]; c.rumah[i].dilihat = true; (g.s.tetangga ??= {})[i] = { ...g.s.tetangga?.[i], kenal: 1, hari: 0, jasa: 0, marah: true }; if (!g.s.buron && g.s.buronPada === null) { g.s.buronPada = g.s.menit + 180; g.s.buronKarena = 'Pemiliknya menemukan barangnya dijual. Penjualnya menunjukkan fotomu. Kamu buronan.'; } return { baris: [[siapa, 'Senang berbisnis denganmu.'], layar('Waktu kamu keluar, ada yang berhenti di depan etalase dan menatap barang itu lama sekali. Dia pemiliknya.')] }; }
      return { baris: [[siapa, 'Senang berbisnis denganmu.'], layar('Uangnya masuk ke sakumu. Barangnya masuk ke rak, bersama barang orang lain.')] }; } }, { t: 'Tidak jadi' }] };
}
/** Mengetuk pintu rumah yang pernah dicuri, dan pemiliknya tidak tahu pelakunya. */
export const rumahKorban = (g, i) => bersuara(isiKorban(g, i), 'pintu', suaraPemilik(i));
/** Pemilik rumah waktu dan sesudah kemalingan: satu suara perempuan, satu laki-laki. */
export const suaraPemilik = (i) => `rumah-${huni(i).rupa}`;
const kataHilang = (i, id) => (huni(i).rupa === 'l' ? LOOT[id].hilang.replace('Suami saya mencicilnya dua tahun, lalu dia', 'Saya mencicilnya dua tahun, lalu istri saya') : LOOT[id].hilang);
function isiKorban(g, i) {
  const c = catatanMaling(g), R = c.rumah[i]; if (!R || R.dilihat || R.damai || !R.ambil.length) return null; const punya = c.barang.filter((b) => b.i === i), habis = () => { c.barang = c.barang.filter((b) => b.i !== i); R.damai = true; };
  return { baris: [['pintu', g.s.hari === R.hari ? 'Maaf, lagi kacau. Rumah saya baru kemalingan.' : 'Maaf kalau saya kaget dengar ketukan. Rumah saya kemalingan.'], ['pintu', kataHilang(i, R.ambil[0])]], pilihan: [
    punya.length > 0 && { t: 'Mengaku, dan kembalikan barangnya', jalur: 'baik', aksi: () => { habis(); g.namaBaik(1); g.s.jejakKotor = Math.max(0, g.s.jejakKotor - 2); return { baris: [layar('Kamu mengeluarkan barangnya dari tas. Dia melihatnya, lalu melihatmu.'), ['pintu', 'Kenapa dikembalikan? (lama diam) Tidak usah dijawab. Terima kasih. Dan jangan ke sini lagi, ya.']] }; } },
    punya.length > 0 && { t: 'Pamit, lalu taruh barangnya di depan pintu', jalur: 'baik', aksi: () => { habis(); g.s.jejakKotor = Math.max(0, g.s.jejakKotor - 1); return { baris: [layar('Kamu menunggu sampai pintunya tertutup, lalu menaruh barangnya di keset.'), layar('Dari ujung jalan, kamu mendengar dia menangis. Lalu tertawa.')] }; } },
    { t: 'Beri Rp100 ribu untuk membantunya', harga: 100, aksi: () => { g.bayar(100, 'Membantu tetangga'); R.damai = true; g.namaBaik(1); return { baris: [['pintu', 'Ya ampun, jangan. Kamu saja hidupnya susah. (memegang tanganmu) Masih ada orang baik, ternyata.'], layar('Kamu tidak sanggup melihat wajahnya lama-lama.')] }; } },
    { t: '“Semoga malingnya cepat tertangkap.”', jalur: 'gelap', aksi: () => { g.s.jejakKotor++; R.damai = true; return { baris: [['pintu', 'Amin. Kata hansip, biasanya pelakunya orang yang kita kenal.']] }; } }, { t: 'Pamit' }] };
}
