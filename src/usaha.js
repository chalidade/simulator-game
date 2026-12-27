import * as THREE from 'three';
import { ATUR, rp } from './data.js';
import { alatBentuk, lukisBaris } from './momen.js';
import { dodiJaga } from './nasib-warga.js';
import { kocok, rangkai, tidakBisa } from './shift.js';

// Gerobak milik pemain: dibeli bekas, dijaga sendiri atau dititipkan, dan setiap harinya punya pilihan. Angkanya di ATUR.usaha.

/** ramai: jam barangnya paling laku; warna: badan gerobak. */
export const DAGANGAN = {
  kopi: { nama: 'Kopi', papan: ['KOPI KELILING', 'keliling sampai lunas'], warna: '#7a4a2a', ramai: [5, 10.5], bahan: 'Gula', kecil: 'Gelasnya diganti yang lebih kecil', kata: 'Kopi satu. Yang pahit, biar sama.' },
  es: { nama: 'Es cendol', papan: ['ES CENDOL', 'dinginnya tidak kredit'], warna: '#2f8f5b', ramai: [10, 15.5], bahan: 'Gula merah', kecil: 'Cendolnya dikurangi, esnya ditambah', kata: 'Cendolnya banyakin, Bang. Yang kemarin isinya kenangan.' },
  gorengan: { nama: 'Gorengan', papan: ['GORENGAN', 'minyaknya masih muda'], warna: '#c9552f', ramai: [14, 20], bahan: 'Minyak goreng', kecil: 'Tempenya ditipiskan sampai tembus pandang', kata: 'Bakwan lima. Cabainya sepuluh.' },
};
/** di: letak gerobak; h: arah hadapnya; ramai: tambahan hasil; tertib: petugas bisa datang kalau belum punya izin. */
export const LAPAK = {
  gang: { nama: 'mulut gang', di: [13, 2.2], h: 0, ramai: 0, tertib: 0 },
  halte: { nama: 'dekat halte', di: [28.4, 2.2], h: 0, ramai: 35, tertib: .45 },
  sekolah: { nama: 'depan sekolah', di: [-101, -53.5], h: Math.PI, ramai: 25, tertib: .3 },
};
const U = () => ATUR.usaha, layar = (t) => ['layar', t];

