import { rp } from './data.js';
import { namaUsaha } from './usaha-tumbuh.js';

// Kebakaran di gang, malam tanggal 19: syarat, percakapan, dan akibatnya. Geraknya di kebakaran.js.
// Tidak ada yang meninggal, dan tidak ada anak di dekat api: Bu Wati dan anaknya sedang di pasar.
// s.misi.kebakaran: null | { hari, hadir, pertama, selamat: [id], hilang: [id], rugi, bantu: null | uang | kerja | pinjol, bantuHari }
export const API = {
  nama: 'Kebakaran di gang', hari: 19, jam: [18.5, 20.5], lama: 78, padam: 70,      // padam: menit yang dipakai sampai apinya padam
  rumah: [1.7, -11.3], tetangga: [-8.2, -14.4], aman: [-.2, 2.3], sumbang: 100, kerja: 240, komisi: 150,
  posko: { hari: [21, 28], jam: [8, 18], di: [-1.05, -10.2] },
  rusak: [0, 50, 150, 400], langganan: 10, curi: [.3, 150], cucian: 200,      // rusak: perbaikan usaha menurut tingkatnya
};
/**
 * Yang bisa ditolong. di: tempatnya; batas: detik sampai terlambat; kali: berapa kali harus diangkut; bawa: barang yang diangkut (tanpa ini: orangnya dituntun).
 * Yang usaha dan koper letaknya diisi waktu misinya mulai.
 */
export const TOLONG = {
  sum: { nama: 'Mbak Sum', di: [.95, -14.2], batas: 40, kali: 2, bawa: 'cucian', aksi: 'Angkat karung cucian', tugas: 'Bawa karung cucian ke jalan', tandanya: 'Cucian Mbak Sum' },
  kakek: { nama: 'Kakek Darmo', di: [10.5, -17.1], batas: 50, aksi: 'Tuntun Kakek Darmo', tugas: 'Tuntun Kakek Darmo ke jalan. Jangan terlalu jauh di depannya', tandanya: 'Kakek Darmo' },
  tini: { nama: 'Bu Tini', di: [1.25, -3.6], batas: 62, kali: 2, bawa: 'gas', aksi: 'Angkat tabung gas', tugas: 'Bawa tabung gas ke jalan', tandanya: 'Tabung gas Bu Tini' },
  usaha: { nama: 'Usahamu', di: [13.3, 3], batas: 56, kali: 2, bawa: 'dus', aksi: 'Angkat barang daganganmu', tugas: 'Bawa daganganmu ke mulut gang', tandanya: 'Usahamu' },
  koper: { nama: 'Kopermu', di: [-3.5, -25.4], batas: 56, kali: 1, bawa: 'koper', aksi: 'Ambil kopermu', tugas: 'Bawa kopermu ke jalan', tandanya: 'Kopermu' },
};
const layar = (t) => ['layar', t], q = (g) => g.s.misi, hasil = (g) => g.s.misi.kebakaran;
const usahaDiGang = (g) => { const u = g.s.usaha; return !!u.jenis && u.tempat === 'gang'; };
/** Milik pemain yang ikut terancam: usaha di mulut gang, atau koper di kamar kosnya, atau tidak ada. */
export const milikTerancam = (g) => (usahaDiGang(g) ? 'usaha' : g.s.rumah.id === 1 ? 'koper' : null);
export const daftarTolong = (g) => ['kakek', 'tini', 'sum', milikTerancam(g)].filter(Boolean);

