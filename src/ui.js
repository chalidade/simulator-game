import { MAHIR, majuMahir, tingkatMahir } from './mahir.js';
import { ingatMisi } from './misi-data.js';
import { ADEGAN, ATUR, BARANG, ORANG, parkiran, penutup, rp } from './data.js';
import { BUKTI, ENDING, buktiku } from './babak.js';
import { ingatCerita } from './cerita.js';
import { BANTU } from './jadwal-data.js';
import { cariKejadian } from './kejadian.js';
import { besok } from './quest.js';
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
const put = (key, value, set) => { if (last[key] !== value) { last[key] = value; set(value); } };
const bar = (id, frac, label, low) => put(id, `${Math.round(frac * 100)}|${label}|${low}`, () => { const b = $(id); b.querySelector('u').style.width = `${Math.max(0, Math.min(1, frac)) * 100}%`; b.querySelector('em').textContent = label; b.classList.toggle('rendah', !!low); });

export function hud(g, laju = null, darah = 100, misi = null) {
  const s = g.s;
  put('jam', g.jamTeks(Math.floor(s.menit / 5) * 5), (v) => { $('#jam').textContent = v; });
  put('hari', s.hari, (v) => { $('#hari').textContent = `Hari ${v}`; }); put('tujuan', misi?.tugas ?? g.tujuan(), (v) => { $('#tujuan').textContent = v; });
  put('uang', s.uang, (v) => { $('#uang b').textContent = rp(v); }); put('utang', g.totalUtang(), (v) => { $('#utang').hidden = !v; $('#utang b').textContent = rp(v); });
  const w = s.sewa, k = w.status === 'jalan';
  put('sewa', k, (v) => { $('#b-sewa').hidden = !v; });
  if (k) bar('#b-sewa', Math.min(g.hargaSewa(), w.bayar + s.uang) / g.hargaSewa(), `${g.hargaSewa()}`);
  bar('#b-tenaga', s.tenaga / 100, `${Math.round(s.tenaga)}`, s.tenaga < 20);
  const isi = g.tangki().bensin, bermotor = s.motor.ada || s.sewaan?.jenis === 'mobil' || !!(s.curian && s.pakaiCuri);
  put('motor', bermotor, (v) => { $('#b-bensin').hidden = !v; });
  if (bermotor) bar('#b-bensin', isi / 100, `${Math.round(isi)}`, isi < 12);
  const n = g.tingkat(); put('dicari', n, () => { const e = $('#dicari'); e.hidden = !n; e.setAttribute('aria-label', `Tingkat dicari ${n} dari 5`); [...e.children].forEach((x, i) => x.classList.toggle('on', i < n)); });
  const c = s.buron ? s.buron.curiga : s.lirik.n > 2 ? s.lirik.curiga : s.curian?.dicari ? s.curian.curiga : null; put('curiga', c !== null, (v) => { $('#b-curiga').hidden = !v; }); if (c !== null) bar('#b-curiga', c, `${Math.round(c * 100)}`, c > .6);
  put('batal', !!s.ojek && s.ojek.tahap !== 'tawar' && !s.pakaiCuri, (v) => { $('#batal').hidden = !v; });
  put('laju', laju === null ? null : Math.round(Math.abs(laju) * 3.6), (v) => { $('#laju').hidden = v === null; $('#laju').textContent = `${v} km/jam`; });
  put('misi', misi?.bar?.[0] ?? null, (v) => { $('#b-misi').hidden = !v; if (v) $('#b-misi span').textContent = v; }); if (misi?.bar) bar('#b-misi', misi.bar[1], `${Math.round(misi.bar[1] * 100)}`, misi.bar[2]);
  put('darah', darah < 99, (v) => { $('#b-darah').hidden = !v; }); if (darah < 99) bar('#b-darah', darah / 100, `${Math.max(0, Math.round(darah))}`, darah < 35);
  bar('#b-sehat', s.sehat / 10, `${s.sehat}`, s.sehat < 4);
}
export function uangBerubah(n) {
  const e = $('#selisih'); e.className = ''; void e.offsetWidth; e.textContent = `${n > 0 ? '+' : '−'}${Math.abs(n)}`; e.className = n > 0 ? 'naik' : 'turun';
  (n > 0 ? play.masuk : play.keluar)();
}
export function kabar(teks, nada) {
  const p = el('p', nada === 'biasa' ? '' : nada, teks), box = $('#kabar'); box.append(p);
  while (box.children.length > 3) box.firstChild.remove();
  setTimeout(() => p.remove(), 2600 + teks.length * 45); play.kabar();
}

