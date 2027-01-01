import * as THREE from 'three';
import { MISI, copetKena, dituduh, dodiDibawa, dodiKalah, dodiPulang, lepasPolisi, lepaskanDodi, lolos, misiTerbuka, tempatPasar, tertangkap } from './misi-data.js';
import { BUKA, CEPOT, DODI, PANIK, SEMBUNYI, TERIAK, TUTUP, YANTO, kejutan, sikapWarga, tiniMau } from './misi-suasana.js';
import { buatBalap } from './balap.js';
import { buatAngker } from './angker.js';
import { buatKebakaran } from './kebakaran.js';
import { buatMakam } from './makam.js';
import { buatMarkas } from './markas.js';
import { buatGelapMisi } from './gelap-misi.js';
import { buatMisiCerita } from './misi-cerita.js';
import { gerakkan } from './gerak.js';
import { bungkuk, pose } from './people.js';
import { rasakan, tatap } from './peran.js';
import { GUN, TALI } from './adegan-teks.js';
import { TEMPAT, diGang, rute, tinggi } from './peta.js';

const GUN_DI = [TEMPAT.terminal.di[0] + 1.1, TEMPAT.terminal.di[1] + .2];      // sama dengan letak orangnya di jalan.js
const { hypot, atan2, sin, cos, min, max, abs, PI } = Math, jepit = (x, a, b) => min(b, max(a, x)), belok = (a, b) => atan2(sin(b - a), cos(b - a));
// lorong di antara lapak pasar: selalu bisa dilalui, lihat kota.js
const LX = [-55, -49.6, -43.8, -38, -32.2, -26.4, -20.6], LZ = [16.2, 23.5, 30.5, 37.5, 44.4], dekatnya = (l, v) => l.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));
const LUBANG = [-38, 24];      // jalan masuk pasar, tempat copetnya menghilang
const SUDUT = .72, JURI = 16;      // setengah lebar pandangan penjaga (radian), dan banyak garisnya
/** Terlalu sempit untuk motor polisi: di dalam gang dan di antara lapak pasar. */
export const sempit = (x, z) => diGang([x, z]) || x > tempatPasar[0] && x < tempatPasar[1] && z > 15 && z < tempatPasar[3];
/** Jalan lewat lorong dari a ke b, [x, z][]. */
export function lorong(a, b) { const ax = dekatnya(LX, a[0]), az = dekatnya(LZ, a[1]), bx = dekatnya(LX, b[0]), bz = dekatnya(LZ, b[1]); return [[ax, az], [bx, az], [bx, bz], b]; }

/**
 * Misi yang dimainkan di jalan: dikejar polisi, mengejar copet, menyusup dan membawa lari teman.
 * @param alat { adegan(daftar), dodiDiLuar(ya), scene, hero, warga, laga, ramai, hari(), tembok, pandang, ajak, celetuk, kabar, play, spanduk(judul, isi, baik), naik(), turun(), bis(), diMotor(), ruangMarkas, salin(orang), kemeja(ya), gelap(teks, lama, tengah), arahKamera(yaw), pinjam(id, ya), motor(), naikMotor(m), motorBaru(rupa), naikkan(orang, klip), kuntilanak([x, z, arah] | null), pocong() => Object3D, siapkanJumadi(), siapkanPemeran(id) }
 */
