import test from 'node:test';
import assert from 'node:assert/strict';
import { ATUR, DIALOG, ORANG } from '../src/data.js';
import { KEJADIAN_ACAK, dialogKejadian, titikKejadian } from '../src/kejadian.js';
import { Hari } from '../src/state.js';

const mulai = () => { const g = new Hari(); g.acak = () => 0; g.s.tanda.kenalIda = true; g.tagihanBaru(); g.s.uang = 500; return g; };
const opsi = (n, t) => n.pilihan.find((p) => p && p.t.includes(t));

test('tiap tingkat mereda sendiri kalau menjauh, tidak selagi dikejar, dan lebih cepat di dalam rumah', () => {
  const g = mulai(); g.menyenggol(); assert.equal(g.tingkat(), 1); g.lewat(ATUR.dicari.lupa + 1); assert.equal(g.tingkat(), 0);
  const R = ATUR.dicari.reda; g.naikDicari(3); g.lewat(R[3] - 1); assert.equal(g.tingkat(), 3); assert.ok(g.reda() > .9); g.naikDicari(1); assert.equal(g.tingkat(), 3); assert.equal(g.reda(), 0);      // berbuat lagi: mulai dari awal
  g.lewat(R[3]); assert.equal(g.tingkat(), 2); g.lewat(R[2]); assert.equal(g.tingkat(), 1); g.lewat(ATUR.dicari.lupa); assert.equal(g.tingkat(), 0);
  g.naikDicari(3); g.lajuReda = 0; g.lewat(200); assert.equal(g.tingkat(), 3); g.lajuReda = 2; g.lewat(R[3] / 2); assert.equal(g.tingkat(), 2);
});

test('buronan pun turun sendiri: foto dicopot, lalu tinggal hansip, lalu bersih', () => {
  const g = mulai(), R = ATUR.dicari.reda; g.s.tanda.jualSewaan = true; g.s.buronPada = g.s.menit; g.lewat(1); assert.equal(g.tingkat(), 5); g.lewat(R[5]); assert.equal(g.tingkat(), 4); g.lewat(R[4]); assert.equal(g.s.buron, null); assert.equal(g.tingkat(), 3);
  g.lewat(R[3] + R[2] + ATUR.dicari.lupa); assert.equal(g.tingkat(), 0);
});

test('minta maaf bisa di tingkat berapa pun, lewat ponsel lebih mahal, dan berbuat baik menurunkan satu tingkat', () => {
  const g = mulai(); g.s.buronPada = g.s.menit; g.lewat(1); assert.equal(g.tingkat(), 4); const uang = g.s.uang, harga = g.hargaMaaf(); assert.equal(harga, ATUR.dicari.maafTingkat[4]); g.mintaMaaf(true); assert.equal(g.tingkat(), 0); assert.ok(!g.bisaMaaf()); assert.equal(uang - g.s.uang, harga + ATUR.dicari.lewatPonsel);
  g.naikDicari(3); g.namaBaik(1); assert.equal(g.tingkat(), 2);
});

test('ganti baju menurunkan satu tingkat selama tiga jam', () => {
  const g = mulai(); g.naikDicari(3); g.gantiBaju(); assert.equal(g.tingkat(), 2); assert.equal(g.tingkat(true), 3); g.lajuReda = 0; g.lewat(ATUR.dicari.baju); assert.equal(g.tingkat(), 3);
});

test('hansip: damai berhasil separuh waktu dan selalu dicatat, pos ronda makan nama dan waktu', () => {
  const a = mulai(); a.naikDicari(3); opsi(DIALOG.hansip(a), 'Damai').aksi(); assert.equal(a.tingkat(), 0); assert.equal(a.s.uang, 350); assert.equal(a.s.jejakKotor, 1);
  const b = mulai(), n = b.s.nama; b.acak = () => .9; b.naikDicari(3); opsi(DIALOG.hansip(b, true), 'Damai').aksi().selesai(); assert.equal(b.s.uang, 350); assert.equal(b.s.nama, n - 1); assert.equal(b.tingkat(), 0);
});

test('minta maaf lewat Pak RT mencabut laporan sebelum sampai ke polisi', () => {
  const g = mulai(); g.naikDicari(3); g.s.buronPada = g.s.menit + 200; const o = opsi(DIALOG.warga(g, 'rt', 'jaga'), 'Titip maaf'); assert.ok(o); o.aksi(); assert.equal(g.s.buronPada, null); assert.equal(g.tingkat(), 0); g.lewat(300); assert.equal(g.s.buron, null);
});

test('buronan tingkat empat, atau lima kalau fotonya tersebar karena mobil', () => {
  const g = mulai(); g.s.buronPada = g.s.menit; g.lewat(1); assert.equal(g.tingkat(), 4); const h = mulai(); h.s.tanda.jualSewaan = true; h.s.buronPada = h.s.menit; h.lewat(1); assert.equal(h.tingkat(), 5);
});

// kejadian di jendela rumah butuh rumah yang sisinya menghadap Jalan Kenanga
const RUMAH = [{ nama: 'rumah-kampung-tradisional', x: 51, z: 0, putar: 0, skala: [1, 1, 1] }];
test('semua kejadian acak punya tempat, dan setiap pilihan bisa dijalani sampai habis', () => {
  for (const k of KEJADIAN_ACAK) {
    assert.ok(titikKejadian(k, [0, 8], () => true, () => .3, RUMAH), k.id); assert.ok(ORANG[k.siapa ?? 'warga']);
    for (let i = 0; i < k.pilih.length; i++) { const g = mulai(); let usai = 0; const n = dialogKejadian(g, k, () => usai++), s = n.pilihan[i].aksi(); assert.ok(s.baris.every(([o, t]) => ORANG[o] && t)); s.selesai(); assert.equal(usai, 1); assert.equal(g.s.acak.hasil[k.id], i); }
  }
});

test('dua kebaikan kecil menjadi satu nama baik', () => {
  const g = mulai(), n = g.s.nama, k = KEJADIAN_ACAK[0]; g.kejadianAcak(k, 1); assert.equal(g.s.nama, n); g.kejadianAcak(k, 1); assert.equal(g.s.nama, n + 1);
});

test('razia: motor curian ketahuan, putar balik berarti dikejar', () => {
  const k = KEJADIAN_ACAK.find((x) => x.id === 'razia'), g = mulai(); g.s.pakaiCuri = true; const r = g.kejadianAcak(k, 0); assert.equal(r.kejar, 'gerebek'); assert.ok(r.ganti);
  const h = mulai(); assert.equal(h.kejadianAcak(k, 2).kejar, true); assert.equal(h.tingkat(), 2);
});

test('simpanan lama tanpa bagian baru tetap bisa dibuka', () => {
  const s = JSON.parse(JSON.stringify(mulai().s)); delete s.lirik; delete s.acak; delete s.ganti; const g = new Hari(s); assert.equal(g.tingkat(), 0); assert.equal(g.s.acak.muncul, 0);
});
