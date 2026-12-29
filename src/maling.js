import * as THREE from 'three';
import { pose, raih } from './people.js';
import { RUANG, depanPintu, ruangDi, titikRuang } from './rumah-data.js';
import { DENAH, LOOT, MUAT, SECARIK, akibatMaling, isiUang, langkahKe, tertangkapDiRumah } from './maling-data.js';
import { rp } from './data.js';

// Masuk ke rumah orang diam-diam: membuka kunci, mengambil barang sambil menjaga suara, lalu keluar sebelum ketahuan.
// Aturan dan kalimatnya di maling-data.js, ruangannya di ruang-rumah.js, tombolnya di tangkas.js, dan kota dilepas dari memori oleh dalam.js.
const { min, max, hypot, atan2, sin, cos } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const SISA = 80;      // detik sampai pemilik pulang di siang hari
const PERABOTNYA = ['springbed', 'dapur', 'sofa', 'tv', 'makan', 'hias'];
/** Bising per detik waktu diam, berjalan, dan berlari. Malam hari orangnya tidur di dalam. */
export const suaraLangkah = (laju) => (laju < .3 ? -.05 : laju < 2.2 ? .022 : .26);

/** @param alat { scene, hero, rumah, tangkas, gelap, dalam, kabar, celetuk, play, ajak, salin, buang, sumber(id), hari(), pindah(x, z, arah), tembok(p), sibukkan(ya), kejar(), penjara() } */
export function buatMaling({ scene, hero, rumah, tangkas: T, gelap, dalam, kabar, celetuk, play, ajak, salin, buang, sumber, hari, pindah, tembok, sibukkan, kejar, penjara }) {
  let mau = null, M = null, sibuk = false;      // M: { p, i, id, malam, awas, sisa, ambil, uang, orang, grup, benda, hasil }
  const bahan = {}, cat = (w, r = .5, m = 0) => (bahan[w] ??= new THREE.MeshStandardMaterial({ color: w, roughness: r, metalness: m }));
  const kotak = (g, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const BENTUK = {
    laptop(g) { kotak(g, .34, .016, .24, cat('#8d949b', .35, .6), 0, .008, 0); const l = new THREE.Group(); l.position.set(0, .016, -.12); l.rotation.x = -.3; kotak(l, .34, .22, .01, cat('#8d949b', .35, .6), 0, .11, 0); const k = new THREE.Mesh(new THREE.PlaneGeometry(.31, .19), new THREE.MeshBasicMaterial({ color: '#5d86a8' })); k.position.set(0, .11, .006); l.add(k); g.add(l); },
    ponsel(g) { kotak(g, .075, .009, .155, cat('#1c2026', .25), 0, .006, 0); const k = new THREE.Mesh(new THREE.PlaneGeometry(.066, .14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#8fc3e6' })); k.position.y = .0115; g.add(k); },
    perhiasan(g) { kotak(g, .17, .08, .12, cat('#6b1f2e', .55), 0, .04, 0); kotak(g, .174, .012, .124, cat('#d9b45a', .3, .8), 0, .06, 0); kotak(g, .03, .03, .01, cat('#d9b45a', .3, .8), 0, .052, .063); },
    toples(g) { const o = new THREE.Mesh(new THREE.CylinderGeometry(.055, .055, .14, 24), new THREE.MeshStandardMaterial({ color: '#dbe9ee', roughness: .1, transparent: true, opacity: .45 })); o.position.y = .07; const u = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .07, 18), cat('#7fa86b', .9)); u.position.y = .04; const t = new THREE.Mesh(new THREE.CylinderGeometry(.058, .058, .025, 24), cat('#c0392b')); t.position.y = .15; g.add(u, o, t); },
  };
  const lokal = () => [hero.position.x - RUANG[M.id].di[0], hero.position.z - RUANG[M.id].di[1]], bawa = () => M.ambil.filter((id) => LOOT[id].harga).length;
  /** Jam-jam ini rumahnya gelap, jadi pemain menyalakan senter ponsel. */
  const gelapnya = () => { const j = hari().jam(); return j >= 18 || j < 5.6; };

  async function bukaKunci(p) {
    const s = [sin(p.hadap), cos(p.hadap)]; hero.position.set(p.x + s[0] * .75, 0, p.z + s[1] * .75); hero.heading = p.hadap + Math.PI; hero.speed = 0; T.buka();
    T.sudut = { dari: [p.x + s[0] * 1.9 + s[1] * 1.25, 1.75, p.z + s[1] * 1.9 - s[0] * 1.25], lihat: [p.x + s[0] * .3, 1.15, p.z + s[1] * .3] }; T.tiap = () => { hero.object.updateMatrixWorld(true); raih(hero, 'Right', [-.1, 1.02, .42], [-1, -.5, -.3]); raih(hero, 'Left', [.08, 1.0, .4], [1, -.5, -.3]); };
    const hasil = [null, null, null]; let kena = 0, salah = 0; T.hasil(hasil);
    try {
      while (kena < 3 && salah < 3) {
        const lebar = .26 - kena * .05, a = .12 + Math.random() * (.76 - lebar), v = await T.jarum({ judul: salah ? `Buka kuncinya pelan-pelan. Sisa kesempatan: ${3 - salah}.` : 'Buka kuncinya. Tekan waktu jarumnya di bagian hijau.', tombol: 'Putar', laju: .6 + kena * .12, hijau: [a, a + lebar] }); if (v === null) return null;
        if (v >= a && v <= a + lebar) { hasil[kena++] = true; T.hasil(hasil); play.klik?.(); await T.jeda(.5, kena < 3 ? 'Satu bagian kuncinya terbuka.' : 'Kuncinya terbuka.'); } else { salah++; play.bentur(); await T.jeda(.8, salah < 3 ? 'Kuncinya berbunyi. Tetangga bisa dengar.' : 'Bunyinya terlalu keras!'); }
      }
    } finally { T.tutup(); }
    return kena >= 3;
  }
  async function siapkanOrang(rupa) {
    const asal = sumber(rupa === 'p' ? 'ibu-belanja' : 'bapak-kuli'); if (!asal) return null; const o = salin(asal); o.object.visible = false; scene.add(o.object); o.object.userData.ruangan = true; return o;
  }
  /** Berbaring di ranjangnya, kepala di bantal. */
  function tidurkan(o, id) {
    const [bx, by, bz] = DENAH[id].tidur, [x, z] = titikRuang(id, [bx, bz]); o.position.set(x, 0, z + .9); o.heading = 0; o.fall(); for (let i = 0; i < 80; i++) o.update(.05); o.position.y = by; o.object.updateMatrixWorld(true); const h = o.object.getObjectByName('Head').getWorldPosition(V()); o.position.z += z - h.z; o.position.x += x - h.x; o.object.visible = true;
  }
  async function mulai() {
    const { p, i, rupa, malam } = mau; mau = null; sibuk = true; sibukkan(true); const g = hari();
    try {
      const bisa = await bukaKunci(p); if (bisa === null) { kabar('Kamu tidak jadi masuk', 'biasa'); return; }
      if (!bisa) { g.naikDicari(1); g.s.jejakKotor++; celetuk('warga', 'Woi! Siapa itu di pintu orang?!'); kabar('Tetangga melihatmu. Pergi dari sini!', 'buruk'); return; }
      const id = 5 + (i % 2), R = RUANG[id], grup = new THREE.Group(), benda = {}; grup.position.set(R.di[0], 0, R.di[1]); grup.userData.ruangan = true;
      // tiga atau empat barang per rumah, tetap untuk satu pintu
      const lewati = Object.keys(LOOT)[(i * 7) % 5], ada = Object.keys(DENAH[id].barang).filter((b) => b !== lewati); for (const b of ada) { const d = DENAH[id].barang[b]; if (d.length < 5) continue; const o = new THREE.Group(); BENTUK[b](o); o.position.set(d[2], d[3], d[4]); if (b === 'perhiasan') o.rotation.y = -Math.PI / 2; grup.add(o); benda[b] = o; } scene.add(grup);
      const [orang] = await Promise.all([siapkanOrang(rupa), rumah.siapkan(id, PERABOTNYA)]);
      M = { p, i, id, malam, awas: 0, sisa: SISA, ambil: [], uang: 0, orang, grup, benda, ada: new Set(ada), keadaan: malam ? 'tidur' : 'pergi', hasil: null, ingat: 0, t: 0, dibaca: false };
      await gelap('', 300, () => { if (malam && orang) tidurkan(orang, id); const [x, z] = depanPintu(id); pindah(x, z, Math.PI, true); rumah.tampil(id); dalam.masuk(); });
      kabar(malam ? 'Pemiliknya tidur di dalam. Berjalan pelan, jangan berlari.' : 'Rumahnya kosong. Pemiliknya bisa pulang kapan saja.', 'biasa');
    } catch (e) { console.warn('maling:', e); if (M) await keluar(); } finally { sibuk = false; sibukkan(false); }
  }
  function bongkar() { const m = M; M = null; if (m.orang) buang(m.orang); m.grup.removeFromParent(); m.grup.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); }
  /** Lewat pintu depan, dibawa atau tidak, lalu akibatnya. */
  async function keluar() {
    if (!M) return; const m = M, h = m.hasil ?? { dilihat: m.dilihat, bawa: true }, g = hari(), ambil = h.bawa ? m.ambil : [], uang = h.bawa ? m.uang : 0; sibuk = true; sibukkan(true); T.tutup();
    await gelap('', 300, () => { const s = m.p.hadap; if (ruangDi(hero.position.x, hero.position.z)) pindah(m.p.x + sin(s) * 1.1, m.p.z + cos(s) * 1.1, s); bongkar(); }, () => dalam.keluar()); sibuk = false; sibukkan(false); if (h.penjara) return penjara();
    if (h.diam) return; await ajak(akibatMaling(g, m.i, ambil, uang, h.dilihat)); if (h.dilihat && !g.s.tamat) kejar();
  }
  async function ambil(b) {
    if (sibuk || !M) return; if (bawa() >= MUAT && LOOT[b].harga) return kabar('Tanganmu penuh. Keluar dulu.', 'buruk'); const m = M, L = LOOT[b], d = DENAH[m.id].barang[b]; sibuk = true; sibukkan(true);
    try {
      hero.speed = 0; if (d.length > 2) { const [x, z] = titikRuang(m.id, [d[2], d[4]]); hero.heading = atan2(x - hero.position.x, z - hero.position.z); } T.buka(); const lebar = .24, a = .15 + Math.random() * .45, v = await T.jarum({ judul: m.malam ? 'Ambil tanpa suara. Tekan waktu jarumnya di bagian hijau.' : 'Cepat, tapi jangan sampai jatuh. Tekan waktu jarumnya di bagian hijau.', tombol: 'Ambil', laju: L.sulit * .8, hijau: [a, a + lebar] }); T.tutup(); if (v === null || M !== m) return;
      const bagus = v >= a && v <= a + lebar; m.ada.delete(b); m.ambil.push(b); if (m.benda[b]) m.benda[b].visible = false; const u = isiUang(b, Math.random); m.uang += u; if (!bagus) { m.awas = min(1, m.awas + (m.malam ? .34 : .18)); play.bentur(); } else play.koin(); kabar(`${u ? `Dapat ${rp(u)}` : `${L.nama[0].toUpperCase()}${L.nama.slice(1)} masuk ke tasmu`}${bagus ? '' : ', tapi ada yang jatuh dan berbunyi'}`, bagus ? 'baik' : 'buruk');
    } finally { T.tutup(); sibuk = false; sibukkan(false); }
  }
  function baca() {
    const m = M, n = SECARIK[m.i % SECARIK.length]; m.dibaca = true; return { baris: n.map((t) => ['layar', t]), pilihan: [m.ambil.length > 0 && { t: 'Taruh lagi semuanya di tempatnya', jalur: 'baik', aksi: () => { for (const b of m.ambil) { m.ada.add(b); if (m.benda[b]) m.benda[b].visible = true; } m.ambil = []; m.uang = 0; hari().s.jejakKotor = max(0, hari().s.jejakKotor - 1); return { baris: [['layar', 'Kamu mengembalikan semuanya, persis di tempat semula. Tidak akan ada yang tahu. Kecuali kamu.']] }; } }, { t: 'Tinggalkan' }] };
  }
  function bangunkan(m) {
    const [x, z] = m.keadaan === 'tidur' ? titikRuang(m.id, DENAH[m.id].bangun) : depanPintu(m.id); m.keadaan = 'cari'; m.t = 0; if (!m.orang) return; m.orang.state = 'free'; m.orang.object.rotation.set(0, 0, 0); m.orang.position.set(x, 0, z); m.orang.heading = m.malam ? 0 : Math.PI; m.orang.object.visible = true; for (let i = 0; i < 12; i++) m.orang.update(.05);
    play.pukul(); celetuk('pintu', m.malam ? 'Siapa itu? Siapa di sana?!' : 'Lho, kok pintunya tidak dikunci?'); kabar(m.malam ? 'Dia bangun! Keluar lewat pintu depan.' : 'Pemiliknya pulang! Hindari dia, lalu keluar lewat pintu depan.', 'buruk');
  }
  function gerakOrang(m, dt) {
    const o = m.orang, A = lokal(), R = RUANG[m.id].di, B = [o.position.x - R[0], o.position.z - R[1]], D = DENAH[m.id], jauh = hypot(A[0] - B[0], A[1] - B[1]); m.t += dt;
    if (m.keadaan === 'cari' && m.t > .9 && D.kamar(...A) === D.kamar(...B)) { m.keadaan = 'kejar'; m.dilihat = true; celetuk('pintu', 'Maling! Maling!'); play.peluit(); }
    const tujuan = m.t < .9 ? null : m.keadaan === 'kejar' || m.malam ? A : (m.t % 14 < 7 ? D.bangun : [RUANG[m.id].koper[0], RUANG[m.id].koper[1]]);
    if (!tujuan) o.move(0, 0); else { const [x, z] = langkahKe(m.id, B, tujuan), dx = x - B[0], dz = z - B[1], l = hypot(dx, dz) || 1, v = m.keadaan === 'kejar' ? 1 : .6; if (l < .3) o.move(0, 0); else { m.macet = hypot(B[0] - (m.dulu?.[0] ?? 9e3), B[1] - (m.dulu?.[1] ?? 9e3)) < .25 * dt ? (m.macet ?? 0) + dt : max(0, (m.macet ?? 0) - dt * .5); const k = m.macet > .3 ? (Math.floor(m.t / 2) % 2 ? 1.2 : -1.2) : 0, c = cos(k), s = sin(k); o.move((dx * c - dz * s) / l * v, (dz * c + dx * s) / l * v, false); } }
    m.dulu = B; tembok(o.position); return jauh < .85 && m.keadaan === 'kejar';
  }
  async function tertangkap(m) {
    sibuk = true; sibukkan(true); hero.speed = 0; m.orang.move(0, 0); hero.heading = atan2(m.orang.position.x - hero.position.x, m.orang.position.z - hero.position.z); m.orang.heading = hero.heading + Math.PI; play.pukul(); m.hasil = { dilihat: true, bawa: false }; sibukkan(false);
    await ajak(tertangkapDiRumah(hari(), m.i, m.ambil, (dilihat, bawaan) => { m.hasil = { dilihat, bawa: bawaan, diam: !dilihat, penjara: hari().s.tanda.sel }; })); sibuk = false; await keluar();
  }
  return {
    get di() { return !!M; }, get kini() { return M; }, get mau() { return !!mau; }, get jalan() { return !!M || sibuk; },
    /** Pilihan untuk percakapan di depan pintu. */
    pilihan: (p, i, rupa, malam, kunci) => ({ t: 'Masuk diam-diam', kunci, aksi: () => ({ baris: [['layar', malam ? 'Kamu menoleh ke kiri dan kanan. Jalannya sepi, dan orang di dalam sedang tidur.' : 'Kamu menoleh ke kiri dan kanan. Tidak ada yang melihat ke sini.']], selesai: () => { mau = { p, i, rupa, malam }; } }) }),
    keluar,
    /** Yang bisa dilakukan di dalam: [titik, tulisan, kerja langsung atau percakapan]. */
    get titik() { if (!M || sibuk) return []; const id = M.id, l = [...M.ada].map((b) => [titikRuang(id, DENAH[id].barang[b]), LOOT[b].aksi, () => ambil(b)]); if (!M.dibaca) l.push([titikRuang(id, DENAH[id].secarik), 'Lihat yang ditempel di dinding', null, baca]); return l; },
    /** Panel di layar: apa yang harus dilakukan dan seberapa dekat ketahuan. */
    layar() { if (!M) return null; const m = M, isi = bawa(), pulang = m.keadaan === 'kejar' || m.keadaan === 'cari'; return { tugas: pulang ? 'Keluar lewat pintu depan sebelum tertangkap.' : !m.ada.size || isi >= MUAT ? 'Keluar lewat pintu depan.' : m.malam ? 'Ambil barang tanpa membangunkan pemiliknya, lalu keluar.' : 'Ambil barang, lalu keluar sebelum pemiliknya pulang.', bar: pulang ? null : [m.malam ? 'Suaramu' : 'Pemilik pulang', m.malam ? m.awas : 1 - m.sisa / SISA, (m.malam ? m.awas : 1 - m.sisa / SISA) > .7] }; },
    get musik() { return !M ? 0 : M.keadaan === 'kejar' ? 2 : 1; },
    senter: () => (M && gelapnya() ? { x: hero.position.x, y: hero.position.y, z: hero.position.z, h: hero.heading, senter: true } : null),
    pintu: () => (M ? [M.p.x + sin(M.p.hadap) * 1.1, M.p.z + cos(M.p.hadap) * 1.1] : null),
    update(dt, waktu) {
      if (mau && waktu && !sibuk) return void mulai(); if (!M) return; const m = M; if (!ruangDi(hero.position.x, hero.position.z) && !sibuk) return void bongkar();      // dipindahkan urusan lain
      if (m.orang) m.orang.update(dt); if (m.keadaan === 'tidur' && m.orang) pose(m.orang, 'baringSempit'); if (!waktu && !(sibuk && T.di)) { if (m.orang && m.keadaan !== 'tidur') m.orang.move(0, 0); return; }
      if (m.keadaan === 'tidur') { if (!sibuk && m.awas < 1) m.awas = max(0, min(1, m.awas + suaraLangkah(hero.speed) * dt)); if (m.awas > .6 && !m.ingat) { m.ingat = 1; celetuk('pintu', 'Mmh... kucing, ya?'); } if (m.awas < .3) m.ingat = 0; if (m.awas >= 1) bangunkan(m); }
      else if (m.keadaan === 'pergi') { m.sisa -= dt * (hero.speed > 2.2 ? 1.6 : 1) + m.awas * 40; m.awas = 0; if (m.sisa < 22 && !m.ingat) { m.ingat = 1; play.ketuk?.(); kabar('Ada suara motor berhenti di depan rumah', 'buruk'); } if (m.sisa <= 0) { if (sibuk) T.berhenti(); bangunkan(m); } }
      else if (m.orang && !sibuk && gerakOrang(m, dt)) tertangkap(m);
    },
  };
}