/** Ucapan orang yang dibonceng, tanpa menghentikan permainan. */
let hilang;
export function celetuk(id, teks) { const p = $('#celetuk'), b = el('b', '', ORANG[id].nama); b.style.color = ORANG[id].warna; p.replaceChildren(b, el('span', '', teks)); p.hidden = false; clearTimeout(hilang); hilang = setTimeout(() => { p.hidden = true; }, 2200 + teks.length * 55); if (!ucapkan(id, teks)) play.kata(); }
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
export const bicara = { aktif: false, siapa: null };
/** Play a dialogue node and everything it leads to. Resolves when the talk is over. */
export async function dialog(g, node, { ucap = () => {} } = {}) {
  const box = $('#dialog'), kata = $('#kata'), pilih = $('#pilihan'), lanjut = $('#lanjut'), kartu = $('#kartu');
  bicara.aktif = true; box.hidden = false;
  while (node) {
    const opsi = (node.pilihan ?? []).filter(Boolean); siapkan(node.baris);
    for (let i = 0; i < node.baris.length; i++) {
      const [siapa, teks] = node.baris[i], akhir = i === node.baris.length - 1;
      const o = ORANG[siapa];
      $('#siapa').textContent = o.nama; $('#siapa').style.color = o.warna;
      kata.className = siapa === 'layar' ? 'layar-teks' : '';
      kata.replaceChildren(...teks.split(/(\([^)]*\))/).filter(Boolean).map((t) => (t[0] === '(' && siapa !== 'layar' ? el('i', '', t) : document.createTextNode(t))));
      kartu.hidden = !(akhir && node.kartu);
      if (akhir && node.kartu) { const k = node.kartu, a = el('a', '', k.sumber); a.href = k.url; a.target = '_blank'; a.rel = 'noopener'; const p = el('p', '', `${k.isi} Sumber: `); p.append(a); kartu.replaceChildren(el('b', '', k.judul), p); }
      const lama = ucapkan(siapa, teks); ucap(siapa, lama || Math.min(4, .5 + teks.length * .045)); if (!lama) play.kata();
      const pilihDiSini = akhir && opsi.length > 0;
      pilih.replaceChildren(); lanjut.hidden = pilihDiSini;
      if (!pilihDiSini) { lanjut.focus({ preventScroll: true }); await new Promise((r) => { langkah = { lanjut: r }; }); }
    }
    node.selesai?.();
    if (!opsi.length) break;
    const o = await new Promise((r) => {
      const daftar = opsi.map((x, i) => {
        const kurang = !!x.harga && !g.mampu(x.harga, x.pokok ? 'pokok' : 'biasa'), catat = !kurang && x.harga > g.s.uang, b = el('button'); b.disabled = !!x.kunci || kurang;
        b.append(el('kbd', '', String(i + 1)), el('span', '', x.t)); const ket = x.kunci || (x.harga ? `${rp(x.harga)}${kurang ? x.pokok ? ', tidak ada yang mau memberi kasbon lagi' : ', uangmu kurang' : catat ? `, ${rp(x.harga - g.s.uang)} jadi kasbon` : ''}` : ''); if (ket) b.append(el('em', '', ket));
        b.onclick = () => r(x); return b;
      });
      pilih.replaceChildren(...daftar); langkah = { nomor: (n) => daftar[n] && !daftar[n].disabled && daftar[n].click(), geser: (d) => { const bisa = daftar.filter((b) => !b.disabled), i = bisa.indexOf(document.activeElement); bisa[(i + d + bisa.length) % bisa.length]?.focus(); } };
      daftar.find((b) => !b.disabled)?.focus({ preventScroll: true });
    });
    langkah = null; diamkan();
    const mulai = g.s.menit; node = o.aksi?.(g);
    if (g.s.menit - mulai >= 18) { box.hidden = true; await gelap(g.jamTeks(), 700); box.hidden = false; }
  }
  langkah = null; diamkan(); box.hidden = true; bicara.aktif = false; document.activeElement?.blur?.();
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

