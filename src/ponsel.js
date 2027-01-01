import { DAGANGAN, LAPAK } from './usaha.js';
import { JUALAN_LAPAK } from './usaha-besar.js';
import { TINGKAT as TINGKAT_USAHA, modalTerbuka } from './usaha-tumbuh.js';
import { KANTOR } from './kantor-data.js';
import { ambilIjazah, izin, kapanGajian, lamar, lawanPalsu, lowongan, lowonganHari, takBisaIzin, takBisaLamar, undurDiri } from './kantor.js';
import { ATUR, ORANG, rp } from './data.js';
import { JUMLAH_MOMEN, MOMEN, TINGKAT } from './momen.js';
import { cariPesan } from './ponsel-data.js';
import { belumDiputar, dengarkan } from './pesan-suara.js';
import { lamaKalimat, putarPesan } from './suara.js';
import { TITIPAN, takBisaTitip } from './jajanan.js';
import { play } from './sound.js';
import { DICARI } from './ui.js';
import { JENJANG, KARIER, driverAda, rataBintang, targetKarier } from './jenjang.js';
import { GELAP, JENJANG_GELAP, TINGKAT_GELAP, WILAYAH } from './gelap-data.js';
import { KATA_BAGIAN, aturAnak, bawaSenjata, punyaSenjata, takBisaTelepon, targetGelap, teleponDalam } from './gelap.js';
import { PENJUAL_KENDARAAN, barangnya, hentiNarik, mulaiNarik, punyaKendaraan, takBisaNarik } from './milik.js';

// Ponsel bekas Bapak. Waktu berhenti selama dibuka.
const $ = (q) => document.querySelector(q), el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const SIMPAN = 'gang-sempit-album';
/** Foto momen, disimpan di browser terpisah dari simpanan hari supaya tidak hilang waktu mengulang. */
export const album = { isi: (() => { try { return JSON.parse(localStorage.getItem(SIMPAN)) ?? {}; } catch { return {}; } })(), tambah(id, foto) { const k = document.createElement('canvas'); k.width = 360; k.height = 640; k.getContext('2d').drawImage(foto, 0, 0, 360, 640); this.isi[id] = k.toDataURL('image/jpeg', .72); try { localStorage.setItem(SIMPAN, JSON.stringify(this.isi)); } catch { /* penuh, atau jendela pribadi */ } }, banyak() { return MOMEN.filter((m) => this.isi[m.id]).length; } };

const IKON = { pesan: ['Pesan', '#1d7d4c', 'M4 5h16v11H10l-4 4v-4H4z'], peta: ['Peta', '#1762a8', 'M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 4.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z'], kamera: ['Kamera', '#a81d30', 'M8 5l1.5-2h5L16 5h4a1 1 0 0 1 1 1v13H3V6a1 1 0 0 1 1-1zm4 3a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z'], dompet: ['Dompet', '#6b3fa0', 'M3 6a2 2 0 0 1 2-2h12v3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2zm2 0v1h10V6zm11 6v3h5v-3z'], loker: ['Loker', '#0f7c8a', 'M9 3h6a2 2 0 0 1 2 2v2h4v13H3V7h4V5a2 2 0 0 1 2-2zm0 4h6V5H9zm-6 5v2h18v-2z'], titip: ['Titip', '#b5541a', 'M7 8V7a5 5 0 0 1 10 0v1h3l1 13H3L4 8zm2 0h6V7a3 3 0 0 0-6 0z'], kendaraan: ['Kendaraan', '#2f8fd8', 'M5 11l1.6-4.6A2 2 0 0 1 8.5 5h7a2 2 0 0 1 1.9 1.4L19 11a2 2 0 0 1 2 2v6h-3v-2H6v2H3v-6a2 2 0 0 1 2-2zm2.2 0h9.6L15.5 7h-7zM7 13a1.2 1.2 0 1 0 0 2.4A1.2 1.2 0 0 0 7 13zm10 0a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z'], gelap: ['Jalan gelap', '#33262b', 'M12 2l8 3v6c0 5.2-3.4 9.4-8 11-4.6-1.6-8-5.8-8-11V5zm0 4a3.4 3.4 0 0 0-2 6.1V16h4v-3.9A3.4 3.4 0 0 0 12 6z'], karier: ['Karier', '#c85f08', 'M3 21v-5h4v5zm7 0V11h4v10zm7 0V6h4v15zM4 11l6-6 3 2 5-5h-4V0h7v7h-2V4l-6 6-3-2-5 5z'], dicari: ['Dicari', '#8f1d1a', 'M12 7a5 5 0 0 1 5 5v5H7v-5a5 5 0 0 1 5-5zM4 19h16v3H4zM11 1.500h2v3.400h-2zM3.600 5.100 5 3.700l2.400 2.400L6 7.500zM19 3.700l1.400 1.400L18 7.500l-1.400-1.400z'], catatan: ['Catatan', '#8a6a1f', 'M5 2h14v20H5zM8 7v2h8V7zm0 4v2h8v-2zm0 4v2h5v-2z'] };

