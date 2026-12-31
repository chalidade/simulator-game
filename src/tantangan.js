import { HP } from './perangkat.js';
import { ketuk, kotak, titik } from './layar.js';
import { CARA, LEBAR, MAIN, TINGGI } from './tantangan-main.js';
import { gambarkan } from './tantangan-gambar.js';

// Tantangan di tengah misi: kartu penjelasan, permainannya, lalu kartu hasil. Dijalankan oleh tangkas.js, jadi ikut berhenti kalau game dijeda.
// Gagal tidak pernah menutup misi: hasilnya saja yang berbeda. Kalau gagal, boleh mengulang sekali.
export const ULANG = 1;
const ATAS = 30, sentuh = () => HP || !!globalThis.document?.body.classList.contains('touch');
/** Kalimat caranya, dengan [ ] menjadi gambar tombol. */
const tulisCara = (p, teks) => p.replaceChildren(...teks.split(/(\[[^\]]+\])/).filter(Boolean).map((t) => { if (t[0] !== '[') return document.createTextNode(t); const k = document.createElement('kbd'); k.textContent = t.slice(1, -1); return k; }));
export const caranya = (spek, hp) => CARA[spek.kota ?? (spek.jenis === 'periksa' && spek.pasangan ? 'pasangan' : spek.jenis)][hp ? 1 : 0];

