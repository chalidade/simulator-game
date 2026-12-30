/**
 * Siapa yang bermain di tiap kejadian jalan, dan apa yang sedang mereka kerjakan. Kuncinya id di kejadian.js, momen.js, dan kawannya.
 * orang: [rupa, gerak, perasaan, { di: [x, arah hadap, z], duduk, bangku, bawa, muncul, lihat }]
 *   letaknya sama dengan `orang` di kejadiannya, kecuali ditulis di `di`. gerak: nama di GERAK, adegan-kejadian.js.
 *   duduk: naiknya dari kursi biasa, dalam meter. bangku: kursinya ikut dibuatkan. bawa: nama di BARANG, adegan-kejadian.js.
 *   perak: kulit dan bajunya dicat perak. beku: diam seperti patung sampai pilihan nomor itu dipilih (-1: selamanya). gagang: letak tangan kanan dan kiri untuk gerak `genggam`.
 *   muncul: baru datang sesudah pilihan nomor itu dipilih (atau salah satu dari daftar nomor). lihat: nomor orang yang dia perhatikan.
 * masuk: [geser, detik] semuanya datang bersama bendanya dari sebelah kiri (-) atau kanan (+) di awal adegan.
 * benda: letak kamera [x, y, z, ke x, ke y, ke z, bidang pandang] untuk kalimat kedua, kalau yang penting bendanya.
 * barang: nomor orang yang barang di tangannya ditampilkan di kalimat kedua; jauh: pengali jarak kameranya, untuk barang besar; dunia: kameranya memakai letak di kota, untuk benda yang bukan milik kejadiannya. awal: sudut kamera kalimat pertama saja, bentuknya sama dengan `luas`.
 * dekat: nomor orang yang wajahnya ditampilkan di kalimat kedua; bawaannya orang yang bicara.
 * pergi: { nomor pilihan: [nomor orang yang pergi] }. lari: mereka berlari, bukan berjalan.
 * tata: { nomor pilihan: { kamu atau nomor orang: [[x, arah hadap, z], gerak, tinggi garisnya] } } tempat baru mereka waktu pilihan itu dikerjakan bersama.
 * luas: sudut lebar yang tetap [x, y, z, ke x, ke y, ke z, bidang pandang], kalau yang dicari sendiri terhalang.
 * suara: nomor orang yang bicara atas nama 'warga' dan sejenisnya; bawaannya orang pertama.
 * lalu: { nomor pilihan: nama adegan di kegiatan.js } yang diputar sesudahnya, kalau hasilnya terjadi di tempat lain.
 * Rupa `slamet` tidak dipakai untuk orang jahat.
 */
