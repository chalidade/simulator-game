import { ATUR, DIALOG, rp } from './data.js';
import { ceritaBerikut } from './babak.js';
import { tujuanCerita } from './cerita.js';
import { harusMasuk } from './kantor.js';

/** Yang hilang kalau sisa hari ini dilewati, dari yang paling penting. */
export function yangHilang(g) {
  const s = g.s, k = ceritaBerikut(s.hari - 1), hariIni = k?.hari === s.hari && !s.cerita.q?.[k.id] ? k : null, c = tujuanCerita(g);
  return [
    hariIni?.titik && !hariIni.malam ? `Cerita hari ini belum kamu jawab. ${hariIni.tujuan}. Kalau dilewati, kamu dianggap diam.` : !hariIni && c && s.hari < 8 && `Cerita hari ini belum selesai. ${c}.`,
    hariIni?.malam && 'Nanti malam ada kejadian di kamarmu. Kamu akan terbangun.',
    harusMasuk(s) && 'Hari ini kamu harus masuk kantor. Kalau tidak masuk, kamu dapat surat peringatan.',
    s.sewa.status === 'jalan' && (s.rumah.id === 4 ? `Cicilan rumah ${rp(g.sisaSewa())} jatuh tempo malam ini. Dua kali dilewati, rumahnya diambil.` : `Sewa ${rp(g.sisaSewa())} jatuh tempo malam ini. Kalau dilewati, jadi utang.`),
    (s.motor.ada || s.sewaan) && 'Kamu belum mengembalikan kendaraan pinjaman. Nanti kena denda.',
    s.cerita.bos?.tahap === 'antar' && 'Tas Om Gun masih kamu bawa. Kalau tidak kamu antar, dia akan mencarimu.',
    s.makan < 2 && `Kamu ${s.makan ? 'baru makan sekali' : 'belum makan'}. Tidur dengan perut kosong menurunkan sehat.`,
    'Kalau tidur sekarang, hari ini kamu tidak dapat uang lagi. Sewa dan bunga utang tetap berjalan.',
  ].filter(Boolean);
}
/** Pilihan tidur sebelum malam: hari dilewati, akibatnya disebut dulu. */
export const tidurAwal = (g) => ({ t: 'Tidur sampai besok, lewati hari ini', kunci: g.s.sewa.status === 'belum' && 'Ada yang menunggumu di luar', aksi: () => {
  const s = g.s, k = g.sisaSewa(), sewa = s.sewa.status === 'jalan'; return {
    baris: yangHilang(g).map((t) => ['layar', t]), pilihan: [
      { t: 'Tidak jadi' },
      sewa && s.uang >= k && { t: `Bayar ${g.kataSewa()} dulu, lalu tidur`, harga: k, aksi: () => { g.bayarSewa(k); return lewati(g); } },
      { t: 'Tetap tidur', aksi: () => lewati(g) }],
  };
} });
function lewati(g) { const s = g.s; s.tanda.bolos = true; g.lewat(ATUR.jamMalam * 60 - s.menit); return DIALOG.telepon(g); }
