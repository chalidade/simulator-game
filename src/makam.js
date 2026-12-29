import * as THREE from 'three';
import { ADEGAN, MAKAM, TERIAK, diajakJaga, ketemuJumadi, lolosJumadi, makamTerbuka, ruasHilang } from './makam-data.js';
import { pose } from './people.js';
import { rasakan, tatap } from './peran.js';
import { TEMPAT } from './peta.js';

const { hypot, atan2, sin, cos, min, max, abs, PI } = Math, jepit = (x, a, b) => min(b, max(a, x)), belok = (a, b) => atan2(sin(b - a), cos(b - a));
const [X0, X1, , Z1] = TEMPAT.makam.lahan, DEPAN = -105.3, BELAKANG = Z1 - .1, RUAS = 2, TEMBOK = 1.3, POHON = [128.2, -86.2];

/** Misi "Jaga malam" di pemakaman. Dipanggil dari misi.js, dan memakai alat-alatnya. */
export function buatMakam({ scene, adegan, sekitar, kini, mulai, bubar, usai, taruh, sembunyikan, gerak, hadap, lihat, gambarKipas, kipas, ajakMisi, hero, warga, hari, celetuk, kabar, play, spanduk, gelap, arahKamera, naik, turun, kuntilanak, pocong, siapkanJumadi }) {
  const H = hero.position, dekat = (r) => hypot(H.x - MAKAM.di[0], H.z - MAKAM.di[1]) < r; let pagar = null, tampak = -1, siaga = false, alat = null, bunyi = 0;

  // ---- pagar besi di atas tembok, beberapa ruasnya hilang -----------------------------------------------------
  function bangunPagar() {
    const besi = new THREE.MeshStandardMaterial({ color: '#3c4a44', roughness: .55, metalness: .6 }), ruas = [];
    // yang hilang duluan: tengah tembok belakang, lalu di kiri dan kanan gerbang
    for (let x = X0 + 1; x < X1 - 1.5; x += RUAS) ruas.push([x + RUAS / 2, BELAKANG, abs(x + RUAS / 2 - 112)]); ruas.sort((a, b) => a[2] - b[2]); const depan = []; for (let x = X0 + .5; x + RUAS < 107.9; x += RUAS) depan.push([x + RUAS / 2, DEPAN, 9]); for (let x = 116.2; x + RUAS < X1; x += RUAS) depan.push([x + RUAS / 2, DEPAN, 9]);
    const semua = [...ruas.slice(0, 4), depan[6], depan[7], ...ruas.slice(4), ...depan.filter((_, i) => i !== 6 && i !== 7)], batang = 8, g = new THREE.BoxGeometry(1, 1, 1), satu = batang + 2;
    const mesh = new THREE.InstancedMesh(g, besi, semua.length * satu), M = new THREE.Matrix4(); let n = 0;
    for (const [x, z] of semua) { for (let i = 0; i < batang; i++) mesh.setMatrixAt(n++, M.makeScale(.022, .72 + (i % 2) * .07, .022).setPosition(x - RUAS / 2 + (i + .5) * RUAS / batang, TEMBOK + .36, z)); for (const y of [.12, .6]) mesh.setMatrixAt(n++, M.makeScale(RUAS, .03, .03).setPosition(x, TEMBOK + y, z)); }
    mesh.castShadow = true; mesh.computeBoundingSphere(); mesh.name = 'pagar-makam'; scene.add(mesh); return { mesh, satu, semua: semua.length, penuh: mesh.instanceMatrix.array.slice() };
  }
  function aturPagar(hilang) { if (hilang === tampak) return; tampak = hilang; const a = pagar.mesh.instanceMatrix, n = hilang * pagar.satu * 16; a.array.set(pagar.penuh); a.array.fill(0, 0, n); a.needsUpdate = true; }
  /** Besi yang sudah dilepas dan gergajinya, di kaki pencuri. */
  function buatAlat() {
    const g = new THREE.Group(), besi = new THREE.MeshStandardMaterial({ color: '#3c4a44', roughness: .5, metalness: .6 }), kayu = new THREE.MeshStandardMaterial({ color: '#8a5a32', roughness: .8 }), bilah = new THREE.MeshStandardMaterial({ color: '#c3c8cc', roughness: .3, metalness: .8 });
    for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.5, .025, .025), besi); b.position.set(1.05 + (i % 3) * .05, .015 + Math.floor(i / 4) * .027, -.1 + (i % 4) * .05); b.rotation.y = (i % 5 - 2) * .06; b.castShadow = true; g.add(b); }
    const gergaji = new THREE.Group(), p = new THREE.Mesh(new THREE.BoxGeometry(.03, .1, .1), kayu), d = new THREE.Mesh(new THREE.BoxGeometry(.004, .035, .3), bilah); d.position.z = .2; gergaji.add(p, d); g.gergaji = gergaji; g.add(gergaji); g.position.set(MAKAM.pencuri[0], 0, MAKAM.pencuri[1]); g.visible = false; scene.add(g); return g;
  }

  // ---- mulai, langkah, selesai -------------------------------------------------------------------------------
  function siap() {
    if (naik()) turun(); alat ??= buatAlat(); const p = taruh('jumadi', ...MAKAM.pencuri, 0); p.object.visible = false; taruh('slamet', ...MAKAM.di, PI);
    mulai({ id: 'makam', tahap: 'keliling', t: 0, n: 0, orang: ['slamet', 'jumadi'], jejak: [], curiga: 0, puncak: 0, toleh: 4, napas: 0, i: 0, lari: 0 }); spanduk(MAKAM.nama, 'Jalan lewat sela makam', true);
  }
  /** Bekerja di pagar: lengan maju mundur, gergaji di tangan kanan. */
  function menggergaji(p, dt) { const m = kini(); p.move(0, 0); p.update(dt); pose(p, 'bawa', .9); const s = sin(m.t * 9) * .05; p.bones.RightHand.getWorldPosition(alat.gergaji.position); alat.gergaji.position.sub(alat.position); alat.gergaji.position.z += .06 + s; alat.gergaji.position.y += .03; if ((bunyi -= dt) < 0 && hypot(p.position.x - H.x, p.position.z - H.z) < 40) { bunyi = .7; play.gergaji(); } }
  function kaburlah(m) { const p = warga.jumadi; m.tahap = 'lari'; m.t = 0; m.napas = 1.8; kipas[0].visible = false; m.jalur = MAKAM.lari[H.x < p.position.x ? 'timur' : 'barat']; hari().s.tenaga = max(hari().s.tenaga, 45); celetuk('jumadi', TERIAK.lari); kabar('Dia kabur! Kejar!', 'buruk'); alat.gergaji.position.set(.3, .02, 0); }
  function tangkap(m, dikejar) {
    const p = warga.jumadi; m.tahap = 'bicara'; kipas[0].visible = false; m.puncak = 0; p.move(0, 0); if (dikejar) play.bentur(); alat.gergaji.position.set(.3, .02, 0); hadap(p, H.x, H.z, 1);
    ajakMisi(ketemuJumadi(hari(), (isi) => { m.isi = isi; }, dikejar), 'jumadi', () => { if (kini() === m) akhiri(m); });
  }
  async function akhiri(m) { const hasil = hari().s.misi.makam; await gelap('', 500, () => tataAkhir(hasil)); if (kini() === m) await usai(`Misi selesai: ${MAKAM.nama}`, m.isi, penutup(hasil)); }
  function tataAkhir(hasil) {
    aturPagar(ruasHilang(hari())); const jual = hasil === 'jual', S = taruh('slamet', jual ? 110.6 : 111.2, jual ? -80.2 : -106.9, jual ? 0 : PI / 2), J = taruh('jumadi', 112.75, -106.9, -PI / 2); J.object.visible = !jual; alat.visible = false; H.set(jual ? 104 : 112, 0, jual ? -108.6 : -108.3); hero.heading = 0; arahKamera(PI); S.update(0); J.update(0);
  }
  function gagal(m) { m.tahap = 'bicara'; play.keluar?.(); gelap('', 500, () => { alat.visible = false; aturPagar(ruasHilang(hari()) + 1); warga.jumadi.object.visible = false; H.set(112, 0, -108.3); hero.heading = -PI * .35; arahKamera(PI * .65); }).then(() => { if (kini() === m) ajakMisi(lolosJumadi(hari()), 'slamet', () => { bubar(); spanduk('Pencurinya lolos', 'Pak Slamet menunggu lagi besok malam', false); }); }); }

  // ---- adegan ------------------------------------------------------------------------------------------------
  const S = () => warga.slamet, J = () => warga.jumadi, V = (x, y, z) => new THREE.Vector3(x, y, z), wajah = (p, teks, lama, rasa, lain) => ({ cahaya: 2.2, lama, teks, lagu: .6, get wajah() { return [p(), [.34, .02, 1.05], [.25, .02, .82]]; }, rasa: () => rasa(p()), ...lain });
  function buka() {
    const T = ADEGAN.buka; return [
      { lama: 4.8, teks: T[0], cahaya: 2, lagu: .6, hitam: .6, dari: [108.2, 1.5, -111.4], ke: [109, 1.6, -110.2], lihat: [111, 1.35, -106], rasa: () => [[S(), 'sedih', .6, V(104, .8, -96)]] },
      wajah(S, T[1], 4.6, (p) => [[p, 'cemas', .9, hero]], { hening: 1 }),
    ];
  }
  /** Yang terlihat di bawah pohon mangga. Tidak pernah dijelaskan, juga tidak dibahas lagi. */
  function putih() {
    const [x, z] = POHON, T = ADEGAN.putih, a = atan2(H.x - x, H.z - z), nenek = (ada) => kuntilanak(ada ? [x, z, a] : null), arah = V(x, 1.5, z); let g = 0; hero.heading = a + PI;
    const goyang = (t, dt) => { g += dt; nenek(!(g > 6.4 && g < 6.55)); };
    return [
      { lama: 2.4, cahaya: 2.2, get wajah() { return [hero, [.3, .02, 1], [.26, .02, .9]]; }, rasa: () => [[hero, 'cemas', .8, arah]], mulai: () => nenek(true), akhir: () => {} },
      { lama: 4.2, teks: T[0], cahaya: 1.7, dari: [H.x + sin(a) * 1.3 + cos(a) * .6, 1.75, H.z + cos(a) * 1.3 - sin(a) * .6], ke: [H.x + sin(a) * .5 + cos(a) * .45, 1.7, H.z + cos(a) * .5 - sin(a) * .45], lihat: [x, 1.35, z], fov: [40, 30], tiap: goyang },
      { lama: 3.2, teks: T[1], cahaya: 1.9, dari: [x + sin(a) * 3.1 + cos(a) * .5, .5, z + cos(a) * 3.1 - sin(a) * .5], ke: [x + sin(a) * 2.6 + cos(a) * .4, 1.0, z + cos(a) * 2.6 - sin(a) * .4], lihat: [x, .5, z], lihatKe: [x, 1.6, z], fov: [44, 38], tiap: goyang, akhir: () => nenek(false), saat: [[2.4, () => play.degup()]] },
      { lama: 3, teks: T[2], cahaya: 1.8, mulai: () => nenek(false), dari: [H.x + sin(a) * .9 + cos(a) * .7, 1.7, H.z + cos(a) * .9 - sin(a) * .7], lihat: [x, 1.35, z], fov: [36, 36], rasa: () => [[hero, 'kaget', .7, arah]], akhir: () => nenek(false) },
    ];
  }
  /** Sesuatu yang dibungkus kain putih berdiri di belakang pemain, lalu tidak ada. */
  function bungkus() {
    const T = ADEGAN.bungkus, o = pocong?.(), a = atan2(MAKAM.pencuri[0] - H.x, MAKAM.pencuri[1] - H.z); hero.heading = a; if (!o) return sepi(); o.position.set(H.x - sin(a) * 2.6 + cos(a) * 1.35, 0, H.z - cos(a) * 2.6 - sin(a) * 1.35); o.rotation.y = a; o.visible = false; scene.add(o); const buang = () => o.removeFromParent();
    return [
      { lama: 4, teks: T[0], cahaya: 2.1, buka: .003, dari: () => [H.x + sin(a) * 1.75 - cos(a) * .25, 1.6, H.z + cos(a) * 1.75 + sin(a) * .25], ke: () => [H.x + sin(a) * 1.45 - cos(a) * .3, 1.6, H.z + cos(a) * 1.45 + sin(a) * .3], lihat: () => [H.x + cos(a) * .3, 1.45, H.z - sin(a) * .3], fov: [44, 38], rasa: () => [[hero, 'cemas', .9, null]], saat: [[1.1, () => { o.visible = true; play.degup(); }], [2.6, () => play.degup()]], akhir: () => { o.visible = false; } },
      { lama: 4.4, teks: T[1], cahaya: 2.1, mulai: () => { buang(); hero.heading = a + PI; }, dari: () => [H.x + sin(a) * 1.9 + cos(a) * .9, 1.8, H.z + cos(a) * 1.9 - sin(a) * .9], lihat: () => [H.x - sin(a) * 2, 1.2, H.z - cos(a) * 2], fov: [46, 42], rasa: () => [[hero, 'kaget', .6, null]], saat: [[1.6, () => play.gergaji()], [2.5, () => play.gergaji()], [2.8, () => { hero.heading = a; }]], akhir: buang },
    ];
  }
  const sepi = () => [{ lama: 3, teks: ADEGAN.sepi[0], cahaya: 2, get wajah() { return [hero, [.3, .02, 1], [.26, .02, .9]]; }, rasa: () => [[hero, 'cemas', .7, V(MAKAM.pencuri[0], 1.4, MAKAM.pencuri[1])]], saat: [[.5, () => play.gergaji()], [1.4, () => play.gergaji()]] }];
  /** Berdua menggotong besinya di pinggir jalan: Jumadi di depan, pemain di belakang. */
  function gotong() {
    const p = J(), ikat = new THREE.Group(), z = -109.3; let x = 106; for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(2.5, .025, .025), alat.children[0].material); b.position.set((i % 3 - 1) * .06, Math.floor(i / 3) * .03, (i % 3 - 1) * .035); b.castShadow = true; ikat.add(b); }
    const jalan = (t, dt) => { x -= dt * .95; for (const [q, dx] of [[p, -.95], [hero, .95]]) { q.heading = -PI / 2; q.move(-.65, 0); q.update(dt); q.position.set(x + dx, 0, z); q.heading = -PI / 2; pose(q, 'bawa', 1); } ikat.position.set(x - .3, 1.02, z); };
    return { lama: 4.6, cahaya: 2.2, lagu: .5, hitam: .5, pudar: .6, mulai: () => { p.object.visible = true; scene.add(ikat); jalan(0, 0); }, tiap: jalan, dari: [101.6, 1.5, -112.6], ke: [100.4, 1.45, -112.2], lihat: () => [x, 1.05, z], fov: [46, 42], rasa: () => [[hero, 'tahan', .8, null], [p, 'cemas', .6, null]],
      akhir: () => { for (const b of ikat.children) b.geometry.dispose(); ikat.removeFromParent(); p.move(0, 0); p.object.visible = false; hero.move(0, 0); H.set(104, 0, -108.6); } };
  }
  function penutup(hasil) {
    const T = ADEGAN[hasil]; if (!T) return []; if (hasil === 'jual') return [
      { ...gotong(), teks: T[0] },
      { lama: 4, teks: T[1], cahaya: 2, lagu: .6, hitam: .5, pusat: [112, 0, -80], dari: [109, 1.7, -84.5], ke: [110, 1.8, -83.4], lihat: [112, 1.5, -78], rasa: () => [[S(), 'sedih', .8, V(112, 1.6, -78)]] },
      wajah(S, T[2], 5, (p) => [[p, 'tahan', 1, V(112, 1.6, -78)]], { pusat: [112, 0, -80], pudar: 1, saat: [[2.6, () => { rasakan(S(), 'sedih'); tatap(S(), null); }]] }),
    ];
    const berdua = { cahaya: 2, lagu: .7, dari: [110.4, 1.55, -109.9], ke: [110.9, 1.5, -109.1], lihat: [111.95, 1.3, -106.9] };
    if (hasil === 'serah') return [wajah(S, T[0], 4.4, (p) => [[p, 'haru', .7, hero], [J(), 'sedih', 1, null]], { hitam: .5 }), { ...wajah(J, T[1], 5, (p) => [[p, 'tahan', 1, null]]), pudar: 1 }];
    return [{ ...berdua, lama: 4.6, teks: T[0], hitam: .5, rasa: () => [[J(), hasil === 'upah' ? 'haru' : 'sedih', .8, S()], [S(), 'biasa', 1, J()]] }, wajah(S, T[1], 5, (p) => [[p, 'senyum', .8, J()], [J(), 'haru', .8, S()]], { pudar: 1 })];
  }

  return {
    /** Pak Slamet berdiri di gerbang selama masih menunggu teman jaga. */
    napas(dt) {
      if (dekat(90)) { pagar ??= bangunPagar(); aturPagar(ruasHilang(hari())); } if (pagar) pagar.mesh.visible = dekat(90);
      const mau = makamTerbuka(hari()) && dekat(55); if (mau && !warga.jumadi) siapkanJumadi();
      if (mau && !siaga && !warga.slamet.misi) { siaga = true; taruh('slamet', ...MAKAM.di, PI); } else if (!mau && siaga) { siaga = false; sembunyikan('slamet'); }
      if (siaga && dekat(30)) { gerak(warga.slamet, 0, 0, 0, dt); if (dekat(6)) hadap(warga.slamet, H.x, H.z, dt, 3); }
    },
    tawaran() { let hasil = null; return siaga && warga.jumadi && dekat(MAKAM.jauh) ? { aksi: 'Bicara dengan Pak Slamet', siapa: 'slamet', adegan: hari().s.misi.tonton.makam ? null : () => { hari().s.misi.tonton.makam = true; return adegan(buka()); }, node: () => diajakJaga(hari(), (c) => { hasil = c; }), beres: () => { if (hasil === 'jaga') { siaga = false; siap(); } } } : null; },
    mulai: async () => { await siapkanJumadi(); siap(); },
    coba: { buka: () => adegan(buka()), putih: () => adegan(putih()), bungkus: () => adegan(bungkus()), penutup: (h) => { tataAkhir(h); return adegan(penutup(h)); } },
    update(m, dt) {
      const p = warga.jumadi, s = warga.slamet; if (hypot(s.position.x - H.x, s.position.z - H.z) < 30) gerak(s, 0, 0, 0, dt); if (m.tahap === 'bicara') { p.move(0, 0); p.update(dt); return; }
      if (hypot(H.x - 112, H.z + 92) > 95) { bubar(); kabar('Kamu meninggalkan pemakaman. Pak Slamet menunggu lagi besok malam', 'buruk'); hari().s.misi.makamLagi = hari().s.hari + 1; return; }
      if (m.tahap === 'keliling') {
        const [x, z] = MAKAM.keliling[m.n]; if (hypot(H.x - x, H.z - z) > 2.4 || m.jeda) return; const g = hari(), lanjut = () => { m.jeda = false; if (++m.n >= MAKAM.keliling.length) { m.tahap = 'susup'; m.t = 0; p.object.visible = alat.visible = true; } };
        if (!m.n) { kabar('Sisi barat aman. Sekarang sisi timur', 'baik'); return lanjut(); } m.jeda = true; adegan([...g.s.hantu ? [...putih(), ...bungkus()] : sepi()]).then(() => { if (kini() === m) lanjut(); }); return;
      }
      const d = hypot(p.position.x - H.x, p.position.z - H.z), cepat = hero.speed > 2.4;
      if (m.tahap === 'susup') {
        // tiap beberapa detik dia berhenti menggergaji dan menoleh ke makam
        m.toleh -= dt; const menoleh = m.toleh < 0, mau = menoleh ? PI + sin(m.t * 1.6) * .8 : 0; p.heading += belok(p.heading, mau) * min(1, dt * 5); if (m.toleh < -2.8) { m.toleh = 4 + Math.random() * 2.5; } if (menoleh) { gerak(p, 0, 0, 0, dt); if (d < 24) gambarKipas(kipas[0], p, MAKAM.pandang, m.curiga); if (!m.bilang && d < 20) { m.bilang = true; celetuk('jumadi', TERIAK.menoleh); } } else { menggergaji(p, dt); kipas[0].visible = false; }
        const tampak = menoleh && lihat(p.position, MAKAM.pandang) && abs(belok(p.heading, atan2(H.x - p.position.x, H.z - p.position.z))) < .72, dengar = cepat && d < MAKAM.dengar; m.curiga = jepit(m.curiga + (tampak || dengar ? dt * 1.5 : -dt * .3), 0, 1); m.puncak = m.curiga;
        if (m.curiga >= 1) { if (dengar && !tampak) celetuk('jumadi', TERIAK.dengar); kaburlah(m); } return;
      }
      // mengejar: dia memikul besi, jadi makin lama makin pelan
      const [x, z] = m.jalur[m.i], a = p.position.x, b = p.position.z; m.napas -= dt; if (d < 3 && m.napas < -4) { m.napas = 1.6; celetuk('jumadi', TERIAK.capek[m.lari++ % 3]); } const sisa = gerak(p, x, z, m.napas > 0 ? 1.08 : m.t > 24 ? .74 : d > 20 ? .55 : .9, dt); if (sisa < .9 && m.i < m.jalur.length - 1) m.i++;
      m.macet = hypot(p.position.x - a, p.position.z - b) < .3 * dt ? (m.macet ?? 0) + dt : 0; if (m.macet > .7) { m.macet = 0; const n = 1.2 / max(1.2, sisa); p.position.x += (x - p.position.x) * n; p.position.z += (z - p.position.z) * n; }
      if (d < 1.3) return tangkap(m, true); if (d > 42 || m.t > MAKAM.batas) gagal(m);
    },
    diam(m, dt) { alat.gergaji.visible = true; },
    pilihan(m) { const p = warga.jumadi; return m.tahap === 'susup' && hypot(p.position.x - H.x, p.position.z - H.z) < 2.4 ? { aksi: 'Tegur orang itu', langsung: () => tangkap(m, false) } : null; },
    sasaran(m) { if (m.tahap === 'keliling') { const [x, z, t] = MAKAM.keliling[m.n]; return [[t, new THREE.Vector3(x, 0, z), 1.6]]; } return m.tahap === 'bicara' ? [] : [['Pencuri besi', warga.jumadi.position, 1.95]]; },
    layar: (m) => (m.tahap === 'keliling' ? { tugas: MAKAM.keliling[m.n][2], bar: null } : m.tahap === 'susup' ? { tugas: 'Dekati pencurinya. Jangan lari, jauhi pandangannya', bar: ['Curiga', m.curiga, m.curiga > .5] } : m.tahap === 'lari' ? { tugas: 'Kejar pencurinya', bar: ['Waktu', jepit(1 - m.t / MAKAM.batas, 0, 1), false] } : { tugas: '', bar: null }),
    selesai() { kuntilanak(null); if (alat) alat.visible = false; },
  };
}
