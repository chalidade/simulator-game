import { ATUR, rp } from './data.js';
import { GEDUNG, titikGedung } from './gedung-data.js';
import { warungTutup } from './nasib-warga.js';
import { TEMPAT, rute } from './peta.js';

// Penjual makanan dan bensin eceran di pinggir jalan, dan kurir yang bisa dititipi dari mana saja.
// Tidak tahu apa-apa soal tampilan; bentuk mejanya ada di meja-jalan.js.

const layar = (t) => ['layar', t], T = Math.PI / 2;

/** Yang dijual. tenaga: seperti makan di warung; porsi: dihitung sebagai makan; menit: lama makannya; bawa: masuk tas, dimakan nanti. */
const MENU = {
  bakso: { siapa: 'bakso', nama: 'Bakso', jam: [10, 22], sapa: ['Baksonya baru matang, Mas. Masih panas.', 'Kuahnya boleh nambah, gratis.'], isi: [
    { t: 'Bakso campur', harga: 15, tenaga: 36, porsi: 1, menit: 15, kata: 'Pedas sekali! Tapi enak, dan perutmu kenyang.' },
    { t: 'Kuah dan mi saja', harga: 8, tenaga: 18, menit: 10, kata: 'Mangkuknya sama besar. Dari jauh kelihatan seperti bakso.' }] },
  es: { siapa: 'es', nama: 'Es keliling', jam: [8, 18.5], sapa: ['Es dingin, Mas! Harganya belum naik.', 'Mau yang merah apa yang hijau, Mas?'], isi: [
    { t: 'Es campur', harga: 8, tenaga: 16, menit: 8, kata: 'Dingin sekali sampai kepalamu ngilu. Badanmu jadi segar.' },
    { t: 'Es lilin', harga: 3, tenaga: 7, menit: 3, kata: 'Habis sebelum kamu sempat memikirkan harganya.' }] },
  risol: { siapa: 'risol', nama: 'Risol dan gorengan', jam: [6, 20], sapa: ['Risolnya baru digoreng, Mas. Masih panas.', 'Isinya ada, Mas. Digigit yang dalam.'], isi: [
    { t: 'Dua risol, makan di sini', harga: 6, tenaga: 15, menit: 5, kata: 'Isinya banyak. Enak.' },
    { t: 'Gorengan sekantong, dibawa', harga: 8, bawa: 'gorengan', kata: 'Plastiknya langsung bening kena minyak. Tahan sampai malam.' }] },
  warkop: { siapa: 'warkop', nama: 'Warung kopi', jam: [0, 24], sapa: ['Duduk dulu, Mas. Kopinya sebentar lagi jadi.', 'Saya buka sampai malam, Mas.'], isi: [
    { t: 'Mi rebus telur', harga: 12, tenaga: 30, porsi: 1, menit: 15, kata: 'Telurnya setengah matang. Enak dan mengenyangkan.' },
    { t: 'Kopi hitam', harga: 5, tenaga: 14, menit: 8, kata: 'Kopinya pahit dan hangat. Kantukmu hilang.' },
    { t: 'Gorengan sekantong, dibawa', harga: 8, bawa: 'gorengan', kata: 'Cabainya dihitungkan satu per satu.' }] },
  nasgor: { siapa: 'nasgor', nama: 'Nasi goreng', jam: [16, 24], sapa: ['Yang jualan di dekat gang itu sepupu saya, Mas.', 'Pedas, sedang, apa jujur?'], isi: [
    { t: 'Nasi goreng', harga: 15, tenaga: 38, porsi: 1, menit: 18, kata: 'Enak. Tapi bajumu jadi bau asap.' },
    { t: 'Nasi goreng, dibungkus', harga: 15, bawa: 'nasi', kata: 'Karetnya dua, tandanya pedas, sesuai pesananmu.' }] },
  meja: { siapa: 'warkop', nama: 'Meja jajan', jam: [6, 23], sapa: ['Ada mi gelas, teh botol, sama kerupuk, Mas.', 'Air panasnya baru mendidih, Mas.'], isi: [
    { t: 'Mi gelas dan teh', harga: 10, tenaga: 24, porsi: 1, menit: 10, kata: 'Ditunggu tiga menit, habis dalam dua.' },
    { t: 'Teh botol dingin', harga: 5, tenaga: 11, menit: 3, kata: 'Hausmu hilang. Botolnya dikembalikan ke penjualnya.' },
    { t: 'Roti cokelat, dibawa', harga: 6, bawa: 'roti', kata: 'Hampir kedaluwarsa, tapi masih aman diminum.' }] },
  lele: { siapa: 'lele', nama: 'Pecel lele', jam: [16, 24], sapa: ['Lelenya baru digoreng, Mas. Sambalnya ambil sendiri.', 'Pakai nasi, Mas? Lalapannya gratis.'], isi: [
    { t: 'Pecel lele dan nasi', harga: 18, tenaga: 42, porsi: 1, menit: 18, kata: 'Lelenya garing dan sambalnya pedas. Kamu kenyang.' },
    { t: 'Tahu tempe dan nasi', harga: 10, tenaga: 28, porsi: 1, menit: 15, kata: 'Sambalnya sama dengan yang pakai lele. Lumayan mengenyangkan.' }] },
  sate: { siapa: 'sate', nama: 'Sate Madura', jam: [15, 23.5], sapa: ['Sate ayam, Mas? Sepuluh tusuk pakai lontong.', 'Asapnya memang ke arah pembeli, Mas. Biar lapar.'], isi: [
    { t: 'Sate ayam dan lontong', harga: 20, tenaga: 44, porsi: 1, menit: 18, kata: 'Bumbu kacangnya banyak. Enak sekali.' },
    { t: 'Lontong bumbu kacang', harga: 7, tenaga: 18, menit: 8, kata: 'Tidak ada satenya, tapi bumbunya sama.' }] },
  angkringan: { siapa: 'warkop', nama: 'Angkringan', jam: [16, 24], sapa: ['Monggo, Mas. Nasi bungkusnya masih banyak.', 'Duduk dulu, Mas. Tehnya saya buatkan.'], isi: [
    { t: 'Dua nasi bungkus kecil', harga: 8, tenaga: 24, porsi: 1, menit: 12, kata: 'Porsinya kecil. Dua bungkus baru terasa.' },
    { t: 'Teh hangat', harga: 4, tenaga: 11, menit: 8, kata: 'Tehnya manis dan hangat.' }] },
};
const ASET = { 'tenda-pecel-lele': 'lele', 'gerobak-sate-madura': 'sate', 'angkringan-jogja': 'angkringan', 'warkop-kayu': 'warkop', 'warung-kelontong': 'meja', 'warung-madura': 'meja', 'gerobak-gorengan': 'risol', 'gerobak-bakso-mie': 'bakso', 'gerobak-bakso': 'bakso', 'gerobak-es': 'es', 'booth-risol': 'risol', 'kios-kopi': 'warkop', 'gerobak-nasi-goreng': 'nasgor' };
const NAMA = { 'warung-kelontong': { nama: 'Warung kelontong', jam: [6, 22] }, 'warung-madura': { nama: 'Warung Madura', jam: [0, 24] }, 'gerobak-gorengan': { nama: 'Gorengan' } };
const NASGOR_GANG = [16.4, 14.4];      // yang ini punya percakapannya sendiri di keseharian.js

