import { konteks } from './sound.js';

// Suara tokoh: rekaman per kalimat di folder suara/, diambil saat dibutuhkan. Kalimat tanpa rekaman tetap tampil sebagai teks saja.
const SIMPAN = 'gang-sempit-volume', isi = new Map(), DARI = typeof document === 'undefined' ? '' : new URL('suara/', document.baseURI).href;      // kosong waktu diuji di Node
let daftar = {}, kini = null, mulaiKini = 0, giliran = 0, volume = 1, pintu = true;
/** Dodi biasanya bicara dari balik pintu kamarnya; di misi dia di depanmu. */
export const dodiDiLuar = (ya) => { pintu = !ya; };
try { volume = Number(localStorage.getItem(SIMPAN) ?? 1); } catch { /* private window */ }
if (DARI) fetch(`${DARI}daftar.json${globalThis.ASET ? `?v=${ASET.suara}` : ''}`).then((r) => (r.ok ? r.json() : {})).then((d) => { daftar = d; }).catch(() => { /* dibuka dari berkas: tanpa suara tokoh */ });

const ambil = (berkas, ctx) => { if (!isi.has(berkas)) isi.set(berkas, fetch(DARI + berkas).then((r) => { if (!r.ok) throw new Error(berkas); return r.arrayBuffer(); }).then((b) => ctx.decodeAudioData(b)).catch(() => { isi.delete(berkas); return null; })); return isi.get(berkas); };
/** Kalimat yang jumlahnya berubah-ubah direkam sekali tanpa jumlahnya: "Kurang Rp35 ribu." memakai rekaman "Kurang Rp#." */
export const tanpaAngka = (teks) => teks.replace(/−?Rp[\d.,]*\d( ribu| juta)?/g, 'Rp#').replace(/\d+([.,]\d+)?/g, '#');
const cari = (siapa, teks) => daftar[`${siapa}|${teks}`] ?? (/\d/.test(teks) ? daftar[`${siapa}|${tanpaAngka(teks)}`] : undefined);

