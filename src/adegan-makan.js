import * as THREE from 'three';
import { bahanFoto, makeCanvas, texture, FONT } from './bahan.js';
import { aset, asetAda } from './aset-adegan.js';
import { jamDinding, lemariPiring } from './isi-rumah.js';
import { kursiGedung } from './gedung-data.js';
import { PENJUAL } from './jajanan.js';
import { GEROBAK } from './keseharian.js';
import { jalanDi, tinggi as tanah } from './peta.js';
import { kepala } from './peran.js';
import { condongkan, genggam, raih } from './people.js';

// Dua adegan di dalam ruangan: makan atau minum di meja warung, dan mengantar galon sampai dapur Kakek Darmo.
const { sin, cos, PI, min, max, floor } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), halus = (a, b, t) => THREE.MathUtils.smoothstep(t, a, b), campur = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
/** Tempat makan yang punya kursi sendiri. dekat: sejauh apa pemesannya dari kursi itu; kertas: minumannya di gelas kertas; samping: di depan mejanya ada dinding, jadi kameranya dari samping. */
const TEMPAT_MAKAN = [
  { kursi: kursiGedung('warung-bu-tini')[11], lantai: .09, dekat: 5 },
  { kursi: kursiGedung('kedai-kopi')[8], lantai: .22, dekat: 9, kertas: true },
  { kursi: kursiGedung('warteg')[6], lantai: .2, dekat: 8, samping: true },
];
/** Jajanan yang dipegang langsung, tanpa sendok: [panjang, tebal, warna]. */
const GENGGAM = [[/risol|gorengan/i, [.1, .021, '#c98a3a']], [/es lilin/i, [.17, .015, '#e8566a']], [/roti/i, [.12, .03, '#9c6434']]];
/** Gerobak dan meja jajan: penjual di trotoar yang tidak punya kursi sendiri. */
const JALANAN = [...PENJUAL.map((p) => [...p.di, ...p.penjual]), [GEROBAK.di[0], GEROBAK.di[2] - .9, GEROBAK.di[0], GEROBAK.di[2]]];
const KUAH = /bakso|soto|\bmi[e]?\b|kuah|bubur|sop|es (campur|lilin)/i;