/** Meja kecil di trotoar: [x, z, arah hadap]. */
export const MEJA_JAJAN = [[108, -114.6, 0], [-118, -59.2, 0], [92, -59.2, 0]];
/** Bensin botolan. Disebar supaya dari titik mana pun di jalan jaraknya tidak sampai seratus meter. */
export const MEJA_BENSIN = [[22, 1.35, 0], [-135.8, -64, -T], [-16, -114.6, 0], [84, -52.8, Math.PI], [135.8, -14, T], [-38, 80.8, 0], [64.2, 50, -T], [135.4, 60, T], [-64.2, -80, T], [92, -114.6, 0], [-135.8, 52, -T]];
const depan = (x, z, h, d) => [x + Math.sin(h) * d, z + Math.cos(h) * d];

/** Tempat pemain bisa membeli: { id, jenis, nama, di, penjual: [x, z, arah], jam }. */
export const PENJUAL = [
  ...[...GEDUNG].sort((a, b) => !!a.teduh - !!b.teduh).filter((g) => ASET[g.nama] && !(g.x === NASGOR_GANG[0] && g.z === NASGOR_GANG[1])).map((g) => ({ ...MENU[ASET[g.nama]], jenis: ASET[g.nama], ...NAMA[g.nama], di: depan(g.x, g.z, g.putar, { 'tenda-pecel-lele': 2.3, 'warkop-kayu': 2.1, 'warung-kelontong': 2.7, 'warung-madura': 2.7 }[g.nama] ?? 1.7), penjual: [...depan(g.x, g.z, g.putar, { 'kios-kopi': .2, 'booth-risol': -.35, 'tenda-pecel-lele': -.3, 'warkop-kayu': .1, 'warung-kelontong': -.2, 'warung-madura': .3, 'angkringan-jogja': -.65 }[g.nama] ?? -.8), g.putar] })),
  ...MEJA_JAJAN.map(([x, z, h]) => ({ ...MENU.meja, jenis: 'meja', di: depan(x, z, h, .9), penjual: [...depan(x, z, h + T, 1.05), h] })),
].map((p, id) => ({ id, ...p }));
export const ECERAN = MEJA_BENSIN.map(([x, z, h], id) => ({ id, nama: 'Bensin eceran', di: depan(x, z, h, 1), penjual: [...depan(x, z, h + T, 1.05), h] }));
/** Yang bekerja di tempat jasa: tukang cukur, tukang kunci, tambal ban, dan cuci motor. Letaknya di denah aset. */
export const TUKANG = [['barbershop', -.3, -.2, [9, 21]], ['kios-duplikat-kunci', .75, .3, [8, 20]], ['tambal-ban-pohon', -.25, 1, [6, 22]], ['cuci-motor-steam', -.5, 1, [8, 18]], ['pangkas-rambut-pohon', -.2, -.4, [8, 17]]].map(([nama, a, v, jam]) => ({ jam: [jam], di: [[...titikGedung(nama, a, v), GEDUNG.find((g) => g.nama === nama).putar, 8]] }));
/** Penjualnya berdiri di sini, dalam bentuk yang dipakai BERDIAM di ramai.js. */
export const BAKUL = [...TUKANG, ...PENJUAL.map((p) => ({ jam: [p.jam], di: [[...p.penjual, 8]] })), ...ECERAN.map((p) => ({ jam: [[0, 24]], di: [[...p.penjual, 8]] }))];

