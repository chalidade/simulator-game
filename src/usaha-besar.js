import * as THREE from 'three';
import { ATUR, rp } from './data.js';
import { alatBentuk, lukisBaris } from './momen.js';
import { kocok, rangkai, tidakBisa } from './shift.js';

// Usaha sesudah gerobak: lapak tetap di pasar, dan motor kredit yang disewakan ke pengemudi lain. Angkanya di ATUR.lapak dan ATUR.kredit.

export const JUALAN_LAPAK = {
  sayur: { nama: 'Sayur', papan: ['SAYUR SEGAR', 'layunya belum'], warna: '#2f8f5b', naik: 'Cabai', kata: 'Bayamnya segar? Yang kemarin segarnya cuma di sini.' },
  sembako: { nama: 'Sembako', papan: ['SEMBAKO', 'sembilan bahan, enam yang ada'], warna: '#1762a8', naik: 'Beras', kata: 'Beras dua liter. Yang murah, tapi jangan kelihatan murah.' },
  kelontong: { nama: 'Perabot', papan: ['PERABOT MURAH', 'ember tidak pernah ingkar'], warna: '#c9552f', naik: 'Plastik', kata: 'Embernya kuat? Yang lama retak, kami masih bersama.' },
};
/** Letak lapak kosong di Pasar Kapuk, menghadap pintu pasar. */
export const LAPAK_PASAR = [-23.5, 20];
const L = () => ATUR.lapak, K = () => ATUR.kredit, layar = (t) => ['layar', t];
export const nilaiUsaha = (g) => (g.s.usaha.jenis ? ATUR.usaha.modal / 2 : 0) + (g.s.lapak.jenis ? L().modal / 2 : 0);

// ---- sehari di pasar ----
const HARGA = (g, k, lanjut) => {
  const D = JUALAN_LAPAK[g.s.lapak.jenis];
  return { baris: [['agen', `${D.naik} naik dua kali sejak subuh. Yang kedua karena yang pertama tidak ada yang protes.`]], pilihan: [
    { t: 'Ikut naik', aksi: () => { k.hasil += 15; return lanjut([['pembeli', 'Segini? (menaruhnya lagi, pelan) Lihat saja dulu, ya.'], layar('Yang jadi beli membeli separuh dari biasanya.')]); } },
    { t: 'Campur dengan stok kemarin', aksi: () => { k.hasil += 35; g.namaBaik(-1); return lanjut([layar('Yang bagus di atas, yang kemarin di bawah. Seorang ibu mengangkat yang atas, lalu melihatmu lama.')]); } },
    { t: 'Tahan harga hari ini', aksi: () => { k.hasil -= 25; g.namaBaik(1); return lanjut([['pembeli', 'Belum naik? Tunggu, saya panggil adik saya.']]); } }] };
};
const TIMBANGAN = (g, k, lanjut) => ({ baris: [['agen', 'Timbanganmu terlalu jujur. Saya punya yang lebih ramah. Sekilo isinya sembilan ons, tidak ada yang sakit hati.']], pilihan: [
  { t: 'Pakai yang ramah', aksi: () => { g.s.jejakKotor++; if (g.acak() < L().ketahuan) { k.hasil -= 60; g.namaBaik(-2); return lanjut([['pembeli', 'Saya timbang di rumah sembilan ons. Timbangan rumah saya bekas posyandu. Bayi saja tidak dibohongi.'], layar(`Tiga orang minta uangnya kembali. Satu pasar menonton.`)]); } k.hasil += 45; return lanjut([layar('Tidak ada yang sadar. Kamu jadi ikut menimbang belanjaanmu sendiri di tempat lain.')]); } },
  { t: 'Tidak, yang ini saja', aksi: () => { k.hasil += 5; return lanjut([['agen', 'Terserah. Orang jujur itu bagus. Biasanya di papan nama.']]); } }] });
const TAWAR = (g, k, lanjut) => ({ baris: [['wati', JUALAN_LAPAK[g.s.lapak.jenis].kata], ['wati', 'Berapa? Mahal. Separuhnya, ya. Saya langganan.'], layar('Kamu belum pernah melihatnya di sini.')], pilihan: [
  { t: 'Turunkan sedikit', aksi: () => { k.hasil += 10; return lanjut([['wati', 'Nah. (membayar dengan uang pas yang sudah disiapkan dari rumah)']]); } },
  { t: 'Harga pas, Bu', aksi: () => { const pergi = g.acak() < .5; k.hasil += pergi ? -10 : 25; return lanjut([['wati', 'Ya sudah.'], layar(pergi ? 'Bu Wati pergi. Kamu menunggu dipanggil balik. Itu bagian pembeli, bukan bagianmu.' : 'Bu Wati berjalan lima langkah, menunggu dipanggil, lalu kembali sendiri.')]); } }] });
