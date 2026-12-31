import { targetBeban } from './beban.js';
import { targetGelap } from './gelap.js';
// Usaha pemain yang membesar: gerobak, lalu kios, lalu ruko. Keadaannya di s.usaha, menyambung gerobak di usaha.js.
// Langganan bertambah kalau usahanya dibuka dan pergi kalau ditinggal. Tiga hari main tidak diurus: bangkrut. Tidak tahu apa-apa soal tampilan.
import { ATUR, rp } from './data.js';
import { targetKarier } from './jenjang.js';
import { nasibnya } from './nasib-warga.js';
import { kocok, rangkai } from './shift.js';

const layar = (t) => ['layar', t], bulat = (n) => Math.round(n / 5) * 5;
/** harga: ribu rupiah; langganan: orang yang harus sudah jadi langganan; kali: pengali hasil; bahan: belanja untuk TUMBUH.bahan hari; upah: tambahan upah penjaga. */
export const TINGKAT = [null,
  { nama: 'Gerobak', harga: 150, langganan: 0, kali: 1, bahan: 0, upah: 0 },
  { nama: 'Kios', harga: 600, langganan: 35, kali: 1.6, bahan: 80, upah: 10 },
  { nama: 'Ruko', harga: 1800, muka: 900, langganan: 55, kali: 2.4, bahan: 140, upah: 30 },
];
export const TUMBUH = { abai: 3, pergi: .25, bahan: 4, awal: 25, sendiri: 6, titip: 4, bantu: 4, lompat: 2, potong: .5, bunga: 1.1, tempo: 14, cicilTini: 200, sisa: .25, jatah: 25, coba: 35 };
const A = TUMBUH;
/** Nama yang bisa dipilih pemain untuk papan usahanya. */
export const MEREK = { kopi: ['Kopi Tanggal Tua', 'Kopi Mulut Gang', 'Kopi Belum Lunas'], es: ['Es Sabar', 'Es Mulut Gang', 'Es Adem Ayem'], gorengan: ['Gorengan Bangkit', 'Gorengan Mulut Gang', 'Gorengan Lima Ribuan'] };
/** Penjaga menurut nomor upahnya di ATUR.usaha.upah. */
export const PENJAGA = [['wawan', 'Mas Wawan'], ['wawan', 'Mas Wawan'], ['dodi', 'Dodi'], ['rini', 'Rini']];
export const penjaganya = (u) => PENJAGA[u.upah] ?? PENJAGA[1];
export const upahnya = (u, i = u.upah) => ATUR.usaha.upah[i] + TINGKAT[u.tingkat].upah;
export const namaUsaha = (u) => u.merek ?? `${TINGKAT[u.tingkat].nama.toLowerCase()}mu`;
export const kaliUsaha = (u) => TINGKAT[u.tingkat].kali * (.85 + .6 * u.langganan / 100) * (u.saing === 'murah' ? .85 : 1);
/** Uang yang didapat kalau usahanya dijual sekarang. */
export const nilaiJual = (u) => (u.jenis ? Math.max(0, Math.round((u.tingkat === 1 ? u.modal : TINGKAT[u.tingkat].harga) / 2) - u.cicil) : 0);
const ubahLangganan = (u, n) => { u.langganan = Math.max(0, Math.min(100, Math.round(u.langganan + n))); };
const berubah = (g) => g.dispatchEvent(new Event('gerobak')), kirim = (g, dari, teks) => g.s.kantor.surat.push({ dari, hari: g.s.hari + 1, jam: 7, teks });
const kosongkan = (u) => Object.assign(u, { jenis: null, merek: null, tingkat: 1, tempat: 'gang', buka: false, langganan: A.awal, abai: 0, bahan: 0, cicil: 0, cicilSejak: 0, pegawai: null, saing: null, jatah: 0, modal: ATUR.usaha.modal, ganggu: {} });