/** Apinya sedang menyala dan pemain masih bisa datang. Yang dibangunkan dari tidurnya juga sudah di jam ini. */
export const kebakaranTerbuka = (g) => { const s = g.s, j = g.jam(); return !hasil(g) && !g.melompat && s.hari === API.hari && j >= API.jam[0] && j < API.jam[1] && !s.tamat && !s.buron && s.sewa.status !== 'belum'; };
/** Belum terjadi, tapi akan terjadi hari ini. */
export const kebakaranNanti = (g) => { const s = g.s; return !hasil(g) && !g.melompat && s.hari === API.hari && g.jam() < API.jam[0] && !s.tamat && !s.buron; };
/** Pemain sedang bebas untuk mulai menolong. */
export const siapMenolong = (g) => { const s = g.s; return kebakaranTerbuka(g) && !s.curian && !s.antar && !g.penuh() && !s.jualan && s.lirik.n < 2 && (!s.ojek || s.ojek.tahap === 'tawar'); };
export function questKebakaran(g) {
  if (kebakaranTerbuka(g)) return { nama: API.nama, ket: 'Rumah Bu Wati terbakar. Warga butuh bantuanmu sebelum pemadam datang.', di: [0, -1], nanti: false };
  return poskoTerbuka(g) ? { nama: 'Rumah Bu Wati', ket: 'Bu Wati mengumpulkan bantuan untuk memperbaiki rumahnya yang terbakar.', di: API.posko.di, nanti: false } : null;
}

/** Kalimat di dalam adegan: [siapa, kalimat]. */
export const ADEGAN = {
  buka: [layar('Lampu di gang tiba-tiba mati semua.'), layar('Dari rumah Bu Wati terlihat api.'), layar('Mas Yanto memukul tiang listrik berkali-kali. Artinya ada bahaya, dan semua orang harus keluar.')],
  ember: [layar('Warga berbaris dan mengoper ember dari tangan ke tangan.'), layar('Airnya sedikit, tapi apinya tidak sampai ke rumah lain.')],
  nonton: [layar('Kamu menunggu di jalan. Warga berbaris dan mengoper ember dari tangan ke tangan.'), layar('Kamu melihat semuanya dari jauh.')],
  damkar: [layar('Mobil pemadam datang. Mobilnya terlalu besar untuk masuk gang, jadi petugas menarik selangnya dari jalan.'), layar('Dua puluh menit kemudian, apinya padam.')],
  wati: [layar('Bu Wati baru pulang dari pasar. Rumahnya sudah habis terbakar.'), ['wati', 'Untung anak saya tadi ikut ke pasar. Kalau tidak, dia ada di dalam.']],
  akhir: layar('Malam ini Bu Wati dan anaknya tidur di rumah Pak RT.'),
  selamat: {
    kakek: ['kakek', 'Kalau kamu tidak datang, saya masih duduk di dalam. Terima kasih, Nak.'],
    tini: ['tini', 'Dua tabung itu penuh, Mas. Kalau meledak, warung saya habis.'],
    sum: ['sum', 'Semua cucian ini punya orang. Kamu menyelamatkan pekerjaan saya.'],
    usaha: layar('Daganganmu aman. Warga lain masih sibuk mencari barang mereka.'),
    koper: layar('Kopermu ada di tanganmu. Uang dan foto keluargamu masih lengkap.'),
  },
  hilang: {
    kakek: layar('Pak RT menggendong Kakek Darmo keluar. Kakek terlalu banyak menghirup asap, jadi dia dibawa ke puskesmas.'),
    tini: layar('Satu tabung gas Bu Tini meledak. Atap dan etalase warungnya rusak.'),
    sum: ['sum', 'Cucian pelanggan saya terbakar semua. Saya harus menggantinya.'],
    usaha: layar('Atap tempat usahamu ikut terbakar, dan sebagian barangnya rusak.'),
    koper: layar('Waktu semua orang sibuk, ada yang masuk ke kamarmu dan mengambil uang dari kopermu.'),
  },
};
export const TERIAK = {
  datang: 'Kebakaran! Kebakaran! Semua keluar!', kakek: 'Pelan-pelan, Nak. Saya tidak kelihatan jalannya.', tunggu: 'Nak, jangan jauh-jauh!',
  sum: 'Tolong! Cucian orang masih di dalam!', tini: 'Mas! Tabung gas saya masih di sini!', ember: ['Embernya mana?', 'Air! Air lagi!', 'Awas kepala!'], panas: 'Kamu kena panas api. Lewat dekat tembok seberangnya',
};

