import test from 'node:test';
import assert from 'node:assert/strict';
import { SLOT, isiSlot, sponsorAktif } from '../src/sponsor.js';

test('sponsor tampil hanya di tanggalnya, lalu kembali ke nama parodi', () => {
  const s = SLOT['rak-warung-1'], asli = s.parodi.nama; s.sponsor = { nama: 'Merek Uji', mulai: '2027-01-01', selesai: '2027-01-31' };
  const pada = (t) => isiSlot('rak-warung-1', new Date(t));
  assert.equal(pada('2026-12-31T12:00:00+07:00').nama, asli); assert.equal(pada('2027-01-31T23:00:00+07:00').nama, 'Merek Uji'); assert.ok(pada('2027-01-10').sponsor); assert.equal(pada('2027-02-01T01:00:00+07:00').nama, asli);
  assert.equal(sponsorAktif(new Date('2027-01-10')).length, 1); delete s.sponsor; assert.equal(sponsorAktif().length, 0);
});
test('nama merek tidak ada di dialog', async () => {
  const { readFile } = await import('node:fs/promises'), isi = (await readFile(new URL('../src/data.js', import.meta.url), 'utf8')).toLowerCase();
  for (const s of Object.values(SLOT)) if (s.parodi && s.jenis !== 'jaket') assert.ok(!isi.includes(s.parodi.nama.toLowerCase()), s.parodi.nama);
});