/** Semua hasil usaha lewat sini: cicilannya dipotong dulu, sisanya ke pemain. */
export function setorUsaha(g, n, dari) {
  const u = g.s.usaha, potong = Math.min(u.cicil, Math.round(Math.max(0, n) * A.potong)); u.cicil -= potong; g.hasilUsaha(n - potong, dari); return potong;
}
export const kataCicil = (u, potong) => (potong ? ` ${rp(potong)} dipakai membayar cicilan${u.cicil ? `, sisanya ${rp(u.cicil)}` : '. Sekarang lunas'}.` : '');
/** Dipanggil sesudah pemain berjualan sendiri. */
export function sudahJaga(u) { u.abai = 0; ubahLangganan(u, A.sendiri); }

// ---- naik tingkat ----
export const berikutnya = (u) => (u.jenis ? TINGKAT[u.tingkat + 1] ?? null : null);
function naik(g, bayar, cicil) {
  const u = g.s.usaha, T = berikutnya(u); g.bayar(bayar, `Buka ${T.nama.toLowerCase()}`); Object.assign(u, { tingkat: u.tingkat + 1, tempat: 'gang', bahan: A.bahan, abai: 0, sejak: g.s.hari, buka: false, cicil: u.cicil + cicil, cicilSejak: cicil ? g.s.hari : u.cicilSejak }); g.namaBaik(1); berubah(g);
  return { adegan: g.adeganUsaha ? () => g.adeganUsaha(u.tingkat) : undefined, baris: [layar(u.tingkat === 2 ? `Gerobakmu pensiun. ${u.merek ?? 'Kiosmu'} sekarang punya atap, meja, dan papan nama sendiri.` : `${u.merek ?? 'Usahamu'} pindah ke ruko. Orang yang dulu menawar harga gerobakmu sekarang bertanya lowongan.`), layar(`Bahannya cukup untuk ${A.bahan} hari. Kalau habis, kamu harus belanja lagi. Kamu juga bisa mengangkat pegawai tetap, supaya usahanya buka sendiri tiap pagi.`), ...(cicil ? [layar(`Sisa cicilan ${rp(u.cicil)}, dipotong dari hasil usaha. Kalau belum lunas dalam ${A.tempo} hari, kamu kembali ke kios.`)] : [])] };
}
export function pilihanNaik(g) {
  const u = g.s.usaha, T = berikutnya(u); if (!T) return null; const kurang = T.langganan - u.langganan, kunci = u.cicil > 0 && `Lunasi cicilanmu dulu, sisa ${rp(u.cicil)}` || kurang > 0 && `Butuh ${T.langganan} langganan. Kamu baru punya ${u.langganan}` || u.buka === 'titip' && !u.pegawai && 'Tunggu titipannya selesai dulu';
  const isi = u.tingkat === 1 ? 'Kiosnya di depan Konter Pulsa yang sudah tutup. Pembeli lebih banyak, dan daganganmu aman dari hujan.' : 'Ruko bekas Konter Pulsa disewakan sampai akhir tahun. Dua lantai, dan papan namanya kelihatan dari jalan.', sisa = T.muka && bulat((T.harga - T.muka) * A.bunga);
  return { t: `Besarkan jadi ${T.nama.toLowerCase()}`, kunci, aksi: () => ({ baris: [layar(isi)], pilihan: [{ t: `Buka ${T.nama.toLowerCase()}, bayar lunas`, harga: T.harga, aksi: () => naik(g, T.harga, 0) }, ...(T.muka ? [{ t: `Bayar separuh dulu, sisanya ${rp(sisa)} dicicil`, harga: T.muka, aksi: () => naik(g, T.muka, sisa) }] : []), { t: 'Belum sekarang' }] }) };
}
/** Pilihan khusus kios dan ruko, ditambahkan ke percakapan gerobakku. */
export function pilihanKios(g) {
  const s = g.s, u = s.usaha, T = TINGKAT[u.tingkat]; if (u.tingkat < 2) return [];
  const angkat = (id, i, kata) => ({ t: `Angkat ${PENJAGA[i][1]}, upah ${rp(upahnya(u, i))} sehari`, kunci: u.pegawai === id && 'Sudah jadi pegawaimu', aksi: () => { u.pegawai = id; if (!u.buka && u.bahan > 0 && g.jam() < 13) g.titipGerobak(i); return { baris: [[id, kata], layar('Mulai sekarang usahamu buka sendiri tiap pagi, selama bahannya ada.')] }; } });
  return [
    { t: `Belanja bahan untuk ${A.bahan} hari`, harga: T.bahan, kunci: u.bahan > 4 && 'Tempat bahannya penuh', aksi: () => { g.bayar(T.bahan, 'Bahan jualan'); u.bahan += A.bahan; g.lewat(20); return { baris: [layar(`Bahannya sekarang cukup untuk ${u.bahan} hari.`)] }; } },
    u.buka === 'titip' && { t: 'Bantu melayani pembeli, satu jam', kunci: u.bantu === s.hari && 'Hari ini sudah' || s.tenaga < 15 && 'Kamu terlalu capek', aksi: () => { u.bantu = s.hari; g.lewat(60); g.lelah(6); ubahLangganan(u, A.bantu); return { baris: [layar(kocok(g, ['Kamu hafal pesanan tiga orang. Mereka senang sekali.', 'Seorang ibu bilang, baru kali ini pemiliknya sendiri yang melayani.', 'Kamu mengelap meja sambil mendengarkan cerita pembeli. Besok dia pasti datang lagi.'])[0]), layar(`Langgananmu sekarang ${u.langganan} orang.`)] }; } },
    { t: u.pegawai ? 'Ganti pegawai tetap' : 'Angkat pegawai tetap', kunci: u.buka === 'titip' && u.pegawai && 'Tunggu tutup dulu', aksi: () => ({ baris: [layar('Siapa yang menjaga tiap hari?')], pilihan: [
      angkat('wawan', 1, 'Tetap, Mas? Saya baru kali ini jadi pegawai tetap. Saya telepon istri dulu.'), nasibnya(g, 'dodi') === 'baik' && angkat('dodi', 2, 'Gue datang jam lima. Kalau gue telat, potong saja upah gue.'), nasibnya(g, 'rini') === 'baik' && angkat('rini', 3, 'Mas dulu menolong kuliah saya. Sekarang saya yang mengurus catatan uangnya, ya.'),
      u.pegawai && { t: 'Berhentikan, saya jaga sendiri', aksi: () => { u.pegawai = null; return { baris: [layar('Kamu akan menjaganya sendiri. Di hari kamu tidak datang, usahamu tutup.')] }; } }, { t: 'Tidak jadi' }].filter(Boolean) }) },
    { t: `Jual ${T.nama.toLowerCase()} ini`, kunci: u.buka === 'titip' && 'Masih ada yang menjaga', aksi: () => { const n = nilaiJual(u); return { baris: [layar(`Ada yang mau membelinya. Kamu akan menerima ${rp(n)}.`)], pilihan: [{ t: `Jual, terima ${rp(n)}`, aksi: () => { g.jualGerobak(); return { baris: [layar('Papan namanya kamu bawa pulang. Itu tidak ikut dijual.')] }; } }, { t: 'Tidak jadi' }] }; } }];
}

