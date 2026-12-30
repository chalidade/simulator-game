import assert from 'node:assert/strict';
import test from 'node:test';
globalThis.document ??= { querySelector: () => null, baseURI: 'http://localhost/' };
const { Hari } = await import('../src/state.js'), { DIALOG, ORANG } = await import('../src/data.js'), J = await import('../src/jenjang.js'), { KENDARAAN, tokoKendaraan } = await import('../src/milik.js'), { titikCerita } = await import('../src/cerita.js'), { TEMPAT, jalanDi, lokasi } = await import('../src/peta.js'), { sisaBersih } = await import('../src/babak.js'), { lowonganHari, lowongan } = await import('../src/kantor.js');
const { KARIER, LANGGANAN, JENJANG } = J;

/** Antar satu pesanan sampai selesai. bintang: goyangan mengurangi bintangnya. */
function antar(g, jenis = 'ojek', goyang = 0) { g.s.ojek = { jenis, i: 0, tahap: 'tawar', goyang: 0, ...J.langgananBerikut(g, jenis) }; const p = g.pesananOjek(); g.terimaOjek(); g.jemput(); g.s.ojek.goyang = goyang; return { p, node: DIALOG.sampai(g) }; }
const andalan = () => { const g = new Hari(); g.s.hari = 8; g.s.menit = 600; while (!g.s.karier.capai.andalan) antar(g); return g; };
const sampaiTawaran = () => { const g = andalan(); for (let i = 0; i < 3; i++) antar(g, 'taksi'); g.s.menit = 600; return g; };
const pilih = (n, awal) => n.pilihan.find((o) => o && o.t.startsWith(awal));
const terima = (g, tawaran, jawab) => pilih(pilih(titikCerita(g).find((t) => t.id === 'karier').node(g), tawaran).aksi(g), jawab).aksi(g);

