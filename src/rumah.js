import { gantiBaju, cuciBaju, BAJU } from './baju.js';
import { ATUR, DIALOG, rp } from './data.js';
import { tidurAwal } from './tidur.js';
import { PERABOT } from './rumah-data.js';

// Tempat tinggal: dari bangku terminal sampai kontrakan petak. Sewanya mingguan, dan yang menunggak dua minggu menemukan kuncinya diganti.
/** di: pintu atau tempat tidurnya; hadap: muka bangunannya, 1 ke selatan; papan: [x, z, arah] tulisan di pinggir jalan; panjar: dibayar sekali di depan; pagi: tenaga waktu bangun. */
export const RUMAH = [
  { nama: 'Bangku terminal', sewa: 0, panjar: 0, di: [106.5, 79], pagi: 50, siapa: 'warga' },
  { nama: 'Kos Bu Ida', get sewa() { return ATUR.sewa; }, panjar: 0, di: [-3.6, -25.6], pagi: 80, siapa: 'ida' },
  { nama: 'Kos Bu Ratna', sewa: 275, panjar: 0, di: [67.5, 35.5], hadap: 1, papan: [64.4, 34.6, -1], pagi: 90, siapa: 'ratna', iklan: 'Ada jendelanya. Kamar mandinya cuma dipakai berdua.', guna: 'Tidurnya nyenyak: tenagamu lebih penuh, dan capek tidak menurunkan sehat.' },
  { nama: 'Kontrakan Haji Mamat', sewa: 400, panjar: 400, di: [131.6, -35], hadap: -1, papan: [136.7, -33.4, 1], pagi: 90, siapa: 'mamat', iklan: 'Tiga ruangan: depan, tengah, dan belakang. Ada dapur, ada teras buat gerobak.', guna: 'Bisa masak: sarapan sudah ada tiap pagi. Gerobakmu aman di teras.' },
  { nama: 'Rumahmu', sewa: 0, panjar: 0, di: [131.3, -15.7], hadap: 1, pagi: 90, siapa: 'mamat' },
];
export const rumahku = (g) => RUMAH[g.s.rumah.id];

