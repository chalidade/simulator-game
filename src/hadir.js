// Orang yang bicara harus terlihat. Kalau tokohnya sedang di tempat lain, dia didatangkan ke dekat pemain selama
// percakapan, lalu berjalan pergi. Dipakai juga untuk orang yang menunggu di titik cerita.
import { tinggi } from './peta.js';

/** Baris yang memang terdengar tanpa orangnya: dari balik tembok, lewat telepon, atau dari jauh. */
const TANPA_ORANG = /^\([^)]*(balik (tembok|pintu)|telepon|dari ujung gang)[^)]*\)/;
/** Yang bukan warga bernama, dan siapa yang dipakai tubuhnya. */
const PENGGANTI = { petugas: 'heru' };
const DEKAT = 5.5, PINTU = [-2.35, -25.0], SELA = 1.25;

export const terdengarSaja = (teks) => TANPA_ORANG.test(teks);
/**
 * Tempat berdiri di sekitar pemain, yang paling searah pandangannya didahulukan.
 * @param p { x, z, h } @param bebas (x, z) => boolean @param isi { x, z }[] yang sudah berdiri di situ
 */
export function tempatBicara(p, bebas, isi = []) {
  for (const jarak of [SELA, 1.6, .95]) for (const a of [.45, -.45, 0, 1.1, -1.1, 1.8, -1.8, 2.6, -2.6, Math.PI]) {
    const x = p.x + Math.sin(p.h + a) * jarak, z = p.z + Math.cos(p.h + a) * jarak, t = [.35, .7].every((k) => bebas(p.x + (x - p.x) * k, p.z + (z - p.z) * k, .05));
    if (t && bebas(x, z, .25) && isi.every((o) => Math.hypot(o.x - x, o.z - z) > .7)) return [x, z];
  }
  return null;
}

/**
 * @param alat { warga, hero, bebas(x, z, r), dalamKamar(), duduk(id, x, z, h), dodiDiLuar(ya), boleh(id) }
 */
