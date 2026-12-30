import { ketuk } from './layar.js';

// Permainan ketangkasan dengan satu tombol: main bola dan memancing. Satu layar bisa ditekan di mana saja, jadi nyaman di HP.
// Semua waktunya mengikuti langkah game, jadi ikut berhenti kalau game dijeda.
/** Letak jarum yang bolak-balik, 0 sampai 1. laju: putaran penuh tiap detik. */
export const letakJarum = (t, laju) => { const k = (t * laju) % 1; return k < .5 ? k * 2 : 2 - k * 2; };

export function buatTangkas({ kotak }) {
  const $ = (q) => kotak.querySelector(q), bar = $('.bar'), zona = $('.zona'), jarum = $('.jarum'), judul = $('.judul'), nilai = $('.nilai'), tombol = $('.tekan'), tulisan = tombol.querySelector('span');
  let kini = null, main = false, henti = false;      // kini: { t, lama, laju, bisa, selesai }
  const selesaikan = (v) => { const k = kini; kini = null; bar.hidden = true; tombol.classList.add('mati'); k.selesai(v); };
  const tekan = () => { if (kini?.bisa && kini.t > .12) selesaikan(kini.laju ? letakJarum(kini.t, kini.laju) : kini.t); };
  const mulai = (k) => new Promise((selesai) => { if (henti) return selesai(null); kini = { t: 0, ...k, selesai }; if (k.judul !== undefined) judul.textContent = k.judul; tulisan.textContent = k.tombol ?? ''; tombol.classList.toggle('mati', !k.bisa); });
  kotak.addEventListener('pointerdown', (e) => { if (!e.target.closest('.henti')) tekan(); }); ketuk($('.henti'), () => T.berhenti());
  addEventListener('keydown', (e) => { if (!main || kotak.hidden) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat || kini?.papan?.tombol(e.code, true)) return; if (e.code === 'Escape') T.berhenti(); else if (['Space', 'Enter', 'KeyE', 'KeyF', 'KeyG'].includes(e.code)) tekan(); }, true);
  addEventListener('keyup', (e) => kini?.papan?.tombol(e.code, false));
  const T = {
    /** Kamera selama bermain: { dari, lihat }. */
    sudut: null,
    /** Arah jalan pemain selagi mengambil ancang-ancang: [x, z] atau null. */
    arah: null,
    /** Dipanggil tiap langkah sesudah badan pemain digerakkan. */
    tiap: null,
    get di() { return main; }, get dihentikan() { return henti; }, tekan,
    buka() { main = true; henti = false; kotak.hidden = false; bar.hidden = true; judul.textContent = ''; nilai.replaceChildren(); },
    tutup() { main = false; kotak.hidden = true; T.sudut = T.arah = T.tiap = null; if (kini) selesaikan(null); },
    berhenti() { if (!main) return; henti = true; if (kini) selesaikan(null); },
    /** Jarum bolak-balik; mengembalikan letaknya waktu ditekan, atau null kalau pemain berhenti. hijau: [dari, sampai] yang harus dikenai. */
    jarum({ judul, tombol, laju = .7, hijau = null, tengah = false }) { bar.hidden = false; bar.classList.toggle('tengah', tengah); zona.hidden = !hijau; if (hijau) { zona.style.left = `${hijau[0] * 100}%`; zona.style.width = `${(hijau[1] - hijau[0]) * 100}%`; } jarum.style.left = '0%'; return mulai({ judul, tombol, laju, bisa: true, lama: 30 }); },
    /** Tunggu tekanan paling lama sekian detik; mengembalikan detik ditekan, atau null kalau tidak ditekan. */
    tunggu: (lama, judul, tombol) => mulai({ lama, judul, tombol, bisa: true }),
    /** Biarkan geraknya jalan sekian detik. */
    jeda: (lama, judul) => mulai({ lama, judul, bisa: false }),
    /** Permainan dengan papannya sendiri, misalnya gembok.js. Selesai dengan hasil papannya, atau null kalau pemain berhenti. */
    async papan(p, { judul, titik, sudah = 0 }) { bar.hidden = true; T.hasil(Array.from({ length: titik }, (_, i) => (i < sudah ? true : null))); p.mulai(undefined, sudah); try { return await mulai({ judul, bisa: false, lama: Infinity, papan: p, titik }); } finally { p.tutup(); } },
    /** Titik hasil: true berhasil, false gagal, null belum. */
    hasil(l) { nilai.replaceChildren(...l.map((v) => { const i = document.createElement('i'); i.className = v === null ? '' : v ? 'ya' : 'tidak'; return i; })); },
    update(dt) { if (!main) return; T.tiap?.(dt); if (!kini) return; kini.t += dt; if (kini.papan) { const o = kini.papan.update(dt); if (o.judul) judul.textContent = o.judul; if (o.titik) T.hasil(Array.from({ length: kini.titik }, (_, i) => (i < o.titik ? true : null))); if (o.hasil !== undefined) selesaikan(o.hasil); return; } if (kini.laju) jarum.style.left = `${letakJarum(kini.t, kini.laju) * 100}%`; if (kini.t >= kini.lama) selesaikan(null); },
    get letak() { return kini?.laju ? letakJarum(kini.t, kini.laju) : null; },
  };
  return T;
}