const buka = (jam, [a, b]) => jam >= a && jam < b;
/** Semua tempat makan yang sedang buka, termasuk yang punya percakapan sendiri. */
export function tempatMakan(g) {
  const j = g.jam(), l = PENJUAL.filter((p) => buka(j, p.jam)).map((p) => ({ nama: p.nama, di: p.di }));
  if (!warungTutup(g)) l.push({ nama: 'Warung Bu Tini', di: [2.6, -3.3] }); if (buka(j, [6, 22])) l.push({ nama: TEMPAT.warteg.nama, di: TEMPAT.warteg.di }); if (buka(j, [8, 23])) l.push({ nama: TEMPAT.kafe.nama, di: TEMPAT.kafe.di });
  if (buka(j, [18, 24])) l.push({ nama: 'Nasi goreng', di: [NASGOR_GANG[0], NASGOR_GANG[1] - .9] }); return l;
}
export const tempatBensin = () => [{ nama: 'SPBU', di: TEMPAT.spbu.di }, ...ECERAN];
/** Yang paling dekat lewat jalan, bukan garis lurus: { nama, di, jauh } atau null. */
export function terdekatDari(di, daftar) { let t = null; for (const p of daftar) { if (t && Math.hypot(p.di[0] - di[0], p.di[1] - di[1]) >= t.jauh) continue; const jauh = rute(di, p.di).panjang; if (!t || jauh < t.jauh) t = { ...p, jauh }; } return t; }