/** Papan kamar kosong di depan kos dan kontrakan yang lebih baik. */
export function tanyaKamar(g, id) {
  const s = g.s, R = RUMAH[id], total = R.sewa + R.panjar, nunggak = s.utang.some(([k]) => /^Sewa/.test(k)) || s.sewa.status === 'jalan';
  return { baris: [[R.siapa, R.iklan], [R.siapa, `Seminggu ${rp(R.sewa)}.${R.panjar ? ` Panjarnya ${rp(R.panjar)}, kembali waktu pindah kalau temboknya masih warna yang sama.` : ''}`], ['layar', R.guna]], pilihan: [
    { t: 'Pindah ke sini', harga: total, kunci: s.buron ? 'Fotomu ada di grup mereka juga' : nunggak ? 'Lunasi dulu sewa yang lama' : s.rumah.id === 4 ? 'Kamu sudah punya rumah sendiri' : s.nama < 2 && 'Beliau sudah bertanya ke gang soal kamu', kegiatan: `pindah-${id}`, aksi: () => { g.pindahRumah(id); return { selesai: () => g.masuk(), baris: [[R.siapa, id === 2 ? 'Aturannya gampang: jangan berisik, dan bayar tepat waktu.' : 'Kuncinya dua. Satu buat kamu, satu buat saya. Buat jaga-jaga kalau kuncimu hilang.'], ['layar', 'Kamu memindahkan semua barangmu dalam satu kali jalan. Kopernya masih yang sama.']] }; } }, { t: 'Lihat-lihat saja' }] };
}
/** Perabot yang sudah dibeli untuk rumah sendiri. */
export const punya = (g, id) => g.s.rumah.id === 4 && !!g.s.rumah.milik?.perabot.includes(id);
/** Rumah yang dijual di sebelah kontrakan Haji Mamat. */
export function tanyaBeli(g) {
  const s = g.s, A = ATUR.rumah, nunggak = s.utang.some(([k]) => /^Sewa/.test(k)) || s.sewa.status === 'jalan', kunci = s.buron ? 'Fotomu ada di grup mereka juga' : nunggak ? 'Lunasi dulu sewa yang lama' : s.nama < A.nama && 'Haji Mamat belum percaya padamu. Naikkan nama baikmu dulu';
  const beli = (tunai) => ({ t: tunai ? 'Beli tunai' : `Cicil, uang muka ${rp(A.muka)}`, harga: tunai ? A.tunai : A.muka, kunci, kegiatan: 'pindah-4', aksi: () => { g.beliRumah(tunai); return { selesai: () => g.masuk(), baris: [['mamat', tunai ? 'Lunas. Ini suratnya, ini kuncinya. Sekarang saya tidak pegang kunci cadangannya.' : `Ini kuncinya. Cicilannya ${rp(A.cicil)} tiap minggu. Jangan sampai dua kali tidak bayar.`], ['layar', 'Ada kardus di dekat pintu. Dari situ kamu bisa membeli perabot satu per satu.']] }; } });
  return { baris: [['mamat', 'Rumah ini punya adik saya. Dia pindah ke Bekasi, jadi rumahnya dijual.'], ['layar', `Harganya ${rp(A.tunai)} kalau tunai. Kalau dicicil: uang muka ${rp(A.muka)}, lalu ${rp(A.cicil)} tiap minggu sampai ${rp(A.sisa)} lunas.`], ['layar', 'Kalau rumah ini milikmu, tidak ada sewa lagi. Cicilan yang belum lunas dibawa ke season berikutnya.']], pilihan: [beli(true), beli(false), { t: 'Lihat-lihat saja' }] };
}
/** Kardus di dekat pintu rumah sendiri: beli perabot, atau lunasi rumahnya. */
export function isiRumahku(g) {
  const s = g.s, M = s.rumah.milik, sisa = Object.entries(PERABOT).filter(([id]) => !M.perabot.includes(id));
  return { baris: [['layar', sisa.length ? 'Mau beli perabot apa? Barangnya langsung diantar dan dipasang.' : 'Semua perabot sudah ada. Rumahmu sudah lengkap.'], ...(M.sisa > 0 ? [['layar', `Cicilan rumahmu masih ${rp(M.sisa)}.`]] : [])], pilihan: [
    ...sisa.map(([id, P]) => ({ t: `${P.nama}. ${P.guna}`, harga: P.harga, kegiatan: null, aksi: () => { g.beliPerabot(id); return { baris: [['layar', `${P.nama} sudah dipasang. ${P.guna}.`]] }; } })),
    M.sisa > 0 && { t: 'Lunasi rumah sekarang', harga: M.sisa, kegiatan: null, aksi: () => { g.lunasiRumah(); return { baris: [['mamat', 'Lunas. Suratnya saya antar sekarang juga.'], ['layar', 'Rumah ini sekarang sepenuhnya milikmu.']] }; } }, { t: 'Nanti saja' }] };
}
/** Pulang ke tempat selain kamar kos yang lama. */
export function pulang(g) {
  const s = g.s, R = rumahku(g), j = g.jam(), jalanan = s.rumah.id === 0, ganti = { t: 'Ganti baju', aksi: () => gantiBaju(g) }, cuci = !jalanan && s.baju.kotor.length > 0 && cuciBaju(g);
  if (jalanan && s.rumah.dari) { const d = s.rumah.dari; return { baris: [[d, d === 'tini' ? 'Kamarnya saya sapu. Ayo, masuk.' : 'Kamarnya masih kosong. Tawaran abang juga masih.']], pilihan: [{ t: d === 'tini' ? 'Terima, dan ikut pulang ke gang' : 'Terima kamar Bang Rompal', aksi: () => { s.rumah.dari = null; return { baris: [d === 'tini' ? ['layar', 'Tidak ada yang bertanya kenapa. Cuma ditanya sudah makan atau belum.'] : ['layar', 'Pintunya tidak dikunci. Katanya di sini tidak ada yang berani mencuri.']], selesai: () => g.kamarDari(d) }; } }, { t: 'Belum, saya di sini dulu', aksi: () => { s.rumah.dari = null; return null; } }] }; }
  if (s.sewa.status === 'jalan' && j >= 19) { const k = g.sisaSewa(); return { baris: [[R.siapa, `${s.rumah.id === 4 ? 'Hari cicilan rumah' : 'Hari sewa'}. Kurang ${rp(k)}.`]], pilihan: [{ t: 'Bayar', harga: k, aksi: () => { g.bayarSewa(k); return { baris: [[R.siapa, 'Pas. Lampu terasnya boleh dinyalakan malam ini.']] }; } }, { t: 'Bilang belum ada', aksi: () => { g.gagalSewa(); return { baris: [[R.siapa, s.rumah.id === 4 ? 'Saya catat. Dua kali tidak bayar, rumahnya saya ambil lagi.' : 'Saya catat. Dua catatan, kuncinya ganti.']] }; } }, { t: 'Sebentar' }] }; }
  const isi = jalanan ? [
    { t: 'Mandi di toilet terminal', harga: 2, kunci: s.tanda.mandi && 'Hari ini sudah', aksi: () => { s.tanda.mandi = true; g.bayar(2, 'Toilet terminal'); g.lewat(15); g.istirahat(8); return { baris: [['layar', 'Dua ribu, tisu tidak termasuk. Badanmu segar lagi.']] }; } },
    { t: 'Kumpulkan botol bekas, dua jam', kunci: s.tanda.pulung ? 'Hari ini sudah' : s.tenaga < 15 && 'Badanmu tidak kuat', aksi: () => { s.tanda.pulung = true; g.lewat(120); g.lelah(14); const n = 25 + Math.floor(g.acak() * 21); g.dapat(n, 'Botol bekas'); return { baris: [['bocah', 'Bang, botol yang tutupnya biru lebih mahal. Pisahin saja.'], ['layar', `Dia mengajarimu tanpa ditanya. Timbangannya ${rp(n)}.`]] }; } },
    { t: 'Minta pada orang yang lewat, satu jam', kunci: s.tanda.minta ? 'Hari ini sudah' : j < 7 || j > 20 ? 'Belum ada orang' : false, aksi: () => { s.tanda.minta = true; g.lewat(60); const n = 25 + Math.floor(g.acak() * 21); g.dapat(n, 'Dari orang yang lewat'); g.namaBaik(-1); return { baris: [['layar', `Kebanyakan orang lewat begitu saja. Tiga orang memberimu uang. ${rp(n)}.`], ['layar', 'Satu di antaranya memberi roti, lalu duduk sebentar, dan bertanya namamu.']] }; } }] : [];
  if (j < 19) return { baris: [['layar', jalanan ? 'Bangku panjang di terminal. Kopermu jadi bantal, supaya tidak dicuri.' : s.rumah.id === 4 ? 'Rumahmu sendiri. Mau apa sekarang?' : `${R.nama}. Di sini pintunya menutup sampai rapat.`]], pilihan: [...isi, ganti, cuci, { t: 'Istirahat satu jam', aksi: () => { g.lewat(60); g.istirahat(jalanan ? 6 : punya(g, 'sofa') ? 26 : 14); return null; } }, tidurAwal(g), { t: 'Pergi lagi' }] };
  return { baris: [['layar', jalanan ? 'Lampu terminal tidak pernah mati. Kamu tidur menghadap kopermu.' : `Tidur sekarang? Hari ke-${s.hari} selesai.`]], pilihan: [{ t: 'Tidur', aksi: () => DIALOG.telepon(g) }, ...isi, ganti, cuci, { t: 'Nanti dulu' }] };
}
/** Pilihan di percakapan Bu Ida waktu kamu tinggal di tempat lain. */
export const kembaliKeIda = (g) => { const s = g.s; if (s.rumah.id === 4) return { baris: [['ida', 'Katanya kamu sudah beli rumah. Saya ikut bangga. Dulu datang cuma bawa satu koper.']] }; return { baris: [['ida', s.rumah.id ? 'Jarang yang sudah pindah masih mampir ke sini. Senang saya.' : 'Kamu kurusan. (melihat kopermu) Tidur di mana?']], pilihan: [
  { t: 'Sewa kamar lama', harga: ATUR.sewa, kunci: s.utang.some(([k]) => /^Sewa/.test(k)) ? 'Lunasi dulu yang kemarin' : s.musuh.ida && 'Bu Ida tidak lupa', aksi: () => { g.pindahRumah(1); return { baris: [['ida', 'Kasurnya masih yang itu. Belum ada yang menempati.']] }; } }, { t: 'Pamit' }] }; };
