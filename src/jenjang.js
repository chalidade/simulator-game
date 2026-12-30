import { KANTOR } from './kantor-data.js';
import { lokasi } from './peta.js';
import { rp } from './data.js';

// Jenjang karier ojek: sewa motor, motor sendiri, Driver Andalan, narik mobil, lalu memilih kantor, modal usaha, atau jadi juragan motor.
// Disimpan di s.karier, dan tidak pernah dikosongkan waktu ganti hari. Tidak tahu apa-apa soal tampilan.

const layar = (t) => ['layar', t];
/** Uang dalam ribuan rupiah. setoran, gagal, dan keluar: tiga tingkat, dari yang ringan sampai yang berat. */
export const KARIER = {
  order: 10, ingat: 10, naik: 4.5, turun: 4.2,      // order: pesanan sebelum jadi Driver Andalan; ingat: bintang terakhir yang dirata-rata; turun: di bawah ini tandanya dicabut
  tarif: 1.2, jeda: .6, sehari: 2,                  // sehari: pesanan pelanggan tetap paling banyak dalam sehari, waktu naik motor
  modal: { uang: 800, kembali: 1000, bagian: .2, tenggat: 4 },
  armada: { harga: 900, cicil: 75, setoran: [40, 55, 80], gagal: [.06, .16, .34], keluar: [9, 4, 2], jeda: 2 },
};
export const karierAwal = () => ({ order: 0, taksi: 0, bintang: [], capai: {}, aktif: false, langganan: { ojek: 0, taksi: 0 }, harian: [0, 0], pilihan: null, modal: null, armada: null });
export const JENJANG = [
  { id: 'sewa', nama: 'Narik motor sewaan', cara: 'Pinjam motor Mas Yanto di pangkalan ojek, lalu antar satu pesanan.', hasil: 'Tiap malam sebagian uangmu habis untuk sewa motor.' },
  { id: 'motor', nama: 'Punya motor sendiri', cara: 'Beli di Showroom Motor Bekas, atau ambil cicilan ojol dari petugas di warung Bu Tini.', hasil: 'Tidak ada uang sewa lagi. Motornya milikmu.' },
  { id: 'andalan', nama: 'Driver Andalan', cara: `Selesaikan ${KARIER.order} pesanan, dengan rata-rata bintang paling sedikit 4,5.`, hasil: 'Ongkosmu naik 20 persen, pesanan lebih cepat datang, dan kamu punya pelanggan tetap.' },
  { id: 'mobil', nama: 'Narik mobil', cara: 'Sesudah jadi Driver Andalan, sewa atau beli mobil, lalu antar satu penumpang.', hasil: 'Ongkosnya jauh lebih besar daripada naik motor.' },
  { id: 'simpang', nama: 'Pilih jalanmu', cara: 'Antar pelanggan tetapmu naik mobil. Salah satunya punya tawaran.', hasil: 'Kamu sudah memilih jalanmu sesudah ngojek.' },
];

