import { targetTerdekat } from './usaha-tumbuh.js';
import { MAHIR, tingkatMahir } from './mahir.js';
import { STIKER, jumlahStiker } from './stiker.js';
import { catatanRahasia } from './rahasia-data.js';
import { catatanRantai } from './rantai.js';
import { ingatMisi } from './misi-data.js';
import { ADEGAN, ATUR, BARANG, ORANG, parkiran, penutup, rp } from './data.js';
import { BABAK, BUKTI, ENDING, buktiku, ceritaBerikut, ceritaHari } from './babak.js';
import { hariTuju } from './lompat.js';
import { HARI_MAIN, dimainkan, hariMainBerikut, urutanMain } from './hari-main.js';
import { JEJAK, JUMLAH_JEJAK, jejakku, teoriku } from './bapak.js';
import { ingatCerita } from './cerita.js';
import { NAMA_JALAN, arahan } from './jalan.js';
import { BANTU } from './jadwal-data.js';
import { cariKejadian } from './kejadian.js';
import { besok } from './quest.js';
import { POSTER, idPoster } from './poster.js';
import { ikonBarang } from './ikon-barang.js';
import { lokasi } from './peta.js';
import { isiSlot, sponsorAktif } from './sponsor.js';
import { play } from './sound.js';
import { diamkan, siapkan, ucapkan } from './suara.js';

export const $ = (q) => document.querySelector(q);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };

// "Didukung oleh" hanya muncul kalau slot layar sedang disewa; daftar lengkapnya di menu
{ const utama = isiSlot('layar'), tulis = (q, awal, daftar) => { const e = $(q); e.hidden = !daftar.length; e.replaceChildren(document.createTextNode(awal), ...daftar.flatMap((s, i) => { const a = el(s.tautan ? 'a' : 'span', '', s.nama); if (s.tautan) { a.href = s.tautan; a.target = '_blank'; a.rel = 'sponsored noopener'; } return i ? [document.createTextNode(', '), a] : [a]; })); };
  for (const q of ['#dukung-mulai', '#dukung-akhir']) tulis(q, 'Season ini didukung oleh ', utama ? [utama] : []); tulis('#dukung-menu', 'Sponsor: ', sponsorAktif()); }

// ---- HUD ------------------------------------------------------------------------
const last = {};
/** Siapa yang mencari pemain, untuk tiap banyaknya sirene. */
export const DICARI = ['', 'Orang melirikmu', 'Dicari warga', 'Dicari hansip', 'Dicari polisi', 'Dicari polisi, fotomu disebar'];
const put = (key, value, set) => { if (last[key] !== value) { last[key] = value; set(value); } };
const bar = (id, frac, low, nama) => put(id, `${Math.round(frac * 100)}|${low}`, () => { const b = $(id); b.querySelector('u').style.width = `${Math.max(0, Math.min(1, frac)) * 100}%`; b.classList.toggle('rendah', !!low); if (nama) b.setAttribute('aria-label', `${nama} ${Math.round(frac * 100)} persen`); });

/** Tujuan muncul beberapa detik waktu berubah, lalu menghilang. Tab atau tombol jam memunculkannya lagi. */
const LAMA_TUJUAN = 8; let sisaTujuan = 0, petunjukTujuan = 3, dulu = 0;
export function ingatkanTujuan() { sisaTujuan = LAMA_TUJUAN; }
function tujuan(teks) {
  put('tujuan', teks, (v) => { const e = $('#tujuan'); e.textContent = v; if (petunjukTujuan-- > 0) { const hp = document.body.classList.contains('touch'), k = el('small', '', hp ? 'Sentuh jam di kanan atas untuk melihat ini lagi' : 'Tekan '); if (!hp) k.append(el('kbd', '', 'Tab'), ' untuk melihat ini lagi'); e.append(k); } sisaTujuan = LAMA_TUJUAN; });
  const kini = performance.now(); if (!bicara.aktif) sisaTujuan -= Math.min(.1, (kini - dulu) / 1000); dulu = kini;      // tidak habis selagi orang bicara
  put('tujuanTampil', sisaTujuan > 0 && !!teks, (v) => $('#tujuan').classList.toggle('on', v));
}

