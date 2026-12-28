import { MALAM, ingatBabak, judulBabak, malamBabak, menungguBabak, pagiBabak, sambung, titikBabak } from './babak.js';
import { titikBos } from './jalan.js';
import { ingatNasib } from './nasib-warga.js';
import { ATUR, ORANG, rp } from './data.js';
import { ingatRumah, rumahku } from './rumah.js';
import { titikKantor, ingatKantor } from './kantor.js';
import { TEMPAT } from './peta.js';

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
    baris: [['layar', 'Ada sembilan loket. Yang buka satu: nomor 9. Nomor antreanmu 214. Layar menunjukkan 012.'], ['layar', '“Kepuasan Anda prioritas kami. Survei kepuasan ada di loket 3. Loket 3 tutup.”'], ['petugas', 'Surat domisili syaratnya surat keterangan tempat tinggal.'], ['kamu', 'Itu mengurusnya di mana?'], ['petugas', 'Di sini. Syaratnya surat domisili.'], ['kamu', 'Jadi untuk punya suratnya, saya harus sudah punya suratnya?'], ['petugas', 'Nah, Bapak Ibu yang cepat paham begini yang kami suka. Berikutnya.'], ['layar', 'Di dekat pintu, seorang lelaki berjaket membawa map tebal. Di mapnya ada stiker logo bibir tersenyum.'], ['cepat', 'Muter-muter, ya? Sama saya lurus.']],
    pilihan: [
      { t: 'Antre sendiri sampai sore', harga: L.antre, pokok: true, kunci: g.jam() > L.batasAntre && 'Antreannya tidak akan sampai ke kamu hari ini. Datang sebelum jam 11.00', aksi: () => {
        g.bayar(L.antre, 'Fotokopi dan meterai', 'pokok'); const rapi = s.baju.pakai === 'kemeja' && !g.bajuKotor(); g.lewat(15 * 60 + (rapi ? 25 : 55) - s.menit); g.lelah(25); s.sehat = Math.max(1, s.sehat - 1); dapat('antre'); g.namaBaik(1);
        return { baris: [['layar', 'Kamu bolak-balik antara loket, fotokopi, dan rumah Pak RT. Di fotokopi, antreannya juga pakai nomor.'], ['rt', 'Saya tanda tangan, ya. Tapi kalau ada yang tanya, jangan bilang saya.'], ['kamu', 'Kan ada nama Bapak di situ.'], ['rt', 'Oh iya. (menghela napas) Ya sudah.'], ...(rapi ? [['petugas', 'Silakan, Bapak. (melihat kemejamu, lalu berkasmu) Oh. Silakan, Mas.'], ['layar', 'Kemeja putihmu menghemat setengah jam. Suratmu dicap.']] : [['layar', 'Jam empat kurang lima, suratmu dicap.']])] };
      } },
      { t: `Lewat Mas Cepat, ${rp(L.muka + L.utang)}, separuhnya nanti`, harga: L.muka, aksi: () => {
        g.bayar(L.muka, 'Surat lewat calo'); g.utang(L.utang, 'Mas Cepat, sisa surat'); g.lewat(10); s.jejakKotor++; dapat('calo');
        return { baris: [['layar', 'Sepuluh menit kemudian suratnya jadi. Namamu benar. Tanggal lahirmu mundur dua tahun.'], ['kamu', 'Ini salah, Mas.'], ['cepat', 'Itu bonus. Pensiunnya lebih cepat.']] };
      } },
      { t: 'Nanti saja', aksi: () => { s.cerita.nanti = true; return { baris: [['layar', 'Kamu membuang nomor antrean. Seorang ibu memungutnya.'], ['warga', 'Makasih, ya. Nomor saya 367.']] }; } }],
  };
}