/** Sesudah adegan pembuka: siapa yang ditolong duluan. @param pilih(id | null) null: tidak ikut menolong */
export function tolongSiapa(g, pilih) {
  const milik = milikTerancam(g), ke = (id, siapa, kata) => ({ baris: [[siapa, kata]], selesai: () => pilih(id) });
  return {
    baris: [['rt', 'Rumah Bu Wati terbakar! Untung dia dan anaknya sedang di pasar.'], ['rt', 'Saya sudah menelepon pemadam, tapi mereka terjebak macet. Kita harus bergerak sendiri dulu.'], layar('Kamu tidak akan sempat menolong semuanya. Siapa yang kamu tolong duluan?')],
    pilihan: [
      { t: 'Kakek Darmo. Dia masih di rumahnya dan jalannya pelan', kegiatan: null, aksi: () => ke('kakek', 'rt', 'Rumahnya di gang samping. Tuntun dia keluar, jangan ditinggal!') },
      { t: 'Bu Tini. Dua tabung gasnya bisa meledak', kegiatan: null, aksi: () => ke('tini', 'rt', 'Angkat satu per satu, lalu taruh di jalan!') },
      { t: 'Mbak Sum. Cucian pelanggannya disimpan di sebelah api', kegiatan: null, aksi: () => ke('sum', 'rt', 'Ada dua karung di depan rumah nomor 12A. Jangan terlalu dekat dengan apinya!') },
      milik === 'usaha' && { t: `${namaUsaha(g.s.usaha)[0].toUpperCase()}${namaUsaha(g.s.usaha).slice(1)}. Barangmu bisa ikut terbakar`, kegiatan: null, aksi: () => ke('usaha', 'rt', 'Ya sudah, selamatkan dulu punyamu. Sesudah itu tolong yang lain!') },
      milik === 'koper' && { t: 'Kopermu. Uangmu masih di kamar', kegiatan: null, aksi: () => ke('koper', 'rt', 'Cepat ambil! Sesudah itu tolong yang lain!') },
      { t: 'Kamu belum berani. Tunggu pemadam di jalan', kegiatan: null, aksi: () => ke(null, 'rt', 'Ya sudah. Berdiri yang jauh, jangan menghalangi jalan!') },
    ].filter(Boolean),
  };
}

/**
 * Catat hasilnya sekali, dan jalankan semua akibatnya.
 * @param selamat yang sempat ditolong pemain; pertama: yang ditolong duluan; hadir: pemain datang ke gang
 */