/** Layar utama. Sewa, utang, dan hari ada di menu jeda; yang di sini hanya yang dibutuhkan sambil jalan. */
export function hud(g, laju = null, darah = 100, misi = null) {
  const s = g.s, ada = (id, nilai, low, nama) => { put(`${id}?`, nilai !== null, (v) => { $(id).hidden = !v; }); if (nilai !== null) bar(id, nilai, low, nama); };
  put('jam', misi?.jam ?? g.jamTeks(Math.floor(s.menit / 5) * 5), (v) => { $('#jam').textContent = v; }); put('uang', s.uang, (v) => { $('#uang b').textContent = rp(v); }); tujuan(misi?.tugas ?? g.tujuan());
  const t = misi ? null : targetTerdekat(g); put('target', t && `${t.nama}|${t.ket}|${Math.round(t.maju / t.dari * 100)}`, () => { const e = $('#target'); e.hidden = !t; if (!t) return; e.classList.toggle('awas', !!t.awas); e.firstElementChild.textContent = `${t.nama}: ${t.ket}`; e.querySelector('u').style.width = `${Math.max(0, Math.min(1, t.maju / t.dari)) * 100}%`; });
  bar('#b-tenaga', s.tenaga / 100, s.tenaga < 20, 'Tenaga'); bar('#b-sehat', s.sehat / 10, s.sehat < 4, 'Sehat');
  const isi = g.tangki().bensin; ada('#b-bensin', (s.pakaiMilik ? s.pakaiMilik !== 'sepeda' : s.motor.ada || s.sewaan?.jenis === 'mobil' || s.curian && s.pakaiCuri) ? isi / 100 : null, isi < 12, 'Bensin');
  const n = g.tingkat(); put('dicari', n, () => { const e = $('#dicari'); e.hidden = !n; e.setAttribute('aria-label', `${DICARI[n]}, tingkat ${n} dari 5`); e.lastElementChild.textContent = DICARI[n]; [...e.firstElementChild.children].forEach((x, i) => x.classList.toggle('on', i < n)); });
  const r = n && g.tingkatCatatan() ? g.reda() : null; ada('#b-reda', r, false, 'Mereda');
  const c = s.buron ? s.buron.curiga : s.lirik.n > 2 ? s.lirik.curiga : s.curian?.dicari ? s.curian.curiga : null; ada('#b-curiga', c, c > .6);
  put('batal', !!s.ojek && s.ojek.tahap !== 'tawar' && !s.pakaiCuri, (v) => { $('#batal').hidden = !v; });
  put('laju', laju === null ? null : Math.round(Math.abs(laju) * 3.6), (v) => { const e = $('#laju'); e.hidden = v === null; e.replaceChildren(`${v}`, el('small', '', 'km/jam')); });
  put('misi', misi?.bar?.[0] ?? null, (v) => { if (v) $('#b-misi span').textContent = v; }); ada('#b-misi', misi?.bar?.[1] ?? null, misi?.bar?.[2]);
  ada('#b-darah', darah < 99 && $('#duel').hidden ? darah / 100 : null, darah < 35);
}
/** Dua nyawa di atas layar selama mode bertarung. f: lawan yang dihadapi, atau null. */
export function layarLaga(f, darah, napas) {
  put('duel', f ? ORANG[f.id]?.nama ?? 'Orang lewat' : null, (v) => { $('#duel').hidden = !v; if (v) $('#d-lawan span').textContent = f.id === 'warga' ? 'Orang lewat' : v; }); if (!f) return;
  bar('#d-kamu .nyawa', darah / 100, darah < 35, 'Nyawamu'); bar('#d-kamu .napas', napas / 100, napas < 20, 'Napasmu'); bar('#d-lawan .nyawa', f.hp / f.maks, f.hp < f.maks * .35, 'Nyawa lawan');
}
export function uangBerubah(n) {
  const e = $('#selisih'); e.className = ''; void e.offsetWidth; e.textContent = `${n > 0 ? '+' : '−'}${Math.abs(n)}`; e.className = n > 0 ? 'naik' : 'turun';
  (n > 0 ? play.masuk : play.keluar)();
}
export function kabar(teks, nada) {
  const p = el('p', nada === 'biasa' ? '' : nada, teks), box = $('#kabar'); box.append(p);
  while (box.children.length > 2) box.firstChild.remove();
  setTimeout(() => p.remove(), 2600 + teks.length * 45); play.kabar();
}

