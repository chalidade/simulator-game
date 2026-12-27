import { konteks } from './sound.js';

// Musik tegang untuk misi, dibuat langsung oleh program: gendang, bas, dan pukulan logam seperti bonang.
// 0 diam, 1 menyusup, 2 dikejar. Pindah tingkat di ketukan berikutnya, jadi tidak pernah terputus di tengah.
const BAS = [[0, 0, 0, 0, 0, 0, 1, 1], [0, 0, 3, 0, 1, 1, 0, 5]], NADA = [0, 1, 3, 7, 8], BONANG = [0, 3, 2, 4, 1, 3, 2, 0];

export function buatMusikTegang() {
  let ctx, bus, desis, lagi = 0, langkah = 0, tingkat = 0, keras = 0;
  function siap() {
    const k = konteks(); if (!k) return false; if (bus) return true;
    ctx = k.ctx; bus = ctx.createGain(); bus.gain.value = 0; bus.connect(k.out); desis = ctx.createBuffer(1, ctx.sampleRate * .3, ctx.sampleRate); const d = desis.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return true;
  }
  function nada(f, t, lama, v, bentuk, ke = f) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = bentuk; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(ke, t + lama); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + lama); o.connect(g).connect(bus); o.start(t); o.stop(t + lama + .02); }
  function kecrek(t, v) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = desis; f.type = 'highpass'; f.frequency.value = 6000; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + .05); s.connect(f).connect(g).connect(bus); s.start(t); s.stop(t + .06); }
  function ketuk(t) {
    const b = langkah % 8, putaran = Math.floor(langkah / 8), dasar = 55 * 2 ** (NADA[Math.floor(putaran / 2) % 2] / 12);
    if (tingkat === 1) { if (b === 0) nada(dasar, t, 1.5, .3, 'triangle'); if (b === 0 || b === 3) nada(95, t, .2, .4, 'sine', 45); if (b === 5 && putaran % 2) nada(dasar * 8 * 2 ** (NADA[BONANG[putaran % 8]] / 12), t, .9, .05, 'sine'); return; }
    nada(dasar * 2 ** (BAS[putaran % 2][b] / 12), t, .16, .2, 'sawtooth'); if (b % 2 === 0) nada(130, t, .16, .6, 'sine', 45); if (b === 3 || b === 6 || b === 7) nada(330, t, .1, .22, 'sine', 210); kecrek(t, b % 2 ? .05 : .1);
    if (putaran % 4 > 1) { const f = dasar * 8 * 2 ** (NADA[BONANG[b]] / 12); nada(f, t, .32, .07, 'sine'); nada(f * 2.76, t, .12, .025, 'sine'); }
  }
  /** Dipanggil tiap gambar. n: tingkat yang diinginkan. */
  return function atur(n) {
    if (!n && !keras) return; if (!siap()) return; const t = ctx.currentTime; if (n) tingkat = n; const mau = n ? n === 2 ? .55 : .5 : 0; if (mau !== keras) { keras = mau; bus.gain.cancelScheduledValues(t); bus.gain.setTargetAtTime(mau, t, n ? .25 : .7); if (!n) { langkah = 0; return; } }
    if (!n) return; if (lagi < t) lagi = t + .04; while (lagi < t + .25) { ketuk(lagi); lagi += tingkat === 2 ? .2 : .34; langkah++; }
  };
}
