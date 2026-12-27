import { DAGANGAN, LAPAK } from './usaha.js';
import { ATUR, ORANG, rp } from './data.js';
import { JUMLAH_MOMEN, MOMEN, TINGKAT } from './momen.js';
import { cariPesan } from './ponsel-data.js';
import { play } from './sound.js';

// Ponsel bekas Bapak. Waktu berhenti selama dibuka.
const $ = (q) => document.querySelector(q), el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const SIMPAN = 'gang-sempit-album';
/** Foto momen, disimpan di browser terpisah dari simpanan hari supaya tidak hilang waktu mengulang. */
export const album = { isi: (() => { try { return JSON.parse(localStorage.getItem(SIMPAN)) ?? {}; } catch { return {}; } })(), tambah(id, foto) { const k = document.createElement('canvas'); k.width = 360; k.height = 640; k.getContext('2d').drawImage(foto, 0, 0, 360, 640); this.isi[id] = k.toDataURL('image/jpeg', .72); try { localStorage.setItem(SIMPAN, JSON.stringify(this.isi)); } catch { /* penuh, atau jendela pribadi */ } }, banyak() { return MOMEN.filter((m) => this.isi[m.id]).length; } };

const IKON = { pesan: ['Pesan', '#1d7d4c', 'M4 5h16v11H10l-4 4v-4H4z'], peta: ['Peta', '#1762a8', 'M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 4.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z'], kamera: ['Kamera', '#a81d30', 'M8 5l1.5-2h5L16 5h4a1 1 0 0 1 1 1v13H3V6a1 1 0 0 1 1-1zm4 3a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z'], dompet: ['Dompet', '#6b3fa0', 'M3 6a2 2 0 0 1 2-2h12v3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2zm2 0v1h10V6zm11 6v3h5v-3z'], catatan: ['Catatan', '#8a6a1f', 'M5 2h14v20H5zM8 7v2h8V7zm0 4v2h8v-2zm0 4v2h5v-2z'] };