// ---- pelanggan tetap ----
/** Datang berurutan sesudah pemain jadi Driver Andalan. sinta: bagian dari cerita Mbak Sinta. */
export const LANGGANAN = {
  ojek: [
    { jenis: 'penumpang', siapa: 'sinta', sinta: true, dari: 'halte', ke: 'layanan',
      naik: [['sinta', 'Kamu lagi! Sekarang saya bisa memilih drivernya, jadi saya pilih kamu.'], ['kamu', 'Masih antre nomor 214, Mbak?'], ['sinta', 'Masih. Tapi hari ini sudah sampai nomor 190.']],
      cerita: ['Saya mengurus izin usaha. Saya mau buka jasa antar barang sendiri.', 'Sudah tiga minggu saya bolak-balik ke kantor itu.', 'Kalau izinnya keluar, kamu orang pertama yang saya kabari.'],
      turun: [['sinta', 'Mulai sekarang saya pesan kamu terus, ya. Kamu bawa motornya tenang.']] },
    { jenis: 'penumpang', siapa: 'wati', dari: 'pasar', ke: 'kamboja',
      naik: [['wati', 'Saya sengaja pilih kamu. Waktu itu telur saya tidak ada yang pecah.']],
      cerita: ['Anak saya bilang, pilih saja driver yang bintangnya bagus.', 'Tetangga saya juga mau. Nomormu sudah saya bagikan ke mereka.'],
      turun: [['wati', 'Sampai, dan telurnya utuh lagi. Minggu depan saya pesan kamu lagi, ya.']] },
    { jenis: 'penumpang', siapa: 'sinta', sinta: true, dari: 'layanan', ke: 'ruko',
      naik: [['sinta', 'Nomor 214 dipanggil! Izin usaha saya keluar!'], ['kamu', 'Selamat, Mbak! Akhirnya.']],
      cerita: ['Sekarang saya mau lihat ruko yang disewakan. Yang paling kecil saja.', 'Namanya nanti Antar Sampai. Barangnya diantar sampai depan pintu.', 'Saya belum punya driver. Saya juga belum punya mobil. Tapi saya sudah punya izin.'],
      turun: [['sinta', 'Doakan usaha saya jalan, ya. Nanti kalau ramai, saya butuh orang yang bisa saya percaya.']] },
    { jenis: 'penumpang', siapa: 'slamet', dari: 'masjid', ke: 'puskesmas',
      naik: [['slamet', 'Anak saya yang memesan. Saya minta drivernya yang kemarin, yang hati-hati.']],
      cerita: ['Lutut saya diperiksa tiap minggu. Kalau motornya kena lubang, rasanya sakit sekali.', 'Dulu saya narik becak. Pelanggan saya juga itu-itu saja, karena mereka percaya.'],
      turun: [['slamet', 'Lutut saya tidak sakit sama sekali. Makasih, Nak.']] },
  ],
  taksi: [
    { jenis: 'penumpang', siapa: 'sinta', sinta: true, dari: 'ruko', ke: 'kapuk',
      naik: [['sinta', 'Kamu sekarang bawa mobil? Hebat! Dulu saya naik motormu waktu masih antre nomor 214.'], ['kamu', 'Izin usahanya bagaimana, Mbak?'], ['sinta', 'Sudah keluar. Jasa antar barang saya sudah buka. Namanya Antar Sampai.']],
      cerita: ['Baru buka seminggu, sudah ada tiga toko yang minta barangnya diantar.', 'Saya menjawab pesanan sendiri, mencatat sendiri, dan salah alamat juga sendiri.', 'Saya butuh orang yang hafal semua jalan di sini.'],
      turun: [['sinta', 'Makasih, ya. Nanti saya pesan lagi. Ada yang mau saya bicarakan.']] },
    { jenis: 'penumpang', siapa: 'slamet', dari: 'kapuk', ke: 'masjid',
      naik: [['slamet', 'Wah, sekarang kamu yang menyetir mobilnya. Dulu saya kamu bonceng.']],
      cerita: ['Kamu ingat motor pertama yang kamu pakai narik? Jangan dilupakan, ya.', 'Kalau nanti kamu punya anak buah, ingat rasanya waktu kamu sendiri harus bayar setoran.'],
      turun: [['slamet', 'Saya senang lihat kamu maju. Pelan-pelan, tapi maju.']] },
    { jenis: 'penumpang', siapa: 'sinta', sinta: true, dari: 'kapuk', ke: 'halte',
      naik: [['sinta', 'Pas sekali kamu yang datang. Saya baru dapat pelanggan besar.']],
      cerita: ['Mereka minta lima puluh paket sehari. Saya tidak sanggup sendirian.', 'Saya lihat bintangmu. Saya juga tanya Mas Yanto soal kamu. Katanya kamu bisa dipercaya.', 'Saya punya tiga tawaran buat kamu. Pilih salah satu saja.'],
      turun: [['sinta', 'Temui saya di halte, ya. Kita bicara sambil duduk, bukan sambil kamu menyetir.']] },
  ],
};
/** Pesanan pelanggan tetap yang datang sekarang: { langganan: nomor }, atau kosong. */
export function langgananBerikut(g, jenis) {
  const s = g.s, k = s.karier, l = LANGGANAN[jenis]; if (!l || !k.capai.andalan || jenis === 'ojek' && (!k.aktif || k.harian[0] === s.hari && k.harian[1] >= KARIER.sehari)) return {};
  let i = k.langganan[jenis]; if (jenis === 'ojek') while (l[i]?.sinta && k.langganan.taksi) i++;      // ceritanya sudah lewat di mobil
  return l[i] ? { langganan: i } : {};
}
export const pesananLangganan = (o) => (o?.langganan === undefined ? null : LANGGANAN[o.jenis][o.langganan]);