export async function gelap(teks = '', lama = 500, tengah) {
  const e = $('#gelap'); e.firstElementChild.textContent = teks; e.classList.add('on');
  await new Promise((r) => setTimeout(r, 380)); tengah?.(); await new Promise((r) => setTimeout(r, lama));
  e.classList.remove('on');
}

/** Tulisan besar di tengah layar: misi mulai, selesai, atau gagal. */
let spandukT = 0;
export function spanduk(judul, isi, baik) { const e = $('#spanduk'); e.replaceChildren(el('b', '', judul), el('span', '', isi)); e.className = baik ? 'baik' : 'buruk'; void e.offsetWidth; e.classList.add('on'); clearTimeout(spandukT); spandukT = setTimeout(() => e.classList.remove('on'), 3600); }

// ---- suitcase ----------------------------------------------------------------------
export function koper(g, pilihan = null) {
  const s = g.s, kotak = $('#kotak'), rinci = $('#rinci');
  kotak.replaceChildren(...Array.from({ length: 12 }, (_, i) => {
    const id = s.koper[i]; if (!id) return el('div');
    const b = el('button', BARANG[id].jenis, BARANG[id].nama); b.setAttribute('aria-pressed', i === pilihan); b.onclick = () => koper(g, i); return b;
  }));
  const id = s.koper[pilihan], b = BARANG[id]; rinci.replaceChildren(el('p', '', b ? `${b.nama}. ${b.isi}` : 'Pilih barang untuk melihatnya.'));
  if (b?.tenaga) { const m = el('button', '', 'Makan'); m.onclick = () => { g.pakai(id); koper(g); }; rinci.append(m); }
  const baris = (a, c) => { const li = el('li'); li.append(el('span', '', a), el('b', '', c)); return li; };
  const w = s.sewa, t = [...(w.status === 'jalan' ? [baris(`Sewa kamar, hari ini jam ${ATUR.jamTagih}.00`, rp(g.sisaSewa()))] : []), ...s.utang.map(([k, n]) => baris(k, rp(n)))];
  $('#tagihan').replaceChildren(...(t.length ? t : [baris('Tidak ada. Nikmati selagi bisa.', '')]));
  $('#mahir').replaceChildren(...Object.entries(MAHIR).map(([id, m]) => {
    const n = tingkatMahir(s, id), li = el('li'), a = el('span', '', m.nama), k = el('i'), u = el('u'); a.append(el('small', '', n ? m.jadi[n - 1] : `Naik dengan: ${m.dari.toLowerCase()}`)); u.style.width = `${majuMahir(s, id) * 100}%`; k.append(u); li.append(a, el('b', '', `${n} dari 5`), k); return li;
  }));
  const kenal = Object.entries(s.dekat).filter(([k, n]) => n > 0 && (k !== 'tini' || s.tanda.kenalTini)).map(([k, n]) => baris(ORANG[k].nama, `${n} dari 5`));
  $('#bukti').replaceChildren(...(buktiku(g).length ? buktiku(g).map((id) => baris(BUKTI[id], '')) : [baris('Belum ada.', '')]));
  $('#kenal').replaceChildren(...(kenal.length ? kenal : [baris('Belum ada.', '')]), baris('Nama baik di gang', `${s.nama}`));
}

