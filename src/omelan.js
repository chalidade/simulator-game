import { KIRI, OMELAN } from './omelan-data.js';

// Kapan orang mengomel: penumpang yang dibonceng pemain, dan orang-orang di dalam angkot atau bis. Tidak tahu apa-apa soal tampilan.
const { max, floor } = Math;
/** Batasnya. rem: m/s yang hilang dalam `jendela` detik; ngebut: bagian dari laju tertinggi, selama sekian detik. */
export const BATAS = { jendela: .6, rem: 5, remBesar: 3, ngebut: .85, lamaNgebut: 6, diam: 8, lawan: 2.2, macet: 6 };
/** Ingat laju sebentar ke belakang. Mengembalikan berapa m/s yang hilang dalam `jendela` detik terakhir. */
function pengukurRem() { let l = [], t = 0; return { catat(dt, v) { t += dt; l.push([t, v]); while (l[0][0] < t - BATAS.jendela) l.shift(); return max(...l.map((q) => q[1])) - v; }, lupa() { l = []; } }; }

/**
 * Omelan penumpang pemain.
 * @param alat { ucap(id, kalimat), lama(id, kalimat): detik, acak() }
 */
export function buatOmelan({ ucap, lama, acak = Math.random }) {
  const rem = pengukurRem(), pakai = {}; let kunci = null, diam = 0, ngebut = 0, lawan = 0, sela = 0, tunggu = {}, sudah = {};
  /** Satu kalimat untuk kejadian `apa`, tidak sama dengan yang terakhir. */
  function kata(id, apa) { const l = apa === 'kiri' ? KIRI[id] : OMELAN[id]?.[apa]; if (!l) return null; const n = `${id}${apa}`, i = pakai[n] === undefined ? floor(acak() * l.length) : (pakai[n] + 1) % l.length; pakai[n] = i; return l[i]; }
  /** Ucapkan. `paksa` memotong omelan yang belum selesai, untuk guncangan. jeda: detik sampai kejadian yang sama boleh diomeli lagi. */
  function omel(id, apa, { paksa = false, jeda = 14 } = {}) { if (tunggu[apa] > 0 || sela > 0 && !paksa) return false; const k = kata(id, apa); if (!k) return false; ucap(id, k); tunggu[apa] = jeda; sela = lama(id, k) + 1.6; return true; }
  return {
    omel,
    guncang: (id, apa) => omel(id, apa, { paksa: true, jeda: 2 }),
    /** Cerita penumpang juga menahan omelan, supaya tidak bertumpuk. */
    cerita(id, kalimat) { sela = lama(id, kalimat) + 1.2; },
    /** Tidak ada yang sedang berbicara. */
    get sepi() { return sela <= 0; },
    /** @param k { kunci: beda tiap perjalanan, id, v: laju, cepat: 0..1 dari laju tertinggi, telat, lawan: melawan arus, tujuan: sudah dekat tempat turun } */
    update(dt, k) {
      if (k.kunci !== kunci) { kunci = k.kunci; diam = ngebut = lawan = 0; sela = 3; tunggu = {}; sudah = {}; rem.lupa(); }
      sela = max(0, sela - dt); for (const n in tunggu) tunggu[n] -= dt;
      const hilang = rem.catat(dt, k.v); diam = k.v < .3 ? diam + dt : 0; ngebut = k.cepat > BATAS.ngebut ? ngebut + dt : 0; lawan = k.lawan ? lawan + dt : 0;
      if (lawan > BATAS.lawan) return void omel(k.id, 'lawan', { jeda: 20 });
      if (hilang > BATAS.rem && !k.tujuan) return void omel(k.id, 'rem', { jeda: 16 });
      if (k.telat && !sudah.telat) return void (sudah.telat = omel(k.id, 'telat'));
      if (diam > BATAS.diam && !k.tujuan) return void omel(k.id, 'diam', { jeda: 20 });
      if (ngebut > BATAS.lamaNgebut && (sudah.ngebut ?? 0) < 2 && omel(k.id, 'ngebut', { jeda: 30 })) sudah.ngebut = (sudah.ngebut ?? 0) + 1;
    },
  };
}

/**
 * Orang-orang di dalam angkot atau bis: satu mengomel, yang lain menyahut.
 * @param daftar DI_ANGKOT atau DI_BIS
 * @param alat { ucap(id, kalimat, suara), lama(suara, kalimat): detik, umum(): pengumuman bergantian dengan obrolan, atau null; acak() }
 */
export function buatSeisi(daftar, { ucap, lama, umum = () => null, acak = Math.random }) {
  const rem = pengukurRem(), ke = {}; let antre = [], jeda = 5, macet = 0, giliran = false; const tunggu = { rem: 0, macet: 0 };
  const ambil = (apa) => { const l = daftar[apa]; ke[apa] = ke[apa] === undefined ? floor(acak() * l.length) : (ke[apa] + 1) % l.length; return [...l[ke[apa]]]; };
  const mulai = (apa) => { antre = ambil(apa); jeda = 0; };
  return {
    /** @param k { v: laju, halte: sedang berhenti menurunkan orang } */
    update(dt, k) {
      const hilang = rem.catat(dt, k.v); macet = k.v < .3 && !k.halte ? macet + dt : 0; jeda -= dt; for (const n in tunggu) tunggu[n] -= dt;
      if (!antre.length && !k.halte && jeda < 9) { if (hilang > BATAS.remBesar && tunggu.rem <= 0) { tunggu.rem = 35; mulai('rem'); } else if (macet > BATAS.macet && tunggu.macet <= 0) { tunggu.macet = 40; mulai('macet'); } }
      if (jeda > 0) return;
      if (!antre.length) { const u = (giliran = !giliran) ? null : umum(); antre = u ? [u] : ambil('jalan'); }
      const [siapa, kalimat, suara = siapa] = antre.shift(); ucap(siapa, kalimat, suara); jeda = lama(suara, kalimat) + (antre.length ? .35 : 10);      // selalu lebih dari 9 detik sesudah baris terakhir, jadi tidak dipotong
    },
  };
}
