import test from 'node:test';
import assert from 'node:assert/strict';
import { Hari } from '../src/state.js';
import { ATUR } from '../src/data.js';

test('jatuh dari motor pinjaman mengurangi tenaga dan menambah biaya servis saat dikembalikan', () => {
  const g = new Hari(); g.s.uang = 900; g.pinjamMotor(); const t = g.s.tenaga, setoran = g.setoran();
  g.jatuhMotor(true); g.jatuhMotor(true);
  assert.equal(g.s.tenaga, t - ATUR.jatuh.tenaga * 2); assert.equal(g.servis(), ATUR.jatuh.servis * 2);
  g.kembaliMotor(); assert.equal(g.s.uang, 900 - setoran - ATUR.jatuh.servis * 2); assert.equal(g.servis(), 0);
});
test('jatuh dari motor lain tidak ditagih servis, dan jatuh kedua menurunkan sehat', () => {
  const g = new Hari(), n = g.s.sehat; g.jatuhMotor(false); assert.equal(g.s.sehat, n); g.jatuhMotor(false); assert.equal(g.s.sehat, n - 1); assert.equal(g.servis(), 0);
});