// ---- naik jenjang ----
export const rataBintang = (s) => { const b = s.karier.bintang; return b.length ? b.reduce((a, n) => a + n, 0) / b.length : 0; };
const koma = (n) => n.toFixed(1).replace('.', ',');
/** Pengali ongkos dan jeda antarpesanan. */
export const kaliTarif = (g) => (g.s.karier.aktif ? KARIER.tarif : 1);
export const kaliJeda = (g) => (g.s.karier.aktif ? KARIER.jeda : 1);
function capai(g, id) { const k = g.s.karier; if (k.capai[id]) return false; k.capai[id] = g.s.hari; const J = JENJANG.find((j) => j.id === id); g.dispatchEvent(Object.assign(new Event('jenjang'), { nama: J.nama, isi: J.hasil })); return true; }
/** Dipanggil tiap pesanan selesai atau dibatalkan (o kosong). Becak tidak ikut dihitung. */
export function catatOrder(g, jenis, bintang, o) {
  const s = g.s, k = s.karier; if (jenis === 'becak') return; k.bintang.push(bintang); if (k.bintang.length > KARIER.ingat) k.bintang.shift(); if (!o) return;
  k.order++; if (jenis === 'taksi') k.taksi++; k.capai.sewa ??= s.hari; if (o.langganan === undefined) return;
  k.langganan[jenis] = o.langganan + 1; if (jenis === 'ojek') k.harian = [s.hari, k.harian[0] === s.hari ? k.harian[1] + 1 : 1];
}
/** Sesudah pesanan diserahkan: { baris, sesudah }. sesudah: adegan yang diputar sebelum barisnya. */
export function naikJenjang(g, jenis) {
  const k = g.s.karier, r = rataBintang(g.s); if (jenis === 'becak') return { baris: [] };
  if (!k.capai.andalan) {
    if (k.order < KARIER.order) return { baris: [layar(`Menuju Driver Andalan: ${k.order} dari ${KARIER.order} pesanan. Rata-rata bintangmu ${koma(r)}.`)] };
    if (r < KARIER.naik) return { baris: [layar(`Pesananmu sudah cukup untuk jadi Driver Andalan. Tapi rata-rata bintangmu ${koma(r)}, dan butuh 4,5. Antar lebih cepat dan hindari lubang.`)] };
    k.aktif = true; capai(g, 'andalan'); return { sesudah: 'kisah-karier-andalan', baris: [layar('Kamu jadi Driver Andalan. Ongkosmu naik 20 persen, pesanan lebih cepat datang, dan ada pelanggan yang selalu memilihmu.'), layar('Kalau rata-rata bintangmu turun di bawah 4,2, tandanya dicabut sampai bintangmu bagus lagi.')] };
  }
  if (k.aktif && r < KARIER.turun) { k.aktif = false; return { baris: [layar(`Rata-rata bintangmu turun jadi ${koma(r)}. Tanda Driver Andalan dicabut, ongkosmu kembali biasa. Naikkan lagi ke 4,5.`)] }; }
  if (!k.aktif && r >= KARIER.naik) { k.aktif = true; return { baris: [layar('Bintangmu bagus lagi. Tanda Driver Andalan kembali, dan ongkosmu naik lagi 20 persen.')] }; }
  if (jenis === 'taksi' && !k.capai.mobil) { capai(g, 'mobil'); return { sesudah: 'kisah-karier-mobil', baris: [layar('Ini penumpang pertamamu di mobil. Mbak Sinta dan pelanggan tetapmu yang lain sekarang juga bisa memesan mobilmu.')] }; }
  if (jenis === 'taksi' && !k.pilihan && k.langganan.taksi >= LANGGANAN.taksi.length) return { baris: [layar('Mbak Sinta punya tiga tawaran untukmu. Temui dia di halte, jam 08.00 sampai 21.00.')] };
  return { baris: [] };
}
/** Kendaraan yang baru dimiliki. Mengembalikan baris dan adegannya kalau ini motor atau mobil pertama. */
export function punyaSendiri(g) {
  const m = g.s.milik.motor ?? g.s.milik.mobil; if (!m || !capai(g, 'motor')) return null;
  return { sesudah: 'kisah-karier-motor', baris: [layar(m.cicil ? 'Mulai sekarang kamu tidak bayar sewa harian lagi. Yang kamu bayar cicilannya, dan motornya jadi milikmu.' : 'Mulai sekarang hasil narikmu utuh. Tidak ada uang sewa yang harus disetor tiap malam.')] };
}
/** Simpanan lama: kendaraan yang sudah dimiliki dianggap sudah dicapai. */
export function pindahKarier(s) { if (s.milik.motor || s.milik.mobil) s.karier.capai.motor ??= s.hari; }

