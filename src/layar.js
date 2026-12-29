import { HP } from './perangkat.js';

// Game di HP selalu mendatar. Yang mengunci lebih dulu: aplikasi terpasang (app.webmanifest) atau layar penuh di Android. Kalau browser tidak mengizinkan (iPhone)
// dan HP dipegang tegak, style.css memutar seluruh halaman. Karena itu ukuran layar dan letak jari harus diambil dari sini, bukan dari innerWidth atau clientX.
const tegak = globalThis.matchMedia?.('(orientation: portrait) and (pointer: coarse)');
export const diputar = () => !!tegak?.matches;
/** Titik di kaca HP menjadi titik di layar game. lebarKaca: lebar kaca waktu halaman diputar seperempat putaran. */
export const putar = (x, y, lebarKaca) => [y, lebarKaca - x];
export const titik = (e) => (diputar() ? putar(e.clientX, e.clientY, innerWidth) : [e.clientX, e.clientY]);
/** Seperti getBoundingClientRect, dalam ukuran layar game. */
export function kotak(el) {
  const r = el.getBoundingClientRect(); if (!diputar()) return r;
  const [left, bottom] = putar(r.left, r.top, innerWidth), [right, top] = putar(r.right, r.bottom, innerWidth); return { left, top, right, bottom, width: right - left, height: bottom - top };
}
export const layar = { w: 1, h: 1 };
const ukur = () => { layar.w = diputar() ? innerHeight : innerWidth; layar.h = diputar() ? innerWidth : innerHeight; };
if (tegak) { ukur(); addEventListener('resize', ukur); tegak.addEventListener('change', () => dispatchEvent(new Event('resize'))); }

/** Layar penuh lalu dikunci mendatar. Hanya boleh dipanggil dari sentuhan pemain. */
export async function kunciMendatar() {
  if (!HP) return; const e = document.documentElement;
  try { if (!document.fullscreenElement && !matchMedia('(display-mode: fullscreen)').matches) await e.requestFullscreen?.({ navigationUI: 'hide' }); await screen.orientation?.lock?.('landscape'); } catch { /* tidak diizinkan: halamannya yang diputar */ }
}

/** Tombol yang harus tetap jalan selagi jari lain memegang stik: browser tidak mengirim click untuk jari kedua. */
export function ketuk(b, aksi) {
  b.addEventListener('touchstart', (e) => { e.preventDefault(); b.classList.add('ditekan'); aksi(); }, { passive: false });
  for (const n of ['touchend', 'touchcancel']) b.addEventListener(n, () => b.classList.remove('ditekan')); b.onclick = aksi;
}
