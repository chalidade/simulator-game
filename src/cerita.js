import { titikBeban } from './beban.js';
import { titikGelap } from './gelap.js';
import { giliranIbu, ingatSuara, malamIbu } from './pesan-suara.js';
import { ingatBabak, judulBabak, malamBabak, menungguBabak, pagiBabak, sambung, titikBabak } from './babak.js';
import { malamGantung, pagiGantung } from './gantung.js';
import { titikMini } from './misi-mini.js';
import { pagiJejak, tanyaTeori, titikJejak } from './bapak.js';
import { titikKenalan } from './giring.js';
import { titikBos } from './jalan.js';
import { kebakaranTerbuka, terbangun } from './kebakaran-data.js';
import { ingatNasib } from './nasib-warga.js';
import { hariMainBerikut } from './hari-main.js';
import { ATUR, ORANG, rp } from './data.js';
import { ingatRumah, rumahku } from './rumah.js';
import { titikKantor, ingatKantor } from './kantor.js';
import { TEMPAT } from './peta.js';
import { MEJA } from './isi-gedung.js';
import { denganJenjang, masihCicil, motorCicilan } from './milik.js';
import { titikKarier } from './jenjang.js';

// Cerita hari ke-2 sampai ke-7, dari Naskah Season 1 Babak 1. Hari ke-8 dan seterusnya ada di babak.js. Uang dalam ribuan rupiah.
// Keadaannya di s.cerita: { surat: antre | calo, kerja: ojol | pasar | parkir, giliran: hari terakhir masuk, kali, upah: terima | protes | malam, cicilan }
export const HARI_TERAKHIR = 31;      // Malam Penagihan, lalu ending
export const CERITA = {
  loket: { buka: 8, tutup: 15, antre: 30, batasAntre: 11, muka: 100, utang: 100 },
  tawaran: 15,                        // jam tiga orang datang ke warung
  cicilan: 125, tanpaSurat: 50,       // cicilan motor seminggu; tambahan kalau tidak punya surat domisili
  giliran: { pasar: { jam: [6, 13], lama: 5, upah: 110, lelah: 35 }, parkir: { jam: [8, 17], lama: 5, upah: 150, lelah: 15 } },
  upah: { terima: 50, protes: 100, malam: 150 }, bunga: .1, data: { bulan: 50, harian: 15 },
};
const C = CERITA, di = (id) => [TEMPAT[id].di[0], TEMPAT[id].di[1]];

// ---- hari ke-2: Loket Nomor 9 ----------------------------------------------------------------
function loket(g) {
  const s = g.s, L = C.loket, dapat = (cara) => { s.cerita.surat = cara; g.ambil('domisili'); };
  return {
    baris: [['layar', 'Kamu sampai di kantor Layanan warga. Ada sembilan meja pelayanan, tapi yang buka cuma satu. Nomor antreanmu 214. Yang sedang dilayani baru nomor 12.'], ['layar', 'Tulisan di dinding: “Tidak puas dengan pelayanan kami? Lapor ke meja nomor 3.” Meja nomor 3 tutup.'], ['petugas', 'Mau bikin surat domisili? Syaratnya bawa surat keterangan tempat tinggal.'], ['kamu', 'Itu mengurusnya di mana?'], ['petugas', 'Di sini. Syaratnya surat domisili.'], ['kamu', 'Jadi untuk punya suratnya, saya harus sudah punya suratnya?'], ['petugas', 'Betul. Saya juga bingung, tapi aturannya begitu. Berikutnya!'], ['layar', 'Di dekat pintu ada lelaki berjaket yang membawa map tebal. Namanya Mas Cepat. Dia calo, orang yang mengurus surat dengan bayaran.'], ['cepat', 'Susah, ya? Saya bisa bikinkan suratnya sekarang juga. Tapi bayar.']],
    pilihan: [
      { main: 'surat', t: 'Antre sendiri sampai sore', harga: L.antre, pokok: true, kunci: g.jam() > L.batasAntre && 'Antreannya tidak akan sampai ke kamu hari ini. Datang sebelum jam 11.00', aksi: () => {
        g.bayar(L.antre, 'Fotokopi dan meterai', 'pokok'); const rapi = s.baju.pakai === 'kemeja' && !g.bajuKotor(); g.lewat(15 * 60 + (rapi ? 25 : 55) - s.menit); g.lelah(25); s.sehat = Math.max(1, s.sehat - 1); dapat('antre'); g.namaBaik(1);
        return { baris: [['layar', 'Kamu bolak-balik ke tempat fotokopi, rumah Pak RT, dan kantor Layanan warga. Semuanya harus antre.'], ['rt', 'Saya tanda tangani suratnya, ya. Tapi kalau ada yang tanya, jangan bilang dari saya.'], ['kamu', 'Kan ada nama Bapak di situ.'], ['rt', 'Oh iya, benar. Ya sudah.'], ...(rapi ? [['petugas', 'Silakan, Pak. Bapak pegawai kantor, ya? Saya dahulukan.'], ['layar', 'Karena kamu memakai kemeja rapi, kamu dilayani setengah jam lebih cepat. Surat domisilimu jadi.']] : [['layar', 'Jam empat kurang lima, surat domisilimu akhirnya jadi.']])] };
      } },
      { t: `Lewat Mas Cepat, ${rp(L.muka + L.utang)}, separuhnya nanti`, harga: L.muka, aksi: () => {
        g.bayar(L.muka, 'Surat lewat calo'); g.utang(L.utang, 'Mas Cepat, sisa surat'); g.lewat(10); s.jejakKotor++; dapat('calo');
        return { baris: [['layar', 'Sepuluh menit kemudian suratnya jadi. Namamu benar, tapi tanggal lahirmu salah. Di surat itu kamu dua tahun lebih tua.'], ['kamu', 'Ini salah, Mas.'], ['cepat', 'Anggap saja bonus. Kamu jadi bisa pensiun lebih cepat.']] };
      } },
      { t: 'Nanti saja', aksi: () => { s.cerita.nanti = true; return { baris: [['layar', 'Kamu tidak jadi antre, dan membuang nomor antreanmu. Seorang ibu memungutnya.'], ['warga', 'Buat saya saja, ya. Nomor saya masih 367.']] }; } }],
  };
}

