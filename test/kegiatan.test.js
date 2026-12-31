import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
globalThis.document ??= { querySelector: () => null, baseURI: 'http://localhost/' };
const { jenisKegiatan, kegiatanPendek, JENIS_KEGIATAN } = await import('../src/kegiatan.js');

const { gedungAntre } = await import('../src/antre.js');

test('tulisan pilihan cocok dengan kegiatan yang diperlihatkan', () => {
  for (const [t, k] of [['Rebahan satu jam', 'tidur'], ['Tetap tidur', 'tidur'], ['Jaga parkir (5 jam, Rp150 ribu)', 'parkir'], ['Angkut karung (5 jam, Rp120 ribu)', 'angkat'], ['Cuci piring Bu Tini, Rp20 ribu dan makan', 'cuci'], ['Nasi telur', 'makan'], ['Makan di sini', 'makan'], ['Cappuccino', 'kopi'], ['Absen dan kerja sampai jam 17.00', 'kantor'],
    ['Bantu warga mengisi formulir (45 menit)', 'surat'], ['Bantu mengajar berhitung (60 menit)', 'tulis'], ['Protes bersama (4 jam)', 'kumpul'], ['Ikut kerja bakti', 'sapu'], ['Tunggu dua jam', 'duduk'], ['Angkat galonnya', 'galon'], ['Tempelkan semuanya', 'tempel'], ['Bantu melipat cucian (1 jam)', 'lipat'], ['Ajak penghuni bicara bersama (2 jam)', 'kumpul']]) assert.equal(jenisKegiatan(t), k, t);
  assert.equal(jenisKegiatan('Jujur', { siapa: 'hrd' }), 'kantor'); assert.equal(jenisKegiatan('Apa saja', { ada: 'sapu' }), 'sapu');
});
test('tiap jenis kegiatan punya adegannya', () => {
  const isi = readFileSync(new URL('../src/kegiatan.js', import.meta.url), 'utf8').split('const NASKAH = {')[1].split('};')[0] + readFileSync(new URL('../src/adegan-makan.js', import.meta.url), 'utf8').split('return {').pop() + readFileSync(new URL('../src/adegan-kerja.js', import.meta.url), 'utf8').split('return {').pop() + readFileSync(new URL('../src/dapur.js', import.meta.url), 'utf8').split('export const buatDapur').pop()
    + ['antre.js', 'adegan-papah.js'].map((f) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8').split('return {').pop()).join(' '); for (const j of JENIS_KEGIATAN) assert.match(isi, new RegExp(`\\b${j}\\b`), j);
});
test('kegiatan singkat punya adegan, percakapan singkat tidak', () => {
  for (const [t, k] of [['Mandi di toilet terminal', 'mandi'], ['Masuk, tutup dengan karung basah', 'padam'], ['Kejar ibunya', 'lari'], ['Bantu angkat, kumpulkan jeruknya', 'angkat'], ['Bakso campur', 'makan'], ['Teh botol dingin', 'kopi'], ['Tulis di buku tamu', 'tulis'], ['Tempel label baru', 'tempel'], ['Bantu menempel kertasnya, tapi diam', 'tempel'], ['Perbaiki lecet motor', 'perbaiki']]) assert.equal(kegiatanPendek(t), k, t);
  for (const t of ['Tanya kapan selesai', '“Gunanya apa?”', 'Peringatkan dia', 'Tolak, dan beri tahu barista', 'Ngobrol']) assert.equal(kegiatanPendek(t), null, t);
});
test('antre obat di puskesmas, antre surat di kantor lurah, dan kakek yang diantar masuk dipapah', () => {
  assert.equal(gedungAntre('Antre obat (1 jam)'), 'puskesmas'); assert.equal(gedungAntre('Urus surat domisili (2 jam)'), 'kantor-lurah'); assert.equal(jenisKegiatan('Antar masuk'), 'papah');
});
