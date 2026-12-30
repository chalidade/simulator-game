import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { tekukKaki } from '../src/kayuh.js';
import { MODEL } from '../src/motor.js';

test('sepeda: tiap model punya dua pegangan, engkol, dan dua pedal untuk ditempeli tangan dan kaki', () => {
  for (const n of Object.keys(MODEL).filter((k) => MODEL[k].jenis === 'sepeda')) {
    const b = readFileSync(new URL(`../dijual/${n}.glb`, import.meta.url)), j = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12))), nama = j.nodes.map((o) => o.name), v = j.nodes.find((o) => o.name === 'Vehicle').extras;
    for (const k of ['Steer', 'Crank', 'PedalL', 'PedalR']) assert.ok(nama.includes(k), `${n} ${k}`); assert.ok(v.grips[0][0] > 0 && v.grips[1][0] < 0, n); assert.ok(v.pedal > .1, n);
  }
});

test('mengayuh: tumit terangkat waktu menarik ke belakang, hampir rata waktu menekan di depan', () => {
  assert.ok(tekukKaki(-1, 0) > tekukKaki(1, 0) + .2); for (let a = 0; a < 6.3; a += .1) { const t = tekukKaki(Math.cos(a), Math.sin(a)); assert.ok(t > 0 && t < .5); }
});

test('naik kendaraan: standarnya dilipat dulu, baru tangan dicatat di setang', () => {
  const s = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8'), f = s.slice(s.indexOf('function naikMotor(')); assert.ok(f.indexOf('motor.pakai(true)') < f.indexOf('naikkan(hero, motor)') && f.indexOf('motor.pakai(true)') > 0);
});