/** Ucapan orang di sekitar pemain, tanpa menghentikan permainan. suara: rekaman siapa yang dipakai, untuk orang tanpa nama. */
let hilang;
export function celetuk(id, teks, suara = id) { const p = $('#celetuk'), b = el('b', '', ORANG[id].nama); b.style.color = ORANG[id].warna; p.replaceChildren(b, el('span', '', teks)); p.hidden = false; clearTimeout(hilang); hilang = setTimeout(() => { p.hidden = true; }, 2200 + teks.length * 55); if (!ucapkan(suara, teks)) play.kata(); }
/** Kartu pesanan ojol yang menunggu jawaban. */
export function tawaran(g) {
  const k = $('#pesanan'); k.hidden = !g; if (!g) return;
  const p = g.pesananOjek(), sisa = ATUR.lewati - g.s.dilewati;
  $('#p-jenis').textContent = { penumpang: 'Penumpang', makanan: 'Makanan', paket: 'Paket' }[p.jenis]; $('#p-ongkos').textContent = rp(g.tarifOjek());
  $('#p-rute').textContent = `${lokasi(p.dari).nama} ke ${lokasi(p.ke).nama}`; $('#p-isi').textContent = `${p.siapa ? ORANG[p.siapa].nama : p.barang}, ${Math.round(g.jarakOjek() / 10) * 10} meter`;
  const l = $('#lewati'); l.disabled = !sisa; l.firstChild.textContent = sisa ? `Lewati (sisa ${sisa}) ` : 'Tidak bisa lewat ';
}

