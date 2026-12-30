// Grafik otomatis: mulai dari Low supaya langsung lancar, lalu naik satu tingkat demi satu tingkat kalau perangkatnya kuat (HP sampai Ultra, laptop sampai High).
// Tiap tingkat baru dicoba dulu. Kalau tersendat, kembali ke tingkat sebelumnya dan tidak dicoba lagi selama beberapa hari.

const LANCAR = 20, COBA = 30, LONGGAR = .08, KODE = .6, TAHAN = 3, LUPA = 3 * 864e5;
//    LANCAR: detik lancar sebelum naik. COBA: detik lancar sampai tingkat baru dianggap kuat. LONGGAR: bagian gambar terlambat yang masih disebut lancar.
//    KODE: di atas bagian waktu ini kode sudah terlalu sibuk untuk naik. TAHAN: penilaian lambat berturut-turut sebelum turun dari tingkat yang sudah kuat

/** Isi simpanan yang masih berlaku. { tingkat: terakhir yang kuat, batas: tertinggi yang boleh dicoba } */
export function bacaTangga(teks, atas, kini = Date.now()) {
  let d = null; try { d = JSON.parse(teks); } catch { /* rusak: mulai dari awal */ }
  const bulat = (v) => Number.isInteger(v) && v >= 0 && v <= atas, batas = bulat(d?.batas) && kini - d.kapan < LUPA && kini >= d.kapan ? d.batas : atas;
  return { tingkat: Math.min(bulat(d?.tingkat) ? d.tingkat : 0, batas), batas, kapan: batas < atas ? d.kapan : 0 };
}

/**
 * @param awal hasil bacaTangga
 * @param atas tingkat tertinggi
 * @param boleh() pemain sedang di luar, bebas, dan semua unduhan awal selesai: waktu yang pantas untuk menilai dan naik
 * @param pindah(n) siapkan lalu pasang tingkat n. Mengembalikan janji: false kalau tidak jadi
 * @param simpan(isi)
 */
export function buatTangga({ awal, atas, boleh, pindah, simpan, jam = Date.now }) {
  let { tingkat, batas, kapan } = awal, kuat = tingkat, lancar = 0, lambat = 0, buang = 0, sibuk = false, mati = false;
  const catatan = () => simpan({ tingkat: kuat, batas, kapan });
  async function ke(n) {
    sibuk = true; let jadi = false; try { jadi = await pindah(n) !== false; } catch (e) { console.warn('tingkat grafik tidak jadi diganti:', e); }
    if (jadi) tingkat = n; else mati = true; lancar = lambat = 0; buang = 1; sibuk = false;      // penilaian pertama sesudah pindah belum bisa dipercaya
  }
  return {
    get tingkat() { return tingkat; }, get sibuk() { return sibuk; }, get batas() { return batas; },
    /** Low pun masih terlalu berat: jangan naik lagi selama permainan ini. */
    berhenti() { mati = true; },
    /** Satu penilaian dari irama.js. Mengembalikan true kalau sudah ditangani di sini. */
    nilai({ telat, kode, lama, hz }) {
      if (sibuk) return true; if (buang) { buang--; return true; }
      if (telat > .3) {
        lancar = 0; if (!tingkat) return false;
        if (++lambat >= (tingkat > kuat ? 2 : TAHAN)) { batas = tingkat - 1; kapan = jam(); kuat = Math.min(kuat, batas); catatan(); ke(batas); } return true;
      }
      lambat = 0; if (mati && tingkat <= kuat || !boleh()) return false; if (telat > LONGGAR || hz < 60) { lancar = 0; return false; }
      lancar += lama; if (tingkat > kuat) { if (lancar >= COBA) { kuat = tingkat; lancar = 0; catatan(); } return false; }
      if (tingkat < batas && lancar >= LANCAR && kode < KODE) ke(tingkat + 1); return false;
    },
  };
}
