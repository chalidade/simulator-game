import * as THREE from 'three';
import { RANI } from './adegan-teks.js';
import { rasakan, tatap } from './peran.js';
import { BUKA_MARKAS, DENAH, MARKAS, OBROLAN, TUTUP_MARKAS, bacaNaskah, bukaArsip, bukaKomputer, diMarkas, diajakRani, diperiksa, ditangkapJalan, ditangkapMarkas, komputerTerkunci, markasPulang, markasTerbuka, ruang, terlarang } from './markas-data.js';

const { hypot, min, max, PI } = Math, jepit = (x, a, b) => min(b, max(a, x));

/**
 * Misi "Bongkar markas pinjol": menyamar di lantai 3, mengambil isi komputernya, lalu lari pulang.
 * Dipanggil dari misi.js, dan memakai alat-alatnya. ruangan: hasil buatRuangMarkas.
 */
export function buatMarkas({ kini, mulai, bubar, usai, taruh, sembunyikan, gerak, hadap, ikuti, rekam, lihat, gambarKipas, kipas, ajakMisi, adegan, muka, sekitar, hero, warga, ruangan, salin, kemeja, gelap, hari, celetuk, kabar, play, spanduk, naik, bis, arahKamera, pinjam }) {
  const H = hero.position, jarak = (p) => hypot(p.x - H.x, p.z - H.z), dekat = ([x, z], r) => hypot(x - H.x, z - H.z) < r, V = ([x, z]) => new THREE.Vector3(x, 0, z);
  let raniHadir = false, waktu = 0;

  /** Orang di kursi: salinan warga yang sedang duduk, sekali saja. */
  function siapkanStaf() {
    const contoh = ['kantoran', 'sinta', 'lastri', 'cepat'].map((id) => { const p = warga[id], ingat = [p.position.clone(), p.heading, p.object.visible]; if (p.laga || p.state !== 'free') return null; p.object.visible = true; p.sit({ position: new THREE.Vector3(0, 0, 0), heading: 0 }); for (let i = 0; i < 90 && p.state !== 'sitting'; i++) p.update(.1); p.update(.1); const o = salin(p); p.leave(); p.state = 'free'; p.position.copy(ingat[0]); p.heading = ingat[1]; p.object.visible = ingat[2]; return { o, salin: () => salin({ object: o }) }; }).filter(Boolean);
    ruangan.isi((n) => contoh.length ? contoh[n % contoh.length].salin() : null);
  }
  function lepasRani() { if (raniHadir) { raniHadir = false; sembunyikan('rani'); pinjam('rani', false); } }
  async function masuk() {
    lepasRani(); const g = hari(), perabot = ruangan.siapkan();
    await gelap('Lantai 3', 700, () => {
      siapkanStaf(); ruangan.grup.visible = true; kemeja(true); H.set(DENAH.tangga[0], 0, DENAH.tangga[1] - .5); hero.heading = PI; arahKamera(0);
      const m = mulai({ id: 'markas', tahap: 'dalam', t: 0, orang: ['pengawas', 'satpam'], jejak: [[H.x, H.z]], curiga: 0, puncak: 0, hasil: null, lepas: 0, naskah: false, arsip: false, bicaraT: 6, diamT: 0 });
      m.jaga = [['pengawas', DENAH.pengawas, 0], ['satpam', DENAH.satpam, 1]].map(([id, rutin, k]) => ({ id, rutin, n: 1, p: taruh(id, ...rutin[0], 0), i: 0, diam: 1, kipas: kipas[k] })); g.s.tenaga = max(g.s.tenaga, 60);
    });
    await Promise.race([perabot, new Promise((r) => setTimeout(r, 4000))]); const m = kini(); if (m?.id !== 'markas') return; const p = m.jaga[0].p, [x0, z0] = ruang(17.8, 15.2), [x1, z1] = ruang(5, 7);
    await adegan([
      { lama: 3, teks: BUKA_MARKAS[0], dari: [x0, 2.7, z0], ke: [x0 - 1.6, 2.5, z0 - .6], lihat: [x1, 1.5, z1], tiap(t, dt) { ruangan.update(waktu += dt); for (const j of m.jaga) gerak(j.p, ...j.rutin[1], .3, dt); } },
      { lama: 2, teks: BUKA_MARKAS[1], dari: () => [p.position.x + 1.7, 1.55, p.position.z - .8], ke: () => [p.position.x + 1.4, 1.55, p.position.z - .6], lihat: () => muka(p)(), mulai() { p.talk(2); }, tiap(t, dt) { ruangan.update(waktu += dt); gerak(p, 0, 0, 0, dt); } },
    ]);
    if (kini() === m) { spanduk(MARKAS.nama, 'Jalan biasa. Jangan lari', true); }
  }
  function alarm() { const m = kini(); if (m?.tahap !== 'dalam') return; m.tahap = 'lari'; m.t = 0; m.kena = 0; for (const j of m.jaga) { j.kipas.visible = false; j.i = max(0, m.jejak.length - 1); } play.peluit(); celetuk('pengawas', m.hasil ? 'Siapa yang di komputer saya?!' : 'Itu bukan karyawan! Tahan!'); kabar('Lari ke tangga!', 'buruk'); }
  /** Keluar ruangan. ke: 'luar' dikejar, 'depan' aman. */
  const turun = (ke) => { const m = kini(); if (m.pindah) return; m.pindah = true; play.pintu?.(); return void gelap('', 450, () => {
    ruangan.grup.visible = false; for (const j of m.jaga) { j.kipas.visible = false; sembunyikan(j.id); } H.set(MARKAS.keluar[0], 0, MARKAS.keluar[1]); hero.heading = -PI / 2; arahKamera(PI / 2); if (hero.state === 'sitting') hero.leave();
    if (ke !== 'luar') return void bubar();
    Object.assign(m, { tahap: 'luar', t: 0, pindah: false, orang: ['codet', 'gondrong'], jejak: [[H.x + 7, H.z], [H.x, H.z]], lolos: 0, buta: 0, kena: 0, bebas: false });
    m.pengejar = m.orang.map((id, n) => ({ id, p: taruh(id, H.x + 7 + n * 1.4, H.z + (n - .5) * .7, -PI / 2), i: 0 })); celetuk('preman', 'Itu orangnya! Yang bajunya kerapian!'); kabar('Lari ke warung Bu Tini, atau hilang dari pandangan mereka', 'buruk');
  }); };
  function tertangkap(node, dorong) { const m = kini(); play.bentur(); m.kena = 0; for (const p of dorong) p.move(0, 0); ajakMisi(node, dorong[0] === m.jaga[0].p || m.tahap !== 'luar' ? 'pengawas' : m.pengejar[0].id, () => {
    if (kini() !== m) return; if (m.nasib === 'lagi') { m.lepas++; for (const p of dorong) { const d = jarak(p.position) || 1; p.position.x += (p.position.x - H.x) / d * 2.4; p.position.z += (p.position.z - H.z) / d * 2.4; } m.t = 0; m.tertegun = 1.6; return; }
    spanduk('Misi gagal', 'Rani masih di sana. Coba lagi', false); if (m.tahap === 'luar') bubar(); else turun('depan');
  }); }

  // ---- di dalam ----------------------------------------------------------------------------------------------
  function dalam(m, dt) {
    ruangan.update(waktu += dt); rekam(); const g = hari(), duduk = hero.state === 'sitting', lari = hero.speed > 2.4, batas = terlarang(H.x, H.z); m.diamT = hero.speed > .3 || duduk ? 0 : m.diamT + dt; let naikNya = 0; m.tertegun = max(0, (m.tertegun ?? 0) - dt);
    for (const j of m.jaga) {
      const p = j.p, D = jarak(p.position);
      if (m.tahap === 'lari') { ikuti(p, j, m.t < .9 || m.tertegun ? 0 : .9, dt, .6); continue; }
      const melihat = lihat(p.position, 8.5) && (D < 1 || Math.abs(Math.atan2(Math.sin(Math.atan2(H.x - p.position.x, H.z - p.position.z) - p.heading), Math.cos(Math.atan2(H.x - p.position.x, H.z - p.position.z) - p.heading))) < .72);
      if (melihat && !duduk) naikNya = max(naikNya, batas ? .5 : lari ? .5 : m.diamT > 5 ? .22 : 0);
      if (j.id === 'pengawas' && melihat && D < 2 && !m.kuis && !duduk && !batas) { m.kuis = true; return void ajakMisi(diperiksa(g, (ya) => { m.curiga = ya ? 0 : min(.92, m.curiga + .55); }), 'pengawas', () => { if (kini() === m) kabar(m.curiga < .1 ? 'Dia percaya' : 'Dia mulai curiga. Duduk di kursi kosong, pura-pura menelepon', m.curiga < .1 ? 'baik' : 'buruk'); }); }
      if (melihat && (batas || m.curiga > .5) && !duduk) { hadap(p, H.x, H.z, dt, 4); gerak(p, 0, 0, 0, dt); } else if (j.diam > 0) { j.diam -= dt; gerak(p, 0, 0, 0, dt); } else if (gerak(p, ...j.rutin[j.n], .34, dt) < .35) { j.n = (j.n + 1) % j.rutin.length; j.diam = 1.1; }
      gambarKipas(j.kipas, p, 8.5, m.curiga);
    }
    if (m.tahap === 'lari') {
      const p = m.jaga.map((j) => j.p).find((q) => jarak(q.position) < 1.05); m.kena = p && m.t > 1 && !m.tertegun ? m.kena + dt : max(0, m.kena - dt); m.terlihat = true;
      if (m.kena > .35) tertangkap(ditangkapMarkas(g, m.hasil, (c) => { m.nasib = c; }, !m.lepas), m.jaga.map((j) => j.p)); return;
    }
    m.curiga = jepit(m.curiga + dt * (naikNya || (duduk ? -.22 : -.05)), 0, 1); m.puncak = m.curiga; if (naikNya > .5 && !m.tegur) { m.tegur = true; celetuk(batas ? 'pengawas' : 'satpam', batas ? 'Hei, ngapain di situ?' : 'Jangan lari di kantor!'); }
    if ((m.bicaraT -= dt) < 0) { m.bicaraT = 9 + Math.random() * 5; m.ke = ((m.ke ?? -1) + 1) % OBROLAN.length; celetuk('staf', OBROLAN[m.ke]); }
    if (m.curiga >= 1) alarm();
  }
  // ---- di jalan ----------------------------------------------------------------------------------------------
  function luar(m, dt) {
    rekam(); m.tertegun = max(0, (m.tertegun ?? 0) - dt); if (!m.bebas) {
      const terlihat = m.pengejar.some((q) => lihat(q.p.position, bis() ? 14 : 22)); m.terlihat = terlihat; m.buta = terlihat ? 0 : m.buta + dt; m.lolos = jepit(m.lolos + (terlihat ? -dt * .2 : dt / 5), 0, 1); let kena = null;
      for (const q of m.pengejar) { ikuti(q.p, q, m.t < 1 || m.tertegun ? 0 : m.buta > 1.5 ? .55 : m.t < 12 ? .94 : .87, dt); if (jarak(q.p.position) < 1.1 && !naik() && !bis()) kena = q; } m.kena = kena ? m.kena + dt : max(0, m.kena - dt);
      if (m.kena > .4) return tertangkap(ditangkapJalan(hari(), m.hasil, (c) => { m.nasib = c; }, m.lepas < 2), m.pengejar.map((q) => q.p));
      if (m.lolos >= 1) { m.bebas = true; m.terlihat = false; for (const q of m.pengejar) sembunyikan(q.id); m.orang = []; play.masuk(); kabar('Mereka kehilangan kamu. Pulang ke warung Bu Tini', 'baik'); }
    }
    if (dekat(MARKAS.pulang, 2.8) && !naik()) { m.tahap = 'pulang'; m.terlihat = false; for (const q of m.pengejar) sembunyikan(q.id); m.orang = ['rani']; pinjam('rani', true); const r = taruh('rani', MARKAS.pulang[0] - 1.6, MARKAS.pulang[1] + .9, 0); hadap(r, H.x, H.z, 9); ajakMisi(markasPulang(hari(), m.hasil, (isi) => { m.isi = isi; }), 'rani', () => { if (kini() === m) usai(`Misi selesai: ${MARKAS.nama}`, m.isi, penutup(m)); }); }
  }
/** Potongan dekat Rani. */
  const rani = (teks, lama, rasa, lain) => { const r = warga.rani; return { lama, teks, lagu: .7, hening: 1, get wajah() { return [r, [-.17, .02, 1.0], [-.1, .01, .78]]; }, rasa: () => [[r, rasa, 1, null]], tiap(q, dt) { gerak(r, 0, 0, 0, dt); }, ...lain }; };
  /** Kenapa Rani berdiri di seberang ruko itu. */
  function buka() {
    const r = warga.rani, T = RANI.buka, bawah = () => new THREE.Vector3(...sekitar(r, .5, .1, 1.0)()); return [
      { lama: 4.6, teks: T[0], lagu: .6, hitam: .5, dari: sekitar(r, 1.3, -2.2, 1.55), ke: sekitar(r, 1.1, -1.6, 1.5), lihat: muka(r, 1.35), rasa: () => [[r, 'tahan', .9, bawah()]], saat: [[.8, () => play.bunyi()], [2.4, () => play.bunyi()]], tiap(q, dt) { gerak(r, 0, 0, 0, dt); } },
      rani(T[1], 5, 'sedih', { rasa: () => [[r, 'sedih', .5, bawah()]], saat: [[1.8, () => { rasakan(r, 'tahan'); tatap(r, hero); }]] }),
      rani(T[2], 5, 'tahan', { hening: 1.6, rasa: () => [[r, 'tahan', 1, new THREE.Vector3(...sekitar(r, 8, 2, 7)())]], saat: [[2.6, () => { rasakan(r, 'sedih', .6); tatap(r, null); }]] }),
    ];
  }
  function penutup(m) {
    const [t] = TUTUP_MARKAS[m.hasil], r = warga.rani, T = RANI[m.hasil], tini = t[0] === 'tini', p = tini ? warga.tini : r; if (!r.object.visible) return [];
    const awal = p.object.visible ? [{ lama: 3, teks: t, dari: sekitar(p, 1.8, .4, 1.5), ke: sekitar(p, 1.5, .3, 1.5), lihat: muka(p, tini ? 1.35 : 1.42), rasa: () => [[p, m.hasil === 'jual' ? 'sedih' : 'senyum', .9, tini ? null : hero]], tiap(q, dt) { gerak(r, 0, 0, 0, dt); } }] : [];
    if (m.hasil === 'salin') return [...awal, rani(T[0], 6, 'haru', { pudar: .9, hening: 2, saat: [[2.6, () => rasakan(r, 'senyum')], [4, () => rasakan(r, 'haru')]] })];
    if (m.hasil === 'hapus') return [...awal, rani(T[0], 4.4, 'cemas', { rasa: () => [[r, 'kaget', .3, new THREE.Vector3(...sekitar(r, .5, .1, 1.0)())]], saat: [[1.6, () => rasakan(r, 'haru')]] }), rani(T[1], 4, 'haru', { pudar: .9, rasa: () => [[r, 'haru', 1, hero]] })];
    const arah = r.heading + PI * .8; return [...awal, { lama: 5, teks: T[0], lagu: .6, pudar: 1, dari: [r.position.x, 1.6, r.position.z], lihat: () => [r.position.x, 1.25, r.position.z], ke: [r.position.x + .2, 1.75, r.position.z + .3], fov: [36, 30], buka: .006, rasa: () => [[r, 'sedih', 1, null], [hero, 'kecut', 1, r]], saat: [[1.4, () => play.bunyi()]], mulai() { r.position.x += Math.sin(arah) * 1.6; r.position.z += Math.cos(arah) * 1.6; }, tiap(q, dt) { gerak(r, r.position.x + Math.sin(arah) * 5, r.position.z + Math.cos(arah) * 5, .3, dt); } }];
  }

  return {
    diMarkas: () => diMarkas(H.x), alarm, mulai: masuk,
    coba(hasil) { pinjam('rani', true); taruh('rani', H.x - 1.2, H.z + .6, PI / 2); return adegan(hasil ? penutup({ hasil }) : buka()); },
    /** Rani menunggu di depan ruko selama misinya bisa dimulai dan pemain cukup dekat. */
    tunggu() { const g = hari(), mau = markasTerbuka(g) && dekat(MARKAS.di, 40), r = warga.rani; if (mau && !raniHadir && !r.laga && (!r.object.visible || jarak(r.position) > 12)) { raniHadir = true; ruangan.siapkan(); pinjam('rani', true); taruh('rani', ...MARKAS.di, PI / 5); } else if (!mau) lepasRani(); if (raniHadir) r.position.set(MARKAS.di[0], r.position.y, MARKAS.di[1]); },
    napas(dt) { if (raniHadir) { const r = warga.rani; if (dekat(MARKAS.di, 6)) hadap(r, H.x, H.z, dt, 3); gerak(r, 0, 0, 0, dt); } },
    tawaran() { let hasil = null; return raniHadir && dekat(MARKAS.di, 2.4) ? { aksi: 'Temui Rani', siapa: 'rani', adegan: hari().s.misi.tonton.markas ? null : () => { hari().s.misi.tonton.markas = true; return adegan(buka()); }, node: () => diajakRani(hari(), (c) => { hasil = c; }), beres: () => { if (hasil === 'masuk') masuk(); } } : null; },
    update(m, dt) { if (m.pindah) return; if (m.tahap === 'dalam' || m.tahap === 'lari') dalam(m, dt); else if (m.tahap === 'luar') luar(m, dt); },
    diam(m, dt) { if (m.tahap === 'dalam' || m.tahap === 'lari') ruangan.update(waktu += dt); },
    pilihan(m) {
      if (m.pindah || m.tahap === 'luar' || m.tahap === 'pulang') return null; const g = hari(), aman = m.tahap === 'dalam';
      if (hero.state === 'sitting') return { aksi: 'Tutup telepon, berdiri', langsung: () => hero.stand() }; if (hero.state !== 'free') return null;
      if (dekat(DENAH.tangga, 1.5)) return aman ? { aksi: 'Turun, batal dulu', langsung: () => turun('depan') } : { aksi: 'Turun tangga', langsung: () => turun(m.hasil ? 'luar' : 'depan') };
      if (!aman) return null;
      if (!m.naskah && dekat(DENAH.naskah, 1.5)) return { aksi: 'Baca naskahnya', node: () => bacaNaskah(() => { m.naskah = true; kabar('Sandi: senyum123', 'baik'); }) };
      if (!m.arsip && dekat(DENAH.arsip, 1.6)) return { aksi: 'Buka lemari arsip', node: () => bukaArsip(() => { m.arsip = true; kabar('Nomor staf: 001', 'baik'); }) };
      if (!m.hasil && dekat(DENAH.komputer, 1.4)) return m.naskah && m.arsip ? { aksi: 'Pakai komputernya', node: () => bukaKomputer(g, (c) => { m.hasil = c; }), beres: () => { if (kini() === m && m.hasil) alarm(); } } : { aksi: 'Lihat komputernya', node: () => komputerTerkunci(m) };
      const k = DENAH.kosong.find((q) => dekat(q, 1.2)); if (k) return { aksi: 'Pura-pura menelepon', langsung: () => { hero.sit({ position: new THREE.Vector3(k[0], 0, k[1]), heading: k[2] }); celetuk('kamu', 'Selamat siang. Iya, Bu. Saya juga sedih.'); } };
      return null;
    },
    sasaran(m) {
      if (m.tahap === 'luar') return [['Warung Bu Tini', V(MARKAS.pulang), 2.2]]; if (m.tahap === 'lari') return [['Tangga', V(DENAH.tangga), 2.2]]; if (m.tahap === 'pulang') return [];
      return m.naskah && m.arsip ? [['Komputer pengawas', V(DENAH.komputer), 1.5]] : [!m.naskah && ['Papan naskah', V(DENAH.naskah), 2.3], !m.arsip && ['Lemari arsip', V(DENAH.arsip), 2.1]].filter(Boolean);
    },
    layar(m) {
      if (m.tahap === 'luar') return m.bebas ? { tugas: 'Pulang ke warung Bu Tini', bar: null } : { tugas: 'Lari ke warung Bu Tini', bar: ['Lolos', m.lolos, m.terlihat] };
      if (m.tahap !== 'dalam') return { tugas: 'Lari ke tangga', bar: null };
      return { tugas: m.naskah && m.arsip ? 'Buka komputer di ruang pengawas' : m.naskah ? 'Cari nomor staf di lemari arsip' : m.arsip ? 'Cari sandi di papan naskah' : 'Cari sandi dan nomor staf. Jangan lari', bar: ['Curiga', m.curiga, m.curiga > .55] };
    },
    selesai() { kemeja(false); pinjam('rani', false); ruangan.grup.visible = false; if (diMarkas(H.x)) { H.set(MARKAS.keluar[0], 0, MARKAS.keluar[1]); if (hero.state === 'sitting') hero.leave(); } },
  };
}