// ---- pagi dan malam ----
const NOMOR = { wawan: 1, dodi: 2, rini: 3 };
/** Pagi: pegawai tetap membuka usahanya sendiri. Dipanggil dari Hari.besok sesudah usahanya ditutup semalam. */
export function usahaPagi(g) { const u = g.s.usaha; if (u.jenis && u.pegawai && u.bahan > 0) { u.buka = 'titip'; u.upah = NOMOR[u.pegawai]; } if (u.saingSampai && g.s.hari > u.saingSampai) u.saing = u.saingSampai = null; }
/**
 * Hari yang dilewati tanpa dimainkan: usaha yang diurus di hari main terakhir tetap ada yang menjaga. Dipanggil siang hari, sebelum tamat().
 * Selama itu g.melompat berisi catatan lompatannya, supaya bahan tidak berkurang dan hari tutupnya tidak dihitung.
 */
export function urusUsaha(g) {
  const s = g.s, u = s.usaha, p = s.lapak; if (u.jenis && !u.abai && !u.buka) g.titipGerobak(u.upah ?? 1); if (p.jenis && !p.abai && !p.buka) g.titipLapak(p.upah ?? 1);
}
/** Malam: berapa hari usahanya ditinggal. Dipanggil sesudah hasil titipan disetor. */
export function usahaTutup(g) {
  const s = g.s, u = s.usaha; if (!u.jenis) return;
  if (g.melompat) { if (u.buka) ubahLangganan(u, A.lompat); }
  else if (u.buka === 'tutup') u.abai = 0;      // ditutup resmi karena mengurus izin
  else if (u.buka) { u.abai = 0; if (u.buka === 'titip') ubahLangganan(u, A.titip); if (u.tingkat > 1 && --u.bahan <= 0) { u.bahan = 0; kirim(g, 'agen', `Bahan jualan ${namaUsaha(u)} habis. Belanja lagi di tempat usahamu, kalau tidak, hari ini tutup.`); } }
  else if (u.sejak !== s.hari) {
    u.abai++; ubahLangganan(u, -Math.ceil(u.langganan * A.pergi)); if (u.abai >= A.abai) return bangkrut(g);
    kirim(g, 'tini', u.abai === 1 ? `Kemarin ${namaUsaha(u)} kok tutup? Ada yang mencari, terus beli di tempat lain. Kalau kamu sibuk, titipkan ke orang.` : `${namaUsaha(u)[0].toUpperCase()}${namaUsaha(u).slice(1)} sudah dua hari tutup. Bahannya mulai busuk. Kalau hari ini tutup lagi, usahamu bangkrut.`);
  }
  if (u.cicil > 0 && s.hari >= u.cicilSejak + A.tempo) {
    if (u.tingkat === 3) { Object.assign(u, { tingkat: 2, cicil: 0 }); kirim(g, 'agen', `Sudah ${A.tempo} hari dan cicilan rukonya belum lunas. Rukonya diambil lagi oleh pemiliknya. Barangmu sudah dipindah ke kios.`); }
    else { kosongkan(u); u.tawar = 'gagal'; g.dekat('tini', -1); kirim(g, 'tini', 'Gerobaknya saya ambil lagi, ya. Sudah dua minggu, cicilannya belum lunas. Saya tidak marah. Saya cuma butuh uangnya.'); }
    berubah(g);
  }
}
function bangkrut(g) {
  const s = g.s, u = s.usaha, T = TINGKAT[u.tingkat], nama = namaUsaha(u), n = Math.max(0, bulat((u.tingkat === 1 ? u.modal : T.harga) * A.sisa) - u.cicil); kosongkan(u); Object.assign(u, { bangkrut: s.hari, tawar: 'bangkrut' }); if (n) g.dapat(n, 'Sisa usaha yang bangkrut'); g.namaBaik(-1);
  kirim(g, 'tini', `${nama[0].toUpperCase()}${nama.slice(1)} bangkrut. Tiga hari tidak ada yang mengurus, dan langgananmu pindah semua.${n ? ` Barang sisanya laku ${rp(n)}.` : ''} Kalau mau mulai lagi, temui saya di warung.`); g.kabar(`${nama[0].toUpperCase()}${nama.slice(1)} bangkrut karena tidak diurus`, 'buruk'); berubah(g);
}

