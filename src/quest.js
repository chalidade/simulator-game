import { questAtap } from './atap.js';
import { questAngker } from './angker-data.js';
import { kebakaranTerbuka, questKebakaran } from './kebakaran-data.js';
import { questMakam } from './makam-data.js';
import { ATUR, ORANG, pernahAntar, rp } from './data.js';
import { ceritaBerikut, ceritaHari } from './babak.js';
import { CERITA, tagihanDekat, titikCerita, tujuanCerita } from './cerita.js';
import { HARI_PENAGIHAN, hariMainBerikut } from './hari-main.js';
import { tanyaBesok } from './gantung.js';
import { BANTU } from './jadwal-data.js';
import { tujuanKantor } from './kantor.js';
import { rantaiTerbuka } from './rantai.js';
import { questMisi } from './misi-data.js';
import { KASIR } from './keseharian.js';
import { TEMPAT } from './peta.js';
import { rumahku } from './rumah.js';
import { gangguanKini, modalTerbuka } from './usaha-tumbuh.js';
import { LAPAK } from './usaha.js';

// Semua yang bisa dikerjakan sekarang, untuk peta dan daftar quest. Tidak mengubah apa pun; hanya membaca keadaan hari ini.
const BANTUAN = 4, jarak = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const WARUNG = [2.6, -3.3], PANGKALAN = [-4.7, 1.2], jamTeks = (j) => `${String(Math.floor(j)).padStart(2, '0')}.${String(Math.round(j % 1 * 60)).padStart(2, '0')}`;
export const JENIS = { utama: { nama: 'Quest utama', tanda: '!', warna: '#d7263d' }, misi: { nama: 'Quest sampingan', tanda: '★', warna: '#1762a8' }, sampingan: { nama: 'Quest sampingan', tanda: '?', warna: '#1762a8' }, kerja: { nama: 'Cari uang', tanda: 'Rp', warna: '#1d7d4c' } };

const KET = { loket: 'Surat domisili, di Layanan warga. Tutup jam 15.00.', kerja: 'Ada yang mencari pekerja di warung Bu Tini.', upah: 'Bayaranmu menunggu di tempat kerja, sampai jam 21.00.' };

/** Apa yang ditunggu sesudah hari ini: { hari, petunjuk, tanya, cerita, tagihan, mundur }, untuk layar tutup hari dan hari yang kosong. hari: hari main berikutnya. mundur: berapa hari lagi sampai Bang Rompal menagih semua utang. */
export function besok(g) {
  const s = g.s, n = hariMainBerikut(s.hari), k = ceritaBerikut(s.hari), sewa = tagihanDekat(g); if (s.tamat && !g.bisaLanjut()) return null; const t = tanyaBesok(g);
  return { hari: n, mundur: s.hari >= 10 && s.hari < HARI_PENAGIHAN ? HARI_PENAGIHAN - s.hari : null, petunjuk: t?.petunjuk, tanya: t?.tanya, cerita: t ? null : n < 8 || k ? `Ada cerita baru di hari ke-${n}.` : null, tagihan: sewa ? sewa < n ? `Tanggal ${sewa} ${g.kataSewa()} ${rp(g.hargaSewa())} dibayar sendiri, kalau uangmu cukup.` : `${sewa === s.hari + 1 ? 'Besok' : `Tanggal ${sewa}`} malam kamu harus bayar ${g.kataSewa()}, ${rp(g.hargaSewa())}.` : null };
}

/**
 * @param letak(id) tempat seorang warga berdiri sekarang, [x, z], atau null kalau tidak sedang di luar
 * @param acara kejadian acak yang sudah terlihat, { nama, di } atau null
 * @param pemain letak pemain; dari semua yang butuh bantuan, hanya beberapa yang terdekat ditampilkan
 * @returns { jenis: utama | misi | sampingan | kerja, nama, ket, di: [x, z] | null, nanti }[]; nanti: belum jamnya
 */
