import * as THREE from 'three';
import { RUMAH } from './adegan-teks.js';
import { muatKarakter } from './karakter-baru.js';
import { buatPanggung } from './panggung.js';
import { genggam, pegangPipih, pose } from './people.js';
import { mainkan, mulaiBatuk, rasakan, sedangBatuk, tatap } from './peran.js';
import { jangkrik, tetes } from './sound.js';
import { ucapkan } from './suara.js';

// Telepon dari kampung, dilihat dari kedua ujungnya: pemain di kamarnya, dan Ibu di meja makan dengan semua yang tidak dia ceritakan.
// Panggungnya sama dengan video pembuka, dimuat waktu teleponnya mulai dan dibuang sesudahnya.
const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), BATUK = '(batuk) (batuk)', MEJA = .754;
const bahan = (color, lain) => new THREE.MeshStandardMaterial({ color, roughness: .6, ...lain });
const benda = (grup, geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; grup.add(m); return m; };

/** Meja makan Ibu malam hari, dengan Ibu dan Sari. */
async function buatRumah({ hero, props, cahayaLangit }) {
  const [ibu, sari] = await Promise.all([muatKarakter('ibu', hero, 'pemeran').catch(() => muatKarakter('mbak-bergo', hero)), muatKarakter('adik', hero)]);
  const scene = new THREE.Scene(), kosong = new THREE.Texture(), T = buatPanggung({ props, orangToga: null, foto: kosong, hanya: 'meja' }).meja; T.grup.visible = true; scene.add(T.grup); scene.background = new THREE.Color('#0e1224'); scene.environment = cahayaLangit; scene.environmentIntensity = .2;
  const sorot = new THREE.SpotLight('#ffd49a', 10, 9, 1.12, .55, 1.5), lampu = new THREE.PointLight('#ffd9a0', .9, 12, 1.6), pantul = new THREE.PointLight('#ffb98a', .16, 3.2, 1.6), tepi = new THREE.DirectionalLight('#9fb8ff', .5);
  sorot.castShadow = true; sorot.shadow.mapSize.set(1024, 1024); sorot.shadow.bias = -.0004; sorot.shadow.normalBias = .02; sorot.shadow.radius = 5; sorot.shadow.camera.near = .15; sorot.position.set(0, 2.2, 0); lampu.position.set(0, 1.95, 0); pantul.position.set(0, .95, 0); tepi.position.set(1.5, 2.2, -3);
  const isi = new THREE.PointLight('#ffdfc0', .3, 1.3, 1.2); isi.position.set(.3, 1.2, .3); scene.add(isi, sorot, sorot.target, lampu, pantul, tepi, new THREE.HemisphereLight('#1c2a55', '#8b8068', .26)); T.kaleng.position.set(-.42, .752, .15); T.tutup(true); T.tercecer.visible = false; T.nama.visible = false;
  // obat setengah-setengah di atas kertasnya, ponsel Ibu, dan ember di bawah atap yang bocor
  const obat = new THREE.Group(), tablet = bahan('#f4f1e6', { roughness: .8 }); benda(obat, new THREE.BoxGeometry(.15, .002, .1), bahan('#dfe6ea', { metalness: .5, roughness: .35 }), 0, 0, 0).rotation.y = .3; for (const [x, z, r] of [[-.035, .01, .2], [-.012, -.014, 2], [.03, .012, 4]]) benda(obat, new THREE.CylinderGeometry(.0085, .0085, .005, 20, 1, false, 0, PI), tablet, x, .005, z).rotation.y = r; obat.position.set(.13, MEJA, -.4); obat.visible = false;
  const telepon = new THREE.Group(); benda(telepon, new THREE.BoxGeometry(.06, .125, .012), bahan('#2a3f6b', { roughness: .4 }), 0, 0, 0); const layar = new THREE.Mesh(new THREE.PlaneGeometry(.045, .07), new THREE.MeshBasicMaterial({ color: '#cfe4ff' })); layar.position.set(0, .018, .0065); telepon.add(layar); telepon.rotation.set(-PI / 2, 0, .4); telepon.position.set(-.26, MEJA + .004, -.33);
  const bocor = new THREE.Group(), ember = benda(bocor, new THREE.CylinderGeometry(.17, .125, .27, 32, 1, true), bahan('#2f6fa8', { side: THREE.DoubleSide, roughness: .45 }), 0, .135, 0), air = benda(bocor, new THREE.CircleGeometry(.155, 32), bahan('#5b7484', { roughness: .05, metalness: .3 }), 0, .17, 0), titik = benda(bocor, new THREE.SphereGeometry(.007, 10, 8), bahan('#dfeaf2', { roughness: .05, emissive: '#5a6a78' }), 0, 2, 0); air.rotation.x = -PI / 2; titik.scale.y = 2.2; ember.castShadow = true; bocor.position.set(-1.4, 0, -.5); bocor.visible = false;
  scene.add(obat, telepon, bocor);
  for (const p of [ibu, sari]) { scene.add(p.object); p.object.visible = true; } sari.object.traverse((m) => { if (m.isSkinnedMesh) m.receiveShadow = false; });
  const duduk = (p, x, z, h) => { p.position.set(x, 0, z); p.heading = h; p.sit({ position: V(x, 0, z), heading: h }); for (let i = 0; i < 160 && p.state !== 'sitting'; i++) p.update(.05); for (let i = 0; i < 6; i++) p.update(.05); };
  duduk(ibu, 0, -.78, 0); duduk(sari, .92, 0, -PI / 2);
  for (const [p, r, ke] of [[ibu, 'tahan', V(-.02, .8, -.1)], [sari, 'cemas', ibu]]) { rasakan(p, r, .7); tatap(p, ke); mainkan(p, 3); }
  let jam = 0, lengan = 0, jatuh = 0, angkat = 0;
  return {
    scene, malam: .45, orang: { ibu, sari }, benda: { obat, telepon, bocor, air }, tulis: V(.02, .93, .05),
    /** Ibu memegang ponselnya: 1 di telinga, 0 di meja. */
    angkat(k) { angkat = k; if (!k) { telepon.removeFromParent(); scene.add(telepon); telepon.rotation.set(-PI / 2, 0, .4); telepon.position.set(-.26, MEJA + .004, -.33); } else if (telepon.parent !== ibu.object) ibu.object.add(telepon); },
    batuk(keras = 1) { mulaiBatuk(ibu, ucapkan('ibu', BATUK, keras) || 1.6); },
    update(dt) {
      jam += dt; for (const p of [ibu, sari]) p.update(dt); const a = Math.sin(jam / .9) * .05; T.lampu.rotation.z = a; sorot.position.x = lampu.position.x = -a; T.laron(jam, 0, 2.05, 0); if (Math.random() < dt * .5) jangkrik();
      if (bocor.visible) { jatuh += dt; const k = jatuh % 1.15, y = 2.9 - 4.9 * k * k; titik.visible = y > .18; titik.position.y = y; if (y <= .18 && !this.kena) tetes(); this.kena = y <= .18; }
    },
    sesudah(dt) {
      lengan += ((sedangBatuk(ibu) ? 1 : 0) - lengan) * Math.min(1, dt * 9); if (lengan > .03) pose(ibu, 'batuk', lengan); if (lengan > .25) genggam(ibu, 'Right', [.55, .8, .1], [.25, .1, -1], [1.25, 1.35, .9, .7], .8);
      if (angkat && lengan < .25) { pose(ibu, 'ponsel'); genggam(ibu, 'Right', [.74, .6, .3], [.1, .42, -.9], [.05, .35, .5, .45], .9); pegangPipih(ibu, 'Right', telepon, .03, .06, -.8); }
    },
    buang() { const milik = new Set(Object.values(props).flat().map((b) => b.geometry)); scene.traverse((o) => { if (!o.geometry || milik.has(o.geometry)) return; o.geometry.dispose(); o.skeleton?.dispose(); for (const m of [o.material].flat()) { if (m.map?.isCanvasTexture || o.isSkinnedMesh) m.map?.dispose(); m.dispose(); } }); sorot.shadow.map?.dispose(); kosong.dispose(); },
  };
}