// ---- end of the day ---------------------------------------------------------------------
export function akhir(g) {
  const s = g.s, [judul, teks] = penutup(g), tanda = (n) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${rp(Math.abs(n))}`; $('#a-judul').textContent = judul; $('#a-teks').textContent = teks;
  const kotak = (nama, nilai, ket, nada = '') => { const d = el('div', nada); d.append(el('span', '', nama), el('b', '', nilai), el('small', '', ket)); return d; }, selisih = s.uang - s.uangPagi, utang = g.totalUtang();
  $('#a-hari').textContent = s.ending ? 'Season 1 tamat' : `Hari ke-${s.hari} dari 31 selesai`; $('#unduh-koper').hidden = !s.ending; $('#a-kartu').textContent = s.ending ? 'Bagikan kartu ending' : 'Bagikan kartu hari ini';
  $('#a-angka').replaceChildren(kotak('Uang', rp(s.uang), selisih ? `${tanda(selisih)} hari ini` : 'Sama seperti pagi tadi', selisih < 0 ? 'buruk' : 'baik'), kotak('Utang', rp(utang), utang ? 'Bisa dicicil lewat Dompet' : 'Tidak ada', utang ? 'buruk' : 'baik'), kotak('Sehat', `${s.sehat} dari 10`, s.alasan.length ? `Turun: ${s.alasan.join(', ')}` : 'Aman', s.alasan.length || s.sehat < 4 ? 'buruk' : 'baik'), kotak('Nama baik', `${s.nama}`, s.nama < 2 ? 'Orang mulai berbisik' : s.nama > 5 ? 'Orang mulai menyapa' : 'Biasa saja', s.nama < 2 ? 'buruk' : 'baik'));
  const sum = new Map(); for (const [, k, n] of s.catatan) sum.set(k, (sum.get(k) ?? 0) + n); const besar = Math.max(1, ...[...sum.values()].map(Math.abs));
  $('#a-uang').replaceChildren(...(sum.size ? [...sum].sort((a, b) => b[1] - a[1]).map(([k, n]) => { const r = el('li', n < 0 ? 'keluar' : 'masuk'), u = el('u'); u.style.width = `${Math.max(3, Math.abs(n) / besar * 100)}%`; r.append(el('span', '', k), el('b', '', tanda(n)), u); return r; }) : [el('li', '', 'Tidak ada uang masuk atau keluar.')]));
  const T = s.tanda, ingat = [
    T.susu && 'Seorang anak minum susu malam ini.', T.roti === 'bayar' && 'Dua anak membagi satu roti jadi empat.', T.roti === 'teriak' && 'Seorang anak tidak jadi lewat depan toko itu lagi.', T.label && 'Seseorang makan roti bertanggal minggu depan.', T.haus === 'tolak' && 'Seorang anak menghafal warna standmu, supaya tidak salah bertanya lagi.',
    ...Object.entries(s.dibantu).filter(([id]) => s.hariBantu?.[id]).map(([id, n]) => BANTU[id].pilih[n].akibat && BANTU[id].pilih[n].sebut), ...Object.entries({ ...s.acak.hasil, ...s.momen.temu }).map(([id, n]) => cariKejadian(id)?.pilih[n]?.sebut), s.lirik.n > 2 && 'Hansip masih hafal jaketmu.', s.buron?.foto && 'Fotomu ditempel di halte. Yang motret bagus.',
    s.tabrak.tolong && 'Seseorang di puskesmas menyebutmu “yang nabrak, tapi nungguin”.', s.tabrak.damai && 'Seseorang menghitung uang damai sambil memijat lututnya.', s.tabrak.lari && 'Seseorang sedang mengingat-ingat nomor pelatmu.', T.jualSewaan && 'KTP-mu masih di laci rental.', T.razia && 'Fotomu di atas becak ada di laporan ketertiban.',
    ...ingatMisi(g), ...ingatCerita(g), (s.hari === 1 || s.hari % 7 === 0) && s.rumah.id === 1 && s.sewa.status === 'lunas' && 'Bu Ida menulis namamu tanpa tanda tanya.', s.rumah.id === 1 && s.sewa.status === 'utang' && 'Bu Ida menempel kertas di pintumu.', s.sewa.status === 'tempo' && 'Bu Ida menghitung tiga hari.',
    T.galon === 'dalam' && 'Kakek Darmo minum air dari dapurnya sendiri.', T.galon === 'pintu' && 'Galon Kakek Darmo masih separuh jalan ke dapur.', T.nasiKakek && 'Kakek Darmo ingat siapa yang duduk makan bersamanya.',
    T.dodi === 'talang' && 'Dodi berutang mi padamu. Dia bilang besok.', T.dodi === 'balik' && 'Dodi tidur lapar, dan tidak marah.', T.pelamar === 'ingat' && 'Satu pelamar pulang dengan uangnya.', T.pelamar === 'biar' && 'Satu pelamar baru saja membayar seragam.',
    ...ADEGAN.map((a) => ({ lawan: a.ingat, warga: a.ingat, bayar: `Preman di ${lokasi(a.di).nama} tahu kamu mau membayar.`, lewat: `${ORANG[a.korban].nama} ingat kamu berjalan terus.` })[s.preman.selesai[a.id]]), s.preman.dendam !== null && 'Ada dua orang yang menanyakan kamarmu.',
    ...s.maling.korban.map((i) => parkiran(i).besok), s.curian && 'Milik orang masih di tangan yang salah.', s.maling.tertangkap && 'Fotomu masih di grup warga.', T.sel && 'Kopermu dititipkan di gudang barang bukti.', T.serah && 'Kamu yang datang sendiri. Itu ditulis juga.', s.jahat.kantor && 'Namamu tertulis di buku kantor polisi.', s.jahat.rampas && 'Seseorang pulang tanpa ongkos.', s.jahat.palak && !s.jahat.rampas && 'Seseorang memilih jalan lain besok, lebih jauh, lebih terang.', Object.keys(s.musuh).length && `${Object.keys(s.musuh).map((i) => ORANG[i].nama).join(' dan ')} menyeberang kalau melihatmu.`, T.kabur && 'Ibu menelepon sebelas kali.', T.kabur && 'Fotomu ditempel di terminal, di sebelah lowongan kerja.', s.maling.dijual && !s.buron && 'Bengkel tanpa papan ingat wajahmu.', s.maling.dikembalikan && 'Satu motor kembali ke tempatnya.',
    s.hari === 1 && T.rompal === 'pinjam' && 'Bang Rompal sekarang hafal pintumu.', s.hari === 1 && T.rompal === 'tolak' && 'Bang Rompal mencentang sesuatu di sebelah namamu.', T.ibu === 'jujur' && 'Ibu tahu kantornya bohong.', T.ibu === 'baik' && 'Ibu percaya kamu baik-baik saja. Hampir.', T.putih && 'Ada yang menitip salam dari jemuran.',
  ].filter(Boolean);
  const lanjut = g.bisaLanjut(), AWAL = 4, sisa = ingat.length - AWAL; $('#a-ingat').replaceChildren(...(ingat.length ? ingat : ['Tidak ada yang berubah karena kamu. Itu juga pilihan.']).map((t, i) => { const l = el('li', '', t); l.hidden = sisa > 1 && i >= AWAL; return l; }));
  if (sisa > 1) { const b = el('button', '', `Lihat ${sisa} lagi`), l = el('li'); b.onclick = () => { l.remove(); for (const q of $('#a-ingat').children) q.hidden = false; }; l.append(b); $('#a-ingat').append(l); }
  const b = lanjut && besok(g), kata = b ? [b.cerita, b.tagihan].filter(Boolean) : []; $('#a-besok').hidden = !kata.length; $('#a-besok').replaceChildren(el('b', '', 'Besok'), el('span', '', kata.join(' ')));
  $('#besok').hidden = !lanjut; $('#besok').textContent = `Lanjut ke hari ke-${s.hari + 1}`; $('#a-nanti').textContent = lanjut ? 'Tersimpan otomatis di browser ini.' : s.tanda.kabur ? 'Ceritamu di gang berakhir di sini.' : s.ditangkap > 2 ? 'Tertangkap tiga kali. Bu Ida sudah menyewakan kamarmu ke orang lain.' : `${ENDING[s.ending].lanjut} Season 2 belum dibuat; kopermu tersimpan di browser ini, dan bisa diunduh.`;
  $('#akhir').hidden = false; $('#akhir').scrollTop = 0; $(lanjut ? '#besok' : '#lagi').focus({ preventScroll: true });
}
