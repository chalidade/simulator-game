import { ADEGAN, ATUR, DIALOG } from './data.js';
import { diGang, lokasi, tinggi } from './peta.js';
import { dibelaWarga } from './gelap.js';

/**
 * Preman yang memalak warga, dan yang datang membalas. Melawan mereka tidak dianggap jahat.
 * Perkelahiannya sendiri diurus laga.js, uang dan nama baik diurus state.js.
 * @param alat { hero, warga, laga, hari(), tembok, pandang, bebas(id), ajak, celetuk, kabar, boleh() }
 */
export function buatPreman({ hero, warga, laga, hari, tembok, pandang, bebas, ajak, celetuk, kabar, boleh, dandani = () => null }) {
  const SEMUA = ['codet', 'gondrong'];
  const GENG = ['preman-jalanan', 'preman-penagih'];      // tubuh kelompok kedua, dipakai codet dan gondrong selama satu kejadian
  let lepasBaju = null, ganti = null;
  /** Kelompok kedua diunduh dulu; sementara itu belum ada yang muncul. Kalau gagal, yang datang kelompok pertama. */
  function geng(lanjut) { if (ganti) return; const d = dandani(SEMUA, GENG); if (!d) return lanjut(); ganti = d.then((l) => { ganti = null; if (kini || !boleh()) return l?.(); lepasBaju = l; lanjut(); if (!kini) { l?.(); lepasBaju = null; } }); }
  let kini = null, tik = 0;     // kini: { a: adegan atau null kalau balas dendam, ids, korban, fase: palak | lawan | usai, t }

  function taruh(id, x, z, h) { const p = warga[id]; p.leave?.(); p.position.set(x, 0, z); tembok(p.position, .3); p.position.y = tinggi(p.position.x, p.position.z); p.heading = h; p.speed = 0; p.state = 'free'; p.object.visible = true; }
  const jarak = (id) => Math.hypot(warga[id].position.x - hero.position.x, warga[id].position.z - hero.position.z);
  function bubar() { if (!kini) return; for (const id of kini.ids) { const f = laga.semua.find((q) => q.id === id); if (f) laga.lepas(f); warga[id].object.visible = false; } if (kini.korban) { warga[kini.korban].handsUp(false); warga[kini.korban].object.visible = false; } kini = null; lepasBaju?.(); lepasBaju = null; }

  function mulai(a) {
    const [x, z] = lokasi(a.di).di, [gx, gz, h] = a.geser; kini = { a, ids: SEMUA.slice(0, a.jumlah), korban: a.korban, fase: 'palak', t: 0, tegur: false };
    taruh(a.korban, x + gx, z + gz, h); kini.ids.forEach((id, i) => { const s = (i - (a.jumlah - 1) / 2) * 1.1; taruh(id, x + gx + Math.sin(h) * 1.15 + Math.cos(h) * s, z + gz + Math.cos(h) * 1.15 - Math.sin(h) * s, h + Math.PI); });
  }
  /** Teman-temannya datang mencari pemain, dari arah yang tidak terhalang tembok. */
  function balas() {
    // jalan warga: di dalam gang, tetangga yang keluar duluan
    if (diGang([hero.position.x, hero.position.z]) && dibelaWarga(hari())) { hari().balasDatang(); celetuk('warga', 'Cari siapa? Dia warga sini. Kalau ada urusan, urusannya sama kami semua.'); kabar('Dua orang yang mencarimu pergi. Tetanggamu berdiri di depan pintu masing-masing', 'baik'); return; }
    for (let k = 0; k < 16; k++) {
      const s = k / 16 * Math.PI * 2, d = { x: Math.sin(s), y: 0, z: Math.cos(s) }, r = 13; if (pandang({ x: hero.position.x, y: 1.2, z: hero.position.z }, d, r) < r) continue;
      kini = { a: null, ids: [...SEMUA], korban: null, fase: 'lawan', t: 0 }; SEMUA.forEach((id, i) => { taruh(id, hero.position.x + d.x * r + d.z * (i - .5) * 1.4, hero.position.z + d.z * r - d.x * (i - .5) * 1.4, s + Math.PI); laga.tantang(id); });
      hari().balasDatang(); celetuk('preman', 'Nah, ini orangnya, yang tadi ikut campur!'); return;
    }
  }
  /** Pemain memukul duluan, atau menantang lewat percakapan. */
  function lawan() { if (!kini || kini.fase !== 'palak') return; kini.fase = 'lawan'; warga[kini.korban].handsUp(false); for (const id of kini.ids) laga.tantang(id); }
  function menang() {
    if (!kini || kini.fase !== 'lawan') return; const a = kini.a; kini.fase = 'usai'; kini.t = 0;
    if (a) { hari().lawanPreman(a.id); kini.terima = true; } else { hari().lawanPreman(null); kabar('Mereka pulang sambil saling menyalahkan.', 'baik'); }
  }
  function kalah() { const a = kini?.a ?? null; return DIALOG.kalahPreman(hari(), a); }

  function update(dt) {
    const g = hari(), s = g.s;
    if (!kini) {
      if ((tik -= dt) > 0) return; tik = .5; if (!boleh()) return;
      if (s.preman.dendam !== null && s.menit >= s.preman.dendam && !laga.panas) return geng(balas);
      for (const a of ADEGAN) { if (s.preman.selesai[a.id] || s.hari < (a.hari ?? 1) || g.jam() < a.jam[0] || g.jam() > a.jam[1] || !bebas(a.korban)) continue; const [x, z] = lokasi(a.di).di, d = Math.hypot(x + a.geser[0] - hero.position.x, z + a.geser[1] - hero.position.z); if (d > 14 && d < 48) return a.geng ? geng(() => { if (bebas(a.korban) && Math.hypot(x + a.geser[0] - hero.position.x, z + a.geser[1] - hero.position.z) > 12) mulai(a); }) : mulai(a); }
      return;
    }
    kini.t += dt; const k = kini, d = Math.min(...k.ids.map(jarak));
    if (k.fase === 'palak') {
      if (!bebas(k.korban) || d > 60 || g.jam() > k.a.jam[1] + .5) return bubar();
      if (k.ids.some((id) => !warga[id].object.visible && !warga[id].laga)) { warga[k.korban].handsUp(false); k.fase = 'usai'; k.t = 0; return; }      // premannya dipakai adegan lain: korbannya tidak boleh berdiri angkat tangan sendirian
      warga[k.korban].handsUp(); if (!k.tegur && d < 13) { k.tegur = true; celetuk('preman', k.a.kata); }
    } else if (k.fase === 'lawan') {
      if (!k.ids.some((id) => warga[id].laga)) { if (k.a) g.s.preman.selesai[k.a.id] = 'lari'; else kabar('Mereka berhenti mengejar. Hari ini.'); k.ids.forEach((id) => { warga[id].object.visible = false; }); k.fase = 'usai'; k.t = 0; }
    } else {
      if (k.terima && k.t > 1.7 && hero.state !== 'down') { k.terima = false; return void ajak(DIALOG.diselamatkan(g, k.a), k.korban); }      // tunggu premannya jatuh dulu
      for (const id of k.ids) if (!warga[id].laga) warga[id].object.visible = false;
      if (k.t > 8 && d > 16 && (!k.korban || jarak(k.korban) > 16) || k.t > 60) bubar();
    }
  }
  /** Selesai tanpa berkelahi: dibayar atau dibiarkan. */
  function beres() { kini.fase = 'usai'; kini.t = 0; warga[kini.korban].handsUp(false); for (const id of kini.ids) warga[id].object.visible = false; }

  return {
    SEMUA, update, bubar, lawan, menang, kalah, pakai: (id) => !!kini && (kini.korban === id || kini.ids.includes(id)),
    pilihan: () => (kini?.fase === 'palak' && kini.ids.some((id) => jarak(id) < 2.6) ? { aksi: 'Tegur preman', siapa: kini.ids[0], node: () => DIALOG.preman(hari(), kini.a, (h) => (h === 'lawan' ? lawan() : beres())) } : null),
    /** Ada preman yang sedang memalak di dekat sini, atau sedang menyerang pemain. */
    siaga: () => !!kini && (kini.fase === 'lawan' || kini.fase === 'palak' && kini.ids.some((id) => jarak(id) < 3.2)),
    get kini() { return kini; },
  };
}