// ---- dialogue --------------------------------------------------------------------
let langkah = null;
/** siapa: yang diajak bicara. sorot: yang sedang bicara, diikuti kamera. */
export const bicara = { aktif: false, siapa: null, sorot: null };
/** Play a dialogue node and everything it leads to. Resolves when the talk is over. */
export async function dialog(g, node, { ucap = () => {}, adegan = null, lompat = null, tempat = null, tantang = null } = {}) {
  const box = $('#dialog'), kata = $('#kata'), pilih = $('#pilihan'), lanjut = $('#lanjut'), kartu = $('#kartu');
  bicara.aktif = true; box.hidden = false;
  const putar = async (nama) => { if (!nama || !adegan) return; box.hidden = true; diamkan(); typeof nama === 'function' ? await nama() : await adegan(nama); box.hidden = false; };      // adegan di tengah percakapan
  while (node) {
    await putar(node.adegan); tempat?.(node.tempat ?? null); const opsi = (node.pilihan ?? []).filter(Boolean); siapkan([...node.baris.map(([s, t, suara = s]) => [suara, t]), ...opsi.map((x) => ['kamu', x.t])]);
    const sela = node.sesudahBaris ?? node.baris.length;      // adegan sesudah diputar setelah baris sebanyak ini
    for (let i = 0; i < node.baris.length; i++) {
      if (i === sela) await putar(node.sesudah);
      const [siapa, teks, suara = siapa] = node.baris[i], akhir = i === node.baris.length - 1;
      const o = ORANG[siapa];
      $('#siapa').textContent = o.nama; $('#siapa').style.color = o.warna;
      kata.className = siapa === 'layar' ? 'layar-teks' : '';
      kata.replaceChildren(...teks.split(/(\([^)]*\))/).filter(Boolean).map((t) => (t[0] === '(' && siapa !== 'layar' ? el('i', '', t) : document.createTextNode(t))));
      kartu.hidden = !(akhir && node.kartu);
      if (akhir && node.kartu) { const k = node.kartu, a = el('a', '', k.sumber); a.href = k.url; a.target = '_blank'; a.rel = 'noopener'; const p = el('p', '', `${k.isi} Sumber: `); p.append(a); kartu.replaceChildren(el('b', '', k.judul), p); }
      const lama = ucapkan(suara, teks); ucap(siapa, lama || Math.min(4, .5 + teks.length * .045), teks); if (!lama) play.kata();
      const pilihDiSini = akhir && opsi.length > 0;
      pilih.replaceChildren(); lanjut.hidden = pilihDiSini;
      if (!pilihDiSini) { lanjut.focus({ preventScroll: true }); await new Promise((r) => { langkah = { lanjut: r }; }); }
    }
    if (sela >= node.baris.length) await putar(node.sesudah); node.selesai?.();
    if (!opsi.length) break;
    const o = await new Promise((r) => {
      const daftar = opsi.map((x, i) => {
        const kurang = !!x.harga && !g.mampu(x.harga, x.pokok ? 'pokok' : 'biasa'), catat = !kurang && x.harga > g.s.uang, b = el('button'); b.disabled = !!x.kunci || kurang;
        const teks = el('span', '', x.t); if (x.jalur) teks.append(el('small', `jalur ${x.jalur}`, NAMA_JALAN[x.jalur])); b.append(el('kbd', '', String(i + 1)), teks); const ket = x.kunci || (x.harga ? `${rp(x.harga)}${kurang ? x.pokok ? ', tidak ada yang mau memberi kasbon lagi' : ', uangmu kurang' : catat ? `, ${rp(x.harga - g.s.uang)} jadi kasbon` : ''}` : ''); if (ket) b.append(el('em', '', ket));
        b.onclick = () => r(x); return b;
      });
      pilih.replaceChildren(...daftar); langkah = { nomor: (n) => daftar[n] && !daftar[n].disabled && daftar[n].click(), geser: (d) => { const bisa = daftar.filter((b) => !b.disabled), i = bisa.indexOf(document.activeElement); bisa[(i + d + bisa.length) % bisa.length]?.focus(); } };
      daftar.find((b) => !b.disabled)?.focus({ preventScroll: true });
    });
    langkah = null; diamkan();
    const kataku = ucapkan('kamu', o.t);      // pilihan yang berupa ucapan dibacakan dulu; bisa dilewati
    if (kataku) {
      $('#siapa').textContent = ORANG.kamu.nama; $('#siapa').style.color = ORANG.kamu.warna; kata.className = ''; kata.textContent = o.t.replace(/[“”]/g, ''); kartu.hidden = true; pilih.replaceChildren(); lanjut.hidden = false; lanjut.focus({ preventScroll: true });
      ucap('kamu', kataku, o.t); await new Promise((r) => { const w = setTimeout(r, kataku * 1000 + 250); langkah = { lanjut: () => { clearTimeout(w); r(); } }; }); langkah = null; diamkan();
    }
    // pilihan yang harus dikerjakan sendiri oleh pemain: tantangan.js. Akibatnya jalan sesudah aksi, dan kegiatannya sudah kelihatan di situ
    let coba = null; if (o.main && tantang) { box.hidden = true; coba = await tantang(o.main, o); if (coba?.batal) break; }
    const mulai = g.s.menit; g.coba = coba; node = o.aksi?.(g); g.coba = null; coba?.akhir?.();
    if (coba) { if (g.s.menit - mulai >= 18) await gelap(g.jamTeks(), 700); box.hidden = false; }
    else if (g.s.menit - mulai < 18 && o.aksi) { box.hidden = true; await lompat?.(o, mulai, g.s.menit, true); box.hidden = false; }
    else if (g.s.menit - mulai >= 18) { box.hidden = true; diamkan(); if (!await lompat?.(o, mulai, g.s.menit)) await gelap(g.jamTeks(), 700); box.hidden = false; }
  }
  tempat?.(null); langkah = null; diamkan(); box.hidden = true; bicara.aktif = false; document.activeElement?.blur?.();
}
$('#lanjut').onclick = () => langkah?.lanjut?.();
/** Keys while talking. Returns true if the key was used. */
export function tombolDialog(e) {
  if (!bicara.aktif) return false;
  if (/^Digit[1-9]$/.test(e.code)) langkah?.nomor?.(Number(e.code[5]) - 1);
  else if (langkah?.geser && /^Arrow(Up|Down)$|^Key[WS]$/.test(e.code)) langkah.geser(/Up|W/.test(e.code) ? -1 : 1);
  else if (['Space', 'Enter', 'KeyE'].includes(e.code)) { if (langkah?.lanjut) langkah.lanjut(); else if (document.activeElement?.closest?.('#pilihan')) document.activeElement.click(); }
  else return false;
  e.preventDefault();
  return true;
}

/** Layar menggelap, `tengah` dijalankan, lalu terang lagi sesudah `lama` dan sesudah pekerjaan `sampai` selesai. */
export async function gelap(teks = '', lama = 500, tengah, sampai) {
  const e = $('#gelap'); e.firstElementChild.textContent = teks; e.classList.add('on');
  await new Promise((r) => setTimeout(r, 380)); tengah?.(); await Promise.all([new Promise((r) => setTimeout(r, lama)), sampai?.()]);
  e.classList.remove('on');
}

