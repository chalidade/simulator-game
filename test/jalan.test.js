import { dimainkan } from '../src/hari-main.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ADEGAN, ATUR, DIALOG, ORANG } from '../src/data.js';
import { QUEST, buktiku } from '../src/babak.js';
import { ingatCerita, pagi, titikCerita } from '../src/cerita.js';
import { JALAN, QUEST_JALAN, arahan, jalan } from '../src/jalan.js';
import { KEJADIAN_JALAN } from '../src/kejadian-jalan.js';
import { dialogKejadian } from '../src/kejadian.js';
import { TEMPAT } from '../src/peta.js';
import { yangHilang } from '../src/tidur.js';
import { Hari } from '../src/state.js';

const hari = (h, peluang = .99) => { const g = new Hari(); g.acak = () => peluang; Object.assign(g.s, { hari: h, uang: 500, tenaga: 90, cerita: { surat: 'antre', kerja: 'ojol', upah: 'terima' } }); g.s.tanda.kenalIda = true; g.s.sewa.status = 'lunas'; return g; };
const jam = (g, j) => g.lewat(j * 60 - g.s.menit), opsi = (n, t) => n.pilihan.filter(Boolean).find((p) => p.t.includes(t)), bos = (g, id = 'bos') => titikCerita(g).find((t) => t.id === id);
const periksa = (n) => { for (const [id, t] of n.baris) { assert.ok(ORANG[id], id); assert.ok(t && !/undefined|NaN/.test(t), t); } };

test('tiap hari main mulai hari ke-10 punya cerita, dan yang dilewati paling banyak satu', () => { for (let h = 8; h <= 31; h++) { const n = QUEST.filter((k) => k.hari === h).length; if (dimainkan(h)) assert.ok(n >= 1 && n <= 2, `hari ${h}`); else assert.ok(n <= 1, `hari ${h}`); } });

test('sepuluh hari baru: ada jalan warga, jalan gelap, dan tengah; semua pilihan jalan di dua nasib', () => {
  assert.equal(QUEST_JALAN.length, 10);
  for (const k of QUEST_JALAN) for (const p of [0, .99]) {
    const buat = () => { const g = hari(k.hari, p); jam(g, k.titik.jam[0] + .1); return g; }, g = buat(), n = titikCerita(g).find((t) => t.id === 'babak').node(g); periksa(n); assert.deepEqual(['baik', 'gelap'].filter((j) => n.pilihan.some((o) => o.jalur === j)), ['baik', 'gelap']);
    n.pilihan.forEach((_, i) => {
      const h = buat(), a = k.node(h).pilihan[i], u = h.s.uang, j0 = h.s.jejakKotor, r = a.aksi(h); periksa(r); assert.ok(h.s.cerita.q[k.id], k.id); if (a.jalur) assert.equal(jalan(h)[a.jalur], 1, `${k.id} ${i}`); if (a.jalur === 'gelap') { assert.ok(h.s.jejakKotor > j0); if (p) assert.ok(h.s.uang > u); }
      periksa(pagi(h)); for (const t of ingatCerita(h)) assert.ok(!/undefined/.test(t)); h.tamat(); assert.ok(h.s.tamat);
    });
    const d = buat(); d.tamat(); assert.ok(d.s.cerita.q[k.id], 'diam juga jawaban');
  }
});

test('penghasilan tetap: dibayar mulai besok, hilang kalau hari dilewati, yang gelap bisa kena razia', () => {
  const g = hari(9); g.s.cerita.tetap = { katering: 8, setoran: 8, belanja: 9 }; let u = g.s.uang; g.tamat(); assert.equal(g.s.uang - u, JALAN.katering + JALAN.setoran);
  const b = hari(9); b.s.cerita.tetap = { katering: 8 }; b.s.tanda.bolos = true; u = b.s.uang; b.tamat(); assert.equal(b.s.uang, u);
  const r = hari(9, 0); r.s.cerita.tetap = { setoran: 8 }; u = r.s.uang; r.tamat(); assert.equal(r.s.uang, u - JALAN.razia.setoran[1]); assert.equal(r.s.lirik.n, 3);
});

test('tidur kapan saja: akibatnya disebut, cerita malam tetap datang, hari berganti tanpa uang', () => {
  const g = hari(8); jam(g, 9); const n = opsi(DIALOG.kasur(g), 'lewati hari ini').aksi(); periksa(n); assert.ok(n.baris.some(([, t]) => /dianggap diam/.test(t))); const m = opsi(n, 'Tetap').aksi(); assert.ok(g.jam() >= 19); m.selesai(); assert.ok(g.s.tamat); assert.equal(g.s.cerita.q.tawaran, 'tidak'); assert.equal(g.s.uang, 500); assert.ok(g.besok()); assert.equal(g.s.hari, 9); assert.ok(!g.s.tanda.bolos);
  const t = hari(10); jam(t, 9); assert.ok(opsi(opsi(opsi(DIALOG.kasur(t), 'lewati').aksi(), 'Tetap').aksi(), 'Tolak'), 'Bang Rompal tetap mengetuk');
  const s = hari(14); s.s.sewa = { status: 'jalan', bayar: 0 }; jam(s, 9); assert.ok(yangHilang(s).some((x) => /jatuh tempo/.test(x))); const a = opsi(DIALOG.kasur(s), 'lewati').aksi(); opsi(a, 'Bayar sewa').aksi().selesai(); assert.equal(s.s.sewa.status, 'lunas');
  const k = hari(14); k.s.sewa = { status: 'jalan', bayar: 0 }; jam(k, 9); opsi(opsi(DIALOG.kasur(k), 'lewati').aksi(), 'Tetap').aksi().selesai(); assert.equal(k.s.sewa.status, 'utang');
  const b = new Hari(); assert.ok(opsi(DIALOG.kasur(b), 'lewati').kunci, 'belum bertemu Bu Ida');
});

