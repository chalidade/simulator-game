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
  baris: [['rani', 'Mas yang menjemput temannya dari pasar itu, ya? Beritanya sampai ke halte.'], q(g).dodi === 'bebas' ? ['rani', 'Orang yang menahan dia tidak kerja sendiri. Mereka dapat daftar nama. Daftarnya dari sini.'] : ['rani', 'Orang yang menagih dia dapat daftar nama. Daftarnya dari sini.'], ['kamu', 'Lantai tiga?'], ['rani', 'Lowongannya palsu, kantornya asli. SenyumCash menelepon dari situ. Saya dulu kerja di sana. Dua minggu.']],
  pilihan: [
    { t: 'Apa yang harus kulakukan?', aksi: () => ({ baris: [g.punya('kuitansi') ? ['rani', 'Mas punya kuitansi seragam? Nah. Akhirnya ada gunanya. Tunjukkan itu, mereka pikir Mas karyawan baru.'] : ['rani', 'Ini kartu saya yang lama. Fotonya sudah pudar. Di sana tidak ada yang melihat wajah.'], ['rani', 'Komputer pengawas minta dua hal: sandi dan nomor staf. Sandinya tertulis di papan naskah. Nomornya di lemari arsip.'], ['rani', 'Jalan biasa saja. Yang lari pasti karyawan baru, yang diam pasti mau berhenti.']], pilihan: [
      { t: 'Masuk', aksi: () => ({ baris: [['rani', 'Kalau dicurigai, duduk di kursi kosong. Angkat teleponnya. Pura-pura sedih.']], selesai: () => pilih('masuk') }) },
      { t: 'Nanti dulu', aksi: () => ({ baris: [['rani', 'Saya di sini sampai jam empat. Sesudah itu mereka pulang, dan datanya ikut.']] }) }] }) },
    { t: 'Aku tidak mau ikut-ikutan', aksi: () => ({ baris: [['rani', 'Iya. Saya juga dulu bilang begitu.']], pilihan: [
      { t: 'Pikirkan dulu', aksi: () => ({ baris: [['rani', 'Saya tidak ke mana-mana.']] }) },
      { t: 'Pergi', aksi: () => { q(g).markas = 'biar'; q(g).hari.markas = g.s.hari; g.namaBaik(-1); g.dekat('rani', -1); return { baris: [layar('Rani mengangguk, lalu melihat ke lantai tiga lagi. Lampunya masih menyala.')], selesai: () => pilih('biar') }; } }] }) },
  ],
});

// ---- di dalam -----------------------------------------------------------------------------------------------
export const bacaNaskah = (selesai) => ({ baris: [layar('Papan putih itu berisi naskah telepon. Langkah satu: sapa dengan nama kecil. Langkah dua: sebut nama ibunya.'), layar('Langkah tiga ditulis paling besar: “TUTUP DENGAN SENYUM”. Di pojok bawah, spidol lain: sandi = senyum123.')], selesai });
export const bukaArsip = (selesai) => ({ baris: [layar('Lacinya disusun menurut kelurahan. Tiap map satu orang: foto KTP, daftar kontak, jam makan siang.'), ['kamu', '(membaca satu nama yang kamu kenal, lalu berhenti membaca)'], layar('Di dalam pintu lemari tertempel daftar nomor staf. Nomor pengawas: 001.')], selesai });
export const komputerTerkunci = (m) => ({ baris: [layar(`Layarnya minta ${[!m.naskah && 'sandi', !m.arsip && 'nomor staf'].filter(Boolean).join(' dan ')}. Di sampingnya ada catatan: “JANGAN TULIS SANDI DI SINI”.`)] });
/** Pertanyaan pengawas, sekali. @param jawab(meyakinkan) */
export const diperiksa = (g, jawab) => ({
  baris: [['pengawas', 'Kamu. Baru, ya? Nasabah bilang anaknya sakit. Jawabanmu apa?']],
  pilihan: [
    { t: '“Turut prihatin. Transfernya sebelum jam berapa?”', aksi: () => ({ baris: [['pengawas', '(menepuk bahumu) Nah. Yang begini yang dicari.'], ['kamu', '(perutmu mual, sedikit)']], selesai: () => jawab(true) }) },
    { t: '“Kalau begitu, tidak usah bayar dulu.”', aksi: () => ({ baris: [['pengawas', 'Lucu. (tidak tertawa) Meja kamu yang mana?']], selesai: () => jawab(false) }) },
    { t: '“Saya cari toilet, Pak.”', aksi: () => ({ baris: [['pengawas', 'Toilet jam dua belas. Sekarang jam telepon.']], selesai: () => jawab(false) }) },
  ],
});
/** @param pilih('salin' | 'hapus' | 'jual') */
export const bukaKomputer = (g, pilih) => { const u = g.pinjaman(); return {
  baris: [layar('Sandinya benar. Di layar ada tabel: 41.208 baris. Tiap baris punya nama, wajah, dan ibu.'), layar(u ? `Kamu mencari namamu. Baris 40.977. Sisa utang ${rp(u[1])}.` : 'Kamu mencari namamu. Ada. Padahal kamu tidak sedang berutang.'), layar('Kipas komputernya bising. Waktumu cukup untuk satu hal.')],
  pilihan: [
    { t: 'Salin semuanya sebagai bukti', aksi: () => ({ baris: [layar('Garis hijaunya merayap. Di ruang sebelah, sebuah lampu merah ikut menyala.')], selesai: () => pilih('salin') }) },
    { t: u ? 'Hapus utangku, dan sebanyak yang sempat' : 'Hapus sebanyak yang sempat', aksi: () => ({ baris: [layar('Baris-baris itu hilang satu layar demi satu layar. Tidak ada bunyinya. Harusnya ada.'), layar('Di ruang sebelah, sebuah lampu merah menyala.')], selesai: () => pilih('hapus') }) },
    { t: `Kirim ke penawar, dapat ${rp(MARKAS.uang)}`, aksi: () => ({ baris: [layar('Ada percakapan yang masih terbuka: “Butuh data peminjam. Bayar tunai.” Kamu menekan kirim.'), layar('Empat puluh satu ribu orang pindah tangan. Di ruang sebelah, sebuah lampu merah menyala.')], selesai: () => pilih('jual') }) },
  ],
}; };