// ---- hari ke-3: Kerja Pertama ----------------------------------------------------------------
function kerjaPertama(g) {
  const s = g.s, c = s.cerita, masuk = (k) => { c.kerja = k; }, tambah = c.surat ? 0 : C.tanpaSurat;
  return {
    baris: [['tini', 'Teh kemarin belum dibayar. Bukan nagih, cuma menyebut.'], ['dodi', 'Narik ojol aja. Motornya bisa cicil. Sehari dapat, besok kaya.'], ['tini', 'Di pasar lagi butuh orang angkut. Capek, tapi uangnya jelas.'], ['layar', 'Seorang lelaki berkemeja bunga duduk di sebelahmu. Warung mendadak sepi.'], ['rompal', 'Orang baru, ya? Abang yang urus parkir depan. Santai, enggak usah takut. Yang takut biasanya yang punya salah.']],
    pilihan: [
      { t: `Ojol, motornya cicil ${rp(C.cicilan)} seminggu`, harga: tambah || undefined, aksi: () => {
        if (tambah) g.bayar(tambah, 'Biaya tanpa surat domisili'); masuk('ojol');
        return { baris: [...(tambah ? [['layar', `Kamu tidak punya surat domisili. Ada biaya untuk itu: ${rp(tambah)}. Namanya “biaya kepercayaan”.`]] : c.surat === 'calo' ? [['layar', 'Petugas cicilan membaca suratmu, lalu wajahmu, lalu suratmu lagi. “Awet muda, ya, Pak.”']] : []), ['layar', 'Petugas cicilan menyerahkan kunci. Gantungannya logo bibir tersenyum.'], ['layar', '“Tanda tangan di sini, di sini, dan di sini. Yang ini jangan dibaca, nanti sedih.”'], ['yanto', 'Parkir di pangkalan saja. Sesama yang dicicil harus saling jaga.']] };
      } },
      { t: 'Angkut barang di pasar', aksi: () => { masuk('pasar'); g.namaBaik(1); return { baris: [['tini', 'Besok pagi, cari Mandor Gino. Jangan pakai baju bagus. Kamu punya baju bagus?']] }; } },
      { t: 'Jaga parkir liar', aksi: () => { masuk('parkir'); g.namaBaik(-1); s.jejakKotor++; return { baris: [['layar', 'Bang Rompal memakaikan rompi oranye ke badanmu. Di punggungnya ada bekas logo bibir tersenyum yang dicoret spidol.'], ['rompal', 'Tugas kamu gampang. Pas orang datang, menghilang. Pas orang mau pulang, muncul.'], ['kamu', 'Kalau mereka enggak mau bayar?'], ['rompal', '(tersenyum) Pasti mau.']] }; } },
      { t: 'Pikir-pikir dulu' }],
  };
}

