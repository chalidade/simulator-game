// Bentuk atas kota: tinggi permukaan tiap 20 cm, dipetakan dari model yang terlihat oleh tools/petakan-medan.mjs.
// Dipakai untuk memanjat, bergantung di tepi, dan berjalan di atap. Dua lapis: `atas` yang tertinggi, `rendah` benda di bawah 2,3 meter yang di atasnya ada tempat berdiri.
import { TEPI } from './peta.js';

export const PETAK = .2, X0 = TEPI.x0 - 1, Z0 = TEPI.z0 - 1, LEBAR = Math.round((TEPI.x1 - TEPI.x0 + 2) / PETAK), DALAM = Math.round((TEPI.z1 - TEPI.z0 + 2) / PETAK);
/** Satuan tinggi tiap lapis, meter. PENUH: lebih tinggi daripada yang bisa dicatat. */
export const SATUAN = { atas: .05, rendah: .01 }, PENUH = 255;

/** Yang tercatat: jumlah yang sama berturut-turut disingkat, lalu dimampatkan. Kedua lapis disusun berurutan. */
export class Medan {
  constructor(atas = null, rendah = null) { this.a = atas; this.r = rendah; this.semu = true; }
  get siap() { return !!this.a; }
  #ke(x, z) { const i = Math.floor((x - X0) / PETAK), j = Math.floor((z - Z0) / PETAK); return this.a && i >= 0 && j >= 0 && i < LEBAR && j < DALAM ? j * LEBAR + i : -1; }
  /** Permukaan tertinggi, 0 kalau tanah. */
  atas(x, z) { const k = this.#ke(x, z); if (k < 0) return 0; const v = this.a[k]; return v === PENUH ? Infinity : v * SATUAN.atas; }
  /** Benda rendah yang bisa dipijak, 0 kalau tidak ada. */
  rendah(x, z) { const k = this.#ke(x, z); return k < 0 ? 0 : this.r[k] * SATUAN.rendah; }
  /** Lantai di bawah kaki pada ketinggian y, atau undefined. */
  atDi(x, z, y) { const a = this.atas(x, z), r = this.rendah(x, z), b = y + .25; return a && a <= b ? a : r && r <= b ? r : undefined; }
  /** Permukaan di (x, z) yang bisa diraih dari ketinggian y, atau 0. Atap yang menaungi pemain bukan tepi yang bisa diraih. */
  raih(x, z, y, naung) { const r = this.rendah(x, z); if (r > y + .2) return r; const a = this.atas(x, z); return a > y + .2 && !naung ? a : 0; }
  /** Badan di ketinggian y tidak muat di sini: ada dinding atau benda yang lebih tinggi daripada langkahnya. */
  buntu(x, z, y) { const a = this.atas(x, z), r = this.rendah(x, z); return r > y + .27 && r < y + 1.7 || a > y + .27 && (y > 2.3 || a < y + 1.7); }
  /** Permukaannya serendah kaki, jadi kotak tabrakan di sini boleh dilewati di atasnya. */
  lewat(x, z, y) { const a = this.atas(x, z), r = this.rendah(x, z); return a > 0 && a <= y + .15 || r > 0 && r <= y + .15; }
}

/** Unduh petanya. Selama belum datang, atap memakai lantai sederhana di atap.js. */
export async function muatMedan(medan, alamat) {
  const b = await fetch(alamat); if (!b.ok) throw new Error(`peta atap ${b.status}`);
  const isi = new Uint8Array(await new Response(b.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), n = LEBAR * DALAM; if (isi.length !== n * 2) throw new Error('ukuran peta atap salah');
  // tiap baris dicatat sebagai selisih dari petak di kirinya, supaya berkasnya kecil
  for (let k = 0; k < isi.length; k++) if (k % LEBAR) isi[k] = isi[k] + isi[k - 1] & 255;
  medan.a = isi.subarray(0, n); medan.r = isi.subarray(n);
}
