import * as THREE from 'three';
import { RUANG, titikRuang } from './rumah-data.js';
import { RUMAH } from './rumah.js';
import { pose } from './people.js';

// Adegan pindahan dan tidur di tempat tinggal yang baru. Alatnya sama dengan adegan lompatan waktu di kegiatan.js,
// tapi berlangsung di depan bangunan dan di dalam ruangan yang sebenarnya (ruang-rumah.js).
const { sin, PI } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** Selimut dari dada sampai lewat kaki, mengikuti badan yang terlentang di bawahnya. k: panjang badannya dibanding pemain. */
export function bentukSelimut(l, k = 1) {
  const p = 1.47 * k;
  const g = new THREE.PlaneGeometry(l, p, 48, 64).rotateX(-Math.PI / 2), a = g.attributes.position, halus = THREE.MathUtils.smoothstep;
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i), z = (a.getZ(i) + p / 2) / k, kaki = Math.exp(-(((z - 1.03) / .19) ** 2)), tinggi = .32 - .07 * halus(z, .25, .8) + .06 * kaki;
    const badan = 1 - halus(Math.abs(x), .3, .455), ujung = 1 - halus(z, 1.18, 1.42), lipat = (Math.sin(z * 21 + x * 9) + Math.sin(z * 13 - x * 17)) * .0045;
    a.setY(i, .035 + tinggi * badan * ujung + lipat * (1 - badan * .5) - .04 * halus(Math.abs(x), l / 2 - .05, l / 2));
  }
  g.computeVertexNormals(); return g;
}