// ---- hari ke-3: Kerja Pertama ----------------------------------------------------------------
function kerjaPertama(g) {
  const s = g.s, c = s.cerita, masuk = (k) => { c.kerja = k; }, tambah = c.surat ? 0 : C.tanpaSurat;
  return {
    baris: [['tini', 'Teh yang kemarin belum kamu bayar, ya. Makanya, cepat cari kerja.'], ['dodi', 'Jadi ojol saja. Motornya bisa dicicil, dan uangnya dapat tiap hari.'], ['tini', 'Di pasar juga ada kerja mengangkut barang. Capek, tapi bayarannya pasti.'], ['layar', 'Bang Rompal, lelaki berkemeja bunga, datang mendekatimu. Orang-orang di warung langsung diam.'], ['rompal', 'Kerja sama Abang saja, jaga parkir di depan ruko. Tidak ada izinnya, tapi uangnya paling besar.']],
    pilihan: [
      { t: `Ojol, motornya cicil ${rp(C.cicilan)} seminggu`, harga: tambah || undefined, aksi: () => {
        if (tambah) g.bayar(tambah, 'Biaya tanpa surat domisili'); masuk('ojol'); if (!motorCicilan(g)) return { baris: [['layar', 'Kamu mendaftar pakai motormu sendiri, jadi tidak perlu mencicil.'], ['yanto', 'Wah, sudah punya motor sendiri. Kalau mau narik, nyalakan aplikasinya dari ponselmu.']] };
        return denganJenjang(g, { baris: [...(tambah ? [['layar', `Karena kamu tidak punya surat domisili, kamu harus bayar biaya tambahan ${rp(tambah)}.`]] : c.surat === 'calo' ? [['layar', 'Petugas cicilan membaca tanggal lahir yang salah di suratmu, lalu melihat wajahmu. “Bapak awet muda, ya.”']] : []), ['layar', 'Petugas cicilan menyerahkan kunci motor. Gantungannya berlogo bibir tersenyum, logo perusahaan pinjaman Senyum Rakyat.'], ['layar', '“Tanda tangan di sini, Pak. Bagian dendanya tidak usah dibaca, nanti Bapak sedih.”'], ['yanto', 'Motormu parkir di pangkalan saja, sama motor kami. Motor gue juga masih dicicil. Kita saling jaga.'], ['layar', 'Motor ini milikmu. Kalau mau narik, buka Kendaraan di ponsel.']] });
      } },
      { t: 'Angkut barang di pasar', aksi: () => { masuk('pasar'); g.namaBaik(1); return { baris: [['tini', 'Besok pagi, temui Mandor Gino di pasar. Jangan pakai baju bagus, nanti kotor.']] }; } },
      { t: 'Jaga parkir liar', aksi: () => { masuk('parkir'); g.namaBaik(-1); s.jejakKotor++; return { baris: [['layar', 'Bang Rompal memberimu rompi oranye untuk jaga parkir. Di punggungnya ada logo Senyum Rakyat yang dicoret spidol.'], ['rompal', 'Tugas kamu gampang. Waktu orang mau pulang, datangi, lalu minta dua ribu.'], ['kamu', 'Kalau mereka enggak mau bayar?'], ['rompal', '(tersenyum) Kalau lihat Abang, mereka pasti mau.']] }; } },
      { t: 'Nanti saja' }],
  };
}

