import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { LAGU, STASIUN } from '../src/radio-data.js';

test('setiap lagu radio punya berkas, sumber, dan kredit yang tampil', () => {
  const ada = (f) => new URL(`../${f}`, import.meta.url), sumber = readFileSync(ada('musik/SUMBER.md'), 'utf8'), menu = readFileSync(ada('index.html'), 'utf8');
  for (const st of STASIUN.filter(Boolean)) { assert.ok(LAGU[st.id].length); for (const l of LAGU[st.id]) { assert.ok(existsSync(ada(`musik/${l.berkas}`)), l.berkas); assert.ok(sumber.includes(l.judul) && menu.includes(`“${l.judul}”`), l.judul); } }
});