// ---- sehari berjualan: empat hal terjadi, dan tiap jawaban menggeser hasil hari itu ----
const PESAN = (g, k, lanjut) => {
  const D = DAGANGAN[g.s.usaha.jenis], [a, b] = kocok(g, [[3, 5], [4, 7], [2, 6]])[0], harga = 3 + Math.floor(g.acak() * 3), benar = a * harga, uang = b * 10;
  return { baris: [['pembeli', D.kata], ['pembeli', `Eh, jadi ${a}. Satunya ${rp(harga)}, kan? Ini ${rp(uang)}.`]], pilihan: kocok(g, [uang - benar, uang - benar + 5, uang - benar - 2]).map((n) => ({ t: `Kembalikan ${rp(n)}`, aksi: () => {
    if (n === uang - benar) { k.hasil += 20; return lanjut([['pembeli', 'Pas. Saya bawa teman besok.']]); } k.hasil -= 5; return lanjut([['pembeli', n > uang - benar ? '(pergi sambil bersiul)' : 'Kurang, Bang. Saya hitungnya pakai jari, dan jarinya cukup.']]);
  } })) };
};
const NAIK = (g, k, lanjut) => {
  const D = DAGANGAN[g.s.usaha.jenis], pilih = (harga, hasil, baris, nama) => () => { g.s.usaha.harga = harga; k.hasil += hasil; if (nama) g.namaBaik(nama); return lanjut(baris); };
  return { baris: [['agen', `${D.bahan} naik lagi. Yang nyuruh bukan saya. Saya juga cuma disuruh.`], layar('Kalau harganya tetap, untungmu yang turun. Kalau harganya naik, pembelinya yang turun.')], pilihan: [
    { t: 'Naikkan harga seribu', aksi: pilih('naik', 5, [['pembeli', 'Naik? Gaji saya tidak dikasih tahu.'], layar('Dua orang pergi. Sisanya membayar sambil menghitung.')]) },
    { t: D.kecil, aksi: pilih('kecil', 20, [['pembeli', '(mengangkatnya ke cahaya) Ini promosi atau pengumuman?'], layar('Untungnya utuh hari ini. Orang akan ingat ukurannya.')], -1) },
    { t: 'Tanggung sendiri, harganya tetap', aksi: pilih('tetap', -15, [['pembeli', 'Tumben tidak naik. Saya bilangin orang, ya.'], layar('Untungmu menipis, dan namamu menebal.')], 1) }] };
};
const BON = (g, k, lanjut) => ({ baris: [['pembeli', 'Bang, bayarnya besok boleh? Gajian mundur. Bosnya juga mundur, dari jabatannya.'], layar('Orangnya bersama dua anak. Yang kecil sudah memegang barangnya.')], pilihan: [
  { t: `Boleh, catat ${rp(U().bon)}`, aksi: () => { k.hasil -= U().bon; g.s.usaha.bon.push([g.s.hari, U().bon]); return lanjut([['pembeli', 'Besok saya bayar. Kalau bukan besok, ya besoknya besok.'], layar('Masuk ke buku bon. Ada di Dompet, halaman Usaha.')]); } },
  { t: 'Kasih saja, tidak usah bayar', aksi: () => { k.hasil -= U().bon; g.namaBaik(1); return lanjut([['pembeli', '(lama diam) Nanti saya balas. Serius.']]); } },
  { t: 'Tidak bisa, modal saya juga utang', aksi: () => lanjut([['pembeli', 'Iya, Bang. Sama.'], layar('Anak yang kecil menaruh barangnya pelan-pelan.')]) }] });
const HUJAN = (g, k, lanjut) => ({ baris: [layar('Hujan turun seperti ada yang menumpahkan. Jalannya kosong dalam dua menit.')], pilihan: [
  { t: 'Bertahan di bawah terpal', aksi: () => { g.lelah(6); const ada = g.acak() < .5; k.hasil += ada ? 25 : -10; return lanjut([layar(ada ? 'Tujuh pengendara motor ikut berteduh. Semuanya lapar.' : 'Yang datang cuma air, dari tiga arah.')]); } },
  { t: 'Bagi tempat buat yang kehujanan', aksi: () => { k.hasil -= 5; g.namaBaik(1); return lanjut([['pembeli', 'Makasih, Bang. Halte sebelah atapnya sedang ditender.']]); } }] });
const ULASAN = (g, k, lanjut) => ({ baris: [['pembeli', 'Kak, saya kreator kuliner. Kalau gratis, saya bilang enak. Kalau bayar, saya bilang jujur.']], pilihan: [
  { t: 'Gratis, asal bilang enak', aksi: () => { const laku = g.acak() < .4; k.hasil += laku ? 45 : -15; return lanjut([layar(laku ? 'Videonya ditonton orang banyak. Yang datang memotret dulu, lalu membeli satu.' : 'Videonya ditonton sebelas orang. Tiga di antaranya kamu.')]); } },
  { t: 'Bayar saja, bilang yang jujur', aksi: () => { k.hasil += 10; return lanjut([['pembeli', '(mengunyah, melihat kamera) Biasa saja, Guys. Tapi abangnya jujur.']]); } }] });
const JATAH = (g, k, lanjut) => ({ baris: [['preman', 'Lapaknya bagus. Yang jaga keamanannya siapa? Oh, belum ada. Sekarang ada.']], pilihan: [
  { t: `Kasih ${rp(20)}`, aksi: () => { k.hasil -= 20; return lanjut([['preman', 'Aman. Kalau ada yang ganggu, bilang. Biasanya sih saya.']]); } },
  { t: 'Panggil pedagang di kiri kanan', aksi: () => { if (g.s.nama >= ATUR.preman.warga) { g.namaBaik(1); return lanjut([layar('Lima pedagang berdiri. Satu masih memegang wajan.'), ['preman', 'Cuma nanya. Nanya kan gratis.']]); } k.hasil -= 35; return lanjut([layar('Mereka melihatmu, lalu melihat dagangan masing-masing. Belum ada yang kenal kamu.'), ['preman', 'Tadi dua puluh. Sekarang ada biaya teriak.']]); } }] });
