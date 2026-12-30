import { rp } from './data.js';
import { jalanDi } from './peta.js';
import { punyaSendiri } from './jenjang.js';

// Sepeda, motor, dan mobil yang dibeli pemain. Letak, bensin, dan pemiliknya disimpan di s.milik, dan tidak dikosongkan waktu ganti hari.
// Tidak tahu apa-apa soal tampilan.

const layar = (t) => ['layar', t];
/** Harga dalam ribu rupiah. ket: ditulis di pilihan. bensin: isi tangki waktu dibeli. */
export const KENDARAAN = {
  sepeda: [
    { model: 'sepeda-jengki', nama: 'Sepeda jengki', harga: 350, warna: '#ffffff', kata: 'Kuat, dan ada boncengannya. Yang punya sebelumnya guru, dipakai dua puluh tahun.' },
    { model: 'sepeda-lipat', nama: 'Sepeda lipat', harga: 650, warna: '#ffffff', kata: 'Bisa dilipat. Cocok buat yang kamarnya sempit.' },
    { model: 'sepeda-gunung', nama: 'Sepeda gunung', harga: 900, warna: '#ffffff', kata: 'Namanya sepeda gunung, tapi di sini paling jauh naik polisi tidur.' },
    { model: 'sepeda-balap', nama: 'Sepeda balap', harga: 1200, warna: '#ffffff', kata: 'Paling kencang di toko ini. Badannya harus membungkuk, jadi jaga pinggang.' },
  ],
  motor: [
    { model: 'motor-bebek-harian', nama: 'Motor bebek', harga: 1500, warna: '#b3161c', kata: 'Irit, dan bengkel mana saja bisa memperbaikinya.' },
    { model: 'motor-matic-ramping', nama: 'Motor matic', harga: 2500, warna: '#e9e7e0', kata: 'Tinggal gas dan rem. Paling enak buat narik.' },
    { model: 'motor-trail', nama: 'Motor trail', harga: 3200, warna: '#2f7d5b', kata: 'Tinggi, jadi lubang di jalan tidak terasa.' },
    { model: 'motor-sport', nama: 'Motor sport', harga: 4800, warna: '#1762a8', kata: 'Paling kencang di sini. Pemilik lamanya menjual karena dimarahi ibunya.' },
  ],
  mobil: [
    { model: 'mobil-listrik-mini', nama: 'Mobil mungil', harga: 6500, warna: '#cfe3ea', kata: 'Kecil, jadi gampang masuk jalan sempit.' },
    { model: 'mobil-lcgc', nama: 'Mobil kota', harga: 8000, warna: '#b3161c', kata: 'Mobil pertama kebanyakan orang. Kursinya cukup buat sekeluarga.' },
    { model: 'mobil-keluarga', nama: 'Mobil keluarga', harga: 10000, warna: '#4a4f57', kata: 'Muat banyak. Waktu mudik, tetangga juga ikut.' },
    { model: 'mobil-kabin-ganda', nama: 'Mobil bak kabin ganda', harga: 14000, warna: '#23262d', kata: 'Tinggi dan kuat. Bak belakangnya bisa membawa apa saja.' },
  ],
};
/** Tempat membelinya. di: titik di peta; keluar: tempat kendaraan yang baru dibeli menunggu, [x, z, arah]. */
export const PENJUAL_KENDARAAN = {
  sepeda: { nama: 'Toko Sepeda Maju Jaya', di: [1.75, 12.2], siapa: 'penjualsepeda', ikon: 'O', jam: [8, 20], keluar: [4.4, 13.6, Math.PI] },
  motor: { nama: 'Showroom Motor Bekas', di: [86.65, 12.2], siapa: 'penjualmotor', ikon: 'D', jam: [8, 20], keluar: [89.2, 13.6, Math.PI] },
  mobil: { nama: 'Rental mobil', di: [50, 4.2], siapa: 'rental', jam: [0, 24], keluar: [53, -2.6, 0] },
};
/** Bagian harga yang kembali waktu dijual, sisa cicilan motor ojol kalau dilunasi, dan jam aplikasi narik berhenti. */
export const MILIK = { sisa: .6, lunas: 1200, tutup: 22, dekat: 22 };
/** Motor yang dicicil waktu jadi pengemudi ojol. */
const CICILAN = { model: 'motor-bebek-harian', warna: '#3c5878' };
export const PANGKALAN_MOTOR = [-6.3, 6.1, Math.PI / 2];

export const milikAwal = () => ({ sepeda: null, motor: null, mobil: null });
export const barangnya = (g, jenis) => { const m = g.s.milik[jenis]; return m && KENDARAAN[jenis].find((k) => k.model === m.model); };
export const punyaKendaraan = (g) => Object.values(g.s.milik).some(Boolean);
const umum = (g, jenis) => g.dispatchEvent(new Event(jenis));
const isi = (jenis, model, warna, [x, z, h], bensin) => ({ jenis, model, warna, x, z, h, bensin });
export const hargaJual = (g, jenis) => Math.round(barangnya(g, jenis).harga * MILIK.sisa / 10) * 10;
/** Kendaraan lamanya harus ada di toko waktu dijual atau ditukar. */
const dibawa = (g, jenis) => { const m = g.s.milik[jenis], [x, z] = PENJUAL_KENDARAAN[jenis].di; return Math.hypot(m.x - x, m.z - z) < MILIK.dekat; };
const takBisaLepas = (g, jenis) => { const s = g.s, m = s.milik[jenis]; return m.cicil ? 'Cicilannya belum lunas' : s.narikSendiri === jenis ? 'Matikan dulu aplikasi nariknya' : !dibawa(g, jenis) && `Bawa ${jenis} lamamu ke sini`; };

