import assert from 'node:assert/strict';
import test from 'node:test';
globalThis.document ??= { querySelector: () => null, baseURI: 'http://localhost/' };
const { Hari } = await import('../src/state.js'), { ENDING, ceritaHari, penutup } = { ...await import('../src/babak.js'), ...await import('../src/data.js') }, { titikCerita } = await import('../src/cerita.js'), D = await import('../src/gelap-data.js'), L = await import('../src/gelap.js'), { ORANG } = await import('../src/data.js'), { targetTerdekat } = await import('../src/usaha-tumbuh.js'), { giliranIbu, malamIbu } = await import('../src/pesan-suara.js');
const { GELAP: G } = D;
/** Hari h jam j. r: hasil acak yang tetap. */
const di = (h = 3, j = 12, r = .5) => { const g = new Hari(); g.s.hari = h; g.s.menit = j * 60; g.s.sewa.status = 'lunas'; g.s.uang = 5000; g.acak = () => r; g.s.gelap.undang = 3; return g; };
const titik = (g, id) => titikCerita(g).find((t) => t.id === id), pilih = (n, awal) => { const o = n.pilihan.filter(Boolean).find((q) => q.t.startsWith(awal)); assert.ok(o, `${awal}: ${n.pilihan.filter(Boolean).map((q) => q.t).join(' | ')}`); assert.ok(!o.kunci, `${awal}: ${o.kunci}`); return o.aksi(); };
const buka = (g, id) => { const t = titik(g, id); assert.ok(t, `${id} tidak ada: ${titikCerita(g).map((q) => q.id)}`); return t.node(g); };
const besok = (g, h = g.s.hari + 1) => { L.gelapMalam(g); g.s.hari = h; g.s.menit = 720; };
const gabung = (g) => { pilih(buka(g, 'gelap'), 'Terima'); return g; };
const tagih = (g, cara = 'Minta') => { g.s.gelap.tagih.hari = [0, 0]; pilih(buka(g, 'gelap'), 'Tagih'); g.acak = () => .1; pilih(buka(g, 'gelap-tagih'), cara); g.acak = () => .5; };
const percaya = () => { const g = gabung(di()); for (let i = 0; i < 2; i++) tagih(g); buka(g, 'gelap'); for (let i = 0; i < 3; i++) tagih(g); const n = pilih(pilih(buka(g, 'gelap'), 'Minta kerjaan'), 'Bawa'); n.selesai(); assert.equal(g.s.gelap.siap, 'setoran'); g.s.gelap.siap = null; L.setoranSampai(g); return g; };
const penguasa = (h = 13) => { const g = percaya(); g.s.hari = h; pilih(buka(g, 'gelap-anak'), 'Ajak, bagiannya besar'); pilih(buka(g, 'gelap'), 'Rebut pasar'); pilih(buka(g, 'gelap-rebut'), 'Mulai').selesai(); assert.equal(g.s.gelap.siap, 'rebut:pasar'); g.s.gelap.siap = null; L.wilayahMenang(g, 'pasar'); return g; };