// ---- target terdekat ----
/** Setiap sumber mengembalikan null atau { nama, ket, maju, dari, awas? }. */
export function targetUsaha(g) {
  const u = g.s.usaha, T = berikutnya(u); if (!u.jenis) return null; const nama = TINGKAT[u.tingkat].nama;
  if (u.abai && !u.buka) return { nama, ket: `tutup ${u.abai} hari, buka sebelum bangkrut`, maju: A.abai - u.abai, dari: A.abai, awas: true };
  if (u.tingkat > 1 && u.bahan <= 0 && !u.buka) return { nama, ket: 'bahan habis, belanja dulu', maju: 0, dari: 1, awas: true };
  if (u.cicil) return { nama, ket: `sisa cicilan ${rp(u.cicil)}`, maju: Math.max(0, 1000 - u.cicil), dari: 1000 };
  if (!T) return u.langganan < 100 ? { nama, ket: `${u.langganan} dari 100 langganan`, maju: u.langganan, dari: 100 } : null;
  const perlu = T.muka ?? T.harga; if (g.s.uang < perlu) return { nama: T.nama, ket: `kurang ${rp(perlu - g.s.uang)}`, maju: Math.max(0, g.s.uang), dari: perlu };
  return u.langganan < T.langganan ? { nama: T.nama, ket: `kurang ${T.langganan - u.langganan} langganan`, maju: u.langganan, dari: T.langganan } : { nama: T.nama, ket: `sudah bisa dibuka, datangi ${nama.toLowerCase()}mu`, maju: 1, dari: 1 };
}
/** Target kerja ojek yang bisa dihitung, dengan kalimat pendek supaya muat di layar. Yang cuma satu langkah tidak ditampilkan. */
function targetOjek(g) { const t = targetKarier(g); if (!t || t.dari < 2) return null; const n = t.dari - t.maju; return { ...t, ket: t.dari >= 1000 ? n > 0 ? `kurang ${rp(n)}` : 'uangnya cukup' : `${n} pesanan lagi` }; }
/** Peringatan dan target usaha didahulukan. Yang belum punya usaha melihat target kerjanya. */
export const targetTerdekat = (g) => { const u = targetUsaha(g); const h0 = targetGelap(g), h = h0?.awas ? h0 : targetBeban(g) ?? h0; return h?.awas ? h : u?.awas ? u : h ?? u ?? targetOjek(g); };