/** Beli, atau tukar tambah kalau sudah punya yang sejenis. */
export function beli(g, jenis, k) {
  const s = g.s, tukar = s.milik[jenis] ? hargaJual(g, jenis) : 0, n = k.harga - tukar; if (n > 0) g.bayar(n, `Beli ${k.nama.toLowerCase()}`); else if (n < 0) g.dapat(-n, `Tukar ${jenis}`);
  s.milik[jenis] = isi(jenis, k.model, k.warna, PENJUAL_KENDARAAN[jenis].keluar, jenis === 'sepeda' ? 100 : 60); umum(g, 'milik');
}
export function jual(g, jenis) { const n = hargaJual(g, jenis); g.s.milik[jenis] = null; g.dapat(n, `Jual ${jenis}`); umum(g, 'milik'); return n; }

/** Motor cicilan diserahkan waktu pemain memilih jadi ojol. Yang sudah punya motor memakai motornya sendiri, tanpa cicilan. */
export function motorCicilan(g) {
  const s = g.s; if (s.milik.motor) { s.cerita.tanpaCicilan = true; return false; }
  s.milik.motor = { ...isi('motor', CICILAN.model, CICILAN.warna, PANGKALAN_MOTOR, 60), cicil: true }; umum(g, 'milik'); return true;
}
/** Simpanan lama: motor cicilannya dulu dipinjam lagi dari Mas Yanto tiap hari. Sekarang jadi milik pemain. */
export function pindahCicilan(s) {
  if (s.cerita.kerja !== 'ojol' || s.milik.motor || s.cerita.tanpaCicilan) return; const dipakai = s.motor.ada && !s.motor.misi;
  s.milik.motor = { ...isi('motor', CICILAN.model, CICILAN.warna, dipakai ? [s.motor.x, s.motor.z, s.motor.h] : PANGKALAN_MOTOR, dipakai ? s.bensin : 60), cicil: true };
  if (dipakai) { s.motor.ada = false; if (s.sewaan) return; s.narikSendiri = 'motor'; }
}
/** Masih ada cicilan mingguan. */
export const masihCicil = (s) => s.cerita.kerja === 'ojol' && !s.cerita.tanpaCicilan;
export function lunasi(g) { g.bayar(MILIK.lunas, 'Lunasi cicilan motor'); g.s.milik.motor.cicil = false; g.s.cerita.tanpaCicilan = true; g.kabar('Motornya sekarang lunas. Tidak ada cicilan lagi.', 'baik'); }

/** Pagi hari: kendaraan yang ditinggal di tengah jalan sudah dipinggirkan warga ke tepi yang terdekat, supaya jalannya tidak macet. */
export function pinggirkan(g) {
  for (const m of Object.values(g.s.milik)) if (m && jalanDi(m.x, m.z)) {
    const arah = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => { let d = 0; while (d < 14 && jalanDi(m.x + a * d, m.z + b * d)) d += .25; return [d, a, b]; }).sort((p, q) => p[0] - q[0])[0], [d, a, b] = arah; if (d >= 14) continue;
    const n = d + (m.jenis === 'mobil' ? .2 : .6); m.x += a * n; m.z += b * n; m.h = a ? (Math.cos(m.h) >= 0 ? 0 : Math.PI) : Math.sin(m.h) >= 0 ? Math.PI / 2 : -Math.PI / 2; g.kabar(`${m.jenis[0].toUpperCase()}${m.jenis.slice(1)}mu dipinggirkan warga supaya tidak menghalangi jalan.`);
  }
}

// ---- narik dengan kendaraan sendiri ----
const KERJA = { motor: 'ojek', mobil: 'taksi' };
export const kerjaMilik = (s) => (s.narikSendiri && s.milik[s.narikSendiri] ? KERJA[s.narikSendiri] : null);
export function takBisaNarik(g, jenis) {
  const s = g.s, m = s.milik[jenis];
  return s.buron ? 'Fotomu ada di grup pengemudi' : s.motor.ada ? 'Kembalikan dulu motor Mas Yanto' : s.sewaan ? 'Kembalikan dulu yang kamu sewa' : s.antar ? 'Masih ada antaran jalan kaki' : g.jam() >= MILIK.tutup - 1 ? 'Sudah malam, tidak ada pesanan' : m.bensin <= 0 ? 'Bensinnya habis' : !g.adaPesanan(KERJA[jenis]) && 'Pesanan hari ini habis';
}
export function mulaiNarik(g, jenis) { const s = g.s; s.narikSendiri = jenis; s.ojekBuka = s.menit + g.jedaOjek(); umum(g, 'milik'); g.kabar('Aplikasinya menyala. Naiki kendaraanmu dan tunggu pesanan.', 'baik'); }
export function hentiNarik(g) { const s = g.s; s.narikSendiri = null; if (s.ojek) { s.ojek = null; umum(g, 'ojek'); } umum(g, 'milik'); }
/** Aplikasinya mati sendiri kalau pesanannya habis atau sudah larut. */
export function cekNarik(g) { const s = g.s, k = kerjaMilik(s); if (!k || s.ojek || g.adaPesanan(k) && g.jam() < MILIK.tutup) return; hentiNarik(g); g.kabar(g.jam() < MILIK.tutup ? 'Pesanan hari ini habis. Aplikasinya kamu matikan.' : 'Sudah malam. Aplikasinya kamu matikan.'); }

