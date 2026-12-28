import { HP } from './perangkat.js';

// Hewan di kota: berjalan pelan di sekitar tempatnya, mencari makan, dan menjauh kalau didekati.
// Diunduh satu per satu, hanya saat pemain sudah dekat dengan tempatnya. Tidak menghalangi jalan dan tidak bisa dipukul.

/** di: [x, z]; luas: sejauh mana dia berkeliling; takut: jarak pemain yang membuatnya menjauh; jam: kapan terlihat; ikut: urutan induk yang diikuti. */
export const TEMPAT_HEWAN = [
  { nama: 'ayam-jago', di: [11.2, -19.7], luas: 1.1, takut: 1.3, jam: [5, 18.2], gerak: 'Crow' },
  { nama: 'ayam-betina', di: [12.4, -20.1], luas: 1, takut: 1.2, jam: [5.3, 18] },
  { nama: 'anak-ayam-kuning', di: [12.2, -19.8], luas: .8, takut: 1, jam: [5.3, 18], ikut: 1 },
  { nama: 'anak-ayam-belang', di: [12.6, -19.7], luas: .8, takut: 1, jam: [5.3, 18], ikut: 1 },
  { nama: 'anjing-kampung', di: [-10.6, 1.5], luas: 1.6, jinak: true, kata: 'Anjing kampung itu mengibaskan ekornya, lalu duduk di dekat kakimu.' },
  { nama: 'burung-gereja', di: [15.5, 1.7], luas: 1.2, takut: 2.6, jam: [6, 17.5] },
  { nama: 'kambing-kacang', di: [3.6, -97], luas: 2.4, takut: 1.2, jam: [6, 18] },
  { nama: 'anak-kambing', di: [2.6, -96], luas: 1.6, takut: 1.4, jam: [6, 18], ikut: 6 },
  { nama: 'bebek-jawa', di: [-86, -115.4], luas: 1.2, takut: 1.4, jam: [5.5, 18] },
  { nama: 'bebek-putih', di: [-84.6, -115.2], luas: 1.2, takut: 1.4, jam: [5.5, 18] },
  { nama: 'anak-bebek', di: [-85.2, -115], luas: .9, takut: 1.2, jam: [5.5, 18], ikut: 8 },
  { nama: 'anak-anjing', di: [55.6, 46], luas: 1, jinak: true, kata: 'Anak anjing itu menjilat tanganmu. Sandalmu sebaiknya jangan dilepas.' },
];
const MUAT = HP ? 22 : 34, TAMPAK = HP ? 26 : 40;

/** Arah menjauh dari pemain, atau pulang kalau sudah terlalu jauh dari tempatnya. */
export function arahLari({ x, z }, pemain, [a, b], luas) {
  if (Math.hypot(x - a, z - b) > luas * 1.8) return Math.atan2(a - x, b - z);
  return Math.atan2(x - pemain.x, z - pemain.z);
}

/** @param muat (nama) => Promise<Character>; tembok(posisi, jari-jari) mendorong keluar dari dinding */
export function buatHewan({ scene, hero, camera, tembok, muat }) {
  const semua = TEMPAT_HEWAN.map((t) => ({ ...t, p: null, t: 0, mau: null, lari: 0, gagal: false })); let siap = false, sibuk = false, cek = 0;
  const pusat = (h) => (h.ikut !== undefined && semua[h.ikut].p ? [semua[h.ikut].p.position.x, semua[h.ikut].p.position.z] : h.di);
  async function ambil(h) { sibuk = true; try { const p = await muat(h.nama); p.position.set(h.di[0], 0, h.di[1]); p.heading = Math.random() * 6; p.object.visible = false; scene.add(p.object); h.p = p; } catch (e) { h.gagal = true; console.warn('hewan tidak ada:', h.nama, e); } sibuk = false; }
  function pilih(h) {
    const p = h.p, n = Math.random(); h.mau = null; h.t = 2 + Math.random() * 3;
    if (h.jinak && n < .45) { p.sit(); h.t = 7; } else if (h.gerak && n < .2) p.act(h.gerak); else if (n < .55) p.eat(); else if (n < .9) { const [a, b] = pusat(h), s = Math.random() * 6.3, r = Math.sqrt(Math.random()) * h.luas; h.mau = [a + Math.sin(s) * r, b + Math.cos(s) * r]; h.t = 5; }
  }
  return {
    jinak: semua.filter((h) => h.jinak), semua, mulai() { siap = !navigator.connection?.saveData; },
    elus(h) { const p = h.p; h.mau = null; h.t = 9; p.heading = Math.atan2(hero.position.x - p.position.x, hero.position.z - p.position.z); p.sit(); },
    update(dt, jam) {
      if (!siap) return; if ((cek -= dt) < 0 && !sibuk) { cek = .6; const { x, z } = hero.position, h = semua.find((q) => !q.p && !q.gagal && Math.hypot(q.di[0] - x, q.di[1] - z) < MUAT); if (h) ambil(h); }
      for (const h of semua) {
        const p = h.p; if (!p) continue; const c = camera.position, jauh = Math.hypot(p.position.x - c.x, p.position.z - c.z);
        if (!(p.object.visible = jauh < TAMPAK && (!h.jam || jam >= h.jam[0] && jam < h.jam[1])) || !dt) continue;
        const d = Math.hypot(p.position.x - hero.position.x, p.position.z - hero.position.z);
        if (h.takut && d < h.takut && hero.speed > .1) { if (h.lari <= 0) h.arah = arahLari(p.position, hero.position, h.di, h.luas) + (Math.random() - .5) * .7; h.lari = 1.1; h.mau = null; }
        if (h.lari > 0) { h.lari -= dt; if (h.lari > 0) p.move(Math.sin(h.arah), Math.cos(h.arah), true); else { p.move(0, 0); h.t = 1.5; } }
        else if (h.mau) { const a = h.mau[0] - p.position.x, b = h.mau[1] - p.position.z, l = Math.hypot(a, b); if (l < .15 || (h.t -= dt) < 0) { p.move(0, 0); h.mau = null; h.t = 1; } else p.move(a / l * .8, b / l * .8); }
        else if ((h.t -= dt) < 0) pilih(h);
        p.update(dt); tembok(p.position, .18);
      }
    },
  };
}