// ---- gangguan: tiap kejadian sekali saja, dan yang berikutnya mengingat jawaban sebelumnya ----
export const senyum = (u) => ({ kopi: 'Kopi Senyum', es: 'Es Senyum', gorengan: 'Gorengan Senyum' })[u.jenis];
export const namaSaingan = (u) => (u.jenis && u.ganggu?.saing ? senyum(u) : null);
const jawab = (g, id, n) => { g.s.usaha.ganggu[id] = [n, g.s.hari]; berubah(g); };
export const GANGGU = [
  { id: 'jatah', nama: 'Bang Rompal di kiosmu', siapa: 'rompal', bisa: (u) => u.tingkat >= 2, node: (g, u) => ({ baris: [['rompal', 'Dulu gerobak, sekarang kios. Rezekimu lancar, ya. Biar tetap lancar, setor ke saya tiap hari.'], layar(`Dia minta ${rp(A.jatah)} setiap hari usahamu buka.`)], pilihan: [
    { t: `Setuju, ${rp(A.jatah)} tiap hari`, aksi: () => { u.jatah = A.jatah; jawab(g, 'jatah', 'bayar'); return { baris: [['rompal', 'Pintar. Nama kamu saya pindah ke halaman yang aman.'], layar('Setorannya dipotong dari hasil jualan tiap malam.')] }; } },
    { t: 'Tolak', aksi: () => { jawab(g, 'jatah', 'tolak'); ubahLangganan(u, -10); g.bayar(60, 'Kaca kios pecah', 'wajib'); return { baris: [['rompal', 'Tidak apa-apa. Saya orangnya sabar. Batu di tangan saya yang tidak.'], layar('Kaca kiosmu pecah, dan sepuluh langganan takut datang. Tapi kamu tidak perlu setor.')] }; } },
    { main: 'tolakIuran', t: 'Ajak pedagang lain menolak bersama', aksi: () => { if (g.s.nama >= ATUR.preman.warga || g.coba?.menang) { jawab(g, 'jatah', 'warga'); g.namaBaik(1); ubahLangganan(u, 5); return { baris: [layar('Bu Tini datang membawa sapu. Mas Yanto membawa sebelas temannya. Tidak ada yang bicara.'), ['rompal', 'Ramai, ya. Saya cuma mau beli.']] }; } u.jatah = A.jatah; jawab(g, 'jatah', 'bayar'); return { baris: [layar('Tidak ada yang keluar. Nama baikmu belum cukup, jadi mereka tidak berani membela.'), ['rompal', 'Teriaknya sudah? Mulai malam ini, setor.']] }; } }] }) },
  { id: 'tertib', nama: 'Petugas di kiosmu', siapa: 'hansip', bisa: (u) => u.tingkat >= 2 && !!u.ganggu.jatah, node: (g, u) => (u.izin === 'ada' ? { baris: [['hansip', 'Ada laporan kios ini berdiri tanpa izin. Boleh lihat suratnya?'], layar('Kamu menunjukkan surat izin dari Pak RT.'), ['hansip', 'Lengkap. Maaf mengganggu. Yang melapor tidak menulis namanya, tapi tulisannya saya kenal.']], pilihan: [{ t: 'Tidak apa-apa, Pak', aksi: () => { jawab(g, 'tertib', 'izin'); ubahLangganan(u, 5); return { baris: [layar('Pembeli yang melihat jadi lebih percaya. Langgananmu bertambah lima orang.')] }; } }] }
    : { baris: [['hansip', 'Ada laporan kios ini berdiri tanpa izin. Boleh lihat suratnya?'], ['kamu', 'Belum ada, Pak.']], pilihan: [
      { t: `Bayar denda ${rp(ATUR.usaha.denda)}`, aksi: () => { jawab(g, 'tertib', 'denda'); g.bayar(ATUR.usaha.denda, 'Denda kios', 'wajib'); return { baris: [['hansip', 'Ini kuitansinya. Tetap urus izinnya di Pak RT, supaya tidak kena lagi.']] }; } },
      { t: `Selipkan ${rp(ATUR.usaha.suap)}`, aksi: () => { jawab(g, 'tertib', 'suap'); g.bayar(ATUR.usaha.suap, 'Uang rokok', 'wajib'); g.s.jejakKotor++; return { baris: [['hansip', 'Wah, suratnya ternyata lengkap. Baru saja saya baca.'], layar('Lebih murah. Tapi ada yang memotret kalian dari seberang jalan.')] }; } },
      { t: 'Tutup hari ini, dan minta waktu', aksi: () => { jawab(g, 'tertib', 'tutup'); ubahLangganan(u, -6); u.buka = 'tutup'; berubah(g); return { baris: [['hansip', 'Baik. Saya kembali kalau suratnya masih belum ada.'], layar('Enam langgananmu beli di tempat lain. Tidak ada denda.')] }; } }] }) },
  { id: 'saing', nama: 'Saingan di seberang jalan', siapa: 'yanto', bisa: (u) => u.tingkat >= 3, node: (g, u) => ({ baris: [['yanto', `Sudah lihat seberang jalan? Ada ${senyum(u)}. Punya Senyum Rakyat, yang kantornya menagih kita itu.`], ['yanto', 'Harganya separuh harga kamu. Katanya cuma sampai kamu tutup.']], pilihan: [
    { t: 'Turunkan harga selama lima hari', aksi: () => { jawab(g, 'saing', 'murah'); u.saing = 'murah'; u.saingSampai = g.s.hari + 5; ubahLangganan(u, 8); return { baris: [layar('Untungmu berkurang selama lima hari, tapi langgananmu bertambah delapan orang.')] }; } },
    { t: 'Perbaiki rasa dan tempatnya', harga: 120, aksi: () => { jawab(g, 'saing', 'rasa'); g.bayar(120, 'Perbaiki ruko'); ubahLangganan(u, 12); return { baris: [['yanto', '(mencicipi) Nah. Yang di seberang rasanya seperti rapat.'], layar('Langgananmu bertambah dua belas orang.')] }; } },
    { t: 'Sebarkan kabar buruk tentang mereka', jalur: 'gelap', aksi: () => { jawab(g, 'saing', 'kabar'); g.s.jejakKotor += 2; ubahLangganan(u, 10); return { baris: [layar('Malam itu kabar soal lalat di minuman mereka sudah sampai ke tiga grup warga. Tidak ada yang bertanya fotonya diambil di mana.')] }; } }] }) },
  { id: 'saing2', nama: 'Kabar dari seberang jalan', siapa: 'yanto', bisa: (u) => u.tingkat >= 3 && !!u.ganggu.saing, node: (g, u) => ({ murah: { baris: [['yanto', `${senyum(u)} menurunkan harga lagi. Sekarang mereka rugi tiap gelas, tapi uangnya tidak habis-habis.`], layar('Kamu tidak bisa menang murah dari perusahaan yang boleh rugi. Tapi orang gang tetap datang ke tempatmu.')], pilihan: [{ t: 'Kita layani saja yang datang', aksi: () => { jawab(g, 'saing2', 0); ubahLangganan(u, 3); return { baris: [layar('Tiga orang yang sempat pindah sudah kembali.')] }; } }] },
    rasa: { baris: [['yanto', `${senyum(u)} tutup jam tujuh sekarang. Pegawainya beli makan di tempatmu, sembunyi-sembunyi.`]], pilihan: [{ t: 'Layani seperti yang lain', aksi: () => { jawab(g, 'saing2', 0); g.namaBaik(1); ubahLangganan(u, 6); return { baris: [layar('Mereka duduk di pojok, membelakangi jalan. Besoknya mereka membawa teman.')] }; } }] },
    kabar: { baris: [['yanto', `Tiga pegawai ${senyum(u)} diberhentikan karena kabar lalat itu. Satu di antaranya anak gang belakang.`], layar('Mas Yanto tidak menuduhmu. Dia cuma menatapmu agak lama.')], pilihan: [{ t: 'Akui, dan beri dia pekerjaan', aksi: () => { jawab(g, 'saing2', 1); g.namaBaik(1); g.s.jejakKotor = Math.max(0, g.s.jejakKotor - 1); g.bayar(60, 'Upah pegawai baru', 'wajib'); return { baris: [['yanto', 'Berani juga kamu mengaku. Saya panggil anaknya.']] }; } }, { t: 'Diam saja', aksi: () => { jawab(g, 'saing2', 0); g.namaBaik(-1); return { baris: [['yanto', 'Ya sudah. Saya cuma cerita.']] }; } }] } })[u.ganggu.saing[0]] },
];
/** Gangguan yang menunggu di tempat usaha sekarang, atau null. Paling cepat sehari sesudah naik tingkat atau sesudah kejadian sebelumnya. */
export function gangguanKini(g) {
  const s = g.s, u = s.usaha; if (!u.jenis || u.tingkat < 2 || s.hari <= u.sejak || s.buron || g.jam() < 6 || g.jam() > 18 || Object.values(u.ganggu).some(([, h]) => h >= s.hari)) return null;
  return GANGGU.find((q) => !u.ganggu[q.id] && !s.musuh[q.siapa] && q.bisa(u)) ?? null;
}

