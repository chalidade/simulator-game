import { hargaCuci, hargaUdin } from './nasib-warga.js';
import * as THREE from 'three';
import { FONT, makeCanvas, texture } from './bahan.js';
import { ATUR, rp } from './data.js';

// Baju pemain: dibeli di lapak Bang Udin, diganti di kamar, disimpan di koper. Akibatnya tersebar di state.js, cerita.js, dan kejadian.
// Dari rancangan "Baju" di tab "Kaya, miskin, nasib warga". Nama merek tidak ada; tempat sponsor nanti lewat sponsor.js.

/** warna: kain; manset: ujung lengan; harga: di lapak Bang Udin; sewa: kembali sendiri malam harinya. */
export const BAJU = {
  hitam: { nama: 'Kemeja hitam', warna: null, manset: '#434342' },
  kemeja: { nama: 'Kemeja putih', warna: '#e4e3de', manset: '#d6d5cf', guna: 'Petugas loket memanggilmu “Bapak”.' },
  kausbekas: { nama: 'Kaus bekas', warna: '#c25a2c', manset: '#a84a22', harga: 15, guna: 'Tulisannya untung-untungan.' },
  bola: { nama: 'Kaus bola palsu', warna: '#1f5fb0', manset: '#f2f2ee', harga: 35, guna: 'Mas Yanto pasti punya pendapat.' },
  batik: { nama: 'Batik kondangan', warna: '#5a3018', manset: '#3f2110', harga: 60, guna: 'Masuk hajatan tanpa ditanya.' },
  jaketojek: { nama: 'Jaket ojek', warna: '#ea7415', manset: '#23262d', harga: 75, guna: 'Pesanan lebih cepat datang.' },
  jas: { nama: 'Jas pinjaman', warna: '#262a35', manset: '#e4e3de', harga: 40, sewa: true, guna: 'Kembali malam ini. Orang akan menawarimu macam-macam.' },
};
export const TULISAN = [['PANITIA', '17 AGUSTUS 2009'], ['REUNI SMP', 'ANGKATAN ENTAH'], ['SENAM SEHAT', 'RW 05'], ['CALON KETUA', 'NOMOR TIGA'], ['STUDY TOUR', 'BATAL 2016']];