// ---- masuk kerja tiap hari -------------------------------------------------------------------
const PERTAMA = {
  pasar: [['layar', 'Kamu mengangkut karung bertuliskan “Beras bantuan. Tidak untuk dijual.” Tapi karungnya kamu antar ke kios penjual beras.'], ['gino', 'Tulisannya enggak usah dibaca. Angkat saja.'], ['layar', 'Sesudah kerja, para kuli mengajakmu makan bersama. Nasi mereka cuma sedikit, tapi mereka tetap berbagi.']],
  parkir: [['layar', 'Orang pertama yang membayar parkir ternyata pelamar kerja yang kamu temui di ruko di hari pertama. Dia ingat wajahmu.'], ['pelamar', 'Oh, kamu sudah dapat kerja juga, ya.']],
};
const LAGI = {
  pasar: [[['gino', 'Jalanmu sudah miring. Istirahat dulu kalau capek.']], [['layar', 'Kamu mulai hafal kios mana yang bayarnya lancar, dan mana yang cuma berjanji.']], [['gino', 'Hari ini tiga kuli enggak masuk. Karungnya tetap sebanyak biasa, jadi kamu angkut lebih banyak.']]],
  parkir: [[['layar', 'Seorang bapak memberimu dua ribu sambil bilang terima kasih. Padahal kamu tidak membantu apa-apa.']], [['layar', 'Hujan turun. Kamu menutup jok motor orang dengan kardus. Kali ini kamu merasa kerjamu ada gunanya.']], [['layar', 'Ada yang pergi tanpa membayar. Bang Rompal mencatat nomor pelatnya di buku kecil.']]],
};
function giliran(g, k) {
  const s = g.s, c = s.cerita, K = C.giliran[k], j = g.jam(), pertama = !c.kali;
  const kunci = s.buron ? 'Wajahmu ada di grup warga' : c.giliran === s.hari ? 'Hari ini sudah' : j < K.jam[0] ? `Mulai jam ${String(K.jam[0]).padStart(2, '0')}.00` : j > K.jam[1] ? `Kesiangan. Datang sebelum jam ${K.jam[1]}.00` : s.antar || s.ojek ? 'Selesaikan dulu pesananmu' : s.motor.ada || s.sewaan ? 'Kembalikan dulu kendaraannya' : s.jualan ? 'Selesaikan dulu jualanmu' : g.penuh() ? 'Tanganmu penuh' : s.tenaga < K.lelah ? 'Kamu terlalu capek. Makan dulu' : s.sehat < 3 && 'Kamu sedang sakit. Istirahat dulu';
  return { baris: [k === 'pasar' ? ['gino', 'Truknya sudah datang. Kamu kuat kerja hari ini?'] : ['layar', 'Rompi parkirmu tergantung di pagar ruko. Kamu bisa mulai jaga parkir sekarang.']], pilihan: [
    { main: k === 'pasar' ? 'karung' : 'parkir', t: `${k === 'pasar' ? 'Angkut karung' : 'Jaga parkir'} (${K.lama} jam, ${rp(K.upah)})`, kunci, aksi: () => {
      const isi = pertama ? PERTAMA[k] : LAGI[k][c.kali % 3]; c.giliran = s.hari; c.kali = (c.kali ?? 0) + 1; g.lewat(K.lama * 60); g.lelah(K.lelah); if (pertama && k === 'pasar') g.makan(12, 1); g.dapat(K.upah, k === 'pasar' ? 'Angkut di pasar' : 'Jaga parkir'); if (k === 'parkir' && c.kali % 2 === 0) { g.namaBaik(-1); s.jejakKotor++; }
      return { baris: isi };
    } }, { t: 'Nanti' }] };
}