/** Yang dikejar berikutnya: { nama, ket, maju, dari }, atau null kalau semua sudah. */
export function targetKarier(g) {
  const s = g.s, k = s.karier, J = JENJANG.find((j) => !k.capai[j.id]); if (!J) return null; const r = { nama: J.nama, ket: J.cara, maju: 0, dari: 1 };
  if (J.id === 'motor') Object.assign(r, { maju: Math.min(1500, Math.max(0, s.uang)), dari: 1500 });
  if (J.id === 'andalan') Object.assign(r, { maju: Math.min(KARIER.order, k.order), dari: KARIER.order });
  if (J.id === 'simpang') Object.assign(r, { maju: k.langganan.taksi, dari: LANGGANAN.taksi.length });
  return r;
}

// ---- persimpangan: tiga tawaran Mbak Sinta ----
function tawaranSinta(g) {
  const s = g.s, M = KARIER.modal, A = KARIER.armada, pilih = (id, isi) => { const k = s.karier; k.pilihan = id; isi(); capai(g, 'simpang'); };
  return { adegan: 'kisah-karier-simpang', baris: [['sinta', 'Duduk dulu. Usaha saya mulai ramai, dan saya butuh orang yang bisa dipercaya.'], ['sinta', 'Kamu bisa kerja di kantor saya. Atau saya pinjami modal kalau kamu mau punya usaha sendiri.'], ['sinta', 'Atau kamu ambil tiga motor lama saya, lalu kamu sewakan ke driver lain. Pilih satu saja, ya.']], pilihan: [
    { t: `Kerja di kantor Antar Sampai, ${rp(150)} sehari`, aksi: () => ({ baris: [['sinta', 'Kamu mengatur driver mana mengantar ke mana. Senin sampai Jumat, jam delapan pagi. Gajinya tiap Jumat.'], ...(s.kantor.kerja ? [layar('Kalau kamu terima, kamu berhenti dari kantor yang sekarang.')] : [layar('Kamu masih boleh narik sesudah pulang kantor. Kalau sering bolos, kamu dipecat.')])], pilihan: [
      { t: 'Terima kerjanya', aksi: () => { pilih('kantor', () => masukKantor(g)); return { adegan: 'kisah-karier-kantor', baris: [['sinta', 'Mejamu yang dekat jendela. Kamu bisa lihat drivernya berangkat dari situ.'], layar(`Kamu diterima. Mulai masuk hari ke-${s.kantor.kerja.mulai}, jam 08.00, di gedung kantor.`)] }; } }, { t: 'Lihat tawaran lain', aksi: () => ({ ...tawaranSinta(g), adegan: undefined }) }] }) },
    { t: `Pinjam modal usaha ${rp(M.uang)}`, aksi: () => ({ baris: [['sinta', `Uangnya kamu pakai buat usaha. Gerobak, lapak, atau toko, terserah. Kembalikan ${rp(M.kembali)}, dicicil dari hasil usahamu.`], layar(`Tiap ada hasil usaha, 20 persennya untuk Mbak Sinta sampai ${rp(M.kembali)}. Kalau ${M.tenggat} hari lagi kamu belum punya usaha, semuanya jadi utang.`)], pilihan: [
      { t: 'Ambil modalnya', aksi: () => { pilih('modal', () => { s.karier.modal = { hari: s.hari, dibayar: 0 }; g.dapat(M.uang, 'Modal dari Mbak Sinta'); }); return { adegan: 'kisah-karier-modal', baris: [['sinta', 'Dulu tidak ada yang mau meminjami saya. Jadi sekarang saya pinjami kamu.'], layar(punyaUsaha(g) ? 'Uangnya bisa kamu pakai untuk membesarkan usahamu.' : 'Kamu belum punya usaha. Kamu bisa mulai dari gerobak atau lapak di pasar.')] }; } }, { t: 'Lihat tawaran lain', aksi: () => ({ ...tawaranSinta(g), adegan: undefined }) }] }) },
    { t: 'Sewakan tiga motor ke driver lain', aksi: () => ({ baris: [['sinta', `Harganya ${rp(A.harga)} buat tiga motor. Tidak usah bayar sekarang. Kamu cicil ${rp(A.cicil)} tiap malam dari setoran drivernya.`], ['sinta', 'Sudah ada tiga orang yang mau. Raka salah satunya. Dia pernah ditipu lowongan palsu, dan masih butuh kerja.'], layar('Kamu yang menentukan berapa mereka setor tiap malam. Dulu kamu yang bayar sewa motor. Sekarang kamu pemiliknya.')], pilihan: [
      ...A.setoran.map((n, i) => ({ t: `Ambil. Setoran ${['ringan', 'biasa', 'berat'][i]}, ${rp(n)} per motor`, aksi: () => { pilih('juragan', () => mulaiArmada(g, i)); return { adegan: 'kisah-karier-juragan', baris: [['raka', KATA_SETORAN[i]], layar(`Setoran masuk ke Dompet tiap malam. Untuk mengubahnya, bicara dengan Mas Yanto di pangkalan ojek.`)] }; } })), { t: 'Lihat tawaran lain', aksi: () => ({ ...tawaranSinta(g), adegan: undefined }) }] }) },
    { t: 'Belum sekarang', aksi: () => ({ baris: [['sinta', 'Tidak apa-apa. Saya di halte ini tiap hari. Tawarannya masih berlaku.']] }) }] };
}
function masukKantor(g) {
  const s = g.s, K = s.kantor, lama = K.kerja; if (lama?.tunggak > 0) g.dapat(lama.tunggak, 'Sisa gaji kantor lama'); let mulai = s.hari + 1; while ([6, 0].includes(mulai % 7)) mulai++;
  K.lamar.antar = { hari: s.hari, status: 'terima' }; K.kerja = { id: 'antar', mulai, masuk: 0, telat: 0, sp: 0, bersih: 0, izin: [], kinerja: KANTOR.kinerja.awal, gaji: 150, tunggak: 0, kali: 0, naik: false };
}

