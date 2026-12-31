// Aturan semua tantangan di dalam misi. Tidak tahu apa-apa soal layar, jadi bisa diuji tanpa browser. Panggung 3D-nya di tantangan-luar.js dan tantangan-ruang.js.
// Tiap tantangan: buat(atur, acak) mengembalikan keadaannya, dengan langkah(dt, m) dan `usai` (null, atau { menang, nilai 0..1 }).
// m: { kiri, kanan, atas, bawah, tahan, tekan, stop, x, y, jari, ketuk: [[x, y]...], nomor }. Letaknya di papan 640 x 300.
import { letakJarum } from './tangkas.js';

export const LEBAR = 640, TINGGI = 300;
const { max, min, abs, floor, ceil, sin, cos, hypot, round, sign } = Math, jepit = (v, a = 0, b = 1) => max(a, min(b, v)), antara = (acak, a, b) => a + acak() * (b - a);
const acakan = (l, acak) => { const o = [...l]; for (let i = o.length - 1; i > 0; i--) { const j = floor(acak() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
const di = ([x, y], k) => x >= k[0] && x <= k[0] + k[2] && y >= k[1] && y <= k[1] + k[3];
const usai = (s, menang, nilai = menang ? 1 : 0) => { s.usai ??= { menang, nilai: jepit(nilai) }; };
/** Kotak-kotak pilihan sejajar: jumlah n, kolom k, di bidang [x, y, w, h]. */
export const petak = (n, k, [x, y, w, h], sela = 10) => { const b = ceil(n / k), lw = (w - sela * (k - 1)) / k, lh = (h - sela * (b - 1)) / b; return Array.from({ length: n }, (_, i) => [x + (i % k) * (lw + sela), y + floor(i / k) * (lh + sela), lw, lh]); };
/** Kotak mana yang dipilih: disentuh, atau nomornya ditekan. */
const terpilih = (m, kotak) => { for (const p of m.ketuk) { const i = kotak.findIndex((k) => di(p, k)); if (i >= 0) return i; } return m.nomor && m.nomor <= kotak.length ? m.nomor - 1 : -1; };

export const MAIN = {
  // ---- menyeimbangkan bawaan sambil berjalan ----
  imbang({ lama = 13, sulit = 1 }, acak) {
    const s = { a: 0, v: 0, maju: 0, jatuh: 0, batas: 3, diam: .6, angin: 0, ganti: 0, lubang: [.22, .45, .63, .82].map((k) => k + antara(acak, -.05, .05)), lewat: 0, goyang: 0, usai: null };
    s.langkah = (dt, m) => {
      s.goyang = max(0, s.goyang - dt); if ((s.diam -= dt) > 0) return; if ((s.ganti -= dt) <= 0) { s.ganti = antara(acak, .7, 1.5); s.angin = antara(acak, -1, 1); }
      while (s.maju > s.lubang[s.lewat]) { s.lewat++; s.v += (acak() < .5 ? -1 : 1) * 1.05 * sulit; s.goyang = .35; s.bunyi = 'langkah'; }
      s.v += (s.a * 2.4 * sulit + s.angin * 1.1 * sulit + ((m.kanan ? 1 : 0) - (m.kiri ? 1 : 0)) * 4.6) * dt; s.v *= Math.exp(-1.3 * dt); s.a += s.v * dt; s.maju += dt / lama * (abs(s.a) < .6 ? 1 : .55);
      if (abs(s.a) > 1) { s.jatuh++; s.a = s.v = 0; s.diam = .9; s.goyang = .6; s.bunyi = 'bentur'; if (s.jatuh >= s.batas) usai(s, false, s.maju * .5); } else if (s.maju >= 1) usai(s, true, 1 - s.jatuh / s.batas);
    };
    return s;
  },

  // ---- memukul paku, menempel, atau menawar: tekan waktu jarumnya di daerah hijau ----
  paku({ n = 6, laju = .62, lebar = .24, sabar = 5 }, acak) {
    const s = { n, kena: 0, salah: 0, batas: 3, t: 0, laju, zona: [0, 0], ayun: 0, baik: null, usai: null }, baru = () => { const w = lebar * (1 - .35 * s.kena / n), a = antara(acak, .06, .94 - w); s.zona = [a, a + w]; s.t = antara(acak, 0, 1) / s.laju; s.lama = 0; }; baru();
    Object.defineProperty(s, 'letak', { get: () => letakJarum(s.t, s.laju) });
    s.langkah = (dt, m) => {
      s.ayun = max(0, s.ayun - dt); if (s.ayun > .12) return; if (s.akhir) return usai(s, s.kena >= n, 1 - s.salah / s.batas); s.t += dt; s.lama += dt; const tekan = m.tekan || m.ketuk.length; if (!tekan && s.lama < sabar) return;
      const x = s.letak; s.baik = tekan && x >= s.zona[0] - .012 && x <= s.zona[1] + .012; s.ayun = .42; if (s.baik) { s.kena++; s.laju *= 1.07; s.bunyi = 'tiang'; } else { s.salah++; s.bunyi = 'bentur'; }
      if (s.kena >= n || s.salah >= s.batas) s.akhir = true; else baru();
    };
    return s;
  },

  // ---- menadah tetesan atap bocor ----
  tampung({ lama = 24, batas = 7 }, acak) {
    const s = { x: 320, lebar: 74, tetes: [], bocor: [90, 200, 310, 420, 540].map((x) => ({ x: x + antara(acak, -22, 22), siap: 0 })), t: 0, lama, dapat: 0, lolos: 0, batas, lagi: .4, percik: [], usai: null };
    s.langkah = (dt, m) => {
      s.t += dt; const mau = m.jari ? m.x - s.x : ((m.kanan ? 1 : 0) - (m.kiri ? 1 : 0)) * 99; s.x = jepit(s.x + sign(mau) * min(abs(mau), 430 * dt), 40, LEBAR - 40);
      if ((s.lagi -= dt) <= 0 && s.t < lama - 1.6) { const l = s.bocor.filter((b) => !b.siap), dekat = l.filter((b) => abs(b.x - (s.akhir ?? 320)) < 260), b = (dekat.length ? dekat : l)[floor(acak() * (dekat.length || l.length))]; if (b) { b.siap = .75; s.akhir = b.x; } s.lagi = 1.15 - .5 * s.t / lama; }
      for (const b of s.bocor) if (b.siap && (b.siap -= dt) <= 0) { b.siap = 0; s.tetes.push({ x: b.x, y: 26, v: 40 }); }
      for (const o of s.tetes) { const dulu = o.y; o.v += 330 * dt; o.y += o.v * dt; if (dulu < 236 && o.y >= 236 && abs(o.x - s.x) < s.lebar / 2 + 6) { o.habis = true; s.dapat++; s.bunyi = 'tetes'; } else if (o.y > 282) { o.habis = true; s.lolos++; s.percik.push({ x: o.x, t: .4 }); s.bunyi = 'siram'; } }
      s.tetes = s.tetes.filter((o) => !o.habis); s.percik = s.percik.filter((p) => (p.t -= dt) > 0); if (s.lolos >= batas) usai(s, false, s.t / lama * .6); else if (s.t >= lama) usai(s, true, 1 - s.lolos / batas);
    };
    return s;
  },

  // ---- mengingat yang barusan dilihat, lalu menjawab ----
  ingat({ lihat = 6, tanya, tunjuk = null, gambar = null, tiap = 9, butuh = ceil(tanya.length * 2 / 3) }, acak) {
    const s = { fase: 'lihat', t: 0, lihat, tunjuk, gambar, tanya: tanya.map(([t, benar, salah]) => { const pilih = acakan([benar, ...salah], acak); return { t, pilih, benar: pilih.indexOf(benar) }; }), i: 0, benar: 0, tiap, sisa: tiap, jawab: null, jeda: 0, catat: [], kotak: [], usai: null };
    s.langkah = (dt, m) => {
      s.t += dt; if (s.fase === 'lihat') { if (s.t >= lihat || !gambar && s.t > 1.5 && m.tekan) { s.fase = 'tanya'; s.t = 0; } return; }
      const q = s.tanya[s.i]; if (s.jeda > 0) { if ((s.jeda -= dt) <= 0) { s.jawab = null; s.sisa = tiap; if (++s.i >= s.tanya.length) { s.i--; usai(s, s.benar >= butuh, s.benar / s.tanya.length); } } return; }
      s.kotak = petak(q.pilih.length, q.pilih.length > 3 ? 2 : q.pilih.length, [60, 150, 520, q.pilih.length > 3 ? 120 : 74]); const i = terpilih(m, s.kotak); s.sisa -= dt; if (i < 0 && s.sisa > 0) return;
      s.jawab = i; const ya = i === q.benar; if (ya) s.benar++; s.catat.push(ya); s.jeda = 1; s.bunyi = ya ? 'masuk' : 'bentur';
    };
    return s;
  },

  // ---- memeriksa kertas: ketuk yang janggal, atau ketuk dua yang sama ----
  periksa({ kertas, pasangan = false, lama = 45, batas = 3, kolom = pasangan ? 4 : 1, judul = '' }, acak) {
    const l = pasangan ? acakan(kertas, acak) : kertas, s = { isi: l.map((o) => ({ ...o, ada: null })), judul, pasangan, kolom, lama, sisa: lama, salah: 0, batas, pilih: -1, sorot: -1, kotak: petak(l.length, kolom, pasangan ? [20, 8, 600, 284] : [120, 40, 400, 252], pasangan ? 10 : 5), usai: null, tutup: 0 };
    const perlu = () => s.isi.filter((o) => (pasangan ? l.some((p) => p !== o && p.sama && p.sama === o.sama) : o.salah) && o.ada !== true).length; s.awal = perlu(); Object.defineProperty(s, 'perlu', { get: perlu });
    s.langkah = (dt, m) => {
      for (const o of s.isi) if (o.merah && (o.merah -= dt) <= 0) o.merah = 0; if (s.tutup) { if ((s.tutup -= dt) <= 0) usai(s, true, 1 - s.salah / batas); return; } s.sisa -= dt;
      const n = s.isi.length; if (m.geser) { s.sorot = s.sorot < 0 ? 0 : (s.sorot + (m.geser[0] || m.geser[1] * kolom) + n) % n; } let i = terpilih(m, s.kotak); if (i < 0 && m.tekan && s.sorot >= 0) i = s.sorot;
      if (i >= 0 && s.isi[i].ada === null) {
        const o = s.isi[i], keliru = (...k) => { s.salah++; s.bunyi = 'bentur'; for (const q of k) q.merah = .6; };
        if (!pasangan) { if (o.salah) { o.ada = true; s.bunyi = 'jepret'; } else keliru(o); }
        else if (s.pilih < 0) { s.pilih = i; s.bunyi = 'ketuk'; } else if (s.pilih === i) s.pilih = -1; else { const p = s.isi[s.pilih]; if (o.sama && p.sama === o.sama) { o.ada = p.ada = true; s.bunyi = 'jepret'; } else keliru(o, p); s.pilih = -1; }
      }
      if (!perlu()) s.tutup = .7; else if (s.salah >= batas || s.sisa <= 0) usai(s, false, (1 - perlu() / s.awal) * .6);
    };
    return s;
  },

  // ---- beradu bicara di depan orang banyak: jawaban pertama di daftar yang paling kuat ----
  debat({ ronde, tiap = 12, awal = .45, butuh = .6, naik = .19, turun = .16 }, acak) {
    const s = { ronde: ronde.map((r) => { const jawab = acakan(r.jawab, acak); return { ...r, jawab, benar: jawab.indexOf(r.jawab[0]) }; }), i: 0, percaya: awal, tampak: awal, butuh, tiap, sisa: tiap, jeda: 0, dipilih: null, tepat: 0, kotak: [], usai: null };
    s.langkah = (dt, m) => {
      s.tampak += (s.percaya - s.tampak) * min(1, dt * 5); const r = s.ronde[s.i]; s.kotak = petak(r.jawab.length, 1, [40, 128, 560, 164], 7);
      if (s.jeda > 0) { if ((s.jeda -= dt) <= 0) { s.dipilih = null; s.sisa = tiap; if (++s.i >= s.ronde.length) { s.i--; usai(s, s.percaya >= butuh, s.tepat / s.ronde.length); } } return; }
      const i = terpilih(m, s.kotak); s.sisa -= dt; if (i < 0 && s.sisa > 0) return; const ya = i === r.benar; if (ya) s.tepat++; s.percaya = jepit(s.percaya + (ya ? naik : -turun)); s.dipilih = i; s.jeda = 1.35; s.bunyi = ya ? 'masuk' : 'keluar';
    };
    return s;
  },

  // ---- bekerja diam-diam: tahan selagi dia tidak melihat, lepas sebelum dia menoleh ----
  intip({ lama = 7.5, batas = 3, waktu = 48 }, acak) {
    const s = { maju: 0, fase: 'jauh', sisa: 1.6, ketahuan: 0, batas, t: 0, waktu, kena: 0, kerja: false, usai: null };
    s.langkah = (dt, m) => {
      s.t += dt; s.kena = max(0, s.kena - dt); if ((s.sisa -= dt) <= 0) { s.fase = { jauh: acak() < .22 ? 'ragu' : 'awas', ragu: 'jauh', awas: 'lihat', lihat: 'jauh' }[s.fase]; s.sisa = { jauh: antara(acak, 1.1, 2.7), ragu: .5, awas: antara(acak, .5, .68), lihat: antara(acak, .9, 1.7) }[s.fase]; s.kebal = .16; if (s.fase === 'awas' || s.fase === 'ragu') s.bunyi = 'langkah'; }
      s.kebal = max(0, (s.kebal ?? 0) - dt); s.kerja = m.tahan && s.kena <= 0; if (s.kerja) s.maju += dt / lama;
      if (s.kerja && s.fase === 'lihat' && s.kebal <= 0) { s.ketahuan++; s.maju = max(0, s.maju - .08); s.kena = 1; s.bunyi = 'bentur'; }
      if (s.ketahuan >= batas) usai(s, false, s.maju * .6); else if (s.maju >= 1) usai(s, true, 1 - s.ketahuan / batas); else if (s.t >= waktu) usai(s, false, s.maju * .6);
    };
    return s;
  },

  // ---- menuang sampai beratnya pas: tahan untuk menuang, lepas sebelum kelebihan ----
  tuang({ target = [6.5, 6.5, 6.5, 6.5], beda = .45, penuh = 10, butuh = 3 }, acak) {
    const s = { target, penuh, beda, i: 0, berat: 0, arus: 0, diam: 0, catat: [], jeda: 0, sudah: false, kuat: 1, usai: null };
    s.langkah = (dt, m) => {
      if (s.jeda > 0) { if ((s.jeda -= dt) <= 0) { s.berat = s.arus = s.diam = 0; s.sudah = false; s.kuat = antara(acak, .8, 1.35); if (++s.i >= target.length) { s.i--; const b = s.catat.filter(Boolean).length; usai(s, b >= butuh, b / target.length); } } return; }
      s.arus += ((m.tahan ? 1 : 0) - s.arus) * min(1, dt * (m.tahan ? 3 : 6)); s.berat = min(penuh, s.berat + s.arus * dt * 3.1 * s.kuat); if (m.tahan) { s.sudah = true; s.diam = 0; } else if (s.sudah) s.diam += dt;
      if (s.diam > 1.1 || s.berat >= penuh || s.berat > target[s.i] + beda && !m.tahan && s.diam > .5) { const ya = abs(s.berat - target[s.i]) <= beda; s.catat.push(ya); s.jeda = 1.2; s.bunyi = ya ? 'masuk' : 'bentur'; }
    };
    return s;
  },

  // ---- bergerak cepat: ketuk yang harus dicegah, biarkan yang baik ----
  // tempat: banyaknya tempat munculnya. Kalau cuma satu, menekan di mana saja berarti mencegahnya
  cegah({ buruk, baik = [], lama = 22, batas = 4, umur = 1.9, tempat = 6 }, acak) {
    const s = { t: 0, lama, muncul: Array(tempat).fill(null), kotak: petak(tempat, min(3, tempat), [24, 12, 592, 276], 12), salah: 0, batas, dapat: 0, lagi: .5, usai: null }; let ke = floor(acak() * 6);
    s.langkah = (dt, m) => {
      s.t += dt; if ((s.lagi -= dt) <= 0 && s.t < lama - umur) { const l = s.muncul.flatMap((v, i) => (v ? [] : [i])), i = l[floor(acak() * l.length)]; if (i !== undefined) { const b = baik.length && acak() < .28, d = b ? baik : buruk; s.muncul[i] = { t: d[ke++ % d.length], baik: b, umur: umur * (1 - .35 * s.t / lama), sisa: 0, hasil: null }; s.muncul[i].sisa = s.muncul[i].umur; } s.lagi = tempat === 1 ? .55 : .95 - .42 * s.t / lama; }
      const i = tempat === 1 ? m.tekan || m.ketuk.length || m.nomor ? 0 : -1 : terpilih(m, s.kotak), kena = i >= 0 && s.muncul[i]; if (kena && kena.hasil === null) { kena.hasil = !kena.baik; kena.sisa = .32; if (kena.baik) { s.salah++; s.bunyi = 'bentur'; } else { s.dapat++; s.bunyi = 'ketuk'; } }
      s.muncul.forEach((v, k) => { if (!v || (v.sisa -= dt) > 0) return; if (v.hasil !== null || v.baik) s.muncul[k] = null; else { v.hasil = false; v.sisa = .32; s.salah++; s.bunyi = 'bentur'; } });
      if (s.salah >= batas) usai(s, false, s.t / lama * .6); else if (s.t >= lama) usai(s, true, 1 - s.salah / batas);
    };
    return s;
  },

  // ---- membawa barang lewat gang yang ramai: pindah jalur supaya tidak menabrak ----
  // Jalannya sudah tersusun dari awal, dalam meter, supaya halangannya kelihatan dari jauh. gerobak: mendorong pelan di gang yang pendek
  geser({ batas = 3, laju = 1, gerobak = false }, acak) {
    const PANJANG = gerobak ? 29 : 92, v0 = (gerobak ? 1.15 : 3.5) * laju, v1 = (gerobak ? 1.6 : 4.7) * laju, s = { jalur: 1, x: 0, m: 0, maju: 0, panjang: PANJANG, halang: [], salah: 0, batas, kebal: 0, usai: null };
    for (let m = gerobak ? 4.2 : 11, lalu = 1; m < PANJANG - (gerobak ? 1.5 : 5);) { const k = m / PANJANG, buka = min(2, max(0, lalu + floor(acak() * 3) - 1)), isi = [0, 1, 2].filter((j) => j !== buka), dua = acak() < .4 + .35 * k; for (const j of dua ? isi : [isi.includes(lalu) ? lalu : isi[floor(acak() * 2)]]) s.halang.push({ jalur: j, m: m + (dua ? antara(acak, -.2, .2) : 0), rupa: floor(acak() * 5) }); lalu = buka; m += (v0 + (v1 - v0) * k) * (gerobak ? 1.75 : 1.12) * antara(acak, .92, 1.15); }
    s.langkah = (dt, m) => {
      s.kebal = max(0, s.kebal - dt); const v = (v0 + (v1 - v0) * s.maju) * (s.kebal > .55 ? .35 : 1), dulu = s.m; s.m += v * dt; s.maju = s.m / PANJANG;
      const g = (m.geser?.[0] ?? 0) || m.ketuk.reduce((n, [x]) => (x < LEBAR / 2 ? -1 : 1), 0); if (g) { s.jalur = jepit(s.jalur + g, 0, 2); s.bunyi = 'langkah'; } s.x += (s.jalur - 1 - s.x) * min(1, dt * (gerobak ? 6 : 10));
      const depan = gerobak ? 2.1 : .45; for (const h of s.halang) if (!h.kena && dulu + depan < h.m && s.m + depan >= h.m && abs(h.jalur - 1 - s.x) < .62 && !s.kebal) { s.salah++; s.kebal = 1.1; h.kena = true; s.bunyi = 'bentur'; }
      if (s.salah >= batas) usai(s, false, s.maju * .6); else if (s.maju >= 1) usai(s, true, 1 - s.salah / batas);
    };
    return s;
  },

  // ---- memandu mobil masuk ke tempat parkir, dilihat dari atas ----
  parkir({ n = 3, batas = 3, sempit = 1 }, acak) {
    const s = { n, i: 0, benar: 0, salah: 0, batas, jeda: 0, warna: 0, usai: null, slot: null, m: null }, W = 34, P = 78;      // setengah lebar ada di W / 2
    const baru = () => { s.slot = { x: antara(acak, 285, 355), y: 62, w: 34 + 30 / (sempit + s.i * .22) }; s.m = { x: s.slot.x + (acak() < .5 ? -1 : 1) * antara(acak, 40, 82), y: 262, h: antara(acak, -.16, .16), v: 46 + s.i * 7 }; s.warna = floor(acak() * 5); s.pesan = null; s.berhenti = false; }; baru(); s.ukur = [W, P];
    const sudut = (o) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [o.x + cos(o.h) * a * W / 2 - sin(o.h) * b * P / 2, o.y + sin(o.h) * a * W / 2 + cos(o.h) * b * P / 2]);
    s.langkah = (dt, m) => {
      if (s.jeda > 0) { if ((s.jeda -= dt) <= 0) { if (s.salah >= batas) return usai(s, false, s.benar / n * .6); if (s.pesan?.[1]) s.i++; if (s.i >= n) { s.i = n - 1; return usai(s, true, 1 - s.salah / batas); } baru(); } return; }
      const o = s.m, q = s.slot, putar = (m.kanan ? 1 : 0) - (m.kiri ? 1 : 0); o.belok = (o.belok ?? 0) + (putar - (o.belok ?? 0)) * min(1, dt * 7); o.h = jepit(o.h + o.belok * dt * 1.25, -1.2, 1.2); o.x += sin(o.h) * o.v * dt; o.y -= cos(o.h) * o.v * dt;
      const cukup = (ya, t) => { s.pesan = [t, ya]; s.jeda = 1.1; if (ya) { s.benar++; s.bunyi = 'peluit'; } else { s.salah++; s.bunyi = 'bentur'; } }, l = sudut(o), kiri = q.x - q.w / 2, kanan = q.x + q.w / 2;
      if (l.some(([x, y]) => y < 100 && y > 12 && (x < kiri && x > kiri - 40 || x > kanan && x < kanan + 40))) return cukup(false, 'Mobilnya menyerempet'); if (l.some(([, y]) => y < 12)) return cukup(false, 'Mobilnya menabrak tembok'); if (l.some(([x, y]) => x < 175 || x > LEBAR - 175 || y > 330)) return cukup(false, 'Mobilnya salah jalan');
      const dalam = s.pas = l.every(([x, y]) => x > kiri - 1 && x < kanan + 1 && y < 112); if (m.stop) { cukup(dalam, dalam ? 'Pas! Parkirnya rapi' : 'Berhentinya terlalu cepat'); }
    };
    return s;
  },

  // ---- mengurus surat: pilih loket dengan urutan yang benar sebelum kantornya tutup ----
  loket({ mulai = 570, tutup = 930, meja, tujuan, denda = 30 }, acak) {
    const s = { jam: mulai, mulai, tutup, tujuan, punya: [], di: -1, kali: 0, catat: '', meja: meja.map((o) => ({ ...o, antre: o.antre + round(antara(acak, -1, 1)) * 5 })), kotak: petak(meja.length, 3, [14, 58, 612, 200], 8), tuju: mulai, sorot: -1, baik: null, usai: null };
    const jamTeks = (n) => `${String(floor(n / 60)).padStart(2, '0')}.${String(n % 60).padStart(2, '0')}`; s.teks = jamTeks;
    /** Kapan orangnya ada lagi, kalau datang di menit ini. */
    s.buka = (o, t) => (o.libur && t >= o.libur[0] && t < o.libur[1] ? o.libur[1] : t);
    s.langkah = (dt, m) => {
      if (s.jam < s.tuju) { s.jam = min(s.tuju, s.jam + dt * 48); if (s.jam < s.tuju) return; s.jam = s.tuju; if (s.punya.includes(tujuan) && s.jam <= tutup) return usai(s, true, jepit((tutup - s.jam) / 60 + .5)); if (s.jam >= tutup) { s.catat = 'Kantornya sudah tutup.'; return usai(s, false, s.punya.length / 6); } }
      const n = s.meja.length; if (m.geser) s.sorot = s.sorot < 0 ? 0 : (s.sorot + (m.geser[0] || m.geser[1] * 3) + n) % n; let i = terpilih(m, s.kotak); if (i < 0 && m.tekan && s.sorot >= 0) i = s.sorot; if (i < 0) return; const o = s.meja[i]; s.di = i; s.kali++; if (o.beri && s.punya.includes(o.beri)) { s.catat = `Kamu sudah punya ${o.beri}.`; s.bunyi = 'ketuk'; return; }
      const kurang = (o.perlu ?? []).filter((k) => !s.punya.includes(k)), ada = s.buka(o, s.jam); if (kurang.length || !o.beri) { s.tuju = min(tutup, ada + denda); s.catat = o.beri ? `Ditolak ${o.nama}. Kamu belum punya ${kurang.join(' dan ')}. ${denda} menit terbuang.` : `${o.kosong ?? `${o.nama} tutup`}. ${denda} menit terbuang.`; s.baik = false; s.bunyi = 'bentur'; return; }
      s.tuju = min(tutup, ada + o.antre); if (ada + o.antre <= tutup) s.punya.push(o.beri); s.catat = `${ada > s.jam ? `${o.nama} sedang istirahat, kamu menunggu. ` : ''}Dapat ${o.beri}.`; s.baik = true; s.bunyi = 'kabar';
    };
    return s;
  },

  // ---- menahan pintu dari luar didorong ----
  tahan({ lama = 17, kuat = 1 }, acak) {
    const s = { t: 0, lama, pintu: .08, napas: 1, fase: 'diam', sisa: 1.1, tahan: false, lelah: false, usai: null };
    s.langkah = (dt, m) => {
      s.t += dt; if ((s.sisa -= dt) <= 0) { s.fase = { diam: 'awas', awas: 'dorong', dorong: 'diam' }[s.fase]; s.sisa = { diam: antara(acak, .7, 1.4), awas: .45, dorong: antara(acak, .9, 1.5) }[s.fase]; if (s.fase === 'dorong') s.bunyi = 'bentur'; if (s.fase === 'awas') s.bunyi = 'langkah'; }
      if (s.napas <= 0) s.lelah = true; if (!m.tahan && s.napas > .25) s.lelah = false; s.tahan = m.tahan && !s.lelah; s.napas = jepit(s.napas + (s.tahan ? -.46 : .42) * dt);
      s.pintu = max(0, s.pintu + (s.fase === 'dorong' ? s.tahan ? -.04 : .6 * kuat : s.tahan ? -.16 : 0) * dt); if (s.pintu >= 1) usai(s, false, s.t / lama * .6); else if (s.t >= lama) usai(s, true, 1 - s.pintu);
    };
    return s;
  },

  // ---- menggosok piring sampai bersih ----
  gosok({ n = 4, lama = 40 }, acak) {
    const s = { n, i: 0, lama, sisa: lama, x: 320, y: 150, noda: [], busa: [], jeda: 0, R: 112, usai: null }, baru = () => { s.noda = Array.from({ length: 9 + s.i }, () => { const a = acak() * 6.283, r = Math.sqrt(acak()) * 88; return { x: 320 + cos(a) * r, y: 150 + sin(a) * r, r: antara(acak, 11, 21), k: 1, rupa: floor(acak() * 3) }; }); }; baru();
    s.langkah = (dt, m) => {
      s.sisa -= dt; const px = s.x, py = s.y; if (m.jari) { s.x = m.x; s.y = m.y; } else { s.x = jepit(s.x + ((m.kanan ? 1 : 0) - (m.kiri ? 1 : 0)) * 330 * dt, 200, 440); s.y = jepit(s.y + ((m.bawah ? 1 : 0) - (m.atas ? 1 : 0)) * 330 * dt, 30, 270); }
      if (s.jeda > 0) { if ((s.jeda -= dt) <= 0) { if (++s.i >= n) { s.i = n - 1; return usai(s, true, .5 + .5 * jepit(s.sisa / lama * 2)); } baru(); } return; }
      const d = min(60, hypot(s.x - px, s.y - py)); if (d > .5) { s.gosok = (s.gosok ?? 0) + d; if (s.gosok > 90) { s.gosok = 0; s.busa.push({ x: s.x, y: s.y, t: .8, r: antara(acak, 5, 12) }); } for (const o of s.noda) if (o.k > 0 && hypot(o.x - s.x, o.y - s.y) < 30 + o.r) o.k = max(0, o.k - d / 95); }
      s.busa = s.busa.filter((b) => (b.t -= dt) > 0); s.noda = s.noda.filter((o) => o.k > .02); if (!s.noda.length) { s.jeda = .45; s.bunyi = 'siram'; } else if (s.sisa <= 0) usai(s, false, s.i / n * .8);
    };
    return s;
  },

  // ---- kejar-kejaran: menyetir motor atau berlari, menghindar, lalu menarik yang dikejar ----
  // Letaknya dalam meter: m sejauh apa di jalan, x sejauh apa ke kanan dari tengahnya. dikejar: yang mengejar ada di belakang, dan pemain harus sampai ke ujung
  buru({ kaki = false, dikejar = false, n = 3, batas = 5, sulit = 1, lempar = true }, acak) {
    const K = kaki ? { panjang: 104, laju: 4.4, lebih: 1.25, tepi: 1.25, geser: 4.2, awal: 7, jangkau: 1.9, samping: .8, lepas: 3.6, buang: 4.6, pandang: 34, tubuh: .27, hidung: .35 } : { panjang: 258, laju: 9.2, lebih: 2.4, tepi: 4.1, geser: 6.2, awal: 12, jangkau: 3.6, samping: 1.35, lepas: 7, buang: 8.6, pandang: 74, tubuh: .36, hidung: .95 };
    const s = { K, kaki, dikejar, n, batas, x: 0, vx: 0, m: 0, v: 0, jarak: dikejar ? K.awal * .8 : K.awal, tx: 0, tuju: 0, dapat: 0, salah: 0, benda: [], jatuhan: 0, tarik: 0, siap: false, luput: 0, goyang: 0, kebal: 0, maju: 0, t: 0, usai: null }; let ganti = 1.2, buang = 1.8, ke = 0;
    // yang diam di jalan sudah ditaruh dari awal; mobilnya datang satu per satu. Di tiap arah selalu ada satu jalur yang kosong
    const JALUR = kaki ? [-1, 0, 1].map((k) => k * K.tepi * .82) : [-3.4, -1.15, 1.15, 3.4], taruh = (m, x, v, rupa, l, w) => { s.benda.push({ id: ke++, m, x, v, rupa, l, w }); };
    if (kaki) { let kosong = 1; for (let m = 11; m < K.panjang - 6; m += antara(acak, dikejar ? 5 : 6.6, dikejar ? 7.2 : 9.4) / sulit) { kosong = jepit(kosong + floor(acak() * 3) - 1, 0, 2); const isi = [0, 1, 2].filter((j) => j !== kosong), dua = acak() < .45; for (const j of dua ? isi : [isi[floor(acak() * 2)]]) taruh(m + antara(acak, -.2, .2), JALUR[j], 0, floor(acak() * 5), .35, .42); } }
    else { for (let m = 34; m < K.panjang - 14; m += antara(acak, 26, 40) / sulit) taruh(m, JALUR[floor(acak() * 4)] + antara(acak, -.3, .3), 0, floor(acak() * 3), .5, .6); s.datang = [16, 30]; }
    const bebas = (x, dari, sampai) => !s.benda.some((b) => !b.kena && abs(b.x - x) < b.w + .75 && b.m + b.l > dari && b.m - b.l < sampai);
    s.langkah = (dt, m) => {
      s.t += dt; s.kebal = max(0, s.kebal - dt); s.goyang = max(0, s.goyang - dt); s.tarik = max(0, s.tarik - dt); s.luput = max(0, s.luput - dt);
      if (!kaki) s.datang.forEach((d, i) => { if (s.m + K.pandang < d || d > K.panjang + 10) return; const jalur = i ? 2 + floor(acak() * 2) : floor(acak() * 2); taruh(max(d, s.m + K.pandang), JALUR[jalur], i ? -6.5 : 4.6, 3 + floor(acak() * 5), 2.2, .92); s.datang[i] = max(d, s.m + K.pandang) + (i ? antara(acak, 36, 54) : antara(acak, 20, 31)) / sulit; });
      // pemain
      const penuh = K.laju + (dikejar ? 0 : K.lebih); s.v += (penuh - s.v) * min(1, dt * (s.kebal > .5 ? .5 : 1.7)); const mau = (m.kanan ? 1 : 0) - (m.kiri ? 1 : 0); s.vx += (mau * K.geser - s.vx) * min(1, dt * 7); s.x += s.vx * dt; if (abs(s.x) > K.tepi) { s.x = sign(s.x) * K.tepi; s.vx = 0; } const dulu = s.m; s.m += s.v * dt; s.maju = min(1, s.m / K.panjang);
      for (const b of s.benda) { const lama = b.m; b.m += b.v * dt; if (b.kena || s.kebal) continue; if (b.m - b.l < s.m + K.hidung && lama + b.l > dulu - K.hidung && abs(b.x - s.x) < b.w + K.tubuh) { b.kena = true; s.salah++; s.kebal = 1.25; s.v *= .3; s.goyang = .6; s.bunyi = 'bentur'; } }
      s.benda = s.benda.filter((b) => b.m > s.m - 12 && b.m < s.m + K.pandang + 40 || !b.v && b.m > s.m);
      if (dikejar) {
        // yang mengejar ikut menghindar, jadi cuma pelannya pemain yang membuatnya makin dekat
        s.jarak = min(K.awal, s.jarak + (s.v - K.laju * .945) * dt); s.tx += (s.x - s.tx) * min(1, dt * 1.6); if (s.jarak < .7) return usai(s, false, s.maju * .6); if (s.salah >= batas) return usai(s, false, s.maju * .6); if (s.maju >= 1) usai(s, true, 1 - s.salah / batas); return;
      }
      // yang dikejar: pindah jalur, menghindari mobil, dan melempar barang ke belakang
      const pm = s.m + s.jarak; if ((ganti -= dt) <= 0 || !bebas(s.tuju, pm, pm + (kaki ? 4 : 15))) { const l = JALUR.filter((x) => bebas(x, pm - 1, pm + (kaki ? 5 : 20))); if (l.length) s.tuju = l.sort((a, b) => abs(a - s.tx) - abs(b - s.tx))[ganti <= 0 ? min(l.length - 1, floor(acak() * 3)) : 0]; ganti = antara(acak, 1.5, 2.8); }
      s.tx += sign(s.tuju - s.tx) * min(abs(s.tuju - s.tx), K.geser * .62 * dt); s.jarak += (K.laju - s.v) * dt; s.jarak = max(K.jangkau * .5, min(s.jarak, K.awal * 2.1));
      if (lempar && (buang -= dt) <= 0) { if (s.jarak > K.buang && s.jarak < K.awal * 1.6) { taruh(pm - (kaki ? .6 : 1.4), s.tx, 0, 'jatuh', .35, .42); s.jatuhan++; } buang = antara(acak, 2.4, 3.8) / sulit; }
      s.siap = s.jarak < K.jangkau && abs(s.tx - s.x) < K.samping && !s.tarik;
      if (m.stop && !s.luput && !s.tarik) { if (s.siap) { s.dapat++; s.tarik = .55; s.bunyi = 'masuk'; if (s.dapat >= n) return usai(s, true, 1 - s.salah / batas); s.jarak += K.lepas; ganti = 0; } else { s.luput = .55; s.bunyi = 'langkah'; } }
      if (s.salah >= batas || s.maju >= 1) usai(s, false, s.dapat / n * .6);
    };
    return s;
  },

  // ---- baku tembak dengan ketapel: muncul, tembak, lalu tiarap sebelum dilempar ----
  tembak({ n = 10, batas = 4, lama = 60, saku = 5, tempat = 5, sekaligus = 2, warga = true }, acak) {
    const s = { t: 0, lama, n, batas, batu: saku, salah: 0, dapat: 0, tiarap: 0, jeda: 0, luka: 0, x: 320, y: 150, muncul: Array(tempat).fill(null), lempar: [], batuku: [], catat: '', kotak: petak(tempat, tempat, [20, 90, 600, 120], 24), usai: null }; let lagi = .9, terakhir = -1;
    s.langkah = (dt, m) => {
      s.t += dt; s.jeda = max(0, s.jeda - dt); s.luka = max(0, s.luka - dt); if (s.tiarap && (s.tiarap = max(0, s.tiarap - dt)) === 0) { s.batu = saku; s.catat = ''; }
      if (m.stop && !s.tiarap) { s.tiarap = 1.15; s.bunyi = 'langkah'; } if (m.jari) { s.x = m.x; s.y = m.y; } else { s.x = jepit(s.x + ((m.kanan ? 1 : 0) - (m.kiri ? 1 : 0)) * 420 * dt, 0, LEBAR); s.y = jepit(s.y + ((m.bawah ? 1 : 0) - (m.atas ? 1 : 0)) * 300 * dt, 0, TINGGI); }
      const ada = s.muncul.filter((v) => v && !v.hasil), jahat = ada.filter((v) => !v.baik).length, boleh = min(sekaligus + 1, 1 + floor(s.t / 7));
      if ((lagi -= dt) <= 0) { const l = s.muncul.flatMap((v, i) => (v || i === terakhir ? [] : [i])), i = l[floor(acak() * l.length)], baik = warga && s.t > 5 && acak() < .24 && !ada.some((v) => v.baik); if (i !== undefined && (baik || jahat < boleh)) { terakhir = i; s.muncul[i] = { baik, rupa: floor(acak() * 3), t: 0, siap: baik ? 2.3 : antara(acak, 1.35, 1.9) - .4 * s.t / lama, hasil: null, sisa: 0 }; } lagi = antara(acak, .55, 1.1); }
      s.muncul.forEach((v, i) => { if (!v) return; v.t += dt; if (v.hasil) { if ((v.sisa -= dt) <= 0) s.muncul[i] = null; return; } if (v.t > v.siap && !v.lempar) { v.lempar = true; if (!v.baik) s.lempar.push({ i, t: .85, awal: .85 }); } if (v.t > v.siap + (v.baik ? .1 : .5)) s.muncul[i] = null; });
      for (const l of s.lempar) if ((l.t -= dt) <= 0) { l.habis = true; if (s.tiarap) s.bunyi = 'ketuk'; else { s.salah++; s.luka = .6; s.bunyi = 'bentur'; } } s.lempar = s.lempar.filter((l) => !l.habis); s.batuku = s.batuku.filter((b) => (b.t -= dt) > 0);
      const bidik = [...m.ketuk]; if (m.nomor && m.nomor <= tempat) { const k = s.kotak[m.nomor - 1]; bidik.push([k[0] + k[2] / 2, k[1] + k[3] / 2]); }
      for (const p of bidik) {
        if (s.tiarap || s.jeda) continue; if (!s.batu) { s.catat = 'Batunya habis. Tiarap untuk mengambil lagi'; s.bunyi = 'langkah'; continue; } s.batu--; s.jeda = .26; s.x = p[0]; s.y = p[1]; const i = s.kotak.findIndex((k) => di(p, k)), v = i >= 0 ? s.muncul[i] : null; s.batuku.push({ t: .22, awal: .22, x: p[0], y: p[1], i: v ? i : -1 }); s.bunyi = 'jepret';
        if (v && !v.hasil && v.t > .12) { v.hasil = v.baik ? 'salah' : 'kena'; v.sisa = .75; if (v.baik) { s.salah++; s.catat = 'Itu warga, bukan begal!'; s.bunyi = 'bentur'; } else { s.dapat++; s.catat = ''; s.bunyi = 'pukul'; } }
      }
      if (s.dapat >= n) usai(s, true, 1 - s.salah / batas); else if (s.salah >= batas || s.t >= lama) usai(s, false, s.dapat / n * .6);
    };
    return s;
  },

  // ---- lapak tembak kaleng: kalengnya bergeser, pelurunya terbatas ----
  kaleng({ butuh = 8, peluru = 13, lama = 40, laju = 1 }, acak) {
    const s = { t: 0, lama, butuh, peluru, awal: peluru, dapat: 0, jeda: 0, x: 320, y: 150, kaleng: [], tembakan: [], usai: null }, KIRI = 100, KANAN = 540, L = KANAN - KIRI; for (const [r, y] of [66, 150, 234].entries()) for (let i = 0; i < 5; i++) s.kaleng.push({ r, x: KIRI + L * (i + antara(acak, .1, .5)) / 5, y, v: (r === 1 ? -1 : 1) * (46 + r * 17) * laju, rupa: floor(acak() * 4), jatuh: 0 });
    s.langkah = (dt, m) => {
      s.t += dt; s.jeda = max(0, s.jeda - dt); if (m.jari) { s.x = m.x; s.y = m.y; } else { s.x = jepit(s.x + ((m.kanan ? 1 : 0) - (m.kiri ? 1 : 0)) * 300 * dt, KIRI - 30, KANAN + 30); s.y = jepit(s.y + ((m.bawah ? 1 : 0) - (m.atas ? 1 : 0)) * 240 * dt, 30, 270); }
      const cepat = 1 + s.t / lama * .5; for (const k of s.kaleng) { if (k.jatuh) { k.jatuh += dt; continue; } k.x += k.v * cepat * dt; if (k.x > KANAN) k.x -= L; else if (k.x < KIRI) k.x += L; } s.tembakan = s.tembakan.filter((b) => (b.t -= dt) > 0);
      const l = m.tekan && !m.ketuk.length ? [[s.x, s.y]] : m.ketuk; for (const [x, y] of l) { if (s.jeda || !s.peluru) continue; s.peluru--; s.jeda = .32; s.x = x; s.y = y; const k = s.kaleng.filter((q) => !q.jatuh && abs(q.x - x) < 21 && abs(q.y - y) < 30).sort((a, b) => abs(a.x - x) - abs(b.x - x))[0]; s.tembakan.push({ t: .14, x, y, kena: !!k }); if (k) { k.jatuh = .001; s.dapat++; s.bunyi = 'tiang'; } else s.bunyi = 'pukul'; }
      if (s.dapat >= butuh) usai(s, true, .5 + .5 * s.peluru / max(1, s.awal - butuh)); else if (s.t >= lama || !s.peluru && !s.tembakan.length || s.peluru + s.dapat < butuh && !s.tembakan.length) usai(s, false, s.dapat / butuh * .6);
    };
    return s;
  },
};
/** Satu kalimat cara bermain: [di laptop, di HP]. */
export const CARA = {
  buru: ['[A] dan [D] untuk belok. Kalau sudah tepat di belakangnya, tekan [Spasi]', 'Tahan sisi kiri atau kanan layar untuk belok. Kalau sudah tepat di belakangnya, sentuh tombol merah'], dikejar: ['[A] dan [D] untuk menghindar. Tiap kali menabrak, yang mengejar makin dekat', 'Tahan sisi kiri atau kanan layar untuk menghindar. Tiap kali menabrak, yang mengejar makin dekat'],
  tembak: ['Klik begalnya untuk menembak. [Spasi] untuk tiarap waktu dia melempar, sekalian mengambil batu', 'Sentuh begalnya untuk menembak. Tombol merah untuk tiarap waktu dia melempar, sekalian mengambil batu'], kaleng: ['Arahkan dengan mouse, lalu klik kalengnya', 'Sentuh kalengnya untuk menembak'],
  imbang: ['Tahan [A] atau [D] supaya bawaanmu tidak miring', 'Tahan sisi kiri atau kanan layar supaya bawaanmu tidak miring'], paku: ['Tekan [Spasi] waktu jarumnya di daerah hijau', 'Sentuh layar waktu jarumnya di daerah hijau'],
  tampung: ['Geser embernya dengan [A] dan [D], atau dengan mouse', 'Geser embernya dengan jari'], ingat: ['Ingat baik-baik, lalu jawab dengan [1] [2] [3] atau klik', 'Ingat baik-baik, lalu sentuh jawabannya'],
  periksa: ['Klik yang janggal', 'Sentuh yang janggal'], pasangan: ['Klik dua kertas yang isinya sama persis', 'Sentuh dua kertas yang isinya sama persis'], debat: ['Pilih jawaban paling kuat dengan [1] [2] [3] atau klik', 'Sentuh jawaban yang paling kuat'],
  intip: ['Tahan [Spasi] selagi dia tidak melihat. Lepas sebelum dia menoleh', 'Tahan layar selagi dia tidak melihat. Lepas sebelum dia menoleh'], tuang: ['Tahan [Spasi] untuk menuang, lepas waktu jarumnya di daerah hijau', 'Tahan layar untuk menuang, lepas waktu jarumnya di daerah hijau'],
  cegah: ['Klik yang bertulisan kuning secepatnya', 'Sentuh yang bertulisan kuning secepatnya'], satu: ['Tekan [Spasi] waktu tulisannya kuning. Jangan tekan waktu tulisannya biru', 'Sentuh layar waktu tulisannya kuning. Jangan sentuh waktu tulisannya biru'], geser: ['Tekan [A] atau [D] untuk pindah jalur', 'Sentuh sisi kiri atau kanan layar untuk pindah jalur'],
  parkir: ['[A] dan [D] untuk membelokkan mobil, [Spasi] untuk menyuruhnya berhenti', 'Tahan sisi kiri atau kanan untuk membelokkan, sentuh tombol merah untuk menyuruhnya berhenti'], loket: ['Klik mejanya, atau tekan [1] sampai [6]', 'Sentuh meja yang mau kamu datangi'],
  banjir: ['[W] [A] [S] [D] untuk berjalan, [E] untuk mengajak orang di dekatmu', 'Lingkaran kiri untuk berjalan, tombol kuning untuk mengajak orang di dekatmu'], buntut: ['[W] [A] [S] [D] untuk berjalan. Lepas semua tombol waktu dia menoleh', 'Lingkaran kiri untuk berjalan. Lepas lingkarannya waktu dia menoleh'], kejar: ['Tahan [Shift] sambil berjalan untuk berlari', 'Geser lingkaran sampai mentok untuk berlari'],
  tahan: ['Tahan [Spasi] waktu dia mendorong. Lepas untuk mengambil napas', 'Tahan layar waktu dia mendorong. Lepas untuk mengambil napas'], gosok: ['Gosok nodanya dengan mouse, atau dengan [W] [A] [S] [D]', 'Gosok nodanya dengan jari'],
};
