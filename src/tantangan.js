import { HP } from './perangkat.js';
import { ketuk, kotak, titik } from './layar.js';
import { rp } from './data.js';
import { CARA, LEBAR, MAIN, TINGGI } from './tantangan-main.js';

// Tantangan di tengah misi: kartu penjelasan, permainannya, lalu kartu hasil. Dijalankan oleh tangkas.js, jadi ikut berhenti kalau game dijeda.
// Yang terlihat adalah kampungnya sendiri: panggung 3D-nya di tantangan-luar.js dan tantangan-ruang.js. Di sini cuma penunjuk kecil di atasnya.
// Gagal tidak pernah menutup misi: hasilnya saja yang berbeda. Kalau gagal, boleh mengulang sekali.
export const ULANG = 1;
const sentuh = () => HP || !!globalThis.document?.body.classList.contains('touch'), jepit = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** Kalimat caranya, dengan [ ] menjadi gambar tombol. */
const tulisCara = (p, teks) => p.replaceChildren(...teks.split(/(\[[^\]]+\])/).filter(Boolean).map((t) => { if (t[0] !== '[') return document.createTextNode(t); const k = document.createElement('kbd'); k.textContent = t.slice(1, -1); return k; }));
export const caranya = (spek, hp) => CARA[spek.kota ?? (spek.jenis === 'periksa' && spek.pasangan ? 'pasangan' : spek.jenis === 'cegah' && spek.tempat === 1 ? 'satu' : spek.jenis === 'buru' && spek.dikejar ? 'dikejar' : spek.jenis)][hp ? 1 : 0];

/**
 * Yang perlu ditunjukkan di layar selama bermain:
 * waktu: sisa 0..1; nyawa: [sisa, semua]; maju: [kata, 0..1, garis batas?]; jarum: { x, zona, tengah }; kata: [siapa, kalimat]; jawab: { isi, benar, dipilih }; teks; catat
 */
