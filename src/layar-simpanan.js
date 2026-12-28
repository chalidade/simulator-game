import { rp } from './data.js';
import { POSTER, idPoster, namaPoster } from './poster.js';
import { Hari } from './state.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const kapan = (t) => new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
/** Tombol yang mengganti atau menghapus sesuatu: ditekan dua kali. */
function tombol(teks, lakukan, tanya, kelas) {
  const b = el('button', kelas, teks); let siap = 0;
  b.onclick = () => { if (!tanya || performance.now() - siap < 4000) return lakukan(); siap = performance.now(); b.textContent = tanya; b.classList.add('yakin'); setTimeout(() => { b.textContent = teks; b.classList.remove('yakin'); }, 4000); };
  return b;
}
export function ringkas(d) {
  const h = new Hari(structuredClone(d.s)), s = h.s;
  return { judul: s.ending ? `Ending: ${namaPoster(idPoster(s))}` : s.tamat ? `Hari ke-${s.hari} selesai` : `Hari ke-${s.hari}, jam ${h.jamTeks()}`, isi: `Uang ${rp(s.uang)}, utang ${rp(h.totalUtang())}` };
}

/**
 * Isi layar simpan dan muat, dipakai di menu, layar awal, dan layar akhir hari.
 * bermain: ada permainan yang akan terganti. larang: alasan belum boleh menyimpan, atau null. data: keadaan sekarang, atau null di layar awal.
 */
export function isiSimpanan(wadah, { arsip, data, bermain, larang, muat, ulangi, pesan }) {
  const segar = (p) => isiSimpanan(wadah, { arsip, data, bermain, larang, muat, ulangi, pesan: p }), ganti = bermain && 'Permainan sekarang diganti. Tekan lagi', kabar = el('p', 'arsip-kabar', pesan ?? larang ?? ''); kabar.setAttribute('role', 'status');
  const slot = el('ul', 'arsip-slot'); arsip.slot().forEach((d, n) => {
    const i = n + 1, r = d && ringkas(d), l = el('li', d ? '' : 'kosong'), t = el('div'), aksi = el('nav'); t.append(el('b', '', r ? r.judul : 'Kosong'), el('small', '', r ? `${r.isi}. Disimpan ${kapan(d.pada)}` : `Slot ${i}`));
    if (data && !larang) aksi.append(tombol(d ? 'Timpa' : 'Simpan di sini', () => segar(arsip.simpan(i, data()) ? `Tersimpan di slot ${i}.` : 'Browser ini menolak menyimpan. Penyimpanannya penuh atau diblokir.'), d && 'Isi lama hilang. Tekan lagi'));
    if (d) aksi.append(tombol('Muat', () => muat(d), ganti, 'utama'), tombol('Hapus', () => { arsip.hapus(i); segar(`Slot ${i} dikosongkan.`); }, 'Hapus slot ini? Tekan lagi', 'hapus'));
    l.append(el('i', '', String(i)), t, aksi); slot.append(l);
  });
  const awal = arsip.awal(), hari = el('div', 'arsip-hari'); for (const d of awal) { const b = tombol(`Hari ${d.s.hari}`, () => ulangi(d), ganti); b.title = ringkas(d).isi; hari.append(b); }
  const temu = arsip.endingku(), id = Object.keys(POSTER), ending = el('ul', 'arsip-ending'); for (const k of id) ending.append(el('li', temu.includes(k) ? 'ada' : '', temu.includes(k) ? namaPoster(k) : 'Belum ditemukan'));
  wadah.replaceChildren(el('h3', '', 'Slot simpanan'), kabar, slot, el('h3', '', 'Ulangi satu hari dari pagi'), el('p', '', awal.length ? 'Pilih hari yang mau kamu ulang, lalu coba keputusan yang lain. Slot di atas tidak ikut berubah.' : 'Pagi tiap hari yang kamu mainkan tersimpan otomatis di sini.'), hari,
    el('h3', '', `Ending yang kamu temukan: ${temu.filter((k) => id.includes(k)).length} dari ${id.length}`), ending);
}