test('semuanya dibuka satu per satu, tidak ada yang langsung tersedia', () => {
  const g = di(); assert.deepEqual(titikCerita(g).filter((t) => t.id.startsWith('gelap')).map((t) => t.id), ['gelap']); assert.deepEqual([L.anakMaks(g), g.s.gelap.senjata.length, L.kaliPukul(g)], [0, 0, 1]);
  gabung(g); assert.ok(!L.punyaSenjata(g, 'balok')); assert.ok(!buka(g, 'gelap').pilihan.some((o) => /lebih besar|Rebut/.test(o.t))); tagih(g); tagih(g); assert.equal(buka(g, 'gelap').adegan, 'kisah-gelap-balok'); assert.ok(L.punyaSenjata(g, 'balok')); assert.ok(!L.punyaSenjata(g, 'celurit'));
  g.s.menit = 20 * 60; assert.ok(!titik(g, 'gelap-pasar')); assert.ok(!titik(g, 'gelap-anak')); g.s.menit = 720; assert.ok(buka(g, 'gelap').pilihan.find((o) => o.t.startsWith('Minta kerjaan')).kunci);
  const p = percaya(); assert.ok(L.punyaSenjata(p, 'celurit')); assert.equal(L.anakMaks(p), 1); p.s.menit = 20 * 60; assert.ok(titik(p, 'gelap-pasar')); assert.ok(!titik(p, 'gelap-dalam')); p.s.menit = 720; assert.ok(buka(p, 'gelap').pilihan.find((o) => o.t.startsWith('Rebut pasar')).kunci);
  const w = penguasa(); assert.equal(L.anakMaks(w), 3); assert.ok(titik(w, 'gelap-dalam')); assert.equal(w.s.gelap.pistol, null);
});
test('yang tidak punya uang tetap bisa selesai: penagihan yang gagal bisa diulang', () => {
  const g = gabung(di()); g.acak = () => .99; for (let i = 0; i < 12; i++) { g.s.gelap.tagih.hari = [0, 0]; pilih(buka(g, 'gelap'), 'Tagih'); pilih(buka(g, 'gelap-tagih'), 'Beri dia waktu'); if (g.s.gelap.tahap === 1 && g.s.gelap.tagih.n) break; } assert.equal(L.targetGelap(g).ket, 'tagih 2 orang lagi'); assert.ok(buka(g, 'gelap').pilihan.some((o) => o.t.startsWith('Tagih')));
});
test('tiap orang yang ditagih punya akibatnya, dan paling banyak dua sehari', () => {
  const g = gabung(di()); g.acak = () => .1; for (let i = 0; i < 2; i++) { pilih(buka(g, 'gelap'), 'Tagih'); const n = pilih(buka(g, 'gelap-tagih'), 'Minta'); assert.ok(n.baris.some(([, t]) => t === D.PENGUTANG[i].akibat)); } buka(g, 'gelap'); assert.ok(buka(g, 'gelap').pilihan.find((o) => o.t.startsWith('Tagih')).kunci); assert.equal(g.s.gelap.tagih.n, 2);
});
test('senjata harus dibawa supaya berguna, dan yang dibawa bisa disita', () => {
  const g = percaya(); assert.equal(L.kaliPukul(g), G.senjata.celurit.kali); L.bawaSenjata(g, null); assert.equal(L.kaliPukul(g), 1); assert.equal(L.gertak(g), null); L.bawaSenjata(g, 'celurit'); g.acak = () => 0; const uang = g.s.uang; L.gelapMalam(g); assert.ok(!L.punyaSenjata(g, 'celurit')); assert.ok(g.s.uang < uang); assert.equal(g.s.gelap.bawa, null);
});
test('warga makin jauh di tiap jenjang, dan membela yang tidak ikut', () => {
  const g = percaya(); g.s.nama = 9; for (let i = 0; i < 9; i++) L.gelapMalam(g); assert.equal(g.s.nama, G.nama[2]); assert.ok(L.sapaDingin(g, 'tini')); assert.equal(L.sapaDingin(g, 'ucup'), null); const b = di(); b.s.nama = 9; assert.ok(L.dibelaWarga(b)); assert.equal(L.sapaDingin(b, 'tini'), null); assert.ok(!L.dibelaWarga(g));
});
test('berhenti makin mahal, dan membuka lagi jalan warga', () => {
  const a = gabung(di()); const uang = a.s.uang; pilih(pilih(buka(a, 'gelap'), 'Saya mau berhenti'), 'Berhenti sekarang'); assert.equal(a.s.uang, uang); assert.equal(a.s.gelap.tahap, 0); assert.ok(!titik(a, 'gelap'));
  const b = penguasa(); b.s.uang = 4000; assert.ok(L.orangRompal(b)); pilih(pilih(buka(b, 'gelap'), 'Saya mau berhenti'), 'Bayar'); assert.equal(b.s.uang, 2400); assert.ok(!L.orangRompal(b)); assert.deepEqual([b.s.gelap.anak.length, L.jumlahWilayah(b)], [0, 0]);
});
test('bagian kecil membuat anak buah pergi membawa uang, bagian besar tidak', () => {
  for (const [b, sisa] of [[0, 0], [2, 1]]) { const g = percaya(); g.s.gelap.anak = [{ nama: 'Jabrik', tugas: 'tagih', bagian: b, kesal: 0 }]; g.acak = () => .3; for (let i = 0; i < 5; i++) L.gelapMalam(g); assert.equal(g.s.gelap.anak.length, sisa, b); }
});
test('pengkhianat muncul sesudah punya dua orang, dan salah tuduh merugikan', () => {
  const g = penguasa(); g.s.gelap.anak = [{ nama: 'Jabrik', tugas: 'tagih', bagian: 2, kesal: 0 }, { nama: 'Ompong', tugas: 'jaga', bagian: 0, kesal: 0 }]; g.acak = () => .9; besok(g); besok(g); besok(g); assert.equal(g.s.gelap.khianat.nama, 'Ompong'); const n = buka(g, 'gelap-khianat'); assert.ok(n.baris.some(([, t]) => t.startsWith('Ompong') && t.includes(D.CIRI.khianat)));
  pilih(n, 'Tuduh Jabrik'); assert.deepEqual(g.s.gelap.anak.map((a) => a.nama), ['Ompong']); assert.ok(g.s.gelap.khianat.nama); pilih(buka(g, 'gelap-khianat'), 'Tuduh Ompong'); assert.equal(g.s.gelap.khianat.selesai, 'benar');
});
test('undangan ke lantai atas datang sesudah jadi penguasa, dan nama pemiliknya tetap rahasia', () => {
  const g = penguasa(19); besok(g); besok(g, 21); assert.ok(g.s.gelap.atas); g.s.menit = 20 * 60; const n = buka(g, 'gelap-atas'), teks = JSON.stringify([n, D]); assert.ok(!/Berkah/.test(teks)); pilih(n, 'Terima'); assert.equal(g.s.gelap.atas.pilih, 'jual'); assert.ok(!titik(g, 'gelap-atas')); assert.ok(!/Berkah/.test(JSON.stringify(D.PESAN_GELAP)));
});
test('Sari hilang hanya sesudah ada peringatan, dan pulang kalau semuanya dilepas', () => {
  const g = penguasa(16); g.acak = () => .9; besok(g); besok(g); assert.equal(g.s.gelap.sari.tahap, 'ancam'); while (g.s.hari < 21) besok(g); assert.equal(g.s.gelap.sari.tahap, 'hilang'); assert.ok(targetTerdekat(g).awas); pilih(buka(g, 'gelap-sari'), 'Serahkan'); assert.equal(g.s.gelap.sari.tahap, 'pulang'); assert.equal(g.s.gelap.tahap, 0); while (g.s.hari < 31) besok(g); assert.equal(g.s.gelap.ibu, null);
  const h = penguasa(16); besok(h); besok(h); L.wilayahMenang(h, 'halte'); pilih(buka(h, 'gelap'), 'Buang'); pilih(pilih(buka(h, 'gelap'), 'Saya mau berhenti'), 'Bayar'); assert.equal(h.s.gelap.sari.tahap, 'aman'); while (h.s.hari < 31) besok(h); assert.equal(h.s.gelap.sari.tahap, 'aman');
});
const kehilangan = () => { const g = penguasa(16); g.acak = () => .9; while (g.s.gelap.sari?.tahap !== 'hilang') besok(g); pilih(buka(g, 'gelap-sari'), 'Saya tidak bisa diancam'); assert.equal(g.s.gelap.sari.tahap, 'lenyap'); while (g.s.gelap.ibu?.tahap !== 'sakit') besok(g); return g; };
test('Ibu selamat kalau pemain pulang dan berhenti', () => {
  const g = kehilangan(); pilih(pilih(buka(g, 'gelap-ibu'), 'Naik bus'), 'Itu saya'); assert.equal(g.s.gelap.ibu.tahap, 'selamat'); assert.equal(g.s.gelap.tahap, 0); while (g.s.hari < 31) besok(g); assert.equal(g.s.gelap.ibu.tahap, 'selamat');
  const b = kehilangan(); pilih(pilih(buka(b, 'gelap-ibu'), 'Naik bus'), 'Bukan, Bu'); while (b.s.hari < 31) besok(b); assert.ok(L.ibuTiada(b.s));
});
test('yang tidak pulang kehilangan Ibu, dan sesudahnya tidak ada pesan baru dari Ibu', () => {
  const g = kehilangan(); g.s.sewa.status = 'lunas'; pilih(buka(g, 'gelap-ibu'), 'Kirim'); while (!L.ibuTiada(g.s)) besok(g); assert.ok(g.s.hari <= 31); const surat = g.s.kantor.surat.at(-1); assert.ok(g.s.kantor.surat.some((m) => m.dari === 'tetangga' && /tidak ada/.test(m.teks))); void surat;
  g.s.kantor.surat = []; g.s.pesan = []; g.s.hari = 28; g.s.menit = 60; g.lewat(1300); assert.ok(!g.s.pesan.some((m) => m.id.startsWith('ibu') || m.id.startsWith('suara')), JSON.stringify(g.s.pesan)); g.s.pesan = [{ id: 'suara_19', hari: 19 }]; assert.ok(giliranIbu(g)); const n = malamIbu(g); assert.ok(!n.adegan); assert.ok(pilih(n, 'Putar').baris.some(([siapa]) => siapa === 'ibu'));
  g.s.menit = 720; const m = pilih(buka(g, 'gelap-ibu'), 'Naik bus'); assert.equal(m.adegan, 'kisah-gelap-pusara'); g.s.ending = 'tangan'; assert.ok(!/Ibu menelepon/.test(penutup(g)[1]));
});
test('keluarga aman di jalan baik', () => { const g = di(); for (let h = 3; h < 31; h++) besok(g); assert.deepEqual([g.s.gelap.sari, g.s.gelap.ibu, g.s.gelap.tahap], [null, null, 0]); });
test('malam ke-31: penguasa bisa merebut kursi kalau anak buahnya setia', () => {
  for (const [kesal, ending] of [[0, 'penguasa'], [2, null]]) { const g = penguasa(30); g.s.hari = 31; g.s.menit = 20 * 60; g.s.gelap.wilayah = { pasar: 13, halte: 14 }; g.s.gelap.anak = [{ nama: 'Jabrik', bagian: 2, kesal, tugas: 'jaga' }]; const n = ceritaHari(g).find((k) => k.id === 'penagihan').node(g); assert.ok(n.pilihan.filter(Boolean).find((o) => o.t.startsWith('Bongkar')).kunci); pilih(n, 'Rebut kursi'); if (ending) assert.equal(g.s.ending, ending); else assert.notEqual(g.s.ending, 'penguasa'); } assert.ok(ENDING.penguasa);
});
test('simpanan lama mendapat keadaan baru, dan misi yang terputus tidak dimulai sendiri', () => {
  const lama = JSON.parse(JSON.stringify(new Hari().s)); delete lama.gelap; const g = new Hari(lama); assert.equal(g.s.gelap.tahap, 0); assert.equal(g.s.gelap.tagih.n, 0); g.s.gelap.siap = 'setoran'; assert.equal(new Hari(JSON.parse(JSON.stringify(g.s))).s.gelap.siap, null);
});
test('semua pembicara punya nama, dan semua yang ditagih orang dewasa di luar gang', () => { for (const id of ['utang', 'anakbuah', 'asing', 'jas', 'ketua', 'dalam', 'sari', 'tetangga']) assert.ok(ORANG[id], id); for (const p of D.PENGUTANG) { assert.match(p.rupa, /^[lp]\d$/); assert.ok(Math.hypot(p.di[0], p.di[1]) > 25); } });
const { BEBAN, akhirBeban, bebanMalam, ibuSembuh } = await import('../src/beban.js');
const beban = (uang = 5000, h = 20) => { const g = di(h); g.s.uang = uang; bebanMalam(g); g.s.hari++; return g; };
test('Ibu masuk rumah sakit cuma di jalan baik, tagihannya bertambah, dan melunasinya menyembuhkan Ibu', () => {
  const g = beban(), awal = g.s.beban.sisa; assert.equal(awal, BEBAN.awal.belum); pilih(buka(g, 'beban'), 'Bayar sekolahnya'); bebanMalam(g); assert.equal(g.s.beban.sisa, awal + BEBAN.malam); assert.ok(targetTerdekat(g).ket.includes('tiap malam')); pilih(buka(g, 'beban'), 'Lunasi'); assert.ok(ibuSembuh(g.s)); assert.ok(!titik(g, 'beban')); assert.ok(akhirBeban(g).some(([a, t]) => a === 'sari' && /naik kelas/.test(t)));
  const p = penguasa(20); bebanMalam(p); assert.equal(p.s.beban, null); const k = di(20); k.s.cerita.q = { kampung: 'penuh' }; bebanMalam(k); assert.ok(k.s.beban.sisa < awal);
});
test('yang tidak punya uang tetap ditolong warga, dan Ibu tidak pernah meninggal di jalan baik', () => {
  for (const nama of [0, 9]) { const g = beban(0); g.s.nama = nama; for (let h = 21; h < 28; h++) { bebanMalam(g); g.s.hari++; } g.s.menit = 720; const n = buka(g, 'beban'); assert.equal(n.adegan, 'kisah-beban-warga'); assert.ok(ibuSembuh(g.s)); assert.equal(g.s.utang.some((u) => u[0] === 'Cicilan rumah sakit') || nama > 0, true); assert.ok(!L.ibuTiada(g.s)); }
  const d = beban(0); while (d.s.hari < 31) { bebanMalam(d); d.s.hari++; } assert.ok(ibuSembuh(d.s));
});
test('tawaran Bang Rompal melunasi tagihannya dan membawa pemain ke jalan gelap', () => {
  const g = beban(100); g.s.hari = 24; g.s.menit = 720; pilih(buka(g, 'beban-tawaran'), 'Iya'); assert.deepEqual([g.s.beban.sisa, g.s.beban.tahap, g.s.gelap.tahap], [0, 'gelap', 1]); assert.equal(akhirBeban(g), null); const h = beban(100); h.s.hari = 24; h.s.menit = 720; pilih(buka(h, 'beban-tawaran'), 'Tidak'); assert.equal(h.s.gelap.tahap, 0); assert.ok(!titik(h, 'beban-tawaran'));
});

