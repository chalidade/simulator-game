import { konteks } from './sound.js';
import { siarkan } from './suara.js';
import { LAGU, PENYIAR, STASIUN, barisSiaran, pilihSiaran } from './radio-data.js';

// Radio di kendaraan, bis, dan warung. Stasiun yang punya rekaman di LAGU memutarnya; yang lain, atau kalau
// berkasnya gagal diunduh, memakai musik yang dibuat langsung oleh program.

/** Pola tiap stasiun. nada: jarak setengah nada dari dasar; akor: langkah tangga nada tiap ketukan panjang. */
const POLA = {
  senggol: { bpm: 104, dasar: 57, nada: [0, 2, 3, 5, 7, 8, 11], akor: [0, 3, 4, 0], bentuk: 'sawtooth' },
  kabar: { bpm: 76, dasar: 60, nada: [0, 2, 3, 5, 7, 8, 10], akor: [0, 5, 3, 4], bentuk: 'triangle' },
  senyum: { bpm: 120, dasar: 65, nada: [0, 2, 4, 5, 7, 9, 11], akor: [0, 4, 5, 3], bentuk: 'sine' },
};

function pemusik() {
  let ctx, bus, musik, desis, lagi = 0, langkah = 0, lagu = 3;
  /** Pengeras suara kecil: tanpa bas dan tanpa nada tinggi. */
  function siap() { const k = konteks(); if (!k) return null; if (!bus) { ctx = k.ctx; bus = ctx.createGain(); musik = ctx.createGain(); const a = ctx.createBiquadFilter(), b = ctx.createBiquadFilter(); a.type = 'highpass'; a.frequency.value = 210; b.type = 'lowpass'; b.frequency.value = 3600; musik.gain.value = 0; bus.gain.value = 0; musik.connect(bus); bus.connect(a).connect(b).connect(k.out); desis = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate); const d = desis.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return bus; }
  const nada = (n, t, lama, keras, bentuk) => { const o = ctx.createOscillator(), v = ctx.createGain(); o.type = bentuk; o.frequency.value = 440 * 2 ** ((n - 69) / 12); v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(keras, t + .02); v.gain.exponentialRampToValueAtTime(.0008, t + lama); o.connect(v).connect(musik); o.start(t); o.stop(t + lama + .02); };
  const pukul = (t, f, keras, lama) => { const s = ctx.createBufferSource(), p = ctx.createBiquadFilter(), v = ctx.createGain(); s.buffer = desis; p.type = 'bandpass'; p.frequency.value = f; v.gain.setValueAtTime(keras, t); v.gain.exponentialRampToValueAtTime(.0008, t + lama); s.connect(p).connect(v).connect(musik); s.start(t); s.stop(t + lama); };
  const gendang = (t, tinggi) => { const o = ctx.createOscillator(), v = ctx.createGain(); o.frequency.setValueAtTime(tinggi ? 420 : 170, t); o.frequency.exponentialRampToValueAtTime(tinggi ? 300 : 260, t + .12); v.gain.setValueAtTime(.5, t); v.gain.exponentialRampToValueAtTime(.0008, t + .17); o.connect(v).connect(musik); o.start(t); o.stop(t + .18); };
  // rekaman: mengalir dari berkas, jadi tidak perlu diunduh utuh dulu
  let piring = null, dari = null, nomor = Math.floor(Math.random() * 6); const gagal = new Set();
  function rekaman(id) {
    const daftar = (LAGU[id] ?? []).filter((l) => !gagal.has(l.berkas)); if (!daftar.length) { piring?.pause(); return false; }
    if (!piring) { piring = new Audio(); ctx.createMediaElementSource(piring).connect(musik); piring.onended = () => { nomor++; dari = null; }; piring.onerror = () => { if (dari) gagal.add(dari.berkas); dari = null; }; }
    const l = daftar[nomor % daftar.length]; if (dari !== l) { dari = l; piring.src = `./musik/${l.berkas}`; } if (piring.paused && !piring.error) piring.play().catch(() => {}); return true;
  }
  /** Jadwalkan nada sampai sepertiga detik ke depan. */
  function main(id) {
    if (!siap() || rekaman(id)) return; const P = POLA[id], q = 60 / P.bpm / 2, n = (i) => P.dasar + P.nada[((i % 7) + 7) % 7] + 12 * Math.floor(i / 7); if (lagi < ctx.currentTime) lagi = ctx.currentTime + .05;
    while (lagi < ctx.currentTime + .35) {
      const b = langkah % 8, akor = P.akor[Math.floor(langkah / 8) % 4];
      if (b % 4 === 0) { nada(n(akor) - 12, lagi, q * 3, .28, 'triangle'); for (const i of [0, 2, 4]) nada(n(akor + i), lagi, q * (id === 'kabar' ? 5 : 1.6), .06, P.bentuk); }
      if (id === 'senggol') { if ([0, 3, 6].includes(b)) gendang(lagi, false); if ([2, 5, 7].includes(b)) gendang(lagi, true); pukul(lagi, 5200, .1, .04); } else if (id === 'senyum') { nada(n(akor + [0, 2, 4, 2][b % 4]) + 12, lagi, q * 1.4, .1, 'sine'); if (b % 4 === 2) pukul(lagi, 1800, .22, .07); }
      if (id !== 'senyum' && Math.random() < (id === 'kabar' ? .22 : .62)) { lagu = Math.max(0, Math.min(9, b % 4 ? lagu + Math.round(Math.random() * 4 - 2) : akor + [2, 4, 7][Math.floor(Math.random() * 3)])); nada(n(lagu) + 12, lagi, q * 1.9, .13, 'triangle'); }
      langkah++; lagi += q;
    }
  }
  return { siap, main, atur(keras, latar) { if (!siap()) return; const t = ctx.currentTime; bus.gain.setTargetAtTime(keras, t, .12); musik.gain.setTargetAtTime(latar, t, .25); if (!keras) piring?.pause(); }, get lagu() { return piring && !piring.paused ? dari : null; } };
}

