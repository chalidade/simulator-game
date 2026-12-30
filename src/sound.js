// Small synthesised sounds; nothing to download.
let ctx, out, noise, bed, knalpot, on = true;
export function startSound() {
  if (ctx) return void ctx.resume?.();
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  out = ctx.createGain(); out.gain.value = on ? .5 : 0; out.connect(ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = noise.getChannelData(0); let v = 0;
  for (let i = 0; i < d.length; i++) { v = v * .97 + (Math.random() * 2 - 1) * .03; d[i] = v * 6; }
  const src = ctx.createBufferSource(), low = ctx.createBiquadFilter(); bed = ctx.createGain();
  src.buffer = noise; src.loop = true; low.type = 'lowpass'; low.frequency.value = 260; bed.gain.value = .0;
  src.connect(low).connect(bed).connect(out); src.start();
}
/** Untuk suara tokoh, lihat suara.js. null sebelum pemain menyentuh layar atau kalau suara dimatikan. */
export const konteks = () => (ctx && on ? { ctx, out } : null);
export function setSound(v) { on = v; if (out) out.gain.value = v ? .5 : 0; }
function tone(f, at, len, vol = .15, type = 'triangle', to = f) {
  if (!ctx || !on) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + len);
  o.connect(g).connect(out); o.start(t); o.stop(t + len);
}
function hit(freq, vol, len = .07) {
  if (!ctx || !on) return;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
  s.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + len);
  s.connect(f).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + len);
}
export const play = {
  masuk: () => { tone(880, 0, .12); tone(1320, .08, .2); },
  keluar: () => { tone(520, 0, .12); tone(390, .08, .18); },
  kata: () => tone(300 + Math.random() * 60, 0, .05, .05),
  ketuk: () => { for (let i = 0; i < 3; i++) setTimeout(() => hit(320, 1.2, .09), i * 140); },
  langkah: (lari) => hit(lari ? 520 : 420, lari ? .5 : .3, .06),
  jepret: () => { hit(2600, .8, .03); setTimeout(() => hit(1700, .7, .05), 70); },
  ponsel: () => { for (let i = 0; i < 2; i++) setTimeout(() => { tone(148, 0, .42, .12, 'square'); tone(74, 0, .42, .1, 'sawtooth'); }, i * 700); },
  detik: () => tone(2300 + Math.random() * 300, 0, .014, .07, 'square', 1500),
  klik: () => { tone(1500, 0, .03, .34, 'square', 420); tone(3100, 0, .02, .2, 'square', 1800); tone(240, .012, .09, .4, 'triangle', 110); },
  gembok: () => { play.klik(); tone(900, .12, .05, .3, 'square', 260); tone(180, .13, .18, .5, 'triangle', 80); tone(2600, .15, .35, .06, 'sine', 2300); },
  koin: () => { tone(1568, 0, .09, .1, 'sine'); tone(2093, .07, .26, .1, 'sine'); },
  kabar: () => tone(660, 0, .18, .08, 'sine'),
  klakson: () => { tone(440, 0, .22, .12, 'square'); tone(554, 0, .22, .1, 'square'); },
  bentur: () => { hit(180, 1.6, .16); hit(900, .5, .08); },
  gergaji: () => { for (let i = 0; i < 3; i++) setTimeout(() => hit(i % 2 ? 2900 : 2300, 1.6, .035), i * 150); },
  tiang: () => { tone(1180, 0, .5, .2, 'triangle', 1120); tone(2710, 0, .28, .1, 'sine', 2640); hit(3200, .7, .03); },
  ledak: () => { hit(90, 3.2, .9); hit(420, 1.8, .5); tone(70, 0, .8, .5, 'sine', 30); },
  sirene: () => { for (let i = 0; i < 4; i++) { tone(620, i * .9, .45, .05, 'triangle', 1050); tone(1050, i * .9 + .45, .45, .05, 'triangle', 620); } },
  retak: () => hit(1600 + Math.random() * 2600, .5 + Math.random() * .5, .018 + Math.random() * .03),
  siram: () => hit(2400, .8, .4),
  pukul: () => { hit(150, 1.4, .09); hit(700, .6, .04); },
  peluit: () => { tone(2300, 0, .3, .1, 'square', 2500); tone(2300, .36, .5, .1, 'square', 2500); },
  degup: () => { tone(62, 0, .1, .3, 'sine'); tone(54, .14, .12, .24, 'sine'); },
  tawa: (k = 1) => { for (let i = 0; i < 5; i++) tone(980 + (i % 2) * 210 + Math.random() * 60, i * .11, .09, .07 * k, 'triangle', 760); },
  tangis: (k = 1) => { for (let i = 0; i < 3; i++) { tone(520 - i * 34, i * .95, .8, .05 * k, 'sine', 390 - i * 24); tone(527 - i * 34, i * .95 + .02, .78, .03 * k, 'triangle', 394 - i * 24); } },
  bisik: () => { hit(1900, .5, .5); setTimeout(() => hit(2600, .35, .4), 260); },
  geram: () => { tone(58, 0, 1.1, .3, 'sawtooth', 38); tone(87, .05, .9, .12, 'sawtooth', 52); hit(140, 1, .5); },
  jerit: () => { tone(1500, 0, .55, .13, 'sawtooth', 620); tone(1130, 0, .6, .1, 'square', 480); hit(2400, 1, .3); },
  bunyi: () => { tone(988, 0, .1, .12, 'square'); tone(1319, .12, .22, .1, 'square'); },
};
/** Suara mesin motor. laju dalam meter per detik, null untuk mati. */
export function mesin(laju) {
  if (!ctx) return;
  if (!knalpot) { if (laju === null) return; const o = ctx.createOscillator(), p = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; p.type = 'square'; f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = 0; o.connect(f); p.connect(f); f.connect(g).connect(out); o.start(); p.start(); knalpot = { o, p, f, g }; }
  const t = ctx.currentTime, r = 46 + (laju ?? 0) * 9; knalpot.o.frequency.setTargetAtTime(r, t, .08); knalpot.p.frequency.setTargetAtTime(r / 2, t, .08); knalpot.f.frequency.setTargetAtTime(260 + (laju ?? 0) * 60, t, .1); knalpot.g.gain.setTargetAtTime(laju === null ? 0 : .05 + laju * .007, t, .08);
}
let cricket = 0;
/** Street rumble near the road, crickets at night. */
export function ambience(dt, nearRoad, night) {
  if (!ctx) return;
  bed.gain.value += ((.12 + nearRoad * .7) * (1 - night * .5) - bed.gain.value) * Math.min(1, dt * 2);
  cricket -= dt;
  if (night > .8 && cricket < 0) { cricket = .9 + Math.random() * 1.6; for (let i = 0; i < 4; i++) tone(4200, i * .055, .035, .02, 'sine'); }
}