export function buatMisi({ adegan, dodiDiLuar, scene, hero, warga, laga, ramai, hari, tembok, pandang, ajak, celetuk, kabar, play, spanduk, naik, turun, bis, ruangMarkas, salin, kemeja, gelap, arahKamera, pinjam, motor, naikMotor, motorBaru, naikkan, kuntilanak, pocong, siapkanJumadi, siapkanPemeran, aturTamu, jadwal, hangatkan, partikel, lampu, rumahGang, tanaman, kamera, semulaWarga, dandani, bubarPreman, jamLihat }) {
  let m = null, degup = 0, tik = 0, ditawarkan = null, nanti = null;      // nanti: yang terjadi sesudah percakapan pembuka selesai
  const jarak = (p) => hypot(p.x - hero.position.x, p.z - hero.position.z);

  // ---- orangnya -----------------------------------------------------------------------------------------
  function taruh(id, x, z, h) { const p = warga[id]; if (p.state === 'riding') p.leave(); p.handsUp(false); p.state = 'free'; p.position.set(x, 0, z); tembok(p.position, .3); p.position.y = tinggi(p.position.x, p.position.z); p.heading = h; p.speed = 0; p.misi = true; p.object.visible = true; for (const c of p.object.children) c.visible = true; return p; }
  function sembunyikan(id) { const p = warga[id]; const f = laga.semua.find((q) => q.id === id); if (f) laga.lepas(f); if (p.state === 'riding') p.leave(); p.state = 'free'; p.handsUp(false); p.object.visible = p.misi = false; }
  const lihat = (p, r) => { const dx = hero.position.x - p.x, dz = hero.position.z - p.z, d = hypot(dx, dz); return d < r && (d < .6 || pandang({ x: p.x, y: 1.1, z: p.z }, { x: dx / d, y: 0, z: dz / d }, d) > d - .3); };
  function gerak(p, x, z, k, dt) {
    const dx = x - p.position.x, dz = z - p.position.z, d = hypot(dx, dz); if (k > 0 && d > .12) p.move(dx / d * k, dz / d * k, k * 3.9 > 1.7); else p.move(0, 0);
    if (k > 0 && k * 3.9 <= 1.7 && d > .12) p.move(dx / d * k * 2.69, dz / d * k * 2.69, false); gerakkan(p, dt); tembok(p.position, .24); p.position.y = tinggi(p.position.x, p.position.z); return d;
  }
  const hadap = (p, x, z, dt, c = 7) => { p.heading += belok(p.heading, atan2(x - p.position.x, z - p.position.z)) * min(1, dt * c); };
  /** Mengejar lewat jejak pemain, jadi selalu lewat jalan yang memang bisa dilalui. */
  function ikuti(p, q, k, dt, rapat = 0) {
    const J = m.jejak, d = jarak(p.position), jelas = d < 6 && lihat(p.position, 7); if (jelas) q.i = J.length - 1;
    while (q.i < J.length - 1 && hypot(J[q.i][0] - p.position.x, J[q.i][1] - p.position.z) < .9) q.i++;
    const [x, z] = jelas ? [hero.position.x, hero.position.z] : J[q.i], a = p.position.x, b = p.position.z; gerak(p, x, z, d < rapat ? 0 : k, dt);
    q.macet = d >= rapat && k > 0 && hypot(p.position.x - a, p.position.z - b) < .3 * dt ? (q.macet ?? 0) + dt : 0; if (q.macet > 1) { q.macet = 0; p.position.set(J[q.i][0], 0, J[q.i][1]); }
  }
  function rekam() { const { x, z } = hero.position, a = m.jejak.at(-1); if (!a || hypot(x - a[0], z - a[1]) > .5) m.jejak.push([x, z]); }

  // ---- pandangan penjaga: kipas di tanah, terpotong oleh lapak ---------------------------------------------
  const kipas = [0, 1].map(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((JURI + 2) * 3), 3)); g.setIndex(Array.from({ length: JURI }, (_, i) => [0, i + 1, i + 2]).flat()); const k = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: .28, depthWrite: false, side: THREE.DoubleSide })); k.frustumCulled = false; k.visible = false; scene.add(k); return k; });
  function gambarKipas(k, p, r, nilai) {
    const a = k.geometry.attributes.position; a.setXYZ(0, p.position.x, .05, p.position.z);
    for (let i = 0; i <= JURI; i++) { const s = p.heading - SUDUT + i / JURI * SUDUT * 2, d = { x: sin(s), y: 0, z: cos(s) }, n = pandang({ x: p.position.x, y: 1.1, z: p.position.z }, d, r); a.setXYZ(i + 1, p.position.x + d.x * n, .05, p.position.z + d.z * n); }
    a.needsUpdate = true; k.material.color.setHSL(.13 * (1 - nilai), 1, .55); k.material.opacity = .24 + .2 * nilai; k.visible = true;
  }

  const kursi = new THREE.Mesh(new THREE.BoxGeometry(.44, .44, .44), new THREE.MeshStandardMaterial({ color: '#7a5632', roughness: .9 })); kursi.castShadow = kursi.receiveShadow = true; kursi.visible = false; scene.add(kursi);

  // ---- mulai, selesai ------------------------------------------------------------------------------------
  function bubar() { bereskan(); if (!m) return; if (m.id === 'markas') markas.selesai(); if (m.id === 'balap') balap.selesai(m); if (m.id === 'makam') makam.selesai(m); if (m.id === 'angker') angker.selesai(m); if (m.id === 'kebakaran') kebakaran.selesai(m); if (m.id === 'gelap') jalanGelap.selesai(m); if (m.id === 'cerita') cerita.selesai(m); const api = m.id === 'kebakaran'; for (const id of m.orang) sembunyikan(id); for (const k of [...kipas, kursi]) k.visible = false; ramai.pemburu.length = 0; const diCerita = m.id === 'cerita'; m = null; dodiDiLuar(false); hari().ambilTitipan(); if (api || diCerita) semulaWarga(); }
  async function usai(judul, isi, penutup) { const kini = m; if (penutup.length) await adegan(penutup); if (m !== kini) return; bubar(); spanduk(judul, isi, true); play.masuk(); }

  // ---- adegan pembuka dan penutup --------------------------------------------------------------------------
  const penonton = [], pemain = [];      // orang yang hanya ada untuk adegan; tetap berdiri sampai percakapannya selesai
  const panggil = (id, x, z, h) => { const p = taruh(id, x, z, h); if (!pemain.includes(id)) pemain.push(id); return p; };
  function bereskan() { for (const o of penonton) o.henti = o.rekam = 1.5 + Math.random() * 4; penonton.length = 0; for (const id of pemain) if (!m?.orang.includes(id)) sembunyikan(id); pemain.length = 0; if (!m) kursi.visible = false; }
  const H = hero.position, muka = (p, y = 1.42) => () => [p.position.x, y, p.position.z];
  /** Titik di sekitar p: maju dan ke kiri menurut arah hadapnya. */
  const sekitar = (p, maju, kiri, y) => () => [p.position.x + sin(p.heading) * maju + cos(p.heading) * kiri, y, p.position.z + cos(p.heading) * maju - sin(p.heading) * kiri];
  /** Sisi kamera yang tidak terhalang tiang atau tembok: 1 seperti yang diminta, -1 dicerminkan. */
  const sisiLega = (p, maju, kiri) => { const halangan = (s) => { let n = 0; for (let k = .25; k <= 1; k += .125) { const [x, , z] = sekitar(p, maju * k, kiri * k * s, 0)(); if (ramai.tembok(x, z)) n++; } return n; }; return halangan(-1) < halangan(1) ? -1 : 1; };
  const bicaralah = (p, lama = 2) => { p.talk(lama); };
  /** Arah yang paling lapang dari pemain. */
  function lapang(r) { let s = 0, d = 0; for (let k = 0; k < 16; k++) { const a = k / 16 * PI * 2, n = pandang({ x: H.x, y: 1.2, z: H.z }, { x: sin(a), y: 0, z: cos(a) }, r); if (n > d + .1) { d = n; s = a; } } return s; }
  /** Kumpulkan orang lewat jadi setengah lingkaran di belakang pemain. */
  function kerumuni(n, arah, r) {
    const l = ramai.orang.filter((o) => !o.aman && !o.nama && !o.diam && !o.tetap && !o.ambil && o.v).sort((a, b) => hypot(a.x - H.x, a.z - H.z) - hypot(b.x - H.x, b.z - H.z));
    for (let i = 0; i < n && l.length; i++) { const s = arah + (i / (n - 1) - .5) * 2.5, d = r + (i % 2) * .75, x = H.x + sin(s) * d, z = H.z + cos(s) * d; if (ramai.tembok(x, z)) continue; const o = l.shift(); Object.assign(o, { x, z, h: s + PI }); penonton.push(o); }
  }
  const tahan = () => { for (const o of penonton) { o.henti = o.rekam = 1; o.hadap = atan2(H.x - o.x, H.z - o.z); } };
  const menonton = (r = 12) => { for (const o of ramai.orang) if (!o.jauh && !o.diam && hypot(o.x - H.x, o.z - H.z) < r) { o.henti = o.rekam = max(o.henti ?? 0, 1); o.hadap = atan2(H.x - o.x, H.z - o.z); } };

  function bukaBukan() {
    const T = BUKA.bukan; H.set(MISI.bukan.di[0], 0, MISI.bukan.di[1]); hero.heading = PI * .5; let copet, wati, polisi; const { x, z } = H, diam = (t, dt) => { gerak(polisi, x - 1.7, z, .36, dt); tahan(); gerak(wati, 0, 0, 0, dt); };
    return [
      { lama: 2.6, teks: T[0], dari: [x + 2.6, 1.5, z - 4.4], ke: [x + .6, 1.45, z - 3.4], lihat: [x + .4, 1.15, z], lihatKe: [x - 1.5, 1.15, z + .8], mulai() { copet = panggil('copet', x + 7, z + .7, -PI / 2); }, tiap(t, dt) { if (copet.position.x > x - 1.2) gerak(copet, x - 2, z + .75, 1, dt); else gerak(copet, ...LUBANG, 1.1, dt); if (!this.kena && copet.position.x < x + .55) { this.kena = true; play.bentur(); hero.express('surprised', 3); } }, akhir() { sembunyikan('copet'); } },
      { lama: 2, teks: T[1], get wajah() { return [wati, [.45, .04, 1.3], [.32, .02, 1.0]]; }, rasa: () => [[wati, 'kaget', .8, hero]], mulai() { wati = panggil('wati', x + 3.3, z + .5, -PI / 2 - .1); play.peluit(); }, tiap(t, dt) { gerak(wati, 0, 0, 0, dt); } },
      { lama: 2, teks: T[2], dari: [x + 1.3, 1.62, z - 1.1], ke: [x + 1.0, 1.6, z - .8], lihat: () => muka(polisi)(), rasa: () => [[polisi, 'kecut', .8, hero]], mulai() { kerumuni(8, 0, 2.9); polisi = panggil('polisi', x - 6.5, z - .2, PI / 2); hero.heading = -PI / 2; }, tiap: diam },
      { lama: 2, teks: T[3], wajah: [hero, [.36, .02, 1.0], [.28, .02, .82]], rasa: () => [[hero, 'memohon', 1, wati]], tiap: diam },
      { lama: 3, teks: T[4], hening: 1, get wajah() { return [wati, [-.36, .03, 1.05], [-.26, .02, .8]]; }, rasa: () => [[wati, 'sedih', 1, hero]], tiap: diam },
      { lama: 3.4, teks: T[5], rasa: () => [[hero, 'cemas', 1, null]], dari: [x + 3.2, 1.7, z - 3.4], ke: [x - 2.6, 2.6, z - 4.2], lihat: [x, 1.2, z], tiap(t, dt) { tahan(); gerak(polisi, x - 1.7, z, .36, dt); hadap(polisi, x, z, dt); gerak(wati, 0, 0, 0, dt); } },
    ];
  }
  function bukaDodi() {
    const T = BUKA.dodi, Z = -29.6, pusat = [0, 0, -28]; let a, b, d; const seret = (dt) => { gerak(b, .55, -14, .33, dt); gerak(d, -.25, -14, .33, dt); gerak(a, -.6, -14, .33, dt); kursi.position.set(b.position.x + sin(b.heading) * .42, 1.02, b.position.z + cos(b.heading) * .42); };
    return [
      { pusat, lama: 2.4, teks: T[0], dari: [.75, 1.7, -24.6], ke: [.7, 1.6, -26], lihat: [-.6, 1.25, Z], mulai() { dodiDiLuar(true); a = panggil('codet', -.15, Z + .75, -PI / 2 - .5); b = panggil('gondrong', .35, Z - .55, -PI / 2 + .3); d = panggil('dodi', -1.1, Z, PI / 2); d.express('surprised', 9); }, tiap(t, dt) { for (const p of [a, b, d]) gerak(p, 0, 0, 0, dt); } },
      { pusat, lama: 2, teks: T[1], dari: [-1.25, 1.62, Z - .5], ke: [-1.2, 1.6, Z - .3], lihat: () => muka(a, 1.45)(), mulai() { a.talk(2); }, tiap(t, dt) { for (const p of [a, b, d]) gerak(p, 0, 0, 0, dt); } },
      { pusat, lama: 3, teks: T[2], dari: () => [.7, 1.5, d.position.z + 3.2], ke: () => [.5, 1.5, d.position.z + 2.3], lihat: () => [d.position.x + .15, 1.3, d.position.z], mulai() { d.position.set(-.3, 0, Z + 1.7); a.position.set(-.55, 0, Z + .75); b.position.set(.55, 0, Z + .55); for (const p of [a, b, d]) p.heading = 0; kursi.visible = true; d.talk(3); }, tiap(t, dt) { seret(dt); } },
      { pusat: [-26, 0, 44], cahaya: 2.6, lama: 2.6, teks: T[3], dari: [-28.2, 2.5, 44.3], ke: [-25.6, 1.9, 44.3], lihat: [MISI.dodi.kursi[0], .9, MISI.dodi.kursi[1]], mulai() { duduk(d); a.position.set(-23.2, 0, 43.6); a.heading = -PI / 2; b.position.set(-23, 0, 45); b.heading = PI; }, tiap(t, dt) { gerak(a, 0, 0, 0, dt); gerak(b, 0, 0, 0, dt); d.update(dt); }, },
      { pusat: [-26, 0, 44], cahaya: 2.7, lama: 5, teks: T[4], pudar: .7, get wajah() { return [d, [.36, .04, .95], [.24, .02, .7]]; }, rasa: () => [[d, 'cemas', 1, a]], saat: [[2, () => rasakan(d, 'tahan')], [2.4, () => tatap(d, null)]], tiap(t, dt) { gerak(a, 0, 0, 0, dt); gerak(b, 0, 0, 0, dt); d.update(dt); }, akhir() { d.leave?.(); d.state = 'free'; kursi.visible = false; dodiDiLuar(false); for (const id of ['codet', 'gondrong', 'dodi']) sembunyikan(id); } },
    ];
  }
  /** Dudukkan Dodi di kursinya, di pojok belakang pasar. */
  function duduk(p) { const [x, z, h] = MISI.dodi.kursi; p.position.set(x, 0, z); p.heading = h; p.sit({ position: new THREE.Vector3(x, 0, z), heading: h }); for (let i = 0; i < 90 && p.state !== 'sitting'; i++) p.update(.1); kursi.position.set(x, .22, z); kursi.visible = true; }
  /** Bu Wati di depan pemain sesudah copetnya beres, atau sendirian di pojok pasar. */
  function tutupCopet(cara) {
    const T = TUTUP[cara], c = m.copet, s = lapang(12), arah = [sin(s), cos(s)], jauh = (n, y, kiri = 0) => [H.x + arah[0] * n + arah[1] * kiri, y, H.z + arah[1] * n - arah[0] * kiri], di = (n, kiri = 0) => { const [x, , z] = jauh(n, 0, kiri); return [x, z]; }; c.handsUp(false); let a, b, w;
    const datang = () => { w = panggil('wati', ...di(1.35), s + PI); hero.heading = s; }, bicaraWati = (lain) => ({ hening: 1.2, lagu: .7, get wajah() { return [w, [-.36, .03, 1.0], [-.26, .02, .76]]; }, tiap(t, dt) { gerak(w, 0, 0, 0, dt); }, ...lain });
    const kamu = (teks, rasa, lain) => ({ lama: 4.4, teks, lagu: .7, pudar: .8, get wajah() { return [hero, [.34, .02, 1.0], [.24, .02, .78]]; }, rasa: () => [[hero, rasa, .9, null]], tiap(t, dt) { if (w) gerak(w, 0, 0, 0, dt); }, ...lain });
    if (cara === 'lepas') return [
      { lama: 3.6, teks: T[0], dari: jauh(-2.2, 1.9, .7), ke: jauh(-2.8, 2.3, .9), lihat: () => muka(c, 1.2)(), rasa: () => [[c, 'senang', .9]], mulai() { c.position.set(...jauh(1.2, 0)); }, tiap(t, dt) { if (t < 1.7) gerak(c, ...di(12), .9, dt); else { hadap(c, H.x, H.z, dt); gerak(c, 0, 0, 0, dt); } }, akhir() { sembunyikan('copet'); } },
      bicaraWati({ lama: 5, teks: T[1], hitam: .5, mulai: datang, rasa: () => [[w, 'haru', 1, sekitar(w, .4, 0, 1.0)().reduce((v, n, i) => v.setComponent(i, n), new THREE.Vector3())]], saat: [[2.6, () => { rasakan(w, 'haru'); tatap(w, hero); }]] }),
      kamu(T[2], 'haru'),
    ];
    if (cara === 'serah') return [
      { lama: 3.4, teks: T[0], dari: jauh(7, 1.6, 2.2), ke: jauh(6.8, 1.9, 1.2), lihat: jauh(1.8, 1.1, .4), mulai() { a = panggil('polisi', ...di(1.5, 1), s); c.position.set(...jauh(1.4, 0, .1)); c.heading = s; }, tiap(t, dt) { menonton(); gerak(a, ...di(4.3, 1.2), .3, dt); gerak(c, ...di(4.3, .1), .3, dt); } },
      { lama: 3.4, teks: T[1], hening: 1, lagu: .6, dari: () => sekitar(c, 1.5, .45, 1.5)(), ke: () => sekitar(c, 1.25, .35, 1.48)(), lihat: () => muka(c, 1.46)(), fov: [34, 32], buka: .01, rasa: () => [[c, 'memohon', 1, a]], saat: [[2.2, () => { rasakan(c, 'sedih'); tatap(c, null); }]], tiap(t, dt) { gerak(a, 0, 0, 0, dt); gerak(c, 0, 0, 0, dt); }, akhir() { sembunyikan('copet'); sembunyikan('polisi'); } },
      bicaraWati({ lama: 4, teks: T[2], hitam: .5, mulai: datang, rasa: () => [[w, 'sedih', .9, hero]] }),
      kamu(T[3], 'kecut'),
    ];
    return [
      { lama: 3.4, teks: T[0], dari: jauh(9.5, 1.75, .9), ke: jauh(8.6, 1.7, .5), lihat: [H.x, 1.2, H.z], mulai() { a = panggil('codet', ...di(7.6, .9), s + PI); b = panggil('gondrong', ...di(7.6, -.5), s + PI); }, tiap(t, dt) { for (const p of [a, b, c]) gerak(p, 0, 0, 0, dt); }, akhir() { for (const id of ['copet', 'codet', 'gondrong']) sembunyikan(id); } },
      bicaraWati({ lama: 5.4, teks: T[1], hitam: .6, mulai: datang, rasa: () => [[w, 'cemas', .9, sekitar(w, .4, 0, 1.0)().reduce((v, n, i) => v.setComponent(i, n), new THREE.Vector3())]], saat: [[2.4, () => { rasakan(w, 'sedih'); tatap(w, null); }]] }),
      kamu(T[2], 'tahan', { rasa: () => [[hero, 'tahan', 1, w]], saat: [[2.6, () => tatap(hero, null)]] }),
    ];
  }
  function tutupDodi() {
    const d = m.dodi, t0 = warga.tini, T = TUTUP.dodi, baik = (hari().s.ibu ?? hari().s.tanda.ibu) !== 'jujur', diam = (t, dt) => gerak(d, 0, 0, 0, dt), dekat = (p, sisi, teks, lama, rasa, lain) => ({ lama, teks, lagu: .8, cahaya: p === d ? 2.5 : 1.7, get wajah() { return [p, [sisi, .02, .95], [sisi * .75, .02, .74]]; }, rasa: () => rasa, tiap: diam, ...lain });
    return [
      { lama: 2.2, teks: T[0], dari: sekitar(d, 1.7, .5, 1.5), ke: sekitar(d, 1.4, .3, 1.48), lihat: muka(d), rasa: () => [[d, 'kecut', .9, t0]], mulai() { hadap(d, t0.position.x, t0.position.z, 1); }, tiap: diam },
      ...t0.object.visible ? [{ lama: 3, teks: T[1], get wajah() { return [t0, [.3, .06, 1.35], [.24, .04, 1.15]]; }, fov: [36, 33], hening: .9, pudar: .5, rasa: () => [[t0, 'haru', .8, d]], tiap: diam }] : [],
      dekat(d, .34, T[2], 3.6, [[d, 'sedih', .9, null]], { hitam: .5, hening: 1.2, mulai() { const [x, z] = [H.x - d.position.x, H.z - d.position.z], n = hypot(x, z) || 1; d.position.set(H.x - x / n * 1.1, d.position.y, H.z - z / n * 1.1); hero.heading = atan2(-x, -z) + .5; d.heading = atan2(x, z) - .5; tatap(d, null); }, saat: [[1.6, () => tatap(d, hero)]] }),
      dekat(hero, -.34, TUTUP.dodiKamu[baik ? 'baik' : 'jujur'], 3.6, [[hero, baik ? 'tahan' : 'senyum', .9, d]], { hening: 1.2, saat: [[2.2, () => rasakan(hero, 'haru')]] }),
      dekat(d, .34, T[3], 4, [[d, 'haru', 1, hero]], { hening: 1.6, saat: [[2.4, () => tatap(d, null)]] }),
      { lama: 4.4, teks: T[4], lagu: .8, pudar: 1, dari: [-1.35, 2.3, .9], ke: [-1.9, 2.7, 2.2], lihat: [1.0, 1.15, -3.0], rasa: () => [[d, 'senyum', .7, hero], [hero, 'senyum', .7, d]], tiap: diam },
    ];
  }

  /** Dodi membungkuk, membuka simpul di kakinya, lalu berdiri. */
  function lepasTali() {
    const d = m?.dodi; if (!d) return; const tali = new THREE.Group(), bahan = new THREE.MeshStandardMaterial({ color: '#d8436f', roughness: .55 }), lilit = [0, 1, 2, 3].map((i) => { const l = new THREE.Mesh(new THREE.TorusGeometry(.215, .008, 6, 40).rotateX(PI / 2), bahan); l.scale.x = 1.16; l.position.y = i * .02; l.rotation.set((i % 2 - .5) * .1, 0, (i - 1.5) * .06); tali.add(l); return l; });
    const simpul = new THREE.Mesh(new THREE.TorusKnotGeometry(.022, .008, 48, 6), bahan), ekor = [-1, 1].map((s) => { const e = new THREE.Mesh(new THREE.CylinderGeometry(.005, .004, .13, 6), bahan); e.position.set(s * .04, -.03, .235); e.rotation.set(-.5, 0, s * .7); return e; }); simpul.position.set(0, .03, .222); tali.add(simpul, ...ekor); scene.add(tali);
    let arahnya = 0; const sisi = () => (arahnya ||= sisiLega(d, 2.3, 1.5)); const kaki = new THREE.Vector3(), satu = new THREE.Vector3(); let T = 0, lepas = 0, k = 0; const mata = () => { d.object.updateMatrixWorld(true); d.bones.LeftFoot.getWorldPosition(kaki); d.bones.RightFoot.getWorldPosition(satu); return kaki.add(satu).multiplyScalar(.5); };
    const jalan = (turun) => (t, dt) => { T += dt; d.update(dt); hero.move(0, 0); k = jepit(k + (turun ? dt : -dt) * 1.7, 0, 1); const s = k * k * (3 - 2 * k), g = sin(T * 13) * .035 * (lepas ? 0 : 1); bungkuk(d, min(1, s * (.97 + g))); pose(d, 'ikatan', s);
      if (!lepas) { const a = mata(); tali.position.set(a.x, a.y + .13, a.z); tali.rotation.set(g * 1.4, d.heading, g * 2); simpul.scale.setScalar(1 + abs(g) * 9); } else { lepas = min(1, lepas + dt * 2.4); const u = lepas * lepas; tali.position.y = kaki.y + .13 - (kaki.y + .12) * u; lilit.forEach((l, i) => { l.scale.set(1.16 + u * (.12 + i * .07), 1, 1 + u * (.12 + i * .09)); l.position.y = i * .02 * (1 - u * .7); l.position.x = u * (i - 1.5) * .03; }); simpul.visible = false; ekor.forEach((e, i) => { e.rotation.x = -.5 - u; e.position.y = -.03 * (1 - u); e.position.x = (i ? 1 : -1) * (.03 + u * .1); }); } };
    d.update(0); pose(d, 'ikatan', .001); mata();
    return adegan([
      { lama: 3.4, teks: TALI[0], cahaya: 4, hitam: .3, dari: () => sekitar(d, 2.0, 1.0 * sisi(), .8)(), ke: () => sekitar(d, 1.8, .9 * sisi(), .72)(), lihat: () => [kaki.x, .42, kaki.z], fov: [42, 39], tiap: jalan(true), saat: [[2.7, () => { lepas = .01; }]] },
      { lama: 3, teks: TALI[1], cahaya: 4, dari: () => sekitar(d, 2.3, 1.5 * sisi(), 1.2)(), ke: () => sekitar(d, 2.1, 1.3 * sisi(), 1.45)(), lihat: () => [d.position.x, 1.0 + .2 * (1 - k), d.position.z], fov: [48, 42], rasa: () => [[d, 'senyum', .8, hero]], tiap: jalan(false), saat: [[.9, () => d.stand()]] },
    ]).then(() => { scene.remove(tali); for (const o of [...lilit, simpul, ...ekor]) o.geometry.dispose(); bahan.dispose(); bungkuk(d, 0); d.stand(); });
  }
  /** Om Gun di terminal: sebelum tawarannya, dan sesudah jawabanmu. */
  function adeganGun(nama) {
    if (nama === 'misi-tali') return lepasTali(); if (nama === 'misi-perbaiki') return kebakaran.perbaiki();
    const g = hari(), T = GUN[nama], buka = nama === 'gun-undang'; if (buka && g.s.misi.tonton.gun) return; const p = panggil('gun', ...GUN_DI, 0), diam = (t, dt) => gerak(p, 0, 0, 0, dt); p.heading = atan2(H.x - p.position.x, H.z - p.position.z); hero.heading = p.heading + PI;
    const kamu = (teks, rasa, lalu) => ({ lama: 5, teks, pudar: buka ? 0 : 1, get wajah() { return [hero, [-.36, .02, 1.05], [-.26, .02, .78]]; }, rasa: () => [[hero, rasa, .9, p]], saat: [[2.6, () => { rasakan(hero, lalu); if (!buka) tatap(hero, null); }]], tiap: diam });
    if (buka) g.s.misi.tonton.gun = true;
    return adegan(buka ? [{ lama: 4.6, teks: T[0], hitam: .5, dari: sekitar(p, 3.4, -1.3, 1.25), ke: sekitar(p, 2.3, -.8, 1.3), lihat: muka(p, 1.4), fov: [40, 34], fokus: () => p, rasa: () => [[p, 'senyum', .7, null]], tiap: diam }, kamu(T[1], 'cemas', 'tahan')]
      : [...nama === 'gun-pegang' ? [{ lama: 2.6, dari: sekitar(p, 1.5, .4, 1.5), ke: sekitar(p, 1.2, .3, 1.5), lihat: muka(p, 1.45), fov: [34, 32], buka: .01, rasa: () => [[p, 'senang', .8, hero]], tiap: diam }] : [], { ...kamu(T[0], nama === 'gun-pegang' ? 'kecut' : 'cemas', 'tahan'), lagu: .6 }]).then(() => { sembunyikan('gun'); aturTamu(); });      // yang menunggu di terminal langsung kembali ke tempatnya
  }

  // ---- warga dan teman --------------------------------------------------------------------------------------
  const undi = (l) => l[Math.floor(Math.random() * l.length)];
  /** Orang yang kamu lewati: berhenti, menoleh, merekam. Yang melihatmu bersembunyi menolong atau menunjuk, menurut nama baikmu. */
  function wargaBereaksi(dt) {
    m.ribut = (m.ribut ?? 1.5) - dt; m.saksi = (m.saksi ?? 2) - dt; m.tahu = max(0, (m.tahu ?? 0) - dt); m.bingung = max(0, (m.bingung ?? 0) - dt); let dekat = null, D = 9;
    for (const o of ramai.orang) { if (o.jauh || o.nama || o.aman) continue; const d = hypot(o.x - H.x, o.z - H.z); if (d < D) { D = d; dekat = o; } if (d < 7 && d > 1.3 && !o.diam && !(o.henti > 0)) { o.henti = 1.6 + Math.random(); o.hadap = atan2(H.x - o.x, H.z - o.z); if (Math.random() < .6) o.rekam = o.henti; } else if (o.henti > 0 && d < 12) o.hadap = atan2(H.x - o.x, H.z - o.z); }
    if (!dekat) return;
    if (m.buta > 1 && m.saksi < 0 && (m.saksiKe ?? 0) < 2) {
      const sikap = sikapWarga(hari()); m.saksi = 7; if (sikap !== 'rekam') { m.saksiKe = (m.saksiKe ?? 0) + 1; m.ribut = 3; celetuk('warga', undi(TERIAK[sikap])); if (sikap === 'tunjuk') { m.tahu = 3; m.lolos = max(0, m.lolos - .25); kabar('Ada yang menunjukmu. Namamu sedang buruk di sini', 'buruk'); } else { m.bingung = 3.5; m.lolos = min(1, m.lolos + .25); kabar('Warga mengarahkan polisi ke jalan lain', 'baik'); } return; }
    }
    if (m.ribut < 0 && D < 5) { m.ribut = 5 + Math.random() * 3; celetuk('warga', undi(TERIAK[D < 2.4 ? 'minggir' : 'rekam'])); }
  }
  /** Bu Tini menyembunyikanmu di warungnya. */
  const sembunyi = () => { const g = hari(), kini = m; if (!tiniMau(g)) { kini.ditolak = true; return void celetuk('tini', SEMBUNYI.tolak); } const t = warga.tini, a = m.pengejar[0].p, b = m.pengejar[1].p;
    return void adegan([
      { lama: 2.2, teks: ['tini', SEMBUNYI.mau], dari: () => [H.x - .6, 1.6, H.z + 1.1], lihat: () => muka(t, 1.35)(), mulai() { t.talk(2.5); }, tiap(q, dt) { for (const p of [a, b]) gerak(p, 0, 0, 0, dt); } },
      { lama: 2.6, teks: ['tini', SEMBUNYI.polisi], dari: [-1.3, 1.5, -5.4], ke: [-1.2, 1.55, -4.9], lihat: [.7, 1.25, -1.6], mulai() { hero.object.visible = false; a.position.set(.3, 0, 1.6); b.position.set(-.5, 0, 2.2); t.talk(2.5); }, tiap(q, dt) { gerak(a, .5, -1.4, .4, dt); gerak(b, -.4, -.8, .4, dt); }, akhir() { hero.object.visible = true; a.position.set(6, 0, 3); b.position.set(7, 0, 3); } },
    ]).then(() => { if (m === kini) { m.lolos = 1; m.disembunyikan = true; } }); };
  function mulaiKabur(lepas = 0) {
    const s = sin(hero.heading), c = cos(hero.heading); m = { id: 'bukan', tahap: 'kabur', t: 0, orang: ['polisi', 'polisi2'], jejak: [[hero.position.x, hero.position.z]], lolos: 0, buta: 0, kena: 0, lepas };
    m.pengejar = m.orang.map((id, n) => ({ p: taruh(id, hero.position.x - s * (5 + n) + c * (n - .5) * 1.6, hero.position.z - c * (5 + n) - s * (n - .5) * 1.6, hero.heading), i: 0 })); play.peluit(); celetuk('polisi', 'Berhenti! Tangan di atas!'); kabar('Lari! Masuk ke antara lapak pasar atau ke dalam gang'); hari().s.tenaga = max(hari().s.tenaga, 45);
  }
  function ajakMisi(node, siapa, lalu) { hero.move(0, 0); if (naik()) turun(); ajak(node, siapa)?.then(() => lalu?.()); }
  function mulaiCopet() {
    const [a, b] = MISI.copet[hari().s.misi.gagal % 2], r = rute(a, b).titik; m = { id: 'copet', tahap: 'intai', t: 0, orang: ['copet'], jejak: [], jalur: [...r, b], i: 1, lari: 0, gesit: 0, istirahat: 0 }; m.copet = taruh('copet', a[0], a[1], 0);
  }
  function mulaiDodi() {
    const g = hari(), q = g.s.misi, bagi = q.bukan === 'bagi'; m = { id: 'dodi', tahap: 'susup', t: 0, orang: ['codet', 'gondrong', 'dodi'], jejak: [], pandang: bagi ? 10.5 : 8.5, alarm: false, tumbang: 0, panci: new Set(), polisi: q.bukan === 'serah', buku: false }; g.s.tenaga = max(g.s.tenaga, 55);
    const rutin = [q.bukan === 'lepas' ? [[-55, 16.2], [-49.6, 16.2]] : [[-43.8, 23.5], [-26.4, 23.5], [-26.4, 30.5], [-43.8, 30.5]], [[-26.4, 37.5], [-38, 37.5], [-38, 44.4], [-26.4, 44.4]]];
    m.jaga = ['codet', 'gondrong'].map((id, n) => ({ id, p: taruh(id, ...rutin[n][0], 0), rutin: rutin[n], n: 1, curiga: 0, mode: 'rutin', diam: 0, i: 0, kipas: kipas[n] }));
    m.dodi = taruh('dodi', ...MISI.dodi.kursi); duduk(m.dodi); dodiDiLuar(true); m.ekor = { i: 0 }; if (q.bukan === 'lepas') celetuk('copet', 'Yang bertato sudah saya ajak ke depan, Bang. Pojoknya tinggal satu.');
  }
  function alarm() { if (!m || m.id !== 'dodi' || m.alarm) return; m.alarm = true; m.tA = 0; for (const j of m.jaga) { j.mode = 'kejar'; j.i = max(0, m.jejak.length - 1); j.jalan = jarak(j.p.position) > 8 ? lorong([j.p.position.x, j.p.position.z], [hero.position.x, hero.position.z]) : null; j.kipas.visible = false; } play.peluit(); celetuk('preman', m.tahap === 'lari' ? 'Kursinya kosong! Kejar!' : 'Siapa itu?! Sini kamu!'); if (m.tahap === 'lari') kabar('Bawa Dodi ke warung Bu Tini!', 'buruk'); else kabar('Ketahuan! Lawan, atau lari dan putuskan pandangan mereka', 'buruk');
    if (m.tahap === 'lari' && hari().s.misi.bukan === 'lepas') { m.tutup = 5; setTimeout(() => m?.tutup > 0 && celetuk('copet', CEPOT), 1300); } }

  const markas = buatMarkas({ kini: () => m, mulai: (baru) => (m = baru), bubar, usai, taruh, sembunyikan, gerak, hadap, ikuti, rekam, lihat, gambarKipas, kipas, ajakMisi, adegan, muka, sekitar, hero, warga, ruangan: ruangMarkas, salin, kemeja, gelap, hari, celetuk, kabar, play, spanduk, naik, bis, arahKamera, pinjam });

  const balap = buatBalap({ adegan, sekitar, kini: () => m, mulai: (baru) => (m = baru), bubar, usai, taruh, ajakMisi, hero, warga, ramai, hari, celetuk, kabar, play, spanduk, gelap, naik, turun, motor, naikMotor, motorBaru, naikkan, tembok, arahKamera });

  const makam = buatMakam({ scene, adegan, sekitar, kini: () => m, mulai: (baru) => (m = baru), bubar, usai, taruh, sembunyikan, gerak, hadap, lihat, gambarKipas, kipas, ajakMisi, hero, warga, hari, celetuk, kabar, play, spanduk, gelap, arahKamera, naik, turun, kuntilanak, pocong, siapkanJumadi });

  const angker = buatAngker({ scene, adegan, sekitar, kini: () => m, mulai: (baru) => (m = baru), bubar, usai, taruh, sembunyikan, gerak, hadap, ajakMisi, hero, warga, hari, celetuk, kabar, play, spanduk, gelap, arahKamera, naik, turun, siapkanPemeran });

  const kebakaran = buatKebakaran({ scene, adegan, sekitar, kini: () => m, mulai: (baru) => (m = baru), bubar, usai, taruh, sembunyikan, gerak, hadap, ikuti, rekam, ajakMisi, hero, warga, ramai, hari, celetuk, kabar, play, spanduk, gelap, arahKamera, naik, turun, pinjam, jadwal, hangatkan, partikel, lampu, rumahGang, tanaman, kamera }); kebakaran.kembali = semulaWarga;

  const jalanGelap = buatGelapMisi({ kini: () => m, mulai: (baru) => (m = baru), bubar, taruh, sembunyikan, ajakMisi, hero, warga, laga, hari, pandang, celetuk, kabar, play, spanduk, naik, turun, bis, dandani, bubarPreman });

  const cerita = buatMisiCerita({ kini: () => m, mulai: (baru) => (m = baru), bubar, taruh, gerak, hadap, ikuti, rekam, lihat, gambarKipas, kipas, hero, warga, hari, celetuk, kabar, play, spanduk, arahKamera, naik, turun, pinjam, jamLihat });

  // ---- langkah tiap misi ---------------------------------------------------------------------------------
  function kabur(dt) {
    rekam(); wargaBereaksi(dt); const kini = m, J = m.jejak, terlihat = m.tahu > 0 || !m.bingung && m.pengejar.some((q) => lihat(q.p?.position ?? q, bis() ? 16 : 26)); m.buta = terlihat ? 0 : m.buta + dt; m.terlihat = terlihat; m.lolos = jepit(m.lolos + (terlihat ? -dt * .25 : dt / 5), 0, 1); let dekat = false;
    for (const q of m.pengejar) {
      if (q.p) { ikuti(q.p, q, m.t < 1.4 ? 0 : m.bingung ? .25 : m.buta > 1.5 ? .5 : m.t < 14 ? .94 : .86, dt); dekat ||= jarak(q.p.position) < 1.15 && !naik() && !bis(); continue; }
      // yang naik motor ikut jejak juga, tapi lebih cepat
      q.v = min(q.v + 1.8 * dt, m.buta > 1.5 ? 1.6 : naik() ? 8.6 : 4.9); let sisa = q.v * dt; while (sisa > 0 && q.i < J.length - 1) { const [x, z] = J[q.i + 1], d = hypot(x - q.x, z - q.z), n = min(1, sisa / (d || 1e-6)); if (sempit(x, z)) { q.v = 0; if (!m.sempit) { m.sempit = true; kabar('Motor polisi tidak bisa masuk ke sini', 'baik'); } break; } if (d > .05) { const b = belok(q.h, atan2(x - q.x, z - q.z)); q.h += b * min(1, dt * 7); if (Math.abs(b) > .5) q.v = min(q.v, 2.4); } q.x += (x - q.x) * n; q.z += (z - q.z) * n; sisa -= d; if (n < 1) break; q.i++; }
      ramai.pemburu.push(q); dekat ||= jarak(q) < 1.8 && !bis();
    }
    if (m.t > 10 && m.pengejar.length < 3 && J.length > 56) { const [x, z] = J[J.length - 56]; m.pengejar.push({ x, z, h: 0, v: 3, i: J.length - 56 }); play.peluit(); celetuk('polisi', 'Unit motor! Lewat sini!'); }
    m.kena = dekat ? m.kena + dt : max(0, m.kena - dt);
    if (m.kena > .4) { play.bentur(); for (const { p } of m.pengejar) if (p) { p.move(0, 0); const d = jarak(p.position) || 1; if (d < 1.15) { p.position.x += (p.position.x - hero.position.x) / d * (1.15 - d); p.position.z += (p.position.z - hero.position.z) / d * (1.15 - d); } hadap(p, hero.position.x, hero.position.z, 1); } ajakMisi(tertangkap(hari(), (cara) => { kini.hasil = cara; }, !m.lepas), 'polisi', () => { if (m !== kini) return; if (kini.hasil === 'lagi') { mulaiKabur(1); } else keCopet(); }); return; }
    if (m.lolos >= 1) { play.masuk(); ajakMisi(lolos(hari()), null, () => { if (m === kini) keCopet(); }); }
  }
  /** Mas Yanto menitipkan motornya di depan pasar, kalau kalian cukup akrab dan kamu sedang tidak punya motor. */
  function titipan(g) { const s = g.s; if (s.motor.ada || s.curian || s.sewaan || s.dekat.yanto < YANTO.dekat) return; g.titipMotor(MISI.dodi.masuk[0], 10.2, -PI / 2); setTimeout(() => m?.id === 'dodi' && celetuk('yanto', YANTO.siap), 2600); }
  /** Tahap kedua: copetnya ditandai di peta. */
  function keCopet() { bubar(); const g = hari(); if (g.s.misi.bukan !== 'copet') lepasPolisi(g, 'jelas'); g.s.tuju = { nama: 'Tudung Hijau', di: MISI.copet[g.s.misi.gagal % 2][0] }; kabar('Cari si Tudung Hijau. Tempatnya ditandai di peta', 'baik'); }
  function copet(dt) {
    const c = m.copet, d = jarak(c.position), kini = m, g = hari();
    if (m.tahap === 'intai') { gerak(c, 0, 0, 0, dt); if (d < 14) hadap(c, hero.position.x, hero.position.z, dt, 2); if (d < 9) { m.tahap = 'lari'; m.t = 0; celetuk('copet', 'Waduh. Bukan saya, Bang! Eh, belum ditanya, ya?'); kabar('Kejar!'); g.s.tenaga = max(g.s.tenaga, 45); g.s.tuju = null; } else if (d > 60) bubar(); return; }
    // dia menyentak kalau hampir kena, lalu kehabisan napas
    m.gesit -= dt; if (d < 3.4 && m.gesit < -4) { m.gesit = 2.2; celetuk('copet', ['Permisi! Permisi!', 'Aduh, Bang, larinya biasa aja!', 'Saya ada janji!'][m.lari++ % 3]); } const k = m.gesit > 0 ? 1.12 : m.gesit > -2.4 && m.lari ? .8 : d > 24 ? .5 : .94;
    const [x, z] = m.jalur[m.i], a = c.position.x, b = c.position.z, sisa = gerak(c, x, z, k, dt); if (sisa < 1.1 && m.i < m.jalur.length - 1) m.i++; else if (sisa < 1.1) m.habis = true;
    m.macet = hypot(c.position.x - a, c.position.z - b) < .3 * dt ? (m.macet ?? 0) + dt : 0; if (m.macet > .8 && !m.habis) { m.macet = 0; const n = 1.2 / max(1.2, sisa); c.position.x += (x - c.position.x) * n; c.position.z += (z - c.position.z) * n; }
    if (d < (naik() ? 2.3 : 1.25)) { play.bentur(); c.move(0, 0); c.handsUp(); hadap(c, hero.position.x, hero.position.z, 1); return void ajakMisi(copetKena(g, (isi) => { kini.isi = isi; }), 'copet', () => { if (m === kini) usai('Misi selesai: Bukan Aku', kini.isi, tutupCopet(g.s.misi.bukan)); }); }
    if (d > 60 || m.t > 80) { g.s.misi.gagal++; bubar(); g.s.tuju = { nama: 'Tudung Hijau', di: MISI.copet[g.s.misi.gagal % 2][0] }; spanduk('Dia lolos', 'Udin menandai tempat sembunyinya yang lain', false); }
  }
  function dodi(dt) {
    const g = hari(), kini = m, d = m.dodi, lari = !naik() && hero.speed > 2.4; rekam(); let kelihatan = false; m.puncak = 0; if (m.alarm) m.tA += dt; m.tutup = max(0, (m.tutup ?? 0) - dt);
    for (const j of m.jaga) {
      const p = j.p, D = jarak(p.position); if (p.laga) { if (p.laga.mode === 'jatuh') { if (!j.jatuh) m.tumbang++; j.jatuh = true; } if (!m.alarm) alarm(); kelihatan ||= !j.jatuh; j.i = m.jejak.length - 1; continue; }
      if (j.jatuh || j.mode === 'pergi') { if (p.object.visible) { gerak(p, p.position.x * 2 - hero.position.x, p.position.z * 2 - hero.position.z, 1, dt); if (D > 26 || !lihat(p.position, 40) || (j.kaburT = (j.kaburT ?? 0) + dt) > 5) p.object.visible = false; } continue; }
      const melihat = lihat(p.position, m.alarm ? 24 : m.pandang), sudut = Math.abs(belok(p.heading, atan2(hero.position.x - p.position.x, hero.position.z - p.position.z)));
      if (j.mode === 'kejar') { kelihatan ||= melihat; if (m.tutup && D > 2) { gerak(p, 0, 0, 0, dt); hadap(p, H.x, H.z, dt); continue; } if (j.jalan?.length && !(melihat && D < 7)) { if (gerak(p, ...j.jalan[0], .98, dt) < .6) j.jalan.shift(); } else { j.jalan = null; ikuti(p, j, m.tahap === 'susup' && m.buta > 2 ? .55 : D > 12 ? 1 : .92, dt, 1.3); } if (D < 1.7 && hero.state !== 'down' && !naik()) laga.tantang(j.id); continue; }
      const tampak = melihat && (sudut < SUDUT || D < 1.5); j.curiga = jepit(j.curiga + (tampak ? dt * (2.1 - 1.5 * D / m.pandang) * (lari ? 1.4 : 1) : -dt * .28), 0, 1); m.puncak = max(m.puncak, j.curiga);
      if (!tampak && lari && D < 7 && j.mode === 'rutin') { j.mode = 'periksa'; j.jalan = null; j.arah = [hero.position.x, hero.position.z]; j.diam = 2.6; if (!j.dengar) celetuk('preman', 'Siapa lari-lari?'); j.dengar = true; }
      if (tampak) { hadap(p, hero.position.x, hero.position.z, dt, 5); gerak(p, 0, 0, 0, dt); if (j.curiga >= 1) { alarm(); break; } }
      else if (j.mode === 'periksa') { const t = j.jalan?.[0]; if (t) { if (gerak(p, ...t, .5, dt) < .5) j.jalan.shift(); } else { if (j.arah) hadap(p, ...j.arah, dt, 4); gerak(p, 0, 0, 0, dt); if ((j.diam -= dt) < 0) { j.mode = 'rutin'; j.arah = null; j.jalan = lorong([p.position.x, p.position.z], j.rutin[j.n]).slice(0, 3); } } }
      else if (j.jalan?.length) { if (gerak(p, ...j.jalan[0], .36, dt) < .5) j.jalan.shift(); }
      else if (j.diam > 0) { j.diam -= dt; gerak(p, 0, 0, 0, dt); } else if (gerak(p, ...j.rutin[j.n], .36, dt) < .4) { j.n = (j.n + 1) % j.rutin.length; j.diam = 1.3; }
      if (D < 45) gambarKipas(j.kipas, p, m.pandang, j.curiga); else j.kipas.visible = false;
    }
    if (!m) return; m.buta = kelihatan ? 0 : (m.buta ?? 0) + dt; m.terlihat = kelihatan && m.alarm;
    if (m.alarm && m.polisi && m.tA > 9) { m.polisi = false; play.peluit(); celetuk('polisi', 'Nah, itu namanya laporan. Bubar! Semua bubar!'); for (const j of m.jaga) { if (j.p.laga && !j.jatuh) laga.lepas(j.p.laga); j.mode = 'pergi'; } kabar('Polisi pasar membayar utangnya', 'baik'); }
    if (m.tahap === 'susup') {
      d.update(dt); if (jarak(d.position) < 5) d.express('surprised', 1); m.bebasJaga = m.jaga.every((j) => j.jatuh || j.mode === 'pergi');
      if (m.alarm && !m.bebasJaga && m.buta > 9) { m.alarm = false; for (const j of m.jaga) if (!j.jatuh) Object.assign(j, { mode: 'periksa', curiga: 0, jalan: lorong([j.p.position.x, j.p.position.z], j.rutin[0]).slice(0, 3), diam: 1, arah: null }); kabar('Mereka kehilangan kamu dan kembali berjaga', 'baik'); }
      if (g.jam() > 23.4) { bubar(); kabar('Terlalu larut. Dodi masih di sana. Coba lagi lain malam.', 'buruk'); }
      return;
    }
    if (d.state !== 'riding') { if (naik() && jarak(d.position) < 3.5) m.bonceng = true; else { m.bonceng = false; if (d.state !== 'free') d.update(dt); else ikuti(d, m.ekor, jarak(d.position) > 5 ? 1.04 : .96, dt, 1.5); } } else if (!naik()) { d.leave(); m.bonceng = false; m.ekor.i = m.jejak.length - 1; }
    if (!m.alarm && m.kejutan === 'ponsel' && m.t > 1.8) { m.kejutan = null; celetuk('dodi', DODI.ponsel); m.t = 3.4; } if (!m.alarm && m.t > 5) alarm();
    if ((m.panik = (m.panik ?? 5) - dt) < 0) { m.panik = 7 + Math.random() * 3; if (m.panikKe === undefined && m.bonceng) celetuk('dodi', DODI.motor); else celetuk('dodi', PANIK[(m.panikKe ?? 0) % PANIK.length]); m.panikKe = (m.panikKe ?? 0) + 1; }
    const [x, z] = MISI.dodi.pulang; if (hypot(hero.position.x - x, hero.position.z - z) < 2.8 && jarak(d.position) < 5 && !laga.semua.some((f) => f.preman && f.mode === 'lawan')) { if (naik()) turun(); if (d.state === 'riding') d.leave(); kini.tahap = 'pulang'; ajakMisi(dodiPulang(g, { tumbang: m.tumbang, buku: m.buku }, (isi) => { kini.isi = isi; }), 'dodi', () => { if (m === kini) usai('Misi selesai: Jemput Dodi', kini.isi, tutupDodi()); }); }
  }

  return {
    update(dt) {
      const g = hari();
      if (!m) { markas.napas(dt); balap.napas(); makam.napas(dt); angker.napas(dt); kebakaran.napas(dt); if (!m) jalanGelap.napas(); if ((tik -= dt) > 0) return; tik = .5; markas.tunggu(); const id = misiTerbuka(g); if (id === 'copet' && hypot(MISI.copet[g.s.misi.gagal % 2][0][0] - hero.position.x, MISI.copet[g.s.misi.gagal % 2][0][1] - hero.position.z) < 45) mulaiCopet(); if (id && id !== 'copet' && ditawarkan !== id + g.s.hari) { ditawarkan = id + g.s.hari; if (id !== 'bukan' || g.s.hari > 1) kabar({ bukan: 'Ada keributan di pasar. Tandanya ★ di peta', dodi: 'Kamar Dodi terbuka dan kosong. Tanya Bu Tini', markas: 'Rani menunggu di depan ruko. Tandanya ★ di peta', balap: 'Mas Yanto masih di pangkalan. Ada yang tidak beres', kebakaran: 'Ada kebakaran di gang! Tandanya ★ di peta' }[id]); } return; }
      m.t += dt; if (m.id === 'markas') markas.update(m, dt); else if (m.id === 'balap') balap.update(m, dt); else if (m.id === 'makam') makam.update(m, dt); else if (m.id === 'angker') angker.update(m, dt); else if (m.id === 'kebakaran') kebakaran.update(m, dt); else if (m.id === 'gelap') jalanGelap.update(m); else if (m.id === 'cerita') cerita.update(m, dt); else ({ bukan: kabur, copet, dodi })[m.id](dt);
      if (m && (m.terlihat || m.puncak > .15) && (degup -= dt) < 0) { degup = m.terlihat ? .42 : .8 - .4 * m.puncak; play.degup(); }
    },
    bubar, alarm, adeganGun,
    /** Bagian cerita yang dimainkan langsung di kota, lihat misi-cerita.js. */
    cerita, get air() { return cerita.air; }, get hujan() { return cerita.hujan; },
    /** Selama percakapan: orang-orang misi tetap bernapas dan bicara, tapi tidak ke mana-mana. */
    diam(dt) { if (adegan.di?.()) return; if (m?.id === 'markas') markas.diam(m, dt); if (m?.id === 'balap') balap.diam(m, dt); if (m?.id === 'makam') makam.diam(m, dt); if (m?.id === 'kebakaran') kebakaran.diam(m, dt); if (m?.id === 'angker' && m.tahap !== 'bicara') return; tahan(); for (const id of new Set([...m?.orang ?? [], ...pemain])) { const p = warga[id]; if (!p.object.visible || p.laga || p.state === 'riding') continue; if (p.state === 'free') p.move(0, 0); p.update(dt); } },
    /** Tingkat musik tegang: 0 diam, 1 menyusup, 2 dikejar. */
    get musik() { if (!m || m.tahap === 'pulang' || m.tahap === 'intai') return 0; if (m.id === 'cerita') return cerita.tegang(m); if (m.id === 'markas') return m.tahap === 'dalam' ? 1 : m.bebas ? 0 : 2; if (m.id === 'kebakaran') return m.tahap === 'tolong' ? 2 : 0; if (m.id === 'makam') return m.tahap === 'lari' ? 2 : m.tahap === 'susup' ? 1 : 0; if (m.id === 'angker') return m.tahap === 'dalam' ? m.takut > .5 ? 2 : 1 : 0; if (m.id === 'gelap') return m.tahap === 'lawan' ? 2 : m.tahap === 'usai' ? 0 : 1; return m.id !== 'dodi' || m.alarm ? 2 : m.tahap === 'lari' || jarak(m.dodi.position) < 42 ? 1 : 0; },
    get kini() { return m; },
    /** Sedang tegang: jam berjalan pelan, dan urusan lain menunggu. */
    get tegang() { return !!m && (m.id === 'cerita' || m.id === 'bukan' || m.id === 'markas' || m.id === 'balap' || m.id === 'makam' || m.id === 'angker' || m.id === 'kebakaran' || m.id === 'gelap' && m.tahap !== 'antar' || m.tahap === 'lari' || m.id === 'dodi' && (m.alarm || jarak(m.dodi.position) < 42)); },
    get membonceng() { return !!m?.bonceng; },
    /** Yang boleh dilakukan di dekat pemain selama misi. */
    pilihan() {
      const g = hari(), { x, z } = hero.position;
      if (!m) { const id = misiTerbuka(g); if (id === 'bukan' && hypot(x - MISI.bukan.di[0], z - MISI.bukan.di[1]) < 4) return { aksi: 'Lihat keributannya', siapa: 'polisi', adegan: () => adegan(bukaBukan()), node: () => { nanti = null; return dituduh(g, (c) => { nanti = c === 'lari' ? () => mulaiKabur() : keCopet; }); }, beres: () => { bereskan(); nanti?.(); } };
        if (id === 'dodi' && hypot(x - MISI.dodi.di[0], z - MISI.dodi.di[1]) < 2.4) return { aksi: 'Tanya soal Dodi', siapa: 'tini', adegan: g.s.misi.tonton.dodi ? null : () => { g.s.misi.tonton.dodi = true; return adegan(bukaDodi()); }, node: () => { nanti = null; return dodiDibawa(g, (c) => { nanti = { jalan: () => { mulaiDodi(); spanduk('Jemput Dodi', 'Pojok belakang pasar', true); }, tebus: () => spanduk('Dodi pulang', 'Mereka tahu kamu mau membayar', true) }[c]; }); }, beres: () => { bereskan(); nanti?.(); } };
        return kebakaran.tawaran() ?? markas.tawaran() ?? balap.tawaran() ?? makam.tawaran() ?? angker.tawaran(); }
      if (m.id === 'markas') return markas.pilihan(m); if (m.id === 'makam') return makam.pilihan(m); if (m.id === 'angker') return angker.pilihan(m); if (m.id === 'kebakaran') return kebakaran.pilihan(m); if (m.id === 'gelap') return null; if (m.id === 'cerita') return cerita.pilihan(m);
      if (m.id === 'bukan' && !naik() && !m.terlihat && !m.ditolak && warga.tini.object.visible && hypot(x - MISI.dodi.di[0], z - MISI.dodi.di[1]) < 3) return { aksi: 'Sembunyi di warung', langsung: sembunyi };
      if (m.id !== 'dodi' || m.tahap !== 'susup' || naik()) return null; const kini = m;
      if (jarak(m.dodi.position) < 2.2 && !m.jaga.some((j) => j.p.laga && !j.jatuh)) return { aksi: 'Lepaskan Dodi', siapa: 'dodi', node: () => lepaskanDodi(g, (buku) => { kini.buku = buku; kini.tahap = 'lari'; kini.t = 0; kini.dodi.stand(); kini.ekor.i = kini.jejak.length - 1; kini.kejutan = kejutan(g); for (const k of kipas) k.visible = false; titipan(g); if (buku) { kini.alarm = false; alarm(); } else kabar('Keluar pelan-pelan, sebelum mereka sadar'); }) };
      const n = MISI.panci.findIndex(([a, b], i) => !m.panci.has(i) && hypot(a - x, b - z) < 1.6); if (n >= 0 && !m.alarm) return { aksi: 'Jatuhkan panci, lalu pergi', langsung: () => { m.panci.add(n); play.bentur(); setTimeout(play.bentur, 160); celetuk('preman', 'Bunyi apa itu?'); for (const j of m.jaga) if (j.mode !== 'kejar') Object.assign(j, { mode: 'periksa', jalan: lorong([j.p.position.x, j.p.position.z], MISI.panci[n]), arah: null, diam: 5 }); } };
      return null;
    },
    /** Lampu gang mati karena kebakaran; tangannya penuh; apinya dan bekasnya, tiap gambar. */
    get padam() { return kebakaran.padam; }, get bawa() { return kebakaran.bawa; }, gambar: (dt) => kebakaran.gambar(dt),
    /** Senter yang sedang dipegang pemain, atau null. */
    senter: () => angker.senter(),
    /** Boleh memukul: penjaganya dekat. */
    siaga: () => m?.id === 'gelap' ? jalanGelap.siaga(m) : m?.id === 'dodi' && m.jaga.some((j) => !j.jatuh && j.p.object.visible && jarak(j.p.position) < 3.2),
    /** Senjata yang dibawa sedang dipegang. */
    pegang: () => m?.id === 'gelap' && jalanGelap.panas(m),
    pakai: (id) => !!m?.orang.includes(id), menang() { if (m?.id === 'gelap') return jalanGelap.menang(); if (m?.id !== 'dodi') return false; hari().lawanPreman(null); kabar(m.tahap === 'susup' ? 'Jalannya terbuka. Lepaskan Dodi!' : 'Ayo, sebelum mereka bangun!', 'baik'); return true; },
    kalah() { if (m?.id === 'gelap') return jalanGelap.kalah(m); return m?.id === 'dodi' ? dodiKalah(hari()) : null; },
    /** Sesudah kalah: bangun di depan pasar. */
    ulang() { if (m?.id === 'gelap') return jalanGelap.ulang(m); if (m?.id !== 'dodi') return false; bubar(); hero.position.set(...[-38, 0, 11.6]); hero.heading = 0; spanduk('Misi gagal', 'Bu Tini masih menunggu. Coba lagi', false); return true; },
    orangnya: () => (m ? m.orang.filter((id) => warga[id].object.visible && warga[id].state !== 'riding').map((id) => warga[id].position) : []),
    sasaran() {
      if (!m) return null; if (m.id === 'markas') return markas.sasaran(m); if (m.id === 'balap') return balap.sasaran(m); if (m.id === 'makam') return makam.sasaran(m); if (m.id === 'angker') return angker.sasaran(m); if (m.id === 'kebakaran') return kebakaran.sasaran(m); if (m.id === 'gelap') return jalanGelap.sasaran(m); if (m.id === 'cerita') return cerita.sasaran(m); if (m.id === 'bukan') return m.pengejar.map((q) => q.p?.position ?? new THREE.Vector3(q.x, 0, q.z)).sort((a, b) => jarak(a) - jarak(b)).slice(0, 2).map((p) => ['Polisi', p, 2]); if (m.id === 'copet') return [['Tudung Hijau', m.copet.position, 1.95]];
      if (m.tahap !== 'susup') return [['Warung Bu Tini', new THREE.Vector3(MISI.dodi.pulang[0], 0, MISI.dodi.pulang[1]), 2.2]]; const [x0, x1, z0, z1] = tempatPasar, p = hero.position; return p.x > x0 - 3 && p.x < x1 + 3 && p.z > z0 - 1 && p.z < z1 + 2 ? [['Dodi', m.dodi.position, 1.95]] : [['Pasar', new THREE.Vector3(MISI.dodi.masuk[0], 0, MISI.dodi.masuk[1]), 2.4]];
    },
    /** Kendaraan milik misi, supaya lalu lintas mengerem. */
    kendaraan: () => (m?.id === 'balap' ? balap.kendaraan(m) : m?.id === 'kebakaran' ? kebakaran.kendaraan() : []),
    /** Untuk layar: { tugas, bar: [nama, isi 0..1, gawat] }. */
    layar() {
      if (!m) return null; if (m.id === 'markas') return markas.layar(m); if (m.id === 'balap') return balap.layar(m); if (m.id === 'makam') return makam.layar(m); if (m.id === 'angker') return angker.layar(m); if (m.id === 'kebakaran') return kebakaran.layar(m); if (m.id === 'gelap') return jalanGelap.layar(m); if (m.id === 'cerita') return cerita.layar(m); if (m.id === 'bukan') return { tugas: m.terlihat ? 'Putuskan pandangan polisi. Belok atau masuk lorong' : 'Mereka kehilangan kamu. Terus menjauh', bar: ['Lolos', m.lolos, m.terlihat] };
      if (m.id === 'copet') return { tugas: m.tahap === 'intai' ? 'Dekati si Tudung Hijau' : 'Kejar si Tudung Hijau', bar: m.tahap === 'intai' ? null : ['Waktu', jepit(1 - m.t / 80, 0, 1), false] };
      return { tugas: m.tahap !== 'susup' ? 'Bawa Dodi ke warung Bu Tini' : m.alarm && !m.bebasJaga ? 'Ketahuan! Lawan, atau sembunyi dulu' : 'Lepaskan Dodi. Jauhi pandangan penjaga', bar: m.tahap === 'susup' && !m.bebasJaga ? ['Curiga', m.alarm ? 1 : m.puncak, m.alarm || m.puncak > .5] : null };
    },
    coba: { gelap: jalanGelap.coba, kabur: () => mulaiKabur(), copet: mulaiCopet, dodi: mulaiDodi, markas: markas.mulai, balap: balap.mulai, makam: makam.mulai, adeganMakam: makam.coba, angker: angker.mulai, adeganAngker: angker.coba, kebakaran: kebakaran.mulai, adeganKebakaran: kebakaran.coba, bukaBukan: () => adegan(bukaBukan()), bukaDodi: () => adegan(bukaDodi()), tutupCopet(cara) { mulaiCopet(); return adegan(tutupCopet(cara)); }, tutupDodi() { m = { id: 'dodi', orang: ['dodi'], jaga: [], dodi: taruh('dodi', H.x + 1.2, H.z, 0) }; return adegan(tutupDodi()).then(bubar); }, tutupMarkas: markas.coba, tutupBalap: balap.coba },
  };
}