// ---- masuk kerja tiap hari -------------------------------------------------------------------
const PERTAMA = {
  pasar: [['layar', 'Karung beras di punggungmu bercap logo bibir tersenyum, tulisannya: “Bantuan. Tidak untuk dijual.” Kamu mengangkutnya ke kios penjual beras.'], ['gino', 'Jangan dibaca, diangkat.'], ['layar', 'Sorenya, para kuli mengajakmu makan bareng. Nasinya satu bungkus untuk berdua, tetapi mereka tetap mengajak.']],
  parkir: [['layar', 'Pengendara pertama yang membayar adalah pelamar kerja dari ruko kemarin. Dia mengenalimu.'], ['pelamar', 'Oh. Kamu keterima juga.']],
};
const LAGI = {
  pasar: [[['gino', 'Karungnya sama. Yang beda kamu, agak miring.']], [['layar', 'Kamu mulai hafal kios mana yang membayar dengan senyum, dan mana yang benar-benar membayar.']], [['gino', 'Hari ini tiga orang enggak datang. Karungnya datang semua.']]],
  parkir: [[['layar', 'Seorang bapak menyerahkan dua ribu sambil bilang terima kasih. Kamu tidak tahu untuk apa. Dia juga.']], [['layar', 'Hujan sebentar. Kamu menutup jok orang dengan kardus. Yang ini hampir terasa seperti pekerjaan.']], [['layar', 'Ada yang pergi tanpa membayar. Buku kecil Bang Rompal mencatat pelatnya, bukan kamu.']]],
};
function giliran(g, k) {
  const s = g.s, c = s.cerita, K = C.giliran[k], j = g.jam(), pertama = !c.kali;
  const kunci = s.buron ? 'Wajahmu ada di grup warga' : c.giliran === s.hari ? 'Hari ini sudah' : j < K.jam[0] ? `Mulai jam ${String(K.jam[0]).padStart(2, '0')}.00` : j > K.jam[1] ? `Kesiangan. Datang sebelum jam ${K.jam[1]}.00` : s.antar || s.ojek ? 'Selesaikan dulu pesananmu' : s.motor.ada || s.sewaan ? 'Kembalikan dulu kendaraannya' : s.jualan ? 'Daganganmu mau ditaruh di mana' : g.penuh() ? 'Tanganmu penuh' : s.tenaga < K.lelah ? 'Kamu terlalu capek. Makan dulu' : s.sehat < 3 && 'Badanmu menolak. Istirahat dulu';
  return { baris: [k === 'pasar' ? ['gino', 'Truknya sudah datang. Punggungmu?'] : ['layar', 'Rompi oranye itu tergantung di pagar ruko. Hangat, kena matahari.']], pilihan: [
    { t: `${k === 'pasar' ? 'Angkut karung' : 'Jaga parkir'} (${K.lama} jam, ${rp(K.upah)})`, kunci, aksi: () => {
      const isi = pertama ? PERTAMA[k] : LAGI[k][c.kali % 3]; c.giliran = s.hari; c.kali = (c.kali ?? 0) + 1; g.lewat(K.lama * 60); g.lelah(K.lelah); if (pertama && k === 'pasar') g.makan(12, 1); g.dapat(K.upah, k === 'pasar' ? 'Angkut di pasar' : 'Jaga parkir'); if (k === 'parkir' && c.kali % 2 === 0) { g.namaBaik(-1); s.jejakKotor++; }
      return { baris: isi };
    } }, { t: 'Nanti' }] };
}

// ---- hari ke-6: Upah Dipotong ----------------------------------------------------------------
function upah(g) {
  const s = g.s, c = s.cerita, U = C.upah, bos = { ojol: 'yanto', pasar: 'gino', parkir: 'rompal' }[c.kerja], untuk = 'Upah seminggu', satu = { ojol: 'aplikasi', pasar: 'pasar', parkir: 'parkiran' }[c.kerja];
  return {
    baris: [['layar', 'Tanggal 6. Hari bayaran. Bonus mingguanmu harusnya Rp150 ribu. Jumlahnya kurang.'], { ojol: ['layar', 'Potongan aplikasi, potongan layanan, potongan untuk layar yang menjelaskan potongan.'], pasar: ['gino', 'Dipotong uang kebersihan. (melihat lantai pasar) Belum kelihatan, memang.'], parkir: ['rompal', 'Dipotong uang rompi. Rompinya nanti dibalikin, uangnya enggak.'] }[c.kerja], ['yanto', 'Tiap minggu naik dikit. Kalau naiknya pelan, orang enggak bangun.']],
    pilihan: [
      { t: `Terima saja, ${rp(U.terima)}`, aksi: () => { c.upah = 'terima'; g.dapat(U.terima, untuk); return { baris: [['layar', 'Kamu melipat uangnya. Lipatannya jadi lebih tipis dari biasanya.']] }; } },
      { t: 'Protes bersama (4 jam)', kunci: c.kerja === 'parkir' && s.nama < 2 ? 'Tidak ada yang mau duduk di sebelahmu' : g.jam() > 19 && 'Sudah pada pulang', aksi: () => { c.upah = 'protes'; g.lewat(240); g.dapat(U.protes, untuk); g.namaBaik(1); if (c.kerja === 'parkir') g.s.tanda.rompalDicatat = true; return { baris: [['layar', 'Enam orang berhenti kerja setengah hari dan duduk di tempat yang sama. Tidak ada yang berteriak.'], ['yanto', 'Setengah hari hilang. Tapi baru kali ini gue tahu nama kalian.'], ['layar', 'Setengah potongan dikembalikan. Alasannya: kesalahan sistem.'], ...(bos === 'rompal' ? [['rompal', 'Kompak, ya. (menulis enam nama) Abang suka yang kompak.']] : [])] }; } },
      { t: `Ambil giliran malam, ${rp(U.malam)}`, kunci: s.sehat < 4 && 'Badanmu menolak', aksi: () => { c.upah = 'malam'; c.begadang = s.hari; g.dapat(U.malam, untuk); s.sehat = Math.max(1, s.sehat - 2); g.kabar('Sehatmu turun', 'buruk'); g.lelah(40); return { baris: [['layar', `Malam ini kamu akan kerja di ${satu} sampai subuh. Uangnya dibayar di depan, tidurnya dibayar belakangan.`], ['tini', 'Kamu itu tidur apa pingsan? (menggeser teh) Bedanya di niat.']] }; } }],
  };
}

