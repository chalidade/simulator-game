import test from 'node:test';
import assert from 'node:assert/strict';
import { buatIrama } from '../src/irama.js';

const jalan = (i, detik, dt, sibuk) => { for (let t = 0; t < detik; t += dt) i.catat(dt, sibuk); };
test('irama: layar cepat ditahan di 60, dan yang tidak kuat dikunci di 30', () => {
  const sebab = [], i = buatIrama({ kunci: true, ringankan: (s) => sebab.push(s) });
  assert.ok(!i.giliran(8.3)); assert.ok(i.giliran(16.6)); jalan(i, 3, 1 / 60, .005); assert.equal(i.hz, 60);
  jalan(i, 5, .028, .01); assert.equal(i.hz, 30); assert.deepEqual(sebab, []); assert.ok(!i.giliran(16.7)); assert.ok(i.giliran(33.3));
  jalan(i, 6, 1 / 30, .01); assert.equal(i.hz, 30); assert.deepEqual(sebab, []);
});
test('irama: masih lambat di 30, yang dikurangi sesuai sebabnya', () => {
  const sebab = [], i = buatIrama({ kunci: true, ringankan: (s) => sebab.push(s) }); jalan(i, 91 * .06, .06, .05); assert.equal(i.hz, 30);
  jalan(i, 91 * .06, .06, .05); assert.equal(sebab.at(-1), 'kode'); jalan(i, 91 * .06, .06, .01); assert.equal(sebab.at(-1), 'gambar');
});
test('irama: 60 dicoba lagi paling banyak dua kali, dan laptop tidak dikunci', () => {
  const i = buatIrama({ kunci: true, ringankan() {} }); let naik = 0;
  for (let k = 0; k < 6; k++) { jalan(i, 3, .03, .01); jalan(i, 30, 1 / 30, .01); if (i.hz === 60) naik++; } assert.ok(naik <= 2);
  const l = buatIrama({ kunci: false, ringankan() {} }); jalan(l, 5, .05, .01); assert.equal(l.hz, 60); assert.ok(l.giliran(5));
});
test('irama: laptop mengikuti layarnya, lalu dikunci di 30 kalau tidak kuat', () => {
  const pindah = [], sebab = [], i = buatIrama({ kunci: true, bebas: true, ringankan: (s) => sebab.push(s), pindah: (hz) => pindah.push(hz) });
  assert.ok(i.giliran(7)); jalan(i, 5, .03, .02); assert.equal(i.hz, 30); assert.deepEqual(pindah, [30]); assert.deepEqual(sebab, []); assert.ok(!i.giliran(16.7)); assert.ok(i.giliran(33.3));
  assert.equal(buatIrama({ kunci: true, bebas: true, awal: 30, ringankan() {} }).hz, 30);
});
