import test from 'node:test';
import assert from 'node:assert/strict';
import { buatPandangan, kotakTertutup, tertutup } from '../src/pandangan.js';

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
test('gedung besar hilang hanya kalau seluruhnya di balik rumah, dan gedung tinggi tetap terlihat di atas atapnya', () => {
  const mata = { x: 0, y: 2, z: 0 }, kotak = (x0, x1, h, z0 = 36, z1 = 44) => ({ min: { x: x0, y: 0, z: z0 }, max: { x: x1, y: h, z: z1 } });
  assert.equal(kotakTertutup(dekat, mata, kotak(-5, 5, 3)), true); assert.equal(kotakTertutup(dekat, mata, kotak(-5, 5, 20)), false); assert.equal(kotakTertutup(dekat, mata, kotak(-5, 30, 3)), false); assert.equal(kotakTertutup(dekat, mata, kotak(-5, 5, 3, 2, 8)), false);
  assert.equal(tertutup(dekat, 0, 0, 0, 120, 2, 9), true); assert.equal(tertutup(dekat, 0, 0, 0, 35, 2, 9), false);      // rumah dekat menutupi gedung sembilan meter yang jauh, bukan yang persis di belakangnya
});
