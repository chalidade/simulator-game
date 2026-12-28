import * as THREE from 'three';
import { BAPAK } from './adegan-teks.js';
import { rasakan, tatap } from './peran.js';
import { BALAP, TERIAK_BALAP, balapTerbuka, diajakBalap, kalahBalap, menangBalap } from './balap-data.js';
import { diJalur, lingkar } from './lalu-lintas.js';

const { hypot, atan2, sin, cos, min, max, abs, PI } = Math, jepit = (x, a, b) => min(b, max(a, x)), belok = (a, b) => atan2(sin(b - a), cos(b - a));
export const LINTASAN = lingkar(BALAP.putaran, BALAP.geser);
/** Jarak di lintasan yang paling dekat dengan titik ini. */
export function cariJarak(x, z) { let s = 0, D = Infinity; for (let i = 0; i < LINTASAN.panjang; i += .5) { const p = diJalur(LINTASAN, i), d = hypot(p.x - x, p.z - z); if (d < D) { D = d; s = i; } } return s; }
/** Majukan jarak tempuh selama titiknya memang bergerak di sepanjang lintasan. Memotong jalan tidak dihitung. */
export function maju(s, x, z, lebar = 12) { const d = (t) => { const p = diJalur(LINTASAN, t); return hypot(p.x - x, p.z - z); }; for (let n = 0; n < 12 && d(s + .5) < d(s) && d(s + .5) < lebar; n++) s += .5; return s; }
/** Gas dan setang untuk mengikuti lintasan, dari letak dan laju sekarang. Dipakai lawan. sisi: meter ke kanan jalur. */
export function kemudi(o, s, laju, sisi = 0) {
  const depan = diJalur(LINTASAN, s + 2.6 + o.v * .42), h = depan.h, x = depan.x - cos(h) * sisi, z = depan.z + sin(h) * sisi, tikung = abs(belok(diJalur(LINTASAN, s + 1).h, diJalur(LINTASAN, s + 3 + o.v * 1.05).h));
  const mau = tikung > .25 ? min(laju, BALAP.tikung) : laju; return { gas: o.v < mau - .1 ? 1 : o.v > mau + .6 ? -.6 : 0, belok: jepit(-belok(o.h, atan2(x - o.x, z - o.z)) * 2.4, -1, 1) };
}