// ---- semua yang bisa didatangi ---------------------------------------------------------------
const bosDi = { ojol: [-4.75, 2.1], pasar: di('pasar'), parkir: di('ruko') };
/** Titik cerita yang sedang terbuka: { id, nama, di, r, siapa, node, wajib }. wajib: jadi tujuan di layar. */
export function titikCerita(g) {
  const s = g.s, c = s.cerita, j = g.jam(), l = []; if (s.hari < 2 || s.buron || s.tamat) return l; l.push(...titikBabak(g), ...titikKantor(g), ...titikBos(g));
  if (!c.surat && j >= C.loket.buka && j < C.loket.tutup) l.push({ id: 'loket', nama: 'Loket nomor 9', di: di('layanan'), r: 3.2, siapa: 'petugas', node: loket, wajib: s.hari === 2 && !c.nanti });
  if (!c.kerja && s.hari >= 3 && j >= C.tawaran && j < 22) l.push({ id: 'kerja', nama: 'Tawaran kerja', di: [2.3, -3.3], r: 1.5, siapa: 'tini', node: kerjaPertama, wajib: !s.kantor.kerja });
  if (c.kerja && !c.upah && s.hari >= 6 && j >= 14 && j < 21) l.push({ id: 'upah', nama: 'Ambil upah', di: bosDi[c.kerja], r: c.kerja === 'ojol' ? 2.2 : 3.2, siapa: { ojol: 'yanto', pasar: 'gino', parkir: 'rompal' }[c.kerja], node: upah, wajib: s.hari === 6 });
  const K = C.giliran[c.kerja]; if (K && s.hari >= 4 && c.giliran !== s.hari && j >= K.jam[0] && j <= K.jam[1]) l.push({ id: 'giliran', nama: c.kerja === 'pasar' ? 'Angkut karung' : 'Jaga parkir', di: bosDi[c.kerja], r: 3.2, siapa: c.kerja === 'pasar' ? 'gino' : 'rompal', node: (h) => giliran(h, c.kerja), wajib: true });
  return l;
}
/** Kalimat tujuan dari cerita, atau null kalau hari ini bebas. */
export function tujuanCerita(g) {
  const s = g.s, c = s.cerita, j = g.jam(), t = titikCerita(g).find((q) => q.wajib); if (s.hari < 2) return null;
  if (t?.tujuan) return t.tujuan;
  if (t) return { loket: 'Urus surat domisili di Layanan warga, sebelum jam 15.00. Bisa naik bis B', kerja: 'Ada tiga orang mencari pekerja. Datangi warung Bu Tini', upah: 'Hari bayaran. Datangi tempat kerjamu', giliran: c.kerja === 'pasar' ? 'Masuk kerja: temui Mandor Gino di pasar, sebelum jam 13.00' : 'Masuk kerja: jaga parkir di depan ruko, sebelum jam 17.00' }[t.id];
  const nanti = menungguBabak(g); if (nanti) return nanti;
  if (s.hari === 2 && !c.surat && !c.nanti && j < C.loket.buka) return 'Pak RT menyuruhmu mengurus surat domisili. Layanan warga buka jam 08.00';
  if (s.hari >= 3 && s.hari < 8 && !c.kerja && !s.kantor.kerja && j < C.tawaran) return `Sore nanti ada yang mencari pekerja di warung Bu Tini. Sebelum itu, waktumu bebas`;
  if (s.hari >= 4 && c.kerja === 'ojol' && !s.motorKe && j < ATUR.jamPinjam) return 'Narik pakai motormu sendiri. Kuncinya di Mas Yanto, tanpa setoran';
  if (s.hari === 6 && c.kerja && !c.upah && j < 14) return 'Hari ini bayaran, dibagikan jam dua siang. Sebelum itu, waktumu bebas';
  if (s.hari % 7 === 6 && s.rumah.id && s.sewa.status !== 'jalan' && j < 19) return `Besok malam sewa minggu berikutnya, ${rp(g.hargaSewa())}. Siapkan dari sekarang`;
  return null;
}