const KARCIS = (g, k, lanjut) => ({ baris: [['preman', 'Karcis kebersihan. Yang hijau keamanan. Yang kuning untuk biaya cetak karcis.'], layar('Pasarnya kotor, tidak aman, dan karcisnya fotokopi.')], pilihan: [
  { t: `Bayar ketiganya, ${rp(20)}`, aksi: () => { k.hasil -= 20; return lanjut([['preman', 'Simpan karcisnya. Besok warnanya ganti.']]); } },
  { t: 'Minta kuitansi bercap', aksi: () => { if (g.s.nama >= ATUR.preman.warga) { g.namaBaik(1); return lanjut([layar('Lapak kiri ikut minta kuitansi. Lalu lapak kanan. Lalu satu lorong.'), ['preman', 'Capnya… ketinggalan. (pergi mengambil cap, tidak kembali)']]); } k.hasil -= 40; return lanjut([layar('Tidak ada yang ikut bicara. Kamu orang baru di lorong ini.'), ['preman', 'Capnya ada. (menginjak daganganmu) Itu capnya.']]); } }] });
const DARING = (g, k, lanjut) => ({ baris: [['pembeli', '(memotret daganganmu, lalu mengetik) Di aplikasi lebih murah dua ribu, Bang. Gratis ongkir.'], ['pembeli', 'Tapi datangnya Kamis.']], pilihan: [
  { t: 'Samakan harganya', aksi: () => { k.hasil += 5; return lanjut([['pembeli', 'Oke. Saya tetap kasih bintang empat, ya. Belum dibungkus.']]); } },
  { t: 'Tunggu Kamis saja, Kak', aksi: () => { const balik = g.acak() < .45; k.hasil += balik ? 25 : -5; return lanjut([layar(balik ? 'Dia berdiri dua menit, menghitung lapar, lalu membayar harga penuh.' : 'Dia pergi. Fotonya masuk grup keluarga dengan tulisan “mahal”.')]); } }] });
const TINI = (g, k, lanjut) => ({ baris: [['agen', 'Bu Tini titip pesan. Belanja warungnya minta dibayar minggu depan. Dagangannya sepi sejak ada ayam goreng yang ada mainannya.']], pilihan: [
  { t: `Boleh, catat ${rp(L().bon)}`, aksi: () => { k.hasil -= L().bon; g.dekat('tini', 1); g.s.usaha.bon.push([g.s.hari, L().bon]); return lanjut([layar('Belanjanya diantar anak sebelah. Kembalinya bukan uang, tapi sebungkus nasi.')]); } },
  { t: 'Tunai saja, di sini bukan yayasan', aksi: () => { k.hasil += 10; g.dekat('tini', -1); return lanjut([['agen', 'Saya sampaikan. Kata-katanya saya perhalus.']]); } }] });
export const KARTU_PASAR = [HARGA, TIMBANGAN, TAWAR, KARCIS, DARING, TINI];

function jaga(g) {
  const k = { hasil: L().dasar + (g.jam() < 8 ? L().subuh : 0) + Math.min(20, g.s.nama * 3) + Math.floor(g.acak() * 40) }, p = g.s.lapak; p.buka = 'sendiri';
  return rangkai(g, L().jam * 15, kocok(g, KARTU_PASAR).slice(0, 4).map((f) => (lanjut) => f(g, k, lanjut)), () => {
    g.lelah(L().lelah); const n = Math.max(0, Math.round(k.hasil)); g.hasilUsaha(n, 'Hasil lapak pasar');
    return { baris: [layar(`Bahan, sewa meja, dan listrik sudah dipotong. Hasil hari ini ${rp(n)}.`), layar(n > 220 ? 'Suaramu habis. Dagangannya juga.' : n > 140 ? 'Lorongnya mulai hafal namamu, atau setidaknya nama daganganmu.' : 'Hari sepi. Pedagang sebelah bilang besok ramai. Kemarin dia juga bilang begitu.')] };
  });
}