// ---- hari ke-6: Upah Dipotong ----------------------------------------------------------------
function upah(g) {
  const s = g.s, c = s.cerita, U = C.upah, bos = { ojol: 'yanto', pasar: 'gino', parkir: 'rompal' }[c.kerja], untuk = 'Upah seminggu', satu = { ojol: 'aplikasi', pasar: 'pasar', parkir: 'parkiran' }[c.kerja];
  return {
    baris: [['layar', 'Hari ini hari bayaran. Bonus mingguanmu harusnya Rp150 ribu, tapi yang mau diberikan cuma Rp50 ribu.'], { ojol: ['layar', 'Kata aplikasi ojol, uangmu dipotong biaya aplikasi dan biaya layanan.'], pasar: ['gino', 'Dipotong uang kebersihan pasar. Iya, saya tahu, pasarnya memang masih kotor.'], parkir: ['rompal', 'Dipotong uang sewa rompi. Rompinya nanti harus kamu kembalikan. Uangnya enggak kembali.'] }[c.kerja], ['yanto', 'Potongannya naik sedikit tiap minggu. Karena naiknya pelan, enggak ada yang protes.']],
    pilihan: [
      { t: `Terima saja, ${rp(U.terima)}`, aksi: () => { c.upah = 'terima'; g.dapat(U.terima, untuk); return { baris: [['layar', 'Kamu menerima uangnya tanpa protes. Minggu depan potongannya mungkin naik lagi.']] }; } },
      { main: 'protes', t: 'Protes bersama (4 jam)', kunci: c.kerja === 'parkir' && s.nama < 2 ? 'Nama baikmu belum cukup. Tidak ada yang mau ikut' : g.jam() > 19 && 'Orang-orang sudah pulang', aksi: () => { c.upah = 'protes'; g.lewat(240); g.dapat(U.protes, untuk); g.namaBaik(1); if (c.kerja === 'parkir') g.s.tanda.rompalDicatat = true; return { baris: [['layar', 'Kamu dan lima orang lain berhenti kerja setengah hari. Kalian duduk bersama dan menuntut upah penuh.'], ['yanto', 'Kita rugi setengah hari. Tapi sekarang kita saling kenal, dan bisa saling bantu.'], ['layar', 'Protes kalian berhasil. Setengah potongannya dikembalikan. Alasan mereka: “Ada kesalahan sistem.”'], ...(bos === 'rompal' ? [['rompal', 'Kompak, ya. (menulis enam nama di bukunya) Abang ingat nama kalian semua.']] : [])] }; } },
      { main: 'lembur', t: `Ambil giliran malam, ${rp(U.malam)}`, kunci: s.sehat < 4 && 'Badanmu menolak', aksi: () => { c.upah = 'malam'; c.begadang = s.hari; g.dapat(U.malam, untuk); s.sehat = Math.max(1, s.sehat - 2); g.kabar('Sehatmu turun', 'buruk'); g.lelah(40); return { baris: [['layar', `Malam ini kamu kerja di ${satu} sampai subuh. Uangnya dibayar sekarang, tapi besok kamu akan kurang tidur.`], ['tini', 'Mukamu pucat sekali. Jangan sering-sering begadang. Ini, minum teh dulu.']] }; } }],
  };
}

