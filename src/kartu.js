import { FONT, makeCanvas } from './bahan.js';

// Gambar tegak 1080 x 1920 untuk dibagikan. Tidak pernah dikirim sendiri: pemain yang menekan tombolnya.
export const LAMAN = 'chalidade.github.io/simulator-game', LEBAR = 1080, TINGGI = 1920, FOTO = 1330;

const bungkus = (g, teks, lebar) => teks.split(' ').reduce((a, k) => { const n = `${a.at(-1)} ${k}`.trim(); if (g.measureText(n).width <= lebar || !a.at(-1)) a[a.length - 1] = n; else a.push(k); return a; }, ['']);
/** Tulis di dalam kotak dengan huruf sebesar mungkin. */
function isiKotak(g, teks, x, y, l, t, besar) { let s = besar, b; do { g.font = `${s}px ${FONT}`; b = bungkus(g, teks, l); s -= 3; } while ((b.length * s * 1.12 > t || b.some((q) => g.measureText(q).width > l)) && s > 30); s += 3; b.forEach((q, i) => g.fillText(q, x, y + s * (.92 + i * 1.12))); return b.length * s * 1.12; }

/** @param isi { foto: canvas, takarir, label: [teks, warna], nomor, angka: [[nama, nilai]...] } */
export function gambarKartu({ foto, takarir, label, nomor, angka }) {
  const [c, g] = makeCanvas(LEBAR, TINGGI), M = 64; g.fillStyle = '#ffc914'; g.fillRect(0, 0, LEBAR, TINGGI); const T = angka ? FOTO - 110 : FOTO, s = Math.max(LEBAR / foto.width, T / foto.height); g.save(); g.beginPath(); g.rect(0, 0, LEBAR, T); g.clip(); g.drawImage(foto, (LEBAR - foto.width * s) / 2, (T - foto.height * s) / 2, foto.width * s, foto.height * s); g.restore();
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = `44px ${FONT}`; const l = g.measureText(label[0]).width + 52; g.fillStyle = label[1]; g.beginPath(); g.roundRect(M, T - 44, l, 88, 18); g.fill(); g.fillStyle = '#fff'; g.fillText(label[0], M + 26, T + 16);
  if (nomor) { g.fillStyle = '#1b1b2a'; g.font = '800 34px Figtree, sans-serif'; g.textAlign = 'right'; g.fillText(nomor, LEBAR - M, T + 62); g.textAlign = 'left'; }
  g.fillStyle = '#1b1b2a'; const ruang = TINGGI - 128 - (T + 86) - (angka ? 190 : 0); isiKotak(g, takarir, M, T + 78, LEBAR - M * 2, ruang, 108);
  if (angka) { const w = (LEBAR - M * 2 - 40) / 3; angka.forEach(([n, v], i) => { const x = M + i * (w + 20), y = TINGGI - 128 - 176; g.fillStyle = '#1b1b2a'; g.beginPath(); g.roundRect(x, y, w, 150, 18); g.fill(); g.fillStyle = '#ffc914'; let q = 60; do g.font = `${q}px ${FONT}`; while (g.measureText(v).width > w - 40 && (q -= 3)); g.fillText(v, x + 22, y + 76); g.fillStyle = '#fff'; g.font = '700 32px Figtree, sans-serif'; g.fillText(n, x + 22, y + 122); }); }
  g.fillStyle = '#d7263d'; g.fillRect(0, TINGGI - 104, LEBAR, 104); g.fillStyle = '#fff'; g.font = `50px ${FONT}`; g.fillText('GANG SEMPIT', M, TINGGI - 34); g.textAlign = 'right'; g.font = '700 30px Figtree, sans-serif'; g.fillText(LAMAN, LEBAR - M, TINGGI - 40); return c;
}

let kini = null;
const $ = (q) => document.querySelector(q);
/** Tampilkan kartunya. Janjinya selesai waktu pemain menutup. */
export function tampilkanKartu(canvas, nama, teks) {
  const url = canvas.toDataURL('image/jpeg', .9), berkas = fetch(url).then((r) => r.blob()).then((b) => new File([b], `${nama}.jpg`, { type: 'image/jpeg' })).catch(() => null); let siap = null; berkas.then((b) => { siap = b; });
  $('#k-gambar').src = url; $('#k-gambar').alt = teks; $('#kartu-bagi').hidden = false; const pesan = $('#k-pesan'); pesan.textContent = '';
  const simpan = () => { const a = Object.assign(document.createElement('a'), { href: url, download: `${nama}.jpg` }); a.click(); pesan.textContent = 'Gambarnya tersimpan. Kalau tidak muncul, tekan lama gambarnya.'; };
  $('#k-simpan').onclick = simpan;
  $('#k-bagi').onclick = async () => { const isi = { files: [siap], text: `${teks} ${LAMAN}` }; if (!siap || !navigator.canShare?.(isi)) return simpan(); try { await navigator.share(isi); pesan.textContent = 'Terkirim.'; } catch (e) { if (e.name !== 'AbortError') simpan(); } };
  $('#k-bagi').focus({ preventScroll: true }); return new Promise((r) => { kini = r; });
}
export function tutupKartu() { if (!kini) return false; $('#kartu-bagi').hidden = true; const r = kini; kini = null; r(); return true; }
$('#k-tutup')?.addEventListener('click', tutupKartu);