test('mengalahkan preman: nama baik dan uang naik; bosnya melirik dengan peluang, dan pasti di kemenangan ketiga', () => {
  const g = hari(8), u = g.s.uang, n = g.s.nama; g.lawanPreman('pasar'); assert.ok(g.s.uang >= u + ATUR.preman.hadiah[0]); assert.equal(g.s.nama, n + ATUR.preman.nama); assert.equal(g.s.cerita.bos, undefined);
  g.lawanPreman('terminal'); g.lawanPreman('halte'); assert.equal(g.s.cerita.bos.tahap, 'undang'); const l = hari(3, 0); l.lawanPreman('pasar'); assert.equal(l.s.cerita.bos.tahap, 'undang'); assert.equal(bos(l), undefined, 'baru besok');
  g.s.preman.selesai = { pasar: 'lawan' }; g.s.hari = 14; g.tamat(); g.besok(); assert.deepEqual(g.s.preman.selesai, {}, 'minggu baru, preman baru');
  for (const a of ADEGAN) assert.ok(TEMPAT[a.di] && ORANG[a.korban], a.id);
});

const dilirik = (peluang) => { const g = hari(9, peluang); g.s.cerita.bos = { tahap: 'undang', hari: 8 }; jam(g, 11); return g; };
test('bos preman: menolak berarti dicari, mengalahkan orangnya mengusir dia dan ada sayembara', () => {
  const g = dilirik(.99); periksa(bos(g).node(g)); opsi(bos(g).node(g), 'Tidak, Om').aksi(); assert.equal(g.s.cerita.bos.tahap, 'lawan'); assert.ok(g.s.preman.dendam); assert.equal(bos(g), undefined); g.balasDatang(); g.tamat(); g.besok(); assert.equal(g.s.preman.dendam, 16 * 60, 'mereka datang lagi besoknya');
  const u = g.s.uang; g.balasDatang(); g.lawanPreman(null); assert.ok(g.s.uang >= u + JALAN.bos.sayembara); assert.equal(g.s.cerita.bos.hasil, 'menang');
});
test('bos preman: satu tas, tiga tujuan', () => {
  const sampai = (peluang, mau = 'Terima') => { const g = dilirik(peluang); opsi(bos(g).node(g), mau).aksi(); opsi(bos(g).node(g), 'Ambil').aksi(); assert.equal(titikCerita(g).filter((t) => /^bos/.test(t.id)).length, 3); return g; };
  const a = sampai(.99); let u = a.s.uang; opsi(bos(a).node(a), 'Serahkan').aksi(); assert.equal(a.s.uang, u + JALAN.bos.antar); a.tamat(); a.besok(); jam(a, 11); opsi(bos(a).node(a), 'Jaga terminal').aksi(); assert.ok(a.s.cerita.tetap.terminal); u = a.s.uang; a.tamat(); a.besok(); a.tamat(); assert.equal(a.s.uang, u + JALAN.terminal);
  const p = sampai(.99, 'Pura-pura'), n = p.s.nama; opsi(bos(p, 'bos2').node(p), 'Serahkan').aksi(); assert.equal(p.s.nama, n + 3); assert.ok(buktiku(p).includes('gun')); assert.equal(p.s.cerita.bos.tahap, 'lawan'); assert.equal(jalan(p).baik, 1);
  const k = sampai(.99); u = k.s.uang; opsi(bos(k, 'bos3').node(k), 'Simpan').aksi(); assert.equal(k.s.uang, u + JALAN.bos.isi); for (let i = 0; i < 5; i++) { k.tamat(); k.besok(); } assert.equal(k.s.cerita.bos.hasil, 'bosan');
  const t = sampai(.99); t.tamat(); assert.equal(t.s.cerita.bos.tahap, 'dikejar'); const r = sampai(0); opsi(bos(r).node(r), 'Serahkan').aksi(); assert.equal(r.s.lirik.n, 3);
});

test('kejadian acak baru: dua jalan, risikonya kadang datang, langkahnya dihitung', () => {
  assert.equal(new Set(KEJADIAN_JALAN.map((k) => k.id)).size, KEJADIAN_JALAN.length);
  for (const k of KEJADIAN_JALAN) for (const p of [0, .99]) { assert.ok(k.pilih.some((o) => o.jalur === 'baik'), k.id); k.pilih.forEach((o, i) => { const g = hari(9, p), n = dialogKejadian(g, k, () => {}); periksa(n); assert.equal(n.pilihan[i].jalur, o.jalur); periksa(n.pilihan[i].aksi()); assert.equal(g.s.cerita.arah?.[o.jalur] ?? 0, o.jalur ? 1 : 0); }); }
  const g = hari(9, 0); g.kejadianAcak(KEJADIAN_JALAN[0], 1); assert.equal(g.s.lirik.n, 3); assert.equal(g.s.uang, 700);
});

test('arahan di menu Diriku mengikuti pilihan', () => {
  const g = hari(20), isi = () => arahan(g, { bukti: 2, perlu: { bukti: 4, nama: 8, jejak: 3 }, berikut: 'Hari ini.' }); assert.equal(isi()[0][0], 'Belum memilih jalan'); g.s.cerita.q = { tawaran: 'katering', gas: 'antar' }; assert.match(isi()[0][0], /warga/); g.s.cerita.q = { tawaran: 'amplop', gas: 'borong' }; assert.match(isi()[0][0], /gelap/); g.s.cerita.q = { tawaran: 'katering', gas: 'borong' }; assert.match(isi()[0][0], /belum condong/);
});