/** Tulisan besar di tengah layar: misi mulai, selesai, atau gagal. */
let spandukT = 0;
export function spanduk(judul, isi, baik) { const e = $('#spanduk'); e.replaceChildren(el('b', '', judul), el('span', '', isi)); e.className = baik ? 'baik' : 'buruk'; void e.offsetWidth; e.classList.add('on'); clearTimeout(spandukT); spandukT = setTimeout(() => e.classList.remove('on'), 3600); }

// ---- menu jeda: tas dan diriku ------------------------------------------------------
const baris = (a, c = '', ket = '') => { const li = el('li'), n = el('span', '', a); if (ket) n.append(el('small', '', ket)); li.append(n, typeof c === 'string' ? el('b', '', c) : c); return li; };
const titik = (n) => { const t = el('span', 'titik'); t.setAttribute('role', 'img'); t.setAttribute('aria-label', `${n} dari 5`); t.append(...Array.from({ length: 5 }, (_, i) => el('i', i < n ? 'isi' : ''))); return t; };
export function koper(g, pilihan = 0) {
  const s = g.s, rinci = $('#rinci'), id = s.koper[pilihan], b = BARANG[id];
  $('#kotak').replaceChildren(...Array.from({ length: 12 }, (_, i) => {
    const id = s.koper[i]; if (!id) return el('div');
    const b = el('button'); b.append(ikonBarang(id, BARANG[id].jenis), el('span', '', BARANG[id].nama)); b.setAttribute('aria-pressed', i === pilihan); b.onclick = () => { koper(g, i); $('#kotak').children[i].focus(); }; return b;
  }));
  if (!b) return rinci.replaceChildren(el('p', '', 'Tasmu kosong.'));
  rinci.replaceChildren(ikonBarang(id, b.jenis), el('b', '', b.nama), el('p', '', b.isi)); if (b.tenaga) { const m = el('button', '', 'Makan'); m.onclick = () => { g.pakai(id); koper(g); }; rinci.append(m); }
}
/** Cerita pertama yang belum dijawab, mulai hari ini. */
const ceritaTerbuka = (g) => ceritaHari(g)[0] ?? ceritaBerikut(g.s.hari);
export function diriku(g) {
  const s = g.s, isi = (q, daftar, kosong) => $(q).replaceChildren(...(daftar.length ? daftar : [baris(kosong)]));
  isi('#mahir', Object.entries(MAHIR).map(([id, m]) => { const n = tingkatMahir(s, id); return baris(m.nama, titik(n), n ? m.jadi[n - 1] : `Naik dengan ${m.dari.toLowerCase()}`); }));
  const sewa = s.sewa.status === 'jalan' ? g.sisaSewa() : 0, utang = g.totalUtang(), t = $('#total-utang'); t.textContent = sewa + utang ? rp(sewa + utang) : 'Lunas'; t.classList.toggle('utang', sewa + utang > 0);
  isi('#tagihan', [...(sewa ? [baris('Sewa kamar', rp(sewa), `Hari ini, jam ${ATUR.jamTagih}.00`)] : []), ...s.utang.map(([k, n]) => baris(k, rp(n)))], 'Tidak ada utang.');
  isi('#kenal', [...Object.entries(s.dekat).filter(([k, n]) => n > 0 && (k !== 'tini' || s.tanda.kenalTini)).map(([k, n]) => baris(ORANG[k].nama, titik(n))), baris('Nama baik di gang', `${s.nama}`)]);
  { const n = jumlahStiker(g); isi('#temuan', [baris('Stiker SenyumCash disobek', `${n} dari ${STIKER.length}`, n ? n === STIKER.length ? 'Tembok kota bersih, untuk sementara' : 'Sisanya masih menempel di dinding kota' : 'Cari stiker kuning di dinding kota'), ...catatanRahasia(g).map((q) => baris(...q)), ...catatanRantai(g).map((q) => baris(...q))]); }
  { const k = ceritaTerbuka(g); isi('#jalan', arahan(g, { bukti: buktiku(g).length, perlu: { bukti: BABAK.bukti, nama: BABAK.nama, jejak: BABAK.jejak }, berikut: k ? ceritaHari(g).includes(k) ? `Hari ini. ${k.tujuan ?? 'Nanti malam, di kamarmu'}.` : `Hari ke-${k.hari}.` : 'Tidak ada lagi. Tunggu akhir ceritanya.' }).map((q) => baris(...q))); }
  { const l = jejakku(g); $('#jejak-judul').textContent = s.cerita.jejak?.tulisan ? 'Jejak Bapak' : 'Penghuni lama kamar 3'; isi('#jejak', [baris('Jejak ditemukan', `${l.length} dari ${JUMLAH_JEJAK}`, 'Kamu tidak bisa menemukan semuanya dalam satu permainan'), ...l.map((id) => baris(JEJAK[id].judul, '', JEJAK[id].isi)).reverse()]); }
  isi('#bukti', buktiku(g).map((id) => baris(BUKTI[id])), 'Belum ada.');
}

