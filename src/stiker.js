import * as THREE from 'three';
import { rp } from './data.js';

// Tiga puluh stiker pinjol Senyum Rakyat yang ditempel di dinding kota. Disobek satu per satu; yang sudah, nomornya ada di s.stiker.sobek.
// Sesudah sepuluh, ada yang menelepon dan menawar. Letaknya diukur dari dinding yang sebenarnya, jadi kalau bangunannya pindah, ukur lagi.

const S = 0, B = Math.PI / 2, T = -Math.PI / 2, U = Math.PI;      // muka stiker ke selatan, timur, barat, utara
/** [x, y, z, arah muka, tulisan tangan di baliknya] */
export const STIKER = [
  [0, 1.45, -35.97, S, 'Yang menempel ini dibayar dua ratus rupiah per lembar. Yang menyobek, gratis.'],
  [-20.34, 1.45, -37, B, 'Nomor ini pernah dihubungi istri saya. Sekarang nomor istri saya yang tidak bisa dihubungi.'],
  [44.67, 1.45, -8, T, 'Cair lima menit. Lunasnya lima tahun.'],
  [68.5, 1.45, 1.77, S, 'Ditempel di kantor sendiri. Mungkin karyawannya juga butuh.'],
  [-84, 1.45, -19.97, S, 'Penuhi tangkimu. Kosongkan kontakmu.'],
  [-80.42, 1.45, 30, B, 'Antre surat tiga minggu. Antre utang tidak ada.'],
  [79, 1.45, -23.07, S, 'Di balik ini ada resep obat yang belum ditebus.'],
  [-27.5, 1.45, 76.18, S, 'Bu, saya bayar makannya besok. Tertanda, yang menempel.'],
  [21.18, 1.45, 16.3, B, 'Kopi dua puluh dua ribu masih lebih murah daripada bunganya sehari.'],
  [-88.02, 1.45, -46, T, 'Ditempel setinggi mata orang dewasa. Yang membaca keras-keras anak kelas dua.'],
  [-134.5, 1.45, -14.12, S, 'Belanja sekarang, menyesal menyusul.'],
  [-64.67, 1.45, 56, B, 'Kos bulan ini dibayar pakai ini. Bulan depan dibayar pakai yang lain lagi.'],
  [-135.53, 1.45, 42, T, 'Rem motor bisa diganti. Penagih tidak punya rem.'],
  [135.53, 1.45, -30, B, 'Kontrakannya tiga petak. Yang menagih lima orang.'],
  [-64.47, 1.45, -70, B, 'Kalau ditelepon bilang saja saya sudah pindah. Saya memang sudah pindah.'],
  [55.53, 1.45, -70, B, 'Tanpa jaminan. Jaminannya semua orang yang kamu kenal.'],
  [30, 1.45, -52.37, U, 'Lem ini lebih kuat daripada niat saya untuk tidak pinjam lagi.'],
  [-112, 1.45, -59.84, S, 'Halaman ini sengaja dikosongkan. Seperti rekening saya.'],
  [64.47, 1.45, 30, T, 'Foto KTP saya ada di mereka. Fotonya bagus, sayang.'],
  [-118, 1.45, 14.7, U, 'Bunga nol persen. Biaya layanannya yang mekar.'],
  [40, 1.45, 80.42, S, 'Terdaftar dan diawasi. Tidak ditulis diawasi siapa.'],
  [-95.73, 1.45, 31, T, 'Saya cuma pinjam buat ongkos melamar kerja. Kerjanya menagih.'],
  [-56.3, 1.45, 46.77, U, 'Harga cabai turun, stikernya tidak.'],
  [38.95, 1.45, 2.08, S, 'Bisnya lama datang. Cukup untuk mengisi formulirnya.'],
  [112, 1.45, 45.97, U, 'Selamat datang di kota. Kami sudah menunggu.'],
  [-90, 1.45, -105.52, U, 'Air naik sampai sini. Stikernya ditempel lagi sebelum lantainya kering.'],
  [34.72, 1.45, -105.39, U, 'Kalau kamu baca ini, kamu orang kedua yang menyobek di sini. Terima kasih, siapa pun.'],
  [-13.5, 1.45, 14.77, U, 'Toko ini tutup karena kreditnya lancar. Lancar keluarnya.'],
  [-135.53, 1.45, -90, T, 'Senyum dulu. Difoto soalnya.'],
  [-100, 1.45, -33.97, S, 'Di sini jarang ada orang lewat. Tetap ada yang butuh.'],
];
export const UPAH_TEMPEL = 120, KAS = 150;
const layar = (t) => ['layar', t], isi = (g) => (g.s.stiker ??= { sobek: [], sikap: null });
export const jumlahStiker = (g) => g.s.stiker?.sobek.length ?? 0;
/** Titik berdiri di depan stiker ke-i. */
export const depanStiker = (i) => { const [x, , z, h] = STIKER[i]; return [x + Math.sin(h) * .55, z + Math.cos(h) * .55]; };