// ---- percakapan di lapak ----
const hargaLapak = (g) => L().modal + (g.punya('domisili') ? 0 : L().tanpaSurat);
export function lapakPasar(g) {
  const p = g.s.lapak, jam = g.jam();
  if (!p.jenis) return { baris: [layar('Satu meja kosong. Di atasnya kardus bertulisan: “DIOPER. Yang lama sudah menyerah. Mejanya belum.”'), ['agen', `${rp(L().modal)}, sampai akhir tahun. ${g.punya('domisili') ? 'Suratmu lengkap? Wah. Jarang.' : `Belum punya surat domisili? Tambah ${rp(L().tanpaSurat)}. Itu bukan pungli, itu simpati.`}`]], pilihan: [
    ...Object.entries(JUALAN_LAPAK).map(([id, D]) => ({ t: `Ambil, jualan ${D.nama.toLowerCase()}`, harga: hargaLapak(g), kunci: g.s.buron && 'Wajahmu ada di grup warga', aksi: () => { g.beliLapak(id, hargaLapak(g)); return { baris: [['agen', 'Selamat. Sekarang kalau ada yang bilang pasar sepi, itu keluhanmu juga.'], layar(`Lapakmu buka dari subuh. Datang sebelum jam delapan, pembelinya lebih banyak. ${g.s.usaha.jenis ? 'Gerobakmu bisa dititipkan selagi kamu di sini.' : ''}`)] }; } })), { t: 'Lihat-lihat saja' }] };
  const D = JUALAN_LAPAK[p.jenis], kabar = p.kabar; p.kabar = null;
  const tutup = p.buka === 'sendiri' ? 'Hari ini sudah' : p.buka ? 'Mbok Yem sedang menjaganya' : '';
  return { baris: [layar(kabar ?? `Lapak ${D.nama.toLowerCase()}mu. ${jam < 8 ? 'Lorongnya penuh, becek, dan semuanya terburu-buru. Jam bagus.' : jam < 13 ? 'Yang datang sekarang menawar lebih lama.' : 'Pasar mulai menyapu dirinya sendiri.'}`)], pilihan: [
    { t: `Jaga sendiri, ${L().jam} jam`, kunci: tutup || g.s.usaha.buka === 'sendiri' && 'Tadi sudah jaga gerobak. Badanmu cuma satu' || tidakBisa(g, 0, 'gerobak') || jam > 12.5 && 'Pasarnya sudah mau tutup', aksi: () => jaga(g) },
    { t: 'Titipkan ke Mbok Yem', kunci: tutup || jam > 11 && 'Terlalu siang untuk mulai', aksi: () => ({ baris: [['yem', 'Saya jaga pasar ini sejak atapnya masih langit. Upah terserah, Nak. Terserah itu ada angkanya.']], pilihan: [
      { t: `${rp(L().upah[1])} dan makan siang`, aksi: () => { g.titipLapak(1); return { baris: [['yem', 'Makan siang? (melipat uangnya ke dalam kain) Yang dulu cuma kasih semangat.']] }; } },
      { t: `${rp(L().upah[0])} saja`, aksi: () => { g.titipLapak(0); return { baris: [['yem', 'Ya. Nanti kalau saya pusing, saya duduk sebentar. Yang beli biar menunggu.']] }; } }, { t: 'Tidak jadi' }] }) },
    { t: 'Oper lapak ini', kunci: p.buka === 'titip' && 'Masih dijaga Mbok Yem', aksi: () => ({ baris: [['agen', `Saya terima ${rp(L().modal / 2)}. Kardusnya masih saya simpan. Tulisannya juga masih benar.`]], pilihan: [{ t: `Oper, terima ${rp(L().modal / 2)}`, aksi: () => { g.jualLapak(); return { baris: [['agen', 'Tidak usah malu. Meja ini sudah melihat yang lebih parah.']] }; } }, { t: 'Tidak jadi' }] }) },
    { t: 'Biarkan dulu' }] };
}
/** Malam: titipan disetor. Dipanggil dari Hari.tamat. */
export function lapakMalam(g) {
  const s = g.s, p = s.lapak, A = L(); if (p.buka !== 'titip') return;
  const upah = A.upah[p.upah], kotor = Math.round((A.titip[0] + g.acak() * (A.titip[1] - A.titip[0])) * A.titip[2]);
  if (g.acak() < A.sial[p.upah]) { g.bayar(A.rugi, 'Rugi lapak pasar', 'wajib'); g.hasilUsaha(-A.rugi); p.kabar = p.upah ? `Kemarin lorongnya banjir selutut. Dagangan bawah hanyut. Rugi ${rp(A.rugi)}. Mbok Yem sempat menyelamatkan timbangannya.` : `Mbok Yem pingsan jam sepuluh, belum makan. Lapaknya ditinggal terbuka. Rugi ${rp(A.rugi)}, dan yang malu kamu.`; if (!p.upah) g.namaBaik(-1); }
  else { g.hasilUsaha(kotor - upah, 'Setoran lapak pasar'); p.kabar = `Mbok Yem setor ${rp(kotor)}, upahnya ${rp(upah)}. Uangnya diikat karet, dipisah menurut kesedihan pembelinya.`; }
}

