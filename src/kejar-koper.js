import * as THREE from 'three';
import { rp } from './data.js';
import { EFEK } from './asal.js';
import { buatJek } from './pembuka.js';
import { koperBerdiri } from './panggung.js';
import { KEJAR, dialogJek } from './pembuka-data.js';
import { pose } from './people.js';

const halus = (x, a, b) => THREE.MathUtils.smoothstep(x, a, b), PI = Math.PI;
/** Tiba di terminal, lalu mengejar Bang Jek yang membawa koper. Tidak bisa kalah: kalau tertinggal, dia menunggu. */
export function buatKejarKoper({ scene, gltf, props, hero, ramai, celetuk }) {
  const jek = buatJek(gltf), koper = koperBerdiri(props); let aktif = null, i = 0, orang = [], sudah = new Set(), diam = 0, tunggu = 0, kata = 0; jek.object.visible = koper.visible = false; scene.add(jek.object, koper);
  const [X, Z, H] = KEJAR.turun, jarak = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const seret = () => { const s = Math.sin(jek.heading), c = Math.cos(jek.heading); koper.position.set(jek.position.x - s * .5 - c * .24, 0, jek.position.z - c * .5 + s * .24); koper.rotation.set(-.38, jek.heading, 0, 'YXZ'); pose(jek, 'tarik'); };
  function masuk() {
    aktif = 'tiba'; i = 0; diam = tunggu = kata = 0; sudah = new Set(); hero.state = 'free'; hero.speed = 0; hero.position.set(X, 0, Z); hero.heading = H; koper.visible = jek.object.visible = true; koper.position.set(X - .42, 0, Z + .05); koper.rotation.set(0, H, 0);
    jek.state = 'free'; jek.position.set(...KEJAR.jek.flatMap((v, k) => (k ? [0, v] : [v]))); jek.heading = -2.4; orang = KEJAR.ramai.map(([rupa, x, z, h]) => ({ diam: true, tetap: true, gaya: 8, x, z, h, rupa, skala: 1, fase: 0 })); ramai.orang.push(...orang);
  }
  function bubar() { aktif = null; jek.object.visible = koper.visible = false; for (const o of orang) { const k = ramai.orang.indexOf(o); if (k >= 0) ramai.orang.splice(k, 1); } orang = []; }
  /** Kamera dan gerak untuk dua adegan terakhir video. */
  function sutradara(camera, id, t, dt) {
    const p = hero.position;
    if (id === 'injak') { // dari sepatu, naik ke wajah, lalu berputar memperlihatkan terminalnya
      const naik = halus(t, 1.5, 3.4), putar = halus(t, 3.2, 8) * 3.5, a = H + .55 + putar, r = 1.35 + 1.5 * halus(t, 3, 5.5); camera.position.set(p.x + Math.sin(a) * r, .16 + 1.42 * naik + .5 * halus(t, 5, 8), p.z + Math.cos(a) * r); camera.lookAt(p.x, .1 + 1.32 * naik, p.z);
    } else { const k = halus(t, 0, 5); camera.position.set(p.x - 1.5 + .5 * k, 1.75, p.z - 2.5 - .4 * k); camera.lookAt(p.x + .4 + 1.4 * k, 1.25, p.z + 1.2 + k); }
    if (id === 'jek') { const ambil = t > 1.5; if (!ambil) menuju(X - .1, Z + .62, .95, dt); else menuju(...KEJAR.jalur[0], t < 2 ? .4 : 1.05, dt); if (ambil) seret(); if (t < .1) jek.express('happy'); if (t > 2.4) hero.express('surprised', 2); }
    else jek.update(dt);
  }
  function menuju(x, z, laju, dt) { const a = x - jek.position.x, b = z - jek.position.z, l = Math.hypot(a, b); if (l > .15) jek.move(a / l * laju, b / l * laju, laju > 1.1); else jek.move(0, 0); jek.update(dt); return l; }
  return {
    jek, koper, masuk, bubar, sutradara, get aktif() { return aktif; },
    kejar() { aktif = 'kejar'; i = 0; jek.express('happy'); if (jarak(jek.position, hero.position) < 1.5) jek.position.set(KEJAR.jalur[0][0], 0, KEJAR.jalur[0][1]); },
    get sasaran() { return aktif === 'sampai' ? ['Bang Jek', jek.position, 1.95] : ['Kopermu', koper.position, 1.35]; },
    /** Satu langkah pengejaran. */
    update(dt) {
      const d = jarak(jek.position, hero.position), [pelan, dekat, jauh] = KEJAR.laju;
      if (aktif === 'kejar') {
        const berhenti = d > jauh; tunggu = berhenti ? tunggu + dt : 0; const [x, z] = KEJAR.jalur[i], l = menuju(x, z, berhenti ? 0 : d < dekat ? 1.15 * pelan + .12 : pelan, dt);
        if (berhenti) { const a = Math.atan2(hero.position.x - jek.position.x, hero.position.z - jek.position.z); jek.heading += Math.atan2(Math.sin(a - jek.heading), Math.cos(a - jek.heading)) * Math.min(1, dt * 4); if (tunggu > .8 && kata <= 0) { celetuk('jek', KEJAR.tunggu[diam++ % KEJAR.tunggu.length]); jek.wave(); kata = 6; } }
        if (l < .5 && ++i >= KEJAR.jalur.length) { aktif = 'sampai'; koper.rotation.set(0, PI, 0); koper.position.set(jek.position.x - .55, 0, jek.position.z); } else seret();
      } else if (aktif === 'sampai') { jek.move(0, 0); const a = Math.atan2(hero.position.x - jek.position.x, hero.position.z - jek.position.z); jek.heading += Math.atan2(Math.sin(a - jek.heading), Math.cos(a - jek.heading)) * Math.min(1, dt * 4); jek.update(dt); }
      kata -= dt; KEJAR.ramai.forEach(([, x, z, , k], n) => { if (k && kata <= 0 && !sudah.has(n) && Math.hypot(x - hero.position.x, z - hero.position.z) < 3.2) { sudah.add(n); kata = 4; celetuk('warga', k); } });
      return aktif === 'sampai' && d < 2;
    },
    dialog: (terima) => dialogJek(rp, EFEK.jek.bayar, terima),
  };
}