export const PENUNJUK = {
  imbang: (s) => ({ nyawa: [s.batas - s.jatuh, s.batas], maju: ['Sampai tujuan', s.maju], jarum: { x: jepit(.5 + s.a / 2), zona: [.28, .72], bahaya: Math.abs(s.a) > .6 } }),
  paku: (s, o) => ({ nyawa: [s.batas - s.salah, s.batas], teks: o.harga ? `Tawaran sekarang: ${rp(Math.round(o.harga[0] + (o.harga[1] - o.harga[0]) * s.kena / s.n))}` : `${o.benda === 'kertas' ? 'Kertas' : 'Paku'} ${Math.min(s.kena + 1, s.n)} dari ${s.n}`, jarum: { x: s.letak, zona: s.zona, kilat: s.ayun > 0 ? s.baik ? 'bagus' : 'jelek' : '' } }),
  tampung: (s) => ({ waktu: 1 - s.t / s.lama, nyawa: [s.batas - s.lolos, s.batas] }),
  ingat: (s, o) => (s.fase === 'lihat' ? { waktu: 1 - s.t / s.lihat, teks: o.mobil ? 'Perhatikan mobilnya' : 'Ingat siapa berutang berapa' } : { waktu: s.sisa / s.tiap, kata: [o.mobil ? 'Polisi' : 'Bang Rompal', s.tanya[s.i].t], jawab: { isi: s.tanya[s.i].pilih, benar: s.tanya[s.i].benar, dipilih: s.jawab }, jejer: true }),
  periksa: (s) => ({ waktu: s.sisa / s.lama, nyawa: [s.batas - s.salah, s.batas], teks: s.pasangan ? `Pasangan yang ketemu: ${s.isi.filter((o) => o.ada).length / 2} dari ${s.awal / 2}` : `Yang ketemu: ${s.isi.filter((o) => o.ada).length} dari ${s.awal}` }),
  debat: (s, o) => ({ waktu: s.sisa / s.tiap, maju: [o.ukur ?? 'Kepercayaan warga', s.tampak, s.butuh], kata: [s.ronde[s.i].siapa, s.ronde[s.i].kata], jawab: { isi: s.ronde[s.i].jawab, benar: s.ronde[s.i].benar, dipilih: s.dipilih } }),
  intip: (s, o) => ({ waktu: 1 - s.t / s.waktu, nyawa: [s.batas - s.ketahuan, s.batas], maju: [(o.kerja ?? 'Selesai').replace(/\.+$/, ''), s.maju] }),
  tuang: (s, o) => ({ teks: s.jeda > 0 ? s.catat.at(-1) ? 'Pas!' : s.berat > s.target[s.i] ? 'Kelebihan' : 'Masih kurang' : `Isi ${String(s.target[s.i]).replace('.', ',')} ons`, catat: o.kata, titik: s.target.map((_, i) => s.catat[i] ?? null) }),
  cegah: (s) => ({ waktu: 1 - s.t / s.lama, nyawa: [s.batas - s.salah, s.batas] }),
  geser: (s) => ({ nyawa: [s.batas - s.salah, s.batas], maju: ['Sampai tujuan', s.maju] }),
  parkir: (s) => ({ nyawa: [s.batas - s.salah, s.batas], teks: s.pesan ? s.pesan[0] : `Mobil ${Math.min(s.i + 1, s.n)} dari ${s.n}`, warna: s.pesan ? s.pesan[1] ? 'bagus' : 'jelek' : s.pas ? 'bagus' : '', tombol: 'Stop!' }),
  loket: (s) => ({ teks: `Pukul ${s.teks(Math.floor(s.jam))}, tutup pukul ${s.teks(s.tutup)}`, waktu: 1 - (s.jam - s.mulai) / (s.tutup - s.mulai), catat: s.catat || `Yang dicari: ${s.tujuan}`, warna: s.baik === false ? 'jelek' : '' }),
  tahan: (s) => ({ waktu: 1 - s.t / s.lama, maju: [s.lelah ? 'Kehabisan napas' : 'Napas', s.napas, null, s.lelah || s.napas < .25], teks: s.fase === 'dorong' ? 'Dia mendorong!' : '' }),
  buru: (s, o) => ({ nyawa: [s.batas - s.salah, s.batas], ...(s.dikejar ? { maju: ['Sampai tempat aman', s.maju], teks: s.jarak < s.K.awal * .3 ? `${o.siapa} hampir menangkapmu!` : '', warna: 'jelek' } : { waktu: 1 - s.maju, teks: s.siap ? 'Sekarang!' : s.goyang > 0 ? 'Menabrak!' : `${o.kata ?? 'Tarikan'} ${Math.min(s.dapat + 1, s.n)} dari ${s.n}`, warna: s.siap ? 'bagus' : s.goyang > 0 ? 'jelek' : '', tombol: o.tombol ?? 'Tarik!', redup: !s.siap }) }),
  tembak: (s) => ({ waktu: 1 - s.t / s.lama, nyawa: [s.batas - s.salah, s.batas], teks: s.tiarap ? 'Tiarap, mengambil batu' : `Kena ${s.dapat} dari ${s.n}, batu tinggal ${s.batu}`, catat: s.catat, warna: s.lempar.length && !s.tiarap ? 'jelek' : '', tombol: 'Tiarap!' }),
  kaleng: (s) => ({ waktu: 1 - s.t / s.lama, teks: `Kaleng jatuh ${s.dapat} dari ${s.butuh}, peluru tinggal ${s.peluru}` }),
  gosok: (s) => ({ waktu: s.sisa / s.lama, teks: `Piring ${Math.min(s.i + 1, s.n)} dari ${s.n}` }),
};
/** Tantangan yang menyentuh benda atau tombolnya langsung, bukan sisi kiri dan kanan layar. */
const PILIH = ['loket', 'cegah'], JAWAB = ['debat', 'ingat'];