const TERTIB = (g, k, lanjut) => {
  if (g.s.usaha.izin === 'ada') return { baris: [['satpol', 'Izinnya mana?'], layar('Kamu mengeluarkan suratnya. Dia membacanya dua kali, mencari yang salah.'), ['satpol', 'Lengkap. Jarang, ini. (memotret suratnya) Buat contoh.']], pilihan: [{ t: 'Lanjut berjualan', aksi: () => { k.hasil += 10; return lanjut([]); } }] };
  return { baris: [['satpol', 'Selamat siang. Izinnya mana?'], ['kamu', 'Lagi diurus, Pak.'], ['satpol', 'Gerobaknya juga bisa kami urus.']], pilihan: [
    { t: `“Uang ketertiban” ${rp(U().suap)}`, aksi: () => { k.hasil -= U().suap; g.s.jejakKotor++; return lanjut([['satpol', 'Nah. Besok saya lewat lagi, ya. Bukan ancaman, jadwal.']]); } },
    { t: 'Dorong gerobaknya, lari', aksi: () => { g.lelah(14); if (g.acak() < U().lolos) { k.hasil -= 15; return lanjut([layar('Kamu lari dengan gerobak. Di tikungan ada yang membeli satu.')]); } return sita(g, k, lanjut); } },
    { t: 'Terima suratnya', aksi: () => sita(g, k, lanjut) }] };
};
const sita = (g, k, lanjut) => { k.denda = U().denda; g.s.usaha.kabar = 'Gerobakmu sempat diangkut petugas. Dendanya sudah masuk hitungan.'; return lanjut([['satpol', `Denda ${rp(U().denda)}, ambil gerobaknya di belakang kantor. Kantornya tutup jam tiga. Sekarang jam tiga kurang lima.`]]); };
export const KARTU = [NAIK, BON, HUJAN, ULASAN, JATAH, PESAN];

/** Hasil awal sehari di tempat dan jam ini, sebelum ada kejadian. */
export function dasar(g) {
  const u = g.s.usaha, D = DAGANGAN[u.jenis], pas = g.jam() < D.ramai[1] && g.jam() + U().jam > D.ramai[0] + 1.5;
  return U().dasar + LAPAK[u.tempat].ramai + (pas ? U().pas : 0) + { tetap: 10, naik: 0, kecil: -10 }[u.harga] + Math.min(20, g.s.nama * 3) + Math.floor(g.acak() * 25);
}
function jaga(g) {
  const u = g.s.usaha, k = { hasil: dasar(g), denda: 0 }, kartu = kocok(g, KARTU), isi = kartu.slice(0, 3); u.buka = 'sendiri'; if (g.acak() < LAPAK[u.tempat].tertib) isi.splice(1, 0, TERTIB); else isi.push(kartu[3]);
  return rangkai(g, U().jam * 60 / isi.length, isi.map((f) => (lanjut) => f(g, k, lanjut)), () => {
    g.lelah(U().lelah); const n = Math.max(0, Math.round(k.hasil)); g.hasilUsaha(n); if (k.denda) g.bayar(k.denda, 'Denda gerobak', 'wajib');
    return { baris: [layar(`Bahan sudah dipotong. Hasil hari ini ${rp(n)}${k.denda ? `, dendanya ${rp(k.denda)}` : ''}.`), layar(n > 150 ? 'Kamu menghitungnya dua kali. Bukan karena ragu, karena senang.' : n > 80 ? 'Punggungmu protes, kantongmu tidak.' : 'Tidak semua hari ramai. Bosnya kamu, jadi tidak ada yang bisa dimarahi.')] };
  });
}

