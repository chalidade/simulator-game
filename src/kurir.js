import { lamaTitip } from './jajanan.js';
import { diMarkas } from './markas-data.js';
import { Motor } from './motor.js';
import { DATAR, TEGAK, jalanDi, tinggi } from './peta.js';

// Kurir titipan di jalan: datang ke tempat pemain berhenti, menunggu, dan menyusul kalau ditinggal.
/** Tempat kurir berdiri: di trotoar atau gang, 4 sampai 11 meter dari pemain, tidak menembus apa-apa. belakang(x, z): benar kalau tidak sedang dilihat kamera. */
export function cariTempat([px, pz], bebas, belakang = () => false) {
  let best = null, nilai = 1e9; for (let r = 4; r <= 11; r += 1) for (let i = 0; i < 20; i++) {
    const x = px + Math.cos(i * Math.PI / 10) * r, z = pz + Math.sin(i * Math.PI / 10) * r, n = Math.abs(r - 6) - (belakang(x, z) ? 8 : 0); if (n >= nilai || jalanDi(x, z) || !bebas(x, z, .35)) continue; nilai = n; best = [x, z];
  } return best;
}
/** alat: { scene, props, muat(): Promise<Character>, bebas(x, z, r), belakang(x, z), kabar, play } */
export function buatKurir({ scene, props, muat, bebas, belakang, kabar, play }) {
  const motor = new Motor(props, ['motor-ojek-paket', '#1d7d4c']); scene.add(motor.object); let orang = null, minta = null, tunggu = 0, bilang = false;
  const siap = () => (minta ??= muat().then((p) => { orang = p; p.state = 'free'; p.object.visible = false; scene.add(p.object); }).catch((e) => { console.warn('kurir belum terunduh:', e); minta = null; }));
  const sembunyi = () => { motor.object.visible = false; if (orang) orang.object.visible = false; };
  function pasang(t, hero) {
    const d = cariTempat([hero.x, hero.z], bebas, belakang); if (!d) return false; const [x, z] = t.di = d, h = Math.atan2(hero.x - x, hero.z - z); if (orang) { orang.position.set(x, tinggi(x, z), z); orang.heading = h; }
    // motornya sejajar jalan terdekat, di sisi yang kosong; di gang yang sempit dia memarkirnya di luar
    const jalan = [...DATAR.map((j) => [Math.abs(z - j.p), Math.PI / 2]), ...TEGAK.map((j) => [Math.abs(x - j.p), 0])].sort((a, b) => a[0] - b[0])[0], a = jalan[1]; let ada = false;
    for (const [dx, dz] of [[1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3], [1.7, 1.2], [-1.7, 1.2], [1.7, -1.2], [-1.7, -1.2]]) if (Math.hypot(x + dx - hero.x, z + dz - hero.z) > 2 && [-.7, 0, .7].every((q) => !jalanDi(x + dx + Math.sin(a) * q, z + dz + Math.cos(a) * q) && bebas(x + dx + Math.sin(a) * q, z + dz + Math.cos(a) * q, .42))) { motor.taruh(x + dx, z + dz, a); ada = true; break; } motor.object.visible = ada; return true;
  }
  return {
    motor, lama: (di) => { siap(); return lamaTitip(di); },
    /** Letaknya kalau sudah menunggu di dekat pemain. */
    di: (g) => (g?.s.titip?.datang && g.s.titip.di) || null,
    /** laju: kecepatan pemain. boleh: pemain ada di jalan dan tidak sedang sibuk. */
    update(dt, g, hero, laju, boleh) {
      const t = g?.s.titip; if (!t) { sembunyi(); bilang = false; return; } siap(); if (!t.datang) { sembunyi(); return; }
      if (t.di && Math.hypot(t.di[0] - hero.position.x, t.di[1] - hero.position.z) > 45) { t.di = null; bilang = false; sembunyi(); }
      if (!t.di) { tunggu -= dt; if (tunggu > 0 || !boleh || diMarkas(hero.position.x)) return; tunggu = .5; if (laju > 4) { if (!bilang) { bilang = true; kabar('Kurir titipanmu sudah dekat. Berhenti sebentar'); } return; } if (!pasang(t, hero.position)) return; play.bunyi(); kabar('Kurirnya sampai. Dia melambai ke arahmu', 'baik'); }
      if (!orang) return; if (!orang.object.visible) { orang.position.set(t.di[0], tinggi(...t.di), t.di[1]); orang.heading = Math.atan2(hero.position.x - t.di[0], hero.position.z - t.di[1]); orang.object.visible = true; } orang.update(dt);
    },
  };
}
