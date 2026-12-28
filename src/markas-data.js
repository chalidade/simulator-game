import { rp } from './data.js';
import { dapatBukti } from './babak.js';
import { PINJOL } from './state.js';

// Misi "Bongkar markas pinjol": denah lantai 3, percakapan, dan akibatnya. Geraknya di markas.js, ruangnya di ruang-markas.js.
// s.misi.markas: null | salin (ada bukti) | hapus (utangmu hilang) | jual (dapat uang) | biar

/** Lantai 3 dibangun jauh di luar kota. x ke timur, z ke selatan, dihitung dari sudut barat laut ruangannya. */
export const ASAL = [290, -8], LEBAR = 20, DALAM = 16;
export const ruang = (x, z) => [ASAL[0] + x, ASAL[1] + z];
export const diMarkas = (x) => x > 250;
export const DENAH = {
  tangga: ruang(1.5, 14.4), naskah: ruang(10, 1.0), arsip: ruang(18.2, 1.4), komputer: ruang(2.2, 1.9),
  // kursi kosong untuk pura-pura menelepon: [x, z, arah]
  kosong: [[...ruang(14.5, 8.85), Math.PI], [...ruang(5.5, 10.95), 0]],
  staf: [[5.5, 6.35, 0], [11.5, 6.35, 0], [8.5, 8.85, Math.PI], [11.5, 8.85, Math.PI], [8.5, 10.95, 0], [14.5, 10.95, 0], [5.5, 13.45, Math.PI], [11.5, 13.45, Math.PI]].map(([x, z, h]) => [...ruang(x, z), h]),
  // keduanya sesekali menengok ruangan yang terlarang
  pengawas: [[2.8, 9.9], [18.3, 9.9], [18.3, 5.65], [2.8, 5.65], [2.8, 2.9], [2.8, 5.65]].map((p) => ruang(...p)),
  satpam: [[18.5, 14.8], [18.5, 5.8], [13.6, 5.8], [13.6, 2.9], [16.6, 2.9], [13.6, 2.9], [13.6, 5.8], [18.5, 5.8], [18.5, 14.8], [6.5, 14.8]].map((p) => ruang(...p)),
};
/** Dua ruang yang karyawan baru tidak punya urusan di dalamnya. */
export const terlarang = (x, z) => { const a = x - ASAL[0], b = z - ASAL[1]; return b < 4.95 && (a < 5 || a > 15); };

export const MARKAS = { nama: 'Bongkar markas pinjol', jam: [9, 16], hari: 3, di: [70.4, 2.75], pulang: [.6, -2.6], keluar: [75, 3], uang: 400, denda: 100, jual: 3 };
const layar = (t) => ['layar', t], q = (g) => g.s.misi;

/** Bisa dimulai sekarang? Syarat umum misi sudah diperiksa di misi-data.js. */
export const markasTerbuka = (g) => !q(g).markas && !!q(g).dodi && g.s.hari >= Math.max(MARKAS.hari, q(g).markasLagi ?? 0) && g.jam() >= MARKAS.jam[0] && g.jam() < MARKAS.jam[1] && !g.s.antar;
export function questMarkas(g) {
  if (q(g).markas || !q(g).dodi || g.s.hari < Math.max(MARKAS.hari, q(g).markasLagi ?? 0) || g.jam() >= MARKAS.jam[1]) return null;
  const nanti = !markasTerbuka(g); return { id: 'markas', nama: MARKAS.nama, ket: nanti ? 'Rani tahu jalan ke lantai 3 ruko. Temui dia mulai jam 09.00.' : 'Rani menunggu di depan ruko. Dia pernah bekerja di lantai 3.', di: MARKAS.di, nanti };
}

