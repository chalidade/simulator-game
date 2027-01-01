import { ATUR, KORBAN } from './data.js';
import { gerakkan } from './gerak.js';
import { gerakLaga } from './people.js';
import { tinggi } from './peta.js';

const { sin, cos, hypot, min, max, exp } = Math, lembut = (a, b, laju, dt) => a + (b - a) * (1 - exp(-laju * dt));
/** Orang yang tidak pernah dilibatkan dalam perkelahian: anak-anak, keluarga, dan Kakek Darmo. */
const DILINDUNGI = ['ucup', 'adik', 'ibu'], BERTARUNG = ['yanto', 'hansip'];      // BERTARUNG: tokoh bernama yang melawan dengan badannya sendiri. Tokoh lain cukup sekali dipukul, lalu marah
/** Kepandaian lawan, 0 sampai 1. */
const PANDAI = { rompal: .85, codet: .55, gondrong: .45, hansip: .6, yanto: .5 };
const belok = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

/**
 * Berkelahi di jalan. Orang lewat yang dipukul diganti dulu dengan tokoh utuh dari `kolam`,
 * supaya bisa membalas, lari, atau jatuh. Uang dan nama baik diurus state.js lewat `kabari`.
 * Mode bertarung: selama ada lawan yang melawan di dekatnya, pemain terus menghadap dia (`kunci`), bergeser ke samping, menangkis, dan menghindar.
 * Lawan menjaga jarak, mengangkat tangan dulu sebelum memukul, menangkis, dan makin hafal kalau pemain mengulang serangan yang sama.
 * @param alat { hero, warga, kolam, sibuk(id), ramai, tembok, pandang, orangDekat(x, z, r), peluang(), kabari, terjang(ke, jenis, lama): maju ke lawan sambil memukul }
 */
