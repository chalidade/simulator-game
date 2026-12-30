import { rp } from './data.js';
import { besokLewat, ceritaLewat, jalani, ringkasan, sampaiJam, tanyaRencana, tutupLewat } from './lompat.js';

// Hari yang dilewati, diperlihatkan: tiap tanggal satu adegan pendek dengan tulisan tanggal, yang dikerjakan, dan uangnya. Ditutup kartu ringkasan. Hitungannya di lompat.js.
const $ = (q) => document.querySelector(q), tanda = (n) => `${n > 0 ? '+' : '−'}${rp(Math.abs(n))}`, el = (t, k, isi) => { const e = document.createElement(t); if (k) e.className = k; if (isi !== undefined) e.textContent = isi; return e; };
/** Tempat tiap adegan, supaya kotanya cocok dengan pekerjaannya: [x, z, arah]. Yang tidak ada di sini diputar di rumah. */
const DI = { narik: [14, 3.1, Math.PI / 2], angkat: [-46.5, 11.2, 0], parkir: [75, 4.2, 0], galon: [0, -7, 0], sapu: [0, -9, 0] };
const JAM = { duduk: [15, 17], sapu: [15.5, 17], parkir: [9, 13], angkat: [7, 11], narik: [8, 12], kantor: [9, 12], galon: [8, 11] };

/**
 * @param alat { hari() Hari sekarang, ajak(node, siapa), putar(jenis, pilihan) adegan kegiatan, dilewati() adegan terakhir dilewati pemain, gelap,
 *   pindah(tempat | null) pindahkan pemain dan segarkan kotanya; null: ke tempat tidurnya, dalam() kembalikan kota kalau baru keluar rumah }
 */
export function buatLompat({ hari, ajak, putar, dilewati, gelap, pindah, dalam }) {
  const kotak = $('#lewat'), kartu = $('#ringkas');
  function tulis(h) {
    const u = el('span'); if (h.masuk) u.append(el('b', 'masuk', tanda(h.masuk))); if (h.keluar) u.append(el('b', 'keluar', tanda(-h.keluar)));
    kotak.replaceChildren(el('strong', '', `Tanggal ${h.hari}`), el('p', '', h.kata), u); kotak.hidden = false;
  }
  /** Kartu di pagi hari main berikutnya: uang dulu dan sekarang, dari mana, dan ke mana. */
  const ringkas = (g, c) => new Promise((selesai) => {
    const r = ringkasan(g, c), [dulu, kini] = r.uang, l = el('ul'), n = el('div', 'r-uang'), t = el('button', '', `Bangun di hari ke-${g.s.hari}`); for (const [nama, uang] of r.baris) { const b = el('li', uang > 0 ? 'masuk' : 'keluar'); b.append(el('span', '', nama), el('b', '', tanda(uang))); l.append(b); }
    n.append(el('small', '', `Uangmu tadinya ${rp(dulu)}, sekarang`), el('strong', '', rp(kini))); const kiri = el('div'), kanan = el('div'); kiri.append(el('h2', '', r.judul), n, ...r.catatan.map((k) => el('p', '', k)), t); kanan.append(l.childElementCount ? l : el('p', '', 'Tidak ada uang masuk atau keluar.')); kartu.firstElementChild.replaceChildren(kiri, kanan);
    t.onclick = () => { kartu.hidden = true; selesai(); }; kartu.hidden = false; kartu.scrollTop = 0; t.focus({ preventScroll: true });
  });
  return {
    get sedang() { return !kartu.hidden || document.body.classList.contains('melompat'); },
    /** Mainkan semua hari yang dilewati. Selesai waktu pemain siap bangun di hari main berikutnya, atau waktu ceritanya tamat di tengah jalan. */
    async main() {
      const g = hari(), c = g.melompat; let rencana = 'keras', cepat = false, n = 0; document.body.classList.add('melompat');
      try {
        await ajak(tanyaRencana(g, (id) => { rencana = id; }));
        do {
          const q = ceritaLewat(g), h0 = `Tanggal ${g.s.hari}`, main = async (t) => { cepat = false; kotak.hidden = true; await gelap(h0, 500, () => pindah(t), dalam); await ajak(q.k.node(g), q.k.siapa ?? null); };
          if (q && !q.malam) { sampaiJam(g, q.k.titik.jam[0]); await main([...q.k.titik.di, 0]); }
          const h = jalani(g, rencana); if (!q?.malam) tutupLewat(g);
          if (!cepat) {
            const [a, b] = JAM[h.adegan]; await gelap('', 60, () => { pindah(DI[h.adegan] ?? null, a); tulis(h); }, dalam); const jadi = await putar(h.adegan, { dari: a * 60, ke: b * 60, kali: 1 + n, potong: n++, lama: 3.4, teks: h.kata }); if (!jadi) await new Promise((r) => setTimeout(r, 2200)); else cepat = dilewati();
          }
          if (q?.malam) { sampaiJam(g, 21); await main(null); tutupLewat(g); }
        } while (besokLewat(g));
        if (c.selesai) { await gelap('', 200, () => { kotak.hidden = true; }); await ringkas(g, c); }
      } finally { kotak.hidden = true; document.body.classList.remove('melompat'); }
    },
  };
}