export function catatKebakaran(g, { selamat = [], pertama = null, hadir = true } = {}) {
  if (hasil(g)) return hasil(g); const s = g.s, semua = daftarTolong(g), hilang = semua.filter((id) => !selamat.includes(id)), warga = selamat.filter((id) => TOLONG[id].nama !== 'Usahamu' && TOLONG[id].nama !== 'Kopermu'), h = { hari: s.hari, hadir, pertama, selamat: [...selamat], hilang, rugi: 0, bantu: null, bantuHari: 0 }; q(g).kebakaran = h; q(g).hari.kebakaran = s.hari;
  for (const id of warga) g.dekat(id, 2); if (warga.length) g.namaBaik(warga.length); else g.namaBaik(-1);
  if (hadir && pertama && ['usaha', 'koper'].includes(pertama)) for (const id of hilang) if (id !== 'usaha' && id !== 'koper') g.dekat(id, -1);
  if (hilang.includes('usaha')) { const u = s.usaha; h.rugi = API.rusak[u.tingkat]; g.bayar(h.rugi, 'Perbaikan sesudah kebakaran', 'wajib'); u.langganan = Math.max(0, u.langganan - API.langganan); }
  if (hilang.includes('koper')) { h.rugi = Math.min(API.curi[1], Math.round(Math.max(0, s.uang) * API.curi[0] / 5) * 5); if (h.rugi) g.bayar(h.rugi, 'Dicuri waktu kebakaran', 'wajib'); }
  const surat = (dari, hari, jam, teks) => s.kantor.surat.push({ dari, hari, jam, teks });
  if (warga.includes('kakek')) surat('kakek', 21, 9, 'Nak, ini Kakek Darmo. Yang mengetik Ucup. Batuk saya sudah hilang. Terima kasih sudah menuntun saya keluar.'); else surat('grup_rt', 21, 9, 'Pak RT Slamet: Kakek Darmo sudah pulang dari puskesmas. Batuknya masih ada, jadi jangan diajak bicara lama-lama.');
  if (hilang.includes('sum')) surat('sum', 21, 10, `Mas, saya harus mengganti cucian yang terbakar, ${rp(API.cucian)}. Saya cicil ke tiap pelanggan. Kalau bajumu kotor, tolong cuci di saya, ya.`);
  if (warga.includes('tini')) surat('tini', 21, 11, 'Mas, warung saya tetap buka karena tabungnya sempat Mas angkat. Kapan-kapan mampir, ya.');
  return h;
}
/** Yang tidak datang sampai apinya padam. */
export function lewatkanKebakaran(g) { return catatKebakaran(g, { hadir: false }); }
/** Pemain mau tidur padahal gangnya sedang terbakar. lanjut(): percakapan malam yang biasa. */
export function terbangun(g, lanjut) {
  const jauh = g.s.rumah.id !== 1; return {
    baris: [layar(jauh ? 'Ponselmu berbunyi terus. Grup RT bilang ada kebakaran di gang.' : 'Seseorang memukul tiang listrik berkali-kali. Di luar ada yang berteriak: “Kebakaran!”')],
    pilihan: [{ t: jauh ? 'Pergi ke gang' : 'Keluar dan lihat', aksi: () => ({ baris: [layar(jauh ? 'Kamu memakai sandal, lalu berangkat ke gang.' : 'Kamu bangun. Asapnya sudah masuk lewat celah pintu.')] }) },
      { t: 'Tetap tidur', aksi: () => { lewatkanKebakaran(g); g.lewat(API.jam[1] * 60 - g.s.menit); return { baris: [layar(jauh ? 'Kamu mematikan suara ponselmu.' : 'Pak RT menggedor pintumu, lalu menarikmu keluar. Kamu menunggu di jalan sampai apinya padam.'), layar('Rumah Bu Wati habis terbakar. Kamu tidak menolong siapa-siapa.')], pilihan: [{ t: 'Tidur', aksi: () => lanjut() }] }; } }],
  };
}

// ---- sesudahnya: meja bantuan di depan rumah Bu Wati ----
export function poskoTerbuka(g) { const s = g.s, h = hasil(g), j = g.jam(), P = API.posko; return !!h && !h.bantu && !g.melompat && s.hari >= P.hari[0] && s.hari <= P.hari[1] && j >= P.jam[0] && j < P.jam[1] && !s.tamat && !s.buron && s.sewa.status !== 'belum' && !s.antar && s.lirik.n < 2 && !s.curian; }
/** @param pilih(cara) dipanggil waktu percakapannya selesai */
export function bantuWati(g, pilih) {
  const s = g.s, catat = (cara) => { Object.assign(hasil(g), { bantu: cara, bantuHari: s.hari }); }, dompet = ['serah', 'lepas'].includes(q(g).bukan);
  return {
    baris: [['wati', 'Rumah saya tinggal tembok, Mas. Saya dan anak saya menumpang di rumah Pak RT.'], ...(dompet ? [['wati', 'Dulu dompet saya kembali karena kamu. Sekarang saya malu mau minta tolong lagi.']] : []), layar('Warga mengumpulkan uang dan tenaga untuk memperbaiki rumah Bu Wati. Uangnya masih kurang.')],
    pilihan: [
      { t: `Sumbang ${rp(API.sumbang)}`, harga: API.sumbang, jalur: 'baik', aksi: () => { catat('uang'); g.bayar(API.sumbang, 'Sumbangan rumah Bu Wati'); g.namaBaik(1); return { baris: [layar('Uangmu dicatat di buku sumbangan. Besok warga membeli seng dan kayu.'), ['wati', 'Terima kasih, Mas. Namamu saya tulis di halaman pertama.']], selesai: () => pilih('uang') }; } },
      { t: 'Bantu memperbaiki rumahnya (4 jam)', jalur: 'baik', kegiatan: null, kunci: g.jam() > 16 ? 'Sudah terlalu sore. Datang sebelum jam 16.00' : s.tenaga < 30 && 'Kamu terlalu capek', aksi: () => { catat('kerja'); g.lewat(API.kerja); g.lelah(30); g.namaBaik(1); return { sesudah: 'misi-perbaiki', sesudahBaris: 2, baris: [layar('Kamu mengangkat kayu dan memaku papan bersama warga sampai sore.'), layar('Dinding depannya sudah tertutup papan baru.'), ['wati', 'Pakunya bengkok semua, tapi rumahnya berdiri lagi. Terima kasih, ya.']], selesai: () => pilih('kerja') }; } },
      { t: `Tawarkan pinjaman Senyum Rakyat, komisimu ${rp(API.komisi)}`, jalur: 'gelap', aksi: () => { catat('pinjol'); g.dapat(API.komisi, 'Komisi pinjaman Bu Wati'); g.namaBaik(-1); s.jejakKotor++; return { baris: [['wati', 'Uangnya bisa keluar hari ini? Ya sudah, saya tanda tangan di mana?'], layar('Rumahnya akan cepat diperbaiki. Tapi Bu Wati harus mencicil dengan bunga selama tiga tahun.')], selesai: () => pilih('pinjol') }; } },
      { t: 'Nanti saja' },
    ],
  };
}

