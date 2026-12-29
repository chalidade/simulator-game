import { HP } from './perangkat.js';
const $ = (q) => document.querySelector(q);

// Game yang dipasang di HP atau laptop, dan berkasnya yang disimpan di perangkat. Yang menyimpan: sw.js. Hanya ada di hasil build, karena sidik isi berkasnya (window.ASET) ditulis saat build.
const ISI = 'disuruh-sabar', S = globalThis.ASET, bisa = !!S && 'serviceWorker' in (globalThis.navigator ?? {}) && 'caches' in globalThis;
const terpasang = () => navigator.standalone === true || matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
const iOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/** Alamat semua berkas versi ini untuk perangkat ini (atau semua ukuran), termasuk suara tokoh. */
export function semuaBerkas(s, suara, dasar, folder = [HP ? 'hp' : 'penuh']) {
  const l = folder.flatMap((f) => Object.entries(s[f]).map(([p, v]) => `${f === 'hp' ? 'hp/' : ''}${p}?v=${v}`)); l.push(`suara/daftar.json?v=${s.suara}`, ...Object.values(suara).map((d) => `suara/${d.berkas}`));
  return [...new Set(l)].map((p) => new URL(p, dasar).href);
}
/** Yang tersimpan tetapi bukan milik versi ini. Halaman (tanpa ?v=) selalu dipertahankan. */
export const yangBasi = (tersimpan, sah) => { const s = new Set(sah); return tersimpan.filter((a) => a.includes('?v=') && !s.has(a)); };

const daftarSuara = async () => (await fetch(`./suara/daftar.json?v=${S.suara}`)).json(), alamatKode = () => document.querySelector('script[type=module][src]').src;
/** Sesudah game terbuka: buang berkas versi lama, simpan yang sudah terlanjur diunduh sebelum penjaganya siap, dan simpan halamannya untuk dibuka tanpa internet. */
async function rapikan() {
  await navigator.serviceWorker.ready; for (let i = 0; i < 50 && !navigator.serviceWorker.controller; i++) await new Promise((r) => setTimeout(r, 200)); if (!navigator.serviceWorker.controller) return;
  const c = await caches.open(ISI), dasar = document.baseURI, sah = [alamatKode(), ...semuaBerkas(S, await daftarSuara(), dasar, ['hp', 'penuh'])], punya = new Set((await c.keys()).map((q) => q.url)), milik = new Set(sah);
  for (const a of new Set([alamatKode(), ...performance.getEntriesByType('resource').map((e) => e.name)])) if (milik.has(a) && !punya.has(a)) await (await fetch(a, { cache: 'force-cache' })).arrayBuffer();
  const h = await (await fetch('./', { cache: 'force-cache' })).text();      // hanya halaman yang memakai kode yang sedang jalan
  if (!h.includes(new URL(alamatKode()).search)) return; await c.put(new URL('./', dasar).href, new Response(h, { headers: { 'content-type': 'text/html; charset=utf-8' } }));
  for (const a of yangBasi([...punya], sah)) await c.delete(a);
}

const NANTI = 'gang-sempit-pasang-nanti', JEDA = 3 * 864e5, ingat = () => { try { return Number(localStorage.getItem(NANTI)) || 0; } catch { return 0; } };
export const bolehAjak = (ditolak, kini = Date.now()) => kini - ditolak > JEDA;

