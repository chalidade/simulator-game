import * as THREE from 'three';
import { jarakBadan, dariKendaraan } from './cegat.js';
import { ATUR, rp } from './data.js';
import { diJalur, lingkar } from './lalu-lintas.js';
import { layar as ukuran } from './layar.js';
import { Motor } from './motor.js';
import { bungkuk, pegangPipih, pose, raih } from './people.js';
import { antara, antaraSudut, letakDuduk, lunak } from './pentas.js';
import { ALAMAT, DATAR, TEGAK, TEMPAT, tinggi } from './peta.js';
import { DI_ANGKOT } from './omelan-data.js';
import { buatSeisi } from './omelan.js';
import { lamaKalimat } from './suara.js';
import { CERITA_ANGKOT, DI_BECAK, SAAT_BAYAR, SAAT_LARI } from './tumpangan-data.js';

// Naik angkot dan becak: melambai, naik, ikut jalan, bilang berhenti, turun, lalu membayar.
const { sin, cos, abs, hypot, min, max, sqrt, PI, round } = Math, layar = (t) => ['layar', t];
/** Titik di jalur j yang paling dekat dengan (x, z): { s, d }. */
export function titikJalur(j, x, z) { let d = Infinity, k = 0; j.titik.forEach((p, i) => { const e = hypot(p[0] - x, p[1] - z); if (e < d) { d = e; k = i; } }); return { s: j.jauh[k], d }; }
/** Tempat yang dilewati jalur j sesudah jarak s, menurut urutannya: [nama, jarak][] */
export function dilewati(j, s) { return Object.values(TEMPAT).map((t) => [t.nama, titikJalur(j, ...t.di)]).filter(([, q]) => q.d < 14).map(([nama, q]) => [nama, (q.s - s + j.panjang) % j.panjang]).filter(([, d]) => d > 25).sort((a, b) => a[1] - b[1]); }
/**
 * Jalur becak dari kendaraan c ke tempat [x, z]: lingkaran jalan yang melewati dua-duanya dengan jarak terpendek.
 * @returns { j, dari, sampai, meter }
 */
export function jalurBecak(c, [x, z]) {
  let best = null;
  for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) for (let e = 0; e < 4; e++) for (let f = e + 1; f < 4; f++) for (const balik of [false, true]) {
    const sudut = [[a, f], [a, e], [b, e], [b, f]]; if (balik) sudut.reverse(); const P = sudut.map(([t, d]) => [TEGAK[t].p, DATAR[d].p]); let S = 0; const cari = (X, Z, h) => { let q = null; S = 0; P.forEach((p, i) => { const r = P[(i + 1) % 4], l = hypot(r[0] - p[0], r[1] - p[1]), u = [(r[0] - p[0]) / l, (r[1] - p[1]) / l], k = max(0, min(l, (X - p[0]) * u[0] + (Z - p[1]) * u[1])), d = hypot(X - p[0] - u[0] * k, Z - p[1] - u[1] * k) + (h !== undefined && sin(h) * u[0] + cos(h) * u[1] < -.5 ? 1.5 : 0); if (!q || d < q.d) q = { d, s: S + k }; S += l; }); return q; };
    const m = cari(c.x, c.z, c.h), n = cari(x, z), jalan = (n.s - m.s + S) % S, nilai = jalan + m.d * 40 + n.d * 15 + (e === 2 || f === 2 ? 30 : 0); if (!best || nilai < best.nilai) best = { nilai, sudut };      // 2: Jalan Raya, dihindari kalau ada jalan lain
  }
  const j = lingkar(best.sudut, [2.9, 1.5]), dari = titikJalur(j, c.x, c.z).s, sampai = titikJalur(j, x, z).s; return { j, dari, sampai, meter: (sampai - dari + j.panjang) % j.panjang };
}
const diSimpang = ({ x, z }) => TEGAK.some((t) => abs(x - t.p) < 8) && DATAR.some((d) => abs(z - d.p) < 8);

/** Jarak berhenti yang tidak di tengah persimpangan: maju sampai keluar. Di persimpangan penumpang tidak bisa turun, jadi becak yang berhenti di situ macet selamanya. */
export function lewatSimpang(j, s) { for (let n = 0; n < 40 && diSimpang(diJalur(j, s)); n++) s += 1; return s % j.panjang; }