/** Sobek stiker ke-i. Mengembalikan percakapan. */
export function sobek(g, i) {
  const k = isi(g); if (k.sobek.includes(i)) return null; k.sobek.push(i); const n = k.sobek.length, baris = [layar(`Stiker “BUTUH DANA?” itu lepas separuh, lalu semuanya. Di baliknya ada tulisan tangan: “${STIKER[i][4]}”`)];
  if (n % 5 === 0) g.namaBaik(1); g.kabar(`Stiker disobek: ${n} dari ${STIKER.length}`, 'baik');
  if (n === 1) baris.push(layar('Kota ini masih punya dua puluh sembilan lagi. Jumlahmu tercatat di menu Diriku.'));
  if (n === 10) return { baris: [...baris, layar('Ponselmu berbunyi. Nomornya sama dengan nomor di stiker.'), ['senyumcash', 'Kak, stiker kami ada yang lepas sepuluh. Anginnya kencang, ya?'], ['senyumcash', `Kami butuh orang yang hafal letaknya. Sepuluh lembar, ${rp(UPAH_TEMPEL)}. Tunai.`]], pilihan: [
    { t: `Tempel sepuluh yang baru, dapat ${rp(UPAH_TEMPEL)}`, aksi: () => { k.sikap = 'tempel'; g.dapat(UPAH_TEMPEL, 'Menempel stiker pinjol'); g.namaBaik(-3); g.s.jejakKotor += 2; g.lewat(60); return { baris: [layar('Kamu menempelnya di tembok yang lain, supaya tidak bertemu tembok yang tadi.'), layar('Seorang ibu memotret nomornya sambil menggendong anak. Dia bilang terima kasih.')] }; } },
    { t: '“Anginnya baru mulai.”', aksi: () => { k.sikap = 'lawan'; g.namaBaik(1); g.s.preman.dendam ??= g.s.menit + 240; return { baris: [['senyumcash', '(tertawa sopan) Kami catat, ya, Kak. Kami memang suka mencatat.'], layar('Telepon ditutup. Nanti mungkin ada yang datang untuk membahas cuaca.')] }; } },
    { t: 'Tutup teleponnya', aksi: () => { k.sikap = 'diam'; return { baris: [layar('Mereka tidak menelepon lagi. Itu yang bikin tidak enak.')] }; } }] };
  if (n === 20) { baris.push(k.sikap === 'tempel' ? ['warga', 'Mas yang nyobek, kan? Yang nempel juga, kan? Saya bingung mau bilang makasih apa enggak.'] : ['warga', 'Mas yang nyobekin itu, ya? Anak saya jadi ikut-ikutan. Poster les juga disobek.']); if (k.sikap !== 'tempel') g.s.dekat.tini = Math.min(5, g.s.dekat.tini + 1); }
  if (n === STIKER.length) { g.dapat(KAS, 'Uang kas kebersihan gang'); g.namaBaik(2); return { baris: [...baris, layar('Itu yang terakhir. Tembok kota ini polos, untuk sementara.'), ['warga', `Ini dari kas kebersihan, Mas. ${rp(KAS)}. Kasnya memang cuma segitu, tahun ini baru dipakai sekali.`], layar('Besok mungkin ada yang menempel lagi. Tapi hari ini tidak ada.')] }; }
  return { baris };
}

/** Semua stiker dalam satu gambar dan satu panggilan gambar. Yang sudah disobek mengecil jadi tidak ada. */
export function buatStiker(scene, bahan) {
  const n = new THREE.InstancedMesh(new THREE.PlaneGeometry(.42, .3), bahan, STIKER.length), M = new THREE.Matrix4(), NOL = new THREE.Matrix4().makeScale(0, 0, 0); let kunci = null; n.frustumCulled = false; n.receiveShadow = true; scene.add(n);
  return (g) => { const l = g.s.stiker?.sobek ?? [], k = l.join(); if (k === kunci) return; kunci = k; STIKER.forEach(([x, y, z, h], i) => { if (l.includes(i)) n.setMatrixAt(i, NOL); else n.setMatrixAt(i, M.makeRotationY(h).setPosition(x, y, z)); }); n.instanceMatrix.needsUpdate = true; };
}