/** @param alat { hari(), ada(): apakah ada radio di dekat pemain, pelan(): apakah harus dikecilkan, sela(): ada yang sedang berbicara di dekat pemain } */
export function buatRadio({ hari, ada, pelan, sela = () => false }) {
  const kotak = document.querySelector('#siaran'), tombol = document.querySelector('#radio'), musik = pemusik(), sudah = new Set(); let kini = null, ke = 0, jeda = 0, hidup = false;       // kini: { r, i: baris ke berapa, sisa, lagu, suara }
  const tulis = (nama, teks) => { kotak.hidden = !nama; if (nama) { kotak.firstElementChild.textContent = nama; kotak.lastElementChild.textContent = teks; } };
  const berhenti = () => { kini?.suara?.henti(); kini = null; tulis(); };
  /** Ucapkan baris ke-i dari siaran r. Siaran biasa cuma punya satu baris. */
  function ucap(r, i) { const l = barisSiaran(r), [siapa, teks] = l[i], suara = musik.siap() ? siarkan(siapa, teks, musik.siap()) : null; kini = { r, i, lagu: false, suara, sisa: suara ? suara.lama + (i < l.length - 1 ? .25 : .5) : 1.5 + teks.length * .062 }; tulis(`${STASIUN[hari().s.radio].nama}${r.baris && r.jenis !== 'iklan' ? `, ${PENYIAR[siapa] ?? r.tamu ?? 'Penelepon'}` : ''}`, teks); }
  function putar(r) { sudah.delete(r.id); sudah.add(r.id); ke++; ucap(r, 0); }
  function update(dt) {
    const a = ada(), st = STASIUN[hari().s.radio]; if (tombol.hidden === a) tombol.hidden = !a;
    if (!a || !st) { if (hidup) { hidup = false; berhenti(); musik.atur(0, 0); } return; }
    if (!hidup) { hidup = true; ke = 0; jeda = .8; }
    if (!dt) return musik.atur(.12, .1);
    musik.main(st.id); musik.atur(pelan() ? .12 : sela() ? .4 : 1, kini && !kini.lagu ? .2 : .85); if (pelan()) return void (kotak.hidden = true);
    if (!kini) { if ((jeda -= dt) <= 0) putar(pilihSiaran(st.id, hari(), sudah, ke)); return; }
    kotak.hidden = false;
    if ((kini.sisa -= dt) > 0) return;
    if (kini.i < barisSiaran(kini.r).length - 1) return void ucap(kini.r, kini.i + 1);
    if (kini.r.judul && !kini.lagu) { kini.lagu = true; kini.sisa = 26; tulis(st.nama, `Lagu: ${kini.r.judul}`); } else { berhenti(); jeda = 5 + Math.random() * 5; }
  }
  function ganti() { if (!ada()) return; const s = hari().s; s.radio = (s.radio + 1) % STASIUN.length; berhenti(); ke = 0; jeda = .5; if (!s.radio) { hidup = false; musik.atur(0, 0); } }
  return { update, ganti, henti: berhenti, sudah, get kini() { return kini; } };
}