test('jadi Driver Andalan sesudah cukup pesanan dan bintang, lalu ongkosnya naik', () => {
  const g = new Hari(); g.s.menit = 600; const awal = g.tarifOjek({ jenis: 'penumpang', dari: 'halte', ke: 'layanan' }); let n = 0, akhir; const kabar = []; g.addEventListener('jenjang', (e) => kabar.push(e.nama));
  while (!g.s.karier.capai.andalan) { akhir = antar(g).node; n++; assert.ok(n <= KARIER.order); }
  assert.equal(n, KARIER.order); assert.equal(akhir.sesudah, 'kisah-karier-andalan'); assert.ok(akhir.baris.length > akhir.sesudahBaris); assert.deepEqual(kabar, ['Driver Andalan']);
  assert.equal(g.tarifOjek({ jenis: 'penumpang', dari: 'halte', ke: 'layanan' }), Math.round(awal * 1.2));
});
test('bintang jelek menahan kenaikan, dan bisa mencabut tandanya', () => {
  const g = new Hari(); g.s.menit = 600; for (let i = 0; i < 12; i++) antar(g, 'ojek', 2); assert.ok(!g.s.karier.capai.andalan);
  const h = andalan(); for (let i = 0; i < 4; i++) { h.s.ojek = { jenis: 'ojek', i: 0, tahap: 'antar', goyang: 0, mulai: 0, batas: 99 }; h.batalOjek(); } antar(h, 'ojek'); assert.equal(h.s.karier.aktif, false); assert.equal(J.kaliTarif(h), 1); for (let i = 0; i < 10; i++) antar(h); assert.equal(h.s.karier.aktif, true);
});
test('pelanggan tetap datang paling banyak dua kali sehari, dan ceritanya berurutan', () => {
  const g = andalan(), l = [antar(g), antar(g), antar(g)].map((q) => LANGGANAN.ojek.indexOf(q.p)); assert.deepEqual(l, [0, 1, -1]); g.s.hari++; assert.equal(LANGGANAN.ojek.indexOf(antar(g).p), 2);
  for (const p of Object.values(LANGGANAN).flat()) { assert.ok(TEMPAT[p.dari] || lokasi(p.dari)); assert.ok(lokasi(p.ke)); assert.ok(['sinta', 'wati', 'slamet', 'raka'].includes(p.siapa)); }
  antar(g, 'taksi'); const sisa = []; for (let i = 0; i < 6; i++) { g.s.hari++; sisa.push(antar(g).p); } assert.ok(!sisa.some((p) => p.sinta), 'cerita antre Mbak Sinta tidak diulang sesudah izinnya keluar');
});
test('motor pertama diputar adegannya sekali, dan simpanan lama tidak kehilangan apa-apa', () => {
  const g = new Hari(); g.s.menit = 600; g.s.uang = 9000; const m = KENDARAAN.motor[0], n = pilih(tokoKendaraan(g, 'motor'), m.nama).aksi(g).pilihan[0].aksi(g); assert.equal(n.sesudah, 'kisah-karier-motor'); assert.equal(J.punyaSendiri(g), null);
  const simpan = JSON.parse(JSON.stringify(g.s)); delete simpan.karier; const lama = new Hari(simpan); assert.equal(lama.s.karier.order, 0); assert.ok(lama.s.karier.capai.motor); assert.equal(J.punyaSendiri(lama), null); lama.besok(); assert.ok(lama.s.karier.capai.motor);
});
test('mobil pertama, lalu tawaran Mbak Sinta di tempat yang bisa didatangi', () => {
  const g = andalan(); assert.equal(antar(g, 'taksi').node.sesudah, 'kisah-karier-mobil'); antar(g, 'taksi'); assert.ok(!titikCerita(g).some((t) => t.id === 'karier')); assert.match(antar(g, 'taksi').node.baris.at(-1)[1], /halte/); g.s.menit = 600; const t = titikCerita(g).find((q) => q.id === 'karier'); assert.equal(t.siapa, 'sinta'); assert.deepEqual(J.targetKarier(new Hari(g.s)).nama, 'Punya motor sendiri');
  const n = t.node(g); pilih(n, 'Belum').aksi(g); assert.ok(titikCerita(g).some((q) => q.id === 'karier'), 'tawarannya masih ada');
});
test('kerja di kantor Mbak Sinta memakai aturan kantor yang ada', () => {
  const g = sampaiTawaran(); terima(g, 'Kerja', 'Terima'); assert.equal(g.s.kantor.kerja.id, 'antar'); assert.ok(lowongan('antar')); assert.ok(!lowonganHari(g.s).some((l) => l.id === 'antar')); assert.ok(![0, 6].includes(g.s.kantor.kerja.mulai % 7)); assert.ok(!titikCerita(g).some((t) => t.id === 'karier')); for (let i = 0; i < 12; i++) { g.tamat(); if (g.s.ending) break; g.besok(); } assert.equal(g.s.kantor.kerja, null, 'bolos terus: dipecat');
});
test('modal usaha dicicil dari hasil, tidak dihitung kekayaan, dan jadi utang kalau tidak dipakai', () => {
  const g = sampaiTawaran(), b = sisaBersih(g), u = g.s.uang; terima(g, 'Pinjam modal', 'Ambil'); assert.equal(g.s.uang, u + 800); assert.equal(sisaBersih(g), b); g.s.usaha.jenis = 'x'; g.hasilUsaha(100); assert.equal(g.s.uang, u + 880); g.hasilUsaha(5000); assert.ok(g.s.karier.modal.lunas); assert.equal(g.s.uang, u + 880 + 5000 - 980);
  const h = sampaiTawaran(); terima(h, 'Pinjam modal', 'Ambil'); for (let i = 0; i < 5; i++) { h.tamat(); h.besok(); } assert.ok(h.s.utang.some(([k]) => k === 'Modal Mbak Sinta')); assert.equal(J.sisaModal(h), 0);
});
/** Setoran bersih selama n malam, dirata-rata dari beberapa kali main. */
function malam(i, n) { let uang = 0, ada = 0; for (let k = 0; k < 60; k++) { const g = sampaiTawaran(); terima(g, 'Sewakan', `Ambil. Setoran ${['ringan', 'biasa', 'berat'][i]}`); for (let d = 0; d < n; d++) { g.s.hari++; J.armadaMalam(g); } uang += g.s.karier.armada.hasil; ada += J.driverAda(g.s).length; } return [uang / 60, ada / 60]; }
test('setoran berat untung di awal, tapi drivernya pergi dan akhirnya kalah', () => {
  const awal = [0, 1, 2].map((i) => malam(i, 3)[0]), akhir = [0, 1, 2].map((i) => malam(i, 16)); assert.ok(awal[2] > awal[0], `${awal}`); assert.ok(akhir[2][0] < akhir[1][0], `${akhir}`); assert.ok(akhir[2][1] < 1 && akhir[0][1] > 2.5, `${akhir}`);
});
test('Raka minta keringanan, dan jawabannya terasa', () => {
  const buat = () => { const g = sampaiTawaran(); terima(g, 'Sewakan', 'Ambil. Setoran biasa'); g.s.hari += 2; g.s.menit = 600; return [g, titikCerita(g).find((t) => t.id === 'karier')]; };
  const [g, t] = buat(); assert.equal(t.siapa, 'raka'); assert.ok(!jalanDi(...t.di), 'tidak di tengah jalan'); const nama = g.s.nama; assert.equal(pilih(t.node(g), 'Malam ini').aksi(g).sesudah, 'kisah-karier-bebas'); assert.equal(g.s.nama, nama + 1); assert.ok(g.s.karier.armada.driver[0].setia); assert.ok(!titikCerita(g).some((q) => q.id === 'karier'));
  const [h, u] = buat(); pilih(u.node(h), 'Setoran tetap').aksi(h); assert.ok(h.s.karier.armada.driver[0].marah); assert.ok(J.urusArmada(h).aksi().pilihan.length >= 3); assert.equal(J.urusArmada(new Hari()), false);
});
test('jenjangnya lengkap, dan semua yang bicara punya nama', () => {
  assert.equal(JENJANG.length, 5); assert.equal(J.targetKarier(new Hari()).nama, 'Narik motor sewaan'); for (const p of Object.values(LANGGANAN).flat()) for (const [siapa] of [...p.naik, ...p.turun]) assert.ok(ORANG[siapa]);
});
