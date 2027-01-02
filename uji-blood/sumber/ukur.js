// Pengukur yang dipakai kedua versi. ?uji=1: pemanasan, lalu kelancaran di layar, lalu beban penuh tanpa dibatasi layar; hasilnya dikirim ke halaman pemanggil.
const U = new URLSearchParams(location.search), UJI = U.has('uji'), PANAS = +U.get('panas') || 6, LAMA = +U.get('lama') || 12;
const persen = (l, p) => { const s = [...l].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(s.length * p))] ?? 0; }, rata = (l) => l.reduce((a, b) => a + b, 0) / (l.length || 1);
/** Hitung perintah gambar dan segitiga selama satu kali fn(). */
async function hitung(fn, gl) {
  const h = { gambar: 0, segitiga: 0 }, pulang = [], bungkus = (o, n, f) => { const a = o?.[n]; if (!a) return; o[n] = function (...v) { h.gambar++; h.segitiga += f(...v) / 3; return a.apply(this, v); }; pulang.push(() => { o[n] = a; }); };
  const G = globalThis.GPURenderPassEncoder?.prototype, W = globalThis.WebGL2RenderingContext?.prototype; for (const P of [G, globalThis.GPURenderBundleEncoder?.prototype]) { bungkus(P, 'draw', (n, i = 1) => n * i); bungkus(P, 'drawIndexed', (n, i = 1) => n * i); bungkus(P, 'drawIndirect', () => 0); bungkus(P, 'drawIndexedIndirect', () => 0); }
  bungkus(W, 'drawElements', (m, n) => n); bungkus(W, 'drawArrays', (m, a, n) => n); bungkus(W, 'drawElementsInstanced', (m, n, t, o, i) => n * i); bungkus(W, 'drawArraysInstanced', (m, a, n, i) => n * i); bungkus(W, 'drawRangeElements', (m, s, e, n) => n);
  try { await fn(); } finally { for (const f of pulang) f(); } return h;
}
/** gambar(t): gambar satu kali pada detik t; selesai(): tunggu kartu grafisnya selesai. */
export function ukur({ nama, jalur, gambar, selesai }) {
  const papan = document.querySelector('#papan'), kabar = (d) => parent !== window && parent.postMessage({ uji: nama, ...d }, '*'); let awal = null, t = 0, lalu = 0, tahap = 0, mulai = 0; const jarak = [], kerja = [], layar = []; let tulis = 0;
  window.UJI = { gambar, hitung: (t) => hitung(() => gambar(t)), selesai };
  kabar({ siap: true });
  async function beban() {
    const l = []; let k = 0; await selesai(); const perlu = Math.max(3, Math.min(40, Math.round(700 / Math.max(2, rata(kerja) + 1)))); for (let n = 0; n < 7; n++) { const a = performance.now(); for (let i = 0; i < perlu; i++) { const w = gambar(t += 1 / 60); if (w) await w; k++; } await selesai(); l.push((performance.now() - a) / perlu); await new Promise((r) => setTimeout(r, 60)); } return persen(l, .5);
  }
  async function tamat() {
    let jumlah = { gambar: 0, segitiga: 0 }; for (let i = 0; i < 3; i++) { const h = await hitung(() => gambar(t += 1 / 60)); jumlah.gambar += h.gambar / 3; jumlah.segitiga += h.segitiga / 3; await selesai(); }
    const penuh = await beban(), hasil = { nama, jalur, ramai: +U.get('ramai') || 0, fps: 1000 / rata(jarak), fps1: 1000 / persen(jarak, .99), tersendat: jarak.filter((v) => v > 50).length, kerja: persen(kerja, .5), kerja95: persen(kerja, .95), penuh, gambar: Math.round(jumlah.gambar), segitiga: Math.round(jumlah.segitiga), ukuran: [document.querySelector('canvas').width, document.querySelector('canvas').height] };
    window.HASIL = hasil; kabar({ hasil }); papan.textContent = 'Selesai'; requestAnimationFrame(putar); tahap = 3;
  }
  async function putar(now) {
    if (awal === null) { awal = lalu = mulai = now; } const d = now - lalu; lalu = now; t += Math.min(100, d) / 1000;
    const a = performance.now(), w = gambar(t); const k = performance.now() - a; if (w) await w;
    if (tahap === 1 && d > 0) { jarak.push(d); kerja.push(k); } layar.push([d, k]); if (layar.length > 60) layar.shift();
    if (now - tulis > 500) { tulis = now; papan.textContent = `${Math.round(1000 / rata(layar.map((l) => l[0]).filter(Boolean)))} gambar per detik, prosesor ${rata(layar.map((l) => l[1])).toFixed(1)} ms`; }
    if (UJI && tahap === 0 && now - mulai > PANAS * 1000) { tahap = 1; mulai = now; } else if (UJI && tahap === 1 && now - mulai > LAMA * 1000) { tahap = 2; return tamat().catch((e) => kabar({ salah: e.message })); }
    requestAnimationFrame(putar);
  }
  requestAnimationFrame(putar);
}
