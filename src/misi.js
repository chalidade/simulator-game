import * as THREE from 'three';
import { MISI, copetKena, dituduh, dodiDibawa, dodiKalah, dodiPulang, lepasPolisi, lepaskanDodi, lolos, misiTerbuka, tempatPasar, tertangkap } from './misi-data.js';
import { diGang, rute, tinggi } from './peta.js';

const { hypot, atan2, sin, cos, min, max, PI } = Math, jepit = (x, a, b) => min(b, max(a, x)), belok = (a, b) => atan2(sin(b - a), cos(b - a));
// lorong di antara lapak pasar: selalu bisa dilalui, lihat kota.js
const LX = [-55, -49.6, -43.8, -38, -32.2, -26.4, -20.6], LZ = [16.2, 23.5, 30.5, 37.5, 44.4], dekatnya = (l, v) => l.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));
const SUDUT = .72, JURI = 16;      // setengah lebar pandangan penjaga (radian), dan banyak garisnya
/** Terlalu sempit untuk motor polisi: di dalam gang dan di antara lapak pasar. */
export const sempit = (x, z) => diGang([x, z]) || x > tempatPasar[0] && x < tempatPasar[1] && z > 15 && z < tempatPasar[3];
/** Jalan lewat lorong dari a ke b, [x, z][]. */
export function lorong(a, b) { const ax = dekatnya(LX, a[0]), az = dekatnya(LZ, a[1]), bx = dekatnya(LX, b[0]), bz = dekatnya(LZ, b[1]); return [[ax, az], [bx, az], [bx, bz], b]; }

/**
 * Misi yang dimainkan di jalan: dikejar polisi, mengejar copet, menyusup dan membawa lari teman.
 * @param alat { scene, hero, warga, laga, ramai, hari(), tembok, pandang, ajak, celetuk, kabar, play, spanduk(judul, isi, baik), naik(), turun(), bis(), diMotor() }
 */