/** @param pilih('masuk' | 'biar') */
export const diajakRani = (g, pilih) => ({
  baris: [['rani', 'Mas yang menjemput temannya dari pasar itu, ya? Beritanya sampai ke halte.'], q(g).dodi === 'bebas' ? ['rani', 'Penagih yang menahan dia dapat daftar nama orang yang berutang. Daftarnya dari ruko ini.'] : ['rani', 'Penagih utang Dodi dapat daftar nama dari ruko ini.'], ['kamu', 'Lantai tiga?'], ['rani', 'Iya. Itu kantor SenyumCash, pinjaman online yang suka mengancam. Saya pernah kerja di sana dua minggu.']],
  pilihan: [
    { t: 'Apa yang harus kulakukan?', aksi: () => ({ baris: [g.punya('kuitansi') ? ['rani', 'Mas punya kuitansi seragam, kan? Tunjukkan itu di pintu. Mereka akan kira Mas karyawan baru.'] : ['rani', 'Pakai kartu karyawan saya yang lama. Fotonya sudah pudar, jadi mereka enggak akan curiga.'], ['rani', 'Data peminjam ada di komputer pengawas. Untuk membukanya, Mas butuh sandi dan nomor staf. Sandinya di papan tulis, nomornya di lemari arsip.'], ['rani', 'Jalan biasa saja. Jangan lari, nanti mereka curiga.']], pilihan: [
      { t: 'Masuk', aksi: () => ({ baris: [['rani', 'Kalau ada yang curiga, duduk di kursi kosong dan pura-pura menelepon.']], selesai: () => pilih('masuk') }) },
      { t: 'Nanti dulu', aksi: () => ({ baris: [['rani', 'Saya di sini sampai jam empat. Sesudah itu kantornya tutup.']] }) }] }) },
    { t: 'Aku tidak mau ikut-ikutan', aksi: () => ({ baris: [['rani', 'Enggak apa-apa. Tapi mereka akan terus menagih orang-orang seperti Dodi.']], pilihan: [
      { t: 'Pikirkan dulu', aksi: () => ({ baris: [['rani', 'Saya tidak ke mana-mana.']] }) },
      { t: 'Pergi', aksi: () => { q(g).markas = 'biar'; q(g).hari.markas = g.s.hari; g.namaBaik(-1); g.dekat('rani', -1); return { baris: [layar('Rani mengangguk kecewa. Kantor pinjol di lantai tiga tetap buka.')], selesai: () => pilih('biar') }; } }] }) },
  ],
});

// ---- di dalam -----------------------------------------------------------------------------------------------
export const bacaNaskah = (selesai) => ({ baris: [layar('Papan tulis itu berisi cara menagih lewat telepon. Langkah satu, sapa dengan ramah. Langkah dua, sebut nama ibunya supaya takut.'), layar('Di pojok bawah tertulis sandi komputer: senyum123. Sandi sudah kamu dapat.')], selesai });
export const bukaArsip = (selesai) => ({ baris: [layar('Lemari ini berisi data orang yang berutang: foto KTP, nomor keluarga, sampai jam makan siangnya.'), ['kamu', '(membaca satu nama) Ini... tetangga gang.'], layar('Di pintu lemari ada daftar nomor staf. Nomor pengawas 001. Nomor staf sudah kamu dapat.')], selesai });
export const komputerTerkunci = (m) => ({ baris: [layar(`Layarnya minta ${[!m.naskah && 'sandi', !m.arsip && 'nomor staf'].filter(Boolean).join(' dan ')}. Cari dulu di papan tulis dan lemari arsip.`)] });
/** Pertanyaan pengawas, sekali. @param jawab(meyakinkan) */
export const diperiksa = (g, jawab) => ({
  baris: [['pengawas', 'Kamu karyawan baru, ya? Coba jawab. Ada yang telat bayar karena anaknya sakit. Kamu bilang apa?']],
  pilihan: [
    { t: '“Turut prihatin. Transfernya sebelum jam berapa?”', aksi: () => ({ baris: [['pengawas', '(menepuk bahumu) Nah. Yang begini yang dicari.'], ['kamu', '(perutmu mual, sedikit)']], selesai: () => jawab(true) }) },
    { t: '“Kalau begitu, tidak usah bayar dulu.”', aksi: () => ({ baris: [['pengawas', 'Lucu. (tidak tertawa) Meja kamu yang mana?']], selesai: () => jawab(false) }) },
    { t: '“Saya cari toilet, Pak.”', aksi: () => ({ baris: [['pengawas', 'Toilet nanti jam dua belas. Sekarang waktunya menelepon.']], selesai: () => jawab(false) }) },
  ],
});
/** @param pilih('salin' | 'hapus' | 'jual') */
export const bukaKomputer = (g, pilih) => { const u = g.pinjaman(); return {
  baris: [layar('Komputernya terbuka. Di layar ada data 41.208 orang yang berutang, lengkap dengan foto dan nomor keluarganya.'), layar(u ? `Namamu juga ada. Sisa utangmu ${rp(u[1])}.` : 'Namamu juga ada, padahal kamu tidak punya utang di sini.'), layar('Waktumu tinggal sedikit. Kamu cuma bisa melakukan satu hal.')],
  pilihan: [
    { t: 'Salin semuanya sebagai bukti', aksi: () => ({ adegan: 'kisah-data-salin', baris: [layar('Semua data tersalin. Tapi alarm menyala. Cepat keluar!')], selesai: () => pilih('salin') }) },
    { t: u ? 'Hapus utangku, dan sebanyak yang sempat' : 'Hapus sebanyak yang sempat', aksi: () => ({ adegan: 'kisah-data-hapus', baris: [layar('Data utang itu terhapus satu per satu.'), layar('Alarm menyala. Cepat keluar!')], selesai: () => pilih('hapus') }) },
    { t: `Kirim ke penawar, dapat ${rp(MARKAS.uang)}`, aksi: () => ({ adegan: 'kisah-data-jual', baris: [layar('Di komputer itu ada pesan dari orang yang mau membeli data. Kamu mengirimkannya.'), layar('Sekarang data empat puluh satu ribu orang ada di tangan penipu lain. Alarm menyala. Cepat keluar!')], selesai: () => pilih('jual') }) },
  ],
}; };