export function buatMakan({ L, kursi, sekitar = () => [], salin, letak, duduk, ruang, isiGrup, taruh, kotak, papan, cat, alat, tamu, hero, warga, scene, pandang, bebas = () => true }) {
  const putih = () => cat('#f4f1e8', { roughness: .35, side: THREE.DoubleSide }), logam = () => cat('#c9ced2', { roughness: .25, metalness: .8 }), bening = () => cat('#e6f1f2', { roughness: .08, transparent: true, opacity: .2, side: THREE.DoubleSide });
  function gelas(isi) { const g = new THREE.Group(); taruh(g, new THREE.CylinderGeometry(.036, .029, .11, 24, 1, true), bening(), 0, .055, 0); const air = taruh(g, new THREE.CylinderGeometry(.033, .028, .08, 24), cat(isi, { roughness: .15 }), 0, .044, 0); g.userData.air = air; return g; }
  function gelasKertas() { const g = new THREE.Group(); for (const [a, b, t, w, y] of [[.039, .03, .115, '#f7f3ea', .0575], [.0375, .0335, .05, '#8a5a33', .058], [.036, .041, .014, '#2a1d16', .121]]) taruh(g, new THREE.CylinderGeometry(a, b, t, 28), cat(w, { roughness: .6 }), 0, y, 0); return g; }
  function piring() {
    const g = new THREE.Group(); taruh(g, new THREE.CylinderGeometry(.125, .075, .022, 36), putih(), 0, .011, 0); const nasi = taruh(g, new THREE.SphereGeometry(.07, 24, 12, 0, 7, 0, 1.5), cat(/nasi goreng/i.test(L().teks) ? '#c98a47' : '#fffbec'), -.02, .018, 0); nasi.scale.y = .62;
    taruh(g, new THREE.SphereGeometry(.036, 18, 10, 0, 7, 0, 1.5), cat('#fff6dd', { roughness: .4 }), .066, .02, .03).scale.y = .4; taruh(g, new THREE.SphereGeometry(.017, 14, 8), cat('#f0a21c', { roughness: .4 }), .066, .032, .03).scale.y = .6; for (const [x, z, r] of [[.05, -.045, .3], [.075, -.02, .9]]) kotak(g, .05, .012, .034, cat('#a4682a'), x, .034, z, r); taruh(g, new THREE.SphereGeometry(.02, 12, 8), cat('#b3261a', { roughness: .3 }), -.01, .026, .078).scale.y = .4; g.userData.nasi = nasi; return g;
  }
  function mangkuk() {
    const g = new THREE.Group(); taruh(g, new THREE.CylinderGeometry(.095, .048, .07, 36, 1, true), cat('#e9efe9', { roughness: .3, side: THREE.DoubleSide }), 0, .037, 0); taruh(g, new THREE.TorusGeometry(.094, .003, 8, 36).rotateX(PI / 2), cat('#c8322a'), 0, .068, 0); const nasi = taruh(g, new THREE.CylinderGeometry(.086, .07, .02, 30), cat('#c98f45', { roughness: .15 }), 0, .048, 0);
    for (const [x, z, r] of [[-.03, .02, .021], [.03, -.012, .024], [.005, .045, .019], [-.012, -.04, .02]]) taruh(g, new THREE.SphereGeometry(r, 16, 12), cat('#9b7760'), x, .055, z); for (let i = 0; i < 9; i++) kotak(g, .012, .003, .006, cat('#4d8a3a'), cos(i * 2.4) * .06, .0595, sin(i * 2.4) * .055, i); g.userData.nasi = nasi; return g;
  }
  function piringCamil([p, r, w]) { const g = new THREE.Group(); taruh(g, new THREE.CylinderGeometry(.1, .065, .018, 36), putih(), 0, .009, 0); taruh(g, new THREE.CapsuleGeometry(r, p - r * 2, 8, 18).rotateZ(PI / 2), cat(w), .01, .018 + r, .035, .3); kotak(g, .03, .006, .012, cat('#4d8a3a'), -.05, .022, -.03, .8); return g; }
  /**
   * Gelas diangkat dari G ke bibir. Di meja telapaknya di samping gelas; di bibir punggung tangannya ke depan, jadi pergelangannya tetap lurus dengan lengan.
   * G dan p.position di ruang yang sama; mu: letak bibir di ruang orangnya.
   */
  function angkatGelas(p, cangkir, G, mu, u, naik) {
    const o = p.position, di = campur([G[0] - o.x, G[1] - o.y, G[2] - o.z], [mu[0], mu[1] - .1, mu[2] + .045], naik), miring = halus(.8, 1, naik) * .75; cangkir.position.set(di[0] + o.x, di[1] + o.y, di[2] + o.z); cangkir.rotation.set(-miring, 0, 0);
    const jari = campur([.55, .05, .83], [.84, .5, .2], naik), telapak = campur([.83, 0, -.55], [.12, -.3, -.95], naik), nj = Math.hypot(...jari), nt = Math.hypot(...telapak), pusat = [di[0], di[1] + .05, di[2] + miring * .02];
    raih(p, 'Right', pusat.map((v, i) => v - jari[i] / nj * .085 - telapak[i] / nt * .052), campur([-.8, -1, -.1], [-.75, -1, .25], naik)); genggam(p, 'Right', jari, telapak, [.6, .75, .5, .3], .5);
  }
  /** Kursi di tempat makannya sendiri, dan meja di depannya: [tinggi meja dari lantai, jarak tepi mejanya]. null: bukan di tempat yang punya kursi. */
  function diTempat() {
    const { x, z } = L().asal, G = diGerobak(x, z, 2.2); if (G) return G; const W = TEMPAT_MAKAN.find((w) => w.kursi && Math.hypot(w.kursi[0] - x, w.kursi[1] - z) < w.dekat); if (!W) return diGerobak(x, z);
    const [a, b, h] = W.kursi, isi = scene.children.filter((o) => o.visible), sinar = new THREE.Raycaster(); let tepi = null, tinggi = 0; sinar.camera = new THREE.PerspectiveCamera(); scene.updateMatrixWorld(true);
    for (let d = .2; d < .75 && tepi === null; d += .04) { sinar.set(V(a + sin(h) * d, W.lantai + 1.02, b + cos(h) * d), V(0, -1, 0)); sinar.far = .42; const k = sinar.intersectObjects(isi, true).find(({ object: o }) => o.visible && !o.isSkinnedMesh && !o.isInstancedMesh && !o.isSprite && !o.isPoints && !o.isLine && o.name !== 'bayangan'); if (k) { tepi = d; tinggi = k.point.y - W.lantai; } }
    return tepi === null ? null : { ...W, tepi: max(.3, min(.5, tepi)), tinggi };
  }
  /** Tempat lapang di trotoar dekat gerobaknya, untuk kursi plastik dan meja lipat. Pemain membelakangi gerobak, jadi gerobaknya kelihatan di belakangnya. null: tidak sedang di gerobak. */
  function diGerobak(x, z, r0 = 3.2) {
    const g = JALANAN.reduce((a, b) => (Math.hypot(b[0] - x, b[1] - z) < Math.hypot(a[0] - x, a[1] - z) ? b : a)); if (Math.hypot(g[0] - x, g[1] - z) > r0) return null; let pilih = null, nilai = -1;
    for (const r of [0, .7, 1.3, 1.9, 2.5]) for (let i = 0; i < (r ? 12 : 1); i++) for (let j = 0; j < 8; j++) {
      const a = g[0] + cos(i * PI / 6) * r, b = g[1] + sin(i * PI / 6) * r, h = j * PI / 4, di = (d, e = 0) => [a + sin(h) * d + cos(h) * e, b + cos(h) * d - sin(h) * e]; if ([di(-.25), di(0), di(.6, .35), di(.6, -.35), di(.85)].some(([u, v]) => jalanDi(u, v, .1) || !bebas(u, v, .22))) continue;
      // kameranya di depan serong; makin lega makin baik, makin dekat gerobaknya makin baik
      const l = V(a, tanah(a, b) + 1, b), lega = max(...[1.2, -1.2].map((e) => { const [u, v] = di(2.1, e), d = V(u, l.y + .5, v).sub(l), n = d.length(); return min(1, pandang(l, d.normalize(), n + .2) / n); })), u0 = g[2] - a, v0 = g[3] - b, belakang = -(u0 * sin(h) + v0 * cos(h)) / Math.hypot(u0, v0, .01), n = lega * 2 - r * .25 + belakang * .8; if (n > nilai) { nilai = n; pilih = [a, b, h]; }
    }
    return pilih && nilai > .4 ? { kursi: pilih, lantai: tanah(pilih[0], pilih[1]), tepi: .4, tinggi: .7, lipat: true } : null;
  }
  /** Kursi plastik dan meja lipat yang dikeluarkan penjualnya. */
  function mejaLipat(s) {
    kursi(s, 0, -.02); kotak(s, .78, .025, .5, cat('#d9dcdc', { roughness: .4, metalness: .3 }), 0, .687, .66); kotak(s, .79, .012, .51, cat('#c8322a'), 0, .674, .66);
    for (const x of [-.34, .34]) for (const m of [-1, 1]) { const k = taruh(s, new THREE.CylinderGeometry(.011, .011, .77, 10), logam(), x, .335, .66); k.rotation.x = m * .5; }
  }
  /** Isi ruangan warung biasa, untuk makanan yang dibeli di gerobak atau di rumah orang. */
  function perabotWarung(g, kayu) {
    const asli = asetAda('warung'); if (asli) { aset(g, 'warung.meja', .2, .008, .66); aset(g, 'warung.bangku', .2, 0, 0); aset(g, 'warung.etalase', -.75, 0, -1.3); aset(g, 'warung.teko-tisu', -.72, .008, .66); aset(g, 'warung.sendok-kecap', .55, .008, .66); } else {
    kotak(g, 2.5, .045, .6, kayu, .2, .737, .74); for (const [x, z] of [[-.95, .5], [1.35, .5], [-.95, .98], [1.35, .98]]) kotak(g, .06, .715, .06, kayu, x, .357, z); kotak(g, 2.3, .045, .3, kayu, .2, .435, -.02); for (const x of [-.8, 1.2]) kotak(g, .06, .41, .24, kayu, x, .205, -.02);
    kotak(g, 2.7, .95, .5, bahanFoto('wood', '#8a5f38'), -.75, .475, -1.45); kotak(g, 2.8, .04, .58, cat('#e6dcc6'), -.75, .965, -1.45); for (let i = 0; i < 4; i++) { const b = i % 2 ? mangkuk() : piring(); b.position.set(-1.75 + i * .42, .985, -1.36); b.scale.setScalar(1.3); g.add(b); } }
    const [c, x] = makeCanvas(384, 240), menu = texture(c); x.fillStyle = '#1f4a38'; x.fillRect(0, 0, 384, 240); x.fillStyle = '#ffe9b0'; x.textAlign = 'center'; x.font = `40px ${FONT}`; x.fillText('MENU HARI INI', 192, 52, 340); x.fillStyle = '#fff'; x.font = `28px ${FONT}`; ['Nasi, telur, tempe', 'Mi rebus', 'Kopi dan teh'].forEach((t, i) => x.fillText(t, 192, 108 + i * 44, 340)); menu.needsUpdate = true;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.15, .72), new THREE.MeshStandardMaterial({ map: menu, roughness: .8 })); m.position.set(-.85, 1.95, -2.19); g.add(m);
    if (asli) return; const toples = taruh(g, new THREE.CylinderGeometry(.075, .075, .2, 24, 1, true), bening(), -.66, .86, .86); taruh(toples, new THREE.CylinderGeometry(.078, .078, .03, 24), cat('#c8322a'), 0, .11, 0); for (let i = 0; i < 7; i++) taruh(toples, new THREE.CylinderGeometry(.045, .045, .008, 12), cat('#f2d6a0'), cos(i * 2.2) * .02, -.08 + i * .024, sin(i * 2.2) * .02, i).rotation.x = .5; const kecap = taruh(g, new THREE.CylinderGeometry(.026, .03, .17, 18), cat('#2a1512', { roughness: .2 }), -.52, .845, .93); taruh(kecap, new THREE.CylinderGeometry(.01, .02, .05, 12), cat('#c8322a'), 0, .108, 0);
  }
  /** Satu meja warung, jendela, dan papan menu di belakangnya. minum: kopi atau teh, tanpa makanan. */
  function santap(minum) {
    const l = L(), W = diTempat(), [s, g] = W ? [isiGrup()] : ruang(4.6, 4.4, '#e3dfc6', '#b9a58c', 1.25, 'dapur'), kayu = bahanFoto('wood', '#a9713f'), teh = /teh/i.test(l.teks) ? '#a4521c' : minum ? '#2b1710' : '#a4521c', es = /^es|es teh/i.test(l.teks);
    if (W) { s.position.set(W.kursi[0], W.lantai, W.kursi[1]); s.rotation.y = W.kursi[2]; s.updateMatrixWorld(true); if (W.lipat) { mejaLipat(s); L().sembunyi.push(...sekitar(W.kursi[0] + sin(W.kursi[2]) * .5, W.kursi[1] + cos(W.kursi[2]) * .5, 1.3)); } } else perabotWarung(g, kayu);
    const p = salin(hero, s), l0 = W ? [] : tamu(1, s), penjual = !W && warga.tini?.clips && Math.hypot(l.asal.x - 2.6, l.asal.z + 4.1) < 4 ? salin(warga.tini, s) : null; if (penjual) letak(penjual, -.95, -1.85, .25); for (const o of l0) duduk(o, 1.0, -.02, 0);
    const Z = W ? 0 : -.02; if (l.kali) duduk(p, 0, Z, 0); else { letak(p, 0, Z + .3, 0); p.sit({ position: V(0, 0, Z), heading: 0 }); }
    const camil = minum ? null : GENGGAM.find(([k]) => k.test(l.teks))?.[1], wadah = minum || camil && /es lilin/i.test(l.teks) ? null : camil ? piringCamil(camil) : KUAH.test(l.teks) ? mangkuk() : piring(), Y = W?.tinggi ?? .76, E = W?.tepi ?? .44, D = [0, Y, E + .12]; if (wadah) { wadah.position.set(...D); s.add(wadah); if (l0.length) { const w = piring(); w.position.set(1.0, .76, .56); g.add(w); } } const cangkir = W?.kertas ? gelasKertas() : gelas(teh), G = minum ? [-.13, Y, E + .12] : [-.24, Y, E + .22]; cangkir.position.set(...G); s.add(cangkir); if (es) for (const a of [0, 2, 4]) kotak(cangkir, .018, .018, .018, bening(), cos(a) * .014, .085, sin(a) * .014, a);
    const sendok = new THREE.Group(); if (camil) taruh(sendok, new THREE.CapsuleGeometry(camil[1], camil[0] - camil[1] * 2, 8, 18).rotateX(PI / 2), cat(camil[2]), 0, 0, camil[0] / 2); const besi = new THREE.Group(); besi.visible = !camil; sendok.add(besi); taruh(besi, new THREE.SphereGeometry(.019, 16, 10), logam(), 0, 0, 0).scale.set(.8, .28, 1.2); kotak(besi, .008, .003, .13, logam(), 0, .003, .085); const suapan = taruh(besi, new THREE.SphereGeometry(.013, 12, 8), cat(KUAH.test(l.teks) ? '#9b7760' : '#fffbec'), 0, .008, 0); if (!minum) s.add(sendok);
    // satu putaran: menyendok, mengangkat, masuk mulut, turun lagi sambil mengunyah
    const LAMA = minum ? 3.4 : 2.3, mulut = V(), T = V(), H = V(), pandangan = V(); let t = l.kali ? .4 : -.5, kunyah = 0;
    l.gerak = (dt) => { condongkan(p, 0); for (const o of [p, penjual, ...l0]) { if (!o) continue; if (o === penjual) o.move(0, 0); o.update(dt); } if (p.state === 'sitting') t += dt; kepala(p, pandangan).add(H.set(0, -.5, .42)); };
    l.pasca = () => {
      const siap = p.state === 'sitting' ? halus(-.5, .1, t) : 0, u = t < 0 ? 0 : (t % LAMA) / LAMA, naik = minum ? halus(.12, .36, u) - halus(.66, .9, u) : halus(.26, .5, u) - halus(.64, .92, u), masuk = minum ? naik > .97 : u > .5 && u < .66; if (!siap) { sendok.position.set(-.16, Y + .005, E + .06); sendok.rotation.set(0, .2, 0); return; }
      condongkan(p, siap * (minum ? .08 : .3 + .06 * naik)); const kep = p.bones.Head; p.object.updateMatrixWorld(true); p.object.worldToLocal(kep.localToWorld(mulut.set(0, .02, .115)));
      const o = p.position, lokal = (q) => [q[0] - o.x, q[1] - o.y, q[2] - o.z], mu = [mulut.x, mulut.y, mulut.z];
      if (minum) {
        angkatGelas(p, cangkir, G, mu, u, naik);
      } else {
        const aduk = u < .26 ? sin(u / .26 * PI) : 0, piringnya = lokal([D[0] - .02 + aduk * .03, D[1] + (KUAH.test(l.teks) ? .062 : .05) - aduk * .012, D[2] - .02 + aduk * .03]), ujung = campur(piringnya, mu, naik); ujung[1] += sin(naik * PI) * .015; const arah = campur([-.5, .62, -.45], [-.6, -.5, .62], naik), n = Math.hypot(...arah), a = arah.map((v) => v / n);
        sendok.position.set(ujung[0] + o.x, ujung[1] + o.y, ujung[2] + o.z); sendok.lookAt(s.localToWorld(T.set(...a).add(sendok.position))); suapan.visible = u > .2 && u < .6; const J = a.map((v, i) => ujung[i] + v * (camil ? camil[0] * .85 : .15));
        raih(p, 'Right', [J[0] - .045, J[1] - .005, J[2] - .055 + .03 * naik], [-.9, -.9, -.2]); genggam(p, 'Right', [.62, .1, .75], campur([.45, -.85, -.2], [.55, -.3, -.75], naik), [.95, 1.1, .7, .35], .6);
      }
      raih(p, 'Left', lokal([.17, Y + .025, E - .02]), [.8, -1, -.2]); genggam(p, 'Left', [-.55, 0, .8], [0, -1, 0], [.15, .15, .1, .1], .5);
      // mulut membuka waktu sendoknya datang, lalu mengunyah
      kunyah = !minum && (u > .68 || u < .3) && t > LAMA * .6 ? .5 + sin(t * 13) * .5 : 0; const buka = minum ? (masuk ? .14 : 0) : max(halus(.4, .5, u) * (1 - halus(.6, .66, u)) * .62, kunyah * .2);
      for (const f of p.faces) { const d = f.morphTargetDictionary, isi = f.morphTargetInfluences; if (d.mouthOpen !== undefined) isi[d.mouthOpen] = buka; if (d.pucker !== undefined && kunyah) isi[d.pucker] = .35; }
    };
    const teman = l0[0], daftar = [
      { lama: 3.6, dari: [1.35, 1.6, 2.1], ke: [.95, 1.45, 1.9], lihat: [.05, .92, .1], fov: [48, 44], tunggu: () => t > .3, rasa: () => [[p, 'senyum', .7, null], ...(teman ? [[teman, 'biasa', 1, p]] : []), ...(penjual ? [[penjual, 'senyum', 1, p]] : [])] },
      { lama: minum ? 3.4 : 4.4, dari: [.82, 1.36, 1.5], ke: [.68, 1.3, 1.36], lihat: [-.03, 1.0, .25], fov: [38, 35], fokus: p, ulang: true, rasa: () => [[p, 'senyum', .6, minum ? null : pandangan]] },
      { lama: 2.4, dari: [.3, 1.36, 1.3], ke: [.24, 1.32, 1.18], lihat: [0, 1.1, .15], fov: [36, 33], fokus: p, rasa: () => [[p, 'senyum', .9, null]] }];
    return W ? daftar.map((q) => ({ ...q, ...sudutDi(W, q) })) : daftar;
  }
  /** Sudut kamera di tempat aslinya: dari sisi yang tidak terhalang, dan dimajukan kalau ada tembok. */
  function sudutDi(W, { dari, ke, lihat }) {
    const { kursi: [x, z, h], lantai, samping } = W; if (samping) [dari, ke] = [dari, ke].map(([a, b, c]) => [a * .35 + c * .75, b, c * .35 + .2]);
    const di = ([a, b, c], m) => V(x + cos(h) * a * m + sin(h) * c, lantai + b, z - sin(h) * a * m + cos(h) * c), bebas = (a, m) => { const l = di(lihat, m), d = di(a, m).sub(l), n = d.length(); return min(1, (pandang(l, d.normalize(), n + .2) - .2) / n); };
    const m = W.sisi ??= bebas(dari, 1) >= bebas(dari, -1) - .05 ? 1 : -1, titik = (a) => { const l = di(lihat, m); return di(a, m).sub(l).multiplyScalar(max(.45, bebas(a, m))).add(l).toArray(); }; return { dari: titik(dari), ke: titik(ke), lihat: di(lihat, m).toArray() };
  }
  /** Masuk dapur Kakek, galon diangkat ke atas dudukannya, lalu Kakek berterima kasih. Lurus saja, tidak bolak-balik. */
  function galon() {
    const l = L(), [s, g] = ruang(4.4, 3.8, '#e3dcc4', '#b8a690', 1.35, 'dapur'), kayu = bahanFoto('wood', '#8d6237'), p = salin(hero, s), kakek = warga.kakek?.clips ? salin(warga.kakek, s) : null;
    // dudukan galon, meja dapur, kompor, dan rak dengan dua gelas
    const asli = asetAda('dapur'); if (asli) { aset(g, 'dapur.lemari-makan', -1.88, 0, .2, PI / 2); aset(g, 'dapur.kabinet', -1.05, 0, -1.6); aset(g, 'dapur.jam', .35, -.1, -1.87); aset(g, 'dapur.kursi-plastik', 1.75, 0, -1.5, .3); } else { lemariPiring(g, -2.0, .1, PI / 2); jamDinding(g, .35, 2.1, -1.88, 9.3); } const M = [1.0, -1.05]; kotak(g, .44, .5, .44, kayu, M[0], .25, M[1]); kotak(g, .5, .03, .5, cat('#e6dcc6'), M[0], .515, M[1]); if (!asli) { kotak(g, 1.9, .78, .55, kayu, -1.05, .39, -1.6); kotak(g, 2, .04, .6, cat('#d8d2c4'), -1.05, .8, -1.59);
    kotak(g, .62, .1, .36, cat('#4f565c', { roughness: .4, metalness: .4 }), -.72, .87, -1.6); for (const x of [-.87, -.57]) taruh(g, new THREE.TorusGeometry(.07, .009, 8, 24).rotateX(PI / 2), cat('#1d2023'), x, .93, -1.6); taruh(g, new THREE.CylinderGeometry(.095, .085, .11, 28), logam(), -.87, .99, -1.6); taruh(g, new THREE.TorusGeometry(.03, .006, 8, 18), cat('#1d2023'), -.87, 1.07, -1.6);
    kotak(g, 1.1, .03, .22, kayu, -.35, 1.55, -1.78); for (const [x, w] of [[-.5, '#dfeef0'], [-.25, '#a79a80']]) taruh(g, new THREE.CylinderGeometry(.036, .03, .11, 24, 1, true), cat(w, { roughness: x < -.4 ? .08 : .9, transparent: true, opacity: x < -.4 ? .45 : .8, side: THREE.DoubleSide }), x, 1.62, -1.78); }
    const b = alat('water_gallon'); if (!b.children.length) taruh(b, new THREE.CylinderGeometry(.14, .14, .42, 24), cat('#5aa7d6', { transparent: true, opacity: .8 }), 0, .21, 0); g.add(b);
    const A = [-1.55, .75], B = [M[0] - .1, M[1] + .5], dx = B[0] - A[0], dz = B[1] - A[1], jauh = Math.hypot(dx, dz), H = Math.atan2(dx, dz), akhir = PI - .12; letak(p, A[0], A[1], H); if (kakek) letak(kakek, -.55, -.95, 1.0); let t = l.kali ? 1.2 : 0; const TIBA = 3.4;
    const maju = () => { const u = min(1, t / TIBA); return u < .9 ? u / .95 : min(1, .9 / .95 + (u - .9) * .53); };
    l.gerak = (dt) => {
      condongkan(p, 0); t += dt; const k = maju(), jalan = t < TIBA; p.move(jalan ? dx / jauh * .8 : 0, jalan ? dz / jauh * .8 : 0); p.update(dt); p.position.set(A[0] + dx * k, 0, A[1] + dz * k); const belok = halus(TIBA - .3, TIBA + .5, t); p.heading = H + Math.atan2(sin(akhir - H), cos(akhir - H)) * belok; if (kakek) { kakek.move(0, 0); kakek.update(dt); }
    };
    l.pasca = () => {
      p.object.updateMatrixWorld(true); const taruhnya = halus(TIBA + .6, TIBA + 1.7, t), lepas = halus(TIBA + 1.75, TIBA + 2.2, t), h = p.heading, dada = V(p.position.x + sin(h) * .36, .8, p.position.z + cos(h) * .36), rak = V(M[0], .53, M[1]); b.position.copy(dada).lerp(rak, taruhnya); b.position.y += sin(taruhnya * PI) * .1; b.rotation.y = h;
      condongkan(p, .04 + .3 * sin(min(1, taruhnya) * PI / 2) * (1 - lepas)); if (lepas < 1) for (const [sisi, a] of [['Right', -1], ['Left', 1]]) { const q = p.object.worldToLocal(V(b.position.x + cos(h) * a * .15, b.position.y + .17, b.position.z - sin(h) * a * .15)); const turun = campur([q.x, q.y, q.z - .04], [a * .24, .82, .06], lepas); raih(p, sisi, turun, [a * .9, -.8, -.4]); genggam(p, sisi, [-a * .2, .1, 1], [-a, .1, 0], [.35, .35, .25, .2], .5); }
    };
    return [
      { lama: 3.5, dari: [1.75, 1.6, 1.55], ke: [1.6, 1.5, 1.35], lihat: [-1.0, .95, .2], lihatKe: [.75, .9, -.7], fov: [50, 46], fokus: p, rasa: () => [[p, 'tahan', .9, null], ...(kakek ? [[kakek, 'cemas', .7, p]] : [])] },
      { lama: 2.4, dari: [2.05, 1.5, .85], ke: [2.02, 1.42, .7], lihat: [.7, .92, -.75], fov: [54, 50], fokus: p, ulang: true, rasa: () => [[p, 'tahan', 1, V(M[0], .7, M[1])], ...(kakek ? [[kakek, 'haru', .5, p]] : [])] },
      ...(kakek ? [{ lama: 2.4, wajah: [kakek, [.32, .03, 1.1], [.24, .02, .95]], rasa: () => [[kakek, 'senyum', 1, p], [p, 'senyum', 1, kakek]] }] : [])];
  }
  return { makan: () => santap(false), kopi: () => santap(true), galon };
}