// ---- video pembuka ----
/** Petikan pelan untuk musik kampung; langkah menghitung naik terus. */
const LAGU = [0, 4, 7, 4, 9, 7, 4, 2, 0, 4, 7, 12, 11, 7, 4, 7, 5, 9, 12, 9, 4, 7, 11, 7, 2, 5, 9, 5, 7, 5, 4, 2];
export const petik = (langkah, keras = 1) => { const n = LAGU[langkah % LAGU.length], f = 261.6 * 2 ** (n / 12); tone(f, 0, 1.7, .075 * keras, 'triangle'); if (langkah % 4 === 0) tone(f / 2, 0, 2.6, .06 * keras, 'sine'); };
/** Alunan panjang di bawah petikannya, satu nada paduan tiap delapan petikan. */
const PADUAN = [[-12, -5, 4], [-15, -8, 0], [-19, -7, -3], [-17, -10, -1]];
export function alunan(n, keras = 1) {
  if (!ctx) return; const t = ctx.currentTime, f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'lowpass'; f.frequency.value = 900; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05 * keras, t + 1.3); g.gain.setValueAtTime(.05 * keras, t + 2.9); g.gain.linearRampToValueAtTime(0, t + 5.2); f.connect(g).connect(out);
  for (const q of PADUAN[n % 4]) for (const s of [-5, 6]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 261.6 * 2 ** (q / 12); o.detune.value = s; o.connect(f); o.start(t); o.stop(t + 5.3); }
}
export const jangkrik = () => { for (let i = 0; i < 4; i++) tone(4200, i * .055, .035, .012, 'sine'); };
export const tepukTangan = () => hit(1300 + Math.random() * 1500, .35, .05);
let bara;
/** Gemuruh api, 0 sampai 1. Bunyi retaknya `play.retak`. */
export function gemuruh(n) {
  if (!ctx) return; if (!bara) { if (!n) return; const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; s.loop = true; f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = 0; s.connect(f).connect(g).connect(out); s.start(); bara = g; }
  bara.gain.setTargetAtTime(n * 1.5, ctx.currentTime, .3);
}
let keran;
/** Suara air keran, atau hujan: 0 sampai 1. */
export function air(n) {
  if (!ctx) return; if (!keran) { if (!n) return; const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; s.loop = true; f.type = 'highpass'; f.frequency.value = 1500; g.gain.value = 0; s.connect(f).connect(g).connect(out); s.start(); keran = g; }
  keran.gain.setTargetAtTime(n * .9, ctx.currentTime, .12);
}
/** Mesin bis dari dalam: 0 mati. */
export const dengungBis = (n) => { if (ctx) bed.gain.setTargetAtTime(n * 1.3, ctx.currentTime, .3); };
/** Tetes air jatuh ke ember yang mulai berisi. */
export const tetes = () => { tone(760 + Math.random() * 240, 0, .09, .03, 'sine'); tone(1500, .05, .05, .012, 'sine'); };
