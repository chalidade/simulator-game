import { alamat } from './perangkat.js';

// Layar tunggu: lukisan yang berganti pelan sambil gang diunduh dan dibangun. Lukisan pertama sudah ada di index.html, jadi tampil sebelum kode ini sampai.
// Yang bergerak cuma opacity dan transform di style.css, supaya tetap halus waktu kodenya sibuk membangun gang.
const DIAM = 3400, PUDAR = 1400, INGAT = 'gang-sempit-lukisan', DUNIA = .15;      // DUNIA: bagian garis untuk membangun gang sesudah unduhan selesai

/** [berkas di folder muat/, titik tengah tokohnya dalam persen: di layar tegak bagian ini yang terlihat] */
export const LUKISAN = [['baru-tiba', 52], ['ngojek-hujan', 48], ['warung-malam', 59], ['tagihan', 54], ['dikejar', 54], ['penagih-utang', 52]];

/** Urutan tampil: selalu mulai dari yang pertama, lalu lanjut dari yang belum sempat terlihat waktu terakhir membuka game. */
export function urutan(terakhir, banyak = LUKISAN.length) {
  const n = banyak - 1, awal = Number.isInteger(terakhir) && terakhir > 0 && terakhir < banyak ? terakhir : 0;
  return [0, ...Array.from({ length: n }, (_, i) => 1 + (awal + i) % n)];
}

export function pasangLayarMuat() {
  const wadah = document.querySelector('#lukisan'), kotak = document.querySelector('#muat'), kata = kotak.querySelector('p'), garis = kotak.querySelector('i'), hemat = !!navigator.connection?.saveData, siap = new Map();
  let jam = 0, usai = false, terakhir = 0; try { terakhir = Number(localStorage.getItem(INGAT)); } catch { /* tanpa simpanan: mulai dari awal */ }
  const urut = urutan(terakhir);
  async function ambil(k) {
    if (siap.has(k)) return siap.get(k); const [nama, x] = LUKISAN[k], i = new Image(); i.alt = ''; i.fetchPriority = 'high'; i.style.objectPosition = `${x}% 50%`; i.src = alamat(`muat/${nama}.webp`);
    await i.decode(); siap.set(k, i); return i;
  }
  const susul = (n) => { ambil(urut[n % urut.length]).catch(() => { /* dicoba lagi waktu gilirannya */ }); };      // diunduh selagi yang sebelumnya masih tampil
  async function ganti(n) {
    const k = urut[n % urut.length], lama = wadah.lastElementChild; let baru = null;
    try { baru = k ? await ambil(k) : siap.get(0); } catch { /* gambarnya gagal diunduh: lewati */ } if (usai) return;
    if (baru && baru !== lama) { baru.classList.remove('tampak'); wadah.append(baru); void baru.offsetWidth; baru.classList.add('tampak'); if (k) try { localStorage.setItem(INGAT, k); } catch { /* tidak apa-apa */ } setTimeout(() => { if (wadah.lastElementChild === baru) for (const e of [...wadah.children]) if (e !== baru) e.remove(); }, PUDAR + 100); }
    jam = setTimeout(ganti, DIAM + PUDAR, n + 1); susul(n + 1);
  }
  siap.set(0, wadah.firstElementChild); if (!hemat) { jam = setTimeout(ganti, Math.max(300, DIAM - performance.now()), 1); susul(1); }
  const isi = (b) => { garis.style.transform = `scaleX(${b})`; };
  return {
    /** Unduhan, 0 sampai 1. */
    unduh(b) { kata.textContent = `Mengunduh gang… ${Math.round(b * 100)}%`; isi(b * (1 - DUNIA)); },
    /** Membangun gang sesudah semuanya terunduh, 0 sampai 1. */
    bangun(b) { kata.textContent = 'Membangun gang…'; isi(1 - DUNIA + b * DUNIA); },
    selesai() { usai = true; clearTimeout(jam); kotak.hidden = true; wadah.classList.add('lewat'); setTimeout(() => wadah.remove(), PUDAR); },
  };
}
