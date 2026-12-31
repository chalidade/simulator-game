import * as THREE from 'three';
import { Motor } from './motor.js';
import { condongkan, genggam, raih } from './people.js';
import { lintasan } from './tantangan-luar.js';

// Adegan sesudah menang di misi sampingan yang berisi mini game (lihat misi-mini.js): jambret dan begal yang tertangkap, di tempat aslinya.
export const KATA_ADEGAN_MINI = {
  'mini-jambret': ['Motor jambretnya oleng, lalu berhenti di pinggir jalan.', 'Orangnya masih muda, dan dia ketakutan.'],
  'mini-begal': ['Tiga begal itu menyerah dan mengangkat tangan.', 'Dari jauh sudah kelihatan motor polisi datang.'],
};
const { sin, PI } = Math;
export function buatMini({ L, T, salin, letak, isiGrup, taruh, cat, hero, scene, props, orang }) {
  const rasa = (...l) => () => l.filter(([o]) => o), diam = (l, dt) => { for (const o of l) if (o) { o.move(0, 0); o.update(dt); } };
  const motor = (rupa, [x, y, z], h) => { L().motor = true; const m = new Motor(props, rupa); scene.add(m.object); L().grup.push(m.object); m.object.visible = true; m.taruh(x, z, h); m.y = y; m.object.position.y = y; return m; };
  /** Berdiri sambil mengangkat dua tangan. */
  const menyerah = (o, t) => { condongkan(o, .05); for (const [s, e] of [['Left', 1], ['Right', -1]]) { raih(o, s, [e * .33, 1.62 + sin(t * 6 + e) * .01, .16], [e, -.6, -.1]); genggam(o, s, [e * .1, 1, .05], [0, 0, 1], [.12, .15, .12, .1]); } };
  const tempatkan = (o, at, h) => { if (o) letak(o, at[0], at[2], h, at[1]); };
  function jambret() {
    const J = lintasan(-20, 5.2, PI / 2), at = J.at, g = isiGrup(), p = salin(hero, scene), o = orang(['copet', 'gondrong'], scene); L().pusat = [at(0)[0], 0, at(0)[2]]; motor(['motor-bebek-harian', '#23262d'], at(1.5, .1), J.h + .5); tempatkan(p, at(-.75, .1), J.h); tempatkan(o, at(.55, 0), J.h + PI); void g;
    const tas = new THREE.Group(), m = cat('#8a2f4a', { roughness: .6 }); taruh(tas, new THREE.BoxGeometry(.3, .22, .12), m, 0, -.2, 0); taruh(tas, new THREE.TorusGeometry(.1, .012, 8, 24, PI), m, 0, -.09, 0); p.object.add(tas); let t = 0; L().gerak = (dt) => { t += dt; diam([p, o], dt); };
    L().pasca = () => { if (o) menyerah(o, t); condongkan(p, .06); raih(p, 'Right', [-.27, .92, .12], [-1, -.3, -.5]); genggam(p, 'Right', [0, -1, .1], [1, 0, 0], [1, 1.1, 1.1, .7]); tas.position.set(-.28, .86, .14); };
    return [{ luar: true, lama: 3.4, teks: T('mini-jambret', 0), hitam: .4, dari: at(-.9, 3.3, 1.7), ke: at(-.6, 2.9, 1.6), lihat: at(.45, -.1, 1.0), fov: [50, 46], ulang: true, rasa: rasa([p, 'marah', .7, o], [o, 'cemas', 1, p]) }, { luar: true, lama: 3, teks: T('mini-jambret', 1), dari: at(-.95, .75, 1.6), ke: at(-.8, .65, 1.58), lihat: at(.55, 0, 1.42), fov: [42, 38], pudar: .5, rasa: rasa([o, 'cemas', 1, p], [p, 'tahan', 1, o]) }];
  }
  function begal() {
    const J = lintasan(118.5, 58.5, 0), at = J.at, l = [['codet'], ['gondrong'], ['copet']].map((i) => orang(i, scene)).filter(Boolean), p = salin(hero, scene), h = orang(['hansip', 'satpam'], scene), c = orang(['polisi', 'satpam'], scene); L().pusat = [at(2)[0], 0, at(2)[2]];
    l.forEach((o, i) => tempatkan(o, at(3.4 + (i === 1 ? .35 : 0), (i - 1) * 1.05), J.h + PI + (1 - i) * .15)); tempatkan(p, at(1.3, -1.35), J.h - .3); tempatkan(h, at(1.4, 1.35), J.h + .3); motor([props['motor-patroli']?.length ? 'motor-patroli' : 'motor-matic', '#e8ecf0'], at(9.5, -2.4), J.h + PI - .4); tempatkan(c, at(8.6, -1.3), J.h + PI); let t = 0;
    L().gerak = (dt) => { t += dt; if (c && t > 3.4) { const a = at(1, -1.1), d = Math.hypot(a[0] - c.position.x, a[2] - c.position.z); if (d > 5.4) c.move((a[0] - c.position.x) / d * .55, (a[2] - c.position.z) / d * .55); else c.move(0, 0); c.update(dt); } else diam([c], dt); diam([p, h, ...l], dt); };
    L().pasca = () => { for (const o of l) menyerah(o, t); }; const q = { luar: true, cahaya: 2.7 };
    return [{ ...q, lama: 3.4, teks: T('mini-begal', 0), hitam: .4, dari: at(-1.5, .25, 1.95), ke: at(-1, .15, 1.85), lihat: at(3.6, 0, 1.15), fov: [50, 46], ulang: true, rasa: rasa([p, 'tahan', 1, null], ...l.map((o) => [o, 'cemas', 1, p])) }, { ...q, lama: 3.4, teks: T('mini-begal', 1), dari: at(2.1, 2.9, 1.75), ke: at(2.3, 2.6, 1.7), lihat: at(7.6, -.9, 1.1), fov: [48, 44], pudar: .5, rasa: rasa(...l.map((o) => [o, 'kecut', 1, null])) }];
  }
  return { jambret, begal };
}