export function buatHadir({ warga, hero, bebas, dalamKamar, duduk, dodiDiLuar, boleh }) {
  const jauh = new Set(), ada = new Map();      // id ke { semula, mode: 'bicara' | 'tunggu' | 'pergi', t, arah }
  const didalam = (q) => q.x < -1.75 && q.x > -4.7 && q.z > -26.9 && q.z < -24.3;
  function datang(id, x, z, h, mode, kursi) {
    const p = warga[id], a = ada.get(id); if (!a) { const t = p.state === 'sitting' && p.seat ? p.seat.position : p.position; ada.set(id, { semula: { x: t.x, z: t.z, h: p.heading, tampak: p.object.visible, duduk: p.state === 'sitting' }, mode, t: 0 }); if (p.state === 'sitting') p.leave(); p.state = 'free'; } else Object.assign(a, { mode, t: 0 });
    p.tamu = true; p.position.set(x, tinggi(x, z), z); p.heading = h; p.object.visible = true; for (const c of p.object.children) c.visible = true; if (id === 'dodi') dodiDiLuar(true); if (kursi) duduk(id, x, z, h);
  }
  // yang duduk disimpan letak kursinya, bukan letak badannya: badannya sedikit di depan kursi, jadi tiap pulang dia bergeser maju
  function pulang(id) { const p = warga[id], { semula: s } = ada.get(id); ada.delete(id); p.tamu = false; p.move(0, 0); p.object.visible = s.tampak; p.position.set(s.x, 0, s.z); p.heading = s.h; if (s.duduk) duduk(id, s.x, s.z, s.h); if (id === 'dodi') dodiDiLuar(false); }
  return {
    ada,
    /** Pastikan yang mengucapkan baris ini terlihat. Mengembalikan id tubuh yang bicara, atau null. */
    bicara(id, teks) {
      id = warga[id] ? id : PENGGANTI[id]; const p = warga[id]; if (!p) return null; if (terdengarSaja(teks)) jauh.add(id); if (jauh.has(id) || !boleh(id)) return null;      // yang mulai bicara dari balik tembok tetap di balik tembok
      const kamar = dalamKamar(), sama = p.object.visible && p.position.distanceTo(hero.position) < DEKAT && (!kamar || didalam(p.position)); if (sama && ada.get(id)?.mode !== 'pergi') return id;
      const isi = Object.values(warga).filter((q) => q !== p && q.object.visible).map((q) => q.position), di = kamar ? [PINTU, [-2.3, -25.7], [-3.4, -25.6]].find(([x, z]) => Math.hypot(x - hero.position.x, z - hero.position.z) > .6 && isi.every((o) => Math.hypot(o.x - x, o.z - z) > .6)) : tempatBicara({ x: hero.position.x, z: hero.position.z, h: hero.heading }, bebas, isi);
      if (!di) return sama ? id : null; datang(id, di[0], di[1], Math.atan2(hero.position.x - di[0], hero.position.z - di[1]), 'bicara'); return id;
    },
    /** Percakapan selesai: yang didatangkan pamit, yang menunggu di titik cerita tetap di tempatnya. */
    selesai() { jauh.clear(); for (const [, a] of ada) if (a.mode === 'bicara') { a.mode = a.tunggu ? 'tunggu' : 'pergi'; a.t = 0; } },
    /** Orang yang menunggu di titik cerita: { id: [x, z, arah] }, atau [x, z, arah, 'duduk'] kalau dia duduk di bangku. Yang tidak lagi disebut akan pergi. */
    tunggu(daftar) {
      for (const [id, a] of ada) if (a.tunggu && !daftar[id]) { a.tunggu = false; if (a.mode === 'tunggu') { a.mode = 'pergi'; a.t = 0; } }
      for (const id in daftar) if (!ada.get(id)?.tunggu && boleh(id)) { const [x, z, h, kursi] = daftar[id]; datang(id, x, z, h, 'tunggu', kursi); ada.get(id).tunggu = true; }
    },
    update(dt, bicara, tampak) {
      for (const [id, a] of [...ada]) {
        const p = warga[id]; if (p.laga || p.misi) { ada.delete(id); p.tamu = false; continue; } a.t += dt; const dx = hero.position.x - p.position.x, dz = hero.position.z - p.position.z, d = Math.hypot(dx, dz);
        if (p.state === 'sitting' && a.mode !== 'pergi') { p.update(dt); continue; }
        if (a.mode === 'pergi') {
          if (p.state === 'sitting') p.state = 'free';
          if (didalam(p.position) || a.pintu) { a.pintu = true; const u = p.position.x < -1.35 ? [-1.1 - p.position.x, -25.0 - p.position.z] : [0, 1], l = Math.hypot(...u) || 1; p.move(u[0] / l, u[1] / l); if (p.position.x > -1.4 && Math.abs(p.position.z + 25) > .9 || a.t > 6) { pulang(id); continue; } }
          else { a.arah ??= Array.from({ length: 12 }, (_, i) => i * Math.PI / 6).map((h) => { let k = 0; while (k < 8 && bebas(p.position.x + Math.sin(h) * (k + .5), p.position.z + Math.cos(h) * (k + .5), .3)) k += .5; return [k - (Math.cos(h - Math.atan2(dx, dz)) > 0 ? 4 : 0), h]; }).sort((x, y) => y[0] - x[0])[0]; const [k, h] = a.arah; if (k > a.t * 1.4) p.move(Math.sin(h), Math.cos(h)); else p.move(0, 0); if (d > 14 || a.t > 1.2 && !tampak(p.position) || a.t > Math.max(2.5, k / 1.4)) { pulang(id); continue; } }
        } else { p.move(0, 0); if (d < 6) p.heading += Math.atan2(Math.sin(Math.atan2(dx, dz) - p.heading), Math.cos(Math.atan2(dx, dz) - p.heading)) * Math.min(1, dt * 5); }
        p.update(dt);
      }
    },
  };
}