// ---- percakapan ----
const sibuk = (g) => { const s = g.s; return s.usaha.buka === 'sendiri' ? 'Hari ini sudah' : s.usaha.buka ? `${s.usaha.upah === 2 ? 'Dodi' : 'Mas Wawan'} sedang menjaganya` : s.antar || s.ojek ? 'Selesaikan dulu pesananmu' : s.motor.ada || s.sewaan ? 'Kembalikan dulu kendaraannya' : ''; };
export function gerobakku(g) {
  const s = g.s, u = s.usaha, D = DAGANGAN[u.jenis], L = LAPAK[u.tempat], tutup = sibuk(g), jam = g.jam(), kabar = u.kabar; u.kabar = null;
  const pindah = Object.entries(LAPAK).filter(([id]) => id !== u.tempat).map(([id, l]) => ({ t: `Dorong ke ${l.nama}`, kunci: u.buka ? 'Hari ini sudah buka di sini' : s.tenaga < 15 && 'Kamu terlalu capek', aksi: () => ({ baris: [layar(l.tertib ? `Dua puluh lima menit mendorong. Di sini ramai${u.izin === 'ada' ? '.' : ', dan petugas juga suka yang ramai. Kamu belum punya izin.'}` : 'Dua puluh lima menit mendorong. Di sini aman, dan pembelinya kamu kenal semua.')], selesai: () => g.pindahGerobak(id) }) }));
  return { baris: [layar(kabar ?? `${D.nama}, di ${L.nama}. ${jam < D.ramai[0] ? 'Belum jamnya, tapi rezeki kadang datang kepagian.' : jam < D.ramai[1] ? 'Ini jam ramainya.' : 'Jam ramainya sudah lewat.'}`)], pilihan: [
    { t: `Jualan sendiri, ${U().jam} jam`, kunci: tutup || s.lapak.buka === 'sendiri' && 'Tadi sudah jaga lapak. Badanmu cuma satu' || tidakBisa(g, 0, 'gerobak') || jam + U().jam > 23 && 'Sudah kemalaman', aksi: () => jaga(g) },
    dodiJaga(g) && { t: `Titipkan ke Dodi, upah ${rp(U().upah[2])}`, kunci: tutup || jam > 13 && 'Terlalu siang untuk mulai', aksi: () => { g.titipGerobak(2); return { baris: [['dodi', 'Kembaliannya nanti gue tulis. Yang salah gue garis bawah.']] }; } },
    { t: 'Titipkan ke Mas Wawan hari ini', kunci: tutup || jam > 13 && 'Terlalu siang untuk mulai', aksi: () => ({ baris: [['wawan', 'Saya bisa. Upahnya berapa? Tanya saja, bukan berharap.']], pilihan: [
      { t: `${rp(U().upah[1])}, seperti seharusnya`, aksi: () => { g.titipGerobak(1); return { baris: [['wawan', '(menghitung jarinya) Kebanyakan enggak, Mas? Ya sudah, jangan dihitung ulang.']] }; } },
      { t: `${rp(U().upah[0])}, namanya juga merintis`, aksi: () => { g.titipGerobak(0); return { baris: [['wawan', 'Merintis. Dulu bos saya juga merintis. Sekarang rumahnya tiga, saya masih merintis.']] }; } }, { t: 'Tidak jadi' }] }) },
    { t: 'Dorong ke tempat lain', kunci: tutup, aksi: () => ({ baris: [layar('Gang aman tapi sepi. Halte dan sekolah ramai, dan ramai artinya ada petugas.')], pilihan: [...pindah, { t: 'Di sini saja' }] }) },
    { t: 'Biarkan dulu' }] };
}
/** Pilihan di percakapan Bang Udin. */
export const jualBeliGerobak = (g) => {
  const u = g.s.usaha, J = U().modal;
  if (u.jenis) return { t: 'Jual gerobakku', aksi: () => ({ baris: [['udin', `Separuh harga, ${rp(J / 2)}. Separuhnya lagi kenangan, dan kenangan saya tidak terima.`]], pilihan: [{ t: `Jual, terima ${rp(J / 2)}`, kunci: u.buka === 'titip' && 'Masih dijaga Mas Wawan', aksi: () => { g.jualGerobak(); return { baris: [['udin', 'Nanti ada yang beli lagi. Selalu ada yang mau mulai.']] }; } }, { t: 'Tidak jadi' }] }) };
  return { t: 'Tanya gerobak bekas', aksi: () => ({ baris: [['udin', `Ini, ${rp(J)}. Yang punya dulu sukses.`], ['kamu', 'Terus kenapa dijual?'], ['udin', 'Itu cerita lain, dan ceritanya tidak saya jual.'], ...(g.s.uang < J ? [layar(g.bukaPinjol() ? 'Uangmu belum cukup. Di Dompet, SenyumCash bersedia sekali membantu. Bersedia sekali.' : 'Uangmu belum cukup.')] : [])], pilihan: [
    ...Object.entries(DAGANGAN).map(([id, D]) => ({ t: `Beli, untuk jualan ${D.nama.toLowerCase()}`, harga: J, aksi: () => { g.beliGerobak(id); return { baris: [['udin', 'Selamat. Mulai hari ini kalau rugi, ruginya milik sendiri.'], layar(`Gerobakmu menunggu di mulut gang, dekat konter pulsa. ${D.nama} paling laku jam ${Math.floor(D.ramai[0])} sampai ${Math.floor(D.ramai[1])}.`)] }; } })), { t: 'Pikir-pikir dulu' }] }) };
};
/** Pilihan di percakapan Pak RT. */
export const urusIzin = (g) => {
  const u = g.s.usaha; if (!u.jenis || u.izin === 'ada') return false;
  return { t: 'Urus izin usaha', aksi: () => ({ baris: [['rt', u.izin ? 'Berkasnya sudah naik. Naik ke meja yang lebih tinggi maksudnya, bukan disetujui.' : 'Gratis, tertulis di dinding. Dua kali datang, dua hari. Kalau buru-buru, dindingnya bisa ditutup kalender.']], pilihan: [
    { t: u.izin ? 'Antre lagi, satu setengah jam' : 'Antre, satu setengah jam', kunci: u.izin === g.s.hari ? 'Baru dilayani lagi besok' : g.jam() > 15 && 'Loketnya sudah tutup', aksi: () => { const jadi = g.antreIzin(); return { baris: jadi ? [['rt', 'Jadi. Difotokopi tiga, aslinya jangan hilang, yang fotokopi jangan dipercaya.'], layar('Kamu punya izin usaha. Petugas ketertiban akan kecewa.')] : [['rt', 'Sip. Besok datang lagi, bawa berkas yang sama. Biar mereka kenal.']] }; } },
    { t: 'Lewat orang dalam', harga: U().calo, aksi: () => { g.caloIzin(); return { baris: [['rt', '(menggeser kalender) Oh, ternyata berkasnya sudah jadi dari kemarin.'], layar('Suratnya asli. Jalannya yang tidak.')] }; } }, { t: 'Nanti saja' }] }) };
};

