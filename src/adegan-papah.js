import * as THREE from 'three';
import { GEDUNG, kursiGedung, titikGedung } from './gedung-data.js';
import { condongkan, genggam, pangku, raih } from './people.js';
import { tinggi } from './peta.js';

// Adegan `papah`: kakek yang tersandung dibantu masuk ke puskesmas. Lengannya di pundak pemain, pemain memegangi pinggangnya,
// mereka naik undakan bersama, lalu dia didudukkan di kursi tunggu. Tempatnya puskesmas yang asli.
const { sin, cos, max, min, abs } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), NAMA = 'puskesmas', KURSI = 8, ALAS = .48;

export function buatPapah({ L, salin, duduk, bawah, hero, warga, scene, diantar }) {
  function memapah() {
    if (!warga.slamet?.clips) return []; const arah = GEDUNG.find((g) => g.nama === NAMA).putar, di = (a, y, v) => { const [x, z] = titikGedung(NAMA, a, v); return [x, y, z]; }, k = salin(warga.slamet, scene), p = salin(hero, scene), masuk = arah + Math.PI, [kx, kz, kh] = kursiGedung(NAMA)[KURSI];
    /** Tinggi pijakan di jarak v dari pintu: halaman, undakan, lalu lantainya. */
    const pijak = (v) => { const [x, z] = titikGedung(NAMA, 0, v); return v > 3.5 ? tinggi(x, z) : ALAS * min(1, (3.5 - v) / .95 + .04); }, HENTI = 7.4; let t = 0, v = 5.6, dudukkan = false; const q = V();
    const tempat = (o, a) => { const [x, y, z] = di(a, 0, v); o.position.set(x, pijak(v), z); o.heading = masuk; }, ke = (o, w) => { o.object.updateMatrixWorld(true); return o.object.worldToLocal(q.copy(w)).toArray(); }, tulang = (o, n) => o.bones[n].getWorldPosition(V());
    const samping = V(cos(masuk), 0, -sin(masuk)), depan = V(sin(masuk), 0, cos(masuk));      // samping: ke kiri mereka
    tempat(k, .2); tempat(p, -.2); L().sembunyi.push(...[warga.slamet.object]); L().pusat = di(0, 0, 0);
    L().gerak = (dt) => {
      t += dt; condongkan(k, 0); condongkan(p, 0);
      if (t < HENTI) { const naik = v < 3.6 && v > 2.4, laju = (naik ? .42 : .6) * (.72 + .28 * abs(sin(t * 3))); v -= laju * dt; for (const [o, a] of [[k, -.21], [p, .21]]) { o.move(sin(masuk) * .5, cos(masuk) * .5); o.update(dt); tempat(o, a); } k.position.y -= .028 * max(0, sin(t * 6)); return; }      // kakeknya pincang
      if (!dudukkan) { dudukkan = true; duduk(k, kx, kz, kh, 0); const [a, b] = bawah(k); k.position.x += kx - a; k.position.z += kz - b; k.position.y += ALAS; const [x, , z] = di(2.05, 0, -2.0); p.position.set(x, ALAS, z); p.heading = Math.atan2(kx - x, kz - z); }
      p.move(0, 0); p.update(dt); k.update(dt);
    };
    L().pasca = () => {
      if (!dudukkan) {
        condongkan(k, .2); condongkan(p, .05); k.object.updateMatrixWorld(true); p.object.updateMatrixWorld(true);
        // pemain di sebelah kanan kakek: lengan kanan kakek lewat belakang leher pemain, tangannya jatuh di pundak kanan pemain dan dipegang di situ
        const pundak = tulang(p, 'RightArm').addScaledVector(depan, .11).add(V(0, .0, 0)); raih(k, 'Right', ke(k, pundak), [.1, .75, -1]); genggam(k, 'Right', [-.5, -.8, .5], [.1, -.3, -1], [.3, .4, .35, .2]);
        const pinggang = tulang(k, 'Hips').addScaledVector(samping, .14).addScaledVector(depan, -.1).add(V(0, .1, 0)); raih(p, 'Left', ke(p, pinggang), [.3, -.6, -1]); genggam(p, 'Left', [.7, -.1, .7], [.2, 0, 1], [.25, .35, .3, .15]);
        const pegang = tulang(k, 'RightHand').addScaledVector(depan, .05).add(V(0, -.05, 0)); raih(p, 'Right', ke(p, pegang), [-.6, -1, .1]); genggam(p, 'Right', [.5, .9, .1], [.2, .1, -1], [.5, .6, .5, .3]);
        raih(k, 'Left', [.2, .74, .16]); genggam(k, 'Left', [-.2, -1, .3], [-.4, 0, -1], [.2, .3, .25, .15]);
      } else {
        for (const s of ['Left', 'Right']) pangku(k, s, .8, .8); condongkan(p, .3); p.object.updateMatrixWorld(true); raih(p, 'Right', ke(p, tulang(k, 'RightArm').add(V(0, .06, 0))), [-.6, -1, 0]); genggam(p, 'Right', [.1, -.2, 1], [0, -1, .1], [.2, .3, .25, .15]);
      }
    };
    L().usai = () => { const [x, , z] = di(1.5, 0, -2.4); hero.position.set(x, ALAS, z); hero.heading = Math.atan2(kx - x, kz - z); diantar(0, [kx, kz, kh], ALAS, { dari: di(1.1, ALAS + 1.6, -3.95), ke: di(2.2, ALAS + 1.5, -1.85) }); };
    const D = (a, y, w) => () => di(a, y, w), kejar = (a, y, w) => () => di(a, y + pijak(v), v + w);
    return [{ luar: true, lama: 3.6, dari: D(2.9, 1.7, 2.7), ke: D(2.6, 1.7, 2.2), lihat: kejar(0, .95, 0), fov: [50, 46], rasa: () => [[k, 'tahan', 1, null], [p, 'cemas', .7, k]] }, { luar: true, lama: 3.8, dari: D(.25, 2.05, -1.6), ke: D(.2, 2, -2), lihat: kejar(0, .95, 0), fov: [48, 46], rasa: () => [[k, 'tahan', 1, p], [p, 'biasa', .7, null]] },
      { luar: true, lama: 2.8, dari: D(.5, ALAS + 1.5, -3.6), ke: D(.7, ALAS + 1.45, -3.45), lihat: D(2.4, ALAS + .95, -1.7), fov: [46, 42], rasa: () => [[k, 'senyum', .8, p], [p, 'senyum', .8, k]] }];
  }
  return { papah: memapah };
}