/**
 * Adegan telepon untuk percakapan malam: putar('rumah-1'), lalu putar('rumah-1-baik') dan seterusnya; nama dipasang di `adegan` dan `sesudah` percakapannya.
 * @param alat { mainkan(daftar), hero, props, cahayaLangit }
 */
export function buatTeleponRumah({ mainkan: putarDaftar, hero, props, cahayaLangit }) {
  let janji = null, R = null, gagal = false;
  const muat = () => { gagal = false; janji ??= buatRumah({ hero, props, cahayaLangit }).then((r) => { R = r; }).catch((e) => { gagal = true; janji = null; console.warn('rumah Ibu:', e); }); return janji; };
  function buang() { const r = R; R = janji = null; r?.buang(); }

  /** Pemain di kamarnya sebelum atau sesudah telepon. */
  const diKos = (teks, lama, rasa, lain) => ({ lama, teks, lagu: .7, cahaya: .62, wajah: [hero, [.34, .02, .95], [.24, .03, .74]], rasa: () => [[hero, rasa, .9, null]], ...lain });
  // sudut kamera di meja: dari balik kursi yang kosong, wajah Ibu, wajah Sari, dan bendanya
  const luas = (teks, lama, lain) => ({ get latar() { return R; }, lama, teks, lagu: .8, dari: [-.55, 1.42, 1.75], ke: [-.42, 1.36, 1.5], lihat: [.12, 1.0, -.35], fov: [40, 37], buka: .008, get fokus() { return R.orang.ibu; }, ...lain });
  // Ibu yang menoleh ke Sari dilihat dari sisi Sari, supaya mukanya tidak tertutup kerudung
  const dekat = (siapa, teks, lama, rasa, lain) => ({ get latar() { return R; }, lama, teks, lagu: .8, get wajah() { return siapa === 'ibu' ? [R.orang.ibu, ...(rasa(R.orang)[0][3] === R.orang.sari ? [[.72, .04, .72], [.64, .03, .6]] : [[.34, .03, .95], [.26, .02, .74]])] : [R.orang.sari, [-.3, .05, .9], [-.24, .04, .76]]; }, rasa: () => rasa(R.orang), ...lain });
  const barang = (teks, lama, lihat, lain) => ({ get latar() { return R; }, lama, teks, lagu: .8, dari: [lihat[0] - .3, lihat[1] + .34, lihat[2] + .5], ke: [lihat[0] - .2, lihat[1] + .28, lihat[2] + .38], lihat, fov: [34, 31], buka: .012, ...lain });

  const NASKAH = {
    1: { buka(T) { return [
      luas(T[0], 6.4, { hitam: .7, rasa: () => [[R.orang.ibu, 'tahan', 1, V(0, .8, -.2)], [R.orang.sari, 'cemas', .8, R.orang.ibu]], saat: [[1, () => R.batuk()], [4.1, () => R.batuk(.7)]] }),
      dekat('sari', T[1], 2.4, ({ ibu, sari }) => [[sari, 'sedih', .8, ibu]]),
      dekat('ibu', T[2], 3, ({ ibu, sari }) => [[ibu, 'tahan', .9, sari]], { hening: 1.1 }),
      dekat('ibu', T[3], 4.6, ({ ibu }) => [[ibu, 'senyum', 1, V(0, 1.25, 1.2)]], { hening: 2, saat: [[2.1, () => rasakan(R.orang.ibu, 'sedih', .9)], [3.5, () => rasakan(R.orang.ibu, 'senyum')]] }),
      luas(T[4], 4, { dari: [1.7, 1.5, 1.1], ke: [1.5, 1.45, .95], lihat: [.1, 1.02, -.5], pudar: .6, mulai: () => R.angkat(1), rasa: () => [[R.orang.ibu, 'haru', .8, null], [R.orang.sari, 'sedih', .7, R.orang.ibu]] }),
    ]; },
    baik: (T) => [
      dekat('sari', T[0], 2.2, ({ ibu, sari }) => [[sari, 'senyum', .8, ibu]], { hitam: .5, mulai: () => R.angkat(0) }),
      dekat('ibu', T[1], 5, ({ ibu, sari }) => [[ibu, 'senyum', .7, sari]], { hening: 1.6, saat: [[1.9, () => { rasakan(R.orang.ibu, 'sedih', .9); tatap(R.orang.ibu, V(-.1, .95, .1)); }]] }),
      diKos(T[2], 6, 'sedih', { pudar: .9, saat: [[2.6, () => rasakan(hero, 'tahan')]] }),
    ],
    jujur: (T) => [
      dekat('sari', T[0], 2.2, ({ ibu, sari }) => [[sari, 'sedih', .8, ibu]], { hitam: .5, mulai: () => R.angkat(0) }),
      dekat('ibu', T[1], 5.4, ({ ibu, sari }) => [[ibu, 'haru', 1, sari]], { hening: 2.2, saat: [[3.6, () => R.batuk(.8)]] }),
      diKos(T[2], 5.4, 'sedih', { pudar: .9, saat: [[1.8, () => rasakan(hero, 'haru', .8)]] }),
    ] },
    7: { buka: (T) => [
      barang(T[0], 4, [.13, .77, -.4], { hitam: .7, mulai: () => { R.benda.obat.visible = true; tatap(R.orang.ibu, R.tulis); } }),
      dekat('sari', T[1], 2.4, ({ ibu, sari }) => [[sari, 'sedih', .8, ibu]]),
      dekat('ibu', T[2], 4.4, ({ ibu, sari }) => [[ibu, 'senyum', .8, sari]], { hening: 1.6, pudar: .5, saat: [[2.6, () => { rasakan(R.orang.ibu, 'tahan'); tatap(R.orang.ibu, R.tulis); }]] }),
    ], tutup: (T) => [
      dekat('sari', T[0], 2.6, ({ ibu, sari }) => [[sari, 'sedih', 1, ibu]], { hitam: .5, mulai: () => { R.benda.obat.visible = true; } }),
      dekat('ibu', T[1], 6, ({ ibu, sari }) => [[ibu, 'haru', 1, sari]], { hening: 1.4, saat: [[3.6, () => { rasakan(R.orang.ibu, 'sedih'); tatap(R.orang.ibu, R.tulis); }]] }),
      luas(T[2], 4.4, { pudar: 1, rasa: () => [[R.orang.ibu, 'tahan', .8, R.tulis], [R.orang.sari, 'sedih', .9, R.tulis]] }),
    ] },
    19: { buka: (T) => [
      barang(T[0], 4.2, [-1.4, .3, -.5], { hitam: .7, dari: [-1.75, 1.3, 1.0], ke: [-1.68, 1.1, .62], mulai: () => { R.benda.bocor.visible = true; } }),
      dekat('ibu', T[1], 4.6, ({ ibu, sari }) => [[ibu, 'jail', .7, sari]], { hening: 1.6, pudar: .5, saat: [[3, () => { rasakan(R.orang.ibu, 'tahan'); tatap(R.orang.ibu, R.tulis); }]] }),
    ],
    penuh: (T) => [
      dekat('ibu', T[0], 5.2, ({ ibu }) => [[ibu, 'haru', 1, V(-.2, .85, .2)]], { hitam: .5, hening: 1.6, mulai: () => { R.benda.bocor.visible = true; } }),
      barang(T[1], 5, [-.42, .86, .15], { pudar: 1, dari: [.1, 1.25, .85], ke: [-.02, 1.17, .7] }),
    ],
    separuh: (T) => [
      dekat('ibu', T[0], 5, ({ ibu, sari }) => [[ibu, 'haru', .9, sari]], { hitam: .5, hening: 1.4, mulai: () => { R.benda.bocor.visible = true; }, saat: [[2.4, () => rasakan(R.orang.ibu, 'senyum')]] }),
      luas(T[1], 4.4, { pudar: 1, rasa: () => [[R.orang.ibu, 'senyum', .7, V(0, .8, -.3)], [R.orang.sari, 'senyum', .7, R.orang.ibu]] }),
    ],
    belum: (T) => [
      dekat('sari', T[0], 2.2, ({ ibu, sari }) => [[sari, 'sedih', .8, ibu]], { hitam: .5, mulai: () => { R.benda.bocor.visible = true; } }),
      dekat('ibu', T[1], 4.6, ({ ibu, sari }) => [[ibu, 'senyum', .8, sari]], { hening: 1.8, saat: [[2.4, () => { rasakan(R.orang.ibu, 'haru'); tatap(R.orang.ibu, null); }]] }),
      barang(T[2], 4.6, [-1.4, .3, -.5], { pudar: 1, mulai: () => { R.benda.air.position.y = .255; R.benda.air.scale.setScalar(1.06); }, dari: [-1.75, 1.3, 1.0], ke: [-1.68, 1.1, .62] }),
    ] },
    25: { buka: (T) => [
      luas(T[0], 5, { hitam: .7, mulai: () => R.angkat(1), rasa: () => [[R.orang.ibu, 'tahan', .8, R.tulis], [R.orang.sari, 'biasa', .6, R.orang.ibu]] }),
      dekat('ibu', T[1], 5.6, ({ ibu }) => [[ibu, 'haru', .9, R.tulis]], { pudar: .5, saat: [[3.2, () => rasakan(R.orang.ibu, 'sedih', .8)]] }),
    ],
    telepon: (T) => [
      dekat('ibu', T[0], 5, ({ ibu, sari }) => [[ibu, 'senyum', 1, sari]], { hitam: .5, mulai: () => R.angkat(0) }),
      luas(T[1], 4, { pudar: 1, rasa: () => [[R.orang.ibu, 'senyum', .9, R.orang.sari], [R.orang.sari, 'senyum', .8, R.orang.ibu]] }),
    ],
    dengar: (T) => [
      dekat('ibu', T[0], 4.6, ({ ibu }) => [[ibu, 'senyum', .8, R.tulis]], { hitam: .5, mulai: () => R.angkat(1) }),
      luas(T[1], 4.8, { pudar: 1, rasa: () => [[R.orang.ibu, 'haru', .7, R.tulis], [R.orang.sari, 'biasa', .7, R.orang.ibu]] }),
    ],
    biar: (T) => [
      dekat('ibu', T[0], 4.6, ({ ibu }) => [[ibu, 'tahan', .9, R.tulis]], { hitam: .5, mulai: () => R.angkat(1), saat: [[2.4, () => rasakan(R.orang.ibu, 'sedih', .9)]] }),
      barang(T[1], 5.2, [-.26, .76, -.33], { pudar: 1, mulai: () => R.angkat(0) }),
    ] },
  };

  return {
    muat,
    async putar(nama) {
      const [, hari, cara = 'buka'] = nama.split('-'), T = RUMAH[hari], N = NASKAH[hari]; if (!T) return; muat();
      if (cara === 'buka') { await putarDaftar([diKos(T.kos, 4, 'sedih', { hitam: .6, pudar: .5, kuat: .7, tunggu: () => !!R || gagal })]); if (!R) return; await putarDaftar(N.buka(T.buka)); return; }
      if (!R) return; await putarDaftar(N[cara](T[cara])); buang();
    },
  };
}
