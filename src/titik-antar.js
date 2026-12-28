import * as THREE from 'three';
import { jalanDi, tinggi } from './peta.js';

// Penanda tempat berhenti di jalan: lingkaran di aspal, tiang cahaya yang kelihatan dari jauh, dan panah.
// Kuning untuk menjemput, biru untuk menurunkan, hijau kalau sudah boleh berhenti di situ.
export const WARNA_TITIK = { jemput: '#ffc914', turun: '#38b6ff', pulang: '#ffffff', siap: '#3ddc84' };

/** Titik di badan jalan yang paling dekat dari alamatnya, supaya motor tidak perlu naik trotoar. Alamat yang jauh dari jalan dipakai apa adanya. */
export function titikHenti([x, z]) {
  let t = null, d = 4.4; const dalam = (a, b) => [[1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]].every(([c, e]) => jalanDi(a + c, b + e));
  for (let r = 0; r <= 4.2 && !t; r += .3) for (let i = 0; i < 24; i++) { const a = x + Math.cos(i * Math.PI / 12) * r, b = z + Math.sin(i * Math.PI / 12) * r; if (r < d && dalam(a, b)) { t = [a, b]; d = r; break; } } return t ?? [x, z];
}

const pudar = (gelap) => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g = c.getContext('2d'), l = g.createLinearGradient(0, 64, 0, 0); l.addColorStop(0, `rgba(255,255,255,${gelap})`); l.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = l; g.fillRect(0, 0, 4, 64); return new THREE.CanvasTexture(c); };
export function buatTitikAntar(scene) {
  const grup = new THREE.Group(), warna = new THREE.Color(), bahan = [], buat = (g, o) => { const m = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide, ...o }), q = new THREE.Mesh(g, m); q.renderOrder = 3; bahan.push(m); grup.add(q); return q; };
  const datar = (g) => g.rotateX(-Math.PI / 2), cincin = buat(datar(new THREE.RingGeometry(1.95, 2.25, 48)), { opacity: .95 }), isi = buat(datar(new THREE.CircleGeometry(1.95, 48)), { opacity: .2 }), dinding = buat(new THREE.CylinderGeometry(2.1, 2.1, 1.1, 40, 1, true).translate(0, .55, 0), { map: pudar(.55) }), tiang = buat(new THREE.CylinderGeometry(.5, .5, 26, 16, 1, true).translate(0, 13, 0), { map: pudar(.5) });
  const panah = buat(new THREE.ConeGeometry(.42, .75, 4).rotateX(Math.PI), { opacity: .95 }); isi.position.y = .01; grup.visible = false; scene.add(grup); let t = 0, kini = '';
  return {
    grup,
    /** titik: null atau { di, jenis, siap }. jauh: jarak pemain; tiangnya memudar waktu didekati supaya tidak menutupi layar. */
    update(dt, titik, jauh = 99) {
      grup.visible = !!titik; if (!titik) { kini = ''; return; } t += dt; const k = `${titik.di}`; if (k !== kini) { kini = k; const [x, z] = titikHenti(titik.di); grup.position.set(x, tinggi(x, z) + .03, z); }
      warna.set(WARNA_TITIK[titik.siap ? 'siap' : titik.jenis]); for (const m of bahan) m.color.copy(warna); const d = 1 + Math.sin(t * 3.2) * .05; cincin.scale.set(d, 1, d); dinding.scale.set(d, 1, d); tiang.material.opacity = Math.min(1, Math.max(0, (jauh - 6) / 14)); panah.position.y = 3 + Math.sin(t * 3.2) * .18; panah.rotation.y = t * 1.6;
    },
  };
}