// ---- melukis kain. Letak bagian baju di gambarnya, dalam per 512: [x0, y0, x1, y1]
const PUNGGUNG = [156, 312, 268, 474], KANAN = [64, 330, 146, 500], KIRI = [412, 108, 494, 280];
const CELANA = [[[50, 20], [185, 5], [223, 75], [200, 300], [85, 300], [33, 82]], [[258, 3], [385, 5], [420, 65], [396, 285], [275, 298], [231, 75]]];
const HIAS = {
  kausbekas(g, s) { const [a, b] = TULISAN[(s.teks ?? 0) % TULISAN.length]; tulis(g, PUNGGUNG, .3, a, .17, '#fff3dc'); tulis(g, PUNGGUNG, .48, b, .095, '#fff3dc'); },
  bola(g) { for (const [x0, y0, x1, y1] of [PUNGGUNG, KANAN, KIRI]) { g.fillStyle = '#f2f2ee'; for (let x = x0; x < x1; x += 22) g.fillRect(x, y0 - 8, 8, y1 - y0 + 16); } g.fillStyle = '#1f5fb0'; g.fillRect(170, 322, 84, 108); tulis(g, PUNGGUNG, .2, 'KAKI KIRI', .11, '#ffffff'); tulis(g, PUNGGUNG, .45, '10½', .36, '#ffffff'); },
  batik(g) { g.lineWidth = 1.6; for (let y = 104; y < 512; y += 17) for (let x = 0; x < 512; x += 17) { const p = x + (y / 17 % 2 ? 8.5 : 0); g.fillStyle = '#d9a441'; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .78; g.beginPath(); g.ellipse(p + Math.cos(a) * 4, y + Math.sin(a) * 4, 3.6, 1.7, a, 0, 7); g.fill(); } g.fillStyle = '#f0dcae'; g.fillRect(p - .9, y - .9, 1.8, 1.8); g.strokeStyle = '#8a5424'; g.beginPath(); g.arc(p, y, 7.6, 0, 7); g.stroke(); } },
  jaketojek(g) { for (const [x0, y0, x1, y1] of [PUNGGUNG, KANAN, KIRI]) { const y = y0 + (y1 - y0) * .62; g.fillStyle = '#23262d'; g.fillRect(x0 - 8, y - 4, x1 - x0 + 16, 24); g.fillStyle = '#dfe5e8'; g.fillRect(x0 - 8, y, x1 - x0 + 16, 9); } tulis(g, PUNGGUNG, .3, 'OJEK', .24, '#ffffff'); tulis(g, PUNGGUNG, .47, 'yang penting sampai', .08, '#ffffff'); },
  jas(g) { g.fillStyle = '#e4e3de'; g.fillRect(56, 318, 24, 110); g.fillRect(476, 96, 26, 112); g.fillStyle = '#a81d30'; g.fillRect(488, 104, 10, 100); g.fillStyle = '#151823'; for (const [a, b, c] of [[80, 318, 1], [476, 96, -1]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(a + 20 * c, b + 22); g.lineTo(a, b + 104); g.fill(); } },
};
function tulis(g, [x0, y0, x1, y1], t, teks, besar, warna) { const w = x1 - x0; g.font = `${besar * w}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = warna; g.fillText(teks, (x0 + x1) / 2, y0 + (y1 - y0) * t, w * .86); }

/** Lemari baju untuk satu orang. Mengembalikan pakai(s.baju). */
export function buatLemari(orang) {
  const setelan = []; let kini = '', terakhir = null;      // satu untuk badan biasa, satu lagi untuk badan rinci, lihat rinci-pemain.js
  const catat = (kain, manset, N, kancing) => setelan.push({ kain, manset, N, asli: kain.map, kancing, warnaKancing: kancing?.color.clone(), baru: null });
  { let kain; const manset = []; orang.object.traverse((m) => { if (!m.isMesh || Array.isArray(m.material)) return; if (m.material.name === 'Clothes') kain = m.material; if (m.material.name === 'Cuffs') manset.push(m); }); catat(kain, manset.map((m) => (m.material = m.material.clone())), 1024); }
  function lukis(S, b) {
    const { kain, asli, N } = S, kotor = b.kotor.includes(b.pakai), B = BAJU[b.pakai] ?? BAJU.hitam; for (const m of S.manset) m.color.set(B.manset); if (S.kancing) { S.kancing.color.copy(S.warnaKancing); if (B.warna) S.kancing.color.set(B.warna).multiplyScalar(.7); }
    S.baru?.dispose(); S.baru = null; if (!B.warna && !kotor) { kain.map = asli; return; }
    const [c, g] = makeCanvas(N), [lapis, q] = makeCanvas(N), k = N / 512; q.drawImage(asli.image, 0, 0, N, N);
    if (B.warna) { // kerutan dan jahitannya tetap: gambar aslinya diterangkan lalu dikalikan
      g.fillStyle = B.warna; g.fillRect(0, 0, N, N); g.save(); g.scale(k, k); HIAS[b.pakai]?.(g, b); g.restore();
      const d = q.getImageData(0, 0, N, N), a = d.data; for (let i = 0; i < a.length; i += 4) a[i] = a[i + 1] = a[i + 2] = Math.min(255, Math.max(0, 238 + (a[i + 1] - 60) * 3.2)); q.putImageData(d, 0, 0); g.globalCompositeOperation = 'multiply'; g.drawImage(lapis, 0, 0); g.globalCompositeOperation = 'source-over';
    } else g.drawImage(lapis, 0, 0);
    if (kotor) { const u = N / 1024; for (let i = 0; i < 34; i++) { const x = (i * 197.3) % 1024 * u, y = (i * 331.7 + 211) % 1024 * u, r = (26 + (i * 37) % 70) * u, l = g.createRadialGradient(x, y, 0, x, y, r); l.addColorStop(0, B.warna ? 'rgba(92,70,40,.5)' : 'rgba(150,126,88,.4)'); l.addColorStop(1, 'rgba(92,70,40,0)'); g.fillStyle = l; g.fillRect(x - r, y - r, r * 2, r * 2); } }
    if (B.warna) { g.save(); g.scale(k, k); g.beginPath(); for (const p of CELANA) p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.clip(); g.drawImage(asli.image, 0, 0, 512, 512); g.restore(); }
    const baru = S.baru = texture(c); baru.flipY = asli.flipY; baru.wrapS = asli.wrapS; baru.wrapT = asli.wrapT; baru.channel = asli.channel; kain.map = baru;
  }
  const pakai = (b) => { terakhir = b; const kunci = `${b.pakai}|${b.kotor.includes(b.pakai)}|${b.teks}`; if (kunci === kini) return; kini = kunci; for (const S of setelan) lukis(S, b); };
  /** Badan lain dari orang yang sama, dengan letak kain yang sama di gambarnya. */
  pakai.tambah = (kain, manset, kancing) => { catat(kain, manset, 2048, kancing); if (terakhir) lukis(setelan.at(-1), terakhir); };
  return pakai;
}

// ---- percakapan ----
export const lapakBaju = (g) => ({ baris: [['udin', 'Baju bekas, Mas. Masih bagus-bagus. Silakan dipilih.']], pilihan: [
  ...Object.entries(BAJU).filter(([id, b]) => b.harga && !g.punyaBaju(id)).map(([id, b]) => ({ t: `${b.nama}${b.sewa ? ', sewa sehari' : ''}`, harga: hargaUdin(g, b.harga), kunci: g.s.koper.length >= 12 && 'Kopermu penuh', aksi: () => { g.beliBaju(id); return { baris: [['udin', { kausbekas: `Tulisannya “${TULISAN[g.s.baju.teks].join(' ')}”. Sejarah itu, Mas.`, bola: 'Asli. Asli dari sini.', batik: 'Batik, Mas. Cocok buat kondangan.', jaketojek: 'Jaket ojek bekas, Mas. Masih bagus.', jas: 'Besok pagi balik, ya. Ada yang mau wawancara.' }[id]], ['layar', `Masuk ke koper. Ganti bajunya di kamarmu. ${b.guna}`]] }; } })),
  { t: 'Lihat-lihat saja' }] });
export const gantiBaju = (g) => { const b = g.s.baju; return { baris: [['layar', `Kamu memakai ${BAJU[b.pakai].nama.toLowerCase()}${g.bajuKotor() ? ', yang sudah bisa berdiri sendiri' : ''}.`]], pilihan: [
  ...g.s.koper.filter((id) => BAJU[id]).map((id) => ({ t: `${BAJU[id].nama}${b.kotor.includes(id) ? ' (kotor)' : ''}`, aksi: () => { const samar = g.gantiBaju(id); return { baris: [['layar', samar ? 'Penampilanmu berubah. Selama tiga jam, orang lebih susah mengenalimu.' : { jas: 'Jasnya agak kebesaran, tapi kamu kelihatan seperti bos.', batik: 'Dengan batik ini, kamu bisa masuk hajatan siapa saja.', kemeja: 'Kemeja ini terakhir kamu pakai waktu wawancara. Masih rapi.' }[id] ?? 'Kamu sudah ganti baju.']] }; } })),
  { t: 'Tidak jadi' }] }; };
export const cuciBaju = (g) => ({ t: 'Cuci baju, 40 menit', aksi: () => { g.cuciBaju(); return { baris: [['layar', 'Air cuciannya sampai hitam. Sekarang bajumu bersih.']] }; } });
export const cuciSum = (g) => ({ t: 'Titip cuci semua bajumu', harga: hargaCuci(g, ATUR.cuci), aksi: () => { g.cuciBaju(true); return { baris: [['sum', 'Sini, saya cucikan. Wah, kotor sekali.'], ['layar', `Sore itu bajumu kembali, wangi dan terlipat. ${rp(hargaCuci(g, ATUR.cuci))} paling jelas hasilnya minggu ini.`]] }; } });