/** @param alat { hari(), peta(), foto(swafoto), tujuan(): string } */
export function buatPonsel({ hari, peta, foto, simpan }) {
  let kini = 'depan', obrolan = null, halaman = 'uang', pilih = null; const isi = $('#hp-isi');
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
    dompet() {
      const g = hari(), s = g.s, tab = el('div', 'hp-tab'); for (const [id, t] of [['uang', 'Uang'], ['utang', 'Utang'], ['usaha', 'Usaha']]) { const b = el('button', id === halaman ? 'on' : '', t); b.onclick = () => { halaman = id; pilih = null; gambar(); }; tab.append(b); }
      const besar = (n, cls) => el('p', `hp-saldo ${cls ?? ''}`, rp(n)), ul = el('ul');
      if (halaman === 'uang') { for (const [m, untuk, n] of s.catatan.slice(-9).reverse()) ul.append(baris(`${g.jamTeks(m)} ${untuk}`, `${n > 0 ? '+' : '−'}${rp(Math.abs(n))}`)); if (!ul.children.length) ul.append(baris('Belum ada uang yang lewat.', '')); return [tab, besar(s.uang), el('h3', '', 'Hari ini'), ul]; }
      if (halaman === 'usaha') return [tab, ...usaha(g, besar)];
      if (s.sewa.status === 'jalan') ul.append(baris('Sewa kamar, malam ini', rp(g.sisaSewa())));
      s.utang.forEach(([k, n, tempo], i) => { const li = baris(k, rp(n)), b = el('button', 'hp-bayar', s.uang >= n || n <= 20 ? 'Bayar' : `Cicil ${rp(20)}`); if (tempo) li.firstChild.append(el('small', '', `Jatuh tempo hari ke-${tempo}`)); b.disabled = s.uang < Math.min(n, 20) || !!s.buron; b.onclick = () => { g.lunasi(i, s.uang >= n ? n : 20); play.kata(); simpan(); gambar(); }; li.append(b); ul.append(li); });
      if (!ul.children.length) ul.append(baris('Tidak ada. Nikmati selagi bisa.', ''));
      return [tab, besar(g.totalUtang(), 'merah'), ul, ...pinjol(g)];
    },
    catatan() { const g = hari(), s = g.s, ul = el('ul'); if (s.sewa.status === 'jalan') ul.append(baris('Sewa kamar, malam ini', rp(g.sisaSewa()))); for (const [k, , tempo] of s.utang) if (tempo) ul.append(baris(k, `hari ke-${tempo}`)); if (!ul.children.length) ul.append(baris('Tidak ada yang jatuh tempo.', '')); return [el('h3', '', 'Sekarang'), el('p', '', g.tujuan()), el('h3', '', 'Yang jatuh tempo'), ul]; },
  };
  function usaha(g, besar) {
    const u = g.s.usaha, ul = el('ul'), hari = Object.entries(u.buku).slice(-7).reverse(), total = hari.reduce((a, [, n]) => a + n, 0), bon = u.bon.reduce((a, [, n]) => a + n, 0);
    if (!u.jenis) { if (!hari.length) return [el('p', '', `Belum punya usaha. Bang Udin di pasar menjual gerobak bekas, ${rp(ATUR.usaha.modal)}.`)]; ul.append(baris('Gerobakmu sudah dijual.', '')); } else for (const [k, v] of [[DAGANGAN[u.jenis].nama, LAPAK[u.tempat].nama], ['Izin usaha', u.izin === 'ada' ? 'ada' : u.izin ? 'sedang antre' : 'belum ada'], ['Bon pelanggan', bon ? rp(bon) : 'kosong']]) ul.append(baris(k, v));
    const buku = el('ul'); for (const [h, n] of hari) buku.append(baris(`Hari ke-${h}`, `${n < 0 ? '−' : '+'}${rp(Math.abs(n))}`)); if (!hari.length) buku.append(baris('Belum pernah buka.', ''));
    return [besar(Math.abs(total), total < 0 && 'merah'), el('p', 'hp-kecil', `${total < 0 ? 'Rugi' : 'Hasil'} tujuh hari buka terakhir, sesudah bahan dan upah`), ul, el('h3', '', 'Buku hasil'), buku];
  }
  /** Pilih jumlah, lalu ditanya untuk apa. Jawabannya dipakai orang untuk menyapa, bukan untuk menolak. */
  function pinjol(g) {
    const kotak = el('div', 'hp-pinjol'), lama = g.pinjaman(); kotak.append(el('b', '', 'SenyumCash'), el('small', '', 'Cair sepuluh detik. Menyesalnya menyusul.')); if (!g.bukaPinjol()) { kotak.append(el('p', '', 'Akunmu sedang diperiksa. Buka lagi besok.')); return [kotak]; }
    if (pilih !== null) {
      const [cair, kembali] = ATUR.pinjol.pilihan[pilih], n = g.cairPinjol(pilih); kotak.append(el('p', '', `${lama ? `${rp(cair)}, dipakai menutup yang lama. Sampai di tanganmu ${rp(n)}.` : `Dapat ${rp(cair)}.`} Kembali ${rp(kembali)} sebelum hari ke-${g.s.hari + ATUR.pinjol.tempo}, lalu naik 10% tiap minggu. Untuk apa?`));
      for (const [id, t] of [['usaha', 'Modal usaha'], ['hidup', 'Biaya hidup']]) { const b = el('button', '', t); b.onclick = () => { g.pinjol(pilih, id); pilih = null; play.kata(); simpan(); gambar(); }; kotak.append(b); } const x = el('button', 'batal', 'Tidak jadi'); x.onclick = () => { pilih = null; gambar(); }; kotak.append(x); return [kotak];
    }
    ATUR.pinjol.pilihan.forEach(([cair, kembali], i) => { const b = el('button', '', `Pinjam ${rp(cair)}`), kurang = g.cairPinjol(i) < 0; b.append(el('small', '', kurang ? 'tidak cukup menutup yang lama' : `kembali ${rp(kembali)}`)); b.disabled = kurang; b.onclick = () => { pilih = i; gambar(); }; kotak.append(b); }); return [kotak];
  }
  function percakapan(g) {
    const l = [el('p', 'hp-nama', ORANG[obrolan].nama)], balon = (t, saya) => { const p = el('p', saya ? 'balon saya' : 'balon', t); l.push(p); }; let akhir = null;
    for (const m of g.s.pesan) { const p = cariPesan(m.id); if (p.dari !== obrolan) continue; m.baca = true; l.push(el('p', 'hp-kecil', `Hari ke-${m.hari}, ${g.jamTeks(m.menit)}`)); balon(p.teks); if (m.balas >= 0 && m.balas !== null) { const b = p.balas[m.balas]; balon(b.t, true); if (b.jawab) balon(b.jawab); } if (m.balas === null) akhir = p; }
    if (akhir) { const kotak = el('div', 'hp-balas'); akhir.balas.forEach((b, i) => { const q = el('button', '', b.t), mahal = -(b.akibat?.uang ?? 0); q.disabled = mahal > g.s.uang; if (q.disabled) q.append(el('small', '', ' (uangmu kurang)')); q.onclick = () => { g.balasPesan(akhir.id, i); play.kata(); simpan(); gambar(); }; kotak.append(q); }); l.push(kotak); }
    return l;
  }
  function gambar(x) { $('#hp-judul').textContent = kini === 'depan' ? '' : kini === 'foto' ? 'Kamera' : IKON[kini][0]; $('#hp-kembali').hidden = kini === 'depan'; isi.className = kini; isi.replaceChildren(...LAYAR[kini](x)); isi.scrollTop = obrolan && kini === 'pesan' ? isi.scrollHeight : 0; lencana(); }
  function buka(id = 'depan') { kini = id; obrolan = null; pilih = null; if (id === 'peta') { kini = 'depan'; return peta(); } gambar(); }
  function lencana() { const n = hari()?.belumDibaca() ?? 0, e = $('#hp-baru'); e.hidden = !n; e.textContent = n; }
  $('#hp-kembali').onclick = () => { if (kini === 'pesan' && obrolan) { obrolan = null; gambar(); } else buka(kini === 'foto' ? 'kamera' : 'depan'); };
  return { buka, lencana };
}