export function buatMisi({ scene, hero, warga, laga, ramai, hari, tembok, pandang, ajak, celetuk, kabar, play, spanduk, naik, turun, bis }) {
  let m = null, degup = 0, tik = 0, ditawarkan = null, nanti = null;      // nanti: yang terjadi sesudah percakapan pembuka selesai
  const jarak = (p) => hypot(p.x - hero.position.x, p.z - hero.position.z);

  // ---- orangnya -----------------------------------------------------------------------------------------
  function taruh(id, x, z, h) { const p = warga[id]; if (p.state === 'riding') p.leave(); p.handsUp(false); p.state = 'free'; p.position.set(x, 0, z); tembok(p.position, .3); p.position.y = tinggi(p.position.x, p.position.z); p.heading = h; p.speed = 0; p.misi = true; p.object.visible = true; for (const c of p.object.children) c.visible = true; return p; }
  function sembunyikan(id) { const p = warga[id]; const f = laga.semua.find((q) => q.id === id); if (f) laga.lepas(f); if (p.state === 'riding') p.leave(); p.state = 'free'; p.handsUp(false); p.object.visible = p.misi = false; }
  const lihat = (p, r) => { const dx = hero.position.x - p.x, dz = hero.position.z - p.z, d = hypot(dx, dz); return d < r && (d < .6 || pandang({ x: p.x, y: 1.1, z: p.z }, { x: dx / d, y: 0, z: dz / d }, d) > d - .3); };
  function gerak(p, x, z, k, dt) {
    const dx = x - p.position.x, dz = z - p.position.z, d = hypot(dx, dz); if (k > 0 && d > .12) p.move(dx / d * k, dz / d * k, k * 3.9 > 1.7); else p.move(0, 0);
    if (k > 0 && k * 3.9 <= 1.7 && d > .12) p.move(dx / d * k * 2.69, dz / d * k * 2.69, false); p.update(dt); tembok(p.position, .24); p.position.y = tinggi(p.position.x, p.position.z); return d;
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
  function bubar() { if (!m) return; for (const id of m.orang) sembunyikan(id); for (const k of [...kipas, kursi]) k.visible = false; ramai.pemburu.length = 0; m = null; }
  function usai(judul, isi) { bubar(); spanduk(judul, isi, true); play.masuk(); }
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
    m.dodi = taruh('dodi', ...MISI.dodi.kursi); { const [x, z, h] = MISI.dodi.kursi, p = m.dodi; p.position.set(x, 0, z); p.heading = h; p.sit({ position: new THREE.Vector3(x, 0, z), heading: h }); for (let i = 0; i < 90 && p.state !== 'sitting'; i++) p.update(.1); kursi.position.set(x, .22, z); kursi.visible = true; } m.ekor = { i: 0 }; if (q.bukan === 'lepas') celetuk('copet', 'Yang bertato sudah saya ajak ke depan, Bang. Pojoknya tinggal satu.');
  }
  function alarm() { if (!m || m.id !== 'dodi' || m.alarm) return; m.alarm = true; m.tA = 0; for (const j of m.jaga) { j.mode = 'kejar'; j.i = max(0, m.jejak.length - 1); j.jalan = jarak(j.p.position) > 8 ? lorong([j.p.position.x, j.p.position.z], [hero.position.x, hero.position.z]) : null; j.kipas.visible = false; } play.peluit(); celetuk('preman', m.tahap === 'lari' ? 'Kursinya kosong! Kejar!' : 'Siapa itu?! Sini kamu!'); if (m.tahap === 'lari') kabar('Bawa Dodi ke warung Bu Tini!', 'buruk'); else kabar('Ketahuan! Lawan, atau lari dan putuskan pandangan mereka', 'buruk'); }

  // ---- langkah tiap misi ---------------------------------------------------------------------------------
  function kabur(dt) {
    rekam(); const kini = m, J = m.jejak, terlihat = m.pengejar.some((q) => lihat(q.p?.position ?? q, bis() ? 16 : 26)); m.buta = terlihat ? 0 : m.buta + dt; m.terlihat = terlihat; m.lolos = jepit(m.lolos + (terlihat ? -dt * .25 : dt / 5), 0, 1); let dekat = false;
    for (const q of m.pengejar) {
      if (q.p) { ikuti(q.p, q, m.t < 1.4 ? 0 : m.buta > 1.5 ? .5 : m.t < 14 ? .94 : .86, dt); dekat ||= jarak(q.p.position) < 1.15 && !naik() && !bis(); continue; }
      // yang naik motor ikut jejak juga, tapi lebih cepat
      q.v = min(q.v + 1.8 * dt, m.buta > 1.5 ? 1.6 : naik() ? 8.6 : 4.9); let sisa = q.v * dt; while (sisa > 0 && q.i < J.length - 1) { const [x, z] = J[q.i + 1], d = hypot(x - q.x, z - q.z), n = min(1, sisa / (d || 1e-6)); if (sempit(x, z)) { q.v = 0; if (!m.sempit) { m.sempit = true; kabar('Motor polisi tidak bisa masuk ke sini', 'baik'); } break; } if (d > .05) { const b = belok(q.h, atan2(x - q.x, z - q.z)); q.h += b * min(1, dt * 7); if (Math.abs(b) > .5) q.v = min(q.v, 2.4); } q.x += (x - q.x) * n; q.z += (z - q.z) * n; sisa -= d; if (n < 1) break; q.i++; }
      ramai.pemburu.push(q); dekat ||= jarak(q) < 1.8 && !bis();
    }
    if (m.t > 10 && m.pengejar.length < 3 && J.length > 56) { const [x, z] = J[J.length - 56]; m.pengejar.push({ x, z, h: 0, v: 3, i: J.length - 56 }); play.peluit(); celetuk('polisi', 'Unit motor! Lewat sini!'); }
    m.kena = dekat ? m.kena + dt : max(0, m.kena - dt);
    if (m.kena > .4) { play.bentur(); for (const { p } of m.pengejar) if (p) { p.move(0, 0); const d = jarak(p.position) || 1; if (d < 1.15) { p.position.x += (p.position.x - hero.position.x) / d * (1.15 - d); p.position.z += (p.position.z - hero.position.z) / d * (1.15 - d); } hadap(p, hero.position.x, hero.position.z, 1); } ajakMisi(tertangkap(hari(), (cara) => { kini.hasil = cara; }, !m.lepas), 'polisi', () => { if (m !== kini) return; if (kini.hasil === 'lagi') { mulaiKabur(1); } else keCopet(); }); return; }
    if (m.lolos >= 1) { play.masuk(); ajakMisi(lolos(hari()), null, () => { if (m === kini) keCopet(); }); }
  }
  /** Tahap kedua: copetnya ditandai di peta. */
  function keCopet() { bubar(); const g = hari(); if (g.s.misi.bukan !== 'copet') lepasPolisi(g, 'jelas'); g.s.tuju = { nama: 'Kotak Merah', di: MISI.copet[g.s.misi.gagal % 2][0] }; kabar('Cari si Kotak Merah. Tempatnya ditandai di peta', 'baik'); }
  function copet(dt) {
    const c = m.copet, d = jarak(c.position), kini = m, g = hari();
    if (m.tahap === 'intai') { gerak(c, 0, 0, 0, dt); if (d < 14) hadap(c, hero.position.x, hero.position.z, dt, 2); if (d < 9) { m.tahap = 'lari'; m.t = 0; celetuk('copet', 'Waduh. Bukan saya, Bang! Eh, belum ditanya, ya?'); kabar('Kejar!'); g.s.tenaga = max(g.s.tenaga, 45); g.s.tuju = null; } else if (d > 60) bubar(); return; }
    // dia menyentak kalau hampir kena, lalu kehabisan napas
    m.gesit -= dt; if (d < 3.4 && m.gesit < -4) { m.gesit = 2.2; celetuk('copet', ['Permisi! Permisi!', 'Aduh, Bang, larinya biasa aja!', 'Saya ada janji!'][m.lari++ % 3]); } const k = m.gesit > 0 ? 1.12 : m.gesit > -2.4 && m.lari ? .8 : d > 24 ? .5 : .94;
    const [x, z] = m.jalur[m.i], a = c.position.x, b = c.position.z, sisa = gerak(c, x, z, k, dt); if (sisa < 1.1 && m.i < m.jalur.length - 1) m.i++; else if (sisa < 1.1) m.habis = true;
    m.macet = hypot(c.position.x - a, c.position.z - b) < .3 * dt ? (m.macet ?? 0) + dt : 0; if (m.macet > .8 && !m.habis) { m.macet = 0; const n = 1.2 / max(1.2, sisa); c.position.x += (x - c.position.x) * n; c.position.z += (z - c.position.z) * n; }
    if (d < (naik() ? 2.3 : 1.25)) { play.bentur(); c.move(0, 0); c.handsUp(); hadap(c, hero.position.x, hero.position.z, 1); return void ajakMisi(copetKena(g, (isi) => { kini.isi = isi; }), 'copet', () => { if (m === kini) usai('Misi selesai: Bukan Aku', kini.isi); }); }
    if (d > 60 || m.t > 80) { g.s.misi.gagal++; bubar(); g.s.tuju = { nama: 'Kotak Merah', di: MISI.copet[g.s.misi.gagal % 2][0] }; spanduk('Dia lolos', 'Udin menandai tempat sembunyinya yang lain', false); }
  }
  function dodi(dt) {
    const g = hari(), kini = m, d = m.dodi, lari = !naik() && hero.speed > 2.4; rekam(); let kelihatan = false; m.puncak = 0; if (m.alarm) m.tA += dt;
    for (const j of m.jaga) {
      const p = j.p, D = jarak(p.position); if (p.laga) { if (p.laga.mode === 'jatuh') { if (!j.jatuh) m.tumbang++; j.jatuh = true; } if (!m.alarm) alarm(); kelihatan ||= !j.jatuh; j.i = m.jejak.length - 1; continue; }
      if (j.jatuh || j.mode === 'pergi') { if (p.object.visible) { gerak(p, p.position.x * 2 - hero.position.x, p.position.z * 2 - hero.position.z, 1, dt); if (D > 26 || !lihat(p.position, 40) || (j.kaburT = (j.kaburT ?? 0) + dt) > 5) p.object.visible = false; } continue; }
      const melihat = lihat(p.position, m.alarm ? 24 : m.pandang), sudut = Math.abs(belok(p.heading, atan2(hero.position.x - p.position.x, hero.position.z - p.position.z)));
      if (j.mode === 'kejar') { kelihatan ||= melihat; if (j.jalan?.length && !(melihat && D < 7)) { if (gerak(p, ...j.jalan[0], .98, dt) < .6) j.jalan.shift(); } else { j.jalan = null; ikuti(p, j, m.tahap === 'susup' && m.buta > 2 ? .55 : D > 12 ? 1 : .92, dt, 1.3); } if (D < 1.7 && hero.state !== 'down' && !naik()) laga.tantang(j.id); continue; }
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
      if (g.jam() > 23.4) { bubar(); kabar('Terlalu larut. Dodi masih di sana. Coba lagi besok malam.', 'buruk'); }
      return;
    }
    if (d.state !== 'riding') { if (naik() && jarak(d.position) < 3.5) m.bonceng = true; else { m.bonceng = false; if (d.state !== 'free') d.update(dt); else ikuti(d, m.ekor, jarak(d.position) > 5 ? 1.04 : .96, dt, 1.5); } } else if (!naik()) { d.leave(); m.bonceng = false; m.ekor.i = m.jejak.length - 1; }
    if (!m.alarm && m.t > 5) alarm();
    const [x, z] = MISI.dodi.pulang; if (hypot(hero.position.x - x, hero.position.z - z) < 2.8 && jarak(d.position) < 5 && !laga.semua.some((f) => f.preman && f.mode === 'lawan')) { if (naik()) turun(); if (d.state === 'riding') d.leave(); kini.tahap = 'pulang'; ajakMisi(dodiPulang(g, { tumbang: m.tumbang, buku: m.buku }, (isi) => { kini.isi = isi; }), 'dodi', () => { if (m === kini) usai('Misi selesai: Jemput Dodi', kini.isi); }); }
  }

  return {
    update(dt) {
      const g = hari();
      if (!m) { if ((tik -= dt) > 0) return; tik = .5; const id = misiTerbuka(g); if (id === 'copet' && hypot(MISI.copet[g.s.misi.gagal % 2][0][0] - hero.position.x, MISI.copet[g.s.misi.gagal % 2][0][1] - hero.position.z) < 45) mulaiCopet(); if (id && id !== 'copet' && ditawarkan !== id + g.s.hari) { ditawarkan = id + g.s.hari; kabar(id === 'bukan' ? 'Ada keributan di pasar. Tandanya ★ di peta' : 'Kamar Dodi terbuka dan kosong. Tanya Bu Tini'); } return; }
      m.t += dt; ({ bukan: kabur, copet, dodi })[m.id](dt);
      if (m && (m.terlihat || m.puncak > .15) && (degup -= dt) < 0) { degup = m.terlihat ? .42 : .8 - .4 * m.puncak; play.degup(); }
    },
    bubar, alarm,
    get kini() { return m; },
    /** Sedang tegang: jam berjalan pelan, dan urusan lain menunggu. */
    get tegang() { return !!m && (m.id === 'bukan' || m.tahap === 'lari' || m.id === 'dodi' && (m.alarm || jarak(m.dodi.position) < 42)); },
    get membonceng() { return !!m?.bonceng; },
    /** Yang boleh dilakukan di dekat pemain selama misi. */
    pilihan() {
      const g = hari(), { x, z } = hero.position;
      if (!m) { const id = misiTerbuka(g); if (id === 'bukan' && hypot(x - MISI.bukan.di[0], z - MISI.bukan.di[1]) < 4) return { aksi: 'Lihat keributannya', siapa: null, node: () => { nanti = null; return dituduh(g, (c) => { nanti = c === 'lari' ? () => mulaiKabur() : keCopet; }); }, beres: () => nanti?.() };
        if (id === 'dodi' && hypot(x - MISI.dodi.di[0], z - MISI.dodi.di[1]) < 2.4) return { aksi: 'Tanya soal Dodi', siapa: 'tini', node: () => { nanti = null; return dodiDibawa(g, (c) => { nanti = { jalan: () => { mulaiDodi(); spanduk('Jemput Dodi', 'Pojok belakang pasar', true); }, tebus: () => spanduk('Dodi pulang', 'Mereka tahu kamu mau membayar', true) }[c]; }); }, beres: () => nanti?.() };
        return null; }
      if (m.id !== 'dodi' || m.tahap !== 'susup' || naik()) return null; const kini = m;
      if (jarak(m.dodi.position) < 2.2 && !m.jaga.some((j) => j.p.laga && !j.jatuh)) return { aksi: 'Lepaskan Dodi', siapa: 'dodi', node: () => lepaskanDodi(g, (buku) => { kini.buku = buku; kini.tahap = 'lari'; kini.t = 0; kini.dodi.stand(); kini.ekor.i = kini.jejak.length - 1; for (const k of kipas) k.visible = false; if (buku) { kini.alarm = false; alarm(); } else kabar('Keluar pelan-pelan, sebelum mereka sadar'); }) };
      const n = MISI.panci.findIndex(([a, b], i) => !m.panci.has(i) && hypot(a - x, b - z) < 1.6); if (n >= 0 && !m.alarm) return { aksi: 'Jatuhkan panci, lalu pergi', langsung: () => { m.panci.add(n); play.bentur(); setTimeout(play.bentur, 160); celetuk('preman', 'Bunyi apa itu?'); for (const j of m.jaga) if (j.mode !== 'kejar') Object.assign(j, { mode: 'periksa', jalan: lorong([j.p.position.x, j.p.position.z], MISI.panci[n]), arah: null, diam: 5 }); } };
      return null;
    },
    /** Boleh memukul: penjaganya dekat. */
    siaga: () => m?.id === 'dodi' && m.jaga.some((j) => !j.jatuh && j.p.object.visible && jarak(j.p.position) < 3.2),
    pakai: (id) => !!m?.orang.includes(id), menang() { if (m?.id !== 'dodi') return false; hari().lawanPreman(null); kabar(m.tahap === 'susup' ? 'Jalannya terbuka. Lepaskan Dodi!' : 'Ayo, sebelum mereka bangun!', 'baik'); return true; },
    kalah() { return m?.id === 'dodi' ? dodiKalah(hari()) : null; },
    /** Sesudah kalah: bangun di depan pasar. */
    ulang() { if (m?.id !== 'dodi') return false; bubar(); hero.position.set(...[-38, 0, 11.6]); hero.heading = 0; spanduk('Misi gagal', 'Bu Tini masih menunggu. Coba lagi', false); return true; },
    orangnya: () => (m ? m.orang.filter((id) => warga[id].object.visible && warga[id].state !== 'riding').map((id) => warga[id].position) : []),
    sasaran() {
      if (!m) return null; if (m.id === 'bukan') return m.pengejar.map((q) => q.p?.position ?? new THREE.Vector3(q.x, 0, q.z)).sort((a, b) => jarak(a) - jarak(b)).slice(0, 2).map((p) => ['Polisi', p, 2]); if (m.id === 'copet') return [['Kotak Merah', m.copet.position, 1.95]];
      if (m.tahap !== 'susup') return [['Warung Bu Tini', new THREE.Vector3(MISI.dodi.pulang[0], 0, MISI.dodi.pulang[1]), 2.2]]; const [x0, x1, z0, z1] = tempatPasar, p = hero.position; return p.x > x0 - 3 && p.x < x1 + 3 && p.z > z0 - 1 && p.z < z1 + 2 ? [['Dodi', m.dodi.position, 1.95]] : [['Pasar', new THREE.Vector3(MISI.dodi.masuk[0], 0, MISI.dodi.masuk[1]), 2.4]];
    },
    /** Untuk layar: { tugas, bar: [nama, isi 0..1, gawat] }. */
    layar() {
      if (!m) return null; if (m.id === 'bukan') return { tugas: m.terlihat ? 'Putuskan pandangan polisi. Belok atau masuk lorong' : 'Mereka kehilangan kamu. Terus menjauh', bar: ['Lolos', m.lolos, m.terlihat] };
      if (m.id === 'copet') return { tugas: m.tahap === 'intai' ? 'Dekati si Kotak Merah' : 'Kejar si Kotak Merah', bar: m.tahap === 'intai' ? null : ['Waktu', jepit(1 - m.t / 80, 0, 1), false] };
      return { tugas: m.tahap !== 'susup' ? 'Bawa Dodi ke warung Bu Tini' : m.alarm && !m.bebasJaga ? 'Ketahuan! Lawan, atau sembunyi dulu' : 'Lepaskan Dodi. Jauhi pandangan penjaga', bar: m.tahap === 'susup' && !m.bebasJaga ? ['Curiga', m.alarm ? 1 : m.puncak, m.alarm || m.puncak > .5] : null };
    },
    coba: { kabur: () => mulaiKabur(), copet: mulaiCopet, dodi: mulaiDodi },
  };
}