/** Misi "Balapan setoran": satu putaran melawan dua preman. Dipanggil dari misi.js, dan memakai alat-alatnya. */
export function buatBalap({ adegan, sekitar, kini, mulai, bubar, usai, taruh, ajakMisi, hero, warga, ramai, hari, celetuk, kabar, play, spanduk, gelap, naik, turun, motor, naikMotor, motorBaru, naikkan, tembok, arahKamera }) {
  const H = hero.position, undi = (l) => l[Math.floor(Math.random() * l.length)], menunggu = () => balapTerbuka(hari()) && hypot(H.x - BALAP.di[0], H.z - BALAP.di[1]) < 60; let armada = null;
  const sembunyikan = () => { if (armada) for (const a of armada) a.object.visible = false; };

  async function siap() {
    const g = hari(); armada ??= BALAP.lawan.map((l) => motorBaru(l.rupa));
    await gelap('Satu putaran', 700, () => {
      // garis mulai di dekat mulut gang, di bagian jalan yang sedang kosong
      const x0 = [0, -6, 6, -12, 12].map((d) => BALAP.garis + d).find((x) => !ramai.kendaraan.some((c) => hypot(c.x - x, c.z - 6) < 6)) ?? BALAP.garis, s0 = cariJarak(x0, 5.9), p = diJalur(LINTASAN, s0);
      if (!g.s.motor.ada) g.titipMotor(p.x, p.z, p.h); const M = motor(); M.taruh(p.x, p.z, p.h); g.s.bensin = max(g.s.bensin, 40); naikMotor(M); arahKamera(p.h + PI);
      const m = mulai({ id: 'balap', tahap: 'hitung', t: 0, orang: BALAP.lawan.map((l) => l.id), jejak: [], s0, s: s0, akhir: s0 + LINTASAN.panjang, posisi: 1, hitung: 3, turun: 0, bicara: 6, garis: p });
      m.lawan = BALAP.lawan.map((l, i) => { const o = armada[i], w = taruh(l.id, p.x, p.z, p.h); o.taruh(p.x + sin(p.h) * .8 - cos(p.h) * l.sisi, p.z + cos(p.h) * .8 + sin(p.h) * l.sisi, p.h); o.object.visible = true; o.pakai(true); naikkan(w, o.model.klip); o.dudukkan(w); return { ...l, o, w, s: s0, geser: l.sisi, macet: 0 }; });
    });
    if (kini()?.id === 'balap') spanduk(BALAP.nama, 'Kenanga, Pasar Lama, Melati, kembali ke gang', true);
  }
  function jalankan(l, m, dt) {
    const { o } = l, beda = l.s - m.s, ikat = jepit(-beda * .06, -1.5, 1.1); let laju = l.laju + ikat, mau = l.sisi * .7;
    for (const c of ramai.kendaraan) { const dx = c.x - o.x, dz = c.z - o.z, f = dx * sin(o.h) + dz * cos(o.h), k = -dx * cos(o.h) + dz * sin(o.h); if (f > -1 && f < 5 + o.v * 1.1 && abs(k) < 2.1) { mau = k > .6 ? -1.6 : 2.7; if (f < 5 && abs(k) < 1.2) laju = min(laju, 2.4); } }
    l.geser += jepit(mau - l.geser, -3 * dt, 3 * dt); const { gas, belok: b } = kemudi(o, l.s, laju, l.geser), saya = motor(), x = o.x, z = o.z;
    o.update(dt, gas, b, false, (p, r) => { tembok(p, r); ramai.senggol(p, r); if (naik()) for (const q of saya.badanDi()) { const dx = p.x - q.x, dz = p.z - q.z, d = hypot(dx, dz), J = r + .36; if (d < J && d > 1e-4) { p.x += dx / d * (J - d); p.z += dz / d * (J - d); } } });
    l.s = maju(l.s, o.x, o.z); l.macet = hypot(o.x - x, o.z - z) < .6 * dt ? l.macet + dt : 0; if (l.macet > 1.6) { l.macet = 0; l.s += 3; const p = diJalur(LINTASAN, l.s); if (!ramai.kendaraan.some((c) => hypot(c.x - p.x, c.z - p.z) < 4)) o.taruh(p.x, p.z, p.h); else l.s -= 3; }
  }
  const pasang = (l, dt) => { l.w.update(dt); l.o.dudukkan(l.w); };
  /** Semua kembali ke depan pangkalan, tempat suratnya ditaruhkan. */
  async function selesai(m, menang, berhenti) {
    m.tahap = 'pulang'; const g = hari(), saya = motor(), p = m.garis; if (menang) play.masuk(); else play.bentur(); saya.v = 0; for (const l of m.lawan) l.o.v = 0;
    await gelap('', 500, () => {
      if (naik()) turun(); saya.taruh(p.x - 3, p.z - .9, p.h); m.lawan.forEach((l, i) => { l.o.taruh(BALAP.di[0] + 3.4 + i * 1.9, 4.6 + i * .5, PI * 1.15); pasang(l, 0); }); H.set(BALAP.di[0] + .5, 0, BALAP.di[1] + .35); hero.heading = PI * .75; arahKamera(-PI * .3);
    });
    if (kini() === m) ajakMisi(menang ? menangBalap(g, (isi) => { m.isi = isi; }) : kalahBalap(g, berhenti), 'yanto', () => { if (kini() !== m) return; if (menang) usai(`Misi selesai: ${BALAP.nama}`, m.isi, penutup(hari().s.misi.balap)); else { bubar(); spanduk('Kalah balapan', 'Mas Yanto masih di pangkalan. Coba lagi besok malam', false); } });
  }

  // ---- adegan ----------------------------------------------------------------------------------------------
  const Y = () => warga.yanto, luas = (maju, kiri, y) => sekitar(Y(), maju, kiri, y), dekat = (teks, lama, rasa, lain) => ({ cahaya: .8, lama, teks, lagu: .7, hening: 1.2, get wajah() { return [Y(), [.36, .02, 1.0], [.27, .02, .78]]; }, rasa: () => rasa(Y()), ...lain });
  /** Kenapa STNK selembar itu penting. */
  function buka() {
    Y().object.visible = true; const T = BAPAK.buka, motorku = () => new THREE.Vector3(motor().x, .7, motor().z); return [
      { lama: 4.6, teks: T[0], cahaya: 1.15, lagu: .6, hitam: .5, dari: luas(3.2, 1.7, 1.7), ke: luas(2.5, 1.3, 1.5), lihat: luas(0, 0, 1.0), rasa: () => [[Y(), 'tahan', .9, motorku()]] },
      dekat(T[1], 6, (y) => [[y, 'senyum', .8, motorku()]], { saat: [[2.8, () => tatap(Y(), hero)]] }),
      dekat(T[2], 5, (y) => [[y, 'sedih', .9, hero]], { hening: 1.6, saat: [[2.2, () => { rasakan(Y(), 'tahan'); tatap(Y(), null); }]] }),
    ];
  }
  /** Telepon ke anaknya malam itu, menurut nasib STNK-nya. */
  function penutup(hasil) {
    Y().object.visible = true; const T = BAPAK[hasil === 'biar' ? 'biar' : hasil === 'uang' ? 'uang' : 'antar'], sedih = hasil === 'biar'; return [
      dekat(T[0], 5, (y) => [[y, sedih ? 'tahan' : 'haru', 1, null]], { hitam: .5, saat: sedih ? [[2.4, () => rasakan(Y(), 'haru')]] : [[2.4, () => rasakan(Y(), 'senang')]] }),
      hasil === 'uang' ? { lama: 4.6, teks: T[1], lagu: .6, pudar: 1, get wajah() { return [hero, [.34, .02, 1.0], [.25, .02, .8]]; }, rasa: () => [[hero, 'kecut', 1, Y()]], saat: [[2.4, () => { rasakan(hero, 'tahan'); tatap(hero, null); }]] }
        : { lama: 4.6, teks: T[1], cahaya: 1.15, lagu: .7, pudar: 1, dari: luas(2.3, 1.1, 1.5), ke: luas(3.4, 1.7, 2.0), lihat: luas(0, 0, 1.05), rasa: () => [[Y(), sedih ? 'sedih' : 'senang', .9, null], [hero, sedih ? 'kecut' : 'senyum', .8, Y()]] },
    ];
  }

  return {
    /** Mas Yanto tetap di bangkunya selama masih ada yang perlu dibantu. */
    napas() { if (menunggu()) warga.yanto.object.visible = true; },
    tawaran() { let hasil = null; return menunggu() && hypot(H.x - BALAP.di[0], H.z - BALAP.di[1]) < BALAP.jauh ? { aksi: 'Tanya Mas Yanto', siapa: 'yanto', node: () => diajakBalap(hari(), (c) => { hasil = c; }), adegan: hari().s.misi.tonton.balap ? null : () => { hari().s.misi.tonton.balap = true; return adegan(buka()); }, beres: () => { if (hasil === 'balap') siap(); else if (hasil) adegan(penutup(hasil)); } } : null; },
    mulai: siap,
    coba: (hasil) => adegan(hasil ? penutup(hasil) : buka()),
    update(m, dt) {
      warga.yanto.object.visible = true; if (m.tahap === 'pulang') return void m.lawan.forEach((l) => pasang(l, dt));
      if (m.tahap === 'hitung') { const lama = m.hitung; m.hitung -= dt; motor().v = 0; for (const l of m.lawan) pasang(l, dt); if (Math.ceil(lama) !== Math.ceil(m.hitung)) play.peluit(); if (m.hitung <= 0) { m.tahap = 'lomba'; m.t = 0; celetuk('preman', TERIAK_BALAP.mulai); } return; }
      const saya = motor(); m.s = maju(m.s, naik() ? saya.x : H.x, naik() ? saya.z : H.z); for (const l of m.lawan) { jalankan(l, m, dt); pasang(l, dt); }
      const posisi = 1 + m.lawan.filter((l) => l.s > m.s).length; m.jeda = (m.jeda ?? 5) - dt; if (posisi !== m.posisi && m.t > 4 && m.jeda < 0) { m.jeda = 6; celetuk('preman', undi(posisi < m.posisi ? TERIAK_BALAP.menyalip : TERIAK_BALAP.disalip)); } m.posisi = posisi;
      if ((m.bicara -= dt) < 0) { m.bicara = 11 + Math.random() * 5; const jauh = max(...m.lawan.map((l) => l.s)) - m.s; if (jauh > 40) celetuk('preman', TERIAK_BALAP.tertinggal); else if (ramai.orang.some((o) => !o.jauh && hypot(o.x - H.x, o.z - H.z) < 12)) celetuk('warga', undi(TERIAK_BALAP.warga)); }
      m.turun = naik() ? 0 : m.turun + dt; if (!naik() && m.turun > 1 && !m.ingat) { m.ingat = true; kabar('Naik lagi ke motormu!', 'buruk'); }
      if (m.s >= m.akhir) return selesai(m, true); if (m.turun > 9) return selesai(m, false, true); if (m.lawan.some((l) => l.s >= m.akhir)) return selesai(m, false);
    },
    diam(m, dt) { for (const l of m.lawan) { if (m.tahap === 'pulang') l.o.v = 0; pasang(l, dt); } },
    kendaraan: (m) => m.lawan.map(({ o }) => ({ x: o.x, z: o.z, h: o.h, v: o.v, l: o.model.panjang, w: .75 })),
    /** Titik berikutnya: tikungan di depan, lalu garis akhir. */
    sasaran(m) { if (m.tahap === 'pulang') return []; const sisa = m.akhir - m.s, p = diJalur(LINTASAN, m.s + min(sisa, 34)); return [[sisa < 60 ? 'Garis akhir' : 'Jalur balap', new THREE.Vector3(p.x, 0, p.z), 2]]; },
    layar: (m) => (m.tahap === 'pulang' ? { tugas: '', bar: null } : { tugas: m.tahap === 'hitung' ? `Siap... ${Math.ceil(m.hitung)}` : `Posisi ${m.posisi} dari 3`, bar: ['Putaran', jepit((m.s - m.s0) / LINTASAN.panjang, 0, 1), m.posisi > 1] }),
    selesai(m) { for (const l of m.lawan) { if (l.w.state === 'riding') l.w.leave(); l.w.object.rotation.set(0, 0, 0); } sembunyikan(); },
  };
}