// ---- yang terlihat di hari-hari berikutnya ----
/**
 * Bekas kebakarannya hari ini, atau null kalau tidak pernah terjadi.
 * { rumah: seberapa gosong 0..1, tetangga, terpal, puing, posko, papan: tulisan di rumah Bu Wati | null, warung, usaha, cucian: 'buka' | 'tutup' }
 */
export function bekasKebakaran(g) {
  const h = hasil(g), n = g.s.hari; if (!h || n < h.hari) return null; const lama = n - h.hari, jadi = !!h.bantu && n > h.bantuHari;
  return {
    rumah: jadi ? .3 : 1, tetangga: lama > 5 ? .3 : .45, terpal: lama > 0 && !jadi, puing: !jadi, kayu: jadi, posko: lama > 0 && !jadi && n <= API.posko.hari[1],
    papan: !jadi ? null : h.bantu === 'pinjol' ? ['DIBANGUN DENGAN PINJAMAN', 'SENYUM RAKYAT', 'Cicilan 36 bulan'] : ['RUMAH BU WATI', 'Diperbaiki bersama warga RT 03'],
    warung: h.hilang.includes('tini') ? (lama > 5 ? 1 : 2) : 0, usaha: h.hilang.includes('usaha') && lama <= 5, cucian: h.selamat.includes('sum') ? 'buka' : lama <= 5 ? 'tutup' : null,
  };
}
const sebut = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} dan ${l.at(-1)}`), NAMA = { kakek: 'Kakek Darmo', tini: 'Bu Tini', sum: 'Mbak Sum', usaha: 'tempat usahamu', koper: 'kopermu' };
/** Spanduk di akhir misi. */
export const ringkasKebakaran = (h) => (h.selamat.length ? `Yang kamu selamatkan: ${sebut(h.selamat.map((id) => NAMA[id]))}` : 'Kamu tidak sempat menolong siapa-siapa');
/** Untuk layar tutup hari. */
export function ingatKebakaran(g) {
  const h = hasil(g), n = g.s.hari; if (!h) return []; if (h.bantu && h.bantuHari === n) return [{ uang: 'Uang sumbanganmu dipakai membeli seng untuk rumah Bu Wati.', kerja: 'Kamu ikut memperbaiki rumah Bu Wati sampai sore.', pinjol: 'Bu Wati berutang ke Senyum Rakyat karena tawaranmu.' }[h.bantu]];
  if (h.hari !== n) return []; const lain = h.hilang.filter((id) => id !== 'usaha' && id !== 'koper');
  return [`Rumah Bu Wati habis terbakar. ${h.selamat.length ? `Kamu sempat menyelamatkan ${sebut(h.selamat.map((id) => NAMA[id]))}.` : 'Kamu tidak menolong siapa-siapa.'}`, lain.length && h.hadir && `Yang tidak sempat kamu tolong: ${sebut(lain.map((id) => NAMA[id]))}.`, h.rugi && `Kebakaran itu membuatmu rugi ${rp(h.rugi)}.`].filter(Boolean);
}
