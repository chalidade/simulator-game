import { ceritaHari } from './babak.js';
import { CERITA, awalPagi } from './cerita.js';
import { rp } from './data.js';
import { hariMainBerikut } from './hari-main.js';
import { harusMasuk, masukRingkas } from './kantor.js';

// Hari yang dilewati: tanggalnya tetap berjalan satu per satu lewat Hari.besok() dan Hari.tamat(), jadi sewa, bunga, gaji, usaha, pesan, dan cerita sampingan
// dihitung persis seperti hari biasa. Bedanya, kerja dan makannya dihitung di sini, bukan dimainkan. Uang dalam ribuan rupiah.
// Selama melompat, g.melompat berisi catatannya. Tidak ada yang disimpan sampai pemain bangun di hari main berikutnya, supaya bisa diulang kalau game ditutup di tengah jalan.
export const LOMPAT = {
  ojol: [120, 200], bensin: 25, serabutan: [60, 100], lembur: 35,      // pasar dan parkir memakai upah yang sama dengan yang dimainkan, lihat CERITA.giliran
  makan: 45, makanDapur: 25, makanSekali: 20, separuh: .5, capekTiap: 3, sisaAman: 50,
};
const L = LOMPAT, layar = (t) => ['layar', t], acak = (g, [a, b]) => Math.round((a + g.acak() * (b - a)) / 5) * 5;

/** Hari yang dituju waktu pemain bangun. Yang sedang dicari polisi tidak bisa melewati hari. */
export const hariTuju = (g) => (g.s.buronPada !== null || g.s.buron ? g.s.hari + 1 : hariMainBerikut(g.s.hari));
export const akanMelompat = (g) => g.bisaLanjut() && hariTuju(g) > g.s.hari + 1;

/** Bangun di hari pertama yang dilewati. */
export function mulaiLompat(g) {
  const s = g.s, c = { dari: s.hari, ke: hariTuju(g), hari: [], buku: new Map(), uang: s.uang, utang: g.totalUtang(), sehat: s.sehat, nama: s.nama, gerobak: s.usaha.buka === 'titip' ? s.usaha.upah : 1, lapak: s.lapak.buka === 'titip' ? s.lapak.upah : 1 };
  g.melompat = c; g.senyap = true; const jadi = g.besok(); g.senyap = false; if (!jadi) { g.melompat = null; return null; }
  c.kemarin = { ...s.kemarin }; curi(g); return c;
}
const curi = (g) => { const [h, n] = g.s.rumah.hilang ?? []; if (h === g.s.hari) catat(g, 'Dicuri waktu tidur', -n); };
const catat = (g, nama, n) => { const b = g.melompat.buku; b.set(nama, (b.get(nama) ?? 0) + n); };

/** 'kantor' | 'ojol' | 'pasar' | 'parkir' | 'serabutan': pekerjaan utamanya sekarang. */
export function kerjaan(g) { const s = g.s, k = s.cerita.kerja; return s.kantor.kerja ? 'kantor' : k === 'ojol' && !s.milik.motor ? 'serabutan' : k ?? 'serabutan'; }
const SEBUT = { kantor: 'masuk kantor', ojol: 'narik ojol', pasar: 'mengangkut karung di pasar', parkir: 'jaga parkir', serabutan: 'mencari kerja serabutan' };
export const RENCANA = {
  keras: { t: 'Kerja terus. Uang paling banyak, badan cepat capek' },
  santai: { t: 'Kerja setengah hari, lalu istirahat. Sehat naik' },
  warga: { t: 'Kerja setengah hari, lalu bantu tetangga. Nama baik naik' },
};
const sebutHari = (a, b) => (a === b ? `Tanggal ${a}` : `Tanggal ${a} ${b - a > 1 ? 'sampai' : 'dan'} ${b}`);
/** Percakapan di pagi pertama: jawaban dari pertanyaan semalam, lalu pilihan menjalani hari-hari yang lewat. pilih(id) dipanggil sekali. */
export function tanyaRencana(g, pilih) {
  const c = g.melompat, satu = c.ke - c.dari === 2, sakit = g.s.sehat < 3;
  return { baris: [...awalPagi(g), ...(c.dari === 3 && g.s.cerita.kerja ? [layar('Mulai hari ini kamu bekerja.')] : []), layar(`${sebutHari(c.dari + 1, c.ke - 1)} lewat cepat. Kamu ${SEBUT[kerjaan(g)]}, makan, dan membayar tagihan seperti biasa.${sakit ? ' Tapi kamu sedang sakit, jadi kamu istirahat dulu.' : ''}`), layar(satu ? 'Bagaimana kamu menjalani hari ini?' : 'Bagaimana kamu menjalani hari-hari itu?')],
    pilihan: Object.entries(RENCANA).map(([id, r]) => ({ t: r.t, kegiatan: null, aksi: () => { pilih(id); return null; } })) };
}
/** Cerita di tanggal ini: { k, malam } atau null. Yang siang dimainkan sebelum kerja, yang malam sesudahnya. */
export function ceritaLewat(g) { const k = ceritaHari(g)[0]; return k ? { k, malam: !k.titik } : null; }
/** Majukan jam sampai jam j, tanpa kabar di layar. */
export function sampaiJam(g, j) { const n = j * 60 - g.s.menit; if (n <= 0) return; g.senyap = true; g.lewat(n); g.senyap = false; }