/**
 * @param alat { ramai, pentas, hero, props, warga, g(), putar(adegan), ajak(node, siapa), kabar, celetuk, play, naikkan(orang, klip), hangatkan, gelap, boleh(), dudukDi(b | null), tempatkan(x, z, h), simpan }
 */
export function buatTumpangan({ ramai, pentas, scene, hero, props, warga, g, putar, ajak, kabar, celetuk, play, naikkan, hangatkan, gelap, boleh, dudukDi, tempatkan }) {
  let tunggu = null, b = null, becak = null;      // tunggu: { c, t } yang sedang dipanggil; b: { c, jenis, ... } yang sedang dinaiki; becak: { motor, abang } yang utuh, dibuat sekali
  const uang = new THREE.Mesh(new THREE.BoxGeometry(.15, .068, .003), new THREE.MeshStandardMaterial({ color: '#a8874f', roughness: .8 })), siapanya = (jenis) => (jenis === 'becak' ? 'abangbecak' : 'sopirangkot'), nama = (c) => (c.jenis === 'becak' ? 'becak' : 'angkot');
  const kursi = (c) => { const S = ramai.sumber(c); return S?.info ? S.info.passengers[S.kosong] : null; }, samping = (k) => (k[2] < 0 ? -Math.sign(k[0]) * PI / 2 : 0), pintu = (c) => (ramai.sumber(c)?.kosong === 2 ? .13 : .05), ditonton = (n) => { const T = (g().s.tonton ??= {}); return (T[n] = (T[n] ?? 0) + 1) > 1; };
  const di = (c) => (kiri, maju, y = 0) => [c.x + cos(c.h) * kiri + sin(c.h) * maju, tinggi(c.x, c.z) + y, c.z - sin(c.h) * kiri + cos(c.h) * maju];
  /** Becak dan abangnya yang utuh, mengikuti becak c. */
  function siapkanBecak() { if (becak) return; const m = new Motor(props, ['becak', '#ffffff']), abang = pentas.salin(warga.slamet?.clips ? warga.slamet : hero), grup = new THREE.Group(); grup.add(m.object, abang.object); grup.visible = false; m.object.visible = true; m.pakai(true); scene.add(grup); becak = { m, abang, grup }; abang.state = 'free'; abang.ride(m.badan, 'Pedal'); grup.add(abang.object); m.dudukkan(abang); hangatkan([grup]); }
  function ikutBecak(c, dt) { const { m, abang } = becak; m.v = c.v; m.sudut += (max(-.5, min(.5, (b?.belok ?? 0))) - m.sudut) * min(1, dt * 6); m.x = c.x; m.z = c.z; m.h = c.h; m.gambar(dt); abang.update(dt); m.dudukkan(abang); }

  // ---- memanggil ---------------------------------------------------------------------------------------
  /** Angkot atau becak yang bisa dipanggil dari tempat pemain, atau null. */
  function dekat() {
    if (b || tunggu || !boleh()) return null; const { x, y, z } = hero.position; if (y > .4) return null; let best = null, skor = 1e9;
    for (const c of ramai.kendaraan) { if (c.jenis !== 'angkot' && c.jenis !== 'becak' || c.gaib || c.cegat || c.sembunyi || diSimpang(c)) continue; const [kiri, maju] = dariKendaraan(c, x, z); if (abs(kiri) > 5.5 || maju < -2 || maju > 18) continue; const n = abs(kiri) + abs(maju) * .5; if (n < skor) { skor = n; best = c; } }
    return best;
  }
  function panggil(c) {
    tunggu = { c, t: 0 }; hero.move(0, 0); if (c.jenis === 'becak') siapkanBecak(); celetuk('kamu', c.jenis === 'becak' ? 'Becak! Bang, berhenti!' : 'Bang! Angkot! Berhenti!');
    c.tumpang = (mau) => { const sisa = dariKendaraan(c, hero.position.x, hero.position.z)[1] - .4; return sisa < .3 ? 0 : min(mau, max(.8, sqrt(4 * sisa))); };
  }
  const batal = (kata) => { if (!tunggu) return; tunggu.c.tumpang = null; tunggu = null; if (kata) kabar(kata); };

  // ---- percakapan sebelum naik ------------------------------------------------------------------------
  const pergi = (c) => () => { c.tumpang = null; };
  function tawarAngkot(c) {
    const l = dilewati(c.j, c.s).slice(0, 4).map(([n]) => n), O = ATUR.naikAngkot;
    return { baris: [['sopirangkot', 'Ayo naik, Mas! Kosong, kosong!'], layar(`${l.length ? `Angkot ini lewat ${l.join(', lalu ')}. ` : ''}Ongkosnya ${rp(O.ongkos)}, dibayar waktu turun.`)], pilihan: [
      { t: 'Naik', kegiatan: null, aksi: () => ({ adegan: () => naikAngkot(c), baris: [], selesai: () => mulai(c, 'angkot') }) }, { t: 'Tidak jadi', kegiatan: null, aksi: () => ({ baris: [['sopirangkot', 'Yah. Kirain rezeki.']], selesai: pergi(c) }) }] };
  }
  function tawarBecak(c, hal = 0) {
    const s = g().s, semua = [...s.tuju ? [{ nama: s.tuju.nama, di: s.tuju.di, tuju: true }] : [], ...Object.values(TEMPAT), ...Object.values(ALAMAT)].filter((t, i, l) => l.findIndex((q) => q.nama === t.nama) === i && hypot(t.di[0] - c.x, t.di[1] - c.z) > 35).sort((p, q) => !!q.tuju - !!p.tuju || hypot(p.di[0] - c.x, p.di[1] - c.z) - hypot(q.di[0] - c.x, q.di[1] - c.z)), muat = ukuran.h < 480 ? 2 : 4, l = semua.slice(hal * muat, hal * muat + muat);      // di HP mendatar cuma empat pilihan yang kelihatan tanpa digeser
   
    return { baris: [['abangbecak', hal ? 'Ke mana, Mas? Saya hafal semua jalan di sini.' : 'Silakan, Mas. Mau diantar ke mana? Bayarnya nanti kalau sudah sampai.']], pilihan: [
      ...l.map((t) => ({ t, r: jalurBecak(c, t.di) })).map(({ t, r }) => ({ t: `${t.nama}, ${rp(g().ongkosBecak(r.meter))}`, kegiatan: null, aksi: () => ({ adegan: () => naikBecak(c), baris: [], selesai: () => mulai(c, 'becak', { nama: t.nama, ...r }) }) })),
      { t: 'Tempat lain', kegiatan: null, aksi: () => tawarBecak(c, (hal + 1) * muat < semua.length ? hal + 1 : 0) }, { t: 'Tidak jadi', kegiatan: null, aksi: () => ({ baris: [['abangbecak', 'Tidak apa-apa, Mas. Lain kali.']], selesai: pergi(c) }) }] };
  }

  // ---- cutscene ----------------------------------------------------------------------------------------
  /** Panggung angkot c: badannya utuh, dengan isi penumpang yang diam. */
  function angkotUtuh(c) { const S = pentas.buka(c), A = ramai.sumber(c), merah = A?.kosong === 2; S.badan = S.benda(pentas.kendaraan(c.bentuk ?? 'angkot-lama', A?.dekat ?? props.angkot, null, merah ? 'merah' : null)); if (A?.isi) { S.isi = pentas.kendaraan('isi', A.isi, null, null); S.badan.g.add(S.isi.g); } S.badan.buka(1); return S; }
  const lewati = async (S, kerja) => { try { await kerja(); } catch (e) { console.warn('adegan tumpangan dilewati:', e); } finally { S.selesai(); } };
  const langkahi = (p, S, a, z, k, dt, h) => { p.move(k > .02 && k < .98 ? sin(h) * .6 : 0, k > .02 && k < .98 ? cos(h) * .6 : 0); p.update(dt); S.letak(p, antara(a, z, k), h); };
  function naikAngkot(c) {
    const S = angkotUtuh(c), q = pintu(c), lagi = ditonton('angkot'), aku = S.pemain(), k0 = kursi(c), ke = c.h - PI / 2, awal = S.di(2.7, q - .5), depan = S.di(1.25, q), atas = S.di(.45, q, .52); S.letak(aku, awal, ke); aku.update(.05); const teman = [];
    if (!lagi && k0) for (const id of ['wati', 'udin', 'sinta', 'raka', 'kantoran']) { const kosong = ramai.sumber(c).info.passengers.filter((k, i) => i && k !== k0)[teman.length]; if (!kosong || !warga[id]?.clips) continue; const p = S.tambah(pentas.salin(warga[id])); p.kursi = kosong; S.duduk(p, 'SitIdle', kosong, samping(kosong)); p.object.visible = false; teman.push(p); }
    return lewati(S, async () => {
      await S.siap(); const duduk = (t, dt) => { hero.object.visible = false; for (const p of [aku, ...teman]) { p.update(dt); S.duduk(p, 'SitIdle', p === aku ? [k0[0] * .86, k0[1], k0[2]] : p.kursi, samping(p === aku ? k0 : p.kursi)); } }, sisi = Math.sign(k0?.[0] ?? 1);
      await putar([{ lama: 2.5, hitam: .2, pudar: .25, dari: S.di(4.3, 2.9, 1.75), ke: S.di(3.9, 2.4, 1.65), lihat: S.di(1.0, q, 1.05), fov: [48, 45], tiap(t, dt) { hero.object.visible = false; const a = lunak(t, 0, 1.15), n = lunak(t, 1.2, 1.95); bungkuk(aku, 0); langkahi(aku, S, a < 1 ? awal : depan, a < 1 ? depan : atas, a < 1 ? a : n, dt, ke); if (n) bungkuk(aku, .28 * n); } },
        ...!teman.length ? [] : [{ lama: 3.6, hitam: .3, dari: S.di(-.09 * sisi, .6, 1.6), ke: S.di(-.09 * sisi, .48, 1.58), lihat: S.di(.12 * sisi, -.7, 1.42), fov: [62, 58], teks: layar(CERITA_ANGKOT[c.id % CERITA_ANGKOT.length]), mulai() { bungkuk(aku, 0); S.isi.g.visible = false; for (const p of teman) p.object.visible = true; S.badan.buka(0); }, rasa: () => [[aku, 'kecut', .8, null], ...teman.map((p, i) => [p, ['biasa', 'tahan', 'senyum', 'biasa'][i % 4], 1, null])], tiap: duduk }]]);
    });
  }
  function turunAngkot(c) {
    const S = angkotUtuh(c), q = pintu(c), aku = S.pemain(), ke = c.h + PI / 2, atas = S.di(.5, q, .5), bawah = S.di(1.3, q), sana = S.di(2.2, q + .5); S.letak(aku, atas, ke); aku.update(.05);
    return lewati(S, async () => { await S.siap(); await putar([{ lama: 1.9, hitam: .2, dari: S.di(4.4, 2.6, 1.7), ke: S.di(4.2, 2.9, 1.65), lihat: S.di(1.2, q, 1), fov: [47, 45], tiap(t, dt) { hero.object.visible = false; const a = lunak(t, .1, .8), n = lunak(t, .85, 1.7); bungkuk(aku, 0); langkahi(aku, S, a < 1 ? atas : bawah, a < 1 ? bawah : sana, a < 1 ? a : n, dt, a < 1 ? ke : ke - .5 * n); if (a < 1) bungkuk(aku, .28 * (1 - a)); } }]); });
  }
  /** Uangnya di tangan kanan p, menempel di telapaknya. */
  const pegangUang = (p, ya) => { uang.removeFromParent(); if (ya) { p.object.add(uang); pegangPipih(p, 'Right', uang, .02, .09); } };
  function bayarAngkot(c) {
    const S = angkotUtuh(c), aku = S.pemain(), ke = c.h - PI / 2, a = S.di(1.32, .92); S.letak(aku, a, ke); aku.update(.05);
    return lewati(S, async () => { await S.siap(); await putar([{ lama: 2.1, hitam: .15, dari: S.di(2.7, -.75, 1.65), ke: S.di(2.5, -.5, 1.6), lihat: S.di(1.0, .95, 1.25), fov: [42, 39], rasa: () => [[aku, 'senyum', 1, null]], tiap(t, dt) { hero.object.visible = false; aku.move(0, 0); aku.update(dt); S.letak(aku, a, ke); }, sesudah(t) { const k = lunak(t, .2, .7) * (1 - lunak(t, 1.5, 1.95)); pose(aku, 'ulur', k); pegangUang(aku, t > .1 && t < 1.35); }, saat: [[1.35, () => play.masuk()]] }]); pegangUang(aku, false); });
  }
  /** Panggung becak c: becak dan abangnya yang utuh, diam di tempat. */
  function becakDiam(c) { siapkanBecak(); const S = pentas.buka(c), { siap, selesai } = S; ikutBecak(c, 0); S.siap = () => siap().then(() => { becak.grup.visible = true; }); S.selesai = () => { becak.grup.visible = false; selesai(); }; return S; }
  function naikBecak(c) {
    const S = becakDiam(c), aku = S.pemain(), awal = S.di(1.9, 1.6), depan = S.di(.95, .75), ke = c.h - PI * .75; S.letak(aku, awal, ke); aku.update(.05); let dari = null;
    return lewati(S, async () => { await S.siap(); await putar([{ lama: 2.6, hitam: .2, dari: S.di(2.9, 3.0, 1.55), ke: S.di(2.3, 2.9, 1.45), lihat: S.di(.1, .3, .95), fov: [48, 44], rasa: () => [[becak.abang, 'senyum', 1, aku]], tiap(t, dt) {
      hero.object.visible = false; ikutBecak(c, dt); const a = lunak(t, 0, .8), n = lunak(t, .85, 1.6); if (!n) return langkahi(aku, S, awal, depan, a, dt, ke);
      dari ??= [aku.position.x, aku.position.y, aku.position.z]; if (aku.state !== 'riding') { aku.state = 'free'; aku.ride(S.grup, 'SitIdle'); } aku.update(dt); becak.m.dudukkan(aku, true); const h = c.h; if (n < 1) { const q = aku.position.toArray(); aku.position.set(...antara(dari, q, n)); aku.position.y += sin(n * PI) * .16; aku.object.rotation.set(0, antaraSudut(ke, h, lunak(n, .1, .9)), 0); }
    } }]); });
  }
  function turunBecak(c) {
    const S = becakDiam(c), aku = S.pemain(), ke = c.h + PI * .4, sana = S.di(1.5, .95); aku.state = 'free'; aku.ride(S.grup, 'SitIdle'); for (let i = 0; i < 6; i++) aku.update(.05); becak.m.dudukkan(aku, true); let dari = null;
    return lewati(S, async () => { await S.siap(); await putar([{ lama: 1.9, hitam: .2, dari: S.di(2.6, 3.1, 1.5), ke: S.di(2.8, 2.9, 1.5), lihat: S.di(.5, .5, .95), fov: [47, 45], tiap(t, dt) { hero.object.visible = false; ikutBecak(c, dt); const n = lunak(t, .4, 1.25); if (!n) { aku.update(dt); becak.m.dudukkan(aku, true); return; } if (!dari) { dari = [...aku.position.toArray(), aku.heading]; S.lepas(aku); } aku.move(0, 0); aku.update(dt); aku.position.set(...antara(dari, [sana[0], tinggi(sana[0], sana[2]), sana[2]], n)); aku.position.y += sin(n * PI) * .1; aku.heading = antaraSudut(dari[3], ke, n); } }]); });
  }
  function bayarBecak(c, lebih) {
    const S = becakDiam(c), aku = S.pemain(), ke = c.h - PI / 2, a = S.di(1.12, -.28); S.letak(aku, a, ke); aku.update(.05); const { abang } = becak;
    return lewati(S, async () => { await S.siap(); await putar([{ lama: lebih ? 2.9 : 2.3, hitam: .15, dari: S.di(1.9, 1.7, 1.75), ke: S.di(1.75, 1.45, 1.7), lihat: S.di(.45, -.4, 1.35), fov: [42, 39], rasa: () => [[aku, 'senyum', 1, abang], [abang, lebih ? 'haru' : 'senyum', 1, aku]], tiap(t, dt) { hero.object.visible = false; aku.move(0, 0); aku.update(dt); S.letak(aku, a, ke); ikutBecak(c, dt); }, sesudah(t) { const k = lunak(t, .2, .7) * (1 - lunak(t, 1.6, 2.1)); pose(aku, 'ulur', k); if (k) raih(abang, 'Left', antara([.35, .95, .3], [.52, 1.12, .3], k)); pegangUang(t < 1.35 ? aku : abang, t > .1 && t < 1.35); }, saat: [[1.35, () => play.masuk()]] }]); pegangUang(aku, false); });
  }

  // ---- selama naik -------------------------------------------------------------------------------------
  function mulai(c, jenis, tuju = null) {
    b = { c, jenis, tuju, tumpangan: true, seisi: jenis === 'angkot' ? buatSeisi(DI_ANGKOT, { ucap: celetuk, lama: lamaKalimat }) : null, tampak: jenis === 'becak' || !!kursi(c), jarak: 0, t: 5, n: c.id, v0: c.v0 };
    if (jenis === 'becak') { siapkanBecak(); if (!ramai.lalu.alihkan(c, tuju.j, tuju.dari)) kabar('Becaknya menunggu jalan kosong dulu'); if (c.j === tuju.j) b.sampai = tuju.sampai; else Object.assign(b, { sampai: titikJalur(c.j, ...diTitik(tuju)).s }); c.v0 = ATUR.naikBecak.laju; becak.grup.visible = true; c.sembunyi = true; }
    if (b.sampai !== undefined) b.sampai = lewatSimpang(c.j, b.sampai);
    c.tumpang = (mau) => { if (b.henti) return diSimpang(c) ? mau : 0; if (b.sampai === undefined) return mau; const sisa = (b.sampai - c.s + c.j.panjang) % c.j.panjang; if (sisa < .7 || sisa > c.j.panjang - 3) { b.henti = true; return 0; } return min(mau, max(.6, sisa * .5)); };
    if (b.tampak) naikkan(hero, 'SitIdle'); dudukDi(b); tempel(0);
    if (jenis === 'becak' && !ditonton('becak')) { const f = di(c), kata = 'Enak, Mas, duduk di depan? Kalau ada apa-apa, Mas yang kena duluan.'; putar([{ lama: 3.2, dari: () => f(1.0, 3.4, 1.35), ke: () => f(.3, 3.0, 1.3), lihat: () => f(0, 0, 1.2), fov: [46, 42], teks: ['abangbecak', kata], rasa: () => [[becak.abang, 'senyum', 1, null], [hero, 'cemas', .8, null]] }]); }
  }
  const diTitik = (t) => { const p = diJalur(t.j, t.sampai); return [p.x, p.z]; };
  /** Taruh pemain di kursinya. Dipanggil sesudah lalu lintas bergerak. */
  function tempel(dt) {
    if (!b || b.turun) return; const { c } = b; if (b.jenis === 'becak') { const h = b.h ?? c.h, belok = Math.atan2(sin(c.h - h), cos(c.h - h)); b.h = c.h; if (dt) b.belok = max(-.5, min(.5, belok / dt * .45)); ikutBecak(c, dt); becak.m.dudukkan(hero, true); }
    else if (b.tampak) { const k = kursi(c); letakDuduk(hero, 'SitIdle', k, samping(k), c, tinggi(c.x, c.z)); } else hero.position.set(c.x, 0, c.z);
  }
  function berhenti() { if (!b || b.henti) return; b.henti = true; play.ketuk(); celetuk('kamu', b.jenis === 'becak' ? 'Di sini saja, Bang.' : 'Kiri, Bang!'); }
  /** Becaknya sampai lebih cepat: jalannya diperlihatkan sebentar, lalu jamnya maju. */
  async function langsung() {
    const { c } = b, f = di(c); await putar([{ lama: 2.6, pudar: .5, dari: () => f(3.4, 2.2, 1.5), ke: () => f(3.0, 2.7, 1.3), lihat: () => f(0, .1, 1), fov: [46, 42], teks: layar(`Becaknya mengayuh pelan sampai ${b.tuju.nama}.`) }]); if (!b) return;
    const sisa = (b.sampai - c.s + c.j.panjang) % c.j.panjang; if (sisa < 12) return; await gelap(g().jamTeks(g().s.menit + sisa / ATUR.naikBecak.laju * 60 / ATUR.detikPerJam), 500, () => { if (!b) return; if (ramai.lalu.alihkan(c, c.j, b.sampai - 6)) { b.jarak += sisa - 6; g().lewat((sisa - 6) / ATUR.naikBecak.laju * 60 / ATUR.detikPerJam); } c.v = 0; b.h = c.h; });
  }
  async function turun() {
    const { c, jenis } = b, siapa = siapanya(jenis), sampai = b.sampai !== undefined && abs(b.sampai - c.s) < 4, n = jenis === 'becak' ? g().ongkosBecak(sampai ? b.tuju.meter : b.jarak) : ATUR.naikAngkot.ongkos, habis = pergi(c); b.turun = true; c.tumpang = () => 0; const f = di(c);
    const adegan = async () => { await (jenis === 'becak' ? turunBecak(c) : turunAngkot(c)); hero.leave(); if (!b) return; c.sembunyi = false; becak && (becak.grup.visible = false); const [x, , z] = f(c.w / 2 + 1.1, .4); tempatkan(x, z, c.h - PI / 2); dudukDi(null); };
    const bayar = (lebih) => ({ adegan: () => (jenis === 'becak' ? bayarBecak(c, lebih) : bayarAngkot(c)), baris: [SAAT_BAYAR[lebih ? 'lebih' : jenis]] }), L = ATUR.naikBecak.lebih;
    await ajak({ adegan, baris: [[siapa, jenis === 'becak' ? `${sampai ? `Sudah sampai, Mas. Ini ${b.tuju.nama}.` : 'Berhenti di sini, Mas?'} ${rp(n)} saja.` : `Kiri! Hati-hati. Ongkosnya ${rp(n)}, Mas.`]], pilihan: [
      { t: 'Bayar', harga: n, pokok: true, kegiatan: null, aksi: () => { g().bayarNaik(jenis, n); return bayar(false); } },
      jenis === 'becak' && g().s.uang >= n + L && { t: 'Bayar, kembaliannya buat Abang', harga: n + L, kegiatan: null, aksi: () => { g().bayarNaik(jenis, n, L); return bayar(true); } },
      { main: jenis === 'becak' ? undefined : 'lariOngkos', t: 'Lari tanpa bayar', kegiatan: null, aksi: () => { g().lariOngkos(jenis); return { baris: SAAT_LARI[jenis] }; } }] }, siapa);
    if (b?.c === c) { c.v0 = b.v0; b = null; } habis();
  }

  return {
    dekat, panggil, tempel, coba: { naikAngkot, turunAngkot, bayarAngkot, naikBecak, turunBecak, bayarBecak },
    aksi: (c) => ({ aksi: `Panggil ${nama(c)} ini`, langsung: () => panggil(c) }),
    /** Tombol selama duduk di dalamnya. */
    pilihan() {
      if (!b || b.henti) return null; if (b.jenis === 'angkot') return { aksi: '“Kiri, Bang!” Turun di sini', langsung: berhenti };
      return { aksi: 'Bicara dengan abang becak', siapa: 'abangbecak', node: () => ({ baris: [['abangbecak', `Masih ${max(1, round(((b.sampai - b.c.s + b.c.j.panjang) % b.c.j.panjang) / 10)) * 10} meter lagi ke ${b.tuju.nama}, Mas.`]], pilihan: [{ t: 'Duduk saja sampai tiba', kegiatan: null, aksi: () => ({ baris: [['abangbecak', 'Siap. Pegangan, Mas.']], selesai: () => { setTimeout(langsung); } }) }, { t: 'Turun di sini', kegiatan: null, aksi: () => ({ baris: [], selesai: berhenti }) }, { t: 'Lihat-lihat jalan', kegiatan: null }] }) };
    },
    /** Dipanggil tiap langkah selama pemain bebas bergerak. */
    update(dt) {
      if (tunggu) { const { c } = tunggu, [kiri, maju] = dariKendaraan(c, hero.position.x, hero.position.z); tunggu.t += dt; if (tunggu.t > .3 && c.v < .15 && jarakBadan(c, hero.position.x, hero.position.z) < 6.5) { const jenis = nama(c); tunggu = null; c.tumpang = () => 0; hero.move(0, 0); hero.heading = Math.atan2(c.x - hero.position.x, c.z - hero.position.z); ajak(jenis === 'becak' ? tawarBecak(c) : tawarAngkot(c), siapanya(jenis)); } else if (tunggu.t > 12 || abs(kiri) > 8 || maju < -7) batal(`${c.jenis === 'becak' ? 'Becaknya' : 'Angkotnya'} tidak jadi berhenti`); }
      if (!b || b.turun) return; b.jarak += b.c.v * dt; if (b.henti && b.c.v < .05 && !diSimpang(b.c)) return void turun();
      if (b.seisi) b.seisi.update(dt, { v: b.c.v, halte: !!b.henti }); else if ((b.t -= dt) < 0) { b.t = 12; celetuk(...DI_BECAK[b.n++ % DI_BECAK.length]); becak.abang.talk(3); }
    },
    /** Tangan melambai, sesudah animasi pemain. */
    lambai() { if (tunggu && hero.state === 'free') pose(hero, 'rekam', min(1, tunggu.t * 4)); },
    /** Lepas dari semuanya sekarang juga, tanpa adegan. */
    lepas() { batal(); if (!b) return; const { c } = b; c.tumpang = null; c.sembunyi = false; c.v0 = b.v0; b = null; if (becak) becak.grup.visible = false; if (hero.state === 'riding') hero.leave(); dudukDi(null); },
    get kini() { return b; }, get menunggu() { return tunggu; },
  };
}
