import * as THREE from 'three';
import { genggam, pegangPipih, raih } from './people.js';
import { lupakan, mainkan, pulihkan, rasakan, tatap } from './peran.js';

// Telepon dari Ibu di dalam percakapan: ponselnya bergetar di tangan, ditempelkan ke telinga, dan kamera menghadap wajah pemain.
// Adegan rumah Ibu yang terpisah ada di telepon-rumah.js.
const { damp } = THREE.MathUtils, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), { sin, cos, min, max } = Math;
const GAGANG = { diam: [-.27, .86, .06], dada: [-.09, 1.2, .3], telinga: [-.135, 1.43, .045] };

/** Apa yang dilakukan sebuah baris pada teleponnya: bergetar, tersambung, ditutup, atau tidak ada. */
export function tandaTelepon(siapa, teks = '') {
  if (siapa === 'layar') return /telepon(nya)? ditutup|menutup telepon/i.test(teks) ? 'tutup' : /ponsel(mu)? bergetar|ibu menelepon/i.test(teks) ? 'getar' : null;
  return siapa === 'ibu' || /^\(ke telepon\)/.test(teks) ? 'sambung' : null;
}
/** Raut pemain selama mendengar Ibu atau menjawabnya. */
export function rautTelepon(siapa, teks = '') {
  if (siapa === 'ibu') return /batuk/.test(teks) ? 'cemas' : /diam lama/.test(teks) ? 'tahan' : /\?/.test(teks) ? 'haru' : 'sedih';
  if (siapa === 'kamu') return /bohong|belum|tidak|enggak|separuh|susah|maaf/i.test(teks) ? 'sedih' : 'senyum';
  return 'tahan';
}

/** @param alat { scene, hero, pandang(dari, arah, jauh): jarak bebas, getar(): bunyi } */
export function buatMenelepon({ scene, hero, pandang, getar }) {
  const badan = new THREE.Group(), kaca = new THREE.MeshBasicMaterial({ color: '#cfe4ff' }), tubuh = new THREE.Mesh(new THREE.BoxGeometry(.072, .15, .009), new THREE.MeshStandardMaterial({ color: '#15171c', roughness: .3 })), layar = new THREE.Mesh(new THREE.PlaneGeometry(.064, .135), kaca);
  tubuh.castShadow = true; layar.position.z = .006; badan.add(tubuh, layar);
  let S = null; const T = V(), U = V(), arah = V();
  function mulai() { if (S) return; S = { t: 0, naik: 0, telinga: 0, sambung: false, tutup: false, rasa: 'cemas', nanti: null, siapa: 'layar', jauh: 1.25, sisi: 1, h: hero.heading, belok: hero.heading }; hero.move(0, 0); hero.object.add(badan); getar?.(); cariSudut(); }
  /** Menghadap ke arah yang paling lapang, supaya kameranya tidak terhalang tembok. */
  function cariSudut() {
    let baik = -1; for (let i = 0; i < 12; i++) { const h = hero.heading + i * Math.PI / 6, d = pandang(T.set(hero.position.x, 1.45, hero.position.z), arah.set(sin(h + .32), 0, cos(h + .32)), 2.4); if (d > baik + .25) { baik = d; S.belok = h; } }
    S.batas = max(.7, baik - .15);
  }
  return {
    get kini() { return !!S; },
    /** Dipanggil untuk tiap baris percakapan. */
    baris(siapa, lama, teks) {
      if (S?.tutup && siapa === 'layar') return void this.selesai();      // teleponnya sudah selesai, ceritanya lanjut
      const a = tandaTelepon(siapa, teks); if (a === 'getar' || a === 'sambung') mulai(); if (!S) return;
      if (a === 'sambung') { S.sambung = true; S.tutup = false; } if (a === 'tutup') { S.tutup = true; S.sambung = false; }
      S.siapa = siapa; S.rasa = a === 'tutup' ? 'sedih' : rautTelepon(siapa, teks); S.nanti = S.rasa === 'senyum' ? [S.t + max(1.4, lama ?? 0), 'tahan'] : null;      // senyumnya cuma untuk didengar Ibu
    },
    selesai() { if (!S) return; S = null; badan.removeFromParent(); lupakan(hero); },
    /** Sebelum hero.update. */
    sebelum() { if (S) pulihkan(hero); },
    /** Sudut kamera: wajahnya, lebih dekat waktu Ibu yang bicara. Mengisi want dan look. */
    kamera(want, look, dt) {
      S.jauh = damp(S.jauh, min(S.batas, S.siapa === 'ibu' ? 1.05 : 1.4), 1.6, dt); const h = S.belok + .32 + sin(S.t * .16) * .05, p = hero.position, y = max(0, p.y);
      look.set(p.x, y + 1.36, p.z); want.set(p.x + sin(h) * S.jauh, y + 1.5, p.z + cos(h) * S.jauh);
    },
    /** Sesudah semua gerak lain. akting: false kalau adegan lain sudah mengatur wajahnya. */
    update(dt, akting = true) {
      if (!S) return; S.t += dt; if (S.nanti && S.t > S.nanti[0]) { S.rasa = S.nanti[1]; S.nanti = null; }
      if (hero.state === 'free') { const d = S.belok - hero.heading; hero.heading += Math.atan2(sin(d), cos(d)) * min(1, dt * 4); }
      S.naik = damp(S.naik, 1, 5, dt); S.telinga = damp(S.telinga, S.sambung && S.t > .7 ? 1 : 0, 6, dt); const s = sin(hero.heading), c = cos(hero.heading), p = hero.position, y = max(0, p.y);
      if (akting) { rasakan(hero, S.rasa, .95); tatap(hero, S.telinga < .5 ? U.set(p.x + s * .5, y + 1.1, p.z + c * .5) : U.set(p.x + s * 2 + c * .5, y + (S.siapa === 'ibu' ? 1.15 : 1.4), p.z + c * 2 - s * .5)); mainkan(hero, dt); }
      const campur = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), kuat = S.telinga, di = campur(campur(GAGANG.diam, GAGANG.dada, S.naik), GAGANG.telinga, kuat); if (!S.sambung && !S.tutup && S.t < 2.4) di[0] += sin(S.t * 90) * .002;
      raih(hero, 'Right', di, campur([-.5, -1, -.35], [-.85, -1, .25], kuat)); genggam(hero, 'Right', campur([.45, .55, .7], [.12, 1, -.12], kuat), campur([.3, .55, -.75], [1, 0, -.1], kuat), [.35, .45, .4, .35], .6); pegangPipih(hero, 'Right', badan, .025, .075);
      kaca.color.set(S.telinga > .6 ? '#1b2028' : S.tutup ? '#5b6b7c' : '#cfe4ff');
    },
  };
}
