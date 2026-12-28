// Cuaca Jakarta di musim hujan. Ditentukan dari hari dan jam saja, jadi tidak perlu disimpan. Tidak tahu apa-apa soal tampilan.

const acak = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const landai = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const LEMBAP = .12;      // genangan yang tidak pernah benar-benar kering

/** Hujan di hari itu: { mulai, usai, kuat } dalam jam, atau null. Hari pertama selalu hujan sebentar menjelang sore. */
export function hujanHari(hari) {
  if (hari === 1) return { mulai: 15.6, usai: 16.6, kuat: .75 };
  if (acak(hari) > .5) return null; const malam = acak(hari + 50) < .35, mulai = malam ? 20 + acak(hari + 90) : 13 + acak(hari + 90) * 3.2;
  return { mulai, usai: mulai + .8 + acak(hari + 130) * 1.4, kuat: .55 + acak(hari + 170) * .45 };
}

/** @returns {{hujan:number, basah:number, mendung:number}} masing-masing 0 sampai 1 */
export function cuacaPada(hari, jam) {
  const h = hujanHari(hari); if (!h) return { hujan: 0, basah: LEMBAP, mendung: 0 };
  const hujan = h.kuat * landai(h.mulai, h.mulai + .2, jam) * (1 - landai(h.usai - .25, h.usai, jam));
  const basah = LEMBAP + (1 - LEMBAP) * landai(h.mulai, h.mulai + .5, jam) * (1 - landai(h.usai, h.usai + 4.5, jam));
  return { hujan, basah, mendung: landai(h.mulai - .8, h.mulai, jam) * (1 - landai(h.usai, h.usai + .9, jam)) };
}
