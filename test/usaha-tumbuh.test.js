import test from 'node:test';
import assert from 'node:assert/strict';
import { ORANG } from '../src/data.js';
import { Hari } from '../src/state.js';
import { daftarQuest } from '../src/quest.js';
import { gerobakku } from '../src/usaha.js';
import { GANGGU, MEREK, TINGKAT, TUMBUH, gangguanKini, misiModal, modalTerbuka, nilaiJual, targetTerdekat, urusUsaha } from '../src/usaha-tumbuh.js';

const mulai = (hari = 3, a = .5) => { const g = new Hari(); g.acak = () => a; Object.assign(g.s, { hari, uang: 5000, menit: 600 }); g.s.tanda.kenalIda = g.s.tanda.kenalTini = true; g.s.sewa.status = 'lunas'; return g; };
const opsi = (n, t) => n.pilihan.find((p) => p && p.t.includes(t));
const kata = (n) => n.baris.every(([o, t]) => (o === 'layar' || ORANG[o]) && t && !/undefined|NaN/.test(t));
const besok = (g) => { g.s.sewa.status = 'lunas'; g.s.utang = []; g.s.sehat = 8; g.tamat(); assert.ok(g.besok()); g.s.menit = 600; g.s.tanda.kenalTini = true; };
const punya = (tingkat, hari = 3) => { const g = mulai(hari); g.beliGerobak('kopi', 150); Object.assign(g.s.usaha, { tingkat, merek: 'Kopi Uji', bahan: tingkat > 1 ? 4 : 0, langganan: 60 }); return g; };
/** Telusuri semua cabang satu percakapan. */
function telusur(buat, periksa, jalan = [], n = 0) { const g = buat(); let x = g.node; for (const i of jalan) { const p = x.pilihan.filter(Boolean)[i]; assert.ok(p.t); x = p.aksi?.() ?? null; } if (!x) return periksa(g.g); assert.ok(kata(x), JSON.stringify(x.baris)); const l = (x.pilihan ?? []).filter(Boolean); if (!l.length || n > 7) return periksa(g.g); l.forEach((p, i) => p.kunci || telusur(buat, periksa, [...jalan, i], n + 1)); }

