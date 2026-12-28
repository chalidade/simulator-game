// Tanda tujuan yang melayang di layar. Bentuk, ukuran, dan tulisannya mengikuti jenis quest, bukan cuma warnanya.
import { JENIS } from './quest.js';

const el = (tag) => document.createElement(tag);
/** Baris kedua tanda. Tanpa jenis (motor, kamar, warung): hanya jaraknya. */
export const ketTanda = (jenis, meter) => (JENIS[jenis] ? `${JENIS[jenis].nama}, ${meter} m` : `${meter} m`);
/** Kelas tampilan: utama paling mencolok, misi dan sampingan satu keluarga, sisanya polos. */
export const rupaTanda = (jenis) => (JENIS[jenis] ? jenis === 'misi' ? 'sampingan' : jenis : 'arah');
/** Yang utama selalu di depan, supaya tidak tergeser oleh yang lain. */
export const urutTanda = (l) => [...l].sort((a, b) => (b[3] === 'utama') - (a[3] === 'utama'));

export function buatTanda(wadah) {
  const e = el('div'), i = el('i'), t = el('span'), nama = el('b'), ket = el('small'); let kunci = ''; e.className = 'tanda arah'; e.hidden = true; t.append(nama, ket); e.append(i, t); wadah.append(e);
  /** Isi baru hanya ditulis kalau berubah. */
  return { e, isi(teks, meter, jenis) { const k = `${teks}|${meter}|${jenis}`; if (k === kunci) return; kunci = k; e.className = `tanda ${rupaTanda(jenis)}`; i.textContent = JENIS[jenis]?.tanda ?? ''; nama.textContent = teks; ket.textContent = ketTanda(jenis, meter); } };
}
