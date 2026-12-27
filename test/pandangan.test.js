import test from 'node:test';
import assert from 'node:assert/strict';
import { buatPandangan, tertutup } from '../src/pandangan.js';

const rumah = { x0: -10, x1: 10, z0: 20, z1: 28, h: 5.6, buta: true }, pagar = { x0: -10, x1: 10, z0: 40, z1: 41, h: 1.6, buta: false };
const dekat = (x, z) => [rumah, pagar].filter((b) => Math.floor(x / 8) * 8 < b.x1 + 1 && Math.floor(x / 8) * 8 + 8 > b.x0 - 1 && Math.floor(z / 8) * 8 < b.z1 + 1 && Math.floor(z / 8) * 8 + 8 > b.z0 - 1);
test('rumah menutupi yang di belakangnya, pagar dan pandangan dari atas tidak', () => {
  assert.equal(tertutup(dekat, 0, 0, 0, 35, 2), true); assert.equal(tertutup(dekat, 0, 0, 0, 18, 2), false); assert.equal(tertutup(dekat, 0, 0, 30, 35, 2), false); assert.equal(tertutup(dekat, 0, 0, 0, 35, 7), false); assert.equal(tertutup(dekat, 0, 32, 0, 60, 2), false);
});
test('yang dekat selalu digambar, yang di luar bidang kamera tidak', () => {
  const P = buatPandangan(dekat); P.arahkan({ position: { x: 0, y: 2, z: 0 }, fov: 45, aspect: 1.6 }, { x: 0, y: 0, z: 1 });
  assert.equal(P.terlihat({ x: 0, z: -10 }), true); assert.equal(P.terlihat({ x: 0, z: -30 }), false); assert.equal(P.terlihat({ x: 60, z: 30 }), false); assert.equal(P.terlihat({ x: 0, z: 17 }), true);
});
test('orang yang baru separuh keluar dari balik rumah tetap digambar', () => { const P = buatPandangan(dekat); P.arahkan({ position: { x: 0, y: 2, z: 0 }, fov: 45, aspect: 1.6 }, { x: 0, y: 0, z: 1 }); assert.equal(P.terlihat({ x: 0, z: 35 }), false); assert.equal(P.terlihat({ x: 19.6, z: 40 }), true); });