test('misi modal pertama: hari ketiga, coba jualan, lalu beli atau cicil dengan nama pilihan', () => {
  assert.ok(!modalTerbuka(mulai(2))); assert.ok(modalTerbuka(mulai(3))); const q = mulai(3); assert.ok(daftarQuest(q).some((d) => d.nama === 'Modal pertama')); q.beliGerobak('es'); assert.ok(!modalTerbuka(q));
  let lunas = 0, cicil = 0; telusur(() => { const g = mulai(3); return { g, node: misiModal(g) }; }, (g) => { const u = g.s.usaha; if (!u.jenis) return; assert.ok(MEREK[u.jenis].includes(u.merek)); if (u.cicil) { cicil++; assert.equal(u.cicil, TUMBUH.cicilTini); } else lunas++; assert.equal(u.tawar, 'jadi'); }); assert.ok(lunas > 5 && cicil > 5);
  const t = mulai(3); opsi(misiModal(t), 'tidak mau').aksi(); assert.ok(!modalTerbuka(t));
});
test('gerobak jadi kios jadi ruko: butuh uang dan langganan, cicilan telat turun lagi', () => {
  const g = mulai(); g.beliGerobak('kopi', 150); assert.ok(opsi(gerobakku(g), 'jadi kios').kunci); g.s.usaha.langganan = 60; opsi(opsi(gerobakku(g), 'jadi kios').aksi(), 'lunas').aksi(); const u = g.s.usaha; assert.equal(u.tingkat, 2); assert.equal(nilaiJual(u), 300);
  opsi(opsi(gerobakku(g), 'jadi ruko').aksi(), 'separuh').aksi(); assert.equal(u.tingkat, 3); assert.equal(u.cicil, 990); assert.equal(nilaiJual(u), 0); assert.ok(kata(gerobakku(g)));
  u.cicilSejak = g.s.hari - TUMBUH.tempo; g.s.usaha.sejak = g.s.hari; g.tamat(); assert.equal(u.tingkat, 2); assert.equal(u.cicil, 0);
});
test('tidak diurus: diperingatkan dua kali, lalu bangkrut; dibuka lagi: selamat', () => {
  for (const t of [1, 2, 3]) { const g = punya(t); g.s.usaha.sejak = 2; const nama = [1, 2].map((n) => { besok(g); assert.equal(g.s.usaha.abai, n); assert.ok(targetTerdekat(g).awas); return g.s.kantor.surat.filter((q) => q.dari === 'tini').length; }); assert.ok(nama[1] > nama[0]); const uang = g.s.uang; besok(g); assert.equal(g.s.usaha.jenis, null); assert.ok(g.s.uang > uang); assert.ok(modalTerbuka(g) || g.s.hari === g.s.usaha.bangkrut); assert.ok(kata(misiModal(g))); }
  const h = punya(1); h.s.usaha.sejak = 2; besok(h); besok(h); h.titipGerobak(1); besok(h); assert.equal(h.s.usaha.abai, 0); assert.equal(h.s.usaha.jenis, 'kopi');
});
test('hari yang dilewati: yang diurus jalan terus, yang ditinggal tidak bertambah parah', () => {
  const g = punya(2); g.titipGerobak(1); besok(g); const b = g.s.usaha.bahan, l = g.s.usaha.langganan; g.melompat = true; for (let i = 0; i < 4; i++) { urusUsaha(g); besok(g); } assert.equal(g.s.usaha.bahan, b); assert.ok(g.s.usaha.langganan > l); assert.equal(Object.keys(g.s.usaha.buku).length, 5);
  const h = punya(1); h.s.usaha.sejak = 2; besok(h); h.melompat = true; for (let i = 0; i < 6; i++) { urusUsaha(h); besok(h); } assert.equal(h.s.usaha.abai, 1); assert.equal(h.s.usaha.jenis, 'kopi');
});
test('pegawai tetap membuka sendiri sampai bahannya habis', () => {
  const g = punya(2); g.s.usaha.sejak = 3; opsi(opsi(gerobakku(g), 'Angkat pegawai').aksi(), 'Wawan').aksi(); assert.equal(g.s.usaha.buka, 'titip'); for (let i = 0; i < 4; i++) besok(g); assert.equal(g.s.usaha.bahan, 0); assert.equal(g.s.usaha.buka, false); assert.match(targetTerdekat(g).ket, /bahan habis/); g.s.usaha.ganggu = Object.fromEntries(GANGGU.map((q) => [q.id, [0, 1]])); const n = gerobakku(g); assert.ok(opsi(n, 'Jualan sendiri').kunci); opsi(n, 'Belanja bahan').aksi(); besok(g); assert.equal(g.s.usaha.buka, 'titip');
});
test('gangguan: sekali saja, berurutan, dan semua cabangnya punya akibat', () => {
  for (const nama of [0, 9]) for (const izin of [null, 'ada']) for (const dulu of ['murah', 'rasa', 'kabar']) for (const q of GANGGU) telusur(() => { const g = punya(3, 9); g.s.usaha.sejak = 5; g.s.nama = nama; g.s.usaha.izin = izin; if (q.id === 'saing2') g.s.usaha.ganggu.saing = [dulu, 6]; return { g, node: q.node(g, g.s.usaha) }; }, (g) => assert.ok(g.s.usaha.ganggu[q.id]));
  const g = punya(3, 9); g.s.usaha.sejak = 5; const urut = []; for (let i = 0; i < 6; i++) { const q = gangguanKini(g); if (q) { urut.push(q.id); let n = gerobakku(g); n.pilihan[0].aksi(); assert.equal(gangguanKini(g), null); } g.titipGerobak(1); besok(g); g.s.usaha.bahan = 4; } assert.deepEqual(urut, ['jatah', 'tertib', 'saing', 'saing2']);
});
test('target terdekat: uang dulu, lalu langganan, lalu ajakan datang', () => {
  const g = mulai(); assert.equal(targetTerdekat(g), null); g.beliGerobak('es', 150); g.s.uang = 480; assert.equal(targetTerdekat(g).ket, 'kurang Rp120 ribu'); g.s.uang = 700; assert.match(targetTerdekat(g).ket, /langganan/); g.s.usaha.langganan = 40; assert.match(targetTerdekat(g).ket, /sudah bisa/);
});
test('simpanan lama: gerobak yang sudah ada tetap jalan', () => { const g = new Hari({ uang: 50, hari: 9, usaha: { jenis: 'kopi', tempat: 'halte', izin: null, harga: 'tetap', bon: [], buku: {}, buka: false, upah: 1, kabar: null } }); assert.ok(kata(gerobakku(g))); assert.equal(nilaiJual(g.s.usaha), 175); assert.equal(TINGKAT[g.s.usaha.tingkat].nama, 'Gerobak'); });
test('angka: gerobak hari ketiga sampai kios sekitar hari 10, dan ruko sesudahnya', () => {
  const MAIN = [3, 7, 10, 13, 16, 19, 21, 24, 25, 28, 30, 31], DASAR = { 3: 335, 7: 430, 10: 425, 13: 675, 16: 730, 19: 1250, 21: 1075, 24: 1188, 25: 898, 28: 1108, 30: 1253, 31: 1363 }, kios = [], ruko = [], tambah = []; let r = 5;
  for (let k = 0; k < 200; k++) {
    const g = mulai(3); g.acak = () => (r = (r * 16807) % 2147483647) / 2147483647; let usaha = 0, hk = 99, hr = 99; g.beliGerobak('kopi', 150); usaha = -150;
    for (let h = 3; h <= 31; h++) { const main = MAIN.includes(h), u = g.s.usaha; if (main) { g.s.uang = 5000; const punya = DASAR[h] + usaha; const T = TINGKAT[u.tingkat + 1]; if (T && !u.cicil && u.langganan >= T.langganan && punya >= (T.muka ?? T.harga) + 100) { const a = g.s.uang; u.tingkat++; usaha -= T.muka ?? T.harga; Object.assign(u, { bahan: 4, sejak: h, cicil: T.muka ? 990 : 0, cicilSejak: h }); if (u.tingkat === 2) hk = h; else hr = h; g.s.uang = a; } if (u.tingkat > 1 && u.bahan < 2) { usaha -= TINGKAT[u.tingkat].bahan; u.bahan += 4; } }
      g.melompat = !main; const a = (g.s.uang = 5000); if (main) g.titipGerobak(1); else urusUsaha(g); const n0 = u.buku[h] ?? 0; g.s.catatan.length = 0; g.tamat(); usaha += g.s.catatan.filter(([, k2]) => /Hasil usaha|Rugi gerobak|Upah penjaga|Tabung/.test(k2)).reduce((x, [, , n]) => x + n, 0); if (h < 31) { g.s.sewa.status = 'lunas'; g.s.utang = []; g.s.sehat = 8; g.besok(); } }
    kios.push(hk); ruko.push(hr); tambah.push(usaha); assert.ok(g.s.usaha.jenis);
  }
  const m = (l, p = .5) => l.sort((a, b) => a - b)[Math.floor(l.length * p)]; console.log('kios', m(kios, .1), m(kios), m(kios, .9), 'ruko', m(ruko, .1), m(ruko), m(ruko, .9), 'tambahan akhir', m(tambah, .1), m(tambah), m(tambah, .9));
  assert.ok(m(kios) >= 7 && m(kios) <= 13); assert.ok(m(ruko) >= 16 && m(ruko) <= 25);
});
