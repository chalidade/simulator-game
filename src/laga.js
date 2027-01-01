import { ATUR, KORBAN } from './data.js';
import { gerakkan } from './gerak.js';
import { gerakLaga } from './people.js';
import { tinggi } from './peta.js';

const belok = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

/**
 * Berkelahi di jalan. Orang lewat yang dipukul diganti dulu dengan tokoh utuh dari `kolam`,
 * supaya bisa membalas, lari, atau jatuh. Uang dan nama baik diurus state.js lewat `kabari`.
 * @param alat { hero, warga, kolam, sibuk(id), ramai, tembok, pandang, orangDekat(x, z, r), peluang(), kabari, terjang(ke, jenis, lama): maju ke lawan sambil memukul }
 */
export function buatLaga({ hero, warga, preman, kolam, sibuk, ramai, tembok, pandang, orangDekat, peluang, kabari, terjang }) {
  const L = ATUR.laga, semua = [], pemain = { aksi: null, kena: 0, jatuh: 0 };
  let darah = 100, ribut = 0, tenang = 9;
  for (const p of [hero, ...Object.values(warga)]) p.object.rotation.order = 'YXZ';

  /** Orang yang bisa melihat titik ini tanpa terhalang tembok. */
  function saksi(x, z, kecuali) {
    return orangDekat(x, z, L.lihat).filter((o) => { if (o === kecuali || o.p?.laga) return false; const d = Math.hypot(o.x - x, o.z - z); return d < .5 || pandang({ x, y: 1.4, z }, { x: (o.x - x) / d, y: 0, z: (o.z - z) / d }, d) > d - .25; });
  }
  function ambil(o, mode) {
    const bebas = (id) => !warga[id].laga && !sibuk(id), id = bebas(kolam[o.rupa]) ? kolam[o.rupa] : o.nama ? null : kolam.slice(0, 4).find(bebas); if (!id) return null;
    const p = warga[id], f = { id, p, o, hp: KORBAN[id].kuat, mode, t: 0, cd: .5 + peluang(), aksi: null, kena: 0, jatuh: 0 };
    p.position.set(o.x, tinggi(o.x, o.z), o.z); p.heading = o.h; p.speed = 0; p.state = 'free'; p.object.visible = true; p.laga = f; o.ambil = true; semua.push(f); return f;
  }
  /** Preman masuk perkelahian. Dia tokoh utuh, jadi tidak perlu menggantikan siapa-siapa. */
  function tantang(id) { const p = warga[id]; if (p.laga) return p.laga; const f = { id, p, preman: true, hp: ATUR.preman.kuat[id], mode: 'lawan', t: 0, cd: .6 + peluang() * .8, aksi: null, kena: 0, jatuh: 0 }; p.handsUp(false); p.laga = f; semua.push(f); tenang = Math.min(tenang, 3); return f; }
  /** Anak buah yang ikut berkelahi di sebelah pemain. kuat: tiap pukulannya. */
  function bantu(id, kuat) { const p = warga[id]; if (p.laga) return p.laga; const f = { id, p, teman: kuat, hp: 99, mode: 'teman', t: 0, cd: 1, aksi: null, kena: 0, jatuh: 0 }; p.laga = f; semua.push(f); return f; }
  /** Orang lewat yang tertabrak kendaraan. Dia tetap terbaring sampai pemain memutuskan. */
  function tertabrak(o) { const f = ambil(o, 'jatuh'); if (f) { f.luka = true; f.hp = 0; } return f; }
  const bangunkan = (p) => { if (p.state !== 'riding' && p.state !== 'sitting') p.state = 'free'; };
  function lepas(f) { f.p.laga = null; bangunkan(f.p); if (f.o) { f.o.ambil = false; f.p.object.visible = false; } semua.splice(semua.indexOf(f), 1); }
  function mode(f, m) { f.mode = m; f.t = 0; }

  /** Yang paling dekat di depan pemain. */
  function sasaran(r = L.jangkau) {
    const boleh = (id) => L.bebas || preman.includes(id) && id !== 'rompal';
    let best = null, skor = r; const adaPreman = semua.some((f) => f.preman && f.mode === 'lawan');
    const coba = (x, z, isi) => { const dx = x - hero.position.x, dz = z - hero.position.z, d = Math.hypot(dx, dz); if (d < skor && (d < .5 || Math.cos(Math.atan2(dx, dz) - hero.heading) > .3)) { skor = d; best = isi; } };
    for (const f of semua) if (f.mode !== 'jatuh' && !f.teman && (!adaPreman || f.preman) && (boleh(f.id) || f.preman && f.id !== 'rompal')) coba(f.p.position.x, f.p.position.z, { f });
    if (adaPreman) return best;       // jangan sampai yang dibela ikut terpukul
    if (L.bebas) for (const o of ramai.orang) if (!o.jauh && !o.ambil) coba(o.x, o.z, { o });
    for (const [id, p] of Object.entries(warga)) if (p.object.visible && !p.laga && boleh(id)) coba(p.position.x, p.position.z, { id });
    return best;
  }
  function kerubung(lihat) {
    let n = semua.filter((f) => f.massa).length;
    for (const o of lihat.filter((q) => q.rupa !== undefined && !q.aman).sort((a, b) => Math.hypot(a.x - hero.position.x, a.z - hero.position.z) - Math.hypot(b.x - hero.position.x, b.z - hero.position.z))) { if (n >= L.massa) break; const f = ambil(o, 'lawan'); if (!f) break; f.massa = true; f.cd = 1 + peluang(); n++; }
    return n;
  }
  function hantam(jenis) {
    const t = sasaran(L.jangkau + .15); if (!t) return;
    const kuat = L[jenis].kuat * (kabari.kuat?.() ?? 1), { x, z } = hero.position;
    if (t.id && preman.includes(t.id)) { kabari.tantang(t.id); t.f = tantang(t.id); }
    if (t.id && !t.f) { const p = warga[t.id]; if (t.id !== 'kakek') { p.kenaPukul = .4; p.hit(); kabari.bunyi(); } kabari.kenal(t.id, saksi(x, z, t.id)); return; }
    const f = t.f ?? ambil(t.o, 'diam'); if (!f) return; const lihat = saksi(f.p.position.x, f.p.position.z);
    f.hp -= kuat; if (f.preman) kabari.latih?.(); f.kena = .45; f.aksi = null; f.p.handsUp(false); f.p.hit(); kabari.bunyi();
    if (!f.dipukul && !f.massa && !f.preman) { f.dipukul = true; kabari.memukul(lihat.length, f.id); mode(f, peluang() < KORBAN[f.id].berani ? 'lawan' : 'lari'); }
    if (f.hp <= 0) { mode(f, 'jatuh'); f.dompet ??= f.massa || !f.o ? null : KORBAN[f.id]; if (f.preman && !semua.some((q) => q.preman && q.mode === 'lawan')) kabari.menang(f.id); }
    if (!f.preman && lihat.length && kerubung(lihat) && !ribut) { ribut = .01; kabari.keroyok(); }
  }
  function serang(jenis) {
    if (pemain.aksi || pemain.kena > .15 || pemain.jatuh) return; const t = sasaran(2.2), q = t?.f?.p.position ?? t?.o ?? (t?.id && warga[t.id].position);
    // sambil jalan, kakinya terus melangkah dan arahnya tetap di tangan pemain
    if (hero.wish.length() < .1) { if (q && !terjang?.(q, jenis, L[jenis].sampai * .9)) hero.heading = Math.atan2(q.x - hero.position.x, q.z - hero.position.z); hero.speed = 0; hero.move(0, 0); } pemain.aksi = { jenis, t: 0, kena: false }; jenis === 'pukul' ? hero.punch() : hero.kick(); tenang = 0; kabari.lelah(L[jenis].tenaga);
  }
  /** Gerak pukul: mengembalikan true tepat saat tangannya sampai. */
  function maju(a, dt) { a.t += dt; if (!a.kena && a.t > L[a.jenis].sampai) { a.kena = true; return true; } return false; }

  function update(dt) {
    tenang += dt; const a = pemain.aksi; if (a) { if (maju(a, dt)) hantam(a.jenis); if (a.t > L[a.jenis].lama) pemain.aksi = null; }
    pemain.kena = Math.max(0, pemain.kena - dt); if (tenang > 6) darah = Math.min(100, darah + 6 * dt); if (ribut) ribut += dt;
    for (const f of [...semua]) {
      const p = f.p, dx = hero.position.x - p.position.x, dz = hero.position.z - p.position.z, d = Math.hypot(dx, dz) || .01; f.t += dt; f.kena = Math.max(0, f.kena - dt); f.cd -= dt;
      let gx = 0, gz = 0, lari = false;
      if (f.teman) {      // mendekati lawan yang paling dekat, atau menemani pemain
        let q = null, D = 1e9; for (const o of semua) if (o.preman && o.mode === 'lawan') { const e = Math.hypot(o.p.position.x - p.position.x, o.p.position.z - p.position.z); if (e < D) { D = e; q = o; } }
        const ke = q ? q.p.position : hero.position, ex = ke.x - p.position.x, ez = ke.z - p.position.z, e = Math.hypot(ex, ez) || .01;
        if (f.aksi) { if (maju(f.aksi, dt) && q && D < 1.5) { q.hp -= f.teman; q.kena = .35; q.p.hit(); kabari.bunyi(); if (q.hp <= 0) { mode(q, 'jatuh'); if (!semua.some((o) => o.preman && o.mode === 'lawan')) kabari.menang(q.id); } } if (f.aksi.t > L.pukul.lama) f.aksi = null; }
        else if (e > (q ? 1 : 1.9)) { gx = ex / e; gz = ez / e; lari = e > 3; } else { p.heading += belok(p.heading, Math.atan2(ex, ez)) * Math.min(1, dt * 9); if (q && f.cd < 0) { f.aksi = { jenis: 'pukul', t: 0, kena: false }; p.punch(); f.cd = L.jeda * 1.6 + peluang(); } }
        p.move(gx, gz, lari); gerakkan(p, dt); tembok(p.position, .24); p.position.y = tinggi(p.position.x, p.position.z); gambar(p, f); continue;
      }
      if (f.mode === 'lari') { gx = -dx / d; gz = -dz / d; lari = true; if (d > 20 || f.t > 9 && d > 12) { lepas(f); continue; } }
      else if (f.mode === 'lawan' && !f.kena) {
        if (d > L.menyerah || f.t > 45) mode(f, 'lari');
        else if (d > .95) { gx = dx / d; gz = dz / d; lari = d > 2.2; for (const o of semua) if (o !== f && o.mode === 'lawan') { const ex = p.position.x - o.p.position.x, ez = p.position.z - o.p.position.z, e = Math.hypot(ex, ez) || .01; if (e < 1) { gx += ex / e * .8; gz += ez / e * .8; } } }
        else { p.heading += belok(p.heading, Math.atan2(dx, dz)) * Math.min(1, dt * 10); if (f.cd < 0 && !pemain.jatuh) { f.aksi = { jenis: 'pukul', t: 0, kena: false }; p.punch(); f.cd = L.jeda + peluang() * .8; } }
      } else if (f.mode === 'jatuh' && !f.luka && f.t > (f.dompet ? 14 : 8)) { f.hp = 2; mode(f, 'lari'); }
      if (f.aksi) { if (maju(f.aksi, dt) && d < 1.4 && !pemain.jatuh) { darah -= f.massa ? L.lukaMassa : f.preman ? ATUR.preman.luka * (kabari.tahan?.() ?? 1) : L.luka; pemain.kena = .3; if (!pemain.aksi) hero.hit(); tenang = 0; kabari.bunyi(); } if (f.aksi.t > L.pukul.lama) f.aksi = null; }
      // jatuh, berbaring, lalu bangun lagi: klipnya sendiri yang menentukan lamanya
      if (f.mode === 'jatuh') { if (p.state !== 'down') { p.handsUp(false); p.fall(); } f.jatuh = Math.min(1, f.jatuh + dt); } else { f.jatuh = 0; if (p.state === 'down') p.getUp(); }
      if (f.mode === 'diam') p.handsUp(); if (f.aksi || f.kena || p.state === 'down' || p.state === 'getUp') gx = gz = 0;
      p.move(gx, gz, lari); gerakkan(p, dt); tembok(p.position, .24); p.position.y = tinggi(p.position.x, p.position.z); gambar(p, f);
      if (f.mode === 'diam') { p.heading += belok(p.heading, Math.atan2(dx, dz)) * Math.min(1, dt * 8); }
    }
    if (darah <= 0 && !pemain.jatuh) { pemain.jatuh = 1; bangunkan(hero); hero.fall(); const massa = semua.some((f) => f.massa && f.mode === 'lawan'); darah = 1; kabari.kalah(massa, semua.find((f) => f.preman && f.mode === 'lawan')?.id); }
    if (ribut > L.polisi) { ribut = -1e9; for (const f of semua) if (f.mode === 'lawan') mode(f, 'lari'); kabari.polisi(); }
    if (ribut && !semua.some((f) => f.massa)) ribut = 0;
  }
  /** Selama percakapan: semua berhenti, hanya digambar. */
  function diam(dt) { for (const f of semua) { f.p.move(0, 0); gerakkan(f.p, dt); f.p.position.y = tinggi(f.p.position.x, f.p.position.z); gambar(f.p, f); } }
  function gambar(p, f) {
    if ((f.mode === 'lawan' || f.teman && semua.some((o) => o.preman && o.mode === 'lawan')) && p.state === 'free') gerakLaga(p, 'siaga', 0);
  }
  /** Setelah hero.update: tangan siaga selama masih panas. */
  function poseHero() {
    if (hero.state === 'free' && tenang < 2.5 && hero.speed < 1) gerakLaga(hero, 'siaga', 0);
  }
  /** Bubarkan semua, dipakai saat pindah tempat atau mulai lagi. */
  function bubar() { for (const f of [...semua]) lepas(f); pemain.aksi = null; pemain.kena = pemain.jatuh = 0; bangunkan(hero); darah = 100; ribut = 0; tenang = 9; }

  return {
    update, diam, poseHero, serang, tantang, bantu, tertabrak, bubar, saksi, sasaran, semua, mode, lepas, kerubung(l) { if (l.length && kerubung(l) && !ribut) { ribut = .01; kabari.keroyok(); } },
    cegat: (o) => ambil(o, 'diam'), get darah() { return darah; }, get panas() { return tenang < 6 || semua.some((f) => f.mode === 'lawan'); }, get jatuh() { return pemain.jatuh > 0; }, get sedang() { return !!pemain.aksi; },
    dompet: () => semua.find((f) => f.mode === 'jatuh' && f.dompet && f.jatuh > .8 && Math.hypot(f.p.position.x - hero.position.x, f.p.position.z - hero.position.z) < 1.7),
  };
}
