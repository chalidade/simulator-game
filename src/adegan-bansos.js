import * as THREE from 'three';
import { isiKos } from './isi-ruang.js';
import { bahanFoto, FONT, makeCanvas, texture } from './bahan.js';
import { Motor } from './motor.js';
import { condongkan, genggam, pegangPipih, raih } from './people.js';
import { beras2kg, kardusBantuan, TRUK, UKURAN } from './truk-bantuan.js';

// Adegan quest `bansos`: truknya, kardusnya, dan siapa yang menerimanya harus benar-benar kelihatan.
const { sin, cos, PI, max, min, floor, abs, atan2 } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), halus = (a, b, t) => { const k = max(0, min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); }, campur = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

export function buatBansos({ L, T, salin, letak, duduk, ruang, isiGrup, taruh, kotak, cat, kursi, bawah, ke, belokKe, hero, scene, props, orang, jalanan, truk }) {
  const rasa = (...l) => () => l.filter(([o]) => o), diam = (o, dt) => { if (o) { condongkan(o, 0); o.move(0, 0); o.update(dt); } };
  const luar = { luar: true };
  /** Dua tangan memegang benda selebar `l` di depan badan. */
  function pegang(o, [x, y, z], l = UKURAN[0]) { const s = o.object.scale.y || 1; for (const [sisi, a] of [['Right', -1], ['Left', 1]]) { raih(o, sisi, [(x + a * (l / 2 + .015)) / s, y / s, (z - .03) / s], [a, -.8, -.4]); genggam(o, sisi, [0, .1, 1], [-a, 0, .1], [.12, .15, .1, .2]); } }
  const bawa = (o, b, y = .92, z = .36) => { o.object.add(b); const s = o.object.scale.y || 1; b.scale.setScalar(1 / s); b.position.set(0, y / s, z / s); b.rotation.set(0, 0, 0); };
  const catatan = (o) => { const k = new THREE.Group(); taruh(k, new THREE.BoxGeometry(.2, .28, .008), cat('#7a4a2e'), 0, 0, 0); taruh(k, new THREE.PlaneGeometry(.18, .25), cat('#fbfaf4'), 0, -.005, .006); for (let i = 0; i < 8; i++) taruh(k, new THREE.PlaneGeometry(.13, .005), cat('#5a6470'), 0, .085 - i * .024, .007); o?.object.add(k); return () => { if (!o) return; const s = o.object.scale.y || 1; raih(o, 'Left', [.1 / s, 1.08 / s, .3 / s], [1, -.8, -.3]); genggam(o, 'Left', [-.5, .35, .8], [-.1, .8, -.5], [.3, .35, .3, .3]); pegangPipih(o, 'Left', k, .02, .1); }; };
  /** Truk aslinya dipinjam selama adegan. */
  const pinjam = () => { truk.tampil(true); L().pusat = [0, 0, .6]; };

  function datang() {
    pinjam(); const g = isiGrup(), rt = orang('rt'), h = orang(['heru', 'kantoran']), antre = ['sum', 'kakek', 'lastri', 'yanto', 'tini'].map((id) => orang(id)).filter(Boolean), p = salin(hero, scene), b = kardusBantuan(), catat = catatan(rt); g.add(b); letak(p, -1.9, 1.35, PI * .62);
    if (rt) letak(rt, -1.2, .35, .95); if (h) letak(h, -.78, 1.98, PI / 2); antre.forEach((o, i) => letak(o, .5 + (i % 2) * .12, -.55 - i * .78, 0)); let t = 0; const tujuan = [-.17, 2 * UKURAN[1], .98];
    // petugas mengambil satu kardus dari bak, berputar, lalu menaruhnya di tumpukan
    L().gerak = (dt) => { t += dt; const u = t % 4.4, k = halus(1.1, 2.1, u); if (h) { condongkan(h, 0); h.heading = PI / 2 + k * 1.02; h.move(0, 0); h.update(dt); h.position.set(-.8, 0, 1.92 - k * .28); } for (const o of [p, rt, ...antre]) diam(o, dt); antre.forEach((o, i) => { if (floor(t / 1.7) % antre.length === i && t % 1.7 < dt) o.talk(1.2); }); };
    L().pasca = () => { catat(); if (!h) { b.visible = false; return; } const u = t % 4.4, k = halus(.35, 1.1, u), l = halus(2.1, 2.9, u), lepas = u > 3.1, a = [0, .96, .6], q = [0, 1.02, .4], z = [0, .82, .5], di = campur(campur(a, q, k), z, l); condongkan(h, .22 * (1 - k) + .3 * l); if (!lepas) { bawa(h, b, di[1] - .15, di[2]); pegang(h, di); } else if (b.parent !== g) { g.add(b); b.scale.setScalar(1); b.position.set(...tujuan); b.rotation.set(0, -PI / 2, 0); } };
    return [
      { ...luar, lama: 4.2, teks: T('bansos', 0), hitam: .5, dari: [-3.5, 2.35, 4.7], ke: [-2.9, 2.1, 4.0], lihat: [.1, .85, 1.2], fov: [54, 50], ulang: true, rasa: rasa([h, 'biasa', 1, V(0, .8, 1.5)]) },
      { ...luar, lama: 3.2, teks: T('bansos', 1), dari: [-.75, 1.75, 1.05], ke: [-.6, 1.68, .75], lihat: [.42, 1.12, -1.7], fov: [50, 46], rasa: rasa(...antre.map((o) => [o, 'cemas', .9, V(-.4, .6, .9)])) },
      { ...luar, lama: 3.4, teks: T('bansos', 2), dari: [.75, 1.62, -.3], ke: [.5, 1.58, -.15], lihat: [-1.05, 1.14, .5], fov: [50, 46], rasa: rasa([rt, 'cemas', 1, V(-.4, .5, .8)]) },
    ];
  }

  function rata() {
    pinjam(); L().sembunyi.push(...truk.diTanah); const g = isiGrup(), rt = orang('rt'), h = orang(['heru', 'kantoran']), w = ['kakek', 'sum', 'lastri', 'yanto', 'tini'].map((id) => orang(id)).filter(Boolean), p = salin(hero, scene), catat = catatan(rt);
    const X = [-.05, .7, 1.35, -.75, .35], Z = [-.62, -.75, -.6, -.95, -1.45]; w.forEach((o, i) => letak(o, X[i], Z[i], atan2(-X[i], .5 - Z[i]) * .5)); letak(p, 0, .72, PI); if (rt) letak(rt, -1.4, -.55, PI * .4); if (h) letak(h, -1.75, .75, PI * .6); const isi = []; for (let i = 0; i < 5; i++) { const b = kardusBantuan(true); b.position.set(-1.0 + i * .56, 0, .12); b.rotation.y = (i - 2) * .06; g.add(b); isi.push(b); }
    const tas = beras2kg(); g.add(tas); let t = 0; const A = 3.6, B = 7.2;
    L().gerak = (dt) => { t += dt; for (const o of [p, rt, h]) diam(o, dt); w.forEach((o, i) => { condongkan(o, 0); if (t > B && i && i < 4) { o.balik ??= kardusBantuan(); ke(o, [0, .1, .45, -.4][i], -9, dt, .6); } else o.move(0, 0); o.update(dt); }); };
    L().pasca = () => {
      catat(); const u = t < A ? 0 : halus(A + .5, A + 1.9, t), k = w[0]; if (t < A) { const j = floor(t / 1.2) % 5, a = -1.0 + j * .56; condongkan(p, .3); raih(p, 'Right', [min(.35, max(-.4, -a)), .98, .5], [-1, -.6, -.2]); genggam(p, 'Right', [0, -.6, 1], [0, -1, -.4], [.9, 1.1, 1, .3]); p.bones.RightHandIndex1?.quaternion.identity(); tas.visible = false; }
      else { tas.visible = true; const Zt = .72 - campur([.4], [1.06], u)[0], Y = 1.0; tas.position.set(0, Y - .13, Zt); condongkan(p, .06 + .08 * u); if (u < .8) pegang(p, [0, Y, .72 - Zt], .2); if (k && u > .45) {      // tangan kanannya tetap memegang tongkat
         const s = k.object.scale.y || 1, d = V(0, Y, Zt); k.object.updateMatrixWorld(true); k.object.worldToLocal(d); raih(k, 'Left', [d.x + .02 / s, d.y - .15 / s, d.z - .02], [1, -.8, -.4]); genggam(k, 'Left', [-.8, .1, .6], [0, 1, -.1], [.15, .2, .15, .2]); } }
      if (t > B) w.forEach((o) => { if (o.balik) { bawa(o, o.balik, .84, .34); pegang(o, [0, .98, .34]); } });
    };
    return [
      { ...luar, lama: A, teks: T('bansos-rata', 0), dari: [-.95, 2.3, 2.3], ke: [-.8, 2.15, 2.0], lihat: [-.1, .55, -.35], fov: [58, 54], ulang: true, rasa: rasa([p, 'biasa', 1, V(0, .2, .1)], ...w.map((o) => [o, 'cemas', .6, V(0, .2, .1)])) },
      { ...luar, lama: B - A, teks: T('bansos-rata', 1), dari: [-1.9, 1.62, .42], ke: [-1.7, 1.58, .36], lihat: [.05, 1.2, .06], fov: [46, 42], rasa: rasa([p, 'senyum', .9, w[0] ?? null], [w[0], 'haru', 1, p]) },
      { ...luar, lama: 3.2, teks: T('bansos-rata', 2), dari: [-.85, 2.0, 1.75], ke: [-.75, 1.9, 1.45], lihat: [.25, .95, -3.5], fov: [52, 48], pudar: .7 },
    ];
  }

  function jual() {
    const [s, g] = jalanan(16), p = salin(hero, s), c = orang(['cepat', 'codet'], s), m = new Motor(props, ['pikap-bak', '#7d8a52']); L().motor = true; s.add(m.object); m.object.visible = true; m.taruh(1.55, -1.5, PI / 2); if (!c) return []; const diBak = []; for (let i = 0; i < 4; i++) { const b = kardusBantuan(); b.position.set(.75 + (i % 2) * .38, .72 + floor(i / 2) * 0, -1.72 + floor(i / 2) * .42); b.rotation.y = -PI / 2; g.add(b); diBak.push(b); }
    const b = kardusBantuan(), uang = new THREE.Group(); [['#6fa3c8', 0], ['#c98a8a', .016], ['#7fb08a', .03]].forEach(([w, a]) => { const l = taruh(uang, new THREE.PlaneGeometry(.075, .16), cat(w, { side: THREE.DoubleSide }), a - .015, a, a * .1); l.rotation.z = -a * 7; }); letak(p, -2.6, -1.35, PI / 2); letak(c, .1, -.25, -PI * .72); let t = 0; const A = 3.6;
    L().gerak = (dt) => { t += dt; condongkan(p, 0); condongkan(c, 0); if (t < A) { if (ke(p, -.98, -1.42, dt, .62) < .14) belokKe(p, PI / 2, dt); } else { if (p.position.z < -.9) letak(p, -.42, -.3, PI / 2); c.position.set(.42, 0, -.3); c.heading = -PI / 2; p.move(0, 0); } p.update(dt); c.move(0, 0); c.update(dt); };
    L().pasca = () => {
      if (uang.parent !== c.object) c.object.add(uang); uang.visible = t > A; if (t < A) { const u = halus(2.55, 3.35, t); condongkan(p, .22 * u); if (u < 1) { const y = .1 * sin(PI * u), z = .36 + .24 * u; bawa(p, b, .86 + y, z); pegang(p, [0, 1.0 + y, z]); } return; }
      if (b.parent !== g) { g.add(b); b.scale.setScalar(1); b.position.set(-.22, .72, -1.42); b.rotation.set(0, -PI / 2, 0); } const u = halus(A + .4, A + 1.5, t); raih(c, 'Right', [-.04, 1.1, .2 + .2 * u], [-.8, -.8, -.2]); genggam(c, 'Right', [.1, .1, 1], [.9, -.2, 0], [.5, .7, .5, .1]); pegangPipih(c, 'Right', uang, .02, .17); if (u > .3) { raih(p, 'Right', [-.02, 1.02, .12 + .16 * u], [-.8, -.8, -.2]); genggam(p, 'Right', [.3, .05, 1], [.2, 1, 0], [.25, .3, .2, .2]); }
    };
    return [{ lama: A, teks: T('bansos-jual', 0), hitam: .4, dari: [-1.9, 1.75, 1.9], ke: [-1.5, 1.65, 1.6], lihat: [.1, .85, -1.2], fov: [54, 50], rasa: rasa([p, 'cemas', .9, null], [c, 'jail', 1, p]) }, { lama: 3.4, teks: T('bansos-jual', 1), dari: [.1, 1.62, 1.15], ke: [.06, 1.58, .95], lihat: [0, 1.24, -.3], fov: [52, 48], pudar: .6, ulang: true, rasa: rasa([p, 'tahan', 1, V(0, 1.05, -.3)], [c, 'jail', 1, p]) }];
  }

  /** Selembar stiker bergambar wajah pejabat yang sama, sepuluh kali. */
  function stiker() {
    const [c, x] = makeCanvas(400, 200), m = texture(c); x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, 400, 200); for (let i = 0; i < 10; i++) { const a = 40 + (i % 5) * 80, b = 50 + floor(i / 5) * 100; x.fillStyle = '#c4242b'; x.beginPath(); x.arc(a, b, 36, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(a, b, 32, 0, 7); x.fill(); x.save(); x.beginPath(); x.arc(a, b, 32, 0, 7); x.clip(); x.fillStyle = '#31456b'; x.fillRect(a - 24, b + 16, 48, 30); x.fillStyle = '#d9a37c'; x.beginPath(); x.ellipse(a, b, 13, 16, 0, 0, 7); x.fill(); x.fillStyle = '#17181c'; x.fillRect(a - 14, b - 21, 28, 11); x.fillRect(a - 7, b - 3, 3, 3); x.fillRect(a + 4, b - 3, 3, 3); x.strokeStyle = '#7d2f28'; x.lineWidth = 2; x.beginPath(); x.arc(a, b + 4, 6, .2, PI - .2); x.stroke(); x.restore(); }
    x.fillStyle = '#c4242b'; x.textAlign = 'center'; x.font = `13px ${FONT}`; x.fillText('BANTUAN INI DARI SAYA', 200, 104); m.needsUpdate = true; return new THREE.Mesh(new THREE.PlaneGeometry(.36, .18), new THREE.MeshStandardMaterial({ map: m, roughness: .4, side: THREE.DoubleSide }));
  }
  function jatah() {
    const [s, g] = ruang(3, 2.9, '#e0d7c0', '#c9b9a4', .8, 'kos'), p = salin(hero, s), b = kardusBantuan(true), q = beras2kg(), l = stiker(); duduk(p, 0, -.55, 0); kursi(g, ...bawah(p)); isiKos(g, 3, 2.9); kotak(g, 1.15, .04, .62, bahanFoto('wood', '#a87a4a'), 0, .7, .1); for (const [x, z] of [[-.52, -.15], [.52, -.15], [-.52, .35], [.52, .35]]) kotak(g, .05, .7, .05, bahanFoto('wood', '#7d5636'), x, .35, z);
    // isinya diambil satu per satu, jadi yang tergambar di dalam kardusnya dilepas dulu
    for (const o of b.children.slice(-5)) o.visible = false; b.position.set(.26, .72, .12); g.add(b, q, l); const o = p.position; let t = 0;
    L().gerak = (dt) => { t += dt; condongkan(p, 0); p.update(dt); };
    L().pasca = () => {
      const u = halus(.6, 1.5, t), v = halus(1.7, 2.6, t), w = halus(3.3, 4.2, t), P = campur(campur([.26, .86, .12], [.2, 1.12, .06], u), [-.3, .86, .12], v); q.position.set(P[0], P[1] - .135, P[2]); condongkan(p, .12); const kiri = [P[0] + .11, P[1], P[2] - .02], kanan = [P[0] - .11, P[1], P[2] - .02];
      if (t < 2.8) { raih(p, 'Left', [kiri[0] - o.x, kiri[1] - o.y, kiri[2] - o.z], [1, -.8, -.4]); genggam(p, 'Left', [0, -.3, 1], [-1, 0, 0], [.2, .25, .2, .2]); raih(p, 'Right', [kanan[0] - o.x, kanan[1] - o.y, kanan[2] - o.z], [-1, -.8, -.4]); genggam(p, 'Right', [0, -.3, 1], [1, 0, 0], [.2, .25, .2, .2]); l.visible = false; return; }
      l.visible = true; const S = campur([.24, .95, .08], [.02, 1.06, -.02], w); l.position.set(...S); l.rotation.set(-.65, PI, 0); l.rotation.order = 'YXZ'; for (const [sisi, a] of [['Left', 1], ['Right', -1]]) { raih(p, sisi, [S[0] + a * .19 - o.x, S[1] - .03 - o.y, S[2] - .06 - o.z], [a, -.8, -.4]); genggam(p, sisi, [-a * .2, .5, .8], [-a, 0, .3], [.5, .7, .6, .1]); }
    };
    return [{ lama: 3.2, teks: T('bansos-jatah', 0), hitam: .4, dari: [1.05, 1.55, 1.25], ke: [.9, 1.5, 1.05], lihat: [-.02, .92, -.1], fov: [50, 46], rasa: rasa([p, 'biasa', 1, V(0, .85, .1)]) }, { lama: 3.4, teks: T('bansos-jatah', 1), dari: [.3, 1.5, -.72], ke: [.24, 1.46, -.62], lihat: [-.02, .98, .06], fov: [48, 42], pudar: .6, ulang: true }];
  }
  return { datang, rata, jual, jatah };
}