// ---- motor kredit ----
const UTANG = 'Cicilan motor sewaan';
/** Pilihan di percakapan Mas Yanto. */
export function motorKredit(g) {
  const s = g.s, m = s.kredit; if (s.hari < K().mulai || s.cerita.kerja === 'ojol') return false;
  if (!m.ada) return { t: 'Tanya motor kredit buat disewakan', aksi: () => ({ baris: [['yanto', `Uang muka ${rp(K().muka)}. Yang narik Jaka, orangnya rajin, SIM-nya hidup. Dia setor ${rp(K().setoran)} sehari, ${rp(K().cicil)}-nya buat cicilan.`], ['yanto', 'Enaknya, kamu tidur dia jalan. Enggak enaknya, kamu tidur dia jalan.'], layar('Kalau setorannya berhenti, cicilannya tidak ikut berhenti.')], pilihan: [
    { t: 'Ambil, tanda tangan', harga: K().muka, kunci: s.buron && 'Mas Yanto pura-pura sibuk', aksi: () => { g.ambilKredit(); return { baris: [['jaka', 'Saya rawat kayak motor sendiri, Bang. Motor saya yang dulu juga ditarik.'], layar('Kontraknya sebelas halaman. Yang dibacakan cuma tempat tanda tangan. Setoran masuk tiap malam ke Dompet.')] }; } }, { t: 'Pikir-pikir dulu' }] }) };
  if (m.rusak) return { t: 'Urus motor kreditmu yang rusak', aksi: () => ({ baris: [['jaka', 'Diserempet mobil, Bang. Mobilnya berhenti sebentar, buat ngecek mobilnya.'], layar(`Ongkos bengkel ${rp(K().rusak)}. Selama motornya diam, cicilannya ${rp(K().cicil)} sehari masuk utangmu.`)], pilihan: [
    { t: 'Bayar bengkelnya', harga: K().rusak, aksi: () => { g.bayar(K().rusak, 'Bengkel motor kredit'); m.rusak = null; g.namaBaik(1); return { baris: [['jaka', 'Besok saya jalan lagi. Subuh. Sebelum orang yang nyerempet bangun.']] }; } },
    { t: 'Suruh Jaka yang tanggung', aksi: () => { m.rusak = null; m.diam = s.hari + K().diam; g.namaBaik(-1); return { baris: [['jaka', '(mengangguk lama) Ya, Bang. Saya cari pinjaman dulu.'], layar(`Motornya jalan lagi ${K().diam} hari lagi. Selama itu tidak ada setoran. Dompet Jaka memasang aplikasi yang logonya bibir tersenyum.`)] }; } }, { t: 'Nanti dulu' }] }) };
  return { t: 'Tanya motor kreditmu', aksi: () => ({ baris: [['yanto', m.diam ? 'Jaka masih cari uang bengkel. Motornya tidur di rumah saudaranya.' : 'Jalan terus. Jaka narik sampai sepuluh jam. Aplikasinya bilang dia “fleksibel”.']], pilihan: [
    { t: 'Kembalikan motornya, berhenti kredit', aksi: () => ({ baris: [['yanto', 'Uang mukanya hangus, lho. Itu halaman sembilan.']], pilihan: [{ t: 'Kembalikan', aksi: () => { g.lepasKredit(); return { baris: [['jaka', 'Enggak apa-apa, Bang. Saya sudah biasa turun di tengah jalan.']] }; } }, { t: 'Tidak jadi' }] }) }, { t: 'Oh, ya sudah' }] }) };
}
/** Malam: setoran Jaka masuk, atau cicilannya menumpuk. */
export function kreditMalam(g) {
  const s = g.s, m = s.kredit, A = K(); if (!m.ada || m.ada === s.hari) return; const kirim = (dari, teks) => s.kantor.surat.push({ dari, hari: s.hari + 1, jam: 7, teks });
  if (m.diam && s.hari >= m.diam) m.diam = null;
  if (!m.rusak && !m.diam) { if (g.acak() >= A.sial) return g.hasilUsaha(A.setoran - A.cicil, 'Setoran motor kredit'); m.rusak = s.hari; kirim('jaka', 'Bang, motornya diserempet. Saya enggak apa-apa, cuma lecet. Motornya yang apa-apa. Saya di pangkalan sama Mas Yanto.'); }
  g.utang(A.cicil, UTANG);
  if ((s.utang.find((u) => u[0] === UTANG)?.[1] ?? 0) >= A.tarik) { g.lepasKredit(); g.namaBaik(-1); kirim('jaka', 'Bang, motornya ditarik tadi malam. Orangnya empat, sopan semua. Katanya Abang nunggak. Saya jalan kaki pulang.'); }
}