// ---- semua yang bisa didatangi ---------------------------------------------------------------
const bosDi = { ojol: [-4.75, 2.1], pasar: di('pasar'), parkir: di('ruko') };
/** Titik cerita yang sedang terbuka: { id, nama, di, r, siapa, node, wajib }. wajib: jadi tujuan di layar. hadir: warga yang menunggu di situ dan letaknya, null kalau di mana saja di dekatnya. */
export function titikCerita(g) {
  const s = g.s, c = s.cerita, j = g.jam(), l = []; if (s.buron || s.tamat) return l; if (s.hari < 2) return titikKenalan(g); l.push(...titikBabak(g), ...titikKantor(g), ...titikBos(g), ...titikJejak(g), ...titikMini(g), ...titikKarier(g)); l.push(...titikBeban(g)); const gelap = titikGelap(g);
  if (!c.surat && j >= C.loket.buka && j < C.loket.tutup) l.push({ id: 'loket', nama: 'Urus surat domisili', di: MEJA.kelurahan, r: 1.9, siapa: 'petugas', node: loket, wajib: s.hari === 2 && !c.nanti });
  if (!c.kerja && s.hari >= 3 && j >= C.tawaran && j < 22) l.push({ id: 'kerja', nama: 'Tawaran kerja', di: [1.0, -2.2], r: 2, siapa: 'tini', hadir: { rompal: [-.75, -3.1], dodi: [-.6, -1.2] }, node: kerjaPertama, wajib: !s.kantor.kerja });
  if (c.kerja && !c.upah && s.hari >= 6 && j >= 14 && j < 21) l.push({ id: 'upah', nama: 'Ambil upah', di: bosDi[c.kerja], r: c.kerja === 'ojol' ? 2.2 : 3.2, siapa: { ojol: 'yanto', pasar: 'gino', parkir: 'rompal' }[c.kerja], hadir: c.kerja === 'parkir' ? { rompal: null } : undefined, node: upah, wajib: hariUpah(s) });
  const K = C.giliran[c.kerja]; if (K && s.hari >= 4 && c.giliran !== s.hari && j >= K.jam[0] && j <= K.jam[1]) l.push({ id: 'giliran', nama: c.kerja === 'pasar' ? 'Angkut karung' : 'Jaga parkir', di: bosDi[c.kerja], r: 3.2, siapa: c.kerja === 'pasar' ? 'gino' : 'rompal', hadir: c.kerja === 'pasar' ? undefined : { rompal: null }, node: (h) => giliran(h, c.kerja), wajib: true });
  // Bang Rompal cuma satu orang: urusan jalan gelap menunggu selama dia dipakai cerita lain
  const rompal = l.some((t) => t.siapa === 'rompal' || t.hadir && 'rompal' in t.hadir); l.push(...gelap.filter((t) => t.id !== 'gelap' || !rompal));
  return l;
}
/** Upah minggu pertama dibagikan mulai tanggal 6. Yang memainkan Season 1 dari awal mengambilnya di hari ke-7. */
const hariUpah = (s) => s.hari === 6 || s.hari === 7;
/** Tanggal sewa berikutnya, kalau jatuhnya sebelum atau tepat di hari main berikutnya. null: belum perlu dipikirkan. */
export function tagihanDekat(g) { const h = g.s.hari, n = h + 7 - h % 7; return g.hargaSewa() && g.s.sewa.status !== 'jalan' && n <= 28 && n <= hariMainBerikut(h) ? n : null; }
/** Kalimat tujuan dari cerita, atau null kalau hari ini bebas. */
export function tujuanCerita(g) {
  const s = g.s, c = s.cerita, j = g.jam(), t = titikCerita(g).find((q) => q.wajib); if (t?.tujuan) return t.tujuan; if (s.hari < 2) return null;
  if (t) return { loket: 'Urus surat domisili di Layanan warga, sebelum jam 15.00. Bisa naik bis B', kerja: 'Ada tiga tawaran kerja untukmu. Datang ke warung Bu Tini', upah: 'Hari ini bayaran. Ambil upahmu di tempat kerja', giliran: c.kerja === 'pasar' ? 'Masuk kerja: temui Mandor Gino di pasar, sebelum jam 13.00' : 'Masuk kerja: jaga parkir di depan ruko, sebelum jam 17.00' }[t.id];
  const nanti = menungguBabak(g); if (nanti) return nanti;
  if (s.hari === 2 && !c.surat && !c.nanti && j < C.loket.buka) return 'Pak RT menyuruhmu mengurus surat domisili. Layanan warga buka jam 08.00';
  if (s.hari >= 3 && s.hari < 8 && !c.kerja && !s.kantor.kerja && j < C.tawaran) return `Sore nanti ada yang mencari pekerja di warung Bu Tini. Sebelum itu, waktumu bebas`;
  if (s.hari >= 4 && c.kerja === 'ojol' && s.milik.motor && !s.narik && !s.narikSendiri && j < ATUR.jamPinjam) return 'Cari penumpang ojek pakai motormu sendiri. Buka Kendaraan di ponsel';
  if (hariUpah(s) && c.kerja && !c.upah && j < 14) return 'Hari ini bayaran, dibagikan jam dua siang. Sebelum itu, waktumu bebas';
  const sewa = tagihanDekat(g); if (sewa && j < 19 && (sewa === s.hari + 1 || j >= 17)) return `${sewa === s.hari + 1 ? 'Besok' : `Tanggal ${sewa}`} malam ${g.kataSewa()} minggu berikutnya, ${rp(g.hargaSewa())}. Siapkan dari sekarang`;
  return null;
}

