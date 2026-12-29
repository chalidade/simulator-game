import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { bolehOtomatis, semuaBerkas, yangBasi } from '../src/pasang.js';

const AKAR = 'https://game.test/', sidik = (t) => createHash('sha256').update(t).digest('hex').slice(0, 10);
/** Jalankan sw.js dengan internet dan simpanan tiruan. internet: (alamat) => Response, atau melempar kalau putus. */
function penjaga(internet) {
  const isi = new Map(), dengar = {}, c = { match: async (a) => isi.get(a)?.clone(), put: async (a, r) => { isi.set(a, r); } }; let diminta = 0;
  const self = { location: `${AKAR}sw.js`, addEventListener: (n, f) => { dengar[n] = f; }, skipWaiting() {}, clients: { claim() {} } };
  vm.runInNewContext(readFileSync(new URL('../src/sw.js', import.meta.url), 'utf8'), { self, caches: { open: async () => c }, crypto: globalThis.crypto, URL, Response, Uint8Array, setTimeout: (f, ms) => { setTimeout(f, ms).unref(); }, fetch: async (r) => { diminta++; return internet(r.url); } });
  return { isi, get diminta() { return diminta; }, async buka(url, mode = 'cors') { const tunggu = []; let jawab; dengar.fetch({ request: { method: 'GET', mode, url }, respondWith: (j) => { jawab = j; }, waitUntil: (j) => tunggu.push(j) }); const r = await jawab; await Promise.all(tunggu); return r && r.text(); } };
}

test('berkas bersidik diunduh sekali saja', async () => {
  const p = penjaga(() => new Response('gang')), a = `${AKAR}hp/x.glb?v=${sidik('gang')}`; assert.equal(await p.buka(a), 'gang'); assert.equal(await p.buka(a), 'gang'); assert.equal(p.diminta, 1);
});
test('isi yang tidak cocok dengan sidiknya tidak disimpan', async () => { const p = penjaga(() => new Response('isi baru')); assert.equal(await p.buka(`${AKAR}x.glb?v=${sidik('isi lama')}`), 'isi baru'); assert.equal(p.isi.size, 0); });
test('halaman selalu dari internet, dan dari simpanan hanya kalau internet putus', async () => {
  let putus = false; const p = penjaga(() => { if (putus) throw new TypeError('putus'); return new Response('versi baru'); }); p.isi.set(AKAR, new Response('versi tersimpan'));
  assert.equal(await p.buka(AKAR, 'navigate'), 'versi baru'); putus = true; assert.equal(await p.buka(AKAR, 'navigate'), 'versi tersimpan');
});
test('lagu radio dan alamat lain tidak disentuh', async () => { const p = penjaga(() => new Response('')); for (const a of [`${AKAR}musik/a.mp3`, 'https://lain.test/x?v=1']) assert.equal(await p.buka(a), undefined); });
test('berkas versi lama dikenali, halamannya tidak ikut dibuang', () => {
  const sah = semuaBerkas({ hp: { 'a.glb': '1' }, penuh: { 'a.glb': '2' }, suara: '3' }, { x: { berkas: 'tini.mp3?v=4' } }, AKAR, ['hp', 'penuh']);
  assert.deepEqual(sah, ['hp/a.glb?v=1', 'a.glb?v=2', 'suara/daftar.json?v=3', 'suara/tini.mp3?v=4'].map((p) => AKAR + p)); assert.deepEqual(yangBasi([AKAR, `${AKAR}hp/a.glb?v=0`, sah[0]], sah), [`${AKAR}hp/a.glb?v=0`]);
});
test('menyimpan sendiri di belakang layar: yang sudah memasang, atau lewat Wi-Fi, dan tidak pernah saat hemat data', () => {
  assert.equal(bolehOtomatis(true, undefined), true); assert.equal(bolehOtomatis(true, { type: 'cellular', effectiveType: '4g' }), true); assert.equal(bolehOtomatis(false, { type: 'wifi', effectiveType: '4g' }), true);
  for (const s of [undefined, { type: 'cellular', effectiveType: '4g' }, { effectiveType: '4g' }, { type: 'wifi', saveData: true }]) assert.equal(bolehOtomatis(false, s), false); assert.equal(bolehOtomatis(true, { saveData: true }), false); assert.equal(bolehOtomatis(true, { effectiveType: '2g' }), false);
});
