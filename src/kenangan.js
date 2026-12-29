import { salinOrang } from './pentas.js';
import { tinggi } from './peta.js';

// Ingatan: kejadian lama yang diperlihatkan di tempat yang sama, dengan warna foto tua. Dipakai kejadian berantai, lihat rantai.js.
/**
 * @param alat { scene, hero, sumber(rupa) => Character, putar(daftar), pandang, jam(menit | null) }
 * @returns kenangan({ teks, orang, jam }, { x, z, h, orang, grup })
 */
export function buatKenangan({ scene, hero, sumber, putar, pandang, jam, sepi, V }) {
  return async function kenangan({ teks, orang = [], jam: pukul }, q) {
    const c = Math.cos(q.h), s = Math.sin(q.h), y = tinggi(q.x, q.z), di = (u, v, w) => [q.x + c * u + s * w, y + v, q.z - s * u + c * w], T = teks.length * 3.4, tampak = hero.object.visible, luas = orang.length > 0;
    const pemain = orang.map(([rupa, u, w, hadap, u2 = u, w2 = w]) => { const asal = sumber(rupa); if (!asal) return null; const p = salinOrang(asal); p.dari = [u, w]; p.ke = [u2, w2]; p.hadap = q.h + hadap; p.heading = p.hadap; const [x, , z] = di(u, 0, w); p.position.set(x, y, z); scene.add(p.object); return p; }).filter(Boolean);
    let t = 0; const gerak = (_, dt) => {
      t += dt; if (luas) { hero.object.visible = false; sepi(true); }
      for (const p of pemain) { const k = Math.min(1, t / (T * .7)), jalan = k < 1 && (p.ke[0] !== p.dari[0] || p.ke[1] !== p.dari[1]), [x, , z] = di(p.dari[0] + (p.ke[0] - p.dari[0]) * k, 0, p.dari[1] + (p.ke[1] - p.dari[1]) * k), dx = x - p.position.x, dz = z - p.position.z, d = Math.hypot(dx, dz); if (jalan && d > 1e-5) p.move(dx / d * Math.min(1, d / dt / 1.4), dz / d * Math.min(1, d / dt / 1.4)); else { p.move(0, 0); p.heading = p.hadap; } p.update(dt); p.position.set(x, y, z); }
    };
    // kamera mencari sisi yang lapang: depan, lalu serong kiri dan kanan
    const pusat = new V(...di(0, 1.15, 0)), sudut = [.35, -.45, .9, -.95].map((a) => [a, pandang(pusat, new V(...di(Math.sin(a), 1.35, Math.cos(a))).sub(pusat).normalize(), 5)]).sort((a, b) => Math.round(b[1]) - Math.round(a[1])), kamera = (i, jauh, v) => { const a = sudut[i % 2][0]; return di(Math.sin(a) * jauh, v, Math.cos(a) * jauh); };
    const daftar = teks.map((kata, i) => ({ lama: luas ? 3.2 : 2, lagu: .5, pudar: .25, hitam: .25, teks: ['layar', kata], pusat: di(0, 0, 0), tiap: gerak, dari: kamera(i, 4.4 - i * .5, 1.9 - i * .15), ke: kamera(i, 3.7 - i * .6, 1.7 - i * .1), lihat: di(0, luas ? 1.05 : 1.2, 0), fov: [46 - i * 3, 42 - i * 3] }));
    document.body.classList.add('ingatan'); if (pukul !== undefined) jam(pukul * 60); try { await putar(daftar); } finally { document.body.classList.remove('ingatan'); jam(null); hero.object.visible = tampak; if (luas) sepi(false); for (const p of pemain) scene.remove(p.object); }
  };
}