// ---- percakapan ----
/** Motor atau mobil pertama: adegannya diputar sesudah percakapannya, lalu akibatnya disebut. */
export function denganJenjang(g, node) { const p = punyaSendiri(g); return p ? { ...node, sesudah: p.sesudah, sesudahBaris: node.baris.length, baris: [...node.baris, ...p.baris] } : node; }
const SAPA = { penjualsepeda: 'Cari sepeda? Semuanya bekas, tapi rantainya baru.', penjualmotor: 'Silakan dilihat. Semua surat motornya lengkap. Bayarnya tunai, ya.', rental: 'Ada empat mobil yang mau saya jual. Bayarnya tunai.' };
export function tokoKendaraan(g, jenis) {
  const s = g.s, P = PENJUAL_KENDARAAN[jenis], m = s.milik[jenis], kata = P.siapa, j = g.jam();
  if (j < P.jam[0] || j >= P.jam[1]) return { baris: [layar(`${P.nama} sedang tutup. Bukanya jam ${String(P.jam[0]).padStart(2, '0')}.00 sampai ${P.jam[1]}.00.`)] };
  if (s.buron) return { baris: [[kata, 'Maaf, saya tidak mau urusan sama polisi.']] };
  const lama = m && takBisaLepas(g, jenis), pulang = m ? hargaJual(g, jenis) : 0;
  return { baris: [[kata, m ? `${barangnya(g, jenis).nama}mu bagaimana, masih enak dipakai? Bisa tukar tambah. Punyamu saya hargai ${rp(pulang)}.` : SAPA[kata]]], pilihan: [
    ...KENDARAAN[jenis].filter((k) => k.model !== m?.model).map((k) => { const n = k.harga - pulang; return { t: m ? `Tukar dengan ${k.nama.toLowerCase()}` : k.nama, harga: n > 0 ? n : undefined, kunci: lama, aksi: () => ({ baris: [[kata, k.kata]], pilihan: [
      { t: n > 0 ? `Beli, ${rp(n)}` : `Tukar, kamu terima ${rp(-n)}`, kunci: n > s.uang && 'Bayarnya harus tunai', aksi: () => { beli(g, jenis, k); return denganJenjang(g, { baris: [[kata, jenis === 'sepeda' ? 'Ini kuncinya. Sepedanya sudah saya taruh di depan.' : 'Ini kunci dan suratnya. Kendaraannya sudah ada di depan.'], layar(jenis === 'sepeda' ? 'Sepeda ini milikmu. Besok pun tetap ada di tempat kamu parkir.' : 'Kendaraan ini milikmu. Besok pun tetap ada di tempat kamu parkir. Buka Kendaraan di ponsel kalau mau narik.')] }); } }, { t: 'Lihat yang lain', aksi: () => tokoKendaraan(g, jenis) }, { t: 'Tidak jadi' }] }) }; }),
    m?.cicil && { t: 'Lunasi cicilan motormu', harga: MILIK.lunas, kunci: s.uang < MILIK.lunas && 'Bayarnya harus tunai', aksi: () => { lunasi(g); return { baris: [[kata, 'Saya uruskan ke tempat cicilannya. Mulai minggu ini tidak ada tagihan lagi.']] }; } },
    m && { t: `Jual ${jenis}mu, ${rp(pulang)}`, kunci: lama, aksi: () => ({ baris: [[kata, `Yakin? Saya bayar ${rp(pulang)}.`]], pilihan: [{ t: 'Jual', aksi: () => { jual(g, jenis); return { baris: [[kata, 'Ini uangnya. Kalau berubah pikiran, harganya sudah lain.']] }; } }, { t: 'Tidak jadi' }] }) },
    { t: 'Tidak dulu' }].filter(Boolean) };
}
/** Pilihan di percakapan Mas Yanto. */
export const narikMotorSendiri = (g) => !!g.s.milik.motor && !g.s.narikSendiri && { t: 'Narik pakai motor sendiri', kunci: takBisaNarik(g, 'motor'), aksi: () => ({ baris: [['yanto', 'Nah, enak kalau motornya punya sendiri. Tidak usah bayar sewa ke saya.']], selesai: () => mulaiNarik(g, 'motor') }) };
