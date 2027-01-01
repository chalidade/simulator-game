// Antrean kerja di belakang layar. Isi kota, orang, dan kendaraan datang selagi pemain sudah bermain. Dulu tiap bagian menunggu dengan
// pewaktunya sendiri, jadi beberapa pekerjaan sering jatuh di gambar yang sama dan permainan berhenti sebentar.
// Sekarang semuanya antre di sini: sesudah satu gambar selesai, yang antre dijalankan satu per satu selama waktunya masih ada.

const antre = [], depan = [], jam = () => performance.now(), DIAM = 250; let ketukan = -1e9, sibuk = false;
const saluran = typeof MessageChannel === 'function' ? new MessageChannel() : null; let lanjut = null; if (saluran) saluran.port1.onmessage = () => { saluran.port1.unref?.(); lanjut?.(); };
/** Sampai semua yang menyambung dari pekerjaan sebelumnya selesai. */
const sesudahnya = () => new Promise((r) => { if (!saluran) { setTimeout(r, 0); return; } lanjut = r; saluran.port1.ref?.(); saluran.port2.postMessage(0); });
saluran?.port1.unref?.();      // di Node jangan menahan proses tetap hidup

/** Tunggu giliran. Kalau gambarnya sedang tidak berjalan (tab disembunyikan, belum mulai, tes), cukup jeda pendek. */
const giliran = (antre) => new Promise((r) => {
  if (jam() - ketukan > DIAM) { setTimeout(r, 4); return; }
  let sudah = false; const jalan = () => { if (sudah) return; sudah = true; r(); }; antre.push(jalan);
  const jaga = () => { if (sudah) return; if (jam() - ketukan > DIAM) { const i = antre.indexOf(jalan); if (i >= 0) antre.splice(i, 1); jalan(); } else setTimeout(jaga, DIAM); }; setTimeout(jaga, DIAM);
});

export const sela = () => giliran(antre);
/** Untuk bangunan tepat di depan pemain, yang sementara itu masih memakai bentuk kasarnya: didahulukan dari semua yang antre. */
export const selaDepan = () => giliran(depan);

/**
 * Dipanggil sekali tiap layar menyegarkan diri.
 * @param luang milidetik yang boleh dipakai: banyak di layar judul, sedikit waktu bermain
 */
export async function isiSela(luang) {
  ketukan = jam(); if (sibuk || !antre.length && !depan.length) return;
  sibuk = true; const batas = ketukan + luang;
  try { do { (depan.shift() ?? antre.shift())(); await sesudahnya(); } while ((antre.length || depan.length) && jam() < batas); } finally { sibuk = false; }
}
export const banyakAntre = () => antre.length + depan.length;