// ---- misi "Modal pertama": Bu Tini mengenalkan usaha ----
export const JAM_MODAL = [6, 15];
export const modalTerbuka = (g) => { const s = g.s, u = s.usaha; return !u.jenis && u.tawar !== 'tolak' && s.hari >= 3 && s.hari > u.bangkrut && !!s.tanda.kenalTini && !s.buron && !s.musuh.tini && !s.antar && !s.ojek && g.jam() >= JAM_MODAL[0] && g.jam() < JAM_MODAL[1]; };
const LADENI = [
  (lanjut) => ({ baris: [['pembeli', 'Kopi dua, gorengan tiga. Kopinya empat ribu, gorengannya seribu satu. Jadi berapa?']], pilihan: [['Rp11 ribu', true], ['Rp9 ribu', false], ['Rp15 ribu', false]].map(([t, benar]) => ({ t, aksi: () => lanjut(benar, [['pembeli', benar ? 'Pas. Cepat juga hitungnya.' : 'Coba hitung lagi pelan-pelan. Saya tunggu.']]) })) }),
  (lanjut) => ({ baris: [['pembeli', 'Saya buru-buru! Yang di depan saya lama sekali memilihnya.']], pilihan: [{ t: 'Layani yang antre duluan', aksi: () => lanjut(true, [layar('Dia mengomel, tapi tetap menunggu. Yang di depan tersenyum ke kamu.')]) }, { t: 'Dahulukan yang buru-buru', aksi: () => lanjut(false, [layar('Yang antre duluan menaruh gorengannya, lalu pergi.')]) }] }),
  (lanjut) => ({ baris: [['pembeli', 'Kemarin saya beli di sini, rasanya enak. Besok jualan lagi, kan?']], pilihan: [{ t: 'Besok ada lagi, Bu', aksi: () => lanjut(true, [['pembeli', 'Bagus. Saya paling malas cari tempat baru.'], layar('Orang yang datang lagi namanya langganan. Makin banyak langganan, makin besar hasilnya.')]) }, { t: 'Belum tahu', aksi: () => lanjut(false, [['pembeli', 'Yah. Kalau tidak pasti buka, saya cari yang lain.'], layar('Orang tidak suka datang ke tempat yang kadang tutup.')]) }] }),
];
export function misiModal(g) {
  const u = g.s.usaha, nanti = { t: 'Nanti saja, Bu' }, tolak = { t: 'Saya tidak mau berjualan', aksi: () => { u.tawar = 'tolak'; return { baris: [['tini', 'Ya sudah. Kalau berubah pikiran, Bang Udin di pasar juga jual gerobak bekas.']] }; } };
  if (u.tawar === 'coba') return tawaran(g, [['tini', 'Gerobaknya masih di belakang. Jadi mau kamu ambil?']], nanti, tolak);
  if (u.tawar === 'bangkrut' || u.tawar === 'gagal') return tawaran(g, [['tini', 'Usahamu yang kemarin sudah selesai. Saya juga dulu dua kali gagal sebelum warung ini jadi.'], ['tini', 'Di belakang masih ada gerobak. Kali ini jangan ditinggal, ya.']], nanti, tolak);
  return { baris: [['tini', 'Kamu capek ya, kerja ikut orang terus? Uangnya habis buat sewa.'], ['tini', 'Di belakang warung ada gerobak lama saya. Coba jualan satu jam di depan. Hasilnya buat kamu.']], pilihan: [{ t: 'Boleh, saya coba satu jam', kunci: g.s.tenaga < 15 && 'Kamu terlalu capek', aksi: () => {
    let baik = 0; const n = LADENI.map((f) => (lanjut) => f((ya, kata) => { baik += ya; return lanjut(kata); }));
    return rangkai(g, 20, n, () => { g.lelah(6); u.tawar = 'coba'; const uang = A.coba + baik * 5; g.dapat(uang, 'Coba jualan'); return tawaran(g, [layar(`Satu jam selesai. Kamu dapat ${rp(uang)}.`), ['tini', baik > 1 ? 'Kamu ada bakat. Satu jam segini. Kalau punya sendiri, uangnya masuk terus, dan bisa jadi kios. Kalau ramai, jadi ruko.' : 'Masih kaku, tapi nanti juga biasa. Kalau punya sendiri, bisa jadi kios. Kalau ramai, jadi ruko.']], nanti, tolak); });
  } }, nanti, tolak] };
}
const tawaran = (g, awal, nanti, tolak) => ({ baris: [...awal, ['tini', `Gerobaknya saya lepas ${rp(TINGKAT[1].harga)}. Kalau uangmu kurang, cicil saja ${rp(A.cicilTini)}, dipotong dari hasil jualan.`], ['tini', 'Tapi ingat. Usaha itu harus diurus. Kalau kamu sibuk, titipkan ke orang. Tiga hari tutup, habis.']], pilihan: [
  { t: 'Beli lunas', harga: TINGKAT[1].harga, aksi: () => pilihJenis(g, TINGKAT[1].harga, 0) }, { t: `Ambil dulu, cicil ${rp(A.cicilTini)}`, aksi: () => pilihJenis(g, 0, A.cicilTini) }, nanti, tolak] });
const JENIS = [['kopi', 'Kopi, ramai jam 5 sampai 10 pagi'], ['es', 'Es cendol, ramai jam 10 sampai 3 sore'], ['gorengan', 'Gorengan, ramai jam 2 siang sampai 8 malam']];
const pilihJenis = (g, bayar, cicil) => ({ baris: [['tini', 'Mau jualan apa?']], pilihan: JENIS.map(([id, t]) => ({ t, aksi: () => ({ baris: [layar('Papan namanya masih kosong. Mau ditulis apa?')], pilihan: MEREK[id].map((nama) => ({ t: nama, aksi: () => {
  g.beliGerobak(id, bayar, cicil); Object.assign(g.s.usaha, { merek: nama, tawar: 'jadi' }); g.dekat('tini', 1); berubah(g);
  return { adegan: g.adeganUsaha ? () => g.adeganUsaha(1) : undefined, baris: [['tini', `${nama}. Bagus. Kelihatan seperti usaha sungguhan.`], layar('Gerobakmu menunggu di mulut gang, dekat Konter Pulsa. Datangi untuk berjualan, atau titipkan ke orang.'), layar('Target berikutnya selalu terlihat di bawah uangmu.')] };
} })) }) })) });
