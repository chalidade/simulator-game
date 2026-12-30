import { rp } from './data.js';
import { hargaJual, jual } from './milik.js';

// Beban di jalan baik: Ibu masuk rumah sakit karena kelelahan, tagihannya bertambah tiap malam, dan Sari mau berhenti sekolah.
// Di jalan ini Ibu tidak meninggal. Yang bertahan akhirnya dibantu warga. Semua angka dan kalimatnya boleh diubah di sini.
export const BEBAN = {
  mulai: 20, sampai: 24,                              // tanggal kabarnya bisa datang
  awal: { penuh: 950, separuh: 1100, belum: 1250 },     // tagihan pertama, menurut kiriman uang ke kampung di tanggal 19
  malam: 50, telat: [25, 500],                        // tambahan tiap malam; [tanggal, tambahan] kalau sampai saat itu belum lunas
  cicil: 300, jenguk: 300, sekolah: 150, sari: 150,   // sekolah: biaya Sari; sari: tagihan yang tertutup kalau Sari ikut bekerja
  tawaran: [24, 28], warga: 28, nama: 6, patungan: [400, 900],      // patungan: paling banyak, kalau nama baiknya kurang atau cukup
};
const B = BEBAN, layar = (t) => ['layar', t], surat = (g, dari, teks, jam) => g.s.kantor.surat.push({ dari, hari: g.s.hari + 1, jam, teks });
const KATA = {
  sakit: 'Nak, ini tetangga Ibumu di kampung. Tadi malam Ibumu jatuh di dapur. Kata dokter terlalu capek, dan batuknya sudah lama tidak diperiksa. Sekarang dirawat. Rumah sakitnya minta uang muka.',
  sari: 'Kak, aku mau berhenti sekolah saja. Aku bisa jaga toko. Uangnya buat Ibu. Jangan bilang Ibu, ya.',
  telat: 'Pagi. Ini dari rumah sakit. Pengobatan Ibu Anda perlu ditambah, jadi biayanya bertambah Rp500.000. Mohon segera dilunasi.',
  pulang: 'Nak, Ibu sudah boleh pulang. Kata dokter Ibu harus istirahat. Ibu bilang, istirahatnya nanti, kalau sudah ketemu kamu.',
};
/** Isi obrolan waktu menjenguk, berurutan. Yang terakhir dipakai terus. */
const JENGUK = [
  [['ibu', 'Ibu bilang tidak usah datang. (memegang tanganmu) Tapi Ibu senang kamu datang.'], ['ibu', 'Uangnya dari mana, Nak?'], ['kamu', 'Dari kerja, Bu.'], ['ibu', 'Ibu percaya. Dari dulu kamu tidak bisa bohong.']],
  [['ibu', 'Kamu datang lagi. Kerjaanmu tidak apa-apa ditinggal?'], ['kamu', 'Tidak apa-apa, Bu.'], ['ibu', 'Tadi Ibu sudah bisa jalan sampai jendela. Dari situ kelihatan sawah.'], layar('Kamu mengupas jeruk. Ibu makan dua potong, lalu menyuruhmu makan sisanya.')],
  [['ibu', '(tidur, tangannya tetap memegang tanganmu)'], layar('Kamu duduk di sebelahnya sampai jam besuk habis. Batuknya sudah jarang.'), ['ibu', '(membuka mata sebentar) Pulangnya hati-hati, Nak. Kabari Ibu kalau sudah sampai.']],
];
export const dirawat = (s) => s.beban?.tahap === 'rawat';
export const ibuSembuh = (s) => s.beban?.tahap === 'sembuh';
const sembuh = (g, tahap = 'sembuh') => { const b = g.s.beban; b.sisa = 0; b.tahap = tahap; b.lunas = g.s.hari; surat(g, 'ibu', KATA.pulang, 9); g.dekat('ibu', 2); };
const kurangi = (g, n) => { const b = g.s.beban; b.sisa = Math.max(0, b.sisa - n); if (!b.sisa) sembuh(g); };
const sisanya = (b) => (b.sisa ? layar(`Tagihannya tinggal ${rp(b.sisa)}. Selama belum lunas, tiap malam bertambah ${rp(B.malam)}.`) : layar('Tagihannya lunas. Besok Ibu boleh pulang.'));

