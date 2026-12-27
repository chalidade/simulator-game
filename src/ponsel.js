import { ORANG, rp } from './data.js';
import { JUMLAH_MOMEN, MOMEN, TINGKAT } from './momen.js';
import { cariPesan } from './ponsel-data.js';
import { play } from './sound.js';

// Ponsel bekas Bapak. Waktu berhenti selama dibuka.
const $ = (q) => document.querySelector(q), el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const SIMPAN = 'gang-sempit-album';
/** Foto momen, disimpan di browser terpisah dari simpanan hari supaya tidak hilang waktu mengulang. */
export const album = { isi: (() => { try { return JSON.parse(localStorage.getItem(SIMPAN)) ?? {}; } catch { return {}; } })(), tambah(id, foto) { const k = document.createElement('canvas'); k.width = 360; k.height = 640; k.getContext('2d').drawImage(foto, 0, 0, 360, 640); this.isi[id] = k.toDataURL('image/jpeg', .72); try { localStorage.setItem(SIMPAN, JSON.stringify(this.isi)); } catch { /* penuh, atau jendela pribadi */ } }, banyak() { return MOMEN.filter((m) => this.isi[m.id]).length; } };

const IKON = { pesan: ['Pesan', '#1d7d4c', 'M4 5h16v11H10l-4 4v-4H4z'], peta: ['Peta', '#1762a8', 'M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 4.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z'], kamera: ['Kamera', '#a81d30', 'M8 5l1.5-2h5L16 5h4a1 1 0 0 1 1 1v13H3V6a1 1 0 0 1 1-1zm4 3a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z'], catatan: ['Catatan', '#8a6a1f', 'M5 2h14v20H5zM8 7v2h8V7zm0 4v2h8v-2zm0 4v2h5v-2z'] };

