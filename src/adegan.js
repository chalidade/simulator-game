import * as THREE from 'three';
import { ORANG } from './data.js';
import { ucapkan, diamkan } from './suara.js';

// Adegan pendek di tengah permainan: kamera film, pita hitam, dan satu kalimat tiap potongan. Selalu bisa dilewati.
const $ = (q) => document.querySelector(q), halus = (k) => k * k * (3 - 2 * k);

/**
 * Satu potongan: { lama, dari, ke, lihat, lihatKe, teks: [siapa, kalimat], mulai(), tiap(t, dt) }.
 * dari, ke, lihat, lihatKe: [x, y, z] atau fungsi yang mengembalikannya.
 */
export function buatAdegan({ camera, pandang }) {
  const kotak = $('#adegan'), tulisan = kotak.querySelector('p'), titik = (p) => (typeof p === 'function' ? p() : p), A = new THREE.Vector3(), B = new THREE.Vector3(), arah = new THREE.Vector3();
  let kini = null;      // { daftar, n, t, lama, selesai }
  function potong() {
    const p = kini.daftar[kini.n]; kini.t = 0; p.mulai?.(); const [siapa, kalimat] = p.teks ?? []; tulisan.hidden = !kalimat;
    if (kalimat) { const b = document.createElement('b'); if (siapa) { b.textContent = ORANG[siapa].nama; b.style.color = '#ffd23f'; } tulisan.replaceChildren(...siapa ? [b] : [], kalimat); }
    const suara = siapa ? ucapkan(siapa, kalimat) : (diamkan(), 0); kini.lama = Math.max(p.lama, suara ? suara + .35 : (kalimat?.length ?? 0) * .05 + .8);
  }
  function tamat() { const { selesai, daftar, n } = kini; for (const p of daftar.slice(n)) p.akhir?.(); kini = null; kotak.hidden = true; document.body.classList.remove('beradegan'); diamkan(); selesai(); }
  $('#adegan button').onclick = () => { if (kini) tamat(); };
  return {
    get di() { return !!kini; },
    /** Tempat yang harus terang, kalau adegannya jauh dari pemain. */
    get pusat() { return kini?.daftar[kini.n]?.pusat ?? null; },
    /** Mainkan, lalu selesai waktu potongan terakhir habis atau pemain melewatinya. */
    putar: (daftar) => new Promise((selesai) => { if (kini) tamat(); kini = { daftar, n: 0, t: 0, lama: 0, selesai }; kotak.hidden = false; document.body.classList.add('beradegan'); potong(); }),
    lewati() { if (kini) tamat(); },
    /** Dipanggil tiap gambar sesudah kamera biasa. */
    update(dt) {
      if (!kini) return false; let p = kini.daftar[kini.n]; kini.t += dt; if (kini.t >= kini.lama) { p.akhir?.(); if (++kini.n >= kini.daftar.length) { tamat(); return false; } potong(); p = kini.daftar[kini.n]; }
      p.tiap?.(kini.t, dt); const k = halus(Math.min(1, kini.t / kini.lama)); A.set(...titik(p.dari)); if (p.ke) A.lerp(B.set(...titik(p.ke)), k); arah.set(...titik(p.lihat)); if (p.lihatKe) arah.lerp(B.set(...titik(p.lihatKe)), k);
      B.copy(A).sub(arah); const d = B.length(); B.normalize(); A.copy(arah).addScaledVector(B, Math.max(.7, Math.min(d, pandang(arah, B, d) - .12))); camera.position.copy(A); camera.lookAt(arah); return true;
    },
  };
}