export function daftarQuest(g, { letak = () => null, acara = null, pemain = [0, 0] } = {}) {
  const s = g.s, T = s.tanda, j = g.jam(), l = [], tambah = (jenis, nama, ket, di, nanti = false) => l.push({ jenis, nama, ket, di: di ? [...di] : null, nanti }), rumah = s.rumah.id === 1 ? [-2.2, -25] : rumahku(g).di;
  // ---- cerita utama
  if (s.sewa.status === 'belum') tambah('utama', 'Temui Bu Ida', 'Dia sudah menunggu di depan kamarmu.', letak('ida') ?? rumah);
  else if (s.buron) { tambah('utama', 'Kabur lewat terminal', 'Kalau kamu kabur, Season 1 langsung tamat.', TEMPAT.terminal.di); tambah('utama', 'Serahkan diri', 'Polisi ada di Layanan warga.', TEMPAT.layanan.di); }
  else {
    const cerita = titikCerita(g); for (const t of cerita) tambah(t.wajib ? 'utama' : 'sampingan', t.nama, t.tujuan ?? (t.wajib && (tujuanCerita(g) || tujuanKantor(g)) || KET[t.id] || 'Sedang terbuka sekarang.'), t.di);
    const c = s.cerita; if (s.hari === 2 && !c.surat && !c.nanti && j < CERITA.loket.buka) tambah('utama', 'Urus surat domisili', 'Di kantor Layanan warga. Buka jam 08.00.', TEMPAT.layanan.di, true);
    if (s.hari >= 3 && s.hari < 8 && !c.kerja && !s.kantor.kerja && j < CERITA.tawaran) tambah('utama', 'Tawaran kerja', 'Ada yang mencari pekerja di warung Bu Tini, mulai jam 15.00.', WARUNG, true);
    for (const k of ceritaHari(g)) { if (k.titik && j < k.titik.jam[0]) tambah('utama', k.titik.nama, /jam/.test(k.tujuan) ? k.tujuan : `${k.tujuan}. Mulai jam ${jamTeks(k.titik.jam[0])}.`, k.titik.di, true); else if (!k.titik && k.malam) tambah('utama', 'Malam ini di kamarmu', 'Akan ada kejadian waktu kamu mau tidur.', rumah, j < 19); }
    if (s.sewa.status === 'jalan') tambah('utama', `Bayar ${g.kataSewa()} ${rp(g.sisaSewa())}`, s.uang >= g.sisaSewa() ? 'Uangnya cukup.' : `Kurang ${rp(g.sisaSewa() - s.uang)}, sebelum jam ${ATUR.jamTagih}.00.`, s.rumah.id === 1 ? letak('ida') ?? rumah : rumah);
    if (!l.some((q) => q.jenis === 'utama')) { const kalimat = s.hari > 1 && tujuanCerita(g), b = besok(g); tambah('utama', 'Lanjut ke hari berikutnya', kalimat || `${b?.cerita ?? ''} Tidur di ${s.rumah.id ? 'kamarmu' : 'terminal'} kapan saja untuk melewati hari ini.`.trim(), rumah); }
  }
  { const q = questMisi(g); if (q) tambah('misi', q.nama, q.ket, q.di, q.nanti); }
  { const q = !kebakaranTerbuka(g) && questKebakaran(g); if (q) tambah('sampingan', q.nama, q.ket, q.di); }
  { const q = questMakam(g); if (q) tambah('sampingan', q.nama, q.ket, q.di, q.nanti); }
  { const q = questAngker(g); if (q) tambah('sampingan', q.nama, q.ket, q.di, q.nanti); }
  { const q = questAtap(g, letak('kakek') ?? [12.4, -16.6]); if (q) tambah('sampingan', q.nama, q.ket, q.di); }
  if (modalTerbuka(g)) tambah('sampingan', 'Modal pertama', 'Bu Tini punya gerobak lama yang menganggur. Temui dia di warung.', WARUNG);
  { const q = gangguanKini(g); if (q) tambah('sampingan', q.nama, 'Ada yang menunggumu di tempat usahamu.', LAPAK.gang.di); }
  // ---- sampingan
  if (s.curian) { tambah('sampingan', `Jual ${g.kataCurian()} curian`, `Bengkel tanpa papan di Tepi kali. Masuk pelan-pelan, dan jangan sambil dikejar. Bisa ada polisi.`, TEMPAT.kali.di); if (s.curian.asal) tambah('sampingan', `Kembalikan ${g.kataCurian()}nya`, 'Parkir lagi di tempat asalnya sebelum pemiliknya sadar.', s.curian.asal); }
  if (T.galon === 'bawa') tambah('sampingan', 'Antar galon', 'Ke Kakek Darmo, belok di gang samping.', letak('kakek') ?? [12.4, -16.6]);
  if (!s.buron) {
    if (!T.galon && j < 17.5) tambah(pernahAntar(g) ? 'kerja' : 'sampingan', 'Galon untuk Kakek Darmo', `Tanya kerjaan ke Bu Tini. ${rp(ATUR.galon)}.`, WARUNG);
    for (const k of rantaiTerbuka(g)) { const nanti = j < k.jam[0]; if (j < k.jam[1] && !(k.id in s.acak.hasil)) tambah('sampingan', k.nama, `${k.tujuan} ${nanti ? `Mulai jam ${jamTeks(k.jam[0])}.` : `Sampai jam ${jamTeks(k.jam[1])}.`}`, tempatRantai(k), nanti); }
    if (acara && !rantaiTerbuka(g).some((k) => k.nama === acara.nama)) tambah('sampingan', acara.nama, 'Sedang terjadi sekarang. Bubar kalau kamu menjauh.', acara.di);
    if (j >= 16.5 && j < 19 && !T.masjid && (!s.tonton?.masjid || s.uang < 30)) tambah('sampingan', 'Nasi kotak gratis', 'Di teras masjid, sampai jam 19.00.', TEMPAT.masjid.di);
    const bantu = Object.keys(BANTU).filter((id) => s.dibantu[id] === undefined).map((id) => [id, letak(id)]).filter(([, di]) => di).sort((a, b) => jarak(a[1], pemain) - jarak(b[1], pemain)); for (const [id, di] of bantu.slice(0, BANTUAN)) tambah('sampingan', `Bantu ${ORANG[id].nama}`, `Sedang butuh bantuan, di dekat ${dekat(di)}.`, di);
    // ---- cari uang
    if (s.milik.motor && !s.narikSendiri && !s.motor.ada && !s.sewaan && g.adaPesanan('ojek') && j < 20) tambah('kerja', 'Ngojek pakai motormu', 'Nyalakan aplikasinya dari Kendaraan di ponsel.', [s.milik.motor.x, s.milik.motor.z]);
    else if (!s.milik.motor && !s.motorKe && !s.motor.ada && j >= ATUR.jamMotor && j < ATUR.jamPinjam) tambah('kerja', 'Ngojek', 'Pinjam motor Mas Yanto, atau antar jalan kaki di gang.', PANGKALAN);
    if (!s.sewaan && !s.motor.ada && j < ATUR.mobil.tutup) { tambah('kerja', 'Narik taksi online', `Sewa mobil ${rp(ATUR.mobil.sewa)} sehari.`, TEMPAT.rental.di); tambah('kerja', 'Narik becak', `Sewa becak ${rp(ATUR.becak.sewa)}. Jangan lewat Jalan Raya.`, TEMPAT.becak.di); }
    if (!s.shift.toko && j < 17) tambah('kerja', 'Jaga minimarket', `Upahnya ${rp(ATUR.toko.upah)}. Kasirnya di dalam.`, KASIR.toko);
    if (!s.shift.stand && j < 17) tambah('kerja', 'Jaga stand es teh', `${rp(ATUR.stand.pokok)}, tambah komisi tiap gelas.`, TEMPAT.stand.di);
    if (!s.jualan && j < 20) tambah('kerja', 'Jualan keliling', `Ambil barang di agen grosir pasar. Modal ${rp(ATUR.jualan.modal)}.`, [-52, 14.6]);
  }
  return l;
}
/** Titik di peta untuk sambungan cerita. */
export const tempatRantai = (k) => k.di ?? (k.titik ? [k.titik[0], k.titik[1] + 1.2] : k.tempat === 'gang' ? [0, -14] : TEMPAT[k.tempat].di);
const dekat = (p) => Object.values(TEMPAT).reduce((a, t) => (jarak(t.di, p) < jarak(a.di, p) ? t : a)).nama;
