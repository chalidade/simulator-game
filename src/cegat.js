import { ATUR, SOPIR_JALAN, mobilJalan } from './data.js';
import { rasakan } from './peran.js';
import { tinggi } from './peta.js';

const { sin, cos, atan2, hypot, max, abs } = Math, layar = (t) => ['layar', t], RAMPAS = ['hatchback', 'keluarga'];
/** Jarak titik (x, z) dari badan mobil c. */
export function jarakBadan(c, x, z) { const dx = x - c.x, dz = z - c.z, s = sin(c.h), k = cos(c.h); return hypot(max(0, abs(dx * s + dz * k) - c.l / 2), max(0, abs(dx * k - dz * s) - c.w / 2)); }

/**
 * Menghentikan mobil di jalan, menyuruh sopirnya turun, lalu membawanya kabur atau mengembalikannya.
 * @param alat { ramai, laga, hero, g(), putar(adegan), saksiDi(x, z), bebas(x, z, r), jatuh(x, z, h), play }
 */
export function buatCegat({ ramai, laga, hero, g, putar, saksiDi, bebas, jatuh, play }) {
  let c = null, f = null;
  const samping = (sisi, maju) => [c.x - cos(c.h) * sisi + sin(c.h) * maju, c.z + sin(c.h) * sisi + cos(c.h) * maju];      // sisi: ke kanan mobil, tempat pintu sopir
  function lepas() { if (c) { c.cegat = c.kosong = false; c = null; } if (f && laga.semua.includes(f)) laga.mode(f, 'lari'); f = null; }
  const pergi = () => { if (f && laga.semua.includes(f)) laga.lepas(f); f = null; lepas(); };

  /** Pertanyaan sesudah mobilnya berhenti. */
  const awal = (s, n) => ({ baris: [layar('Mobil itu berhenti karena kamu menghalangi jalannya. Sopirnya membunyikan klakson.'), layar(n > 1 ? `Ada ${n} orang yang melihat. Merampas mobil membuatmu langsung dikejar.` : 'Jalan sedang sepi, tapi sopirnya akan mengingat wajahmu.')], pilihan: [
    { t: 'Suruh sopirnya turun', aksi: () => {
      if (g().acak() < ATUR.rampas.melawan) return { baris: [['kamu', 'Turun! Mobilnya saya ambil!'], layar('Sopirnya mengunci pintu, lalu menginjak gas. Kamu terserempet dan jatuh.')], selesai: gagal };
      return turun(s);
    } },
    { t: 'Minta maaf, lalu minggir', aksi: () => ({ baris: [['kamu', 'Maaf, Pak. Silakan jalan.']], selesai: pergi }) }] });
  /** Sopirnya sudah di luar. Masih bisa dibatalkan. */
  const turun = (s) => ({ adegan: 'cegat-turun', baris: s.mohon, pilihan: [
    { t: 'Bawa kabur mobilnya', aksi: () => ({ baris: [layar('Kamu masuk ke mobilnya. Sopirnya lari sambil berteriak minta tolong.')], selesai: rampas }) },
    { t: 'Batal, kembalikan mobilnya', aksi: () => ({ baris: [['kamu', 'Tidak jadi. Ambil lagi mobilnya.'], layar('Sopirnya cepat-cepat masuk dan pergi. Dia tetap menceritakan ini ke orang lain.')], selesai: () => { g().batalRampas(); pergi(); } }) }] });
  function rampas() { const m = c, i = mobilJalan(RAMPAS.indexOf(m.jenis), m.rupa.k ?? 0, m.id % SOPIR_JALAN.length), di = { x: m.x, z: m.z, h: m.h }; ramai.singkirkan(m); lepas(); g().rampasMobil(i, di); }
  function gagal() { const [x, z] = samping(-(c.w / 2 + .9), .6), [a, b] = samping(c.w / 2 + .9, .6), ke = bebas(x, z, .3) ? [x, z] : [a, b]; g().gagalRampas(); jatuh(ke[0], ke[1], c.h); pergi(); }

  return {
    /** Mobil yang sedang berhenti di dekat pemain, atau null. */
    dekat() {
      const { x, z } = hero.position; if (g().s.curian || hero.position.y > .4) return null;
      return ramai.kendaraan.find((q) => RAMPAS.includes(q.jenis) && q.v < .5 && abs(q.x - x) < 5 && abs(q.z - z) < 5 && jarakBadan(q, x, z) < 1.15) ?? null;
    },
    pilihan(q) { return { aksi: 'Cegat mobil ini', siapa: 'sopir', node: () => { c = q; c.cegat = true; c.v = 0; play.klakson(); hero.heading = atan2(c.x - hero.position.x, c.z - hero.position.z); return awal(SOPIR_JALAN[c.id % SOPIR_JALAN.length], saksiDi(c.x, c.z)); }, beres: () => { if (c) pergi(); } }; },
    /** Sopirnya keluar sambil angkat tangan. */
    adegan() {
      const [x, z] = samping(c.w / 2 + .5, .1), [px, pz] = samping(c.w / 2 + 1.75, .75); f = laga.cegat({ rupa: 3, x, z, h: c.h - Math.PI / 2 }); if (!f) return null; c.kosong = true;
      const p = f.p; if (bebas(px, pz, .25)) hero.position.set(px, tinggi(px, pz), pz); hero.heading = atan2(x - hero.position.x, z - hero.position.z); p.heading = hero.heading + Math.PI; const diam = (t, dt) => { hero.move(0, 0); laga.diam(dt); };
      return putar([
        { lama: 2.8, hitam: .25, dari: () => { const [a, b] = samping(c.w / 2 + 3.3, 3.2); return [a, 1.7, b]; }, ke: () => { const [a, b] = samping(c.w / 2 + 3.0, 2.8); return [a, 1.6, b]; }, lihat: () => { const [a, b] = samping(c.w / 2 + .3, .5); return [a, 1.1, b]; }, fov: [54, 50], rasa: () => [[p, 'kaget', 1, hero]], mulai() { p.handsUp(true); }, tiap: diam },
        { lama: 2.2, wajah: [p, [.34, .02, 1.0], [.26, .02, .86]], rasa: () => [[p, 'cemas', 1, hero]], saat: [[1.1, () => rasakan(p, 'sedih', .9)]], tiap: diam },
      ]);
    },
    get siapa() { return f?.id; },
  };
}