// ---- modal usaha ----
export const punyaUsaha = (g) => !!(g.s.usaha.jenis || g.s.lapak.jenis || Object.keys(g.s.tokoku ?? {}).length);
/** Bagian Mbak Sinta dari hasil usaha n. Hasil setoran driver tidak dipotong. */
export function bagiModal(g, n) {
  const m = g.s.karier.modal, M = KARIER.modal; if (!m || m.lunas || m.utang || n <= 0) return 0; const p = Math.min(M.kembali - m.dibayar, Math.ceil(n * M.bagian)); m.dibayar += p;
  if (m.dibayar >= M.kembali) { m.lunas = g.s.hari; g.namaBaik(1); surat(g, 'sinta', 'Modalnya sudah lunas semua. Sekarang hasil usahamu utuh buat kamu. Saya bangga pernah naik motormu.'); }
  return p;
}
/** Modal yang masih milik Mbak Sinta. Dikurangkan dari kekayaan di akhir cerita. */
export const sisaModal = (g) => { const m = g.s.karier.modal; return !m || m.lunas || m.utang ? 0 : Math.max(0, KARIER.modal.uang - m.dibayar); };
const surat = (g, dari, teks) => g.s.kantor.surat.push({ dari, hari: g.s.hari + 1, jam: 7, teks });

