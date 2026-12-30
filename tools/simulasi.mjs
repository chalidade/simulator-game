// Mainkan Season 1 berkali-kali tanpa gambar, memakai aturan yang sama dengan gamenya: 14 hari dimainkan, sisanya dilompati.
// node tools/simulasi.mjs [jumlah]   Menampilkan ending tiap gaya main dan kisaran uang di tiap hari main (ribuan rupiah).
import { pathToFileURL } from 'node:url';
import { malam, pagi, titikCerita } from '../src/cerita.js';
import { CERITA } from '../src/cerita.js';
import { RENCANA, akanMelompat, lompatiSemua } from '../src/lompat.js';
import { Hari } from '../src/state.js';
import { gerobakku } from '../src/usaha.js';
import { API, catatKebakaran, daftarTolong } from '../src/kebakaran-data.js';
import { bawaSenjata, titikGelap, setoranHilang, setoranSampai, wilayahKalah, wilayahMenang } from '../src/gelap.js';
import { gangguanKini, misiModal, modalTerbuka } from '../src/usaha-tumbuh.js';

const dadu = (n) => () => { n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const BAIK = ['Antre sendiri', 'pasar', 'Protes', 'Pegang katering', 'Belikan gas', 'Tolak', 'Hitung', 'Temani', 'Bantu tetangga', 'Isikan', 'Bagi rata', 'Catat nomor', 'Modali', 'separuh', 'Cari sampai', 'ajak pulang', 'Bantah', 'kas gang', 'Uang sendiri', 'lalu foto', 'Bayar', 'Katakan yang', 'Ikuti dia', 'Kumpulkan warga', 'Ajak semua', 'Bongkar', 'Pagi', 'Bayar sekolahnya', 'Cicil', 'Lunasi semuanya', 'Tidak, Bang'];
const GELAP = ['Mas Cepat', 'parkir', 'malam', 'Antar amplop', 'Borong', 'Bantu dia menagih', 'Sisihkan', 'Yakinkan', 'Sewakan', 'Minta bayaran', 'Potong upah', 'Ikut main', 'Carikan', 'mencurangi', 'belum gajian', 'Biarkan', 'fitnah', 'SenyumCash', 'Tunda', 'Simpan tas', 'Ambil amplop', 'Jadi penagih', 'Pura-pura', 'Laporkan rapat', 'Ikut Bang'];
/** mau: potongan tulisan pilihan yang dicari. Tanpa yang cocok: acak dari yang terbuka. */
export function jalani(g, n, mau, acak) {
  for (let i = 0; n && i < 14; i++) { if (!n.pilihan?.length) { n.selesai?.(); return; }
    const bisa = n.pilihan.filter(Boolean).filter((p) => !p.kunci && (!p.harga || g.mampu(p.harga, p.pokok ? 'pokok' : 'biasa'))), cocok = bisa.filter((p) => mau.some((m) => p.t.includes(m))); n = (cocok[0] ?? bisa[Math.floor(acak() * bisa.length)]).aksi?.(g); }
}
const ke = (g, j) => { if (g.jam() < j) g.lewat(j * 60 - g.s.menit); };
/** Usaha di satu hari main. cara: 'urus' (titipkan, belanja, besarkan) atau 'tinggal' (dibeli lalu dibiarkan). */
function urusSehari(g, cara, acak) {
  const s = g.s, jam = s.menit; s.menit = Math.min(jam, 700); if (modalTerbuka(g) && !s.usaha.bangkrut) jalani(g, misiModal(g), ['coba', 'cicil', 'Beli lunas'], acak); const u = s.usaha, buka = (...mau) => { const n = gerobakku(g), p = n.pilihan.filter(Boolean).find((q) => q.t.includes(mau[0]) && !q.kunci && (!q.harga || s.uang >= q.harga)); if (p) jalani(g, p.aksi(g), mau.slice(1), acak); };
  if (u.jenis && cara === 'urus') { if (gangguanKini(g)) jalani(g, gerobakku(g), [], acak); if (s.uang > 720) buka('Besarkan', 'lunas', 'separuh'); if (u.tingkat > 1 && u.bahan < 2 && s.uang > 200) buka('Belanja bahan'); if (!u.buka) buka('Titipkan ke Mas Wawan', '70'); if (!u.buka) buka('Jualan sendiri'); }
  s.menit = Math.max(jam, s.menit);
}
/** Seperti jalani, tapi yang lebih dulu di daftar yang dipilih, dan tanpa yang cocok ambil yang terakhir. */
function urut(g, n, mau) { for (let i = 0; n && i < 14; i++) { if (!n.pilihan?.length) { n.selesai?.(g); return; } const bisa = n.pilihan.filter(Boolean).filter((p) => !p.kunci && (!p.harga || g.mampu(p.harga))); n = (mau.map((m) => bisa.find((p) => p.t.startsWith(m))).find(Boolean) ?? bisa.at(-1)).aksi?.(g); } }
/** Jenjang jalan gelap di satu hari main. Misinya dianggap berhasil tiga dari empat kali. */
const TANGGA = ['Terima', 'Rebut', 'Minta kerjaan', 'Bawa tasnya', 'Tagih', 'Mulai', 'Ancam', 'Minta', 'Simpan', 'Ajak, bagiannya besar', 'Tuduh'];
function gelapSehari(g, mau, acak) {
  const s = g.s, jam = s.menit, k = s.gelap; for (let i = 0; i < 14 && !s.tamat && !s.buron; i++) { s.menit = 720 + (i > 10) * 480; const t = titikGelap(g).filter((q) => q.id.startsWith('gelap') && !(s.tanda[`t${q.id}`] >= s.hari * 10 + (q.id === 'gelap' || q.id === 'gelap-tagih' ? 6 : 1))).sort((a, b) => (a.id === 'gelap') - (b.id === 'gelap'))[0]; if (!t) continue; s.tanda[`t${t.id}`] = Math.max(s.tanda[`t${t.id}`] ?? 0, s.hari * 10) + 1;
    urut(g, t.node(g), [...mau, ...TANGGA]); const m = k.siap; if (m) { k.siap = null; const ya = acak() < .75; if (m === 'setoran') (ya ? setoranSampai : setoranHilang)(g); else if (ya) wilayahMenang(g, m.split(':')[1]); else wilayahKalah(g, m.split(':')[1]); } if (k.senjata.length) bawaSenjata(g, null); }
  s.menit = Math.max(jam, s.menit);
}
/** gaya: { mau, rencana: (g) => id, kerja: 0..1 seberapa rajin di hari main, uang, bukti } */
export function musim(biji, gaya, catat = () => {}) {
  const acak = dadu(biji), g = new Hari(), s = g.s; g.acak = acak; Object.assign(s, { uang: gaya.uang ?? 400 }); s.tanda.kenalIda = s.tanda.kenalTini = true; g.tagihanBaru(); const mau = gaya.mau ?? [];
  for (let n = 0; n < 40; n++) {
    catat(g); if (s.hari > 1) jalani(g, pagi(g), mau, acak); if (s.hari === 3 && acak() < (gaya.bukti ?? .4)) (s.cerita.bukti ??= []).push('data');
    for (const j of [8.5, 9.5, 14.5, 16.5, 19.2]) { ke(g, j); for (let k = 0; k < 4; k++) { const t = titikCerita(g).find((q) => ['babak', 'upah', 'kerja', 'loket', 'beban', 'beban-tawaran'].includes(q.id) && !(s.tanda[`tunda${q.id}`] >= 1)); if (!t || s.tamat) break; s.tanda[`tunda${t.id}`] = +!['babak', 'beban'].includes(t.id); jalani(g, t.node(g), mau, acak); } if (s.tamat) break; }
    if (gaya.tangga && !s.tamat) gelapSehari(g, gaya.tangga, acak);
    if (gaya.usaha && !s.tamat) urusSehari(g, gaya.usaha, acak);
    if (!s.tamat) {
      if (acak() < (gaya.kerja ?? .8) && s.sehat > 2) { const k = s.cerita.kerja, K = CERITA.giliran[k]; g.dapat(k === 'ojol' ? 95 + Math.round(acak() * 80) : K?.upah ?? 90, 'Kerja'); if (k === 'parkir') { s.cerita.kali = (s.cerita.kali ?? 0) + 1; if (s.cerita.kali % 2 === 0) { g.namaBaik(-1); s.jejakKotor++; } } }
      if (s.uang >= 45) { g.bayar(45, 'Makan'); s.makan = 2; } else s.makan = 1;
      if (s.sewa.status === 'jalan' && s.uang >= g.sisaSewa()) g.bayarSewa(g.sisaSewa()); if (gaya.lunas !== false) for (let i = s.utang.length - 1; i >= 0; i--) if (s.uang >= s.utang[i][1] + 250) g.lunasi(i);
      if (s.hari === API.hari) { const l = daftarTolong(g).map((id) => [acak(), id]).sort((x, y) => x[0] - y[0]).map(([, id]) => id); catatKebakaran(g, { selamat: l.slice(0, 1 + Math.floor(acak() * 3)), pertama: l[0] }); }      // kebakaran di gang: sempat menolong satu sampai tiga
      s.tenaga = Math.max(s.tenaga, 40); ke(g, 22); if (!s.tamat) jalani(g, s.hari === 1 ? { baris: [], selesai: () => g.tamat() } : malam(g), mau, acak);
    }
    if (!g.bisaLanjut()) break; if (akanMelompat(g)) lompatiSemua(g, gaya.rencana?.(g, acak) ?? Object.keys(RENCANA)[Math.floor(acak() * 3)], (n, k) => jalani(g, n, mau, acak)); else g.besok();
  } return g;
}
export const GAYA = {
  'pilihan acak': {}, 'jalan warga': { mau: BAIK, bukti: .7, rencana: (g) => (g.s.sehat < 4 ? 'santai' : g.s.nama < 9 ? 'warga' : 'keras') }, 'jalan warga, rajin kerja': { mau: BAIK, bukti: .3, rencana: (g) => (g.s.sehat < 4 ? 'santai' : 'keras') },
  'jalan warga, usaha diurus': { mau: BAIK, usaha: 'urus', rencana: (g) => (g.s.sehat < 4 ? 'santai' : 'keras') }, 'pilihan acak, usaha diurus': { usaha: 'urus' }, 'pilihan acak, usaha ditinggal': { usaha: 'tinggal' },
  'jalan warga, bekerja tanpa menolong': { mau: ['Kerja saja dulu', 'Nanti saja'], bukti: .1, rencana: () => 'keras' },
  'tangga gelap, sampai atas': { mau: GELAP, tangga: ['Saya tidak bisa diancam', 'Terima'], rencana: () => 'keras' }, 'tangga gelap, berhenti demi Sari dan Ibu': { mau: GELAP.filter((t) => t !== 'Ikut Bang'), tangga: ['Serahkan', 'Naik bus', 'Itu saya'], rencana: () => 'keras' }, 'tangga gelap, rebut kursi': { mau: ['Rebut kursi', ...GELAP], tangga: ['Tebus', 'Naik bus', 'Bukan, Bu', 'Ajak, bagiannya besar'], rencana: () => 'keras' },
  'jalan gelap': { mau: GELAP, rencana: () => 'keras' }, 'jalan gelap, menolak di akhir': { mau: [...GELAP.filter((t) => t !== 'Ikut Bang'), 'Pergi'], rencana: () => 'keras', lunas: false }, 'malas': { mau: ['Nanti saja', 'SenyumCash', 'Ikut main', 'Pergi', 'Diam', 'Tunda'], kerja: .2, rencana: () => 'santai', lunas: false },
};
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const N = +(process.argv[2] ?? 300), tengah = (l, p) => l.sort((a, b) => a - b)[Math.floor(l.length * p)];
  for (const [nama, gaya] of Object.entries(GAYA)) {
    const akhir = {}, uang = {}, sehat = [], nm = []; let bongkar = 0; const tingkat = {}, kel = {}; for (let i = 0; i < N; i++) { const g = musim(i + 1, gaya, (h) => (uang[h.s.hari] ??= []).push(h.s.uang)); akhir[g.s.ending] = (akhir[g.s.ending] ?? 0) + 1; { const u = g.s.usaha, k = u.jenis ? u.tingkat : 'tidak ada'; tingkat[k] = (tingkat[k] ?? 0) + 1; } { const k = `${g.s.gelap.tahap ? `tahap ${g.s.gelap.tahap}` : 'bebas'}, Ibu ${g.s.gelap.ibu?.tahap ?? g.s.beban?.tahap ?? 'sehat'}, Sari ${g.s.gelap.sari?.tahap ?? g.s.beban?.sari ?? 'aman'}`; kel[k] = (kel[k] ?? 0) + 1; } bongkar += g.s.cerita.q.penagihan === 'bongkar'; sehat.push(g.s.sehat); nm.push(g.s.nama); }
    console.log(`\n${nama}`, akhir, gaya.usaha ? `tingkat usaha terakhir ${JSON.stringify(tingkat)},` : '', `Rompal pergi ${Math.round(bongkar / N * 100)}%, sehat ${tengah(sehat, .5)}, nama ${tengah(nm, .5)}`, kel); console.log(Object.entries(uang).map(([h, l]) => `${h}: ${tengah(l, .1)}/${tengah(l, .5)}/${tengah(l, .9)}`).join('  '));
  }
}