/** @param bunyi nama ke fungsi. latar(jenis, selesai): memutar kegiatan pemain di belakang papannya sampai selesai() benar; mengembalikan janji. */
export function buatTantangan({ tangkas, wadah, bunyi = {}, latar = null, acak = Math.random }) {
  const $ = (q) => wadah.querySelector(q), kanvas = $('canvas'), c = kanvas.getContext('2d'), lembar = $('.lembar'), judul = $('h2'), isi = $('.isi'), cara = $('.cara-main'), ya = $('.ya'), lagi = $('.lagi'), jari = new Map(), tekan = new Set();
  let kini = null, ketukan = [], tekanan = false, geser = null, nomor = 0, skala = 1, geserX = 0, geserY = 0, lebar = 0, tinggi = 0, T = 0, gambarLalu = 0;      // kini: { spek, s, fase: 'cara' | 'main' | 'hasil', sisa, hasil }
  const ke = (e) => { const [x, y] = titik(e), k = kotak(wadah); return [(x - k.left - geserX) / skala, (y - k.top - geserY) / skala]; };
  wadah.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return void e.stopPropagation(); e.stopPropagation(); if (kini?.fase !== 'main') return; const p = ke(e); jari.set(e.pointerId, p); ketukan.push(p); wadah.setPointerCapture?.(e.pointerId); });
  wadah.addEventListener('pointermove', (e) => { if (jari.has(e.pointerId) || e.pointerType === 'mouse' && kini?.fase === 'main') { const p = ke(e); if (jari.has(e.pointerId)) jari.set(e.pointerId, p); else kini.tetikus = p; } });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) wadah.addEventListener(n, (e) => jari.delete(e.pointerId));
  wadah.addEventListener('contextmenu', (e) => e.preventDefault());
  function ukur() {
    const w = wadah.clientWidth, h = wadah.clientHeight, r = Math.min(devicePixelRatio || 1, HP ? 1.5 : 2), lw = Math.round(w * r), lh = Math.round(h * r); if (kanvas.width !== lw || kanvas.height !== lh) { kanvas.width = lw; kanvas.height = lh; } lebar = w; tinggi = h;
    skala = Math.min((w - 24) / LEBAR, (h - 62) / (TINGGI + ATAS), 1.9); geserX = (w - LEBAR * skala) / 2; geserY = 50 + Math.max(0, (h - 62 - (TINGGI + ATAS) * skala) * .62) + ATAS * skala; return r;
  }
  function gambar() {
    const n = performance.now(); if (n - gambarLalu < 12 || !kini.s) return; gambarLalu = n; const r = ukur(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, kanvas.width, kanvas.height); if (kini.fase === 'cara') return;
    c.setTransform(skala * r, 0, 0, skala * r, geserX * r, geserY * r); gambarkan(kini.spek.jenis, c, kini.s, kini.spek, T);
  }
  const bersihkan = () => { jari.clear(); tekan.clear(); ketukan = []; tekanan = false; geser = null; nomor = 0; if (kini) kini.tetikus = null; };
  function kartu(fase) {
    kini.fase = fase; bersihkan(); wadah.dataset.fase = fase; lembar.hidden = fase === 'main'; if (fase === 'main') return; const { spek, hasil } = kini; lembar.className = `lembar ${fase === 'hasil' ? hasil.menang ? 'baik' : 'buruk' : ''}`;
    judul.textContent = fase === 'cara' ? spek.judul : hasil.menang ? 'Berhasil!' : 'Belum berhasil'; isi.textContent = fase === 'cara' ? spek.isi : (hasil.menang ? spek.menang : spek.kalah) ?? ''; cara.hidden = fase !== 'cara'; if (fase === 'cara') tulisCara(cara, caranya(spek, sentuh()));
    ya.firstChild.textContent = fase === 'cara' ? 'Mulai ' : 'Lanjut '; lagi.hidden = fase === 'cara' || hasil.menang || kini.sisa <= 0; (lagi.hidden ? ya : lagi).focus({ preventScroll: true }); if (fase === 'hasil') (bunyi[hasil.menang ? 'koin' : 'keluar'])?.();
  }
  const mulaiMain = () => { kini.s = MAIN[kini.spek.jenis](kini.spek, acak); kini.selesaiT = 0; kartu('main'); };
  const maju = () => { if (!kini) return; if (kini.hanya) { bunyi.ketuk?.(); kini.tutup = true; kini.jawab = 'ya'; } else if (kini.fase === 'cara') { bunyi.ketuk?.(); mulaiMain(); } else if (kini.fase === 'hasil') kini.tutup = true; }, ulang = () => { if (kini?.fase !== 'hasil' || lagi.hidden) return; if (kini.hanya) { kini.tutup = true; kini.jawab = 'lagi'; return; } kini.sisa--; mulaiMain(); };
  ketuk(ya, maju); ketuk(lagi, ulang);
  const PANAH = { KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0], KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1] }, TEKAN = ['Space', 'Enter', 'KeyE'];
  function masukan() {
    const l = [...jari.values()], ada = (...k) => k.some((q) => tekan.has(q)), [x, y] = l[0] ?? kini.tetikus ?? [0, 0], spasi = TEKAN.some((k) => tekan.has(k)), parkir = kini.spek.jenis === 'parkir', stop = ([a, b]) => Math.hypot(a - 320, b - 262) < 44, sisi = l.filter((p) => !(parkir && stop(p)));
    const m = { kiri: ada('KeyA', 'ArrowLeft') || sisi.some(([a]) => a < LEBAR / 2), kanan: ada('KeyD', 'ArrowRight') || sisi.some(([a]) => a >= LEBAR / 2), atas: ada('KeyW', 'ArrowUp'), bawah: ada('KeyS', 'ArrowDown'), tahan: spasi || l.length > 0, tekan: tekanan, stop: tekanan || ketukan.some(stop), jari: l.length > 0 || !!kini.tetikus, x, y, ketuk: ketukan, geser, nomor };
    ketukan = []; tekanan = false; geser = null; nomor = 0; return m;
  }
  const papan = {
    mulai() { wadah.hidden = false; T = 0; ukur(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, kanvas.width, kanvas.height); kartu(kini.hasil ? 'hasil' : 'cara'); }, tutup() { wadah.hidden = true; bersihkan(); },
    tombol(kode, turun) {
      if (!kini) return false; if (!turun) { tekan.delete(kode); return true; }
      if (kini.fase !== 'main') { if (TEKAN.includes(kode)) (document.activeElement === lagi ? ulang : maju)(); else if (PANAH[kode] && !lagi.hidden) (document.activeElement === lagi ? ya : lagi).focus({ preventScroll: true }); return true; }
      if (kode === 'Escape') return false; tekan.add(kode); if (TEKAN.includes(kode)) tekanan = true; if (PANAH[kode]) { geser = PANAH[kode]; kini.tetikus = null; } if (/^(Digit|Numpad)[1-9]$/.test(kode)) nomor = Number(kode.at(-1)); return true;
    },
    update(dt) {
      T += dt; if (kini.tutup) return { hasil: kini.jawab ?? kini.hasil };
      if (kini.fase === 'main' && dt) { const { s } = kini; if (!s.usai) { s.langkah(dt, masukan()); if (s.bunyi) { bunyi[s.bunyi]?.(); s.bunyi = null; } } else if ((kini.selesaiT += dt) > .55) { kini.hasil = s.usai; kartu('hasil'); } }
      gambar(); return {};
    },
  };
  return {
    get kini() { return kini; }, mulai: maju, papan,
    /** Selesaikan sekarang juga, untuk uji dan pemain otomatis. */
    selesaikan(menang = true, nilai = menang ? 1 : 0) { if (!kini) return; kini.hasil = { menang, nilai }; kini.tutup = true; },
    /** Kartunya saja, untuk bagian yang dimainkan di kota: penjelasan sebelum mulai, atau hasilnya. Selesai dengan 'ya' atau 'lagi'. */
    async kartu(spek, hasil = null, boleh = false) {
      if (kini) return 'ya'; kini = { spek, fase: hasil ? 'hasil' : 'cara', sisa: boleh ? 1 : 0, s: null, hasil, hanya: true }; tangkas.buka();
      try { return await tangkas.papan(papan, { judul: '', titik: 0 }) ?? 'ya'; } finally { kini = null; tangkas.tutup(); }
    },
    /** Mainkan satu tantangan. Selalu selesai dengan { menang, nilai }. Tombol Berhenti berarti menyerah. */
    async main(spek) {
      if (kini) return { menang: true, nilai: .5 }; kini = { spek, fase: 'cara', sisa: spek.ulang ?? ULANG, s: null, hasil: null }; let beres = false; tangkas.buka(); const layar = spek.latar && latar ? Promise.resolve(latar(spek.latar, () => beres)).catch(() => false) : null;
      try { return await tangkas.papan(papan, { judul: '', titik: 0 }) ?? kini.hasil ?? { menang: false, nilai: 0, menyerah: true }; } finally { beres = true; kini = null; tangkas.tutup(); await layar; }
    },
  };
}