/** @param alat { hari(), peta(), foto(swafoto), tujuan(): string } */
export function buatPonsel({ hari, peta, foto, simpan }) {
  let kini = 'depan', obrolan = null; const isi = $('#hp-isi');
  const baris = (a, b) => { const li = el('li'); li.append(el('span', '', a), el('b', '', b)); return li; };
  const LAYAR = {
    depan() {
      const g = hari(), n = g.belumDibaca(), kotak = el('div', 'ikon'); for (const [id, [nama, warna, bentuk]] of Object.entries(IKON)) { const b = el('button'); b.innerHTML = `<i style="background:${warna}"><svg viewBox="0 0 24 24"><path fill="#fff" fill-rule="evenodd" d="${bentuk}"/></svg></i>`; b.append(el('span', '', nama)); if (id === 'pesan' && n) b.append(el('em', '', String(n))); b.onclick = () => buka(id); kotak.append(b); }
      return [el('p', 'hp-jam', g.jamTeks()), el('p', 'hp-hari', `Hari ke-${g.s.hari}`), kotak];
    },
    pesan() {
      const g = hari(), s = g.s; if (obrolan) return percakapan(g); const l = [...new Set([...s.pesan].reverse().map((m) => cariPesan(m.id).dari))];
      if (!l.length) return [el('p', 'hp-kosong', 'Belum ada pesan. Iklan pinjaman pun belum.')];
      return l.map((dari) => { const m = s.pesan.filter((q) => cariPesan(q.id).dari === dari), b = el('button', 'hp-orang'), baru = m.filter((q) => !q.baca).length; const i = el('i', '', ORANG[dari].nama[0]); i.style.background = ORANG[dari].warna; const t = el('span'); t.append(el('b', '', ORANG[dari].nama), el('small', '', cariPesan(m.at(-1).id).teks)); b.append(i, t); if (baru) b.append(el('em', '', String(baru))); b.onclick = () => { obrolan = dari; gambar(); }; return b; });
    },
    peta() { peta(); return []; },
    kamera() {
      const a = el('div', 'hp-aksi'); for (const [t, s] of [['Ambil foto', false], ['Swafoto', true]]) { const b = el('button', '', t); b.onclick = () => foto(s); a.append(b); }
      const kotak = el('div', 'album'); MOMEN.forEach((m) => { const ada = album.isi[m.id], b = el(ada ? 'button' : 'div', '', ada ? undefined : '?'); if (ada) { const g = el('img'); g.src = ada; g.alt = m.nama; b.append(g); b.onclick = () => { kini = 'foto'; gambar(m); }; } b.title = ada ? m.nama : TINGKAT[m.langka][0]; b.style.borderColor = TINGKAT[m.langka][1]; kotak.append(b); }); for (let i = MOMEN.length; i < JUMLAH_MOMEN; i++) kotak.append(el('div', 'nanti', '?'));
      return [a, el('h3', '', `Album momen, ${album.banyak()} dari ${JUMLAH_MOMEN}`), kotak, el('p', 'hp-kecil', 'Momen muncul paling banyak sekali sehari. Tekan C atau tombol Foto waktu melihatnya.')];
    },
    foto(m) { const g = el('img', 'hp-foto'); g.src = album.isi[m.id]; g.alt = m.takarir; return [el('h3', '', m.nama), g]; },
    catatan() {
      const g = hari(), s = g.s, ul = el('ul'), u = el('ul'); u.append(...(s.sewa.status === 'jalan' ? [baris('Sewa kamar, malam ini', rp(g.sisaSewa()))] : []), ...s.utang.map(([k, n], i) => { const li = baris(k, rp(n)), b = el('button', 'hp-bayar', s.uang >= n ? 'Bayar' : `Cicil ${rp(20)}`); b.disabled = s.uang < Math.min(n, 20) || !!s.buron; b.onclick = () => { g.lunasi(i, s.uang >= n ? n : 20); play.kata(); simpan(); gambar(); }; li.append(b); return li; })); if (!u.children.length) u.append(baris('Tidak ada tagihan.', ''));
      for (const [m, untuk, n] of s.catatan.slice(-6).reverse()) ul.append(baris(`${g.jamTeks(m)} ${untuk}`, `${n > 0 ? '+' : '−'}${rp(Math.abs(n))}`)); if (!ul.children.length) ul.append(baris('Belum ada uang yang lewat.', ''));
      return [el('h3', '', 'Sekarang'), el('p', '', g.tujuan()), el('h3', '', 'Tagihan dan utang'), u, el('h3', '', 'Uang masuk dan keluar'), ul];
    },
  };
  function percakapan(g) {
    const l = [el('p', 'hp-nama', ORANG[obrolan].nama)], balon = (t, saya) => { const p = el('p', saya ? 'balon saya' : 'balon', t); l.push(p); }; let akhir = null;
    for (const m of g.s.pesan) { const p = cariPesan(m.id); if (p.dari !== obrolan) continue; m.baca = true; l.push(el('p', 'hp-kecil', `Hari ke-${m.hari}, ${g.jamTeks(m.menit)}`)); balon(p.teks); if (m.balas >= 0 && m.balas !== null) { const b = p.balas[m.balas]; balon(b.t, true); if (b.jawab) balon(b.jawab); } if (m.balas === null) akhir = p; }
    if (akhir) { const kotak = el('div', 'hp-balas'); akhir.balas.forEach((b, i) => { const q = el('button', '', b.t), mahal = -(b.akibat?.uang ?? 0); q.disabled = mahal > g.s.uang; if (q.disabled) q.append(el('small', '', ' (uangmu kurang)')); q.onclick = () => { g.balasPesan(akhir.id, i); play.kata(); simpan(); gambar(); }; kotak.append(q); }); l.push(kotak); }
    return l;
  }
  function gambar(x) { $('#hp-judul').textContent = kini === 'depan' ? '' : kini === 'foto' ? 'Kamera' : IKON[kini][0]; $('#hp-kembali').hidden = kini === 'depan'; isi.className = kini; isi.replaceChildren(...LAYAR[kini](x)); isi.scrollTop = obrolan && kini === 'pesan' ? isi.scrollHeight : 0; lencana(); }
  function buka(id = 'depan') { kini = id; obrolan = null; if (id === 'peta') { kini = 'depan'; return peta(); } gambar(); }
  function lencana() { const n = hari()?.belumDibaca() ?? 0, e = $('#hp-baru'); e.hidden = !n; e.textContent = n; }
  $('#hp-kembali').onclick = () => { if (kini === 'pesan' && obrolan) { obrolan = null; gambar(); } else buka(kini === 'foto' ? 'kamera' : 'depan'); };
  return { buka, lencana };
}