/** Tiap malam, juga di hari yang dilewati. */
export function bebanMalam(g) {
  const s = g.s, b = s.beban;
  if (!b) { if (s.hari >= B.mulai && s.hari <= B.sampai && !s.gelap.tahap && !s.gelap.ibu && !s.buron) { s.beban = { tahap: 'rawat', hari: s.hari + 1, sisa: B.awal[s.cerita.q?.kampung] ?? B.awal.belum, total: 0, telat: false, sari: null, tawar: null }; s.beban.total = s.beban.sisa; surat(g, 'tetangga', KATA.sakit, 6); surat(g, 'sari', KATA.sari, 7); } return; }
  if (b.tahap !== 'rawat') return; if (s.gelap.ibu) { b.tahap = 'tutup'; return; }
  const naik = (n) => { b.sisa += n; b.total += n; }; naik(B.malam); if (!b.telat && s.hari >= B.telat[0]) { b.telat = true; naik(B.telat[1]); surat(g, 'petugas', KATA.telat, 7); }
  if (s.hari >= 30) { if (s.gelap.tahap) { g.utang(b.sisa, 'Cicilan rumah sakit'); sembuh(g, 'gelap'); } else patungan(g); }
}
/** Warga patungan. Yang nama baiknya kurang cuma dibantu sebagian, dan sisanya boleh dicicil ke rumah sakit. */
function patungan(g) { const b = g.s.beban, n = Math.min(b.sisa, B.patungan[+(g.s.nama >= B.nama)]), penuh = n >= b.sisa, sisa = b.sisa - n; b.warga = n; if (sisa) g.utang(sisa, 'Cicilan rumah sakit'); sembuh(g); return { n, sisa, penuh }; }