/** Percakapan di gerobak, kios, atau meja jajan. */
export function jajan(g, p) {
  const s = g.s, kunci = `jajan${p.id}`, n = s.tanda[kunci] ?? 0; if (!buka(g.jam(), p.jam)) return { baris: [layar(p.jenis === 'bakso' ? 'Di gerobak ada kertas: “Salat dulu, 10 menit.” Tunggu sebentar.' : `Tutup. Bukanya jam ${String(p.jam[0]).padStart(2, '0')}.00, kalau penjualnya bangun.`)] };
  const murah = Math.min(...p.isi.map((m) => m.harga));
  return { baris: [[p.siapa, p.sapa[n % p.sapa.length]]], selesai: () => { s.tanda[kunci] = n + 1; }, pilihan: [
    ...p.isi.map((m) => ({ t: m.t, harga: m.harga, pokok: true, kunci: m.bawa && s.koper.length >= 12 && 'Tasmu penuh', aksi: () => {
      g.bayar(m.harga, p.nama, 'pokok'); if (m.bawa) { g.ambil(m.bawa); return { baris: [layar(`${m.kata} Makannya dari Tas.`)] }; }
      g.lewat(m.menit); g.makan(m.tenaga, m.porsi ?? 0); return { baris: [layar(m.kata)] };
    } })),
    // yang benar-benar tidak punya apa-apa tetap bisa berdiri lagi, sekali di tiap penjual
    !g.mampu(murah, 'pokok') && !s.tanda[`air${p.id}`] && { t: 'Minta air putih saja', aksi: () => { s.tanda[`air${p.id}`] = true; g.lewat(5); g.makan(8); return { baris: [[p.siapa, 'Air putih mah gratis. (menambahkan satu gorengan tanpa bilang)']] }; } },
    { t: 'Tidak jadi' }] };
}

// ---- bensin eceran ----
const E = ATUR.eceran;
/** dekat: kendaraannya ada di sini, jadi bisa langsung dituang. */
export function eceran(g, dekat) {
  const s = g.s, t = g.tangkiKu(), tuang = dekat && t, punya = g.punya('botol');
  if (tuang && t.bensin > 95) return { baris: [['eceran', 'Penuh ini, Mas. Mau ditaruh di mana, saku?']] };
  return { baris: [['eceran', tuang && t.bensin <= 0 ? 'Didorong dari mana? (sudah memegang corong) Capek, ya, Mas?' : 'Seliter, Mas? Lebih mahal dari SPBU. Tapi SPBU-nya tidak ada di sini, kan?']], pilihan: [
    tuang && { t: 'Isi sebotol', harga: E.harga, pokok: true, aksi: () => { g.beliEceran(); return { baris: [layar('Bensin eceran dalam botol. Harganya sedikit lebih mahal dari SPBU.')] }; } },
    tuang && t.bensin < 55 && { t: 'Isi dua botol', harga: E.harga * 2, pokok: true, aksi: () => { g.beliEceran(2); return { baris: [['eceran', 'Dua botol. (menunduk sedikit) Jarang, ini.']] }; } },
    !tuang && { t: 'Beli sebotol, dibawa ke kendaraan', harga: E.harga, pokok: true, kunci: punya ? 'Kamu sudah bawa sebotol' : s.koper.length >= 12 && 'Tasmu penuh', aksi: () => { g.beliBotol(); return { baris: [['eceran', 'Botolnya nanti kembalikan. Jangan sambil merokok.'], layar('Tuang waktu kamu berdiri di dekat kendaraannya.')] }; } },
    tuang && !g.mampu(E.harga, 'pokok') && { t: 'Minta sedikit dulu, bayar nanti', aksi: () => { g.ngutangBensin('Bensin, penjual eceran'); return { baris: [['eceran', 'Setengah botol saja, ya. Jangan lupa dibayar.']] }; } },
    { t: 'Nanti dulu' }] };
}

