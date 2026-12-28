// Alamat game. Ganti domain: tambahkan alamat barunya di urutan pertama.
const ALAMAT = ['https://disuruhsabar.com/', 'https://disuruhsabar.covatom.com/', 'https://chalidade.github.io/simulator-game/'];

/** Alamat terbit yang sedang dibuka, atau null di komputer pembuatnya. */
export const alamatTerbit = (href) => ALAMAT.find((a) => href.startsWith(a)) ?? null;
/** Ditulis di poster dan kartu bagikan: alamat yang sedang dibuka pemain, jadi selalu yang sudah hidup. */
export const LAMAN = (alamatTerbit(globalThis.location?.href ?? '') ?? ALAMAT[2]).replace(/^https:\/\/|\/$/g, '');

// ---- simpanan dari alamat lama. Browser menyimpan per alamat, jadi simpanannya dijemput lewat jendela kecil di alamat lama ----
const LAMA = 'https://chalidade.github.io', JEMPUT = `${LAMA}/character-3d/pindah.html`;
export const bisaJemput = (href) => { const a = alamatTerbit(href); return !!a && !a.startsWith(LAMA); };
/** Hanya kunci milik game ini yang diterima, dan hanya kalau hari pertamanya terbaca. */
export function simpananSah(isi) {
  const l = Object.entries(isi ?? {}).filter(([k, v]) => /^(gang-sempit-[\w-]+|koper-season-1)$/.test(k) && typeof v === 'string');
  try { return JSON.parse(Object.fromEntries(l)['gang-sempit-hari-1']).s.hari >= 1 ? l : null; } catch { return null; }
}
/** Kembali: true kalau simpanannya sudah dipindah, false kalau di sana kosong. Gagal kalau jendelanya diblokir atau tidak menjawab. */
export const jemputSimpanan = () => new Promise((selesai, gagal) => {
  const w = window.open(JEMPUT, 'pindah', 'width=420,height=300'); if (!w) return gagal(new Error('jendela diblokir'));
  const beres = () => { removeEventListener('message', terima); clearTimeout(batas); }, batas = setTimeout(() => { beres(); gagal(new Error('tidak dijawab')); }, 20000);
  function terima(e) {
    if (e.origin !== LAMA || e.source !== w || e.data?.jenis !== 'simpanan-gang-sempit') return; beres(); w.close(); const l = simpananSah(e.data.isi); if (!l) return selesai(false);
    try { for (const [k, v] of l) localStorage.setItem(k, v); selesai(true); } catch (x) { gagal(x); }
  }
  addEventListener('message', terima);
});
