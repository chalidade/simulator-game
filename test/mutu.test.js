import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { bagianTubuh } from '../src/orang-nyata.js';
import { ARTI, OTOMATIS, TINGKAT, bacaMutu, isiMutu, isiOtomatis, ATAS_OTOMATIS } from '../src/mutu.js';

test('empat tingkat grafik, makin ke atas tidak ada yang lebih rendah', () => {
  const l = Object.values(TINGKAT); assert.deepEqual(Object.keys(TINGKAT), ['low', 'medium', 'high', 'ultra']);
  for (let i = 1; i < l.length; i++) for (const k of ['tajam', 'lensa', 'permukaan', 'jarak', 'orang', 'ramai', 'jangkau', 'bayangan']) assert.ok(l[i][k] >= l[i - 1][k], `${k} di tingkat ${i}`);
  for (let i = 0; i <= ATAS_OTOMATIS; i++) { const o = isiOtomatis(i); assert.ok(!o.penuh); assert.equal(o.ramai, l[i].ramai); assert.ok(o.tajam <= 1.5 && o.tajam >= 1); }
  assert.equal(OTOMATIS, isiOtomatis(0)); assert.equal(OTOMATIS.lensa, 0);      // laptop yang lemah pun langsung lancar
});
test('pilihan lama tetap terbaca, dan yang tidak dikenal menjadi otomatis', () => {
  assert.equal(bacaMutu('ringan'), 'low'); assert.equal(bacaMutu('bagus'), 'high'); assert.equal(bacaMutu('ultra'), 'ultra'); assert.equal(bacaMutu('toString'), 'auto'); assert.equal(isiMutu('auto'), OTOMATIS);
});
test('semua pilihan di menu punya penjelasan', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8'), pilihan = [...html.match(/id="kualitas">(.*?)<\/select>/)[1].matchAll(/value="(\w+)"/g)].map((m) => m[1]);
  assert.deepEqual(pilihan, ['auto', ...Object.keys(TINGKAT)]); for (const p of pilihan) assert.ok(ARTI[p]);
});

test('bagian tubuh karakter ringan: ada kulit dan kain, dan bajunya bisa diwarnai tanpa mewarnai kepala', () => {
  for (const nama of ['karyawan', 'pria-batik', 'mbak-kemeja', 'mbak-hijab', 'bapak-kuli', 'bapak-koko']) {
    const b = readFileSync(new URL(`../karakter/${nama}.glb`, import.meta.url)), n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n)), isi = b.subarray(28 + n), p = j.meshes[0].primitives[0];
    const ambil = (k) => { const a = j.accessors[k], v = j.bufferViews[a.bufferView], T = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array, 5122: Int16Array, 5120: Int8Array }[a.componentType], c = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type], langkah = v.byteStride ?? c * T.BYTES_PER_ELEMENT, l = new T(a.count * c); for (let i = 0; i < a.count; i++) l.set(new T(new Uint8Array(isi.subarray((v.byteOffset ?? 0) + (a.byteOffset ?? 0) + i * langkah)).buffer.slice(0, c * T.BYTES_PER_ELEMENT)), i * c); return new THREE.BufferAttribute(l, c, !!a.normalized); };
    const g = new THREE.BufferGeometry(); g.setIndex(ambil(p.indices)); for (const [k, q] of [['TEXCOORD_0', 'uv'], ['JOINTS_0', 'skinIndex'], ['WEIGHTS_0', 'skinWeight']]) g.setAttribute(q, ambil(p.attributes[k]));
    const tulang = j.skins[0].joints.map((k) => j.nodes[k].name), gambar = isi.subarray(j.bufferViews[j.images[0].bufferView].byteOffset ?? 0); let i = 2; while (gambar[i + 1] < 0xc0 || gambar[i + 1] > 0xc2) i += 2 + gambar.readUInt16BE(i + 2);
    const a = bagianTubuh(g, tulang, [gambar.readUInt16BE(i + 7), gambar.readUInt16BE(i + 5)]), J = g.attributes.skinIndex, W = g.attributes.skinWeight, hitung = [0, 0, 0]; let kepala = 0;
    for (let v = 0; v < a.count; v++) { [a.getX(v), a.getY(v), a.getZ(v)].forEach((x, k) => { hitung[k] += x; }); if (a.getZ(v) && tulang[J.getX(v)] === 'Head' && W.getX(v) > .5) kepala++; }
    assert.ok(hitung[0] > 1000 && hitung[1] > 1000 && hitung[2] > 300, `${nama}: ${hitung}`); assert.ok(kepala < hitung[2] * .05, `${nama}: ${kepala} titik kepala`);
  }
});