// ---- pagi dan malam --------------------------------------------------------------------------
export function pagi(g) {
  const s = g.s, c = s.cerita, k = s.kemarin, awal = k.sel ? [['polisi', 'Boleh pulang. Tanda tangan di sini. Bukan, itu daftar tamu.'], ['layar', 'Kopermu dikembalikan. Isinya lengkap, urutannya beda.']] : c.begadang === s.hari - 1 ? [['layar', 'Kamu pulang waktu orang lain berangkat. Tidurmu dua jam.']] : s.sehat <= 1 ? [['layar', 'Kamu baru bisa berdiri jam sembilan. Badanmu yang memutuskan, bukan kamu.']] : [];
  if (s.rumah.usir === s.hari) awal.push(['layar', 'Kuncimu tidak masuk ke lubangnya. Bukan kuncinya yang salah.'], ['layar', 'Kopermu sudah di luar, ditutup rapi. Di atasnya ada kertas: “Maaf. Dua minggu.”'], ['layar', 'Terminal buka dua puluh empat jam. Kamu ingat bangku panjangnya, dari hari pertama.']); if (s.rumah.hilang?.[0] === s.hari) awal.push(['layar', `Waktu kamu tidur, seseorang mengambil ${rp(s.rumah.hilang[1])} dari saku kopermu. Dia menutup lagi ritsletingnya.`]);
  const babak = pagiBabak(g); if (babak) return { ...babak, baris: [...awal, ...babak.baris, ...tagihanPagi(g)] };
  const isi = {
    2: [['layar', 'Hari kedua. Ada ketukan di pintu, pelan sekali, seperti minta maaf.'], ['rt', 'Warga baru, ya? Surat domisilinya diurus. Di Layanan warga, jam delapan sampai jam tiga. Kalau ditanya siapa yang menyuruh, jangan bilang saya.']],
    3: [['layar', 'Hari ketiga. Di dinding ada bekas kalender yang dicabut. Pakunya masih ada, barangkali harinya juga.'], ['dodi', '(dari balik tembok) Bro, sore ke warung. Katanya ada yang nyari orang. Bukan nagih, nyari beneran.']],
    4: { ojol: [['layar', 'Hari keempat. Di sakumu ada kunci motor. Motornya milikmu, 1 persen.']], pasar: [['layar', 'Hari keempat. Jam segini pasar sudah hampir selesai bangun.']], parkir: [['layar', 'Hari keempat. Rompi oranye itu menyala walau lampu kamarmu mati.']] }[c.kerja] ?? (s.kantor.kerja ? [['layar', 'Hari keempat. Seragammu kemeja, alatmu kartu yang harus berbunyi.']] : [['layar', 'Hari keempat. Kamu belum punya pekerjaan tetap. Kasurmu juga belum punya bentuk tetap.']]),
    5: [['layar', 'Hari kelima. Dari luar terdengar sapu, cangkul, dan orang-orang yang menunjuk selokan.']],
    6: [['layar', 'Tanggal 6. Seluruh gang memeriksa dompet pada jam yang sama.']],
    7: [['layar', 'Hari ketujuh. Seminggu yang lalu kamu turun dari bus dengan satu koper.'], [rumahku(g).siapa, s.rumah.id ? `Pagi. Minggu kedua mulai besok, bayarnya malam ini. ${rp(g.hargaSewa())}. Jam delapan.` : 'Permisi, Mas. Bangkunya mau dipel.']],
  }[s.hari] ?? (s.hari % 7 === 0 && s.rumah.id ? [['layar', `Hari ke-${s.hari}. Minggu di kalender merah, di dompetmu juga.`], [rumahku(g).siapa, `Besok minggu baru. ${rp(g.hargaSewa())}, malam ini, jam delapan. Saya enggak naikkan. Belum.`]] : [['layar', `Hari ke-${s.hari}. ${PAGI_LAIN[s.hari % PAGI_LAIN.length]}`]]);
  return { baris: [...awal, ...isi, ...cicilan(g)] };
}
const cicilan = (g) => (g.s.hari % 7 === 0 && g.s.cerita.kerja === 'ojol' ? [['layar', `Cicilan motor minggu ini masuk ke daftar utangmu: ${rp(C.cicilan)}.`]] : []);
const tagihanPagi = (g) => [...(g.s.hari % 7 === 0 && g.s.rumah.id ? [[rumahku(g).siapa, `Jangan lupa, malam ini sewa. ${rp(g.hargaSewa())}, jam delapan.`]] : []), ...cicilan(g)];
const PAGI_LAIN = ['Air keran keluar setengah. Kamu juga.', 'Tukang sayur menyebut harga cabai seperti menyebut nama orang yang sudah pergi.', 'Dodi menyanyi di kamar mandi. Nadanya naik, airnya turun.', 'Ada kertas di bawah pintu. Iklan pinjaman. Yang ini diantar langsung.', 'Kipasmu berputar ke kiri. Kemarin ke kanan. Kamu memutuskan itu kemajuan.', 'Kucing gang tidur di atas motor orang. Dia tidak mencicil apa-apa.'];
const MALAM_LAIN = ['Kamu menghitung hari di kalender, lalu menghitung uang. Yang satu bertambah.', 'Di kamar sebelah, Dodi bilang “sekali lagi”. Itu yang ketujuh.', 'Hujan sebentar. Embernya sudah tahu tempatnya.', 'Dari jauh terdengar bis terakhir. Kosong, tapi tetap berhenti di semua halte.', 'Bu Tini menutup warung sambil menghitung bon. Hitungannya sampai namamu.'];
const KE_BESOK = {
  2: [['layar', 'Kamu baru memejamkan mata waktu musik riang terdengar dari kamar sebelah. Musiknya menang. Dodi tidak.']],
  3: [['layar', 'Dari luar ada yang mencentang pintu satu per satu. Di depan pintumu, langkahnya berhenti lebih lama.']],
  4: [['layar', 'Grup RT berbunyi sebelas kali. Semuanya jempol, untuk pesan yang belum dikirim.']],
  5: [['layar', 'Di pangkalan, Mas Yanto menghitung uang dua kali. Hitungan kedua lebih sedikit.']],
  6: [['ida', '(lewat di depan pintu) Besok malam jam delapan. Saya cuma menyebut.']],
};
const penutupMalam = (g) => ({ baris: MALAM[g.s.hari] ?? KE_BESOK[g.s.hari] ?? [['layar', MALAM_LAIN[g.s.hari % MALAM_LAIN.length]]], selesai: () => g.tamat() });
/** Percakapan sebelum tidur, hari ke-2 dan seterusnya. */
export function malam(g) {
  const s = g.s, c = s.cerita, selesai = () => g.tamat(); const babak = malamBabak(g); if (babak) return s.hari === HARI_TERAKHIR ? babak : sambung(g, babak, () => penutupMalam(g));
  if (s.hari !== 7) return penutupMalam(g);
  const jujur = s.ibu === 'jujur', tutup = [['ibu', '(batuk, lebih lama dari yang pertama) Debu. Di sini debunya banyak.'], ['layar', 'Telepon ditutup. Dari luar terdengar Dodi bersorak, lalu mengumpat.'], ['layar', 'Di seberang gang, seseorang mengganti spanduk pudar itu dengan yang baru. Logonya sama, senyumnya lebih lebar. Tulisannya: “Segera hadir: hunian impian Anda.”'], ['layar', 'Kata “Anda” di spanduk itu jelas bukan untuk warga gang ini.']];
  return {
    adegan: 'rumah-7',
    baris: [['layar', 'Malam. Kamu menyusun uang di lantai: untuk tempat tidur, makan, ongkos. Tumpukan terakhir tidak kebagian nama.'], ['layar', { ojol: 'Minggu ini kamu keliling kota. Yang kaya jaraknya.', pasar: 'Punggungmu sakit. Tapi ada yang memanggil namamu waktu pulang.', parkir: 'Uangnya paling banyak malam ini. Bu Tini tidak menawarkan teh.' }[c.kerja] ?? (s.kantor.kerja ? 'Seminggu, dan kamu punya meja. Lacinya terkunci sejak pegawai sebelumnya.' : 'Seminggu, dan belum ada yang menyebutmu pegawai. Ada yang menyebutmu “yang kamar tiga itu”.')], ['ibu', jujur ? 'Masih mau bertahan di sana, Nak?' : 'Tetangga tanya, gedungmu lantai berapa.']],
    pilihan: jujur
      ? [{ t: '“Masih, Bu.”', aksi: () => { g.dekat('ibu', 1); return { baris: [['ibu', 'Ya sudah. Ibu juga bertahan. Kita lomba.'], ...tutup], sesudah: 'rumah-7-tutup', selesai }; } }, { t: '“Tidak tahu, Bu.”', aksi: () => { g.dekat('ibu', 1); return { baris: [['ibu', 'Tidak tahu itu juga jawaban. Bapakmu dulu pakai yang itu terus.'], ...tutup], sesudah: 'rumah-7-tutup', selesai }; } }]
      : [{ t: '“Lantai bawah, Bu.”', aksi: () => { s.ibu = 'baik'; return { baris: [['ibu', 'Bagus. Kalau banjir gampang keluar.'], ...tutup], sesudah: 'rumah-7-tutup', selesai }; } }, { t: '“Kantornya bohong, Bu.”', aksi: () => { s.ibu = 'jujur'; g.dekat('ibu', 1); return { baris: [['ibu', 'Ibu tahu dari hari pertama. Kamu kalau bohong suaranya rapi.'], ...tutup], sesudah: 'rumah-7-tutup', selesai }; } }],
  };
}

