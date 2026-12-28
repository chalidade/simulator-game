import { alamat } from './perangkat.js';

// Layar tunggu: lukisan yang berganti pelan sambil gang diunduh dan dibangun. Lukisan pertama dipilih acak oleh index.html, jadi tampil sebelum kode ini sampai.
// Yang bergerak cuma opacity dan transform di style.css, supaya tetap halus waktu kodenya sibuk membangun gang.
const DIAM = 3400, PUDAR = 1400, DUNIA = .15;      // DUNIA: bagian garis untuk membangun gang sesudah unduhan selesai

/** Urutan tampil: `awal` yang sudah terlihat, lalu sisanya diacak. */
export function urutan(awal, banyak, acak = Math.random) {
  const sisa = Array.from({ length: banyak }, (_, i) => i).filter((i) => i !== awal);
  for (let i = sisa.length - 1; i > 0; i--) { const j = Math.floor(acak() * (i + 1)); [sisa[i], sisa[j]] = [sisa[j], sisa[i]]; }
  return [awal, ...sisa];
}

export function pasangLayarMuat() {
  const wadah = document.querySelector('#lukisan'), kotak = document.querySelector('#muat'), kata = kotak.querySelector('p'), garis = kotak.querySelector('i'), hemat = !!navigator.connection?.saveData, siap = new Map();
  const lukisan = wadah.dataset.isi.split(',').map((t) => t.split(' ')), urut = urutan(Number(wadah.dataset.awal), lukisan.length); let jam = 0, usai = false;
  async function ambil(k) {
    if (siap.has(k)) return siap.get(k); const [nama, x] = lukisan[k], i = new Image(); i.alt = ''; i.fetchPriority = 'high'; i.style.objectPosition = `${x}% 50%`; i.src = alamat(`muat/${nama}.webp`);
    await i.decode(); siap.set(k, i); return i;
  }
  const susul = (n) => { ambil(urut[n % urut.length]).catch(() => { /* dicoba lagi waktu gilirannya */ }); };      // diunduh selagi yang sebelumnya masih tampil
  async function ganti(n) {
    const k = urut[n % urut.length], lama = wadah.lastElementChild; let baru = null;
    try { baru = await ambil(k); } catch { /* gambarnya gagal diunduh: lewati */ } if (usai) return;
    if (baru && baru !== lama) { baru.classList.remove('tampak'); wadah.append(baru); void baru.offsetWidth; baru.classList.add('tampak'); setTimeout(() => { if (wadah.lastElementChild === baru) for (const e of [...wadah.children]) if (e !== baru) e.remove(); }, PUDAR + 100); }
    jam = setTimeout(ganti, DIAM + PUDAR, n + 1); susul(n + 1);
  }
  siap.set(urut[0], wadah.firstElementChild); if (!hemat) { jam = setTimeout(ganti, Math.max(300, DIAM - performance.now()), 1); susul(1); }
  const isi = (b) => { garis.style.transform = `scaleX(${b})`; };
  return {
    /** Unduhan, 0 sampai 1. */
    unduh(b) { kata.textContent = `Mengunduh gang… ${Math.round(b * 100)}%`; isi(b * (1 - DUNIA)); },
    /** Membangun gang sesudah semuanya terunduh, 0 sampai 1. */
    bangun(b) { kata.textContent = 'Membangun gang…'; isi(1 - DUNIA + b * DUNIA); },
    selesai() { usai = true; clearTimeout(jam); kotak.hidden = true; wadah.classList.add('lewat'); setTimeout(() => wadah.remove(), PUDAR); },
  };
}