const mb = (n) => `${Math.max(1, Math.round(n / 1e6))} MB`;
/** Tombol di setelan: unduh semuanya sekaligus, hanya kalau pemain memintanya. */
async function tombolUnduh() {
  const b = $('#unduh-semua'), ket = $('#unduh-ket'), c = await caches.open(ISI), semua = semuaBerkas(S, await daftarSuara(), document.baseURI), besar = S.ukuran[HP ? 'hp' : 'penuh'] + S.ukuran.suara;
  const kurang = async () => { const ada = new Set((await c.keys()).map((q) => q.url)); return semua.filter((a) => !ada.has(a)); };
  const tulis = (sisa) => { const beres = !sisa.length; b.disabled = beres; b.textContent = beres ? 'Semua sudah tersimpan' : 'Simpan semua di perangkat ini'; ket.textContent = beres ? 'Game bisa dimainkan tanpa internet. Lagu radio tetap butuh internet.' : `Paling banyak ${mb(besar)}. Sesudah itu game bisa dimainkan tanpa internet, kecuali lagu radio.`; };
  $('#s-unduh').hidden = false; tulis(await kurang());
  b.onclick = async () => {
    b.disabled = true; const l = await kurang(), n = l.length; let sudah = 0;
    const kerja = async () => { for (let a; (a = l.pop());) { const r = await fetch(a); if (!r.ok) throw new Error(a); await r.arrayBuffer(); b.textContent = `Menyimpan… ${Math.floor(++sudah / n * 100)}%`; } };
    const hasil = await Promise.allSettled([1, 2, 3, 4].map(kerja)); await new Promise((r) => setTimeout(r, 800)); const sisa = await kurang(); tulis(sisa);
    if (sisa.length) ket.textContent = hasil.some((h) => h.status === 'rejected') ? 'Internetnya terputus. Coba lagi, yang sudah tersimpan tidak diunduh ulang.' : 'Belum semua tersimpan. Mungkin tempat di perangkat ini hampir penuh.';
  };
}

/** Tombol pasang di layar awal dan di setelan. Dipanggil selagi game masih memuat. */
export function siapkanPasang() {
  const kartu = $('#ajak-pasang'), nanti = () => { kartu.hidden = true; try { localStorage.setItem(NANTI, Date.now()); } catch { /* jendela pribadi */ } };
  $('#ap-nanti').onclick = nanti;
  if (!bisa) return; const tombol = document.querySelectorAll('[data-pasang]'), cara = $('#pasang-cara');
  const tampil = () => { const ya = !terpasang() && (!!window.PASANG || iOS()); for (const b of tombol) { b.hidden = !ya; b.textContent = HP ? 'Pasang di HP' : 'Pasang di laptop'; } if (!ya) cara.hidden = true; if (ya) ajak(); };
  /** Kartu ajakan di layar awal, hanya di HP. Sesudah ditolak, baru muncul lagi beberapa hari kemudian. */
  const ajak = () => {
    if (!HP || $('#judul').hidden || !bolehAjak(ingat())) return; const manual = !window.PASANG; kartu.hidden = false; $('#ap-cara').hidden = $('#ap-iphone').hidden = !manual; $('#ap-pasang').hidden = manual; if (manual) $('#ap-nanti').textContent = 'Mengerti';
  };
  $('#ap-pasang').onclick = async () => { const p = window.PASANG; nanti(); if (!p) return; window.PASANG = null; p.prompt(); await p.userChoice.catch(() => {}); tampil(); };
  for (const b of tombol) b.onclick = async () => {
    if (!window.PASANG) { b.after(cara); cara.hidden = !cara.hidden; return; }
    const p = window.PASANG; window.PASANG = null; p.prompt(); await p.userChoice.catch(() => {}); tampil();
  };
  addEventListener('bisa-pasang', tampil); addEventListener('appinstalled', () => { window.PASANG = null; tampil(); if (HP && !$('#judul').hidden) { kartu.hidden = false; $('#ap-judul').textContent = 'Sudah terpasang'; $('#ap-isi').textContent = 'Tutup browser ini, lalu buka Disuruh Sabar dari layar utama HP. Simpananmu tetap ada.'; $('#ap-pasang').hidden = true; $('#ap-nanti').textContent = 'Main di sini saja'; } navigator.storage?.persist?.().catch(() => {}); }); tampil();
}
/** Dipanggil begitu game bisa dimainkan. */
export function sesudahSiap() { if (!bisa) return; if (terpasang()) navigator.storage?.persist?.().catch(() => {}); rapikan().catch(console.warn).then(tombolUnduh).catch(console.warn); }