/** Jual barang sendiri ke Bang Udin, separuh harga. */
/** Barang selain baju yang dibeli Bang Udin: [nama, harga]. */
const BEKAS = { kipas: ['Kipas angin', 15], jamemas: ['Jam tangan emas', 280] };
export const jualBarang = (g) => {
  const s = g.s, isi = s.koper.filter((id) => BAJU[id]?.harga && !BAJU[id].sewa || BEKAS[id]), harga = (id) => BEKAS[id]?.[1] ?? Math.floor(BAJU[id].harga / 2); if (!isi.length) return false;
  return { t: 'Jual barangku', aksi: () => ({ baris: [['udin', 'Separuh harga. Namanya juga barang bekas.']], pilihan: [...isi.map((id) => ({ t: `${BEKAS[id]?.[0] ?? BAJU[id].nama}, ${rp(harga(id))}`, aksi: () => { g.buang(id); g.dapat(harga(id), 'Jual barang'); return { baris: [['udin', 'Kalau nanti mau dibeli lagi, harganya baru, ya.']] }; } })), { t: 'Tidak jadi' }] }) };
};
export function ingatRumah(g) {
  const R = g.s.rumah; return [R.usir === g.s.hari && (R.sita ? 'Rumahmu diambil lagi, karena cicilannya dua kali tidak dibayar.' : 'Kamu diusir, karena dua minggu tidak membayar sewa.'), R.id === 0 && 'Kamu tidur di bangku terminal, karena belum punya kamar.', R.id > 1 && R.sejak === g.s.hari && (R.id === 4 ? 'Kamu punya rumah sendiri. Ibu menangis waktu kamu telepon.' : 'Kamu pindah ke tempat baru. Ibu minta dikirimi fotonya.'), g.s.rumah.nunggak === 1 && (R.id === 4 ? 'Kamu belum membayar cicilan rumah. Sekali lagi tidak dibayar, rumahnya diambil.' : 'Kamu belum membayar sewa seminggu. Kalau minggu depan belum lunas juga, kamu diusir.')];
}
