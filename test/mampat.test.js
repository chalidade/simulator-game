import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { mampatkan } from '../tools/mampat.mjs';

test('gambar laptop disimpan sebagai webp tanpa mengubah ukurannya', async () => {
  const d = await sharp({ create: { width: 200, height: 100, channels: 3, noise: { type: 'gaussian', mean: 120, sigma: 30 }, background: '#888' } }).jpeg({ quality: 100 }).toBuffer(), isi = Buffer.concat([d, Buffer.alloc(-d.length & 3)]);
  let j = Buffer.from(JSON.stringify({ asset: { version: '2.0' }, accessors: [], images: [{ bufferView: 0, mimeType: 'image/jpeg' }], bufferViews: [{ buffer: 0, byteLength: d.length }], buffers: [{ byteLength: isi.length }] })); j = Buffer.concat([j, Buffer.alloc(-j.length & 3, 32)]);
  const a = Buffer.alloc(20), c = Buffer.alloc(8); a.write('glTF'); a.writeUInt32LE(2, 4); a.writeUInt32LE(28 + j.length + isi.length, 8); a.writeUInt32LE(j.length, 12); a.write('JSON', 16); c.writeUInt32LE(isi.length); c.write('BIN\0', 4);
  const b = await mampatkan(Buffer.concat([a, j, c, isi])), n = b.readUInt32LE(12), h = JSON.parse(b.subarray(20, 20 + n)), v = h.bufferViews[0], m = await sharp(b.subarray(28 + n + v.byteOffset, 28 + n + v.byteOffset + v.byteLength)).metadata();
  assert.equal(h.images[0].mimeType, 'image/webp'); assert.deepEqual([m.format, m.width, m.height], ['webp', 200, 100]); assert.ok(v.byteLength < d.length);
});