/** Penjaga usaha: yang punya gerobak atau lapak menitipkannya, dengan upah yang terakhir. Hasilnya dihitung malam hari di Hari.tamat(). */
function jagaUsaha(g) { const s = g.s, c = g.melompat; if (s.usaha.jenis && !s.usaha.buka) g.titipGerobak(c.gerobak); if (s.lapak.jenis && !s.lapak.buka) g.titipLapak(c.lapak); }
function makan(g) {
  const s = g.s, perlu = s.makan ? L.makanDapur : L.makan; if (s.uang >= perlu) { g.bayar(perlu, 'Makan'); s.makan = 2; return; }
  if (s.uang >= L.makanSekali) { g.bayar(L.makanSekali, 'Makan'); s.makan++; } else s.makan = Math.max(1, s.makan);      // nasi kotak di teras masjid
}
/** Tagihan yang jatuh tempo dibayar kalau uangnya cukup. Yang tidak cukup tetap jadi utang, seperti biasa. */
function bayarTagihan(g) {
  const s = g.s, c = g.melompat; if (s.sewa.status === 'jalan' && s.uang >= g.sisaSewa()) { c.sewa = g.kataSewa(); g.bayarSewa(g.sisaSewa()); }
  const lunas = (i) => i >= 0 && s.uang >= s.utang[i][1] + L.sisaAman && g.lunasi(i); if (s.hari % 7 === 0) lunas(s.utang.findIndex(([k]) => k === 'Cicilan motor'));
  const p = g.pinjaman(); if (p && p[2] >= s.hari && p[2] < c.ke) lunas(s.utang.indexOf(p));
}
/** Jalankan satu hari sesudah rencananya dipilih. Mengembalikan yang perlu ditampilkan: { hari, adegan, kata, masuk, keluar }. */
export function jalani(g, rencana) {
  const s = g.s, c = g.melompat, k = s.cerita, sakit = s.sehat < 3, kerja = kerjaan(g), libur = kerja === 'kantor' && !harusMasuk(s), separuh = rencana !== 'keras'; let adegan, kata, tenaga = 30; g.senyap = true; jagaUsaha(g);
  if (sakit) { adegan = 'duduk'; kata = 'Kamu sakit, dan istirahat di kamar'; tenaga = 60; if (harusMasuk(s)) s.kantor.kerja.izin.push(s.hari); }
  else if (kerja === 'kantor' && !libur) { masukRingkas(g); adegan = 'kantor'; kata = 'Kamu masuk kantor'; if (!separuh) g.dapat(L.lembur, 'Kerja sampingan malam'); }
  else {
    const penuh = kerja === 'ojol' ? acak(g, L.ojol) : CERITA.giliran[kerja]?.upah ?? acak(g, L.serabutan), n = Math.round(penuh * (separuh ? L.separuh : 1)); g.dapat(n, { ojol: 'Narik ojol', pasar: 'Angkut di pasar', parkir: 'Jaga parkir' }[kerja] ?? 'Kerja serabutan'); if (kerja === 'ojol') g.bayar(Math.min(s.uang, separuh ? Math.round(L.bensin / 2) : L.bensin), 'Bensin');
    if (CERITA.giliran[kerja]) { k.giliran = s.hari; k.kali = (k.kali ?? 0) + 1; if (kerja === 'parkir' && k.kali % 2 === 0) { g.namaBaik(-1); s.jejakKotor++; } }
    adegan = { ojol: 'narik', pasar: 'angkat', parkir: 'parkir' }[kerja] ?? 'galon'; kata = { ojol: 'Kamu narik ojol keliling kota', pasar: 'Kamu mengangkut karung di pasar', parkir: 'Kamu jaga parkir di depan ruko' }[kerja] ?? 'Kamu mengerjakan apa saja yang dibayar';
  }
  if (!sakit && rencana === 'santai') { tenaga = 60; k.lembur = 0; if (c.hari.length % 2) { adegan = 'duduk'; kata = 'Kerja setengah hari, lalu kamu istirahat'; } }
  if (!sakit && rencana === 'warga') { c.bantu = (c.bantu ?? 0) + 1; if (c.bantu % 2) { g.namaBaik(1); adegan = 'sapu'; kata = 'Kerja setengah hari, lalu kamu membantu tetangga membersihkan gang'; } }
  if (!sakit && !separuh) { k.lembur = (k.lembur ?? 0) + 1; if (k.lembur % L.capekTiap === 0) { s.sehat = Math.max(1, s.sehat - 1); kata += '. Badanmu pegal semua'; } }
  makan(g); bayarTagihan(g); g.senyap = false; c.tenaga = tenaga; const h = { hari: s.hari, adegan, kata }; c.hari.push(h); return h;
}
/** Tutup hari itu. Uang harinya dihitung dari catatan dompet, termasuk usaha dan penghasilan tetap yang masuk malam hari. */
export function tutupLewat(g) {
  const s = g.s, c = g.melompat, h = c.hari.at(-1); sampaiJam(g, 22); g.senyap = true; if (g.bajuKotor()) g.cuciBaju(); s.tenaga = c.tenaga; g.tamat(); g.senyap = false;
  h.masuk = h.keluar = 0; for (const [, nama, n] of s.catatan) { catat(g, nama, n); if (n > 0) h.masuk += n; else h.keluar -= n; } if (s.alasan.length) c.alasan = s.alasan; return h;
}
/** Bangun keesokan harinya. true: masih ada hari yang dilewati. false: sudah hari main, dan lompatannya selesai. */
export function besokLewat(g) {
  const s = g.s, c = g.melompat; if (!g.bisaLanjut()) { g.melompat = null; return false; } g.senyap = true; const uang = s.uang; g.besok(); g.senyap = false;
  if (s.hari < c.ke) { curi(g); return true; }
  c.selesai = { uang, utang: g.totalUtang(), sehat: s.sehat, nama: s.nama }; s.kemarin = { ...c.kemarin, sel: false }; if (s.rumah.usir > c.dari) s.rumah.usir = s.hari; g.melompat = null; return false;
}
/** Isi kartu ringkasan: { judul, baris: [nama, jumlah][], catatan: string[], uang: [dulu, kini] }. */
export function ringkasan(g, c) {
  const a = c.selesai, beda = (n, kata) => n !== 0 && `${kata} ${n > 0 ? 'naik' : 'turun'} ${Math.abs(n)}.`;
  return { judul: sebutHari(c.dari + 1, c.ke - 1), uang: [c.uang, a.uang], baris: [...c.buku].filter(([, n]) => n).sort((p, q) => q[1] - p[1]),
    catatan: [beda(a.sehat - c.sehat, 'Sehatmu'), beda(a.nama - c.nama, 'Nama baikmu'), a.utang !== c.utang && (a.utang ? `Utangmu sekarang ${rp(a.utang)}${a.utang > c.utang ? ', bertambah' : ', berkurang'} ${rp(Math.abs(a.utang - c.utang))}.` : 'Semua utangmu lunas.'), c.alasan && `Badanmu lemas, karena kamu ${c.alasan.join(' dan ')}.`, g.belumDibaca() > 0 && `Ada ${g.belumDibaca()} pesan yang belum kamu baca.`].filter(Boolean) };
}
/** Main tanpa gambar, untuk uji dan simulasi. jawab(node, k): mainkan percakapan ceritanya sampai habis. */
export function lompatiSemua(g, rencana, jawab = () => {}) {
  const c = mulaiLompat(g); if (!c) return null; do { const q = ceritaLewat(g); if (q && !q.malam) { sampaiJam(g, q.k.titik.jam[0]); jawab(q.k.node(g), q.k); } jalani(g, rencana); if (q?.malam) jawab(q.k.node(g), q.k); tutupLewat(g); } while (besokLewat(g)); return c;
}