/** @param alat { hari(), peta(), foto(swafoto), tujuan(): string } */
export function buatPonsel({ dikejar = () => false, hari, peta, foto, simpan, titip, lamaTitip, luar, tandai }) {
  let kini = 'depan', obrolan = null, halaman = 'uang', pilih = null, putaran = null; const isi = $('#hp-isi');
  const baris = (a, b) => { const li = el('li'); li.append(el('span', '', a), el('b', '', b)); return li; };
  const LAYAR = {
    depan() {
      const g = hari(), n = g.belumDibaca(), kotak = el('div', 'ikon'); for (const [id, [nama, warna, bentuk]] of Object.entries(IKON)) { if (id === 'gelap' && !Object.keys(g.s.gelap.capai).length || id === 'dicari' && !g.bisaMaaf()) continue; const b = el('button'); b.innerHTML = `<i style="background:${warna}"><svg viewBox="0 0 24 24"><path fill="#fff" fill-rule="evenodd" d="${bentuk}"/></svg></i>`; b.append(el('span', '', nama)); if (id === 'pesan' && n) b.append(el('em', '', String(n))); b.onclick = () => buka(id); kotak.append(b); }
      return [el('p', 'hp-jam', g.jamTeks()), el('p', 'hp-hari', `Hari ke-${g.s.hari}`), kotak];
    },
    pesan() {
      const g = hari(), s = g.s; if (obrolan) return percakapan(g); const l = [...new Set([...s.pesan].reverse().map((m) => cariPesan(m.id).dari))];
      if (!l.length) return [el('p', 'hp-kosong', 'Belum ada pesan.')];
      return l.map((dari) => { const m = s.pesan.filter((q) => cariPesan(q.id).dari === dari), b = el('button', 'hp-orang'), baru = m.filter((q) => !q.baca).length; const i = el('i', '', ORANG[dari].nama[0]); i.style.background = ORANG[dari].warna; const t = el('span'); t.append(el('b', '', ORANG[dari].nama), dari === 'ibu' && belumDiputar(s).length ? el('small', 'belum', `${belumDiputar(s).length} pesan suara belum diputar`) : el('small', '', m.at(-1).teks ?? cariPesan(m.at(-1).id).teks)); b.append(i, t); if (baru) b.append(el('em', '', String(baru))); b.onclick = () => { obrolan = dari; gambar(); }; return b; });
    },
    peta() { peta(); return []; },
    /** Kenapa pemain dicari, dan semua cara menurunkannya. Di sini juga bisa langsung minta maaf. */
    dicari() {
      const g = hari(), s = g.s, n = g.tingkatCatatan(); if (!g.bisaMaaf()) return [el('p', 'hp-kosong', 'Kamu tidak dicari siapa-siapa.')];
      const harga = g.hargaMaaf() + ATUR.dicari.lewatPonsel, halangan = dikejar() ? 'Kamu sedang dikejar. Lari dulu.' : s.uang < harga ? 'Uangmu belum cukup' : null, b = el('button', '', `Titip maaf lewat Pak RT, ${rp(harga)}`); b.append(el('small', '', halangan ?? 'Langsung tidak dicari lagi')); b.disabled = !!halangan; b.onclick = () => { g.mintaMaaf(true); play.kata(); simpan(); gambar(); };
      const kotak = el('div', 'hp-pinjol'), ul = el('ul'); kotak.append(el('b', '', DICARI[n] || 'Ada yang melapor ke polisi')); if (n) kotak.append(el('p', '', `Tingkat ${n} dari 5. Turun satu tingkat sesudah ${Math.ceil((1 - g.reda()) * (n === 1 ? ATUR.dicari.lupa : ATUR.dicari.reda[n]))} menit di jam game, asal kamu tidak dikejar.`)); kotak.append(b);
      for (const [a, c] of [['Diam di dalam rumah', 'dua kali lebih cepat'], ['Ganti baju di kamar', 'lebih cepat, dan tidak dikenali'], ['Berbuat baik ke warga', 'turun satu tingkat'], ['Temui Pak RT langsung', `minta maaf ${rp(g.hargaMaaf())}`], ...s.buron ? [['Pos polisi', `bayar denda ${rp(g.hargaMaaf())}`]] : [], ['Tidur sampai besok', 'hansip dan warga berhenti mencari']]) ul.append(baris(a, c));
      return [kotak, el('h3', '', 'Cara lain menurunkannya'), ul];
    },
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
      if (s.sewa.status === 'jalan') { const li = baris(s.rumah.id === 4 ? 'Cicilan rumah, malam ini' : 'Sewa kamar, malam ini', rp(g.sisaSewa())), b = el('button', 'hp-bayar', 'Bayar'); b.disabled = s.uang < g.sisaSewa(); b.onclick = () => { g.bayarSewa(g.sisaSewa()); play.kata(); simpan(); gambar(); }; li.append(b); ul.append(li); }
      s.utang.forEach(([k, n, tempo], i) => { const li = baris(k, rp(n)), b = el('button', 'hp-bayar', s.uang >= n || n <= 20 ? 'Bayar' : `Cicil ${rp(20)}`); if (tempo) li.firstChild.append(el('small', '', `Jatuh tempo hari ke-${tempo}`)); b.disabled = s.uang < Math.min(n, 20) || !!s.buron; b.onclick = () => { g.lunasi(i, s.uang >= n ? n : 20); play.kata(); simpan(); gambar(); }; li.append(b); ul.append(li); });
      if (!ul.children.length) ul.append(baris('Tidak ada.', ''));
      return [tab, besar(g.totalUtang(), 'merah'), ul, ...pinjol(g)];
    },
    loker() {
      const g = hari(), s = g.s, K = s.kantor, k = K.kerja, l = [], tombol = (t, aksi, kunci, ket) => { const b = el('button', '', t); if (kunci || ket) b.append(el('small', '', kunci || ket)); b.disabled = !!kunci; b.onclick = () => { aksi(); play.kata(); simpan(); gambar(); }; return b; };
      if (k) {
        const L = lowongan(k.id), ul = el('ul'), kotak = el('div', 'hp-pinjol kerja'); for (const [a, b] of [['Gaji sehari', rp(k.gaji)], [`Terkumpul, cair ${kapanGajian(k.id)}`, rp(Math.max(0, k.tunggak))], ['Surat peringatan', `${k.sp} dari ${KANTOR.sp.maks}`], ['Telat', `${k.telat} kali`], ['Kinerja', k.kinerja >= 8 ? 'dipuji' : k.kinerja >= 4 ? 'aman' : 'dibicarakan']]) ul.append(baris(a, b));
        kotak.append(el('b', '', 'Tidak bisa masuk?'), tombol('Izin sakit', () => izin(g, false), takBisaIzin(g), 'tidak digaji hari itu'), tombol('Izin, pakai surat klinik', () => izin(g, true), takBisaIzin(g) || s.uang < KANTOR.suratSakit.harga && 'Uangmu kurang', rp(KANTOR.suratSakit.harga)));
        if (pilih === 'keluar') kotak.append(tombol('Ya, saya berhenti', () => { undurDiri(g); pilih = null; }, false, 'gaji terkumpul dibayar'), tombol('Tidak jadi', () => { pilih = null; })); else kotak.append(tombol('Mengundurkan diri', () => { pilih = 'keluar'; }));
        return [el('h3', '', `${L.posisi}, ${L.perusahaan}`), el('p', 'hp-kecil', s.hari < k.mulai ? `Mulai hari ke-${k.mulai}, jam 08.00` : 'Senin sampai Jumat, jam 08.00 sampai 17.00. Bolos tanpa izin dapat SP.'), ul, kotak];
      }
      if (K.ijazah) { const kotak = el('div', 'hp-pinjol kerja'); kotak.append(el('b', '', 'Ijazahmu ditahan'), tombol('Tebus', () => ambilIjazah(g, true), s.uang < KANTOR.ijazah.tebus && 'Uangmu kurang', rp(KANTOR.ijazah.tebus)), tombol(K.ijazah.lapor === null ? 'Lapor ke dinas' : 'Tanya lagi ke dinas', () => ambilIjazah(g, false), K.ijazah.lapor !== null && s.hari - K.ijazah.lapor < KANTOR.ijazah.laporHari && `Diproses sampai hari ke-${K.ijazah.lapor + KANTOR.ijazah.laporHari}`, 'gratis, satu setengah jam')); l.push(kotak); }
      const daftar = lowonganHari(s); if (!daftar.length) return [el('p', 'hp-kosong', 'Belum ada lowongan baru. Coba lagi besok.')];
      const STATUS = { kirim: 'Terkirim, sedang ditinjau', tolak: 'Ditolak', lewat: 'Kamu tidak datang', tunggu: 'Sudah wawancara, tunggu kabar', kandas: 'Tidak lolos wawancara', terima: 'Pernah diterima', dipecat: 'Kamu sudah dipecat', bayar: 'Seragam dibayar. Kantornya tidak ada', lapor: 'Dilaporkan sebagai penipuan' };
      for (const L of daftar) {
        const q = K.lamar[L.id], kotak = el('div', 'hp-pinjol kerja'); kotak.append(el('b', '', L.posisi), el('small', '', `${L.perusahaan}. ${L.gaji ? `${rp(L.gaji)} sehari${L.id === 'sales' ? ' dan komisi' : ''}, cair ${kapanGajian(L.id)}` : 'Gaji besar, dibicarakan nanti'}`), el('p', '', L.iklan));
        if (q) kotak.append(el('p', 'hp-status', q.status === 'panggil' ? `Wawancara hari ke-${q.pada} jam ${String(q.jam).padStart(2, '0')}.00, di ruko Jalan Raya` : q.status === 'palsu' ? 'Selamat, Anda diterima! Tinggal bayar seragamnya.' : STATUS[q.status]));
        if (q?.status === 'palsu') kotak.append(tombol('Bayar seragam', () => lawanPalsu(g, true), s.uang < 300 && 'Uangmu kurang', rp(300)), tombol('Laporkan penipuan', () => lawanPalsu(g, false))); else if (!['panggil', 'tunggu', 'bayar', 'lapor'].includes(q?.status)) kotak.append(tombol(q ? 'Lamar lagi' : 'Lamar', () => lamar(g, L.id), takBisaLamar(g, L.id)));
        l.push(kotak);
      }
      return [el('p', 'hp-kecil', 'Paling banyak dua lamaran sehari. Balasannya satu atau dua hari, atau tidak sama sekali.'), ...l];
    },
    /** Jenjang ojek: yang sudah dicapai, yang dikejar, dan apa yang didapat. */
    karier() {
      const g = hari(), k = g.s.karier, target = targetKarier(g), ul = el('ol', 'hp-jenjang'), l = [];
      for (const J of JENJANG) { const sudah = k.capai[J.id], kini = target && J.nama === target.nama, li = el('li', sudah ? 'sudah' : kini ? 'kini' : ''); li.append(el('b', '', J.nama), el('small', '', sudah ? J.hasil : J.cara)); if (sudah) li.append(el('small', '', `Tercapai hari ke-${sudah}`)); if (kini && target.dari > 1) { const m = el('progress'); m.max = target.dari; m.value = target.maju; li.append(m, el('small', '', J.id === 'motor' ? `Uangmu ${rp(Math.max(0, g.s.uang))} dari ${rp(target.dari)}` : `${target.maju} dari ${target.dari} ${J.id === 'andalan' ? 'pesanan' : 'pelanggan tetap'}`)); } ul.append(li); }
      const data = el('ul'); data.append(baris('Rata-rata bintang', k.bintang.length ? rataBintang(g.s).toFixed(1).replace('.', ',') : 'belum ada'), baris('Pesanan selesai', String(k.order))); if (k.capai.andalan) data.append(baris('Tanda Driver Andalan', k.aktif ? 'aktif, ongkos naik 20 persen' : 'dicabut, naikkan bintang ke 4,5')); l.push(data);
      const a = k.armada, m = k.modal; if (a) { const n = driverAda(g.s), d = el('ul'); d.append(baris('Driver', n.length ? n.map((q) => q.nama).join(', ') : 'sudah berhenti semua'), baris('Setoran per motor', rp(KARIER.armada.setoran[a.setoran])), baris('Sisa cicilan motor', a.sisa ? rp(a.sisa) : 'lunas'), baris('Bagianmu sampai sekarang', rp(a.hasil))); l.push(el('h3', '', 'Motor yang kamu sewakan'), d); }
      if (m) { const d = el('ul'); d.append(baris('Sudah dikembalikan', m.utang ? 'jadi utang di Dompet' : `${rp(m.dibayar)} dari ${rp(KARIER.modal.kembali)}`)); l.push(el('h3', '', 'Modal dari Mbak Sinta'), d); }
      return [ul, ...l];
    },
    /** Jenjang jalan gelap: tangganya, senjata, anak buah, wilayah, dan orang dalam. Muncul sesudah tagihan pertama. */
    gelap() {
      const g = hari(), k = g.s.gelap, target = targetGelap(g), ul = el('ol', 'hp-jenjang'), l = [], kotak = (judul, ket) => { const q = el('div', 'hp-pinjol gelap'); q.append(el('b', '', judul)); if (ket) q.append(el('small', '', ket)); l.push(q); return q; };
      const tombol = (t, aksi, { on, kunci, ket } = {}) => { const b = el('button', on ? 'on' : '', t); if (kunci || ket) b.append(el('small', '', kunci || ket)); b.disabled = !!kunci; b.setAttribute('aria-pressed', String(!!on)); b.onclick = () => { aksi(); play.kata(); simpan(); gambar(); }; return b; };
      const kini = JENJANG_GELAP.findIndex((J) => !k.capai[J.id]); JENJANG_GELAP.forEach((J, i) => { const sudah = k.capai[J.id], li = el('li', sudah ? 'sudah' : i === kini ? 'kini' : ''); li.append(el('b', '', J.nama), el('small', '', sudah ? J.hasil : i <= kini + 1 ? J.cara : 'Belum kamu ketahui.')); if (sudah) li.append(el('small', '', `Tercapai hari ke-${sudah}`)); if (i === kini && target?.dari > 1 && !target.awas) { const m = el('progress'); m.max = target.dari; m.value = target.maju; li.append(m, el('small', '', `${target.maju} dari ${target.dari}`)); } ul.append(li); });
      if (target?.awas) l.push(el('p', 'hp-status', `${target.nama}: ${target.ket}`)); l.push(el('p', 'hp-kecil', k.tahap ? `Sekarang kamu ${TINGKAT_GELAP[k.tahap].toLowerCase()}. Makin tinggi, makin besar uangnya, dan makin jauh tetanggamu.` : 'Kamu sudah keluar dari jalan ini.'), ul);
      const punya = Object.keys(GELAP.senjata).filter((id) => punyaSenjata(g, id)); if (punya.length) { const q = kotak('Senjata', 'Kalau dibawa, orang lebih cepat menyerah, tapi polisi bisa menemukannya.'), t = el('div', 'tiga'); t.append(tombol('Simpan', () => bawaSenjata(g, null), { on: !k.bawa }), ...punya.map((id) => tombol(`Bawa ${GELAP.senjata[id].nama}`, () => bawaSenjata(g, id), { on: k.bawa === id }))); q.append(t); }
      for (const a of k.anak) { const q = kotak(a.nama, a.kesal > 1.5 ? 'Dia mulai kesal dengan bagiannya.' : 'Anak buahmu.'), t = el('div', 'tiga'), u = el('div', 'tiga'); GELAP.anak.bagian.forEach((n, i) => t.append(tombol(KATA_BAGIAN[i], () => aturAnak(g, a.nama, { bagian: i }), { on: a.bagian === i, ket: rp(n) }))); for (const [id, nama] of [['tagih', 'Menagih'], ['jaga', 'Jaga wilayah']]) u.append(tombol(nama, () => aturAnak(g, a.nama, { tugas: id }), { on: a.tugas === id })); q.append(el('small', '', 'Bagian tiap malam'), t, el('small', '', 'Tugas'), u); }
      const w = Object.entries(WILAYAH).filter(([id]) => k.wilayah[id]); if (w.length) { const d = el('ul'); for (const [id, W] of w) d.append(baris(`${W.nama}, sejak hari ke-${k.wilayah[id]}`, `${rp(W.hasil)} tiap malam`)); l.push(el('h3', '', 'Wilayahmu'), d); }
      if (k.dalam && !k.dalam.putus) kotak('Orang dalam', 'Dia bisa menghilangkan laporan tentang kamu, sekali sehari.').append(tombol('Telepon dia', () => teleponDalam(g), { kunci: takBisaTelepon(g) }));
      return l;
    },
    /** Kendaraan milik sendiri: di mana parkirnya, bensinnya, dan dipakai narik atau tidak. */
    kendaraan() {
      const g = hari(), s = g.s, l = [], tombol = (t, aksi, kunci, ket) => { const b = el('button', '', t); if (kunci || ket) b.append(el('small', '', kunci || ket)); b.disabled = !!kunci; b.onclick = () => { aksi(); play.kata(); simpan(); }; return b; };
      for (const [jenis, m] of Object.entries(s.milik)) if (m) {
        const kotak = el('div', 'hp-pinjol kerja'), nama = m.cicil ? 'Motor cicilan' : barangnya(g, jenis).nama; kotak.append(el('b', '', nama), el('small', '', jenis === 'sepeda' ? 'Tidak pakai bensin, tapi mengurangi tenaga' : `Bensin ${Math.round(m.bensin)} persen`), tombol('Tunjukkan tempat parkirnya', () => tandai(nama, [m.x, m.z])));
        if (jenis !== 'sepeda') kotak.append(s.narikSendiri === jenis ? tombol('Berhenti narik', () => { hentiNarik(g); gambar(); }, s.ojek && s.ojek.tahap !== 'tawar' && 'Selesaikan dulu pesananmu') : tombol(jenis === 'motor' ? 'Mulai ngojek' : 'Mulai narik taksi online', () => { mulaiNarik(g, jenis); gambar(); }, s.narikSendiri ? 'Berhenti dulu dari yang satunya' : takBisaNarik(g, jenis), 'uangnya untukmu semua, tanpa bayar sewa')); l.push(kotak);
      }
      const toko = el('div', 'hp-pinjol kerja'); toko.append(el('b', '', 'Tempat jual beli')); for (const [jenis, P] of Object.entries(PENJUAL_KENDARAAN)) toko.append(tombol(P.nama, () => tandai(P.nama, P.di), false, `${jenis} bekas`));
      return [el('p', 'hp-kecil', punyaKendaraan(g) ? 'Kendaraanmu tetap ada di tempat kamu parkir, juga sesudah ganti hari.' : 'Kamu belum punya kendaraan. Kalau uangnya cukup, beli di salah satu tempat ini.'), ...l, toko];
    },
    /** Makanan atau bensin diantar kurir ke tempat pemain berdiri. */
    titip() {
      const g = hari(), t = g.s.titip, kotak = el('div', 'hp-pinjol kerja');
      if (t) return [el('h3', '', TITIPAN[t.id].nama), el('p', '', t.datang ? 'Kurirnya sudah sampai di dekatmu. Bayar ke orangnya.' : `Sampai sekitar jam ${g.jamTeks(t.tiba)}. Kamu boleh jalan terus, dia menyusul.`)];
      if (!luar()) return [el('p', 'hp-kosong', 'Kurirnya tidak menemukan alamat ini. Keluar dulu ke jalan.')];
      const menit = lamaTitip(); kotak.append(el('b', '', 'Diantar ke tempatmu')); for (const [id, i] of Object.entries(TITIPAN)) { const kunci = takBisaTitip(g, id), b = el('button', '', i.nama); b.append(el('small', '', kunci || `${rp(i.harga)} + ongkir ${rp(i.ongkir)}`)); b.disabled = !!kunci; b.onclick = () => { titip(id); play.kata(); simpan(); gambar(); }; kotak.append(b); }
      return [kotak, el('p', 'hp-kecil', `Kira-kira ${menit} menit dari sini. Dibayar waktu sampai. Kalau tidak kamu temui sampai malam, namamu yang kena.`)];
    },
    catatan() { const g = hari(), s = g.s, ul = el('ul'); if (s.sewa.status === 'jalan') ul.append(baris(s.rumah.id === 4 ? 'Cicilan rumah, malam ini' : 'Sewa kamar, malam ini', rp(g.sisaSewa()))); for (const [k, , tempo] of s.utang) if (tempo) ul.append(baris(k, `hari ke-${tempo}`)); if (!ul.children.length) ul.append(baris('Tidak ada yang jatuh tempo.', '')); return [el('h3', '', 'Sekarang'), el('p', '', g.tujuan()), el('h3', '', 'Yang jatuh tempo'), ul]; },
  };
  function usaha(g, besar) {
    const u = g.s.usaha, ul = el('ul'), hari = Object.entries(u.buku).slice(-7).reverse(), total = hari.reduce((a, [, n]) => a + n, 0), bon = u.bon.reduce((a, [, n]) => a + n, 0);
    const D = JUALAN_LAPAK[g.s.lapak.jenis], m = g.s.kredit; if (D) ul.append(baris(`Lapak ${D.nama.toLowerCase()}`, 'Pasar Kapuk')); for (const t of Object.values(g.s.tokoku ?? {})) ul.append(baris(t.nama, `${t.jaga ? `stok ${t.stok} hari` : 'dijaga sendiri'}${t.sisa ? `, sisa cicilan ${rp(t.sisa)}` : ''}`)); if (m.ada) ul.append(baris('Motor kredit', m.rusak ? 'rusak, temui Mas Yanto' : m.diam ? 'belum jalan' : 'disewa Jaka'));
    if (!u.jenis) { if (!hari.length && !D && !m.ada) return [el('p', '', `Belum punya usaha. ${modalTerbuka(g) ? 'Bu Tini punya gerobak lama yang menganggur, temui dia di warung. ' : ''}Bang Udin di pasar menjual gerobak bekas, ${rp(ATUR.usaha.modal)}. Kalau modalnya sudah ${rp(ATUR.lapak.modal)}, ada lapak kosong di deretan depan.`)]; } else for (const [k, v] of [...TINGKAT_USAHA.slice(1).map((T, i) => [T.nama, i + 1 < u.tingkat ? 'sudah lewat' : i + 1 === u.tingkat ? u.merek ?? 'punyamu sekarang' : `${T.muka ? `muka ${rp(T.muka)}` : rp(T.harga)}, ${T.langganan} langganan`]), ['Langganan', `${u.langganan} orang`], ...(u.tingkat > 1 ? [['Bahan', `untuk ${u.bahan} hari`]] : []), ...(u.cicil ? [['Sisa cicilan', rp(u.cicil)]] : []), [DAGANGAN[u.jenis].nama, u.tingkat > 1 ? 'depan Konter Pulsa' : LAPAK[u.tempat].nama], ['Izin usaha', u.izin === 'ada' ? 'ada' : u.izin ? 'sedang antre' : 'belum ada'], ['Bon pelanggan', bon ? rp(bon) : 'kosong']]) ul.append(baris(k, v));
    const buku = el('ul'); for (const [h, n] of hari) buku.append(baris(`Hari ke-${h}`, `${n < 0 ? '−' : '+'}${rp(Math.abs(n))}`)); if (!hari.length) buku.append(baris('Belum pernah buka.', ''));
    return [besar(Math.abs(total), total < 0 && 'merah'), el('p', 'hp-kecil', `${total < 0 ? 'Rugi' : 'Hasil'} tujuh hari buka terakhir, sesudah bahan dan upah`), ul, el('h3', '', 'Buku hasil'), buku];
  }
  /** Pilih jumlah, lalu ditanya untuk apa. Jawabannya dipakai orang untuk menyapa, bukan untuk menolak. */
  function pinjol(g) {
    const kotak = el('div', 'hp-pinjol'), lama = g.pinjaman(); kotak.append(el('b', '', 'SenyumCash'), el('small', '', 'Cair sepuluh detik, tapi bunganya tinggi.')); if (!g.bukaPinjol()) { kotak.append(el('p', '', 'Akunmu sedang diperiksa. Buka lagi besok.')); return [kotak]; }
    if (pilih !== null) {
      const [cair, kembali] = ATUR.pinjol.pilihan[pilih], n = g.cairPinjol(pilih); kotak.append(el('p', '', `${lama ? `${rp(cair)}, dipakai menutup yang lama. Sampai di tanganmu ${rp(n)}.` : `Dapat ${rp(cair)}.`} Kembali ${rp(kembali)} sebelum hari ke-${g.s.hari + ATUR.pinjol.tempo}, lalu naik 10% tiap minggu. Untuk apa?`));
      for (const [id, t] of [['usaha', 'Modal usaha'], ['hidup', 'Biaya hidup']]) { const b = el('button', '', t); b.onclick = () => { g.pinjol(pilih, id); pilih = null; play.kata(); simpan(); gambar(); }; kotak.append(b); } const x = el('button', 'batal', 'Tidak jadi'); x.onclick = () => { pilih = null; gambar(); }; kotak.append(x); return [kotak];
    }
    ATUR.pinjol.pilihan.forEach(([cair, kembali], i) => { const b = el('button', '', `Pinjam ${rp(cair)}`), kurang = g.cairPinjol(i) < 0; b.append(el('small', '', kurang ? 'tidak cukup menutup yang lama' : `kembali ${rp(kembali)}`)); b.disabled = kurang; b.onclick = () => { pilih = i; gambar(); }; kotak.append(b); }); return [kotak];
  }
  /** Pesan suara: tombol putar, garis suara, dan tulisannya yang muncul sambil didengar. Kemajuannya disimpan di `putaran` supaya bisa dihentikan. */
  function balonSuara(g, m, p) {
    const b = el('div', `balon suara${m.putar ? '' : ' baru'}`), tombol = el('button', 'putar'), garis = el('span', 'garis'), detik = p.suara.reduce((a, t) => a + lamaKalimat(p.dari, t) + .45, 0), lama = el('small', '', `0.${String(Math.max(1, Math.round(detik))).padStart(2, '0')}`), kata = el('p');
    for (let i = 0; i < 26; i++) { const t = el('i'); t.style.height = `${22 + Math.abs(Math.sin(i * 1.9 + p.hari) * Math.cos(i * .7 + p.hari * 2)) * 78}%`; garis.append(t); }
    const tanda = (main) => { tombol.innerHTML = `<svg viewBox="0 0 24 24"><path fill="currentColor" d="${main ? 'M6 5h4v14H6zM14 5h4v14h-4z' : 'M7 4l13 8-13 8z'}"/></svg>`; tombol.setAttribute('aria-label', main ? 'Hentikan pesan suara' : 'Putar pesan suara'); }; tanda(false);
    const sampai = (n) => [...garis.children].forEach((t, i) => t.classList.toggle('on', i < n * 26)); kata.textContent = m.putar ? p.suara.join(' ') : ''; kata.hidden = !m.putar; sampai(0);
    tombol.onclick = () => {
      const ini = putaran?.id === m.id; hentikan(); if (ini) return; tanda(true); kata.hidden = false; kata.textContent = '';
      const berhenti = putarPesan(p.dari, p.suara, { tiap(i) { sampai((i + 1) / p.suara.length); kata.textContent = p.suara.slice(0, i + 1).join(' '); isi.scrollTop = Math.max(isi.scrollTop, b.offsetTop + b.offsetHeight - isi.clientHeight + 14); }, selesai() { putaran = null; dengarkan(g, m.id); simpan(); b.classList.remove('baru'); tanda(false); sampai(0); lencana(); } });
      putaran = { id: m.id, henti() { berhenti(); tanda(false); sampai(0); if (!m.putar) kata.hidden = true; else kata.textContent = p.suara.join(' '); } };
    };
    const atas = el('div'); atas.append(tombol, garis, lama); b.append(atas, kata); return b;
  }
  function hentikan() { const p = putaran; putaran = null; p?.henti(); }
  function percakapan(g) {
    const l = [el('p', 'hp-nama', ORANG[obrolan].nama)], balon = (t, saya) => { const p = el('p', saya ? 'balon saya' : 'balon', t); l.push(p); }; let akhir = null;
    for (const m of g.s.pesan) { const p = cariPesan(m.id); if (p.dari !== obrolan) continue; m.baca = true; l.push(el('p', 'hp-kecil', `Hari ke-${m.hari}, ${g.jamTeks(m.menit)}`)); if (p.suara) { l.push(balonSuara(g, m, p)); continue; } balon(m.teks ?? p.teks); if (p.balas.length && m.balas >= 0 && m.balas !== null) { const b = p.balas[m.balas]; balon(b.t, true); if (b.jawab) balon(b.jawab); } if (m.balas === null) akhir = p; }
    if (akhir) { const kotak = el('div', 'hp-balas'); akhir.balas.forEach((b, i) => { const q = el('button', '', b.t), mahal = -(b.akibat?.uang ?? 0); q.disabled = mahal > g.s.uang; if (q.disabled) q.append(el('small', '', ' (uangmu kurang)')); q.onclick = () => { g.balasPesan(akhir.id, i); play.kata(); simpan(); gambar(); }; kotak.append(q); }); l.push(kotak); }
    return l;
  }
  function gambar(x) { hentikan(); $('#hp-judul').textContent = kini === 'depan' ? '' : kini === 'foto' ? 'Kamera' : IKON[kini][0]; $('#hp-kembali').hidden = kini === 'depan'; isi.className = kini; isi.replaceChildren(...LAYAR[kini](x)); isi.scrollTop = obrolan && kini === 'pesan' ? isi.scrollHeight : 0; lencana(); }
  function buka(id = 'depan') { kini = id; obrolan = null; pilih = null; if (id === 'peta') { kini = 'depan'; return peta(); } gambar(); }
  function lencana() { const n = hari()?.belumDibaca() ?? 0, e = $('#hp-baru'); e.hidden = !n; e.textContent = n; }
  $('#hp-kembali').onclick = () => { if (kini === 'pesan' && obrolan) { obrolan = null; gambar(); } else buka(kini === 'foto' ? 'kamera' : 'depan'); };
  return { buka, lencana, hentikan };
}