export const PERAN = {
  // ---- kejadian.js
  mogok: { orang: [['bapak-kuli', 'dorong', 'cemas', { di: [-.75, 1.57, .75] }], ['ucup', 'duduk', 'senang', { di: [.12, 1.57, .75], duduk: .3 }]], masuk: [-2.6, 3.4], benda: [1.75, 1.35, 2.3, .05, 1.12, .75, 34] },
  copet: { orang: [['ibu-belanja', 'ponsel', 'biasa', { di: [-.35, 0, .35] }], ['copet-pria', 'nyopet', 'jail', { di: [.12, -.5, -.12] }]], pergi: { 0: [1], 1: [1] }, lari: true, suara: 0, benda: [.75, 1.3, 1.5, 0, .98, .1, 32] },
  hajatan: { orang: [['rini', 'tepuk', 'senang'], ['lastri', 'lambai', 'senyum'], ['udin', 'joget', 'senang']], suara: 1 },
  razia: { orang: [['polisi', 'stop', 'biasa']] },
  kucing: { orang: [['ibu-belanja', 'cari', 'cemas'], ['udin', 'cari', 'cemas', { di: [1.5, -1, .2] }]] },
  dompet: { orang: [['heru', 'periksa', 'haru', { di: [.7, -.6, .5], bawa: 'dompet', muncul: 0 }], ['hansip', 'catat', 'biasa', { di: [.7, -.6, .5], muncul: 2 }]], benda: [.5, 1.1, 1.5, 0, .05, .3, 34] },
  jatuh: { orang: [['slamet', 'pagar', 'tahan']] },
  sales: { orang: [['raka', 'gandeng', 'senang']] },
  taruhan: { orang: [['hansip', 'catur', 'jail', { duduk: 0, bangku: true }], ['bapak-kuli', 'pikir', 'cemas', { duduk: 0, bangku: true }]], benda: [.5, 1.35, 1.2, 0, .65, 0, 38] },
  hujan: { orang: [['sinta', 'payung', 'cemas'], ['bapak-kuli', 'pinggang', 'biasa'], ['raka', 'ponsel', 'biasa']], suara: 1, barang: 0, jauh: 1.5 },
  syuting: { orang: [['rani', 'rekam', 'jail'], ['pemulung', 'pegang', 'sedih', { bawa: 'uang' }]] },
  survei: { orang: [['sinta', 'catat', 'senyum']] },
  polisi_tidur: { orang: [['bapak-kuli', 'tawar', 'senyum', { bawa: 'kaleng' }], ['ibu-belanja', 'bicara', 'biasa']] },
  nyasar: { orang: [['raka', 'ponsel', 'senang', { bawa: 'ponsel' }]], barang: 0 },
  // ---- kejadian-jalan.js
  atm: { orang: [['ibu-belanja', 'baca', 'cemas', { bawa: 'kertas' }]], benda: [.35, 1.45, 1.15, -.42, 1.05, 0, 34] },
  kompor: { orang: [['ibu-belanja', 'panik', 'cemas', { di: [-.75, -.5, .1] }], ['rani', 'rekam', 'kaget', { di: [.85, 2.75, .5] }], ['raka', 'rekam', 'biasa', { di: [1.75, -2.6, .35] }], ['gino', 'rekam', 'biasa', { di: [-1.7, 2.6, .35] }]], benda: [-2.5, 1.62, 2.05, .75, 1.5, -.55, 40], awal: [1.5, 1.45, 4.6, .1, 1.95, -1.6, 46] },
  kunci_motor: { orang: [['cepat', 'tunjuk', 'senang', { di: [-.9, .4, .3], muncul: [0, 1] }]], benda: [.9, 1.15, 2.1, .52, .86, 1, 22] },
  nenek_bis: { orang: [['wati', 'baca', 'cemas', { bawa: 'kertas' }]], barang: 0 },
  kupon: { orang: [['bandar-togel', 'tawar', 'jail', { bawa: 'kertas' }], ['raka', 'pikir', 'cemas', { di: [.9, -1.2, .1] }], ['gino', 'lipat', 'biasa']] },
  gerobak_jatuh: { orang: [['bapak-kuli', 'pungut', 'cemas', { di: [-1.35, .4, .3] }], ['pemulung', 'pungut', 'biasa', { di: [1.5, -.5, .5] }]], benda: [.6, 1.35, 3.3, 0, .5, .8, 40] },
  razia_lapak: { orang: [['ibu-belanja', 'jaga', 'biasa', { di: [-1, 0, -.05] }], ['bapak-kuli', 'jaga', 'senyum', { di: [1, 0, -.05] }], ['satpam', 'tunjuk', 'biasa', { di: [2.1, -1.1, .7], muncul: 1 }]], pergi: { 0: [0, 1] }, lari: true, awal: [2.6, 1.9, .1, -4.2, 1.05, 2.2, 46] },
  pinjam_ktp: { orang: [['raka', 'tawar', 'memohon', { bawa: 'uang' }]] },
  cari_pintu: { orang: [['preman-jalanan', 'baca', 'kecut', { bawa: 'kertas' }]], pergi: { 0: [0] }, barang: 0 },
  surat_sakit: { orang: [['wati', 'catat', 'biasa'], ['bapak-kuli', 'tangan', 'sedih']], suara: 1 },
  dompet_guru: { orang: [['lastri', 'hitung', 'cemas', { bawa: 'uang' }]] },
  ojek_gelap: { orang: [['tangan-kanan-mafia', 'tawar', 'kecut', { bawa: 'bungkus' }], ['wulan', 'bicara', 'kaget', { di: [1, -.7, .4], muncul: 1 }]], pergi: { 1: [0] } },
  copet_alamat: { orang: [['copet-wanita', 'raba', 'senyum']], pergi: { 0: [0], 1: [0] } },
  maling_jendela: { orang: [['maling-malam', 'senter', 'cemas', { di: [-.2, Math.PI, .25] }], ['maling', 'takut', 'cemas', { di: [1.25, .3, .4] }]], pergi: { 0: [0, 1], 2: [0, 1] }, lari: true, benda: [1.5, 1.6, 1.5, -.15, 1.35, -.6, 44] },
  maling_gas: { orang: [['maling-panjat', 'gendong', 'cemas', { di: [-.1, .2, .1] }]], barang: 0, jauh: 1.8 },
  rampok_kasir: { orang: [['raka', 'takut', 'kaget', { di: [0, 0, -.2] }], ['perampok-topeng', 'tunjuk', 'marah', { di: [-1.05, 1.3, .3], lihat: 0 }], ['perampok-bandana', 'pinggang', 'marah', { di: [1.05, -1.3, .3], lihat: 0 }]], pergi: { 0: [1, 2], 1: [1, 2], 2: [1, 2] }, lari: true, suara: 0, dekat: 1 },
  setoran_bos: { orang: [['bos-mafia', 'hitung', 'kecut', { di: [0, .15, 0], bawa: 'uang' }], ['bandar-judi', 'tangan', 'cemas', { di: [1.05, -.9, .2], lihat: 0 }], ['tangan-kanan-mafia', 'pinggang', 'biasa', { di: [-1.05, .3, .1] }]], dekat: 2 },
  // ---- kejadian-lore.js
  jam_halte: { orang: [['wati', 'termenung', 'sedih', { duduk: 0, di: [0, 0, .05] }]], dunia: { dari: [35.2, 2.3, 1.9], ke: [35.35, 2.4, 1.7], lihat: [36, 2.84, .1], fov: [30, 25] } },
  penjahit_koper: { orang: [['bapak-kuli', 'pikir', 'haru']], benda: [.75, 1.45, 1.75, .08, .85, .5, 34] },
  antrean_malam: { orang: [['heru', 'baca', 'sedih', { bawa: 'kertas', duduk: 0, bangku: true, di: [0, 0, -.1] }]], benda: [1.1, 1.45, 2.1, 0, 1, .2, 38] },
  // ---- rantai.js
  halte_surat: { orang: [['wati', 'baca', 'sedih', { bawa: 'kertas' }]], barang: 0 },
  halte_kosong: { orang: [['sinta', 'tunjuk', 'sedih']] },
  halte_pulang: { orang: [['raka', 'termenung', 'sedih']] },
  halte_marah: { orang: [['wati', 'termenung', 'sedih', { duduk: 0, bangku: true }]] },
  emas_dicari: { orang: [['tangan-kanan-mafia', 'ulur', 'kecut', { bawa: 'jam' }], ['preman-penagih', 'pinggang', 'kecut']], pergi: { 0: [1], 1: [0, 1] }, barang: 0 },
  emas_polisi: { orang: [['polisi', 'bicara', 'cemas']] },
  emas_sum: { orang: [['sum', 'gandeng', 'cemas']] },
  emas_mobil: { orang: [['kantoran', 'tangan', 'cemas']] },
  antrean_surat: { orang: [['heru', 'baca', 'haru', { bawa: 'kertas' }]], barang: 0 },
  antrean_map: { orang: [['heru', 'pegang', 'sedih', { bawa: 'buku' }]], barang: 0 },
  antrean_akhir: { orang: [['heru', 'catat', 'cemas'], ['ibu-belanja', 'bicara', 'senyum']] },
  koper_buku: { orang: [['bapak-kuli', 'baca', 'haru', { bawa: 'buku' }]], barang: 0 },
  resep_ucap: { orang: [['bapak-kuli', 'lambai', 'senang']] },
  siomay_sakit: { orang: [['wati', 'perut', 'tahan', { duduk: 0, bangku: true }], ['bapak-kuli', 'perut', 'sedih', { duduk: 0, bangku: true }]] },
  siomay_dituduh: { orang: [['bapak-kuli', 'memohon', 'cemas'], ['raka', 'pinggang', 'marah']] },
  maling_ronda: { orang: [['bapak-kuli', 'bicara', 'cemas'], ['ibu-belanja', 'pinggang', 'cemas']] },
  maling_tuduh: { orang: [['pemulung', 'tangan', 'sedih'], ['bapak-kuli', 'pinggang', 'marah']], suara: 1, benda: [.55, 1.45, 2.7, .4, .1, 1.15, 36] },
  toko_papan: { orang: [['kantoran', 'tawar', 'senyum', { bawa: 'uang' }]] },
  toko_korban: { orang: [['ibu-belanja', 'pegang', 'sedih', { bawa: 'ponsel' }]] },
  toko_boikot: { orang: [['bapak-kuli', 'bicara', 'cemas'], ['ibu-belanja', 'ponsel', 'cemas']] },
  resep_rawat: { orang: [['bapak-kuli', 'baca', 'sedih', { bawa: 'kertas', duduk: 0, bangku: true }]], barang: 0 },
  amplop_calo: { orang: [['cepat', 'tunjuk', 'kecut']] },
  amplop_rani: { orang: [['rani', 'baca', 'cemas', { bawa: 'kertas' }]], barang: 0 },
  ponsel_pulang: { orang: [['rini', 'ponsel', 'sedih']] },
  ponsel_cari: { orang: [['rini', 'baca', 'sedih', { bawa: 'kertas' }]], barang: 0 },
  atap_saksi: { orang: [['bapak-kuli', 'pinggang', 'biasa']] },
  radio_suara: { orang: [['sinta', 'tanya', 'biasa']] },
  garis_ucup: { orang: [['ucup', 'garis', 'senang', { di: [.44, -Math.PI / 2, .3] }], ['anak-sd-poni', 'diam', 'senyum', { di: [-.05, 0, .19] }], ['anak-sd-kuncir', 'tepuk', 'senang', { di: [-.68, 1.0, .55] }]], tata: { 0: { kamu: [[.46, -Math.PI / 2, .34], 'garis', 1.42], 0: [[-.05, 0, .19], 'diam'], 1: [[-.68, 1.25, .4], 'tepuk'], 2: [[-.6, 2.1, 1.05], 'tepuk'] } }, benda: [.75, 1.45, 1.75, .1, .98, .1, 40], luas: [.6, 1.5, 2.35, .05, 1.02, .2, 50] },
  koran_foto: { orang: [['bapak-kuli', 'periksa', 'biasa', { bawa: 'kertas' }]], benda: [1.7, 1.35, 1.5, .5, .62, .4, 34] },
  loker_sewa: { orang: [['satpam', 'pegang', 'biasa', { bawa: 'kertas' }]], barang: 0 },
  // ---- kejadian-wni.js
  cabai: { orang: [['ibu-belanja', 'timbang', 'cemas']] },
  paylater_beras: { orang: [['sinta', 'tawar', 'senang', { bawa: 'kertas' }]] },
  matel: { orang: [['bapak-kuli', 'memohon', 'cemas'], ['preman-penagih', 'tunjuk', 'kecut'], ['preman-jalanan', 'pinggang', 'kecut']], pergi: { 0: [1, 2], 1: [1, 2] } },
  teman_utang: { orang: [['raka', 'minum', 'senang', { bawa: 'gelas' }]] },
  phk: { orang: [['kantoran', 'pangku', 'sedih']], benda: [.6, 1.35, 1.95, -.2, .98, .2, 40] },
  chat_bos: { orang: [['heru', 'ketik', 'cemas']] },
  bis_tangan: { orang: [['sinta', 'lipat', 'cemas'], ['gondrong', 'pinggang', 'biasa']], pergi: { 1: [1] } },
  galian: { orang: [['bapak-kuli', 'gali', 'biasa'], ['gino', 'tunjuk', 'kecut']] },
  trotoar: { orang: [['udin', 'jaga', 'senyum'], ['cepat', 'pinggang', 'kecut']] },
  bantaran: { orang: [['ibu-belanja', 'baca', 'sedih', { bawa: 'kertas' }], ['bapak-kuli', 'angkat', 'tahan', { bawa: 'kardus' }], ['rani', 'termenung', 'sedih']], suara: 0 },
  air_mati: { orang: [['ibu-belanja', 'pinggang', 'kecut']], benda: [.8, 1.05, 1.15, .42, .62, .15, 38], lalu: { 1: 'galon' } },
  rob: { orang: [['ucup', 'junjung', 'cemas', { bawa: 'sepatu' }]] },
  udara: { orang: [['ibu-belanja', 'batuk', 'cemas']], benda: [.6, 1.9, 2.6, 0, 2.15, 0, 40] },
  sampah: { orang: [['pemulung', 'pungut', 'biasa'], ['ibu-belanja', 'tutup', 'kecut']] },
  desil: { orang: [['sum', 'baca', 'sedih', { bawa: 'kertas' }]] },
  zonasi: { orang: [['bapak-kuli', 'ukur', 'cemas']] },
  aduan: { orang: [['heru', 'tunjuk', 'senyum']], benda: [.7, 1.6, 2.5, .8, 1.2, .1, 36] },
  proposal: { orang: [['gino', 'tawar', 'kecut', { bawa: 'kertas' }], ['codet', 'lipat', 'kecut'], ['gondrong', 'pinggang', 'kecut'], ['ibu-belanja', 'takut', 'cemas', { di: [-1.7, .9, .9], lihat: 0 }]] },
  padel: { orang: [['lastri', 'raket', 'senang', { bawa: 'raket' }], ['cepat', 'raket', 'senang', { bawa: 'raket' }]] },
  batin: { orang: [['yanto', 'termenung', 'tahan']] },
  kapan_nikah: { orang: [['ibu-belanja', 'gandeng', 'jail']] },
  bis_penuh: { orang: [['udin', 'dorong', 'cemas'], ['raka', 'desak', 'cemas'], ['sinta', 'desak', 'tahan'], ['ibu-belanja', 'desak', 'cemas']] },
  // ---- momen.js dan momen-2.js
  resmi_lubang: { orang: [['heru', 'gunting', 'senang'], ['rt', 'tepuk', 'senyum'], ['cepat', 'tepuk', 'senang']], benda: [1.5, 2.1, 4.6, 0, .1, 1.6, 40] },
  kambing_helm: { orang: [], masuk: [-5, 3] },
  loker: { orang: [['raka', 'rekam', 'cemas'], ['rani', 'rekam', 'biasa'], ['sinta', 'catat', 'cemas'], ['wulan', 'rekam', 'biasa'], ['pelamar', 'ponsel', 'sedih'], ['lastri', 'baca', 'cemas', { bawa: 'kertas' }]] },
  nomor_antre: { orang: [['ibu-belanja', 'lipat', 'kecut'], ['bapak-kuli', 'ponsel', 'biasa'], ['raka', 'pikir', 'cemas'], ['sinta', 'ponsel', 'biasa']], benda: [.7, 2.1, 2.2, .15, 2.4, -2.7, 36] },
  kucing_loket: { orang: [['bapak-kuli', 'baca', 'biasa', { bawa: 'kertas' }], ['ibu-belanja', 'lipat', 'biasa'], ['sinta', 'ponsel', 'biasa'], ['raka', 'pinggang', 'biasa']], benda: [.55, 1.55, -1.15, .15, 1.28, -2.5, 38] },
  pocong_antre: { orang: [['raka', 'takut', 'kaget'], ['ibu-belanja', 'takut', 'kaget']] },
  sound: { orang: [['rani', 'joget', 'senang'], ['cepat', 'joget', 'senang'], ['udin', 'joget', 'senang'], ['ucup', 'joget', 'senang']], benda: [.9, 1.7, 5.2, .7, 2.9, 0, 38] },
  odong: { orang: [], masuk: [-6, 4] },
  gerobak: { orang: [['cepat', 'dorong', 'cemas'], ['hansip', 'dorong', 'kecut'], ['wati', 'makan', 'senang', { bawa: 'mangkuk' }], ['raka', 'makan', 'cemas', { bawa: 'mangkuk' }]], masuk: [-4.2, 4.4], dekat: 2 },
  baliho: { orang: [['bapak-kuli', 'pinggang', 'kaget'], ['rani', 'rekam', 'jail']], benda: [.3, 1.5, 3.9, .1, .9, -.2, 40] },
  manusia_silver: { orang: ['heru', 'sinta', 'raka', 'wulan', 'udin'].map((id, i) => { const t = Math.PI * (.5 + (i + .5) * .4), x = Math.cos(t) * 1.24, z = Math.sin(t) * 1.24; return [id, 'termenung', 'biasa', { di: [x, Math.atan2(-x, -z), z], duduk: 0, perak: true, beku: i === 4 ? 1 : -1 }]; }), suara: 4, dekat: 4 },
  ruang_tamu: { orang: [['udin', 'genggam', 'senyum', { di: [-.75, .35, -.55], duduk: .07, gagang: [[-.6, .83, -.3], [-.43, .93, -.15]] }]], benda: [.9, 1.45, 2.4, .2, .9, -.5, 44] },
  poster_diri: { orang: [['polisi', 'stop', 'biasa', { di: [.75, -.6, .7], muncul: [0, 1] }]], benda: [-.1, 1.6, 1.75, -.42, 1.47, 0, 40] },
  polisi_tidur_tinggi: { orang: [['ucup', 'tunjuk', 'senang'], ['anak-sd-bob', 'tepuk', 'senang'], ['ibu-belanja', 'rekam', 'jail']], suara: 0, benda: [1.7, 1.2, 3.2, .1, 1.25, .5, 40] },
};