/** Pasang poster yang sudah jadi di layar tamat. */
export function tampilkanPoster(c) { c.toBlob((b) => { const i = $('#a-poster'), lama = i.src; i.src = URL.createObjectURL(b); i.alt = `Poster ending: ${$('#a-judul').textContent}`; $('#akhir').style.setProperty('--p-gambar', `url(${i.src})`); i.hidden = false; if (lama.startsWith('blob:')) URL.revokeObjectURL(lama); }, 'image/jpeg', .9); }

// ---- end of the day ---------------------------------------------------------------------
/** Isi daftar; kalau lebih panjang dari `awal`, sisanya dibuka dengan satu tombol. */
function lipat(ul, isi, awal) {
  const sisa = isi.length - awal; ul.replaceChildren(...isi); if (sisa < 2) return; for (const l of isi.slice(awal)) l.hidden = true;
  const b = el('button', '', `Lihat ${sisa} lagi`), l = el('li', 'lagi'); b.onclick = () => { l.remove(); for (const q of isi) q.hidden = false; }; l.append(b); ul.append(l);
}
export function akhir(g) {
  const s = g.s, [judul, teks] = penutup(g), tanda = (n) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${rp(Math.abs(n))}`; $('#a-poster').hidden = true; $('#a-judul').textContent = judul; $('#a-teks').textContent = teks;
  const kotak = (nama, nilai, ket, nada = '', meter = null) => { const d = el('div', nada); d.append(el('span', '', nama), el('b', '', nilai)); if (meter !== null) { const m = el('i', 'a-meter'); m.setAttribute('aria-hidden', 'true'); m.append(...Array.from({ length: 10 }, (_, i) => el('u', i < meter ? 'ada' : ''))); d.append(m); } d.append(el('small', '', ket)); return d; }, selisih = s.uang - s.uangPagi, utang = g.totalUtang();
  $('#a-hari').textContent = s.ending ? 'Season 1 tamat' : `Tanggal ${s.hari} selesai · ${dimainkan(s.hari) ? `bagian ${urutanMain(s.hari)} dari ${HARI_MAIN.length}` : `hari main berikutnya tanggal ${hariMainBerikut(s.hari)}`}`; $('#a-jejak').replaceChildren(...HARI_MAIN.map((n) => el('i', n < s.hari ? 'lewat' : n === s.hari ? 'kini' : ''))); $('#unduh-koper').hidden = !s.ending; $('#a-kartu').textContent = s.ending ? 'Bagikan poster' : 'Bagikan kartu hari ini';
  $('#akhir').classList.toggle('tamat', !!s.ending); $('#a-uang-judul').textContent = s.ending ? 'Uang hari terakhir' : 'Uang hari ini'; $('#a-ingat-judul').textContent = s.ending ? 'Akhir cerita mereka' : 'Akibat dari pilihanmu';
  if (s.ending) { const w = POSTER[idPoster(s)].warna; ['gelap', 'tengah', 'terang', 'judul'].forEach((n, i) => $('#akhir').style.setProperty(`--p-${n}`, w[i])); }
  $('#a-angka').replaceChildren(kotak('Uang', rp(s.uang), selisih ? `${tanda(selisih)} hari ini` : 'Sama seperti pagi tadi', selisih < 0 ? 'buruk' : 'baik'), kotak('Utang', rp(utang), utang ? 'Bisa dicicil lewat Dompet' : 'Tidak ada', utang ? 'buruk' : 'baik'), kotak('Sehat', `${s.sehat} dari 10`, s.alasan.length ? `Turun: ${s.alasan.join(', ')}` : 'Aman', s.alasan.length || s.sehat < 4 ? 'buruk' : 'baik', s.sehat), kotak('Nama baik', `${s.nama}`, s.nama < 2 ? 'Orang mulai berbisik' : s.nama > 5 ? 'Orang mulai menyapa' : 'Biasa saja', s.nama < 2 ? 'buruk' : 'baik'));
  const sum = new Map(); for (const [, k, n] of s.catatan) sum.set(k, (sum.get(k) ?? 0) + n); const besar = Math.max(1, ...[...sum.values()].map(Math.abs));
  lipat($('#a-uang'), sum.size ? [...sum].sort((a, b) => b[1] - a[1]).map(([k, n]) => { const r = el('li', n < 0 ? 'keluar' : 'masuk'), u = el('u'); u.style.width = `${Math.max(3, Math.abs(n) / besar * 100)}%`; u.setAttribute('aria-hidden', 'true'); r.append(el('span', '', k), el('b', '', tanda(n)), u); return r; }) : [el('li', '', 'Tidak ada uang masuk atau keluar.')], 6);
  const T = s.tanda, target = targetTerdekat(g), ingat = [
    s.usaha.jenis && `${s.usaha.merek ?? 'Usahamu'} punya ${s.usaha.langganan} langganan.${target ? ` ${target.nama}: ${target.ket}.` : ''}`, s.usaha.bangkrut === s.hari && 'Usahamu bangkrut, karena tiga hari tidak diurus.',
    s.ending && teoriku(g), s.ending && `${JUMLAH_JEJAK - jejakku(g).length} jejak tentang Bapak tidak kamu temukan. Pemain lain mungkin menemukannya.`,
    T.susu && 'Seorang anak bisa minum susu malam ini karena kamu.', T.roti === 'bayar' && 'Kamu membayar roti yang diambil dua anak lapar.', T.roti === 'teriak' && 'Kamu meneriaki anak yang mengambil roti. Dia takut lewat situ lagi.', T.label && 'Ada orang yang makan roti basi, karena tanggalnya kamu ganti.', T.haus === 'tolak' && 'Seorang anak yang haus tidak kamu beri minum.',
    ...Object.entries(s.dibantu).filter(([id]) => s.hariBantu?.[id]).map(([id, n]) => BANTU[id].pilih[n].akibat && BANTU[id].pilih[n].sebut), ...Object.entries({ ...s.acak.hasil, ...s.momen.temu }).map(([id, n]) => { const p = cariKejadian(id)?.pilih[n]; return s.acak.gagal?.[id] ? p?.gagal?.jawab : p?.sebut; }), s.lirik.n > 2 && 'Hansip masih ingat wajahmu, dan mengawasimu.', s.buron?.foto && 'Fotomu ditempel di halte sebagai orang yang dicari.',
    s.tabrak.tolong && 'Kamu menabrak orang, tapi kamu menolongnya sampai ke puskesmas.', s.tabrak.damai && 'Kamu membayar uang damai ke orang yang kamu tabrak.', s.tabrak.lari && 'Orang yang kamu tabrak sedang mengingat nomor pelatmu.', T.jualSewaan && 'KTP-mu masih di laci rental.', T.razia && 'Kamu kena razia becak, dan namamu dicatat petugas.',
    ...ingatMisi(g), ...ingatCerita(g), (s.hari === 1 || s.hari % 7 === 0) && s.rumah.id === 1 && s.sewa.status === 'lunas' && 'Sewa lunas. Bu Ida percaya padamu.', s.rumah.id === 1 && s.sewa.status === 'utang' && 'Sewamu belum lunas. Bu Ida menempel kertas tagihan di pintumu.', s.sewa.status === 'tempo' && 'Bu Ida memberimu waktu tiga hari untuk melunasi sewa.',
    T.galon === 'dalam' && 'Kakek Darmo punya air minum karena kamu mengangkat galonnya sampai dapur.', T.galon === 'pintu' && 'Galon Kakek Darmo cuma kamu antar sampai pintu. Dia mengangkatnya sendiri ke dapur.', T.nasiKakek && 'Kakek Darmo senang kamu menemaninya makan.',
    T.dodi === 'talang' && 'Kamu membayarkan makanan Dodi. Dia janji menggantinya besok.', T.dodi === 'balik' && 'Dodi tidur lapar, karena kamu tidak meminjaminya uang.', T.pelamar === 'ingat' && 'Seorang pelamar tidak jadi tertipu lowongan palsu, karena kamu ingatkan.', T.pelamar === 'biar' && 'Seorang pelamar tertipu lowongan palsu, karena tidak kamu ingatkan.',
    ...ADEGAN.map((a) => ({ lawan: a.ingat, warga: a.ingat, bayar: `Preman di ${lokasi(a.di).nama} tahu kamu mau membayar.`, lewat: `${ORANG[a.korban].nama} ingat kamu berjalan terus.` })[s.preman.selesai[a.id]]), s.preman.dendam !== null && 'Ada dua orang yang menanyakan kamarmu.',
    ...s.maling.korban.map((i) => parkiran(i).besok), s.curian && 'Kendaraan curian masih ada padamu.', s.maling.tertangkap && 'Fotomu tersebar di grup warga sebagai pencuri.', T.sel && 'Kamu ditahan polisi, dan kopermu disimpan mereka.', T.serah && 'Kamu menyerahkan diri ke polisi.', s.jahat.kantor && 'Polisi mencatat namamu.', s.jahat.rampas && 'Orang yang kamu rampas uangnya pulang berjalan kaki.', s.jahat.palak && !s.jahat.rampas && 'Orang yang kamu palak sekarang takut lewat jalan itu.', Object.keys(s.musuh).length && `${Object.keys(s.musuh).map((i) => ORANG[i].nama).join(' dan ')} sekarang menghindarimu.`, T.kabur && 'Ibu menelepon sebelas kali.', T.kabur && 'Fotomu ditempel di terminal sebagai orang yang dicari.', s.maling.dijual && !s.buron && 'Pembeli motor curian ingat wajahmu.', s.maling.dikembalikan && 'Kamu mengembalikan motor yang kamu ambil.',
    s.hari === 1 && T.rompal === 'pinjam' && 'Kamu berutang ke Bang Rompal. Dia tahu kamarmu.', s.hari === 1 && T.rompal === 'tolak' && 'Kamu menolak pinjaman Bang Rompal. Dia mencatat namamu.', T.ibu === 'jujur' && 'Kamu jujur ke Ibu bahwa lowongannya palsu.', T.ibu === 'baik' && 'Kamu bilang ke Ibu semuanya baik. Ibu sedikit curiga.', T.putih && 'Kamu melihat sosok putih di dekat jemuran.',
  ].filter(Boolean);
  const lanjut = g.bisaLanjut(); lipat($('#a-ingat'), (ingat.length ? ingat : ['Hari ini tidak ada pilihan yang berakibat.']).map((t) => el('li', '', t)), 4);
  const b = lanjut && besok(g), kata = b ? [b.cerita, b.tagihan].filter(Boolean) : [], isi = el('div'); if (b?.tanya) isi.append(el('strong', '', b.tanya)); if (b?.petunjuk) isi.append(el('span', '', `Petunjuk dari penghuni lama untuk hari ke-${b.hari}: ${b.petunjuk}.`)); if (kata.length) isi.append(el('span', '', kata.join(' '))); if (b?.mundur) $('#a-hari').append(el('em', '', `${b.mundur} hari lagi Bang Rompal menagih`));
  $('#a-besok').hidden = !isi.childElementCount; $('#a-besok').replaceChildren(el('b', '', b?.tanya ? 'Terjawab besok pagi' : `Hari ke-${b?.hari}`), isi);
  $('#lagi').hidden = lanjut; $('#besok').hidden = !lanjut; $('#besok').textContent = `Lanjut ke hari ke-${lanjut ? hariTuju(g) : s.hari}`; $('#a-nanti').textContent = lanjut ? 'Tersimpan otomatis di browser ini.' : s.tanda.kabur ? 'Ceritamu di gang berakhir di sini.' : s.ditangkap > 2 ? 'Tertangkap tiga kali. Bu Ida sudah menyewakan kamarmu ke orang lain.' : `${ENDING[s.ending].lanjut} Season 2 belum dibuat; kopermu tersimpan di browser ini, dan bisa diunduh.`;
  $('#akhir').hidden = false; $('#akhir').scrollTop = 0; $(lanjut ? '#besok' : s.ending ? '#a-kartu' : '#lagi').focus({ preventScroll: true });
}