// ---- tertangkap, dan pulang -----------------------------------------------------------------------------------
const gagal = (g, besok) => { q(g).gagal++; if (besok) q(g).markasLagi = g.s.hari + 1; };
/** @param pilih('lagi' | 'keluar'); hasil: yang sudah dilakukan di komputer, atau null */
export const ditangkapMarkas = (g, hasil, pilih, bisaLepas) => ({
  baris: [['pengawas', 'Namamu tidak ada di daftar karyawan. Tapi ada di daftar yang satunya.']],
  pilihan: [
    bisaLepas && { t: 'Tarik tanganmu, lalu lari', kunci: g.s.tenaga < 25 && 'Kakimu sudah habis', aksi: () => { g.lelah(15); return { baris: [layar('Kancing kemejamu tertinggal di tangannya.')], selesai: () => pilih('lagi') }; } },
    { t: 'Bayar “denda seragam”', harga: MARKAS.denda, aksi: () => { g.bayar(MARKAS.denda, 'Denda seragam'); gagal(g); return { baris: [['pengawas', 'Tuh, kan. Semua bisa dibicarakan.'], layar(hasil ? 'Mereka mengembalikan layarnya seperti semula, lalu mengantarmu ke tangga dengan sopan sekali.' : 'Mereka mengantarmu ke tangga dengan sopan sekali.')], selesai: () => pilih('keluar') }; } },
    { t: 'Angkat tangan', aksi: () => { gagal(g, true); g.lewat(60); g.lelah(20); return { baris: [layar('Satu jam kamu duduk di ruang kecil, difoto dari tiga sisi. Fotonya masuk ke tabel yang tadi.'), ['pengawas', 'Pulang. Besok sandinya ganti.'], ['rani', '(di seberang jalan) Besok mereka lupa lagi. Mereka selalu lupa.']], selesai: () => pilih('keluar') }; } },
  ].filter(Boolean),
});
/** Tertangkap di jalan oleh orang suruhan mereka. @param pilih('lagi' | 'keluar') */
export const ditangkapJalan = (g, hasil, pilih, bisaLepas) => ({
  baris: [['preman', hasil === 'jual' ? 'Uangnya, Bos. Itu uang kantor.' : 'Yang di sakumu itu punya kantor, Bos.']],
  pilihan: [
    bisaLepas && { t: 'Lepaskan diri, lari lagi', kunci: g.s.tenaga < 25 && 'Kakimu sudah habis', aksi: () => { g.lelah(15); return { baris: [layar('Kamu merunduk lewat bawah lengannya.')], selesai: () => pilih('lagi') }; } },
    { t: 'Serahkan', aksi: () => { gagal(g, true); g.lelah(15); return { baris: [layar(hasil === 'hapus' ? 'Mereka menyuruhmu mengembalikan yang kamu hapus. Ternyata mereka punya salinannya. Tentu saja punya.' : 'Mereka mengambilnya, lalu merapikan kerahmu. Bagian kerah itu yang paling mengganggu.'), ['rani', '(telepon) Mas tidak apa-apa? Besok kita coba lagi. Sandinya paling jadi senyum124.']], selesai: () => pilih('keluar') }; } },
  ].filter(Boolean),
});
/** Akibat pilihan di komputer, dihitung waktu sudah sampai di warung. */
export function markasPulang(g, hasil, usai) {
  const s = g.s; q(g).markas = hasil; q(g).hari.markas = s.hari; s.preman.dendam ??= s.menit + 180;
  if (hasil === 'salin') { g.namaBaik(2); g.dekat('rani', 2); dapatBukti(g, 'data'); return { baris: [['rani', 'Semuanya? Empat puluh satu ribu?'], ['tini', '(membaca layar dari belakang) Itu nama saya. Itu nomor adik saya. Saya tidak pernah pinjam apa-apa.'], ['rani', 'Simpan. Jangan diunggah dulu. Sekali keluar, semua orang di situ ikut keluar.'], layar('Sebuah bukti yang bisa membuka banyak pintu. Beberapa di antaranya pintu kantor polisi.')], selesai: () => usai('Bukti baru: data penagihan') }; }
  if (hasil === 'hapus') { const i = s.utang.findIndex((u) => u[0] === PINJOL), n = i >= 0 ? s.utang.splice(i, 1)[0][1] : 0; s.pinjol = null; q(g).pinjolTutup = true; g.namaBaik(3); g.dekat('rani', 1); return { baris: [['rani', 'Dihapus? Bukan disalin?'], ['kamu', 'Tidak sempat dua-duanya.'], layar(n ? `Utangmu ${rp(n)} di SenyumCash tidak ada lagi. Begitu juga utang beberapa ratus orang yang tidak akan pernah tahu namamu.` : 'Beberapa ratus orang tidak ditelepon hari ini. Mereka mengira itu hari keberuntungan.'), ['rani', 'Buktinya ikut hilang. Tapi malam ini banyak yang bisa tidur.']], selesai: () => usai(n ? 'Utang pinjolmu hilang. Buktinya juga' : 'Ratusan utang hilang. Buktinya juga') }; }
  g.dapat(MARKAS.uang, 'Data peminjam'); s.jejakKotor += 3; g.namaBaik(-MARKAS.jual); g.dekat('rani', -2);
  return { baris: [['rani', 'Mana datanya?'], ['kamu', 'Sudah... dipindahkan.'], ['rani', '(lama) Ke siapa?'], layar('Kamu tidak menjawab. Malam itu ponsel Bu Tini berbunyi dari nomor baru, dengan suara yang lebih ramah.')], selesai: () => usai('Data warga berpindah tangan') };
}
export const BUKA_MARKAS = [[null, 'Lantai 3. Tidak ada papan nama. Hanya suara orang meminta maaf atas nama orang lain.'], ['pengawas', 'Senyum dulu, baru tekan nomornya!']];
export const TUTUP_MARKAS = { salin: [['rani', 'Dua minggu saya kerja di sana. Baru hari ini ada hasilnya.']], hapus: [['tini', 'Ponsel saya kok sepi, ya? Enak juga.']], jual: [[null, 'Rani pulang lebih dulu. Dia tidak pamit.']] };
export const OBROLAN = ['Selamat siang, Ibu. Ini anaknya, ya? Oh, neneknya. Lebih bagus.', 'Saya mengerti, Pak. Saya cuma tidak peduli secara resmi.', 'Kami bukan mengancam, Kak. Kami mengingatkan sambil menyebut alamat.', 'Halo? Halo? Jangan pura-pura jadi mesin, Kak. Yang mesin itu saya.', 'Kalau hari ini tidak bisa, besok saya telepon bosnya. Bosnya yang mana? Semua.'];

export const ingatMarkas = (g) => q(g).hari.markas === g.s.hari && { salin: 'Di sakumu ada empat puluh satu ribu orang. Ringan sekali.', hapus: 'Ada telepon yang tidak berdering malam ini. Banyak.', jual: 'Uangnya sudah kamu hitung dua kali. Orangnya tidak.', biar: 'Lampu lantai tiga ruko masih menyala.' }[q(g).markas];