// ---- juragan motor ----
const DRIVER = ['Raka', 'Agus', 'Tono'];
export const KATA_SETORAN = ['Serius cuma segitu, Bang? Di tempat lain dua kali lipat. Motornya saya rawat, Bang.', 'Segitu wajar, Bang. Saya usahakan setor tiap malam.', 'Berat, Bang. Tapi saya butuh kerja. Saya coba dulu.'];
export const driverAda = (s) => s.karier.armada?.driver.filter((d) => !d.keluar) ?? [];
function mulaiArmada(g, i) { g.s.karier.armada = { sejak: g.s.hari, setoran: i, sisa: KARIER.armada.harga, driver: DRIVER.map((nama) => ({ nama, gagal: 0 })), tanya: 0, berikut: g.s.hari + KARIER.armada.jeda, potong: null, hasil: 0 }; aturSetoran(g, i); }
function aturSetoran(g, i) { const a = g.s.karier.armada; a.setoran = i; if (i === 2 && !a.pernahBerat) { a.pernahBerat = true; g.namaBaik(-1); } if (!i && !a.pernahRingan) { a.pernahRingan = true; g.namaBaik(1); } }
/** Malam: setoran para driver masuk. Setoran yang berat lebih sering gagal, dan drivernya lama-lama berhenti. */
export function armadaMalam(g) {
  const s = g.s, k = s.karier, a = k.armada, A = KARIER.armada;
  if (k.modal && !k.modal.lunas && !k.modal.utang && s.hari >= k.modal.hari + KARIER.modal.tenggat && !punyaUsaha(g) && !k.modal.dibayar) { k.modal.utang = s.hari; g.utang(KARIER.modal.uang, 'Modal Mbak Sinta'); surat(g, 'sinta', `Kamu belum buka usaha, ya? Uang ${rp(KARIER.modal.uang)} itu saya catat sebagai utang. Saya juga butuh uangnya.`); }
  if (!a || a.sejak === s.hari || !driverAda(s).length) return; let masuk = 0; const gagal = [], keluar = [];
  a.driver.forEach((d, i) => {
    if (d.keluar) return; const p = a.potong?.hari === s.hari && (a.potong.siapa === i || a.potong.siapa < 0) ? a.potong.kali : 1; if (p < 1) { masuk += Math.round(A.setoran[a.setoran] * p); return; }
    if (g.acak() >= Math.max(.02, A.gagal[a.setoran] + (d.marah ? .12 : 0) - (d.setia ? .06 : 0))) { masuk += A.setoran[a.setoran]; return; }
    d.gagal++; if (d.gagal >= A.keluar[a.setoran]) { d.keluar = s.hari; keluar.push(d.nama); } else gagal.push(d.nama);
  });
  while (MINTA[a.tanya] && a.driver[MINTA[a.tanya].siapa]?.keluar) a.tanya++;
  const cicil = Math.min(masuk, A.cicil, a.sisa), lunas = a.sisa > 0 && a.sisa === cicil; a.sisa -= cicil; a.hasil += masuk - cicil; if (masuk > cicil) g.hasilUsaha(masuk - cicil, SETORAN);
  if (lunas) surat(g, 'sinta', 'Tiga motornya sudah lunas. Sekarang itu milikmu. Mulai malam ini setorannya utuh buat kamu.');
  if (keluar.length) { g.namaBaik(-1); if (a.setoran === 2) s.jejakKotor++; }
  const sisa = driverAda(s).length, nama = keluar.join(' dan '); if (keluar.length) surat(g, 'yanto', `${nama} berhenti. Motornya ditinggal di pangkalan. Katanya setoranmu terlalu berat.${sisa ? ` Drivermu tinggal ${sisa} orang.` : ' Sekarang kamu tidak punya driver lagi, jadi motornya saya kembalikan ke Mbak Sinta.'}`);
  else if (gagal.length) surat(g, 'yanto', `Tadi malam ${gagal.join(' dan ')} tidak setor. ${a.setoran === 2 ? 'Sudah narik dari subuh, tapi uangnya tidak cukup.' : 'Pesanannya sepi.'}`);
}
export const SETORAN = 'Setoran driver';
export const MINTA = [
  { siapa: 0, kata: 'Bapak saya masuk puskesmas, Bang. Uang hari ini sudah saya kirim ke rumah. Setoran malam ini bagaimana?' },
  { siapa: 1, kata: 'Rantai motor Agus putus tadi pagi, Bang. Dia baru bisa narik sore ini. Dia takut bilang sendiri.' },
  { siapa: -1, kata: 'Dari pagi sepi sekali, Bang. Kami semua baru dapat dua pesanan. Uangnya belum cukup buat setoran.' },
];
/** Raka datang meminta keringanan. Pilihannya dirasakan drivernya malam itu dan sesudahnya. */
function mintaKeringanan(g) {
  const s = g.s, a = s.karier.armada, m = MINTA[a.tanya], kena = m.siapa < 0 ? driverAda(s) : [a.driver[m.siapa]], jawab = (kali, f) => { a.tanya++; a.berikut = s.hari + KARIER.armada.jeda; a.potong = { hari: s.hari, kali, siapa: m.siapa }; f(); };
  return { baris: [['raka', m.kata]], pilihan: [
    { t: 'Malam ini tidak usah setor', aksi: () => { jawab(0, () => { for (const d of kena) { d.setia = true; d.marah = false; d.gagal = 0; } g.namaBaik(1); }); return { sesudah: 'kisah-karier-bebas', sesudahBaris: 1, baris: [['raka', 'Beneran, Bang? Makasih. Besok saya narik lebih pagi.'], layar('Malam ini setoranmu berkurang. Tapi mereka jadi lebih rajin setor, karena kamu mau mengerti.')] }; } },
    { t: 'Setor separuh dulu', aksi: () => { jawab(.5, () => {}); return { baris: [['raka', 'Separuh masih bisa, Bang. Makasih.'], layar('Malam ini kamu menerima separuh setorannya.')] }; } },
    { t: 'Setoran tetap penuh', aksi: () => { jawab(1, () => { for (const d of kena) { d.marah = true; d.setia = false; } g.namaBaik(-1); }); return { sesudah: 'kisah-karier-tagih', sesudahBaris: 1, baris: [['raka', '(diam sebentar) Iya, Bang. Saya cari pinjaman dulu.'], layar('Uangnya penuh malam ini. Tapi mereka mulai mencari juragan lain. Dulu kamu juga pernah pusing memikirkan uang motor.')] }; } }] };
}
/** Pilihan di percakapan Mas Yanto untuk yang sudah jadi juragan. */
export function urusArmada(g) {
  const s = g.s, a = s.karier.armada, A = KARIER.armada, n = driverAda(s); if (!n.length) return false;
  return { t: 'Urus motor yang kamu sewakan', aksi: () => ({ baris: [layar(`Drivermu ${n.length} orang: ${n.map((d) => d.nama).join(', ')}. Setorannya ${rp(A.setoran[a.setoran])} per motor tiap malam.`), ['yanto', a.setoran === 2 ? 'Mereka pulang lewat tengah malam terus.' : a.setoran ? 'Mereka masih sanggup.' : 'Mereka betah kerja sama kamu.'], layar(a.sisa ? `Cicilan tiga motornya masih ${rp(a.sisa)}. Bagianmu sampai sekarang ${rp(a.hasil)}.` : `Motornya sudah lunas. Bagianmu sampai sekarang ${rp(a.hasil)}.`)], pilihan: [
    ...A.setoran.map((v, i) => i !== a.setoran && { t: `Ubah setoran jadi ${rp(v)}`, aksi: () => { aturSetoran(g, i); return { baris: [['yanto', i === 2 ? 'Segitu berat, lho. Jangan kaget kalau ada yang berhenti.' : i ? 'Oke, nanti saya kasih tahu mereka.' : 'Wah, mereka pasti senang. Nanti saya kasih tahu.']] }; } }), { t: 'Biarkan begitu' }] }) };
}

/** Titik cerita karier, digabung ke titikCerita. */
export function titikKarier(g) {
  const s = g.s, k = s.karier, j = g.jam(), l = [], siapa = g.pesananOjek()?.siapa; if (j < 8 || j >= 21) return l;
  if (!k.pilihan && k.langganan.taksi >= LANGGANAN.taksi.length && siapa !== 'sinta') { const [x, z] = lokasi('halte').di; l.push({ id: 'karier', nama: 'Bicara dengan Mbak Sinta', di: [x, z], r: 2.8, siapa: 'sinta', hadir: { sinta: [x + 1.1, z + .2] }, node: tawaranSinta }); }
  const a = k.armada; if (a && a.tanya < MINTA.length && s.hari >= a.berikut && !a.driver[0].keluar && !a.driver[MINTA[a.tanya].siapa]?.keluar && siapa !== 'raka') l.push({ id: 'karier', nama: 'Raka mau bicara', di: PANGKALAN, r: 2.4, siapa: 'raka', hadir: { raka: null }, node: mintaKeringanan });
  return l;
}
const PANGKALAN = [-7.4, 2.1];