/** Yang diingat di layar akhir hari. */
export function ingatCerita(g) {
  const s = g.s, c = s.cerita, h = s.hari; if (h < 2) return [];
  return [
    ...ingatKantor(g), ...ingatRumah(g), ...ingatBabak(g), ...ingatNasib(g),
    h === 2 && (c.surat === 'antre' ? 'Suratmu sah. Pak RT masih berharap tidak ada yang membaca namanya.' : c.surat === 'calo' ? 'Menurut negara, kamu dua tahun lebih tua.' : 'Kamu belum punya surat domisili. Secara resmi kamu tidak tinggal di sini.'),
    h === 3 && !c.surat && c.kerja === 'ojol' && 'Kamu membayar “biaya kepercayaan”. Kepercayaannya belum datang.',
    h === 3 && !c.kerja && 'Tiga tawaran kerja masih menunggu jawabanmu di warung.',
    h >= 4 && C.giliran[c.kerja] && c.giliran !== h && `Tempatmu di ${c.kerja === 'pasar' ? 'pasar' : 'parkiran'} diisi orang lain hari ini.`,
    s.tanda.tempoLewat && 'Tempo tiga harimu habis. Bu Ida menghitungnya tepat.', h === 5 && s.tanda.nebeng && 'Bu Tini mengganti sandi wifinya.',
    h === 6 && { terima: 'Potongan itu akan naik lagi minggu depan. Dikit.', protes: 'Enam orang sekarang saling tahu nama.', malam: 'Kamu berutang tidur pada badanmu sendiri.' }[c.upah], s.tanda.rompalDicatat && 'Enam nama ada di buku kecil Bang Rompal. Satu di antaranya namamu.',
    h % 7 === 0 && s.tanda.bunga && `Utangmu tumbuh 10 persen, jadi ${rp(g.totalUtang())}.`, h === 7 && c.kerja === 'ojol' && 'Motormu sekarang milikmu 2 persen.',
  ].filter(Boolean);
}
export function judulHari(g) {
  const s = g.s, c = s.cerita;
  return { 2: c.surat === 'antre' ? ['Sah tinggal di sini', 'Suratnya hangat dari mesin fotokopi. Alamatnya kamar dua kali tiga, tapi ada capnya.'] : c.surat === 'calo' ? ['Dua tahun lebih tua', 'Jalan pintasnya sepuluh menit. Sisanya dicicil.'] : ['Belum ada di peta', 'Kamu tinggal di sini, makan di sini, berutang di sini. Buktinya belum ada.'],
    3: c.kerja ? ['Punya pekerjaan', 'Bukan yang di foto lowongan. Tapi yang ini orangnya ada.'] : ['Masih menimbang', 'Tiga tawaran, tiga alasan untuk belum menjawab.'],
    4: ['Waktu bebas', 'Kerja keras tidak akan mengkhianati hasil. Hasil sedang rapat.'], 5: ['Hari biasa', 'Tidak ada yang runtuh hari ini. Di gang ini, itu termasuk kabar baik.'],
    6: c.upah === 'protes' ? ['Kesalahan sistem', 'Setengahnya kembali. Yang kembali utuh cuma nama enam orang.'] : ['Lipatan tipis', 'Kamu menghitungnya sekali lagi, barangkali tadi salah. Tidak salah.'],
    7: ['Babak 1 selesai', s.sewa.status === 'lunas' ? 'Seminggu, dan kamu masih di sini. Sewanya lunas. Di kota ini, itu prestasi.' : 'Seminggu, dan kamu masih di sini. Kertas di pintumu juga.'] }[s.hari] ?? (judulBabak(g) ?? (s.hari === HARI_TERAKHIR ? ['Sebulan di gang', 'Kamu turun dari bus dengan satu koper. Sekarang kopernya masih satu, dan orang-orang di sini tahu namamu.'] : s.kantor.kerja?.masuk === s.hari ? ['Pulang kerja', 'Orang di bis tidak saling melihat. Semuanya melihat jam.'] : s.usaha.buka ? ['Bos kecil', 'Bosnya kamu. Yang dimarahi juga kamu.'] : [['Hari biasa', 'Tidak ada yang runtuh hari ini. Di gang ini, itu termasuk kabar baik.'], ['Masih di sini', 'Kota ini tidak memperhatikan. Gangnya memperhatikan.'], ['Satu hari lagi', 'Kalendernya berkurang satu lembar. Kamu bertambah satu cerita.']][s.hari % 3]));
}
/** Nama di daftar utang yang temponya tiga hari. */
export const TEMPO = 'Sewa, tempo tiga hari';
export const kenalUtang = (nama) => (/^Sewa/.test(nama) ? 'ida' : /Tini/.test(nama) ? 'tini' : /Yanto/.test(nama) ? 'yanto' : ORANG[nama] ? nama : null);