// ---- tertangkap, dan pulang -----------------------------------------------------------------------------------
const gagal = (g, besok) => { q(g).gagal++; if (besok) q(g).markasLagi = g.s.hari + 1; };
/** @param pilih('lagi' | 'keluar'); hasil: yang sudah dilakukan di komputer, atau null */
export const ditangkapMarkas = (g, hasil, pilih, bisaLepas) => ({
  baris: [['pengawas', 'Kamu bukan karyawan di sini. Siapa yang menyuruh kamu?']],
  pilihan: [
    bisaLepas && { t: 'Tarik tanganmu, lalu lari', kunci: g.s.tenaga < 25 && 'Kakimu sudah habis', aksi: () => { g.lelah(15); return { baris: [layar('Kancing kemejamu tertinggal di tangannya.')], selesai: () => pilih('lagi') }; } },
    { t: 'Bayar “denda seragam”', harga: MARKAS.denda, aksi: () => { g.bayar(MARKAS.denda, 'Denda seragam'); gagal(g); return { baris: [['pengawas', 'Tuh, kan. Semua bisa dibicarakan.'], layar(hasil ? 'Mereka membatalkan semua yang kamu lakukan di komputer, lalu menyuruhmu pergi.' : 'Uangmu diambil, lalu kamu disuruh pergi.')], selesai: () => pilih('keluar') }; } },
    { t: 'Angkat tangan', kegiatan: null, aksi: () => { gagal(g, true); g.lewat(60); g.lelah(20); return { baris: [layar('Kamu dikurung satu jam di ruang kecil. Fotomu dimasukkan ke data mereka.'), ['pengawas', 'Pulang sana. Jangan ke sini lagi.'], ['rani', '(di seberang jalan) Besok kita coba lagi, Mas. Mereka pasti sudah lupa.']], selesai: () => pilih('keluar') }; } },
  ].filter(Boolean),
});
/** Tertangkap di jalan oleh orang suruhan mereka. @param pilih('lagi' | 'keluar') */
export const ditangkapJalan = (g, hasil, pilih, bisaLepas) => ({
  baris: [['preman', hasil === 'jual' ? 'Serahkan uangnya. Itu uang kantor kami.' : 'Serahkan datanya. Itu punya kantor kami.']],
  pilihan: [
    bisaLepas && { t: 'Lepaskan diri, lari lagi', kunci: g.s.tenaga < 25 && 'Kakimu sudah habis', aksi: () => { g.lelah(15); return { baris: [layar('Kamu merunduk lewat bawah lengannya.')], selesai: () => pilih('lagi') }; } },
    { t: 'Serahkan', aksi: () => { gagal(g, true); g.lelah(15); return { baris: [layar(hasil === 'hapus' ? 'Ternyata mereka punya salinan data yang kamu hapus. Usahamu gagal.' : 'Mereka mengambil semuanya, lalu pergi.'), ['rani', '(telepon) Mas tidak apa-apa? Besok kita coba lagi. Pasti bisa.']], selesai: () => pilih('keluar') }; } },
  ].filter(Boolean),
});
/** Akibat pilihan di komputer, dihitung waktu sudah sampai di warung. */
export function markasPulang(g, hasil, usai) {
  const s = g.s; q(g).markas = hasil; q(g).hari.markas = s.hari; s.preman.dendam ??= s.menit + 180;
  if (hasil === 'salin') { g.namaBaik(2); g.dekat('rani', 2); dapatBukti(g, 'data'); return { baris: [['rani', 'Semuanya? Empat puluh satu ribu?'], ['tini', '(membaca layar dari belakang) Itu nama saya. Itu nomor adik saya. Saya tidak pernah pinjam apa-apa.'], ['rani', 'Simpan. Jangan disebar dulu, di situ ada data pribadi semua orang.'], layar('Sekarang kamu punya bukti kejahatan SenyumCash. Bukti ini bisa dibawa ke polisi.')], selesai: () => usai('Bukti baru: data penagihan') }; }
  if (hasil === 'hapus') { const i = s.utang.findIndex((u) => u[0] === PINJOL), n = i >= 0 ? s.utang.splice(i, 1)[0][1] : 0; s.pinjol = null; q(g).pinjolTutup = true; g.namaBaik(3); g.dekat('rani', 1); return { baris: [['rani', 'Dihapus? Bukan disalin?'], ['kamu', 'Tidak sempat dua-duanya.'], layar(n ? `Utangmu ${rp(n)} di SenyumCash tidak ada lagi. Utang beberapa ratus orang lain juga ikut hilang.` : 'Utang beberapa ratus orang hilang. Mereka tidak akan ditagih lagi.'), ['rani', 'Berarti buktinya juga hilang. Tapi malam ini banyak orang bisa tidur tenang.']], selesai: () => usai(n ? 'Utang pinjolmu hilang. Buktinya juga' : 'Ratusan utang hilang. Buktinya juga') }; }
  g.dapat(MARKAS.uang, 'Data peminjam'); s.jejakKotor += 3; g.namaBaik(-MARKAS.jual); g.dekat('rani', -2);
  return { baris: [['rani', 'Mana datanya?'], ['kamu', 'Sudah... saya jual.'], ['rani', '(diam lama) Saya percaya sama Mas.'], layar('Malam itu Bu Tini mulai ditelepon penipu. Datanya ada di daftar yang kamu jual.')], selesai: () => usai('Data warga berpindah tangan') };
}
export const BUKA_MARKAS = [[null, 'Lantai 3 ruko. Ini kantor SenyumCash, tempat orang menagih utang lewat telepon.'], ['pengawas', 'Senyum dulu, baru tekan nomornya!']];
export const TUTUP_MARKAS = { salin: [['rani', 'Akhirnya kita punya bukti untuk melaporkan mereka.']], hapus: [['tini', 'Ponsel saya kok sepi, ya? Enak juga.']], jual: [[null, 'Rani pergi tanpa pamit. Dia kecewa padamu.']] };
export const OBROLAN = ['Selamat siang, Ibu. Anaknya belum bayar utang. Ibu saja yang bayar, ya?', 'Saya mengerti Bapak lagi susah. Tapi tetap harus bayar hari ini.', 'Kami bukan mengancam, Kak. Cuma mengingatkan. Alamat Kakak di Jalan Melati, kan?', 'Halo? Halo? Jangan pura-pura enggak dengar, Kak!', 'Kalau hari ini tidak bayar, besok saya telepon bos Kakak.'];

export const ingatMarkas = (g) => q(g).hari.markas === g.s.hari && { salin: 'Kamu menyimpan bukti kejahatan SenyumCash.', hapus: 'Malam ini ratusan orang tidak ditagih, karena data utangnya kamu hapus.', jual: 'Kamu dapat uang banyak dari menjual data tetanggamu sendiri.', biar: 'Kantor SenyumCash masih buka, dan masih menagih orang.' }[q(g).markas];