// ---- pagi dan malam --------------------------------------------------------------------------
/** Yang terjadi semalam: keluar dari kantor polisi, diusir, kecurian, jawaban dari pertanyaan semalam, dan jejak baru. */
export function awalPagi(g) {
  const s = g.s, c = s.cerita, k = s.kemarin, awal = k.sel ? [['polisi', 'Kamu boleh pulang. Tanda tangan dulu di sini.'], ['layar', 'Kopermu dikembalikan polisi. Isinya masih lengkap.']] : c.begadang === s.hari - 1 ? [['layar', 'Semalam kamu kerja sampai subuh. Kamu cuma tidur dua jam.']] : s.sehat <= 1 ? [['layar', 'Kamu sakit, dan baru bisa bangun jam sembilan.']] : [];
  if (g.melompat); else if (s.rumah.usir === s.hari && s.rumah.sita) awal.push(['layar', 'Cicilan rumahmu dua kali tidak dibayar. Haji Mamat mengambil rumahnya lagi, dan uang mukamu hangus.'], ['layar', 'Kamu tidur di bangku terminal lagi, sampai kamu dapat tempat baru.']); else if (s.rumah.usir === s.hari) awal.push(['layar', 'Di atas kopermu ada kertas: “Maaf, kamu sudah dua minggu tidak bayar sewa.”'], ['layar', 'Kamu diusir. Malam ini kamu bisa tidur di bangku terminal, sampai kamu dapat tempat baru.']); if (s.rumah.hilang?.[0] === s.hari) awal.push(['layar', `Waktu kamu tidur, seseorang mengambil ${rp(s.rumah.hilang[1])} dari saku kopermu.`]);
  awal.push(...pagiGantung(g), ...pagiJejak(g)); return awal;
}
export function pagi(g) {
  const s = g.s, c = s.cerita, awal = awalPagi(g), babak = pagiBabak(g), teori = tanyaTeori(g), usir = s.rumah.usir === s.hari ? { adegan: 'kisah-usir' } : {}; if (babak) { const n = { ...babak, baris: [...awal, ...babak.baris, ...tagihanPagi(g)], ...usir }; return teori ? sambung(g, n, () => teori) : n; }
  const isi = {
    2: [['layar', 'Hari kedua. Pak RT, ketua warga di sini, mengetuk pintumu.'], ['rt', 'Kamu warga baru, ya? Tolong urus surat domisili. Itu surat bukti kamu tinggal di sini. Mengurusnya di kantor Layanan warga, jam delapan pagi sampai jam tiga sore.']],
    3: [['layar', 'Hari ketiga. Kamu belum punya pekerjaan tetap, dan uangmu terus berkurang.'], ['dodi', '(dari balik tembok) Bro, nanti sore jam tiga ke warung. Ada yang lagi cari pekerja.']],
    4: { ojol: [['layar', 'Hari keempat. Sekarang kamu punya motor untuk ngojol. Cicilannya masih panjang.']], pasar: [['layar', 'Hari keempat. Hari ini kamu mulai kerja di pasar. Mandor Gino menunggumu.']], parkir: [['layar', 'Hari keempat. Hari ini kamu mulai jaga parkir di depan ruko.']] }[c.kerja] ?? (s.kantor.kerja ? [['layar', 'Hari keempat. Kamu punya kerja kantoran. Jangan sampai terlambat absen.']] : [['layar', 'Hari keempat. Kamu belum punya pekerjaan tetap. Tawaran di warung masih berlaku nanti sore.']]),
    5: [['layar', 'Hari kelima. Di luar, warga sedang kerja bakti membersihkan selokan.']],
    6: [['layar', 'Hari keenam. Hari ini upahmu dibayar. Hitung dulu sebelum pulang.']],
    7: [['layar', 'Hari ketujuh. Seminggu yang lalu kamu turun dari bus dengan satu koper.'], ...(c.kerja && !c.upah ? [['layar', 'Hari ini upahmu dibayar, mulai jam dua siang. Hitung dulu sebelum pulang.']] : []), [rumahku(g).siapa, s.rumah.id ? g.hargaSewa() ? `Pagi. Jangan lupa, malam ini jam delapan bayar ${g.kataSewa()} untuk minggu depan. ${rp(g.hargaSewa())}.` : 'Pagi. Enak, ya, punya rumah sendiri. Tidak ada yang menagih sewa.' : 'Permisi, Mas. Bangkunya mau saya bersihkan. Jangan tidur di sini terus.']],
  }[s.hari] ?? (s.hari % 7 === 0 && g.hargaSewa() ? [['layar', `Hari ke-${s.hari}. Hari ini waktunya bayar ${g.kataSewa()} lagi.`], [rumahku(g).siapa, `Malam ini jam delapan bayar ${g.kataSewa()}, ya. ${rp(g.hargaSewa())}. Harganya belum saya naikkan.`]] : [['layar', `Hari ke-${s.hari}. ${PAGI_LAIN[s.hari % PAGI_LAIN.length]}`]]);
  return { ...usir, baris: [...awal, ...isi, ...cicilan(g)] };
}
const cicilan = (g) => (g.s.hari % 7 === 0 && masihCicil(g.s) ? [['layar', `Cicilan motor minggu ini masuk ke daftar utangmu: ${rp(C.cicilan)}.`]] : []);
const tagihanPagi = (g) => [...(g.s.hari % 7 === 0 && g.hargaSewa() ? [[rumahku(g).siapa, `Jangan lupa, malam ini jam delapan bayar ${g.kataSewa()}. ${rp(g.hargaSewa())}.`]] : []), ...cicilan(g)];
const PAGI_LAIN = ['Air keran cuma keluar sedikit. Kamu mandi cepat-cepat.', 'Tukang sayur lewat. Harga cabai naik lagi.', 'Dodi menyanyi keras-keras di kamar mandi. Satu gang mendengarnya.', 'Ada iklan pinjaman uang di bawah pintumu. Kamu membuangnya.', 'Kipas anginmu rusak lagi. Kamu memukulnya, lalu menyala lagi.', 'Seekor kucing tidur di atas motor tetangga. Tidak ada yang tega membangunkannya.'];
const MALAM_LAIN = ['Kamu menghitung sisa uangmu, lalu tidur.', 'Di kamar sebelah, Dodi masih main slot di ponselnya.', 'Hujan turun sebentar. Kamu menaruh ember di bawah atap yang bocor.', 'Dari jauh terdengar suara bis terakhir. Sesudah itu gang jadi sepi.', 'Bu Tini menutup warung. Dia masih menghitung siapa saja yang belum bayar.'];
const penutupMalam = (g) => { const l = malamGantung(g); return { baris: l.length ? l : [['layar', MALAM_LAIN[g.s.hari % MALAM_LAIN.length]]], selesai: () => g.tamat() }; };
/** Percakapan sebelum tidur, hari ke-2 dan seterusnya. */
export function malam(g) {
  if (kebakaranTerbuka(g)) return terbangun(g, () => malam(g));
  const s = g.s, c = s.cerita, selesai = () => g.tamat(); const babak = malamBabak(g) ?? (s.hari < HARI_TERAKHIR && giliranIbu(g) ? malamIbu(g) : null); if (babak) return s.hari === HARI_TERAKHIR ? babak : sambung(g, babak, () => penutupMalam(g));
  if (s.hari !== 7) return penutupMalam(g);
  const jujur = s.ibu === 'jujur', tutup = [['ibu', '(batuk lama sekali) Enggak apa-apa, Nak. Cuma kena debu.'], ['layar', 'Telepon ditutup. Kamu khawatir. Batuk Ibu lebih lama dari minggu lalu.'], ['layar', 'Di seberang gang ada spanduk baru dari Senyum Rakyat. Tulisannya: “Segera dibangun di sini: apartemen impian Anda.”'], ['layar', 'Kalau apartemen itu jadi dibangun, gang ini bisa digusur.'], ...malamGantung(g)];
  return {
    adegan: 'rumah-7',
    baris: [['layar', 'Malam hari. Kamu membagi uangmu di lantai: untuk sewa, makan, dan ongkos. ' + (s.uang >= 200 ? 'Masih ada sedikit sisa, tapi minggu depan semuanya harus dibayar lagi.' : 'Sesudah itu tidak ada sisanya.')], ['layar', { ojol: 'Seminggu ini kamu narik ojol keliling kota. Capek, tapi kamu mulai hafal jalannya.', pasar: 'Punggungmu sakit karena mengangkut karung. Tapi orang-orang pasar sudah hafal namamu.', parkir: 'Uang dari jaga parkir paling banyak. Tapi sekarang Bu Tini tidak pernah menawarimu teh lagi.' }[c.kerja] ?? (s.kantor.kerja ? 'Baru seminggu, dan kamu sudah punya meja di kantor.' : 'Sudah seminggu, dan kamu belum punya pekerjaan tetap.')], ['ibu', jujur ? 'Masih mau bertahan di sana, Nak?' : 'Tetangga Ibu tanya, kantormu di lantai berapa, Nak?']],
    pilihan: jujur
      ? [{ t: '“Masih, Bu.”', aksi: () => { g.dekat('ibu', 1); return { baris: [['ibu', 'Ya sudah. Ibu juga bertahan di sini. Kita sama-sama kuat, ya.'], ...tutup], sesudah: 'rumah-7-tutup', sesudahBaris: 3, selesai }; } }, { t: '“Tidak tahu, Bu.”', aksi: () => { g.dekat('ibu', 1); return { baris: [['ibu', 'Enggak apa-apa. Bapakmu dulu juga selalu jawab begitu.'], ...tutup], sesudah: 'rumah-7-tutup', sesudahBaris: 3, selesai }; } }]
      : [{ t: '“Lantai bawah, Bu.”', aksi: () => { s.ibu = 'baik'; return { baris: [['ibu', 'Oh, lantai bawah. Bagus, enggak capek naik tangga.'], ...tutup], sesudah: 'rumah-7-tutup', sesudahBaris: 3, selesai }; } }, { t: '“Kantornya bohong, Bu.”', aksi: () => { s.ibu = 'jujur'; g.dekat('ibu', 1); return { baris: [['ibu', 'Ibu sudah tahu dari hari pertama. Suaramu lain kalau kamu bohong.'], ...tutup], sesudah: 'rumah-7-tutup', sesudahBaris: 3, selesai }; } }],
  };
}