// ---- lapaknya di pasar ----
/** @param alat { scene, props, ramai } */
export function buatLapakPasar({ scene, props, ramai }) {
  const grup = new THREE.Group(), [x, z] = LAPAK_PASAR; grup.position.set(x, 0, z); grup.rotation.y = Math.PI; scene.add(grup); let kini = null;
  const orang = { diam: true, tetap: true, jam: [], x, z, h: Math.PI, rupa: 1, gaya: 8, skala: 1, fase: 0 }, yem = { ...orang, z: z + 1.55 }, beli = [-.7, .5].map((e, i) => ({ ...orang, x: x + e, z: z - 1.75 - i * .3, h: i * .3, rupa: 2 * i, gaya: 8 + i })); ramai.orang.push(yem, ...beli);
  function bangun(jenis) {
    grup.traverse((m) => { if (m.isMesh && m.material.map) { m.material.map.dispose(); m.material.dispose(); } }); grup.clear(); const a = alatBentuk(grup, { props, cetakan: {} }), D = JUALAN_LAPAK[jenis];
    a.model('market_stall', 0, 0, 0, 0);
    if (!D) { a.papan(1.3, .6, 0, .75, 1.32, 0, lukisBaris('#b98a56', [['DIOPER', .55, '#1b1b2a'], ['mejanya belum menyerah', .26, '#1b1b2a']])); return; }
    a.papan(1.9, .5, 0, 2.42, 1.42, 0, lukisBaris(D.warna, [[D.papan[0], .56, '#ffffff'], [D.papan[1], .28, '#ffe9b0']]), .25);
    const W = { sayur: ['#3f8f3a', '#c9302c', '#e8842a', '#7fb24a'], sembako: ['#f4efe2', '#e9c14d', '#8a5a2a', '#d9dbdc'], kelontong: ['#c9302c', '#1762a8', '#ffc914', '#2f8f5b'] }[jenis];
    for (let i = 0; i < 4; i++) for (let k = 0; k < 5; k++) { const px = -.98 + i * .65, dx = (k % 3 - 1) * .15, dz = k > 2 ? .1 : -.12; if (jenis === 'sayur') a.bola(W[i], px + dx, 1.02 + (k === 4 ? .1 : 0), .55 + dz, .1, .08, .1); else if (jenis === 'sembako') a.kotak(W[(i + k) % 4], px + dx, 1.06, .55 + dz, .13, .24, .12); else a.tabung(W[(i + k) % 4], px + dx, 1.05 + (k > 2 ? .12 : 0), .55 + dz, .11, .2, undefined, .11); }
    for (const e of [-1.25, 1.25]) for (let i = 0; i < 3; i++) a.kotak(W[(i + 1) % 4], e, .13 + i * .24, 1.3, .36, .23, .32, [0, i * .2, 0]);
  }
  /** Samakan dengan simpanan. */
  function atur(p) { if (kini !== (p.jenis ?? 'kosong')) { kini = p.jenis ?? 'kosong'; bangun(p.jenis); } yem.jam = p.buka === 'titip' ? [[5, 17]] : []; for (const o of beli) o.jam = p.buka ? [[5, 17]] : []; }
  return { grup, atur, di: () => new THREE.Vector3(x, 0, z - 1.7) };
}