// ---- temuan waktu memainkan musim sampai tamat ----
test('dicari hansip tidak mengunci jalan gelap: bisa disuap, dan hansip lupa sendiri sesudah beberapa tanggal', () => {
  const g = new Hari(); Object.assign(g.s, { hari: 10, menit: 720, uang: 500 }); g.s.sewa.status = 'lunas'; g.s.gelap.tahap = 1; g.naikDicari(3);
  const n = L.titikGelap(g).find((t) => t.id === 'gelap').node(g), suap = n.pilihan.find((p) => /menyuap hansip/.test(p.t)); assert.ok(suap && !suap.kunci); suap.aksi(); assert.equal(g.s.lirik.n, 0); assert.equal(g.s.uang, 350);
  g.naikDicari(3); const catat = []; for (let i = 0; i < 4; i++) { g.tamat(); g.besok(); g.s.sehat = 8; catat.push(g.s.lirik.n); } assert.deepEqual(catat, [3, 3, 3, 0]);
});
test('uang rumah sakit dari Bang Rompal harus dibalas kalau berhenti', () => {
  const g = new Hari(); Object.assign(g.s, { hari: 24, menit: 720, uang: 100 }); g.s.gelap.tahap = 1; g.s.beban = { tahap: 'gelap', tawar: 'terima', total: 1300, sisa: 0 };
  const henti = L.titikGelap(g).find((t) => t.id === 'gelap').node(g).pilihan.find((p) => /berhenti/.test(p.t)).aksi(), l = henti.pilihan; assert.equal(l[0].harga, 1300);
  l[1].aksi(); assert.equal(g.s.gelap.tahap, 0); assert.ok(g.s.utang.some(([k, v]) => /rumah sakit/.test(k) && v === 1300)); assert.ok(g.s.gelap.keluar.buru > 0);
});
test('jenjang naik satu per satu: hari pertama dipercaya belum boleh merebut wilayah, dan cuma satu wilayah sehari', () => {
  const g = new Hari(); Object.assign(g.s, { hari: 13, menit: 720 }); Object.assign(g.s.gelap, { tahap: 2, anak: [{ nama: 'Jabrik', tugas: 'tagih', bagian: 1, kesal: 0 }] }); g.s.gelap.capai.percaya = 13;
  const rebut = () => L.titikGelap(g).find((t) => t.id === 'gelap').node(g).pilihan.filter((p) => /^Rebut/.test(p.t)); assert.match(rebut()[0].kunci, /dipercaya/);
  g.s.gelap.capai.percaya = 10; assert.ok(!rebut()[0].kunci); g.s.gelap.wilayah.pasar = 13; assert.ok(rebut().every((p) => /satu tempat/.test(p.kunci)));
});