function dariWarga(g) {
  const { n, sisa, penuh } = patungan(g), s = g.s, ingat = [s.cerita.q?.banjir === 'bantu' && ['kakek', 'Waktu banjir kamu menggendong saya. Sekarang giliran saya.'], s.cerita.q?.slot === 'temani' && ['dodi', 'Ini uang yang biasanya gue pakai main slot. Pakai buat ibu lu.'], ['sum', 'Cuma sedikit. Tapi semua rumah ikut.']].filter(Boolean);
  return { adegan: 'kisah-beban-warga', baris: [['tini', 'Kamu pikir kami tidak tahu? Kamu kurusan, dan tiap hari menelepon rumah sakit.'], layar('Bu Tini menaruh kaleng beras di depanmu. Isinya uang receh dan uang kertas yang sudah lecek.'), ...ingat, penuh ? layar(`Jumlahnya ${rp(n)}. Cukup untuk melunasi semuanya.`) : layar(`Jumlahnya ${rp(n)}. Sisanya, ${rp(sisa)}, boleh kamu cicil ke rumah sakit.`)], pilihan: [
    { jalur: 'baik', t: 'Terima kasih. Saya tidak tahu harus bilang apa', aksi: () => ({ baris: [['tini', 'Tidak usah bilang apa-apa. Makan dulu.'], layar('Kamu menangis di warung, di depan semua orang. Tidak ada yang menertawakanmu.')] }) }] };
}
function suratSari(g) {
  const b = g.s.beban, jadi = (v) => { b.sari = v; }; return { baris: [['sari', 'Kakak sudah baca pesanku? Aku serius. Tokonya mau menerima aku mulai besok.'], ['sari', 'Aku tidak apa-apa tidak lulus. Yang penting Ibu sembuh.']], pilihan: [
    { jalur: 'baik', t: `Bayar sekolahnya ${rp(B.sekolah)}`, harga: B.sekolah, aksi: () => { g.bayar(B.sekolah, 'Sekolah Sari'); jadi('sekolah'); return { baris: [['kamu', 'Kamu sekolah. Urusan uang, biar Kakak.'], ['sari', '(lama diam) Kakak makan yang benar, ya.']] }; } },
    { jalur: 'baik', t: 'Kamu tetap sekolah. Kakak kerja lembur', aksi: () => { jadi('sekolah'); g.lelah(35); g.s.sehat = Math.max(1, g.s.sehat - 2); g.kabar('Sehatmu turun', 'buruk'); return { baris: [['sari', 'Kakak janji tidak sakit juga?'], ['kamu', 'Janji.'], layar('Malam itu kamu mengangkut barang di pasar sampai subuh. Punggungmu sakit, tapi sekolah Sari terbayar.')] }; } },
    { t: `Kerja saja dulu. Tagihannya berkurang ${rp(B.sari)}`, aksi: () => { jadi('kerja'); g.dekat('ibu', -1); kurangi(g, B.sari); return { baris: [['sari', 'Iya, Kak. Seragamnya aku simpan saja, siapa tahu nanti dipakai lagi.'], sisanya(b)] }; } }] };
}
function urusBiaya(g) {
  const s = g.s, b = s.beban, u = s.usaha, motor = s.milik.motor; if (s.hari >= B.warga && !s.gelap.tahap) return dariWarga(g); if (!b.sari) { const n = suratSari(g); if (b.lihat) return n; b.lihat = true; return { ...n, adegan: 'kisah-beban-kabar', baris: [layar(`Ibu di rumah sakit. Tagihannya ${rp(b.sisa)}, dan tiap malam bertambah ${rp(B.malam)}.`), ...n.baris] }; }
  const bayar = (n) => () => { g.bayar(n, 'Rumah sakit Ibu'); kurangi(g, n); return { baris: [layar('Uangnya terkirim ke rumah sakit.'), sisanya(b)] }; }; const p = [];
  if (s.uang >= b.sisa) p.push({ jalur: 'baik', t: `Lunasi semuanya, ${rp(b.sisa)}`, harga: b.sisa, aksi: bayar(b.sisa) }); if (b.sisa > B.cicil || s.uang < b.sisa) { const n = Math.min(B.cicil, b.sisa); p.push({ t: `Cicil ${rp(n)}`, harga: n, aksi: bayar(n) }); }
  if (motor && !motor.cicil && s.narikSendiri !== 'motor') p.push({ jalur: 'baik', t: `Jual motormu, dapat ${rp(hargaJual(g, 'motor'))}`, aksi: () => { const n = jual(g, 'motor'), k = Math.min(n, b.sisa); g.bayar(k, 'Rumah sakit Ibu'); kurangi(g, k); b.jual = 'motor'; return { baris: [layar('Pembelinya datang sore itu. Kamu menyerahkan kuncinya, dan melihat motormu dibawa pergi.'), sisanya(b)] }; } });
  if (u.jenis && g.nilaiUsahaku() > 0) p.push({ jalur: 'baik', t: `Jual usahamu, dapat ${rp(g.nilaiUsahaku())}`, aksi: () => { const n = g.nilaiUsahaku(); g.jualGerobak(); const k = Math.min(n, b.sisa); g.bayar(k, 'Rumah sakit Ibu'); kurangi(g, k); b.jual = 'usaha'; return { baris: [layar('Kamu menurunkan papan nama usahamu sendiri. Pelangganmu bertanya, besok buka atau tidak.'), ['kamu', 'Libur dulu.'], sisanya(b)] }; } });
  if (b.jenguk !== s.hari && g.jam() < 15) p.push({ jalur: 'baik', t: 'Naik bus, jenguk Ibu. Lima jam', aksi: () => { b.jenguk = s.hari; b.kali ??= 0; g.lewat(B.jenguk); g.dekat('ibu', 2); return { adegan: 'kisah-beban-jenguk', baris: JENGUK[Math.min(b.kali++, JENGUK.length - 1)] }; } });
  return { baris: [layar(`Ibu di rumah sakit. Tagihannya ${rp(b.sisa)}, dan tiap malam bertambah ${rp(B.malam)}.`), ...(b.telat ? [] : [layar(`Kalau sampai tanggal ${B.telat[0]} belum lunas, biayanya bertambah ${rp(B.telat[1])}.`)])], pilihan: [...p, { t: 'Nanti saja' }] };
}
function tawaran(g) {
  const s = g.s, b = s.beban, k = s.gelap; return { adegan: 'kisah-beban-tawaran', baris: [['rompal', 'Abang dengar ibu kamu dirawat. Berapa tagihannya?'], layar('Dia membuka tasnya. Isinya uang, lebih dari cukup.'), ['rompal', 'Malam ini juga lunas. Kamu tinggal bilang iya, dan besok mulai kerja sama Abang.']], pilihan: [
    { jalur: 'gelap', t: `Iya, Bang. Tagihan ${rp(b.sisa)} langsung lunas`, aksi: () => { b.tawar = 'terima'; sembuh(g, 'gelap'); k.tahap = 1; k.keluar = null; s.jejakKotor++; g.namaBaik(-3); return { baris: [layar('Sepuluh menit kemudian rumah sakit mengirim pesan. Tagihannya lunas.'), ['rompal', 'Ibu kamu sembuh. Sekarang kamu punya utang yang tidak bisa dibayar pakai uang.'], layar('Kamu sekarang jadi tukang tagih Bang Rompal. Temui dia di dekat ruko untuk mulai bekerja.')] }; } },
    { jalur: 'baik', t: 'Tidak, Bang. Saya cari sendiri', aksi: () => { b.tawar = 'tolak'; g.namaBaik(2); return { baris: [['rompal', 'Kamu keras kepala. Kalau ibu kamu kenapa-kenapa, ingat malam ini.'], layar('Tanganmu gemetar waktu dia pergi. Dari balik pintu, Bu Tini mendengar semuanya.')] }; } }] };
}
export function titikBeban(g) {
  const s = g.s, b = s.beban, j = g.jam(); if (!dirawat(s) || s.tamat || s.hari < b.hari) return []; const l = [];
  if (j >= 6 && j < 22) l.push({ id: 'beban', nama: s.hari >= B.warga && !s.gelap.tahap ? 'Bu Tini memanggilmu' : 'Biaya rumah sakit Ibu', di: [.5, -5.4], r: 1.7, siapa: 'tini', node: urusBiaya, wajib: s.hari >= B.warga || !b.lihat, tujuan: s.hari >= B.warga && !s.gelap.tahap ? 'Bu Tini dan warga menunggumu di dekat warung.' : `Ibu dirawat, tagihannya ${rp(b.sisa)}. Kirim uang di dekat warung Bu Tini, jam 06.00 sampai 22.00.` });
  if (!s.gelap.tahap && !b.tawar && !s.musuh.rompal && s.hari >= B.tawaran[0] && s.hari < B.tawaran[1] && j >= 10 && j < 21) l.push({ id: 'beban-tawaran', nama: 'Bang Rompal menunggumu', di: [1.1, 1.9], r: 2.2, siapa: 'rompal', node: tawaran, wajib: false, hadir: { rompal: [1.7, 2.6] }, tujuan: 'Bang Rompal tahu Ibu dirawat. Dia menunggu di mulut gang sampai jam 21.00.' });
  return l;
}
/** Untuk baris target di layar utama. */
export const targetBeban = (g) => { const b = g.s.beban; return dirawat(g.s) && g.s.hari >= b.hari ? { nama: 'Biaya rumah sakit Ibu', ket: `sisa ${rp(b.sisa)}, naik ${rp(B.malam)} tiap malam`, maju: b.total - b.sisa, dari: b.total, awas: true } : null; };
/** Penutup musim: Ibu dan Sari datang ke gang. */
export function akhirBeban(g) {
  const b = g.s.beban; if (!ibuSembuh(g.s) || g.s.gelap.tahap) return null;
  return [layar('Ada yang mengetuk pintumu. Kamu kira tukang tagih.'), ['ibu', 'Pintunya jangan dikunci, Nak. Ibu bawa sayur asem.'], ...(b.sari === 'sekolah' ? [['sari', 'Kak, aku naik kelas. Ini rapornya. Jangan nangis, dong.']] : [['sari', 'Kak, kata Ibu mulai bulan depan aku sekolah lagi.']]), ...(b.warga ? [layar('Bu Tini, Mbak Sum, dan Kakek Darmo ikut masuk. Kamarmu sempit sekali, dan baru kali ini terasa penuh.')] : [layar('Kalian bertiga makan di lantai kamarmu. Tidak ada yang bicara soal uang.')])];
}
export const bebanKoper = (g) => { const b = g.s.beban; return b && { tahap: b.tahap, sari: b.sari, warga: !!b.warga, dibayar: b.total - b.sisa }; };
