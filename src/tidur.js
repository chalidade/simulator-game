import { ATUR, DIALOG, rp } from './data.js';
import { ceritaHari } from './babak.js';
import { tujuanCerita } from './cerita.js';
import { harusMasuk } from './kantor.js';
import { API, kebakaranNanti, terbangun } from './kebakaran-data.js';

/** Yang hilang kalau sisa hari ini dilewati, dari yang paling penting. */
export function yangHilang(g) {
  const s = g.s, semua = ceritaHari(g), siang = semua.find((k) => k.titik && !k.malam), malam = semua.find((k) => k.malam), c = tujuanCerita(g);
  return [
    siang ? `Cerita hari ini belum kamu jawab. ${siang.tujuan}. Kalau dilewati, kamu dianggap diam.` : !malam && c && s.hari < 8 && `Cerita hari ini belum selesai. ${c}.`,
    malam && 'Nanti malam ada kejadian di kamarmu. Kamu akan terbangun.',
    harusMasuk(s) && 'Hari ini kamu harus masuk kantor. Kalau tidak masuk, kamu dapat surat peringatan.',
    s.sewa.status === 'jalan' && (s.rumah.id === 4 ? `Cicilan rumah ${rp(g.sisaSewa())} jatuh tempo malam ini. Dua kali dilewati, rumahnya diambil.` : `Sewa ${rp(g.sisaSewa())} jatuh tempo malam ini. Kalau dilewati, jadi utang.`),
    (s.motor.ada || s.sewaan) && 'Kamu belum mengembalikan kendaraan pinjaman. Nanti kena denda.',
    s.cerita.bos?.tahap === 'antar' && 'Tas Om Gun masih kamu bawa. Kalau tidak kamu antar, dia akan mencarimu.',
    s.makan < 2 && `Kamu ${s.makan ? 'baru makan sekali' : 'belum makan'}. Tidur dengan perut kosong menurunkan sehat.`,
    'Kalau tidur sekarang, hari ini kamu tidak dapat uang lagi. Sewa dan bunga utang tetap berjalan.',
  ].filter(Boolean);
}
/** Pilihan tidur sebelum malam: hari dilewati, akibatnya disebut dulu. */
export const tidurAwal = (g) => ({ t: 'Tidur sekarang, lewati hari ini', kunci: g.s.sewa.status === 'belum' && 'Ada yang menunggumu di luar', aksi: () => {
  const s = g.s, k = g.sisaSewa(), sewa = s.sewa.status === 'jalan'; return {
    baris: yangHilang(g).map((t) => ['layar', t]), pilihan: [
      { t: 'Tidak jadi' },
      sewa && s.uang >= k && { t: `Bayar ${g.kataSewa()} dulu, lalu tidur`, harga: k, aksi: () => { g.bayarSewa(k); return lewati(g); } },
      { t: 'Tetap tidur', aksi: () => lewati(g) }],
  };
} });
function lewati(g) { const s = g.s; if (kebakaranNanti(g)) { g.lewat(API.jam[0] * 60 + 1 - s.menit); return terbangun(g, () => DIALOG.telepon(g)); } s.tanda.bolos = true; g.lewat(ATUR.jamMalam * 60 - s.menit); return DIALOG.telepon(g); }