/** Tulisan saja, tanpa suara: di luar, di dalam, dan wajahnya. */
export const KATA_PINDAH = {
  2: ['Kamu menarik kopermu ke kos yang baru.', 'Kamarnya terang. Ada meja, ada lemari, dan ada jendela.', 'Malam ini kamu bisa tidur nyenyak.'],
  3: ['Semua barangmu muat dalam satu koper.', 'Ada ruang depan, kamar, dan dapur. Semuanya kamu yang sewa.', 'Besok pagi kamu bisa masak sendiri.'],
  4: ['Haji Mamat sudah menyerahkan kuncinya. Rumah ini sekarang milikmu.', 'Isinya masih kosong. Tapi tidak ada lagi yang bisa mengusirmu.', 'Kamu ingin cepat-cepat menelepon Ibu.'],
};
export function buatPindah({ perabotku, L, salin, letak, lurus, taruh, kotak, cat, isiGrup, hero, scene }) {
  const koper = (g) => { const k = new THREE.Group(); kotak(k, .46, .32, .17, cat('#7a4a2e', { roughness: .6 }), 0, .16, 0); for (const a of [-.13, .13]) kotak(k, .035, .325, .175, cat('#4a2b1a'), a, .16, 0); kotak(k, .13, .025, .03, cat('#2c1a10'), 0, .345, 0); g.add(k); return k; };
  function pindah(id) {
    const l = L(), R = RUANG[id], [dx, dz] = RUMAH[id].di, s = RUMAH[id].hadap, T = KATA_PINDAH[id], p = salin(hero, scene), k = koper(p.object), g = isiGrup(), q = (x, z, y = 0) => { const [a, b] = titikRuang(id, [x, z]); return [a, y, b]; };
    k.position.set(-.42, .04, -.28); k.rotation.y = PI / 2; let tahap = 0, t = 0; l.asal.set(dx, 0, dz);
    // jalan di depan bangunannya: s arah muka bangunan (1 menghadap selatan, -1 utara)
    const luar = { mulai() { letak(p, dx + 3.4, dz + s * .5, -PI / 2); l.gerak = (dt) => { lurus(p, dx + .1, dz + s * .5, dt, .8); }; l.pasca = () => pose(p, 'tarik'); } };
    const [ix, iz] = R.koper, dalam = { mulai() { letak(p, ...q(R.pintu, R.d - .3).filter((_, i) => i !== 1), PI); const [x, , z] = q(ix, iz), [ax, , az] = q(ix + .2, iz - .75); tahap = 0; t = 0;
      l.gerak = (dt) => { if (tahap === 0) { if (lurus(p, x, z, dt, .8) < .05) { tahap = 1; g.add(k); k.position.set(x + .42, .012, z + .1); k.rotation.set(0, PI / 2 + .25, 0); } } else { t += dt; lurus(p, ax, az, dt, .6); if (t > 1.2) p.heading += sin(t * 1.1) * dt * .7; } }; l.pasca = () => { if (tahap === 0) pose(p, 'tarik'); }; } };
    const [px, py, pz] = R.pandang, pusat = q(R.l / 2, R.d / 2);
    return [
      { lama: 3.8, teks: [null, T[0]], ...luar, hitam: .5, pudar: .5, pusat: [dx, 0, dz], cahaya: 1, dari: [dx + 2.4, 1.75, dz + s * 4.2], ke: [dx + 1.4, 1.65, dz + s * 3.8], lihat: [dx + .6, 1.35, dz - s * .6], fov: [54, 50], rasa: () => [[p, 'biasa', .8, null]] },
      { lama: 4.6, teks: [null, T[1]], ...dalam, hitam: .5, pusat, cahaya: 1, dari: q(R.l - px, pz - (id === 2 ? .1 : .2), py), ke: q(R.l - px + .15, pz - .5, py - .1), lihat: q(R.l * .55, R.d * .42, .75), fov: [66, 60], rasa: () => [[p, 'senyum', .6, null]], ulang: true },
      { lama: 3.2, teks: [null, T[2]], pusat, cahaya: 1, wajah: [p, [-.34, .02, 1.1], [-.24, .02, .9]], pudar: .6, rasa: () => [[p, id === 4 ? 'haru' : 'senyum', 1, null]] }];
  }
  /** Tidur di ranjangnya sendiri. */
  function tidur(id) {
    const l = L(), R = RUANG[id], empuk = id === 4 && perabotku().includes('springbed'), [bx, by, bz] = id === 4 && !empuk ? R.kasurLantai : R.ranjang, q = (x, z, y = 0) => { const [a, b] = titikRuang(id, [x, z]); return [a, y, b]; }, [x, , z] = q(bx, bz), g = isiGrup(), p = salin(hero, scene), kain = cat({ 2: '#7f9fb8', 3: '#a8463a', 4: '#76838a' }[id], { roughness: 1 });
    const selimut = taruh(g, bentukSelimut(empuk ? 1.3 : .94), kain, x, by - .01, z + 1.125); letak(p, x, z + .9, 0); p.fall(); for (let i = 0; i < 80; i++) p.update(.05); p.position.y = by + .03; p.object.updateMatrixWorld(true); const h = p.object.getObjectByName('Head').getWorldPosition(V()); p.position.z += z - h.z; p.position.x += x - h.x; let t = 0;
    l.gerak = (dt) => { t += dt; p.update(dt); selimut.scale.y = 1 + sin(t * 1.7) * .03; }; l.pasca = () => pose(p, 'baringSempit'); const pusat = q(R.l / 2, bz + 1.4);
    return [{ lama: 3.6, pusat, cahaya: 1, dari: q(bx + 1.45, bz + 2.0, 1.75), ke: q(bx + 1.2, bz + 1.7, 1.6), lihat: q(bx, bz + .7, by + .1), fov: [52, 48], hitam: .6, rasa: () => [[p, 'tidur', 1, null]] }, { lama: 2.6, pusat, cahaya: 1, dari: q(bx + .75, bz + .65, by + .85), ke: q(bx + .66, bz + .55, by + .78), lihat: q(bx, bz + .05, by + .12), fov: [38, 35], pudar: .6, rasa: () => [[p, 'tidur', 1, null]] }];
  }
  return Object.fromEntries([2, 3, 4].flatMap((id) => [[`pindah-${id}`, () => pindah(id)], [`tidur-${id}`, () => tidur(id)]]));
}