export function buatLaga({ hero, warga, preman, kolam, sibuk, ramai, tembok, pandang, orangDekat, peluang, kabari, terjang, pinjam = () => null, kembalikan = () => {} }) {
  const L = ATUR.laga, semua = [], pemain = { aksi: null, kena: 0, jatuh: 0, napas: 100, tangkis: false, jaga: 0, hindar: null, sama: [null, 0] };
  let darah = 100, ribut = 0, tenang = 9, kunci = null, korbanKe = 0, tikTonton = 0, yakin = null, langkahDt = 1 / 60;
  for (const p of [hero, ...Object.values(warga)]) p.object.rotation.order = 'YXZ';

  /** Orang yang bisa melihat titik ini tanpa terhalang tembok. */
  function saksi(x, z, kecuali) {
    return orangDekat(x, z, L.lihat).filter((o) => { if (o === kecuali || o.p?.laga) return false; const d = Math.hypot(o.x - x, o.z - z); return d < .5 || pandang({ x, y: 1.4, z }, { x: (o.x - x) / d, y: 0, z: (o.z - z) / d }, d) > d - .25; });
  }
  const petarung = (f, kali) => Object.assign(f, { maks: (f.hp *= kali), t: 0, cd: .5 + peluang(), aksi: null, ancang: 0, sisa: 0, kena: 0, jatuh: 0, napas: 100, tangkis: 0, jaga: 0, tarik: 0, sisi: peluang() < .5 ? -1 : 1, sisiT: 1, dx: 0, dz: 0, pandai: PANDAI[f.id] ?? .15 + (KORBAN[f.id]?.berani ?? .5) * .6 });
  /** asli: pakai tokoh bernama dari `kolam`, bukan tubuh orang itu sendiri. */
  function ambil(o, mode, asli = false) {
    const badan = !asli && !o.nama && pinjam(o), bebas = (id) => !warga[id].laga && !sibuk(id), id = badan ? 'warga' : bebas(kolam[o.rupa]) ? kolam[o.rupa] : o.nama ? null : kolam.slice(0, 4).find(bebas); if (!id) return null;
    const p = badan || warga[id], f = petarung({ id, p, o, badan, hp: KORBAN[id].kuat, mode }, L.kali.warga); p.object.rotation.order = 'YXZ';
    p.position.set(o.x, tinggi(o.x, o.z), o.z); p.heading = o.h; p.speed = 0; p.state = 'free'; p.object.visible = true; p.laga = f; o.ambil = true; semua.push(f); return f;
  }
  /** Tokoh bernama yang melawan: sesudahnya dia kembali ke tempat dan duduknya semula. */
  function lawanTokoh(id) {
    const p = warga[id], semula = { x: p.position.x, y: p.position.y, z: p.position.z, h: p.heading, duduk: p.state === 'sitting' && p.seat }; if (p.state === 'sitting') p.leave?.(); p.state = 'free';
    const f = petarung({ id, p, semula, hp: KORBAN[id].kuat, mode: 'diam' }, L.kali.warga); p.laga = f; semua.push(f); return f;
  }
  /** Preman masuk perkelahian. Dia tokoh utuh, jadi tidak perlu menggantikan siapa-siapa. */
  function tantang(id) { const p = warga[id]; if (p.laga) return p.laga; const f = petarung({ id, p, preman: true, hp: ATUR.preman.kuat[id], mode: 'lawan' }, L.kali.preman); f.cd = .6 + peluang() * .8; p.handsUp(false); p.laga = f; semua.push(f); tenang = min(tenang, 3); return f; }
  /** Anak buah yang ikut berkelahi di sebelah pemain. kuat: tiap pukulannya. */
  function bantu(id, kuat) { const p = warga[id]; if (p.laga) return p.laga; const f = petarung({ id, p, teman: kuat, hp: 99, mode: 'teman' }, 1); p.laga = f; semua.push(f); return f; }
  /** Orang lewat yang tertabrak kendaraan. Dia tetap terbaring sampai pemain memutuskan. */
  function tertabrak(o) { const f = ambil(o, 'jatuh', true); if (f) { f.luka = true; f.hp = 0; } return f; }
  const bangunkan = (p) => { if (p.state !== 'riding' && p.state !== 'sitting') p.state = 'free'; };
  function lepas(f) {
    const p = f.p; if (!semua.includes(f)) return; p.laga = null; bangunkan(p); semua.splice(semua.indexOf(f), 1); if (kunci === f) kunci = null;
    if (f.o) { f.o.ambil = false; p.object.visible = false; } if (f.badan) { p.handsUp(false); kembalikan(p); }
    const q = f.semula; if (q) { p.position.set(q.x, q.y, q.z); p.heading = q.h; p.speed = 0; if (q.duduk) { p.sit({ position: q.duduk.position.clone(), heading: q.duduk.heading }); for (let i = 0; i < 90 && p.state !== 'sitting'; i++) p.update(.1); } }
  }
  function mode(f, m) { f.mode = m; f.t = 0; f.ancang = f.sisa = 0; if (m !== 'lawan' && kunci === f) kunci = null; }
  const jarakKe = (q) => hypot(q.x - hero.position.x, q.z - hero.position.z), melawan = (f) => f.mode === 'lawan' && !f.teman;
  /** Lawan yang sedang dihadapi: tetap orang yang sama sampai dia kalah, menjauh, atau ada yang jauh lebih dekat. */
  function pilihKunci() {
    let best = null, D = L.kunci; for (const f of semua) if (melawan(f) && f.p.state !== 'down') { const d = jarakKe(f.p.position); if (d < D) { D = d; best = f; } }
    const d = kunci && melawan(kunci) ? jarakKe(kunci.p.position) : 1e9; if (d > L.lepasKunci) kunci = best; else if (best && best !== kunci && D < d - .8) kunci = best;
  }

  /** Yang paling dekat di depan pemain. */
  function sasaran(r = L.jangkau) {
    const boleh = (id) => !DILINDUNGI.includes(id) && (L.bebas || preman.includes(id) && id !== 'rompal');
    if (kunci && jarakKe(kunci.p.position) < r) return { f: kunci };
    let best = null, skor = r; const adaPreman = semua.some((f) => f.preman && f.mode === 'lawan');
    const coba = (x, z, isi) => { const dx = x - hero.position.x, dz = z - hero.position.z, d = Math.hypot(dx, dz); if (d < skor && (d < .5 || Math.cos(Math.atan2(dx, dz) - hero.heading) > .3)) { skor = d; best = isi; } };
    for (const f of semua) if (f.mode !== 'jatuh' && !f.teman && (!adaPreman || f.preman) && (boleh(f.id) || f.preman && f.id !== 'rompal')) coba(f.p.position.x, f.p.position.z, { f });
    if (adaPreman) return best;       // jangan sampai yang dibela ikut terpukul
    if (L.bebas) for (const o of ramai.orang) if (!o.jauh && !o.ambil && !o.aman && !o.dalam && !o.bola && !(o.peran && !o.ambil)) coba(o.x, o.z, { o });
    for (const [id, p] of Object.entries(warga)) if (p.object.visible && !p.laga && !p.misi && p.state !== 'riding' && boleh(id) && !(sibuk(id) && !preman.includes(id))) coba(p.position.x, p.position.z, { id });
    return best;
  }
  function kerubung(lihat) {
    let n = semua.filter((f) => f.massa).length;
    for (const o of lihat.filter((q) => q.rupa !== undefined && !q.aman).sort((a, b) => Math.hypot(a.x - hero.position.x, a.z - hero.position.z) - Math.hypot(b.x - hero.position.x, b.z - hero.position.z))) { if (n >= L.massa) break; const f = ambil(o, 'lawan'); if (!f) break; f.massa = true; f.cd = 1 + peluang(); n++; }
    return n;
  }
  function hantam(jenis) {
    const t = sasaran(L.jangkau + .15); if (!t) return;
    const { x, z } = hero.position; let kuat = L[jenis].kuat * (kabari.kuat?.() ?? 1);
    if (t.id && preman.includes(t.id)) { kabari.tantang(t.id); t.f = tantang(t.id); }
    if (t.id && !t.f) { const p = warga[t.id]; if (t.id !== 'kakek') { p.kenaPukul = .4; p.hit(); kabari.bunyi(); } kabari.kenal(t.id, saksi(x, z, t.id)); if (!BERTARUNG.includes(t.id)) return; t.f = lawanTokoh(t.id); t.f.dipukul = true; mode(t.f, 'lawan'); }
    const f = t.f ?? ambil(t.o, 'diam'); if (!f) return; const lihat = saksi(f.p.position.x, f.p.position.z), q = f.p.position, d = jarakKe(q) || .01;
    if (f.tangkis > 0 && f.napas > 0 && !f.kena) { kuat *= L.tangkis[jenis]; f.napas -= jenis === 'tendang' ? 30 : 16; f.hp -= kuat; f.cd = min(f.cd, .25); dorong(f, .8, d); kabari.tangkis?.(); return; }
    f.hp -= kuat; if (f.preman) kabari.latih?.(); const nekat = jenis === 'pukul' && f.hp > 0 && (f.ancang || f.aksi && !f.aksi.kena) && peluang() < .35 + f.pandai * .4;      // sudah terlanjur memukul: pukulan biasa tidak selalu menghentikannya
    f.tangkis = 0; if (!nekat) { f.cd = min(f.cd, .45); f.kena = .4; f.aksi = null; f.ancang = f.sisa = 0; f.p.handsUp(false); f.p.hit(); } dorong(f, jenis === 'tendang' ? 2.4 : 1.2, d); kabari.bunyi();
    // dipukul tiga kali beruntun: dia mundur sambil menangkis, lalu langsung membalas
    f.beruntun = (f.t2 ?? 9) < 1.3 ? f.beruntun + 1 : 1; f.t2 = 0; if (f.beruntun >= 3 && f.hp > 0 && f.mode === 'lawan') { f.beruntun = 0; f.kena = .2; f.tangkis = .8; f.cd = .1; f.sisa = 1; dorong(f, 4.2, d); }
    if (!f.dipukul && !f.massa && !f.preman && !f.duel) { f.dipukul = true; korbanKe++; kabari.memukul(lihat.length, f.id); mode(f, peluang() < .5 + KORBAN[f.id].berani * .6 ? 'lawan' : 'lari'); }
    if (f.hp <= 0) { mode(f, 'jatuh'); f.dompet ??= !L.palak || f.massa || !f.o || f.duel ? null : KORBAN[f.id]; if (f.preman) { if (!semua.some((q) => q.preman && q.mode === 'lawan')) kabari.menang(f.id); } else if (!semua.some(melawan)) kabari.unggul?.(f); }
    else if (f.mode === 'lawan' && !f.preman && !f.massa && f.hp < f.maks * .3 && !f.ragu) { f.ragu = true; if (peluang() < .45) { mode(f, 'lari'); if (!semua.some(melawan)) kabari.unggul?.(f, true); } }
    // yang menonton baru ikut campur kalau pemain mengejar orang yang lari, atau sudah memukul lebih dari satu orang
    if (!f.preman && !f.duel && (f.mode === 'lari' || korbanKe > 1) && lihat.length && kerubung(lihat) && !ribut) { ribut = .01; kabari.keroyok(); }
  }
  /** Terpental sedikit menjauh dari pemain. */
  function dorong(f, laju, d) { f.dx = (f.p.position.x - hero.position.x) / d * laju; f.dz = (f.p.position.z - hero.position.z) / d * laju; }
  function serang(jenis) {
    if (pemain.aksi || pemain.kena > .15 || pemain.jatuh || pemain.hindar || pemain.napas < L.napas[jenis]) return; const t = sasaran(2.2), q = t?.f?.p.position ?? t?.o ?? (t?.id && warga[t.id].position);
    // orang yang namanya dikenal: sekali lagi dulu, supaya tidak terpukul karena salah tekan
    const nama = t && !t.f && (t.o ? t.o.nama : t.id); if (nama && !preman.includes(nama) && (yakin?.[0] !== nama || yakin[1] <= 0)) { yakin = [nama, 4]; return void kabari.yakin?.(nama); }
    // sambil jalan, kakinya terus melangkah dan arahnya tetap di tangan pemain
    if (hero.wish.length() < .1) { if (q && !terjang?.(q, jenis, L[jenis].sampai * .9)) hero.heading = Math.atan2(q.x - hero.position.x, q.z - hero.position.z); hero.speed = 0; hero.move(0, 0); } pemain.aksi = { jenis, t: 0, kena: false }; pemain.napas -= L.napas[jenis]; jenis === 'pukul' ? hero.punch() : hero.kick(); tenang = 0; kabari.lelah(L[jenis].tenaga);
    pemain.sama = pemain.sama[0] === jenis ? [jenis, pemain.sama[1] + 1] : [jenis, 1]; for (const f of semua) if (melawan(f)) tanggapi(f);
  }
  /** Lawan melihat serangan datang: menangkis, mundur, atau kena. Serangan yang diulang terus makin mudah ditebak. */
  function tanggapi(f) {
    if (f.aksi || f.ancang || f.kena || jarakKe(f.p.position) > 2) return; const hafal = min(.3, max(0, pemain.sama[1] - 2) * .08), capek = f.napas < 30 ? .5 : 1, r = peluang();
    const tangkis = (.1 + f.pandai * .38 + hafal) * capek, mundur = (.04 + f.pandai * .16) * capek; if (r < tangkis) f.tangkis = .55; else if (r < tangkis + mundur) { const d = jarakKe(f.p.position) || .01; dorong(f, 3.4, d); f.napas -= 12; }
  }
  /** Melangkah cepat ke samping atau mundur. Selama sekejap itu pukulan tidak kena. (x, z): arah dunia, atau nol untuk mundur. */
  function hindar(x = 0, z = 0) {
    if (!kunci || pemain.hindar || pemain.jatuh || pemain.aksi && pemain.aksi.t < L[pemain.aksi.jenis].sampai || pemain.napas < L.napas.hindar) return false;
    let d = hypot(x, z); if (d < .1) { const q = kunci.p.position; x = hero.position.x - q.x; z = hero.position.z - q.z; d = hypot(x, z) || 1; } pemain.hindar = { t: 0, x: x / d, z: z / d }; pemain.napas -= L.napas.hindar; pemain.aksi = null; return true;
  }
  /**
   * Dipanggil sebelum hero.move setiap gambar. Mengembalikan true kalau pemain sedang bergeser sambil menghadap lawannya, jadi hero.move tidak dipakai.
   * @param x,z arah dunia yang diminta pemain  @param lari pemain ingin lari: boleh pergi
   */
  function langkah(x, z, lari, tangkis, dt) {
    pemain.tangkis = !!tangkis && !!kunci && !pemain.aksi && !pemain.hindar && pemain.napas > 0 && hero.state !== 'down'; pemain.jaga = lembut(pemain.jaga, pemain.tangkis ? 1 : 0, 18, dt);
    const h = pemain.hindar, n = hypot(x, z); if (h) { h.t += dt; const k = L.hindar.jauh / L.hindar.lama * max(0, 1 - h.t / L.hindar.lama) * 2 * dt; hero.position.x += h.x * k; hero.position.z += h.z * k; if (h.t > L.hindar.kebal) pemain.hindar = null; }
    if (!kunci || lari && n > .1 && !pemain.tangkis) return false;
    const q = kunci.p.position, arah = Math.atan2(q.x - hero.position.x, q.z - hero.position.z); hero.move(0, 0); if (hero.state !== 'down') hero.heading += belok(hero.heading, arah) * min(1, dt * 11);
    if (n > .1 && !h && !pemain.aksi && !pemain.kena) { const l = L.geser * min(1, n) * (pemain.tangkis ? .5 : 1) * dt / max(1, n); hero.position.x += x * l; hero.position.z += z * l; } return true;
  }
  /** Gerak pukul: mengembalikan true tepat saat tangannya sampai. */
  function maju(a, dt) { a.t += dt; if (!a.kena && a.t > L[a.jenis].sampai) { a.kena = true; return true; } return false; }

  /** Orang di sekitar berhenti dan merekam. */
  function menonton() {
    let n = 0; const T = kunci.p.position; for (const o of ramai.orang) { if (n > 5) break; if (o.jauh || o.ambil || o.nama || o.diam || o.peran) continue; const d = hypot(o.x - T.x, o.z - T.z); if (d > 9 || d < 2) continue; n++; o.henti = o.rekam = 1.6; o.hadap = Math.atan2(T.x - o.x, T.z - o.z); }
  }
  function pukul(f) { const jenis = f.jarang !== 2 && peluang() < .22 ? 'tendang' : 'pukul'; f.jarang = jenis === 'tendang' ? 2 : 0; f.aksi = { jenis, t: 0, kena: false }; f.napas -= L.napas[jenis]; jenis === 'tendang' ? f.p.kick() : f.p.punch(); }
  /** Pukulan lawan sampai: meleset kalau pemain sedang menghindar, hampir tidak terasa kalau ditangkis. */
  function kenaPemain(f) {
    if (pemain.hindar) { f.cd = 1; f.sisa = 0; tenang = 0; return; } const luka = (f.massa ? L.lukaMassa : f.preman ? ATUR.preman.luka * (kabari.tahan?.() ?? 1) : L.luka) * (f.aksi.jenis === 'tendang' ? 1.5 : 1); tenang = 0;
    const h = Math.atan2(f.p.position.x - hero.position.x, f.p.position.z - hero.position.z); if (pemain.tangkis && Math.abs(belok(hero.heading, h)) < 1.3) { darah -= luka * .12; pemain.napas = max(0, pemain.napas - L.napas.tangkis * (f.aksi.jenis === 'tendang' ? 2 : 1)); f.cd = max(f.cd, 1); f.sisa = 0; kabari.tangkis?.(); return; }
    darah -= luka; pemain.kena = .3; if (!pemain.aksi) hero.hit(); kabari.bunyi();
  }
  function update(dt) {
    langkahDt = dt; tenang += dt; const a = pemain.aksi; if (a) { if (maju(a, dt)) hantam(a.jenis); if (a.t > L[a.jenis].lama) pemain.aksi = null; } if (yakin) yakin[1] -= dt;
    pilihKunci(); if (kunci && (tikTonton -= dt) < 0) { tikTonton = 1; menonton(); } if (!kunci && tenang > 12) korbanKe = 0;
    if (!pemain.aksi && !pemain.hindar) pemain.napas = min(100, pemain.napas + L.napas.pulih * (pemain.tangkis ? .35 : 1) * dt);
    pemain.kena = Math.max(0, pemain.kena - dt); if (tenang > 6) darah = Math.min(100, darah + 6 * dt); if (ribut) ribut += dt; const menyerang = () => semua.reduce((n, q) => n + (q.aksi || q.ancang ? 1 : 0), 0);
    for (const f of [...semua]) {
      const p = f.p, dx = hero.position.x - p.position.x, dz = hero.position.z - p.position.z, d = Math.hypot(dx, dz) || .01; f.t += dt; f.kena = Math.max(0, f.kena - dt); f.cd -= dt; f.t2 = (f.t2 ?? 9) + dt; f.tangkis = max(0, f.tangkis - dt); f.jaga = lembut(f.jaga, f.tangkis > 0 ? 1 : 0, 20, dt); f.tarik = f.ancang ? lembut(f.tarik, 1, 14, dt) : 0; if (!f.aksi) f.napas = min(100, f.napas + 17 * dt);
      if (f.dx || f.dz) { p.position.x += f.dx * dt; p.position.z += f.dz * dt; const k = exp(-7 * dt); f.dx *= k; f.dz *= k; if (hypot(f.dx, f.dz) < .05) f.dx = f.dz = 0; }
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
        if (d > L.menyerah || f.t > 70) mode(f, 'lari');
        else if (f.ancang) { p.heading += belok(p.heading, Math.atan2(dx, dz)) * Math.min(1, dt * 12); if (d > 1.02) { p.position.x += dx / d * 1.5 * dt; p.position.z += dz / d * 1.5 * dt; } if ((f.ancang -= dt) <= 0) { f.ancang = 0; pukul(f); } }
        else if (f.aksi) p.heading += belok(p.heading, Math.atan2(dx, dz)) * Math.min(1, dt * 6);
        else if (d > 2.3) { gx = dx / d; gz = dz / d; lari = d > 3.4; for (const o of semua) if (o !== f && o.mode === 'lawan') { const ex = p.position.x - o.p.position.x, ez = p.position.z - o.p.position.z, e = Math.hypot(ex, ez) || .01; if (e < 1) { gx += ex / e * .8; gz += ez / e * .8; } } }
        else {      // menghadap pemain, bergeser ke samping di luar jangkauan, lalu masuk waktu gilirannya
          p.heading += belok(p.heading, Math.atan2(dx, dz)) * Math.min(1, dt * 10); const giliran = f.cd < 0 && !pemain.jatuh && f.napas > 22 && menyerang() < (semua.length > 3 ? 2 : 1);
          if ((f.sisiT -= dt) < 0) { f.sisiT = .8 + peluang() * 1.8; f.sisi = peluang() < .3 ? 0 : peluang() < .5 ? -1 : 1; } const ingin = giliran ? .95 : f.napas < 30 ? 2 : 1.45, maju1 = max(-1, min(1, (d - ingin) * 3)) * (giliran ? 1.9 : 1), samping = giliran ? 0 : f.sisi * .65;
          let vx = dx / d * maju1 + dz / d * samping, vz = dz / d * maju1 - dx / d * samping; for (const o of semua) if (o !== f && o.mode === 'lawan') { const ex = p.position.x - o.p.position.x, ez = p.position.z - o.p.position.z, e = hypot(ex, ez) || .01; if (e < 1) { vx += ex / e; vz += ez / e; } } p.position.x += vx * dt; p.position.z += vz * dt;
          if (giliran && d < 1.12) { f.ancang = L.ancang + (1 - f.pandai) * .12; f.sisa = peluang() < f.pandai ? 1 + (peluang() < f.pandai * .6 ? 1 : 0) : 0; }
        }
      } else if (f.mode === 'jatuh' && !f.luka && f.t > (f.dompet ? 14 : 8)) { f.hp = 2; mode(f, 'lari'); }
      if (f.aksi) { if (maju(f.aksi, dt) && d < 1.4 && !pemain.jatuh) kenaPemain(f); if (f.aksi && f.aksi.t > L[f.aksi.jenis].lama) { f.aksi = null; if (f.sisa > 0 && f.napas > 15 && d < 1.5) { f.sisa--; pukul(f); } else f.cd = L.jeda * (1.35 - f.pandai * .5) + peluang() * .8; } }
      // jatuh, berbaring, lalu bangun lagi: klipnya sendiri yang menentukan lamanya
      if (f.mode === 'jatuh') { if (p.state !== 'down') { p.handsUp(false); p.fall(); } f.jatuh = Math.min(1, f.jatuh + dt); } else { f.jatuh = 0; if (p.state === 'down') p.getUp(); }
      if (f.mode === 'diam') p.handsUp(); if (f.aksi || f.kena || p.state === 'down' || p.state === 'getUp') gx = gz = 0;
      p.move(gx, gz, lari); gerakkan(p, dt); tembok(p.position, .24); p.position.y = tinggi(p.position.x, p.position.z); gambar(p, f);
      // jangan sampai badan mereka saling menembus
      if (p.state !== 'down' && hero.state !== 'down' && (f.mode === 'lawan' || f.teman)) { const ex = p.position.x - hero.position.x, ez = p.position.z - hero.position.z, e = hypot(ex, ez) || .01; if (e < .82) { const k = (.82 - e) / e * min(1, dt * 14); p.position.x += ex * k; p.position.z += ez * k; hero.position.x -= ex * k * .4; hero.position.z -= ez * k * .4; } }
      if (f.mode === 'diam') { p.heading += belok(p.heading, Math.atan2(dx, dz)) * Math.min(1, dt * 8); }
    }
    if (darah <= 0 && !pemain.jatuh) { pemain.jatuh = 1; bangunkan(hero); hero.fall(); const massa = semua.some((f) => f.massa && f.mode === 'lawan'); darah = 1; kabari.kalah(massa, semua.find((f) => f.preman && f.mode === 'lawan')?.id); }
    if (ribut > L.polisi) { ribut = -1e9; for (const f of semua) if (f.mode === 'lawan') mode(f, 'lari'); kabari.polisi(); }
    if (ribut && !semua.some((f) => f.massa)) ribut = 0;
  }
  /** Selama percakapan: semua berhenti, hanya digambar. */
  function diam(dt) { for (const f of semua) { f.p.move(0, 0); gerakkan(f.p, dt); f.p.position.y = tinggi(f.p.position.x, f.p.position.z); gambar(f.p, f); } }
  /** Tangan siaga melebur ke pukulan dan kembali lagi, supaya tidak turun sekejap di antaranya. */
  const bobot = (kini = 0, siap, aksi) => lembut(kini, siap || aksi && aksi.t > L[aksi.jenis].lama - .16 ? 1 : 0, siap ? 26 : 16, langkahDt);
  function gambar(p, f) {
    const ikut = f.mode === 'lawan' || f.teman && semua.some((o) => o.preman && o.mode === 'lawan'); f.siaga = bobot(f.siaga, ikut && p.state === 'free', f.aksi);
    if (ikut && f.siaga > .02 && ['free', 'action'].includes(p.state)) gerakLaga(p, f.ancang ? 'ancang' : 'tangkis', f.ancang ? f.tarik : f.jaga, f.siaga);
  }
  /** Setelah hero.update: tangan siaga selama masih panas. */
  function poseHero() {
    const ikut = (tenang < 2.5 || kunci) && hero.speed < 1 && ['free', 'action'].includes(hero.state); pemain.siaga = bobot(pemain.siaga, ikut && hero.state === 'free', ikut && pemain.aksi); if (ikut && pemain.siaga > .02) gerakLaga(hero, 'tangkis', pemain.jaga, pemain.siaga);
  }
  /** Bubarkan semua, dipakai saat pindah tempat atau mulai lagi. */
  function bubar() { for (const f of [...semua]) lepas(f); Object.assign(pemain, { aksi: null, hindar: null, tangkis: false, kena: 0, jatuh: 0, jaga: 0, napas: 100 }); kunci = yakin = null; korbanKe = 0; bangunkan(hero); darah = 100; ribut = 0; tenang = 9; }

  return {
    update, diam, poseHero, serang, tantang, bantu, tertabrak, bubar, saksi, sasaran, semua, mode, lepas, kerubung(l) { if (l.length && kerubung(l) && !ribut) { ribut = .01; kabari.keroyok(); } },
    hindar, langkah, cegat: (o) => ambil(o, 'diam'), duel(f) { f.duel = true; f.cd = 1; mode(f, 'lawan'); },
    /** Lawan yang sedang dihadapi, atau null. */
    get kunci() { return kunci; }, get napas() { return pemain.napas; }, get menangkis() { return pemain.tangkis; }, get darah() { return darah; }, get panas() { return tenang < 6 || semua.some((f) => f.mode === 'lawan'); }, get jatuh() { return pemain.jatuh > 0; }, get sedang() { return !!pemain.aksi; },
    dompet: () => semua.find((f) => f.mode === 'jatuh' && f.dompet && f.jatuh > .8 && Math.hypot(f.p.position.x - hero.position.x, f.p.position.z - hero.position.z) < 1.7),
  };
}