/** Yang diingat di layar akhir hari. */
export function ingatCerita(g) {
  const s = g.s, c = s.cerita, h = s.hari; if (h < 2) return [];
  return [
    ...ingatKantor(g), ...ingatRumah(g), ...ingatBabak(g), ingatSuara(g), ...ingatNasib(g),
    h === 2 && (c.surat === 'antre' ? 'Kamu sudah punya surat domisili yang sah.' : c.surat === 'calo' ? 'Surat domisilimu dari calo. Tanggal lahirnya salah dua tahun.' : 'Kamu belum punya surat domisili. Tanpa surat itu, beberapa urusan jadi lebih mahal.'),
    h === 3 && !c.surat && c.kerja === 'ojol' && 'Kamu bayar biaya tambahan karena tidak punya surat domisili.',
    h === 3 && !c.kerja && 'Tiga tawaran kerja masih menunggu jawabanmu di warung.',
    h >= 4 && C.giliran[c.kerja] && c.giliran !== h && `Hari ini kamu tidak masuk kerja di ${c.kerja === 'pasar' ? 'pasar' : 'parkiran'}.`,
    s.tanda.tempoLewat && 'Batas tiga hari dari Bu Ida sudah habis, dan sewamu belum lunas.', s.tanda.nebeng && 'Bu Tini tahu kamu memakai wifinya tanpa izin. Sandinya dia ganti.',
    hariUpah(s) && { terima: 'Kamu tidak protes, jadi potongan upahmu bisa naik lagi.', protes: 'Protes kalian berhasil. Setengah potongan upah dikembalikan.', malam: 'Kamu kerja sampai subuh, dan sehatmu turun.' }[c.upah], s.tanda.rompalDicatat && 'Bang Rompal mencatat nama enam orang yang protes, termasuk namamu.',
    h % 7 === 0 && s.tanda.bunga && `Utangmu kena bunga 10 persen, jadi ${rp(g.totalUtang())}.`, h === 7 && masihCicil(s) && 'Cicilan motormu masih panjang.',
  ].filter(Boolean);
}
export function judulHari(g) {
  const s = g.s, c = s.cerita;
  return { 2: c.surat === 'antre' ? ['Sah tinggal di sini', 'Kamu antre seharian, dan sekarang kamu punya surat domisili resmi.'] : c.surat === 'calo' ? ['Dua tahun lebih tua', 'Suratmu jadi dalam sepuluh menit lewat calo. Tanggal lahirnya salah, dan sisa bayarnya jadi utang.'] : ['Belum punya surat', 'Kamu sudah tinggal di sini, tapi belum punya surat buktinya.'],
    3: c.kerja ? ['Punya pekerjaan', 'Bukan pekerjaan yang kamu cari di hari pertama. Tapi yang ini sungguhan.'] : ['Belum pilih kerja', 'Ada tiga tawaran kerja di warung, dan belum ada yang kamu ambil.'],
    4: ['Waktu bebas', 'Kamu mengatur sendiri kerja dan istirahatmu hari ini.'], 5: ['Hari biasa', 'Hari ini tidak ada masalah besar. Di gang ini, itu kabar baik.'],
    6: c.upah === 'protes' ? ['Protes berhasil', 'Setengah potongan upahmu kembali, karena kalian protes bersama.'] : ['Hari bayaran', 'Upahmu sudah dibayar, dengan harga yang harus kamu tanggung.'],
    7: ['Babak 1 selesai', s.sewa.status === 'lunas' ? 'Kamu berhasil bertahan seminggu, dan sewamu lunas.' : 'Kamu berhasil bertahan seminggu, tapi sewamu belum lunas.'] }[s.hari] ?? (judulBabak(g) ?? (s.hari === HARI_TERAKHIR ? ['Sebulan di gang', 'Kamu datang membawa satu koper, dan tidak kenal siapa-siapa. Sekarang satu gang tahu namamu.'] : s.kantor.kerja?.masuk === s.hari ? ['Pulang kerja', 'Kamu naik bis bersama orang-orang lain yang juga capek pulang kerja.'] : s.usaha.buka ? ['Bos kecil', 'Kamu punya usaha sendiri. Untung dan ruginya kamu yang tanggung.'] : [['Hari biasa', 'Hari ini tidak ada masalah besar. Di gang ini, itu kabar baik.'], ['Masih bertahan', 'Kota ini keras, tapi kamu masih di sini.'], ['Satu hari lagi', 'Satu hari lewat lagi, dan kamu makin dikenal di gang ini.']][s.hari % 3]));
}
/** Nama di daftar utang yang temponya tiga hari. */
export const TEMPO = 'Sewa, tempo tiga hari';
export const kenalUtang = (nama) => (/^Sewa/.test(nama) ? 'ida' : /Tini/.test(nama) ? 'tini' : /Yanto/.test(nama) ? 'yanto' : ORANG[nama] ? nama : null);