/** Siapkan rekaman yang mungkin segera dipakai. baris: [siapa, teks][] */
export function siapkan(baris) { const k = konteks(); if (k && volume) for (const [s, t] of baris) { const d = cari(s, t); if (d) ambil(d.berkas, k.ctx); } }
/** Kerasnya rekaman tiap seperlimapuluh detik, 0 sampai 1. Dipakai menggerakkan mulut. */
const garisKeras = new WeakMap(), SEKAT = 50;
function kerasnya(b) {
  if (garisKeras.has(b)) return garisKeras.get(b); const isi = b.getChannelData(0), n = Math.floor(b.sampleRate / SEKAT), out = new Float32Array(Math.ceil(isi.length / n)); let puncak = 1e-4;
  for (let i = 0; i < out.length; i++) { let j = 0; for (let k = i * n; k < Math.min(isi.length, (i + 1) * n); k += 4) j += isi[k] * isi[k]; out[i] = Math.sqrt(j / (n / 4)); puncak = Math.max(puncak, out[i]); }
  for (let i = 0; i < out.length; i++) out[i] = Math.min(1, (out[i] / puncak) ** .7 * 1.15); garisKeras.set(b, out); return out;
}
/** Seberapa keras suara yang sedang terdengar saat ini, 0 sampai 1, atau null kalau tidak ada yang bicara. */
export function kerasSuara() { const k = konteks(); if (!kini?.buffer || !k) return null; const g = kerasnya(kini.buffer), i = Math.floor((k.ctx.currentTime - mulaiKini) * SEKAT); return i >= 0 && i < g.length ? g[i] : null; }
/** Hentikan yang sedang bicara. */
export function diamkan() { giliran++; try { kini?.stop(); } catch { /* sudah selesai */ } kini = null; }
/** Ucapkan satu kalimat. `keras` di bawah 1 untuk yang jauh. Mengembalikan lamanya dalam detik, atau 0 kalau tidak ada rekamannya. */
export function ucapkan(siapa, teks, keras = 1) {
  diamkan(); const d = cari(siapa, teks), k = konteks(); if (!d || !k || !volume) return 0;
  const nomor = giliran; ambil(d.berkas, k.ctx).then((b) => {
    if (!b || nomor !== giliran) return; const s = k.ctx.createBufferSource(), v = k.ctx.createGain(); s.buffer = b; v.gain.value = volume * 1.9 * keras;
    if (siapa === 'dodi' && pintu) { const f = k.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1100; s.connect(f).connect(v); v.gain.value *= 1.3; } else s.connect(v);
    v.connect(k.out); s.start(); kini = s; mulaiKini = k.ctx.currentTime;
  });
  return d.durasi;
}
/** Lamanya sebuah kalimat dalam detik; ditaksir dari hurufnya kalau tidak ada rekamannya. */
export const lamaKalimat = (siapa, teks) => cari(siapa, teks)?.durasi ?? .8 + teks.length * .06;
/** Putar beberapa kalimat berurutan seperti pesan suara. tiap(i) waktu kalimat ke-i mulai. Tanpa suara pun tetap berjalan, supaya tulisannya terbaca. Mengembalikan fungsi untuk menghentikannya. */
export function putarPesan(siapa, kalimat, { jeda = .45, tiap, selesai }) {
  let w = 0, i = 0; siapkan(kalimat.map((t) => [siapa, t]));
  const maju = () => { if (i >= kalimat.length) { w = 0; return selesai(); } const t = kalimat[i]; tiap(i++); ucapkan(siapa, t); w = setTimeout(maju, (lamaKalimat(siapa, t) + jeda) * 1000); };
  maju(); return () => { if (!w) return; clearTimeout(w); w = 0; diamkan(); };
}
/** Rekaman penyiar radio, lewat pengeras suara `ke`. Mengembalikan { lama, henti } atau null kalau tidak ada rekamannya. */
export function siarkan(penyiar, teks, ke) {
  const d = cari(penyiar, teks), k = konteks(); if (!d || !k || !volume) return null; let s = null, batal = false;
  ambil(d.berkas, k.ctx).then((b) => { if (!b || batal) return; const v = k.ctx.createGain(); v.gain.value = volume * 1.7; s = k.ctx.createBufferSource(); s.buffer = b; s.connect(v).connect(ke); s.start(); });
  return { lama: d.durasi, henti: () => { batal = true; try { s?.stop(); } catch { /* sudah selesai */ } } };
}
/** Orang lewat: tidak memotong tokoh cerita, kerasnya menurut jarak. Mengembalikan { lama, atur(keras, samping), henti } atau null kalau tidak ada rekamannya. */
export function ngomong(siapa, teks) {
  const d = cari(siapa, teks), k = konteks(); if (!d || !k || !volume) return null; let s = null, batal = false; const v = k.ctx.createGain(), p = k.ctx.createStereoPanner?.(); v.gain.value = 0; if (p) v.connect(p).connect(k.out); else v.connect(k.out);
  ambil(d.berkas, k.ctx).then((b) => { if (!b || batal) return; s = k.ctx.createBufferSource(); s.buffer = b; s.connect(v); s.start(); });
  return { lama: d.durasi, atur(keras, samping) { v.gain.setTargetAtTime(volume * 1.6 * keras, k.ctx.currentTime, .08); p?.pan.setTargetAtTime(samping, k.ctx.currentTime, .08); }, henti() { batal = true; try { s?.stop(); } catch { /* sudah selesai */ } v.disconnect(); p?.disconnect(); } };
}
export const volumeSuara = () => volume;
export function aturVolume(v) { volume = v; if (!v) diamkan(); try { localStorage.setItem(SIMPAN, v); } catch { /* private window */ } }