/**
 * @param bunyi nama ke fungsi
 * @param panggung(utama, selesai) memasang panggung 3D untuk utama = { spek, s, peta, tanda } sampai selesai() benar; mengembalikan janji
 * @param mata { titik([x, y, z]) letaknya di layar 0..1 atau null, sinar(x, y) sinar dari jari ke dalam dunianya }
 */
export function buatTantangan({ tangkas, wadah, bunyi = {}, panggung = null, mata = null, acak = Math.random }) {
  const $ = (q) => wadah.querySelector(q), lembar = $('.lembar'), judul = $('h2'), isi = $('.isi'), cara = $('.cara-main'), ya = $('.ya'), lagi = $('.lagi'), jari = new Map(), tekan = new Set();
  const H = Object.fromEntries(['atas', 'waktu', 'nyawa', 'maju', 'teks', 'jarum', 'bawah', 'siapa', 'kata', 'jawab', 'stop', 'tanda'].map((n) => [n, $(`.t-${n}`)]));
  let kini = null, ketukan = [], tekanan = false, stop = false, geser = null, nomor = 0, lalu = {}, T = 0;      // kini: { spek, s, fase: 'cara' | 'main' | 'hasil', sisa, hasil, peta, tanda }
  const bagian = (e) => { const [x, y] = titik(e), k = kotak(document.body); return [(x - k.left) / k.width, (y - k.top) / k.height]; };
  /** Letak jari di papan aturannya: lewat benda 3D-nya kalau panggungnya punya peta, kalau tidak dari letaknya di layar. */
  const ke = (e) => { const [x, y] = bagian(e), r = kini.peta && mata && kini.peta(mata.sinar(x, y)); return r || [x * LEBAR, y * TINGGI]; };
  /** Tulisan mana yang paling dekat dengan jari. */
  function terdekat(e) { const [x, y] = bagian(e), k = kotak(document.body), a = k.width / k.height; let n = null; for (const q of kini.letak ?? []) { const d = Math.min(Math.hypot((q.x - x) * a, q.y - y), Math.hypot((q.x - x) * a, q.y + .13 - y), Math.hypot((q.x - x) * a, q.y + .26 - y)); if (d < .17 && (!n || d < n.d)) n = { d, i: q.i }; } return n ? n.i + 1 : 0; }
  wadah.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return void e.stopPropagation(); e.stopPropagation(); if (kini?.fase !== 'main') return; const j = kini.spek.jenis; if (JAWAB.includes(j) && kini.s?.fase !== 'lihat') return; if (PILIH.includes(j) && kini.spek.tempat !== 1) { nomor = terdekat(e) || nomor; return; }
    const p = ke(e); jari.set(e.pointerId, p); ketukan.push(p); wadah.setPointerCapture?.(e.pointerId);
  });
  wadah.addEventListener('pointermove', (e) => { if (kini?.fase === 'main' && (jari.has(e.pointerId) || e.pointerType === 'mouse')) { const p = ke(e); if (jari.has(e.pointerId)) jari.set(e.pointerId, p); else if (kini.peta) kini.tetikus = p; } });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) wadah.addEventListener(n, (e) => jari.delete(e.pointerId));
  wadah.addEventListener('contextmenu', (e) => e.preventDefault()); ketuk(H.stop, () => { stop = true; });

  // ---- penunjuk di layar -------------------------------------------------------------------------------------
  /** Ubah halamannya hanya kalau isinya berubah. */
  const beda = (n, v, f) => { const k = JSON.stringify(v ?? null); if (lalu[n] === k) return; lalu[n] = k; f(v); };
  function tunjukkan() {
    const { s, spek, fase } = kini, P = fase === 'main' && s ? PENUNJUK[spek.jenis](s, spek) : {};
    beda('waktu', P.waktu === undefined ? null : Math.round(jepit(P.waktu) * 200) / 2, (v) => { H.waktu.hidden = v === null; H.waktu.firstChild.style.width = `${v}%`; H.waktu.classList.toggle('kritis', v < 25); });
    beda('nyawa', P.nyawa, (v) => { H.nyawa.hidden = !v; H.nyawa.replaceChildren(...Array.from({ length: v?.[1] ?? 0 }, (_, i) => { const o = document.createElement('i'); o.className = i < v[0] ? 'ada' : ''; return o; })); if (v) H.nyawa.setAttribute('aria-label', `Kesempatan tersisa ${v[0]}`); });
    if (P.titik) beda('nyawa', P.titik, (v) => { H.nyawa.hidden = false; H.nyawa.replaceChildren(...v.map((q) => { const o = document.createElement('i'); o.className = q === null ? '' : q ? 'bagus' : 'jelek'; return o; })); });
    beda('maju', P.maju && [P.maju[0], Math.round(jepit(P.maju[1]) * 100), P.maju[2] ?? null, !!P.maju[3]], (v) => { H.maju.hidden = !v; if (!v) return; H.maju.querySelector('span').textContent = v[0]; H.maju.querySelector('b').style.width = `${v[1]}%`; const g = H.maju.querySelector('u'); g.hidden = v[2] === null; g.style.left = `${v[2] * 100}%`; H.maju.classList.toggle('kritis', v[3]); });
    beda('teks', P.teks || P.catat ? [P.teks ?? '', P.catat ?? '', P.warna ?? ''] : null, (v) => { H.teks.hidden = !v; if (!v) return; H.teks.className = `t-teks ${v[2]}`; H.teks.firstChild.textContent = v[0]; H.teks.lastChild.textContent = v[1]; H.teks.lastChild.hidden = !v[1]; });
    const J = P.jarum; beda('zona', J && [J.zona.map((v) => Math.round(v * 1000) / 10), J.kilat ?? '', !!J.bahaya], (v) => { H.jarum.hidden = !v; if (!v) return; const z = H.jarum.firstChild; z.style.left = `${v[0][0]}%`; z.style.width = `${v[0][1] - v[0][0]}%`; H.jarum.className = `t-jarum ${v[1]} ${v[2] ? 'bahaya' : ''}`; }); if (J) H.jarum.lastChild.style.left = `${J.x * 100}%`;
    beda('kata', P.kata, (v) => { H.bawah.hidden = !v; if (v) { H.siapa.textContent = v[0]; H.kata.textContent = v[1]; } });
    beda('jawab', P.jawab && [...P.jawab.isi, !!P.jejer], () => { H.jawab.className = `t-jawab ${P.jejer ? 'jejer' : ''}`; H.jawab.replaceChildren(...(P.jawab?.isi ?? []).map((t, i) => { const b = document.createElement('button'), k = document.createElement('kbd'), q = document.createElement('span'); k.textContent = i + 1; q.textContent = t; b.append(k, q); ketuk(b, () => { nomor = i + 1; }); return b; })); lalu.hasil = undefined; });
    if (P.jawab) beda('hasil', [P.jawab.dipilih ?? null], ([v]) => [...H.jawab.children].forEach((b, i) => { b.className = v === null ? '' : i === P.jawab.benar ? 'benar' : i === v ? 'salah' : 'mati'; }));
    beda('stop', P.tombol, (v) => { H.stop.hidden = !v; if (v) H.stop.firstChild.textContent = v; }); beda('redup', !!P.redup, (v) => H.stop.classList.toggle('redup', v));
    // tulisan yang menempel di benda dan orangnya
    const l = fase === 'main' && mata ? (kini.tanda?.() ?? []).map((q) => ({ ...q, p: mata.titik(q.di) })).filter((q) => q.p) : []; kini.letak = l.filter((q) => q.i !== undefined).map((q) => ({ i: q.i, x: q.p[0], y: q.p[1] }));
    while (H.tanda.children.length < l.length) { const d = document.createElement('div'); d.append(document.createElement('b'), document.createElement('small'), document.createElement('i')); H.tanda.append(d); }
    [...H.tanda.children].forEach((d, n) => { const q = l[n]; d.hidden = !q; if (!q) return; const [b, k, i] = d.children; d.className = `${q.rupa ?? ''} ${q.besar ? 'besar' : ''}`; if (b.textContent !== q.t) b.textContent = q.t; k.hidden = !q.sub; if (q.sub && k.textContent !== q.sub) k.textContent = q.sub; i.hidden = !q.sisa; if (q.sisa) i.style.width = `${q.sisa * 100}%`; d.style.left = `${q.p[0] * 100}%`; d.style.top = `${q.p[1] * 100}%`; });
  }
  const bersihkan = () => { jari.clear(); tekan.clear(); ketukan = []; tekanan = stop = false; geser = null; nomor = 0; if (kini) kini.tetikus = null; };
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
    const l = [...jari.values()], ada = (...k) => k.some((q) => tekan.has(q)), [x, y] = l[0] ?? kini.tetikus ?? [0, 0], spasi = TEKAN.some((k) => tekan.has(k));
    const m = { kiri: ada('KeyA', 'ArrowLeft') || l.some(([a]) => a < LEBAR / 2), kanan: ada('KeyD', 'ArrowRight') || l.some(([a]) => a >= LEBAR / 2), atas: ada('KeyW', 'ArrowUp'), bawah: ada('KeyS', 'ArrowDown'), tahan: spasi || l.length > 0, tekan: tekanan, stop: tekanan || stop, jari: l.length > 0 || !!kini.tetikus, x, y, ketuk: ketukan, geser, nomor };
    ketukan = []; tekanan = stop = false; geser = null; nomor = 0; return m;
  }
  const papan = {
    mulai() { wadah.hidden = false; T = 0; lalu = {}; kartu(kini.hasil ? 'hasil' : 'cara'); tunjukkan(); }, tutup() { wadah.hidden = true; bersihkan(); },
    tombol(kode, turun) {
      if (!kini) return false; if (!turun) { tekan.delete(kode); return true; }
      if (kini.fase !== 'main') { if (TEKAN.includes(kode)) (document.activeElement === lagi ? ulang : maju)(); else if (PANAH[kode] && !lagi.hidden) (document.activeElement === lagi ? ya : lagi).focus({ preventScroll: true }); return true; }
      if (kode === 'Escape') return false; tekan.add(kode); if (TEKAN.includes(kode)) tekanan = true; if (PANAH[kode]) { geser = PANAH[kode]; kini.tetikus = null; } if (/^(Digit|Numpad)[1-9]$/.test(kode)) nomor = Number(kode.at(-1)); return true;
    },
    update(dt) {
      T += dt; if (kini.tutup) return { hasil: kini.jawab ?? kini.hasil };
      if (kini.fase === 'main' && dt) { const { s } = kini; if (!s.usai) { s.langkah(dt, masukan()); if (s.bunyi) { bunyi[s.bunyi]?.(); s.bunyi = null; } } else if ((kini.selesaiT += dt) > .9) { kini.hasil = s.usai; kartu('hasil'); } }
      tunjukkan(); return {};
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
      if (kini) return { menang: true, nilai: .5 }; const saya = kini = { spek, fase: 'cara', sisa: spek.ulang ?? ULANG, s: null, hasil: null, peta: null, tanda: null }; let beres = false; tangkas.buka(); const layar = panggung ? Promise.resolve(panggung(saya, () => beres)).catch((e) => { console.warn('panggung tantangan:', spek.nama, e); return false; }) : null;
      try { return await tangkas.papan(papan, { judul: '', titik: 0 }) ?? saya.hasil ?? { menang: false, nilai: 0, menyerah: true }; } finally { beres = true; kini = null; tangkas.tutup(); await layar; }
    },
  };
}
