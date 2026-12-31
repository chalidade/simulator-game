import * as THREE from 'three';
import { aset } from './aset-adegan.js';
import { isiKantor } from './isi-ruang.js';
import { bahanFoto, FONT, makeCanvas, texture } from './bahan.js';
import { Motor } from './motor.js';
import { condongkan, genggam, pegangPipih, pose, raih } from './people.js';

// Adegan jenjang karier ojek (lihat jenjang.js): motor pertama, Driver Andalan, penumpang pertama di mobil, tawaran Mbak Sinta, dan jadi juragan.
const { sin, PI, max, min } = Math, V = (x, y, z) => new THREE.Vector3(x, y, z), halus = (a, b, t) => { const k = max(0, min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };

export function buatJenjang({ L, T, salin, letak, duduk, ruang, taruh, kotak, cat, kursi, bawah, ke, belokKe, hero, props, orang, jalanan, naikkan, milikKu, tamu, potongan }) {
  const rasa = (...l) => () => l.filter(([o]) => o), diam = (l, dt) => { for (const o of l) if (o) { o.move(0, 0); o.update(dt); } };
  /** Kendaraan di panggung `s`. dipakai: standarnya sudah diangkat. */
  const kendaraan = (s, rupa, x, z, h, dipakai = false) => { L().motor = true; const m = new Motor(props, rupa); s.add(m.object); m.object.visible = true; m.taruh(x, z, h); m.pakai(dipakai); m.y = 0; m.object.position.y = 0; return m; };
  const punyaku = () => (milikKu?.motor?.data ? [...milikKu.motor.ingin] : ['motor-matic', '#3c5878']);
  const kunci = () => { const g = new THREE.Group(), besi = cat('#c9a23a', { metalness: .7, roughness: .3 }); kotak(g, .018, .06, .004, besi, 0, 0, 0); kotak(g, .035, .03, .012, cat('#15171c'), 0, .04, 0); kotak(g, .024, .036, .004, cat('#c8332b'), .01, .082, 0); return g; };
  const amplop = () => { const g = new THREE.Group(); taruh(g, new THREE.BoxGeometry(.11, .22, .012), cat('#c9a06a'), 0, 0, 0); return g; };
  const lembar = () => { const g = new THREE.Group(); ['#6fa3c8', '#c98a8a', '#7fb08a'].forEach((w, i) => { taruh(g, new THREE.PlaneGeometry(.075, .16), cat(w, { side: THREE.DoubleSide }), i * .014 - .014, 0, i * .002).rotation.z = (1 - i) * .12; }); return g; };
  const ponsel = (gambar) => { const g = new THREE.Group(); kotak(g, .078, .16, .009, cat('#15171c', { roughness: .3 }), 0, 0, 0); const [c, x] = makeCanvas(256, 540); gambar(x, 256, 540); const m = texture(c); m.needsUpdate = true; const l = new THREE.Mesh(new THREE.PlaneGeometry(.07, .147), new THREE.MeshBasicMaterial({ map: m })); l.position.z = .0055; g.add(l); return g; };
  const papanNama = (g, isi, bawahnya, warna, x, y, z, l = 2.2, t = .5) => { const [c, q] = makeCanvas(880, 200); q.fillStyle = warna; q.fillRect(0, 0, 880, 200); q.fillStyle = '#fff'; q.textAlign = 'center'; q.font = `96px ${FONT}`; q.fillText(isi, 440, 112); q.font = `38px ${FONT}`; q.fillText(bawahnya, 440, 168); const m = texture(c); m.needsUpdate = true; const p = new THREE.Mesh(new THREE.PlaneGeometry(l, t), new THREE.MeshStandardMaterial({ map: m, roughness: .5 })); p.position.set(x, y, z); g.add(p); };
  /** Tangan kanan `o` mengulurkan `benda`, sejauh u. */
  function sodor(o, benda, u, y = 1.08) { if (benda.parent !== o.object) o.object.add(benda); raih(o, 'Right', [-.06, y, .2 + .2 * u], [-.8, -.8, -.2]); genggam(o, 'Right', [.1, .1, 1], [.9, -.2, 0], [.5, .7, .5, .1]); pegangPipih(o, 'Right', benda, .02, .1); }
  /** Tangan kanan terbuka, siap menerima. */
  function terima(o, u, y = 1.03) { if (u <= 0) return; raih(o, 'Right', [-.04, y, .12 + .22 * u], [-.8, -.8, -.2]); genggam(o, 'Right', [.3, .05, 1], [.2, 1, 0], [.25, .3, .2, .2]); }
  /** Berdiri berhadapan. */
  const berdua = (a, b, d = .42, z = 0) => { if (a) letak(a, -d, z, PI / 2); if (b) letak(b, d, z, -PI / 2); };

  function motorSendiri() {
    const [s] = jalanan(16.5, 'pangkalan'), p = salin(hero, s), y = orang('yanto', s), m = kendaraan(s, punyaku(), 0, 0, PI / 2); letak(p, -2.6, 1.0, PI / 2); if (y) letak(y, 1.35, -1.3, -PI * .3); let t = 0, naik = 0;
    L().gerak = (dt) => {
      t += dt; if (y) { y.move(0, 0); belokKe(y, Math.atan2((naik ? m.x : p.position.x) - 1.35, (naik ? m.z : p.position.z) + 1.3), dt); y.update(dt); }
      if (potongan() < 2) { condongkan(p, 0); if (ke(p, -.3, .66, dt, .62) < .14) belokKe(p, PI, dt); p.update(dt); return; }
      if (!naik) { naik = t; m.taruh(-2.4, .5, PI / 2); m.pakai(true); naikkan(p, m, s); } m.v = min(3, (t - naik) * 1.1); m.x += m.v * dt; m.gambar(dt); m.dudukkan(p); p.update(dt);
    };
    L().pasca = () => { if (t > 3.6 && !naik) { condongkan(p, .2); raih(p, 'Right', [-.12 + sin(t * 2) * .12, .9, .42], [-1, -.4, -.2]); genggam(p, 'Right', [0, -.25, 1], [0, -1, .1], [.1, .12, .1, .1]); } if (y && naik) { raih(y, 'Right', [-.44 + sin(t * 8) * .07, 1.62, .2], [-1, -.6, 0]); genggam(y, 'Right', [sin(t * 8) * .3, 1, .1], [0, 0, 1], [.08, .1, .08, .08]); } };
    return [
      { lama: 3.6, teks: T('karier-motor', 0), hitam: .5, dari: [2.3, 1.65, 3.3], ke: [2.0, 1.55, 3.0], lihat: [-.05, .85, -.1], fov: [50, 47], ulang: true, rasa: rasa([p, 'senang', .8, null], [y, 'senyum', .9, p]) },
      { lama: 3.4, teks: T('karier-motor', 1), dari: [-1.2, 1.62, -1.25], ke: [-1.05, 1.55, -1.1], lihat: [-.2, 1.2, .4], fov: [48, 43], rasa: rasa([p, 'haru', 1, null]) },
      { lama: 3.4, teks: T('karier-motor', 2), dari: [-3.4, 1.65, 1.9], ke: [-3.0, 1.6, 1.8], lihat: [1.5, 1.0, -.55], fov: [48, 44], pudar: .7, rasa: rasa([p, 'senang', 1, null], [y, 'senang', 1, null]) },
    ];
  }

  function andalan() {
    const [s] = jalanan(15, 'pangkalan'), p = salin(hero, s), y = orang('yanto', s), l = tamu(2, s), d = [y, ...l].filter(Boolean); kendaraan(s, ['motor-matic', '#c8473a'], 1.7, -1.7, PI * .2); kendaraan(s, ['motor-trail', '#3f7f86'], -1.8, -1.8, -PI * .15);
    const hp = ponsel((x, w) => { x.fillStyle = '#fff7e6'; x.fillRect(0, 0, w, 540); x.fillStyle = '#c85f08'; x.fillRect(0, 0, w, 110); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = `40px ${FONT}`; x.fillText('OJOL', w / 2, 72); x.fillStyle = '#ffb400'; x.font = '150px sans-serif'; x.fillText('★', w / 2, 270); x.fillStyle = '#1b1b2a'; x.font = `44px ${FONT}`; x.fillText('DRIVER', w / 2, 350); x.fillText('ANDALAN', w / 2, 400); x.font = '36px sans-serif'; x.fillStyle = '#ffb400'; x.fillText('★★★★★', w / 2, 465); });
    berdua(p, y, .5); l.forEach((o, i) => letak(o, i ? -.2 : .75, i ? -1.15 : -1.05, i ? .1 : -.5)); p.object.add(hp); let t = 0; const depanLayar = (j) => { hp.updateWorldMatrix(true, false); return s.worldToLocal(hp.localToWorld(V(0, 0, j))).toArray(); };
    L().gerak = (dt) => { t += dt; diam([p, ...d], dt); if (t > 3.4 && t - dt <= 3.4) y?.talk(1.8); };
    L().pasca = () => { pose(p, 'ponsel'); if (potongan()) pegangPipih(p, 'Right', hp, .02, .06); else pegangPipih(p, 'Right', hp, .08, .12); if (t > 6.2) { const k = halus(6.2, 7, t); if (y) pose(y, 'ulur', k); l.forEach((o, i) => { const j = (.035 + .06 * max(0, sin(t * 13 + i))) * k + .2 * (1 - k); for (const [sisi, a] of [['Right', -1], ['Left', 1]]) { raih(o, sisi, [a * j, 1.12, .3], [a, -.8, -.3]); genggam(o, sisi, [0, .75, .65], [-a, 0, 0], [.06, .06, .06, .05]); } }); } };
    return [
      { lama: 3.2, teks: T('karier-andalan', 0), hitam: .5, dari: () => depanLayar(.34), lihat: () => depanLayar(0), fov: [44, 34], rasa: rasa([p, 'kaget', .6, null]) },
      { lama: 3, teks: T('karier-andalan', 1), dari: [-1.1, 1.65, 1.1], ke: [-.95, 1.6, .95], lihat: [.5, 1.35, -.1], fov: [46, 42], rasa: rasa([y, 'senang', 1, p]) },
      { lama: 3.4, teks: T('karier-andalan', 2), dari: [.9, 1.7, 2.7], ke: [.7, 1.6, 2.3], lihat: [0, 1.1, -.4], fov: [48, 44], pudar: .6, ulang: true, rasa: rasa([p, 'senang', 1, null], ...d.map((o) => [o, 'senang', .9, p])) },
    ];
  }

  function mobil() {
    const [s] = jalanan(11), p = salin(hero, s), n = orang(['wati', 'sinta', 'slamet'], s), m = kendaraan(s, milikKu?.mobil?.data ? [...milikKu.mobil.ingin] : ['mobil-keluarga', '#4a4f57'], 0, -1.1, PI / 2), k = kendaraan(s, ['motor-matic', '#c8473a'], -3.9, -2.4, PI * .35); void k; letak(p, .55, .35, PI); if (n) letak(n, -2.7, 1.1, PI / 2); let t = 0;
    L().gerak = (dt) => { t += dt; if (t < 3.6) { p.move(0, 0); belokKe(p, PI, dt); } else if (ke(p, .75, .42, dt, .5) < .16) belokKe(p, -PI * .45, dt); p.update(dt); if (n) { if (t > 2.4 && ke(n, -.35, .55, dt, .62) < .15) belokKe(n, PI * .55, dt); else if (t <= 2.4) n.move(0, 0); n.update(dt); } if (potongan() > 1) { p.object.visible = false; if (n) n.object.visible = false; m.v = min(5, m.v + dt * 2); m.x += m.v * dt; m.gambar(dt); } };
    L().pasca = () => { if (t < 3.4) { raih(p, 'Right', [-.1, 1.12, .36], [-1, -.5, -.2]); genggam(p, 'Right', [0, 0, 1], [0, -1, .2], [.1, .1, .1, .1]); } };
    return [
      { lama: 3.4, teks: T('karier-mobil', 0), hitam: .5, dari: [2.7, 1.75, 2.7], ke: [2.3, 1.65, 2.4], lihat: [-.1, .95, -.6], fov: [52, 47], ulang: true, rasa: rasa([p, 'senyum', 1, null]) },
      { lama: 3.6, teks: T('karier-mobil', 1), dari: [.9, 1.65, 2.5], ke: [.6, 1.6, 2.2], lihat: [.1, 1.2, .2], fov: [46, 42], rasa: rasa([p, 'senyum', 1, n], [n, 'senang', 1, p]) },
      { lama: 3.2, teks: T('karier-mobil', 2), dari: [-3.0, 1.5, 1.6], ke: [-3.2, 1.45, 1.8], lihat: [.6, .9, -1.2], fov: [52, 50], pudar: .7 },
    ];
  }

  function simpang() {
    const [s, g] = jalanan(16.8, 'halte'), p = salin(hero, s), n = orang('sinta', s); void g; duduk(p, -.35, -.78, .3); if (n) duduk(n, .35, -.78, -.3);      // bangku haltenya sendiri
    const map = new THREE.Group(); taruh(map, new THREE.BoxGeometry(.21, .29, .012), cat('#2f6fb3'), 0, 0, 0); taruh(map, new THREE.PlaneGeometry(.17, .25), cat('#fbfaf4'), 0, 0, .008); for (let i = 0; i < 7; i++) taruh(map, new THREE.PlaneGeometry(i ? .13 : .08, i ? .005 : .014), cat(i ? '#5a6470' : '#a8283a'), 0, .09 - i * .026, .009); n?.object.add(map); let t = 0;
    L().gerak = (dt) => { t += dt; p.update(dt); n?.update(dt); if (n && (t > .6 && t - dt <= .6 || t > 3.8 && t - dt <= 3.8)) n.talk(2.2); };
    L().pasca = () => { if (n) sodor(n, map, .1 + .5 * halus(3.4, 4.4, t), 1.0); };
    return [
      { lama: 3.4, teks: T('karier-simpang', 0), hitam: .5, dari: [.4, 1.3, 2.3], ke: [.3, 1.25, 1.9], lihat: [0, .95, -.9], fov: [48, 43], ulang: true, rasa: rasa([p, 'biasa', 1, n], [n, 'senyum', 1, p]) },
      { lama: 3.2, teks: T('karier-simpang', 1), dari: [-.55, 1.42, .65], ke: [-.45, 1.38, .5], lihat: [.3, 1.02, -.8], fov: [46, 42], rasa: rasa([n, 'senyum', 1, p]) },
      { lama: 3, teks: T('karier-simpang', 2), wajah: [p, [.34, .02, 1.05], [.24, .02, .85]], rasa: rasa([p, 'cemas', .5, null]) },
    ];
  }

  function kantor() {
    const [s, g] = ruang(4.4, 3.8, '#e3e6de', '#b0ab9f', 1, 'kantor'), p = salin(hero, s), n = orang('sinta', s); L().jam = 9; isiKantor(g, 4.4, 3.8, { tanpa: 'foto arsip jam', jam: 9 }); for (const y of [.35, .95, 1.55]) { kotak(g, 1.7, .04, .42, bahanFoto('wood', '#a87a4a'), -1.2, y, -1.6); for (let i = 0; i < 4; i++) kotak(g, .28 + (i % 2) * .06, .22 + (i * 3 % 3) * .05, .3, cat(['#b98a55', '#c49a68', '#a97c4b'][i % 3]), -1.8 + i * .4, y + .15, -1.6); } for (const x of [-2.02, -.38]) kotak(g, .05, 1.8, .42, bahanFoto('wood', '#8f6840'), x, .9, -1.6);
    papanNama(g, 'ANTAR SAMPAI', 'barang diantar sampai depan pintu', '#b3568a', -1.15, 2.2, -1.88, 1.9, .43); if (!aset(g, 'kantor.meja', .95, 0, -.5, PI)) { kotak(g, 1.3, .05, .65, bahanFoto('wood', '#a87a4a'), .95, .74, -.5); for (const [x, z] of [[.38, -.75], [1.52, -.75], [.38, -.25], [1.52, -.25]]) kotak(g, .05, .74, .05, cat('#4a4f57'), x, .37, z); const l = kotak(g, .34, .22, .012, cat('#23262d'), 1.1, .88, -.36); l.rotation.x = .2; kotak(g, .34, .012, .22, cat('#3a3f45'), 1.1, .775, -.5); }
    letak(p, -1.3, .9, PI * .6); if (n) letak(n, .1, .55, -PI * .55); let t = 0, duduknya = false;
    L().gerak = (dt) => { t += dt; if (potongan() && !duduknya) { duduknya = true; duduk(p, .95, -1.0, 0); kursi(g, ...bawah(p)); if (n) letak(n, -.05, -.55, PI * .6); } if (duduknya) { p.update(dt); n?.move(0, 0); n?.update(dt); return; } if (t < 3.2) { if (ke(p, -.65, .45, dt, .5) < .14) belokKe(p, PI * .5, dt); } else { p.move(0, 0); belokKe(p, PI * .62, dt); } p.update(dt); if (n) { n.move(0, 0); if (t > 3.2) belokKe(n, PI * .75, dt); n.update(dt); if (t > .8 && t - dt <= .8) n.talk(1.6); } };
    L().pasca = () => { if (duduknya) { for (const [sisi, a] of [['Right', -1], ['Left', 1]]) { raih(p, sisi, [.15 + a * .1, .83, .46 + sin(t * 9 + a) * .012], [a, -.8, -.3]); genggam(p, sisi, [0, -.25, 1], [0, -1, 0], [.4, .4, .4, .2]); } if (n) pose(n, 'ulur', halus(3.6, 4.4, t)); } };
    return [
      { lama: 3.2, teks: T('karier-kantor', 0), hitam: .5, dari: [1.7, 1.75, 1.6], ke: [1.4, 1.65, 1.4], lihat: [-.7, 1.2, -.5], fov: [58, 53], ulang: true, rasa: rasa([p, 'senyum', 1, n], [n, 'senyum', 1, p]) },
      { lama: 3.4, teks: T('karier-kantor', 1), dari: [.2, 1.6, 1.6], ke: [.25, 1.52, 1.35], lihat: [.62, 1.05, -.8], fov: [52, 47], pudar: .7, rasa: rasa([p, 'senang', 1, V(1.1, .9, -.4)], [n, 'senyum', 1, p]) },
    ];
  }

  function modal() {
    const [s] = jalanan(16.8, 'halte'), p = salin(hero, s), n = orang('sinta', s), a = amplop(); berdua(p, n, .42); let t = 0, pindah = 3;
    L().gerak = (dt) => { t += dt; diam([p, n], dt); if (n && t > .4 && t - dt <= .4) n.talk(1.6); };
    L().pasca = () => { if (n && t < pindah) { sodor(n, a, halus(.8, 1.9, t)); terima(p, halus(1.4, 2.5, t)); } else { sodor(p, a, 1 - .8 * halus(pindah, pindah + 1, t), 1.05); if (t > 4.6 && n) pose(n, 'dada', halus(4.6, 5.3, t)); } };
    return [
      { lama: 3.4, teks: T('karier-modal', 0), hitam: .4, dari: [.25, 1.6, 1.8], ke: [.15, 1.55, 1.6], lihat: [0, 1.3, 0], fov: [50, 46], ulang: true, rasa: rasa([p, 'haru', .7, n], [n, 'senyum', 1, p]) },
      { lama: 3.2, teks: T('karier-modal', 1), wajah: [p, [.36, .02, 1.1], [.24, .02, .88]], pudar: .7, rasa: rasa([p, 'haru', 1, null]) },
    ];
  }

  function juragan() {
    const [s] = jalanan(8, 'pangkalan'), p = salin(hero, s), r = orang('raka', s), l = [orang(['udin', 'gino'], s), orang(['cepat', 'heru'], s)].filter(Boolean), K = [['motor-matic', '#c8473a'], ['motor-matic', '#e9e7e0'], ['motor-trail', '#3f7f86']], k = kunci(); K.forEach((q, i) => kendaraan(s, q, 1.5 + i * 1.05, -1.5, 0)); berdua(p, r, .42); l.forEach((o, i) => letak(o, 1.35 + i * .7, .2 - i * .35, -PI / 2)); let t = 0;
    L().gerak = (dt) => { t += dt; diam([p, r, ...l], dt); };
    L().pasca = () => { if (t < 5.2) { sodor(p, k, halus(3.4, 4.4, t)); terima(r ?? p, r ? halus(4, 4.9, t) : 0); } else if (r) { sodor(r, k, 1 - .8 * halus(5.2, 6.2, t), 1.05); } };
    return [
      { lama: 3.4, teks: T('karier-juragan', 0), hitam: .5, dari: [-1.6, 1.8, 2.5], ke: [-1.2, 1.7, 2.2], lihat: [1.3, .85, -.6], fov: [54, 50], ulang: true, rasa: rasa([p, 'senyum', 1, r]) },
      { lama: 3, teks: T('karier-juragan', 1), dari: [.2, 1.6, 1.55], ke: [.12, 1.52, 1.3], lihat: [0, 1.26, 0], fov: [48, 43], rasa: rasa([p, 'senyum', 1, r], [r, 'haru', .8, p]) },
      { lama: 3.2, teks: T('karier-juragan', 2), wajah: [r ?? p, [-.36, .02, 1.1], [-.26, .02, .9]], pudar: .7, rasa: rasa([r, 'haru', 1, p]) },
    ];
  }

  function bebas() {
    const [s] = jalanan(20.5, 'pangkalan'), p = salin(hero, s), r = orang('raka', s), u = lembar(); if (!r) return []; berdua(p, r, .4); let t = 0;
    L().gerak = (dt) => { t += dt; diam([p, r], dt); };
    L().pasca = () => { const k = halus(1.3, 2.4, t); sodor(r, u, .8 - .7 * k, 1.05 - .05 * k); if (t < 5) { raih(p, 'Right', [.02, 1.12, .2 + .26 * halus(.5, 1.5, t)], [-.8, -.7, -.2]); genggam(p, 'Right', [.1, .6, .8], [0, 0, 1], [.08, .08, .08, .05]); } };
    return [
      { lama: 3.4, teks: T('karier-bebas', 0), hitam: .4, dari: [-.35, 1.6, 1.75], ke: [-.25, 1.55, 1.55], lihat: [.05, 1.32, 0], fov: [50, 46], ulang: true, rasa: rasa([p, 'senyum', 1, r], [r, 'kaget', .5, p]) },
      { lama: 3, teks: T('karier-bebas', 1), wajah: [r, [-.36, .02, 1.05], [-.24, .02, .85]], pudar: .7, rasa: rasa([r, 'haru', 1, p]) },
    ];
  }

  function tagih() {
    const [s] = jalanan(20.5, 'pangkalan'), p = salin(hero, s), r = orang('raka', s), u = lembar(), m = kendaraan(s, ['motor-matic', '#c8473a'], 1.6, -1.1, -PI * .4); void m; if (!r) return []; berdua(p, r, .42); let t = 0;
    L().gerak = (dt) => { t += dt; p.move(0, 0); p.update(dt); if (t > 3.8) ke(r, 2.6, 1.6, dt, .42); else r.move(0, 0); r.update(dt); };
    L().pasca = () => { if (t < 2.7) { sodor(r, u, halus(.6, 1.9, t)); terima(p, halus(1.1, 2.2, t)); } else sodor(p, u, 1 - .8 * halus(2.7, 3.6, t), 1.05); condongkan(r, .12 * halus(2.4, 3.2, t)); };
    return [
      { lama: 3.4, teks: T('karier-tagih', 0), hitam: .4, dari: [.3, 1.6, 1.75], ke: [.2, 1.55, 1.55], lihat: [0, 1.32, 0], fov: [50, 46], ulang: true, rasa: rasa([p, 'biasa', 1, r], [r, 'tahan', 1, null]) },
      { lama: 3.2, teks: T('karier-tagih', 1), dari: [-1.35, 1.7, -1.0], ke: [-1.45, 1.72, -1.05], lihat: [1.1, 1.1, .8], fov: [46, 48], pudar: .8, rasa: rasa([p, 'cemas', .8, r], [r, 'sedih', 1, null]) },
    ];
  }
  return { motorSendiri, andalan, mobil, simpang, kantor, modal, juragan, bebas, tagih };
}