// ---- gerobaknya di jalan ----
/** @param alat { scene, props, ramai, solid } */
/** Gerobak besar yang dibawa Bang Rompal di Malam Penagihan: di belakang orang-orangnya, belum berisi. */
export function gerobakKosong() {
  const grup = new THREE.Group(), a = alatBentuk(grup, { props: {}, cetakan: {} }); a.kotak('#6b4a2c', 0, .62, 0, 1.3, .08, 2.2); for (const x of [-.64, .64]) a.kotak('#8a6240', x, .82, 0, .05, .34, 2.2); a.kotak('#8a6240', 0, .82, -1.08, 1.3, .34, .05);
  for (const x of [-.74, .74]) a.tabung('#22242a', x, .36, 0, .36, .07, [0, 0, Math.PI / 2], .36); for (const x of [-.5, .5]) a.kotak('#8a6240', x, .66, 1.5, .06, .06, 1); a.kotak('#8a6240', 0, .66, 1.98, 1.1, .06, .06);
  grup.position.set(0, 0, -7.1); grup.visible = false; return grup;
}
export function buatGerobak({ scene, props, ramai, solid }) {
  const grup = new THREE.Group(); scene.add(grup); grup.visible = false; const kotak = solid.filter((b) => b.lapak), letak = kotak.map((b) => [b.x0, b.x1]); let kini = '', P = null;
  const wawan = { diam: true, tetap: true, jam: [], x: 0, z: 0, h: 0, rupa: 1, gaya: 8, skala: 1, fase: 0 }, antre = [0, 1].map((i) => ({ ...wawan, rupa: 2 + i, gaya: 8 + i })); ramai.orang.push(wawan, ...antre);
  function bangun(D) {
    grup.traverse((m) => { if (m.isMesh && m.material.map) { m.material.map.dispose(); m.material.dispose(); } }); grup.clear(); const a = alatBentuk(grup, { props, cetakan: {} });
    a.kotak(D.warna, 0, .55, 0, 1.5, .8, .7); a.kotak('#d9dbdc', 0, .97, 0, 1.56, .05, .76); for (const x of [-.55, .55]) a.tabung('#22242a', x, .2, .38, .2, .06, [Math.PI / 2, 0, 0], .2); for (const x of [-.7, .7]) for (const z of [-.3, .3]) a.kotak('#8a6240', x, 1.5, z, .04, 1.1, .04);
    for (let i = 0; i < 7; i++) a.kotak(i % 2 ? '#f4efe2' : D.warna, -.75 + i * .25, 2.1, 0, .25, .06, 1.15); for (const x of [-.55, .55]) a.kotak('#8a6240', x, .8, -.6, .04, .04, .55);
    a.papan(1.44, .46, 0, .58, .36, 0, lukisBaris('#ffc914', [[D.papan[0], .5, '#a81d30'], [D.papan[1], .28, '#1b1b2a']]));
    if (D === DAGANGAN.gorengan) { a.tabung('#1b1b1d', -.35, 1.03, 0, .25, .07); a.kotak('#c9ccce', .32, 1.01, 0, .6, .03, .5); for (let i = 0; i < 10; i++) a.bola(i % 3 ? '#d9912f' : '#b86b22', .1 + (i % 4) * .14, 1.05, -.14 + Math.floor(i / 4) * .14, .06, .035, .045); }
    else for (let i = 0; i < 8; i++) a.tabung(D === DAGANGAN.kopi ? '#3b2314' : i % 2 ? '#cfe6b8' : '#b87a3a', -.1 + (i % 4) * .17, 1.07, -.1 + Math.floor(i / 4) * .2, .05, .15, undefined, .04);
    if (D !== DAGANGAN.gorengan) { a.tabung('#c9ccce', -.45, 1.18, 0, .17, .38); a.bola('#22242a', -.45, 1.39, 0, .04); }
  }
  /** Samakan dengan simpanan. Dipanggil waktu hari dimuat dan tiap kali gerobaknya berubah. */
  function atur(u) {
    const ada = !!u.jenis, L = LAPAK[u.tempat], [x, z] = L.di, maju = Math.cos(L.h); if (ada && kini !== u.jenis) bangun(DAGANGAN[u.jenis]); kini = u.jenis; grup.visible = ada; grup.position.set(x, 0, z); grup.rotation.y = L.h; P = ada ? new THREE.Vector3(x, 0, z + maju * .9) : null;
    kotak.forEach((b, i) => { [b.x0, b.x1] = ada && b.lapak === u.tempat ? letak[i] : [1e6, 1e6]; }); wawan.jam = ada && u.buka === 'titip' ? [[6, 19]] : []; Object.assign(wawan, { x: x + 1.15, z, h: L.h });
    antre.forEach((o, i) => { o.jam = ada && u.buka ? [[6, 19]] : []; o.x = x - .5 + i * .8; o.z = z + maju * (1 + i * .25); o.h = L.h + Math.PI; });
  }
  return { grup, atur, di: () => P };
}