// ---- titip kurir: dipesan lewat ponsel, dibayar waktu sampai ----
export const TITIPAN = {
  nasi: { nama: 'Nasi bungkus', ket: 'langsung makan, tenaga penuh lagi separuh', harga: 15, ongkir: ATUR.titip.ongkir, tenaga: 38, porsi: 1 },
  roti: { nama: 'Roti dan teh', ket: 'pengganjal', harga: 8, ongkir: ATUR.titip.ongkir, tenaga: 20 },
  bensin: { nama: 'Bensin sebotol', ket: 'dituang kurirnya', harga: E.harga, ongkir: ATUR.titip.ongkirBensin, bensin: true },
};
/** Alasan tidak bisa menitip, atau false. */
export function takBisaTitip(g, id) {
  const s = g.s, i = TITIPAN[id]; return s.buron ? 'Akunmu dibekukan' : s.titip ? 'Kurirnya masih di jalan' : i.bensin && !g.tangkiKu() ? 'Tidak ada kendaraan yang perlu diisi' : i.bensin && g.tangkiKu().bensin > 60 ? 'Bensinmu masih banyak' : !g.mampu(i.harga + i.ongkir, 'pokok') && 'Uangmu kurang';
}
/** Menit yang dibutuhkan kurirnya dari mulut gang ke pemain. */
export const lamaTitip = (di) => Math.round(ATUR.titip.dasar + rute(TEMPAT.gang.di, di).panjang / 100 * ATUR.titip.per100m);
/** Bertemu kurirnya. dekat: kendaraannya ada di sebelah. */
export function kurir(g, dekat) {
  const i = TITIPAN[g.s.titip.id], total = i.harga + i.ongkir;
  if (i.bensin && !g.tangkiKu()) return { baris: [['kurir', 'Bensinnya buat apa, Mas? Kendaraannya mana?']], pilihan: [{ t: 'Maaf, ganti ongkosnya saja', harga: i.ongkir, pokok: true, aksi: () => { g.selesaiTitip(i.ongkir); return { baris: [['kurir', 'Ya sudah, Mas. Bensinnya saya bawa pulang.']] }; } }] };
  if (i.bensin && !dekat) return { baris: [['kurir', 'Kendaraannya bawa ke sini, Mas. Selang saya pendek.']] };
  return { baris: [['kurir', `Titipan ${i.nama.toLowerCase()}. ${rp(i.harga)}, ongkirnya ${rp(i.ongkir)}. Aplikasinya bilang saya sudah sampai dari tadi.`]], pilihan: [
    { t: 'Terima dan bayar', harga: total, pokok: true, aksi: () => { g.terimaTitip(i); return { baris: [layar(i.bensin ? 'Dia menuang sebotol sampai tetes terakhir, lalu mengetuk botolnya dua kali.' : 'Kamu makan sambil berdiri di pinggir jalan. Tenagamu pulih lagi.'), ['kurir', 'Bintangnya lima, ya, Mas. Anak saya suka menghitungnya.']] }; } },
    !g.mampu(total, 'pokok') && { t: 'Uangku tidak cukup', aksi: () => { g.batalTitip(); return { baris: [['kurir', '(melihat titipannya) Ini jadi makan siang saya. Bukan salah Mas. Sedikit.']] }; } },
    { t: 'Sebentar' }] };
}
